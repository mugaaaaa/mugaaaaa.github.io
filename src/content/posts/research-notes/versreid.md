---
title: "VersReID 论文笔记"
published: 2026-08-11
description: "VersReID：多场景 ReID 的 shared + scene-specific 知识，ReID Bank 用场景 prompt 联合训练，V-Branch 通过关系蒸馏（RKD）学到一组 versatile prompts。"
tags: [Paper Notes, ReID, ViT, Prompt Learning, Knowledge Distillation, DINO]
category: paper-notes
draft: false
lang: zh_CN
---

> xournal++ 笔记转录

![VersReID 框架：Stage 1 多场景 prompt 联合训练（ReID Bank）；Stage 2 场景 prompt 蒸馏（V-Branch）](./figures/versreid-framework.png)

# Brief

核心思路：shared knowledge + scene-specific knowledge

- General ReID
- Low-resolution
- Cloth-changing
- Occlusion
- Cross-modality

5 个场景各 $N$（$=2$）个可学习 token。不是 CLIP 那样的 text prompt，而是

$$
[\text{CLS}][\text{Patch}_1]\cdots[\text{Patch}_N][\text{prompt}_1][\text{prompt}_2]
$$

> 文中试过 text prompt，但是没有明显改善，结论：随机初始化，端到端学习。

框架：

$$
\text{DINO} \to \text{MPDA pretrain} \to \text{ReID Bank} \to \text{V-Branch}
$$

不过文中两阶段未包括预训练：ReID Bank → V-Branch。

# DINO 的作用

文章不是直接用 ImageNet 预训练的 ViT，而是先在 LUPerson 上做 DINO，学出 backbone，然后用有标签的数据集训 VersReID。

> 这里的 DINO 加入了 $T_{\text{ReID}}$，如：
>
> - $T_{\text{low-res}}$：blur
> - $T_{\text{cloth}}$：clothes generation
> - $T_{\text{occ}}$：……
> - $T_{\text{cross-modal}}$：……
>
> 然后学 $f(x) \approx f(T_{\text{scene}}(x))$，如
>
> - $f(x) \approx f(T_{\text{cloth}}(x))$
> - $f(x_{\text{RGB}}) \approx f(x_{\text{Gray}})$
> - ……

# MPDA

数据增强，一张图同时向多个方向退化。

# ReID Bank

一个共享 ViT backbone + 多组 scene-specific prompt。这个阶段是通过不同的「prompt」（和现在的 LLM 的 text prompt 不是同一个东西），只是 2 个 token。

训练数据写成 $\mathcal{X} = \{(x_i, y_i, s_i)\}$，分别是（image, id, scene label）。

> 在输入数据阶段就确定场景了。

输入 ViT 的 token sequence：

$$
z = [\text{CLS}, e_1, \dots, e_L, p_1, p_2]
$$

输出：

$$
h'_{\text{CLS}} = \sum_k A_{\text{CLS},k} V_k = \Big(\sum_{k \in \text{image}} + \sum_{k \in \text{prompt}}\Big) A_{\text{CLS},k} V_k
$$

> 加入 prompt 后会改变整个 ViT：多层 Transformer 后，$P_s \leftrightarrow E_i \leftrightarrow \text{CLS}$ 会反复交互，故 $P_s$ 会改变网络读取行人的方式。

参数更新的时候更新：

- Backbone $\theta$
- 对应 prompt $P_i$
- classifier $W_{\text{cls}}$（身份分类器，不是场景分类器）

> $W_{\text{cls}}: \mathbb{R}^{768} \to \mathbb{R}^{5038}$，用于训练 representation，不是最终本体。

![ReID Bank 的前向与损失（手绘转绘）](./figures/versreid-bank-flow.svg)

$$
L = L_{tri} + \text{CE}
$$

损失没有显式监督场景相关的东西，但梯度会传过去。

> 没有直接写进损失的必要，不然目标会和 ReID 任务冲突：$L_{\text{scene}}$ 要求场景可分 vs $L_{\text{ReID}}$ 希望跨场景身份对齐。

# V-Branch

第 2 阶段，冻结训好的 ReID Bank，把其中不同 scene prompt 的知识蒸馏到一个只有一组 versatile prompts 的 V-Branch。

**ReID Bank：**

$$
[\text{CLS}; E_i; P_{s_i}], \quad \text{where } P = \{P_{\text{general}}, P_{\text{low-res}}, \dots, P_{\text{cross}}\}
$$

$$
x_i + s_i \to P_{s_i} \to f_i
$$

**V-Branch：**

$$
[\text{CLS}; E_i; P^v], \quad \text{where } P^v = [p_1^v, p_2^v, \dots, p_M^v]\ (M = 5)
$$

$$
x_i \to P^v \to f_i'
$$

> 不是说把 5 组 prompt 都放进去，是随机初始化一个 $P^v$ 然后学出来。这里的 $M = 5$ 和之前的 $N = 5$（5 种场景）没有任何关系，数值巧合而已。
>
> 也不是 MoE：没有说 $\sum_{i=1}^{k} w_i p_i$，也不是 $x \to ?$，就是 $x_i \to [p_1^v, p_2^v, \dots, p_5^v]$。

训练时，V-Branch 去蒸馏冻结的 ReID Bank。V-Branch 没有直接收到场景信号，但是作为 Teacher 给出的目标 $f_i$ 已经受到 $P_{s_i}$ 影响，所以会间接学到。

## ★ Relational KD

考虑 2 个图像 $x_i, x_j$，Teacher 分别得出 $f_i, f_j$，Euclidean distance $d_{ij} = \|f_i - f_j\|_2^2$；Student 得 $f_i', f_j'$，$d_{ij}' = \|f_i' - f_j'\|_2^2$。

然后要求 $d_{ij} \approx d_{ij}'$，即

$$
L_{kd} = \sum_{i,j} \|d_{ij}' - d_{ij}\|_2^2
$$

> V-Branch 要复制的是 Teacher 的 feature embedding space 的关系，而不是 feature 的坐标。
>
> 文中说了认为 relation 比 feature 绝对坐标更重要，还比较了 L1、L2、KL、**RKD**。

$$
P^v, \theta_s \xleftarrow{\text{gradient descent}} L_{KD}
$$

该阶段完整 Loss：

$$
L_v = L_{tri} + L_{cls} + \alpha L_{KD}
$$

真实 ID label 监督 + ReID Bank Teacher。

> 他们 ViT 结构相同，但不共享权重。
