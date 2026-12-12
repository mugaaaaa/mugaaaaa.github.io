---
title: "VIPerson 论文笔记"
published: 2026-08-16
description: "VIPerson：用扩散模型合成可见光-红外行人数据的三段式管线——FIG 造身份、跨相机多样化、风格注入。"
tags: [Paper Notes, ReID, VI-ReID, Diffusion Model, Synthetic Data]
category: paper-notes
draft: false
lang: zh_CN
---

> xournal++ 笔记转录

# 0. Brief

文中表述：三段式管线（实际代码分数个阶段）。

数据集形式化：$D = \{X_1, \dots, X_p\}$，$X_i$ 为 intra-ID group。

> 看产物应该是 4 个相近身份一组，但是很多产物每组只用 `_0`，少数用了 `_0`、`_1`。

![VIPerson 三段式管线（手绘转绘）](./figures/viperson-pipeline.svg)

# 1. FIG

唯一要训的只有 FIG：

1. 在 MALS 训，先用 IP-Adapter 把训练图统一调整姿态
2. 条件：
   1. BLIP 为每张行人图生成含 4 个属性的文本描述 $d$（性别/年龄，上装，下装，鞋）
   2. CLIP 的 Text Encoder $\varphi$ 提取 $\varphi(d)$，注入 FIG 的 Cross-Attn 层

Loss 为标准 LDM（$\varphi(d)$ 即条件 $c$）：

$$
L_{LDM} = \mathbb{E}_{z, \epsilon, t}\big[\|\epsilon - \epsilon_\theta(z_t, t, \varphi(d))\|_2^2\big]
$$

Hard Identity：数据生成时进行 hard-negative engineering。

# 2. Cross-camera Diversification

1. 生成不同 pose
2. 不同 scene

主动随机化。

# 3. Style Realization 风格化

实现：使用 StyleID。

> 不能直接用于红外生成。
