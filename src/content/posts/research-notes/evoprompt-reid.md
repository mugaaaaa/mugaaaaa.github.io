---
title: "EvoPrompt-ReID 论文笔记"
published: 2026-08-25
description: "EvoPrompt-ReID：把 CLIP-ReID 的 prompt 与 encoder 训练看作双层优化（Bilevel Optimization），用两轮 Evolve-and-Refine 近似求解；LoRA-GPG 与 HCP 双适配器处理相机视角偏置。"
tags: [Paper Notes, ReID, CLIP, Prompt Learning, Bilevel Optimization, LoRA]
category: paper-notes
draft: false
lang: zh_CN
---

> xournal++ 笔记转录

![EvoPrompt-ReID 框架：(a) 双适配器架构；(b) 两轮双层优化求解器](./figures/evoprompt-reid-framework.png)

# 问题：CLIP-ReID 的两阶段训练

原始 CLIP-ReID：$\rho_k = [X]_1 [X]_2 \cdots [X]_M$

- **stage 1**：冻 $\theta_{\text{image}}, \theta_{\text{text}}$，训 $\rho$，让同 ID 的 $F_v(x_i)$ 和 $F_t(\rho_{y_i})$ 靠近，得到 $\rho_0$
- **stage 2**：冻 $\rho_0, \theta_{\text{text}}$，训 $\theta_{\text{image}}$

> **文章质疑**：$\rho_0$ 是在 $\theta_{\text{CLIP}}$ 的 feature space 上学来的，可是 stage 2 以后 $\theta_{\text{CLIP}} \to \theta_1$，视觉空间变成高度 ReID-specific 的空间，$\rho_0$ 不一定最好——semantic space misalignment。

他们认为这是 **Bilevel Optimization（双层优化）** 问题：encoder 依赖 prompt，prompt 最优解又依赖 encoder。

# 3.3 BO 框架的目标函数

$$
\rho^*(\theta) = \arg\min_{\rho} \mathcal{L}_{\text{inner}}(\rho; \theta)
$$

$$
\theta^* = \arg\min_{\theta} \mathcal{L}_{\text{outer}}\big(\theta, \rho^*(\theta)\big)
$$

$$
\theta \to \rho^*(\theta) \to \mathcal{L}_{\text{outer}}
$$

- **inner**：$\theta$ 固定，$\rho$ 更新，$\rho \leftarrow \rho^*$
- **outer**：适配 ReID；不丢掉 VLM / CLIP 的语义空间

> **原文摘录 · 3.3 Instantiating the BO Framework: The Objectives**
>
> **Inner-Loop Objective ($\mathcal{L}_{\text{inner}}$).** The sole objective of the inner-loop is to define the optimal set of prompts $\rho^*$ that are perfectly aligned with the current state of the visual encoder ($\theta$). We formally define this objective $\mathcal{L}_{\text{inner}}$ as the symmetric, in-batch image-text contrastive loss ($\mathcal{L}_{\text{itc}}$) from CLIP. Let $\mathcal{F}_v^i$ be the $i$-th visual feature and $\mathcal{F}_t^j$ be the $j$-th text feature in a batch of size $B$. The image-to-text loss ($\mathcal{L}_{i2t}$) and text-to-image loss ($\mathcal{L}_{t2i}$) are defined as:
>
> $$
> \mathcal{L}_{i2t} = -\frac{1}{B} \sum_{i=1}^{B} \log \frac{\exp(\text{sim}(\mathcal{F}_v^i, \mathcal{F}_t^i)/\tau)}{\sum_{j=1}^{B} \exp(\text{sim}(\mathcal{F}_v^i, \mathcal{F}_t^j)/\tau)} \tag{3}
> $$
>
> where $\tau$ is a learnable temperature coefficient. The concrete definition of $\mathcal{L}_{\text{inner}}$ is the sum of these two symmetric losses: $\mathcal{L}_{\text{inner}} = \frac{1}{2}(\mathcal{L}_{i2t} + \mathcal{L}_{t2i})$.
>
> **Outer-Loop Objective ($\mathcal{L}_{\text{outer}}$).** The outer-loop objective evolves the visual encoder $\theta$. It must serve two masters simultaneously: (1) the ReID task (achieving high discriminability) and (2) VLM alignment (acting as an anchor to prevent misalignment). Therefore, we define $\mathcal{L}_{\text{outer}}$ as a synergistic coupled loss, where $\rho^*$ is the optimal prompt set found by the inner-loop:
>
> $$
> \mathcal{L}_{\text{outer}}(\theta, \rho^*) = \underbrace{\lambda_{id}\mathcal{L}_{id}(\theta(x)) + \lambda_{tri}\mathcal{L}_{tri}(\theta(x))}_{\text{The ReID Task Loss}} + \underbrace{\lambda_{pc}\mathcal{L}_{pc}(\theta(x), \phi(\rho^*, y))}_{\text{The Alignment “Anchor” Loss}} \tag{4}
> $$
>
> Where $\lambda_{id}, \lambda_{tri}, \lambda_{pc}$ are balancing hyperparameters. The components are instantiated as follows:
>
> **The ID Loss ($\mathcal{L}_{id}$):** This is the standard cross-entropy classification loss that forces the visual features $v_i = \theta(x_i)$ to be separable according to their ground-truth identity labels $y_i$ across the $N_{ID}$ training identities.
>
> **The Triplet Loss ($\mathcal{L}_{tri}$):** We employ the standard batch-hard triplet loss to enforce a discriminative embedding space. This ranking loss optimizes the relative feature distances between anchors and their hardest positive ($v_p$) and hardest negative ($v_n$) samples within a batch, enforced by a predefined margin $m$.
>
> **The Alignment Anchor Loss ($\mathcal{L}_{pc}$):** Following CLIP-ReID, we treat the optimal text prompts $\rho^*$ as a semantic classifier to prevent visual feature drifting. Let $t_k = \phi(\rho^*, k)$ be the text feature for the $k$-th identity. This loss forces each visual feature $v_i = \theta(x_i)$ to align with its corresponding text prompt:
>
> $$
> \mathcal{L}_{pc} = \frac{1}{B} \sum_{i=1}^{B} \sum_{k=1}^{N_{ID}} -q_{i,k} \log \frac{\exp(\text{sim}(v_i, t_k)/\tau)}{\sum_{j=1}^{N_{ID}} \exp(\text{sim}(v_i, t_j)/\tau)} \tag{5}
> $$
>
> where $q_{i,k}$ is the ground-truth probability (1 if $k = y_i$, else 0), $\text{sim}(\cdot, \cdot)$ is cosine similarity, and $\tau$ is the temperature coefficient.

注：$\mathcal{L}_{\text{inner}}$ 就是经典的 CLIP Loss。

# 3.4 Two-Cycle Iterative Solver

如果严格求解，要跑 2 重循环，很贵，故用 2 个 Cycle 近似求解（Evolve-and-Refine）。

**Cycle 1：**

1. 冻 $\theta = \theta_{\text{CLIP}}$，训 prompt $\rho$：$\rho_0 = \arg\min_\rho \mathcal{L}_{\text{inner}}(\rho; \theta_{\text{CLIP}})$
2. 冻 $\rho_0$，训 encoder

$$
\theta_{\text{CLIP}} \xrightarrow{\text{inner}} \rho_0 \xrightarrow{\text{outer}} \theta_1
$$

**Cycle 2：** 目标：$(\theta_f, \rho_1)$

- **Evolve**：discard $\rho_0$，重新初始化（作者认为其可能陷入某个 local optimum 了）；用 $\theta_1$ 学 $\rho$：

  $$
  \rho_1 = \arg\min_\rho \mathcal{L}_{\text{inner}}(\rho; \theta_1)
  $$

- **Refine step**：$\theta_1$ 也扔掉（discard $\theta_1$），$\theta \leftarrow \theta_{\text{CLIP}}$；冻 $\rho_1$，学 $\theta$：

  $$
  \theta_f = \arg\min_\theta \mathcal{L}_{\text{outer}}(\theta, \rho_1)
  $$

  $\theta_1$ 可能已受到 $\rho_0$ 的不良影响。

> **原文摘录 · 3.4 The EvoPrompt-ReID Two-Cycle Iterative Solver**
>
> We propose EvoPrompt-ReID as a principled approximate solver for our BO problem, designed as an elegant Two-Cycle Iterative Solver (see Fig. 2(b)) built on a deliberate ”Evolve-and-Refine” philosophy.
>
> **Cycle 1: Finding the Initial Solution.** The first cycle finds an initial, coupled solution $(\theta_1, \rho_0)$. We first solve $\mathcal{L}_{\text{inner}}$ to find the initial prompts $\rho_0$ against the frozen $\theta_{\text{clip}}$. We then solve $\mathcal{L}_{\text{outer}}$ to find the initial encoder $\theta_1$ against the frozen prompts $\rho_0$. This yields a task-specific encoder $\theta_1$, but the prompts $\rho_0$ are now sub-optimal for $\theta_1$.
>
> **Cycle 2: Finding the Evolved Solution.** The second cycle leverages this solution to find a superior, evolved solution $(\theta_f, \rho_1)$ through a deliberate evolve (prompt) and refine (encoder) process.
>
> - **The Evolve Step: Prompt Reset & Refinement.** We discard the naive $\rho_0$ prompts and re-initialize them. We then re-solve the refined inner-loop ($\mathcal{L}_{\text{inner}}$) using the good $\theta_1$ encoder as the frozen anchor, yielding the superior, evolved prompts $\rho_1$.
> - **The Refine Step: Encoder Reload & Final Training.** To obtain a robust final encoder ($\theta_f$), we reload the encoder’s weights from the original, robust $\theta_{\text{clip}}$ (free from cycle 1’s local optima). We then solve the final outer-loop ($\mathcal{L}_{\text{outer}}$) by using the superior prompts $\rho_1$ to guide the full-length fine-tuning of the reloaded $\theta_{\text{clip}}$ encoder.
>
> This “Evolve-and-Refine” process ensures our solver escapes the local optima trap and finds the final, perfectly aligned bilevel solution $(\theta_f, \rho_1)$.

# 3.5 双适配器架构

处理全局 viewpoint，作用到 [CLS]；也是用来解耦身份与其它 camera use（字迹不清）：

- global viewpoint → **LoRA-GPG**
- local contextual viewpoint → **HCP**

## LoRA-GPG

$$
\Delta W_c = B_c A_c \in \mathbb{R}^{H \times W}
$$

是 camera $c$ 专属的「视角 / 相机偏置模板」。

$$
F_{\text{injected}} = \lambda F_{\text{img}} + \Delta W_c
$$

还要经过一个 frozen ResNet：

$$
\Delta v = \text{ResNet}_{GPF}(F_{\text{injected}})
$$

→ 让这个 ResNet 只是 generic feature extractor，如不 froze 会污染 $B_c A_c$ 学的信息。

CLIP 原始 global feature $v_{cls}$：$[v_{cls}; \Delta v] \to \text{MLP}_{\text{gate}}$，得

$$
(\alpha, \beta) = \text{MLP}_{\text{gate}}([v_{cls}; \Delta v]), \qquad v_{cls}^{new} = \alpha\, v_{cls} + \beta\, \Delta v
$$

## HCP

local / contextual camera bias。每个 camera $c$：

$$
H_c = \{h_c^{(l)}\}_{l \in L_{sub}}
$$

> viewpoint bias 在不同深度 transformer 表现不同。

HCP token 作垃圾桶，吸收非身份信息。

> **原文摘录 · 3.5 The Synergistic Perception Dual-Adapter Architecture**
>
> As detailed in Fig. 2(a) and Fig. 3, our dual-adapter architecture synergizes global prior enrichment with deep contextual awareness.
>
> **LoRA-GPG: Global Viewpoint Perception on [CLS].** The LoRA-GPG Module generates a global prior feature (GPF) to teach the [CLS] token (denoted as $v_{cls}$, which originates from CLIP’s visual encoder) the global viewpoint context. For each camera $c$, we generate a camera-specific spatial bias using two learnable low-rank matrices, $B_c \in \mathbb{R}^{H \times r}$ and $A_c \in \mathbb{R}^{r \times W}$ (where $r$ is the bottleneck rank). Their matrix multiplication ($\Delta W_c = B_c A_c$) efficiently yields a bias map matching the spatial resolution ($H \times W$) of the original image. This bias is then broadcasted across the channel dimension and combined with the original image feature $F_{img}$ via residual addition ($F_{\text{injected}} = \lambda \cdot F_{img} + \Delta W_c$). This design explicitly ensures that the injected feature simultaneously preserves the intrinsic visual perception of the original image and acquires the specific camera viewpoint perception. The feature is then passed through a pre-trained ResNet to extract the GPF: $\Delta v = \text{ResNet}_{GPF}(F_{\text{injected}})$. Critically, this ResNet serves solely as a generic feature extractor, and its parameters are kept strictly frozen (without any updates) during training. Crucially, these learned low-rank matrices ($B_c$ and $A_c$) are retained during the testing phase. By utilizing the specific camera ID of the test image, the model deterministically injects the corresponding global viewpoint prior during inference. Finally, a dynamic gating mechanism predicts weights $(\alpha, \beta) = \text{MLP}_{gate}([v_{cls}; \Delta v])$ to fuse the features into the final, globally perceived [CLS] token: $v_{cls}^{new} = \alpha \cdot v_{cls} + \beta \cdot \Delta v$.
>
> **HCP: Local Viewpoint Perception on Other Tokens.** The HCP module models local contextual bias using a set of layer-specific deep visual prompts, denoted as $H_c = \{h_c^{(l)}\}_{l \in L_{sub}}$, where $L_{sub}$ is a predefined subset of deep layers. These are independent learnable embeddings specifically indexed by the camera ID ($c$) for each target layer. At the input layer ($l = 0$), the initial prompt $h_c^{(0)}$ is concatenated with the globally perceived [CLS] token ($v_{cls}^{new}$) and the standard image patch tokens ($P$): $Z^{(0)} = [v_{cls}^{new}; P; h_c^{(0)}]$. As the sequence propagates, self-attention naturally dilutes specific biases. To explicitly counter this and maintain a concentrated focus, at each subsequent target layer $l \in L_{sub}$, a fresh, layer-specific camera prompt $h_c^{(l)}$ is injected into the sequence via residual addition (e.g., $Z^{(l)}_{\text{prompt}} \leftarrow Z^{(l)}_{\text{prompt}} + h_c^{(l)}$). This hierarchical injection creates an explicit “information sink” at multiple semantic depths, forcing the prompt tokens to progressively absorb camera-specific variations. Crucially, these learned prompts $H_c$ are retained during the testing phase. By injecting the corresponding parameters based on the test image’s camera ID, the model deterministically filters out the specific viewpoint bias, thereby allowing the patch tokens $P$ to focus exclusively on a purer, viewpoint-invariant identity representation for cross-camera retrieval.
>
> **Architectural Synergy: Disentanglement for Robust ReID.** The combination of LoRA-GPG (Global → [CLS]) and HCP (Local → Other Tokens) creates a synergistic perception that enables the model to decouple identity from viewpoint. The resulting purified [CLS] feature serves as a high-quality input for the discriminative ReID task loss, supporting the overall BO framework.
