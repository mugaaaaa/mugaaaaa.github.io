---
title: "DiVE 论文笔记"
published: 2026-08-14
description: "DiVE：用外部纯 RGB 数据经扩散模型生成红外图像，扩充 VI-ReID 训练集；以文本 token 解耦身份与模态。"
tags: [Paper Notes, ReID, VI-ReID, Diffusion Model, Textual Inversion, LoRA]
category: paper-notes
draft: false
lang: zh_CN
---

> xournal++ 笔记转录

# 0. Brief

原始 VI-ReID 训练集（如 SYSU-MM01）分成：

- $V$（可见光）
- $I$（红外）

引入外部纯 RGB 数据集 $V_{\text{Ext}}$（如 Market / CUHK），$V_{\text{Ext}} \overset{\text{生成}}{\Longrightarrow} I_{\text{Ext}}$。

并集扩充：

$$
V^* = V \cup V_{\text{Ext}}, \qquad I^* = I \cup I_{\text{Ext}}
$$

# 1. Method

统一映射函数 $\mathcal{F}$：

$$
\mathcal{F}: x_n^k \to ([p], [k])
$$

- $[p]$ 为身份 $p$ 的隐式文本表述
- $[k]$ 为模态 $k \in \{V, I\}$ 的隐式文本表述

经过 $T(\cdot)$：$T([p], [k]) = $ “a $[k]$ photo of $[p]$ person”

生成时自由重组：$x^s = G\big(T([p^E], [I])\big)$

> **解耦身份与模态：**
>
> 同一 $p^{VI}$ 的 $(x_i^V, x_j^I)$ 被映射到同一 $[p^{VI}]$，则差异由 $[V]$ 或 $[I]$ 吸收——靠身份一致性的监督信号。

# 2. 架构

![DiVE 架构](./figures/dive-architecture.png)

## 联合损失

$$
\mathbb{E}_{x, p, \epsilon, t}\Big[\big\|\epsilon - (\epsilon_\theta + \Delta\epsilon_\theta)\big(z_t,\, t,\, \Gamma(T([p], [k]))\big)\big\|_2^2\Big]
$$

可优化的参数：

- 每个 ID 的 Embedding $\Gamma([p])$
- LoRA 分支的 $\Delta\epsilon_\theta$

→ **联合训练**。
