---
title: "MoCoOp 论文笔记"
published: 2026-08-26
description: "Mixture of Prompts Learning for Vision-Language Models：把一个 soft prompt 变成多个 Prompt Experts，由 Router 按图像选 Top-K 加权。"
tags: [Paper Notes, CLIP, Prompt Learning, CoOp, Mixture of Experts, Vision-Language]
category: paper-notes
draft: false
lang: zh_CN
---

> xournal++ 笔记转录

**Mixture of prompts learning for vision-language models（MoCoOp）**

一个 Prompt 变成多个 Prompt Experts：

- CoOp：$sp$
- MoCoOp：$sp_1, sp_2, \dots, sp_G$，where each $sp_g = [sp_{g,1}, sp_{g,2}, \dots, sp_{g,M}]$

```text
Expert 1:
[X11] [X12] [X13] ... [X1M]

Expert 2:
[X21] [X22] [X23] ... [X2M]

Expert 3:
[X31] [X32] [X33] ... [X3M]

...

Expert G:
[XG1] [XG2] [XG3] ... [XGM]
```

![MoCoOp Figure 1：不同风格的图像对应不同的 hard prompt 集合，启发了 soft prompt 的混合](./figures/mocoop-fig1.png)

选中专家 $sp_i, sp_j$，则对于类别 $c$，构造

$$
[sp_i, \text{CLASS}_c], \qquad [sp_j, \text{CLASS}_c]
$$

$$
h_{p,i}^c = f_{\text{text}}([sp_i, \text{CLASS}_c]), \qquad h_{p,j}^c = f_{\text{text}}([sp_j, \text{CLASS}_c])
$$

$$
h^c(x) = \sum_{k \in \text{TopK}(x)} \tilde{\omega}_k(x)\, h_{p,k}^c
$$

![MoCoOp Figure 2：整体框架](./figures/mocoop-fig2.png)
