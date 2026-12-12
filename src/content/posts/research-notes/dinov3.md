---
title: "DINOv3 笔记"
published: 2026-09-09
description: "DINO → iBOT → DINOv2 → DINOv3 的演化路线梳理。"
tags: [Paper Notes, DINO, DINOv3, Self-Supervised Learning]
category: paper-notes
draft: false
lang: zh_CN
---

> xournal++ 笔记转录

可以把这四个模型理解成一条非常清晰的演化路线：

> **DINO**：跨视图的“整图语义”自蒸馏
>
> ↓
>
> **iBOT**：在 DINO 上加入 masked patch 自蒸馏，让局部 token 也有语义
>
> ↓
>
> **DINOv2**：把 DINO + iBOT 做成可扩展的通用视觉 backbone，并强化特征空间与 dense feature
>
> ↓
>
> **DINOv3**：继续沿用 DINOv2 的 DINO+iBOT 主体，但解决“大模型长时间训练后 patch feature 退化”的问题，并进一步扩大到 7B / 1.7B 图像规模

这个脉络非常重要，因为 **DINOv2、DINOv3 并不是把 DINO 的算法完全推翻重做**。尤其 DINOv3，它的基础 SSL objective 仍然是 DINO + iBOT + KoLeo，**真正的新核心是 scale + Gram Anchoring + architecture/training recipe**。

相关：[DINO 论文/模型笔记](../dino/)
