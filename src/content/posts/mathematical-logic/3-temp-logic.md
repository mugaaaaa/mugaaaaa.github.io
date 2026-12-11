---
title: "数理逻辑：时态逻辑"
published: 2026-12-07
description: "数理逻辑的时态逻辑部分"
tags: [Mathematical Logic, Temporary Logic, Math]
category: math
draft: false
lang: zh_CN
---

# 时态逻辑

## 一、

* **线性时间逻辑**　路径
* **分支时间逻辑**　树形

## 二、线性时序逻辑文法

$$
\varphi ::= p \mid \neg \varphi \mid \varphi \land \psi \mid X\varphi \mid F\varphi \mid G\varphi \mid \varphi U \psi
$$

* $X$: next.
* $F$: Future　某个未来状态
* $G$: Globally　所有未来状态
* $U$: Until
* $FGp$：最终总是　$\exists i \ge 1,\; \forall j \ge i,\; p \in L(s_j)$（$\exists i$，$i$ 往后的 $p$ 都成立）
* $GFp$：总是最终　$p$ 在路径出现无穷多次

## 三、迁移系统 $M = (S, \to, L)$

* $S$: state set.
* $\to$: 变迁关系　$\text{s.t. } \forall s \in S,\; \exists s' \in S,\text{ satisfies } s \to s'$
* $L$: 标记函数　$S \to \mathcal{P}(\text{Atoms})$
* **路径**：$M = (S, \to, L)$ 中的无穷状态序列 $s_1, s_2, \dots$，写为 $\pi = s_1 \to s_2 \to \dots$
  * $\pi^i = s_i \to s_{i+1} \dots$　由 $s_i$ 开始

**语义定义：**

* $\pi \models p \iff p \in L(s_1)$
* $\pi \models \neg \varphi \iff \pi \not\models \varphi$
* $\pi \models \varphi \land \psi \iff \pi \models \varphi \text{ and } \pi \models \psi$
* $\pi \models X\varphi \iff \pi^2 \models \varphi$
* $\pi \models F\varphi \iff \exists i \ge 1,\; \text{s.t. } \pi^i \models \varphi$
* $\pi \models G\varphi \iff \forall i \ge 1,\; \pi^i \models \varphi$
* $\pi \models \varphi U \psi \iff \exists i,\; \text{s.t. } \pi^i \models \psi,\text{ 且 } \forall j = 1, \dots, i-1,\text{ 都有 } \pi^j \models \varphi$

**示例迁移系统 $M = (S, \to, L)$：**
<div align="center">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 310" width="400" height="310">
  <defs>
    <style>
      .math-italic { font-family: "Latin Modern Math", "STIX Two Text", "Times New Roman", Georgia, serif; font-style: italic; fill: #111111; }
      .math-roman { font-family: "Latin Modern Math", "STIX Two Text", "Times New Roman", Georgia, serif; font-style: normal; fill: #111111; }
      .state-label { font-family: "Latin Modern Math", "STIX Two Text", "Times New Roman", Georgia, serif; font-style: italic; font-size: 15.5px; fill: #333333; }
      .state-sub { font-style: normal; font-size: 10.5px; }
      .prop-text { font-family: "Latin Modern Math", "STIX Two Text", "Times New Roman", Georgia, serif; font-style: italic; font-size: 17px; fill: #111111; }
      .edge { fill: none; stroke: #1a1a1a; stroke-width: 1.45; stroke-linecap: round; }
      .node-circle { fill: #ffffff; stroke: #1a1a1a; stroke-width: 1.5; }
    </style>
    <marker id="arrow" viewBox="0 0 12 10" refX="8.5" refY="5" markerWidth="12" markerHeight="10" orient="auto" markerUnits="userSpaceOnUse">
      <path d="M 1.2,1.6 L 11,5 L 1.2,8.4 L 3.4,5 Z" fill="#1a1a1a"/>
    </marker>
    <marker id="arrow-rev" viewBox="0 0 12 10" refX="3.5" refY="5" markerWidth="12" markerHeight="10" orient="auto" markerUnits="userSpaceOnUse">
      <path d="M 10.8,1.6 L 1,5 L 10.8,8.4 L 8.6,5 Z" fill="#1a1a1a"/>
    </marker>
  </defs>
  <rect width="400" height="310" fill="#ffffff"/>
  <rect x="10" y="10" width="380" height="290" rx="2" fill="none" stroke="#e2e2e2" stroke-width="0.9"/>
  <g transform="translate(28, 38)">
    <text x="0" y="0" font-size="16"><tspan class="math-italic">M</tspan><tspan class="math-roman"> = (</tspan><tspan class="math-italic">S</tspan><tspan class="math-roman">, &#x2192;, </tspan><tspan class="math-italic">L</tspan><tspan class="math-roman">)</tspan></text>
    <line x1="0" y1="8" x2="98" y2="8" stroke="#d0d0d0" stroke-width="0.75"/>
  </g>
  <g id="transitions">
    <line class="edge" x1="168.5" y1="120.6" x2="116.5" y2="210.4" marker-start="url(#arrow-rev)" marker-end="url(#arrow)"/>
    <line class="edge" x1="199.0" y1="116.2" x2="253.5" y2="210.4" marker-end="url(#arrow)"/>
    <line class="edge" x1="128.0" y1="239.0" x2="237.0" y2="239.0" marker-end="url(#arrow)"/>
    <path class="edge" d="M 294.7,225.9 C 338.9,202.4 338.9,275.6 299.1,254.5" marker-end="url(#arrow)"/>
  </g>
  <g id="states">
    <circle class="node-circle" cx="185" cy="92" r="28"/>
    <text class="prop-text" x="185" y="96" text-anchor="middle">p<tspan class="math-roman">, </tspan>q</text>
    <text class="state-label" x="185" y="51" text-anchor="middle">s<tspan class="state-sub" dy="3.5">0</tspan></text>
    <circle class="node-circle" cx="100" cy="239" r="28"/>
    <text class="prop-text" x="100" y="243" text-anchor="middle">q<tspan class="math-roman">, </tspan>r</text>
    <text class="state-label" x="100" y="285" text-anchor="middle">s<tspan class="state-sub" dy="3.5">1</tspan></text>
    <circle class="node-circle" cx="270" cy="239" r="28"/>
    <text class="prop-text" x="270" y="243.5" text-anchor="middle">r</text>
    <text class="state-label" x="270" y="285" text-anchor="middle">s<tspan class="state-sub" dy="3.5">2</tspan></text>
  </g>
</svg>
</div>

- $s_0: \{p, q\}$，$s_1: \{q, r\}$，$s_2: \{r\}$ $s_0 \leftrightarrow s_1$，$s_0 \to s_2$，$s_1 \to s_2$，$s_2 \to s_2$（自环）
- **路径**：
  - $\pi_1$: $(s_0 s_1)^\infty$
  - $\pi_2$: $(s_0 s_1)^+ s_2^\infty$
  - $\pi_3$: $(s_0 s_1)^* s_0 s_2^\infty$
> `+` limited repeat，`∞` unlimited

**验证以下性质：**

* $M, s_0 \models p \land q,\; Xr,\; G\neg(p \land r)$ ✓
  * $p \land q$ ✓
  * $Xr$: $s_1(q, r)$、$s_2(r)$ ✓
  * $G\neg(p \land r)$ ✓
* $M, s_0 \models F(\neg q \land r) \to FGr$ ✓
  * $F(\neg q \land r)$: $s_2(r)$ ✓；$FGr$: $s_2(r)$ ✓
* $M, s_0 \models GFp \to GFr$ ✓
  * $GFp$ 要求不进入 $s_2$（$\pi_1: (s_0 s_1)^\infty$），满足 $GFr$（无限次经过 $s_1$）
  * 若为 $\pi_2, \pi_3$，$GFp$ 为假，空真

> $F\varphi \equiv \top U \varphi$

---

#### 四、等价式

**对偶律与分配律**：
* $\neg F\varphi \equiv G\neg\varphi$
* $\neg G\varphi \equiv F\neg\varphi$
* $\neg X\varphi \equiv X\neg\varphi$
* $F(\varphi \lor \psi) \equiv F\varphi \lor F\psi$
* $G(\varphi \land \psi) \equiv G\varphi \land G\psi$
  
**幂等律**：
* $FF\varphi \equiv F\varphi$
* $GG\varphi \equiv G\varphi$

**吸收律**：
* $FGF\varphi \equiv GF\varphi$（后面就是无限多）
* $GFG\varphi \equiv FG\varphi$（无论从哪里往后看都不影响）
* 无限路径上，有限前缀不影响无限长后缀的长期性质。最外层算子被内层吸收

**展开式与完备性**：
* $F\varphi \equiv \varphi \lor XF\varphi,\qquad G\varphi \equiv \varphi \land XG\varphi$
* $\varphi U \psi \equiv \psi \lor \varphi \land X(\varphi U \psi)$
* $X, U, \neg$ 是完备的
