---
title: "大规模预训练模型汇总"
published: 2026-08-14
description: "Overview of Large-scale Pretrained Models：视觉/视觉-语言/任务基础模型一览，以及 CLIP、DINO、BLIP（MED 架构、ITC/ITM/LM、CapFilt）的细节。"
tags: [Paper Notes, CLIP, DINO, BLIP, Vision-Language, Pretrained Models]
category: paper-notes
draft: false
lang: zh_CN
---

> xournal++ 笔记转录

**Overview of Large-scale Pretrained Models**

# 0. Brief

Collection：

- **Vision only**
  - DINO / MAE / iBOT
  - DINOv2 / DINOv3
  - I-JEPA
- **Vision-Language**
  - CLIP / SigLIP
  - BLIP / BLIP-2
- **Task Foundation**
  - SAM / Grounding DINO
  - Florence-2
  - DETR

# 1. CLIP

**C**ontrastive **L**anguage-**I**mage **P**re-training

![CLIP 概览（论文 Figure 1）](./figures/lspm-clip.png)

$$
\text{sim}(I_i, T_i) \uparrow, \qquad \text{sim}(I_i, T_j) \downarrow \ (i \neq j)
$$

architecture：

- Image Encoder：ResNet or ViT
- Text Encoder：Text Transformer

Input $I_1, \dots, I_N$，$T_1, \dots, T_N$：

$$
v_i = f_{\text{image}}(I_i), \quad u_j = f_{\text{text}}(T_j), \qquad L_{ij} = \frac{v_i^\top u_j}{\tau}
$$

Loss：

① $I \to T$：

$$
p(T_j \mid I_i) = \frac{e^{v_i^\top u_j / \tau}}{\sum_k e^{v_i^\top u_k / \tau}}, \qquad
L_{I \to T} = -\frac{1}{N} \sum_i \log p(T_i \mid I_i)
$$

② $T \to I$：

$$
p(I_i \mid T_j) = \frac{e^{v_i^\top u_j / \tau}}{\sum_k e^{v_k^\top u_j / \tau}}, \qquad
L_{T \to I} = -\frac{1}{N} \sum_j \log p(I_j \mid T_j)
$$

final loss：

$$
L_{\text{CLIP}} = \frac{1}{2}(L_{I \to T} + L_{T \to I})
$$

symmetric contrastive loss.

# 2. DINO

## Forward

![DINO 前向（手绘转绘）](./figures/lspm-dino-forward.svg)

## Backward

![DINO 反向（手绘转绘）](./figures/lspm-dino-backward.svg)

$$
\theta_s \leftarrow \theta_s - \eta \nabla L, \qquad \theta_t \leftarrow m\,\theta_t + (1 - m)\,\theta_s
$$

更详细的笔记见 [DINO 论文/模型笔记](../dino/)。

# 3. BLIP

**B**ootstrapping **L**anguage-**I**mage **P**re-training for Unified Vision-Language Understanding and Generation

![BLIP Figure 1：Captioner 生成合成 caption，Filter 过滤噪声 caption](./figures/lspm-blip-fig1.png)

MED 架构：Multimodal mixture of Encoder-Decoder，一套权重分成 3 套模式。参考 ALBEF。

![BLIP Figure 2：预训练架构与目标](./figures/lspm-blip-fig2.png)

![BLIP 三种模式（手绘转绘）](./figures/lspm-blip-modes.svg)

## 1. Image Encoder

用的 ViT。

- input：$I \in \mathbb{R}^{H \times W \times 3}$
- patch Embedding：$X^{(0)} = [x_{cls}^{(0)}, x_1^{(0)}, \dots, x_N^{(0)}]$
- pass $N$ Transformer Block：$X^{(l)} = \text{Block}^{(l)}(X^{(l-1)})$

$$
V = X^{(L)} = [v_{cls}, v_1, v_2, \dots, v_N]
$$

## 2. Text Transformer

初始化自 BERT-base。

### 模式 1：Unimodal Encoder

$$
\begin{aligned}
I &\xrightarrow{\text{ViT}} v_{cls} \\
T &\xrightarrow{\text{BERT}} t_{cls}
\end{aligned}
\ \Bigg]\ \xrightarrow{\text{contrastive loss}} \text{ITC}
$$

假设有 pair $(I_1, T_1), \dots, (I_B, T_B)$：

$$
s_{ij} = \frac{\text{sim}(v_i, t_j)}{\tau}, \qquad \text{sim}(v, t) = \frac{v^\top t}{\|v\|\,\|t\|}
$$

$$
L_{I \to T} = -\frac{1}{B} \sum_i \log \frac{e^{s_{ii}}}{\sum_j e^{s_{ij}}}, \qquad
L_{T \to I} = -\frac{1}{B} \sum_i \log \frac{e^{s_{ii}}}{\sum_j e^{s_{ji}}}
$$

$$
L_{ITC} = \frac{1}{2}(L_{I \to T} + L_{T \to I})
$$

> **粗粒度语义对齐**

### 模式 2：Image-Grounded Text Encoder

> 在每个 Self-Attention 与 FFN 中加入一个 Cross-Attention。

- Text feature $H \to Q = H W_Q$
- Image feature $V \to K = V W_K$，$V' = V W_V$

$$
\text{CrossAttn}(H, V) = \operatorname{softmax}\left(\frac{QK^\top}{\sqrt{d}}\right) V'
$$

> 每一个 text token 主动去图像 patch 里找和自己相关的信息。

※ 该模式有专门的 [Encode] token：

- 文本输入：$[\text{Encode}, w_1, w_2, \dots, w_M]$
- 经过 SA + CA + FFN，得 $h_{\text{Encode}}$，是整个 $(I, T)$ pair 的多模态表示

$$
h_{\text{multimodal}} = h_{[\text{Encode}]}
$$

然后 ITM（Image-Text Matching）：

$$
y = \begin{cases} 1, & I, T \text{ match} \\ 0, & I, T \text{ do not match} \end{cases}
$$

[Encode] 进线性分类头：

$$
z = W_{ITM}\, h_{\text{Encode}} + b, \qquad p = \operatorname{softmax}(z), \qquad
\mathcal{L}_{ITM} = -\sum_c y_c \log p_c
$$

> 原文还有 Hard negative mining，找易混淆的相似对。

### 模式 3：Image-Grounded Text Decoder

> 之前的 Bidirectional SA 换成 Causal SA，也用了 Cross Attention。
>
> $$
> M_{ij} = \begin{cases} 0, & j \leq i \\ -\infty, & j > i \end{cases}
> \qquad
> \operatorname{softmax}\left(\frac{QK^\top}{\sqrt{d}} + M\right) V
> $$

LM Loss：

$$
p(T \mid I) = \prod_{t=1}^{M} p(w_t \mid w_{<t}, I), \qquad
\log p(T \mid I) = \sum_t \log p(w_t \mid w_{<t}, I)
$$

> 标准的 autoregressive language modeling cross entropy。

## 3. CapFilt

BLIP 名中的 Bootstrapping 来自此，用于重新构造数据。

$$
\text{CapFilt} = \text{Captioner} + \text{Filter}
$$

**Captioner**：先拿一个已经预训练的 BLIP MED：

![Captioner 的来源（手绘转绘）](./figures/lspm-blip-captioner.svg)

Captioner → 文中就是 image-grounded text decoder。给网图生成新 synthetic caption，如：

```text
原网页文字:
"IMG000123 shoes sale"

        ↓

Captioner:

"A woman wearing a red dress
 walking down the street."
```

**Filter**：自动生成的 caption 可能胡说，需再筛一遍。同时过滤原始网络文本 $T_w$ 和合成文本 $T_s$，若被 ITM 判为 unmatch 就丢弃。

![BLIP Figure 3：学习框架（Captioner + Filter 数据自举）](./figures/lspm-blip-fig3.png)

## 4. 下游任务适配

1. 图文检索：ITC 特征算相似度 top-k 候选，用 ITM 再重排
2. 图像描述：Decoder 模式，prompt：“a picture of”
