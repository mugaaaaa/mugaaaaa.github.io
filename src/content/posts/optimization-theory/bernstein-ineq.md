---
title: "最优化：Bernstein 不等式的证明"
published: 2026-12-01
description: "Bernstein 不等式的证明"
tags: [Optimization Theory, Proof, Inequality, Math]
category: math
draft: false
lang: zh_CN
---

# Bernstein 不等式

## Bernstein's Inequality

$X_1 \perp\!\!\!\perp \dots \perp\!\!\!\perp X_m$, $\mathbb{E}[X_i] = 0$, $|X_i| \le M\ \text{a.s.}$

Let $v = \sum_{i=1}^m \operatorname{Var}(X_i)$, then $\forall \varepsilon \in \mathbb{R}^+$:

$$
\mathbb{P}\left\{\sum_{i=1}^m X_i \ge \varepsilon\right\} \le e^{-\frac{\varepsilon^2}{2(v + M\varepsilon/3)}}
$$

$$
\left(\mathbb{P}\left\{\left|\sum_{i=1}^m X_i\right| \ge \varepsilon\right\} \le 2 e^{-\frac{\varepsilon^2}{2(v + M\varepsilon/3)}}\right)
$$

## 需要的一些工具

### 1. 

当 $0 \le u < 3$ 时：

$$
\sum_{k=2}^\infty \frac{u^k}{k!} = e^u - 1 - u \le \frac{u^2}{2\left(1 - \frac{u}{3}\right)}
$$

Proof:

$$
\sum_{k=2}^\infty \frac{u^k}{k!} = \frac{u^2}{2} \sum_{k=2}^\infty \frac{2}{k!} u^{k-2} = \frac{u^2}{2} \sum_{j=0}^\infty \frac{2}{(j+2)!} u^j
$$

for all $j \ge 0$ 
$$
\frac{(j+2)!}{2} = 3 \cdot 4 \cdots (j+2) \ge 3^j
$$
therefore:
$$
\frac{2}{(j+2)!} \le \frac{1}{3^j}
$$
when $0 \le u < 3$:

$$
\sum_{k=2}^\infty \frac{u^k}{k!} \le \frac{u^2}{2} \sum_{j=0}^\infty \left(\frac{u}{3}\right)^j = \frac{u^2}{2\left(1 - \frac{u}{3}\right)} \quad \square
$$

### 2. 

$$
1 + x \le e^x, \quad x \in \mathbb{R}
$$

略


## Proof

Let $S_m = \sum_{i=1}^m X_i$.

$$
\begin{aligned}
\mathbb{P}\{|S_m| \ge \varepsilon\} &= 2\mathbb{P}\{S_m \ge \varepsilon\} = 2\mathbb{P}\left\{e^{\lambda S_m} \ge e^{\lambda \varepsilon}\right\} \\
&\le 2 \frac{\mathbb{E}[e^{\lambda S_m}]}{e^{\lambda \varepsilon}} \\
&= 2 \frac{\prod_{i=1}^m \mathbb{E}[e^{\lambda X_i}]}{e^{\lambda \varepsilon}}
\end{aligned}
$$

Consider $\mathbb{E}[e^{\lambda X}]$, where $|X| \le M$.

$$
e^{\lambda X} = 1 + \lambda X + \sum_{k=2}^\infty \frac{(\lambda X)^k}{k!}
$$

$$
\mathbb{E}[e^{\lambda X}] = 1 + \sum_{k=2}^\infty \mathbb{E}\left[\frac{(\lambda X)^k}{k!}\right]
$$

由于 $|X| \le M$，$k \ge 2$ 时有 $\mathbb{E}[X^k] \le \mathbb{E}[X^2] M^{k-2}$，故

$$
\mathbb{E}[e^{\lambda X}] \le 1 + \mathbb{E}[X^2] M^{-2} \sum_{k=2}^\infty \frac{(\lambda M)^k}{k!}
$$

又由于 $\sum_{k=2}^\infty \frac{u^k}{k!} = e^u - 1 - u \le \frac{u^2}{2\left(1 - \frac{u}{3}\right)}$，有

$$
\mathbb{E}[e^{\lambda X}] \le 1 + \frac{\lambda^2 \mathbb{E}[X^2]}{2\left(1 - \frac{\lambda M}{3}\right)} \le e^{\frac{\lambda^2 \mathbb{E}[X^2]}{2\left(1 - \frac{\lambda M}{3}\right)}}
$$

故

$$
\begin{aligned}
\mathbb{P}\{|S_m| \ge \varepsilon\} &\le 2 \frac{1}{e^{\lambda \varepsilon}} \prod_{i=1}^m \mathbb{E}[e^{\lambda X_i}] \\
&\le \frac{2}{e^{\lambda \varepsilon}} \prod_{i=1}^m e^{\frac{\lambda^2 \mathbb{E}[X_i^2]}{2\left(1 - \frac{\lambda M}{3}\right)}} \\
&= 2 e^{\frac{v}{2\left(1 - \frac{\lambda M}{3}\right)} \lambda^2 - \varepsilon \lambda} \\
&\le 2 e^{-\frac{\varepsilon^2}{2(v + M\varepsilon/3)}} \quad \square
\end{aligned}
$$
