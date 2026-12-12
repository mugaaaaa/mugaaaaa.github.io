---
title: "Diffusion Model 笔记"
published: 2026-08-11
description: "扩散模型速记：Stable Diffusion 组件、前向/反向扩散、采样公式、条件扩散与 Cross-Attention、Classifier-Free Guidance。"
tags: [Paper Notes, Diffusion Model, Stable Diffusion, Generative Model]
category: paper-notes
draft: false
lang: zh_CN
---

> xournal++ 笔记转录

# Brief

Components（classic SD）：

- CLIP text encoder
- VAE
- U-Net
- Scheduler

# 1. Forward Diffusion Process

$$
q(\vec{x}_t \mid \vec{x}_{t-1}) = \mathcal{N}\big(\sqrt{1-\beta_t}\,\vec{x}_{t-1},\ \beta_t I\big)
$$

let $\alpha_t = 1 - \beta_t$, then

$$
\vec{x}_t = \sqrt{\alpha_t}\,\vec{x}_{t-1} + \sqrt{1-\alpha_t}\,\vec{\epsilon}, \quad \text{where } \vec{\epsilon} \sim \mathcal{N}(0, I)
$$

By the increasing of $T$, $\vec{x}_T \to \mathcal{N}(0, I)$.

define $\bar{\alpha}_t = \prod_{s=1}^{t} \alpha_s$, then

$$
\boxed{\vec{x}_t = \sqrt{\bar{\alpha}_t}\,\vec{x}_0 + \sqrt{1-\bar{\alpha}_t}\,\vec{\epsilon}}, \quad \text{where } \vec{\epsilon} \sim \mathcal{N}(0, I)
$$

We train the network to learn to predict noise $\vec{\epsilon}$.

- network：$\vec{\epsilon}_\theta(\vec{x}_t, t)$
- output：$\hat{\epsilon}$
- Loss：$L = \mathbb{E}\big[\|\vec{\epsilon} - \vec{\epsilon}_\theta(\vec{x}_t, t)\|_2^2\big]$（MSE）

# 2. Backward Diffusion Process

In forward, we know $q(\vec{x}_t \mid \vec{x}_{t-1})$, but we need to generate $p(\vec{x}_{t-1} \mid \vec{x}_t)$.

We use a network $p_\theta(\vec{x}_{t-1} \mid \vec{x}_t)$, usually let

$$
p_\theta(\vec{x}_{t-1} \mid \vec{x}_t) = \mathcal{N}\big(\mu_\theta(\vec{x}_t, t),\ \Sigma_t\big)
$$

then sampling：

$$
\vec{x}_{t-1} = \frac{1}{\sqrt{\alpha_t}}\left(\vec{x}_t - \frac{1-\alpha_t}{\sqrt{1-\bar{\alpha}_t}}\,\vec{\epsilon}_\theta(\vec{x}_t, t)\right) + \sigma_t \vec{z}, \quad \text{where } \vec{z} \sim \mathcal{N}(0, I)
$$

↑ 这一采样公式来自下面的后验：

$$
q(\vec{x}_{t-1} \mid \vec{x}_t, \vec{x}_0) = \mathcal{N}\big(\tilde{\mu}_t(\vec{x}_t, \vec{x}_0),\ \tilde{\beta}_t I\big)
$$

where

$$
\tilde{\mu}_t = \frac{\sqrt{\bar{\alpha}_{t-1}}\,\beta_t}{1-\bar{\alpha}_t}\,\vec{x}_0 + \frac{\sqrt{\alpha_t}\,(1-\bar{\alpha}_{t-1})}{1-\bar{\alpha}_t}\,\vec{x}_t,
\qquad
\tilde{\beta}_t = \frac{1-\bar{\alpha}_{t-1}}{1-\bar{\alpha}_t}\,\beta_t
$$

> **We didn't have $\vec{x}_0$!**
>
> $$
> \vec{x}_0 = \frac{\vec{x}_t - \sqrt{1-\bar{\alpha}_t}\,\vec{\epsilon}}{\sqrt{\bar{\alpha}_t}}
> \quad \to \quad \text{use the output } \hat{\epsilon} \text{ from U-Net}
> $$
>
> $$
> \hat{x}_0 = \frac{\vec{x}_t - \sqrt{1-\bar{\alpha}_t}\,\vec{\epsilon}_\theta(\vec{x}_t, t)}{\sqrt{\bar{\alpha}_t}}
> $$
>
> Bring it back to the former formula……

# 3. Conditional Diffusion

Means we want to control the output images; condition is described as “$c$”.

$$
\vec{\epsilon}_\theta(\vec{x}_t, t) \to \vec{\epsilon}_\theta(\vec{x}_t, t, c)
$$

Generally, we use CLIP Text Encoder to give the “$c$”：

$$
\text{text} \to \text{CLIP TE} \to c
$$

**How to control the images?** Cross-Attention

- $F$ → image feature
- $c$ → text token

$$
Q = F W_Q, \quad K = c\, W_K, \quad V = c\, W_V
$$

# 4. Classifier-Free Guidance

The model learns simultaneously：

- conditional：$\vec{\epsilon}_\theta(\vec{x}_t, t, c)$
- unconditional：$\vec{\epsilon}_\theta(\vec{x}_t, t, \varnothing)$

When generating：

$$
\hat{\epsilon} = \vec{\epsilon}_{\text{uncond}} + w\,(\vec{\epsilon}_{\text{cond}} - \vec{\epsilon}_{\text{uncond}})
$$

# 5. Variational Auto-Encoder 变分自编码器

（未完）

相关：[随机过程：扩散模型](../../stochastic-process/diffuision-model/)
