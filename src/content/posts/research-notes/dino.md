---
title: "DINO 论文/模型笔记"
published: 2026-08-10
description: "DINO 自蒸馏框架：Teacher/Student 双网络、multi-crop、centering 与 sharpening、EMA 更新，以及相关研究脉络。"
tags: [Paper Notes, DINO, Self-Supervised Learning, ViT, Knowledge Distillation]
category: paper-notes
draft: false
lang: zh_CN
---

> xournal++ 笔记转录

# Brief

DINO 是一个**训练框架**，而非一个 Backbone。

两个网络：Teacher / Student，即 $f_{\theta_t}$ / $f_{\theta_s}$。

Teacher 是 Student 的历史平滑，并无更多先验知识，整个框架是「**自蒸馏**」。

> - Teacher 看 global crop 1/2
> - Student 看 global crop 1/2 和 local crop 1~8
>
> → 训练 Student 在看到局部时也能识别正确的语义。

# Forward

![DINO 前向流程](./figures/dino-forward.svg)

**DINO Projection head**

$$
\text{CLS feature} \to \text{Linear} \to \text{GELU} \to \text{Linear} \to \text{GELU} \to \text{Linear} \to L_2\ \text{Normalization} \to \text{weight normalization Linear}
$$

输出：$K = 65536$ 个类（无语义信息），只是分类而已。

## Teacher

logits $z_t$：

1. centering：$z_t' = z_t - c$
2. sharpening：$p_t = \operatorname{softmax}\left(\dfrac{z_t - c}{\tau_t}\right)$，其中 $\tau_t$ 是 temperature

## Student

logits $z_s$：

1. $p_s = \operatorname{softmax}\left(\dfrac{z_s}{\tau_s}\right)$
2. $L = H(p_t, p_s) = -\sum_k p_t^{(k)} \log p_s^{(k)}$

- 蒸馏：GT Label → Student
- DINO：Teacher → Student

> **Multi-crop Loss**
>
> ```text
> for teacher global view:
>     for student view:
>         if same: skip
>         else: CE(teacher, student)
> ```

$$
L = \sum_{x \in \{G_1, G_2\}} \ \sum_{\substack{x' \in V \\ x' \neq x}} H\big(p_t(x),\, p_s(x')\big)
$$

其中 $V = \{G_1, G_2, L_1, \dots, L_8\}$。

# Backward

Teacher 不 BP！

- Student：$\theta_s \leftarrow \theta_s - \eta \nabla L$
- Teacher：$\theta_t \leftarrow m\,\theta_t + (1 - m)\,\theta_s$（EMA / momentum teacher）

原文中 $m$：$0.996 \xrightarrow{\text{gradually}} 1$。

# How to prevent collapse?

前述的 centering 和 sharpening。

# 相关研究脉络

![DINO 相关研究脉络](./figures/dino-lineage.svg)
