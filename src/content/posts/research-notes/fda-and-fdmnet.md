---
title: "数字图像处理相关：FDA 与 FDMNet"
published: 2026-08-12
description: "频域视角的跨域/跨模态方法：FDA 的低频幅度谱替换；FDMNet 的实例自适应幅度滤波（IAF）、相位保持归一化（PPNorm）、模态对抗学习与各项损失。"
tags: [Paper Notes, ReID, VI-ReID, Fourier Transform, Domain Adaptation]
category: paper-notes
draft: false
lang: zh_CN
---

> xournal++ 笔记转录

# Brief

## ① FDA：跨域 CV，Fourier Domain Adaptation

phase / low amplitude：

$$
\text{image} \xrightarrow{\text{FFT}} (P_s,\ A_t^{\text{low}}), \qquad A_s^{\text{low}} \to A_t^{\text{low}}
$$

then reverse FFT：

$$
I_{s \to t} = \mathcal{F}^{-1}(A_{\text{mixed}},\ P_s)
$$

不是 ReID，且只关注低层统计特征。

## ② FDMNet

寻找 $A = A_{\text{shared}} + A_{\text{modality-specific}}$，并学到 $M \odot A \approx A_{\text{shared}}$。

# FDMNet

![FDMNet 整体架构](./figures/fdmnet-architecture.png)

## ① 目标

对于输入 $x^V$（Visible）和 $x^I$（Infrared），希望 $f(x_i^V) \approx f(x_i^I)$。

## ② IAF（Instance-adaptive Amplitude Filter）

input：$X_i \in \mathbb{R}^{H \times W \times C}$

Fourier transform：$\mathcal{F}(X_i)$

$$
F(u, v) = A(u, v)\, e^{jP(u, v)}
$$

$$
A(X) = |\mathcal{F}(X)| \in \mathbb{R}^{H \times (\lfloor W/2 \rfloor + 1) \times C}, \qquad P(X) = \arg \mathcal{F}(X)
$$

$$
A(X_i) \to 1\times1\ \text{conv} \to \text{BN} \to \text{ReLU} \to A_i'
$$

- $u \leftarrow \text{AvgPool}(A_i')$
- $v \leftarrow \text{MaxPool}(A_i')$
- $[u, v] \to 3\times3\ \text{conv} \to \sigma \to M_i$

> $$
> M_i = \sigma\Big(\text{Conv}_{3\times3}\big[\text{AvgPool}(A_i'),\ \text{MaxPool}(A_i')\big]\Big)
> $$
>
> $M_i(u, v)$ 是一张 frequency attention map，即 $\hat{A}(X_i) = M_i \odot A(X_i)$。

$$
\hat{A}(X_i) \leftarrow M_i \odot A(X_i), \qquad \hat{X}_i = \mathcal{F}^{-1}\big(\hat{A}(X_i),\ P(X_i)\big)
$$

Loss：

$$
X^V \xrightarrow{\text{process}} \hat{X}^V, \qquad X^G \xrightarrow{\text{process}} \hat{X}^G
$$

$$
L_{con} = \frac{1}{n} \sum_i \|\hat{X}_i^V - \hat{X}_i^G\|_1
$$

## ③ PPNorm（Phase-Preserving Normalization）

根据：phase ≈ semantic / structure。amplitude 用 IN 后的，phase 用原始的。

$$
\text{PPNorm}(Z) = \mathcal{F}^{-1}\big[A(Z^{\text{norm}}),\ P(Z)\big]
$$

![PPNorm 流程（手绘转绘）](./figures/fdmnet-ppnorm.svg)

![论文 Figure 4：PPNorm 模块结构](./figures/fdmnet-ppnorm-paper.png)

> that is
>
> $$
> \begin{cases}
> \text{Amplitude}_{\text{out}} = \text{Amplitude}_{\text{IN}(Z)} \\
> \text{Phase}_{\text{out}} = \text{Phase}_Z
> \end{cases}
> $$
>
> IN 抑制 instance statistics，更加 modality-invariant。
>
> 作者使用 ResNet-50，默认把 stage-4 的 BN 换成 PPNorm。

## ③ Modality Adversarial Learning

**Modality Discriminator：**

- suppose feature：$f_i$
- output of discriminator：$p_m(f_i) = [p(V), p(I)]$
- GT tag：$t^V = [1, 0]$，$t^I = [0, 1]$

discriminator try to：RGB → $[1, 0]$，IR → $[0, 1]$

$$
L_m = -\sum_i t_i \log p_m(f_i)
$$

> 但是我们不能让 discriminator 识别成功。

IAF + Backbone expect that $p_m(f_i) \to [0.5, 0.5]$，define fake modality target：$o_i = [0.5, 0.5]$，then：

$$
L_e = -\sum_i o_i \log p_m(f_i)
$$

![模态判别器与 IAF + Backbone 对抗](./figures/fdmnet-adversarial.svg)

> 理想状态 $p(V \mid f) = p(I \mid f) = 0.5$，即 $I(f; \text{modality})$ 尽可能小。
>
> 和 DANN / Gradient Reversal 有点像，做法上是交替优化 discriminator 和 feature extractor。

## ④ Loss

### 1. Shared identity classifier $L_{id}$

$$
L_{id} = -\frac{1}{n} \sum_i y_i^V \log p(f_i^V) - \frac{1}{m} \sum_i y_i^I \log p(f_i^I)
$$

### 2. Center Cluster Loss $L_{cc}$

1. 同一个 ID 的 $f_i^V, f_i^I$ 都要靠近 $c_y$：$\|f_i - c_{y_i}\|_2 \to 0$

   $$
   \frac{1}{n+m} \sum_i \|f_i - c_{y_i}\|^2
   $$

2. 不同 ID $c_y, c_j$ 要保持 margin：$\|c_y - c_j\|_2 \geq \rho$

   $$
   \frac{2}{T(T-1)} \sum_{k<j} \big[\rho - \|c_k - c_j\|_2\big]_+, \quad \text{where } [x]_+ = \max(0, x)
   $$

$$
L_{cc} = \frac{1}{n+m} \sum_i \|f_i - c_{y_i}\|^2 + \frac{2}{T(T-1)} \sum_{k<j} \big[\rho - \|c_k - c_j\|_2\big]_+
$$

### 3. Modality Confusion Loss $L_e$

> modality discriminator：
>
> $$
> L_m = -\frac{1}{n+m} \sum_i t_i \log p_m(f_i), \quad \text{where } t^V = [1, 0],\ t^I = [0, 1]
> $$
>
> 但是 Backbone + IAF 要反着来：
>
> $$
> L_e = -\frac{1}{n+m} \sum_i o_i \log p_m(f_i), \quad \text{where } o_i = [0.5, 0.5]
> $$
>
> 在 $p_V = p_I = 0.5$ 时最小，逼迫 Backbone + IAF 不学模态特征。

### 4. RGB-Gray Consistency Loss

$$
L_{con} = \frac{1}{n} \sum_{i=1}^{n} \|\hat{X}_i^V - \hat{X}_i^G\|_1
$$

$\text{IAF}(X^V) \approx \text{IAF}(X^G)$

> 用于监督 IAF 学习 frequency mask 的：
>
> $$
> \hat{A}^V = M^V \odot A^V, \qquad \hat{X}^V = \mathcal{F}^{-1}(\hat{A}^V,\ P^V)
> $$
>
> $$
> L_{con} \to \hat{X}^V \to \hat{A}^V \to M^V \to \text{Mask Generator}
> $$
