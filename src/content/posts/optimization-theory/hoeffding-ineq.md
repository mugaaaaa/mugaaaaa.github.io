---
title: "最优化：Hoeffding 不等式的证明"
published: 2026-12-01
description: "Hoeffding 不等式的证明"
tags: [Optimization Theory, Proof, Inequality, Math]
category: math
draft: false
lang: zh_CN
---

# Hoeffding 不等式

## Hoeffding's Inequality

$X_1 \perp\!\!\!\perp X_2, \dots, \perp\!\!\!\perp X_m$, $a_i \le X_i \le b_i\ \text{a.s.}$

Let $\bar{X}_m = \frac{1}{m} \sum_{i=1}^m X_i$, then:

$$
\mathbb{P}\{|\bar{X}_m - \mathbb{E}[\bar{X}_m]| \ge \varepsilon\} \le 2 e^{-\frac{2m^2\varepsilon^2}{\sum_{i=1}^m (b_i - a_i)^2}}
$$

## 证明所需工具

### 1. Hoeffding's Lemma

If $\mathbb{E}[Z] = 0$ and $a \le Z \le b$, then $\forall \lambda \in \mathbb{R}$:

$$
\mathbb{E}[e^{\lambda Z}] \le e^{\frac{\lambda^2 (b-a)^2}{8}}
$$

Proof:

由于 $e^{\lambda x}$ 为凸，故在 $[a, b]$ 上有

$$
e^{\lambda x} \le \frac{x-a}{b-a} e^{\lambda b} + \frac{b-x}{b-a} e^{\lambda a}
$$

$$
\mathbb{E}[e^{\lambda Z}] \le \frac{-a}{b-a} e^{\lambda b} + \frac{b}{b-a} e^{\lambda a}
$$

Let $f(\lambda) = \ln \mathbb{E}[e^{\lambda Z}] = \ln(b e^{\lambda a} - a e^{\lambda b}) - \ln(b-a)$.

$$
f(0) = 0
$$

$$
f'(\lambda) = \frac{ab(e^{\lambda a} - e^{\lambda b})}{b e^{\lambda a} - a e^{\lambda b}}, \quad f'(0) = 0
$$

$$
\begin{aligned}
f''(\lambda) &= \frac{ab\left[(a e^{\lambda a} - b e^{\lambda b})(b e^{\lambda a} - a e^{\lambda b}) - (e^{\lambda a} - e^{\lambda b}) ab (e^{\lambda a} - e^{\lambda b})\right]}{(b e^{\lambda a} - a e^{\lambda b})^2} \\
&= \frac{ab\left[-(a^2 + b^2) e^{\lambda(a+b)} + ab(e^{2\lambda a} + e^{2\lambda b}) - ab(e^{2\lambda a} + e^{2\lambda b} - 2e^{\lambda(a+b)})\right]}{(b e^{\lambda a} - a e^{\lambda b})^2} \\
&= \frac{ab(2ab - a^2 - b^2) e^{\lambda(a+b)}}{(b e^{\lambda a} - a e^{\lambda b})^2} = \frac{-ab(a-b)^2 e^{\lambda(a+b)}}{(b e^{\lambda a} - a e^{\lambda b})^2} \\
&= \frac{(b e^{\lambda a})(-a e^{\lambda b})}{(b e^{\lambda a} - a e^{\lambda b})^2} (a-b)^2 \le \frac{1}{4}(a-b)^2
\end{aligned}
$$

故

$$
f(\lambda) = f(0) + f'(0)\lambda + \frac{1}{2} f''(\xi) \lambda^2 = \frac{1}{2} f''(\xi) \lambda^2 \le \frac{1}{8}(a-b)^2 \lambda^2
$$

故

$$
\mathbb{E}[e^{\lambda Z}] \le e^{\frac{1}{8}(a-b)^2 \lambda^2}
$$

### 2. Markov's Inequality

略，即

$$
\mathbb{P}(X \ge \varepsilon) \le \frac{\mathbb{E}[X]}{\varepsilon}
$$

## Proof

归一化，令 $Z_i = X_i - \mathbb{E}[X_i]$，则 $\mathbb{E}[Z_i] = 0$，

$$
\bar{X}_m - \mathbb{E}[\bar{X}_m] = \frac{1}{m} \sum_{i=1}^m Z_i
$$

$$
\begin{aligned}
\mathbb{P}\{|\bar{X}_m - \mathbb{E}[\bar{X}_m]| \ge \varepsilon\} &= 2\mathbb{P}\left\{\sum_{i=1}^m Z_i \ge m\varepsilon\right\} \\
&= 2\mathbb{P}\left\{e^{\lambda \sum_{i=1}^m Z_i} \ge e^{\lambda m\varepsilon}\right\} \\
&\le 2 \frac{\mathbb{E}\left[e^{\lambda \sum_{i=1}^m Z_i}\right]}{e^{\lambda m\varepsilon}} \\
&= 2 \frac{\prod_{i=1}^m \mathbb{E}[e^{\lambda Z_i}]}{e^{\lambda m\varepsilon}} \\
&\le 2 \frac{\prod_{i=1}^m e^{\frac{1}{8}(a_i - b_i)^2 \lambda^2}}{e^{\lambda m\varepsilon}}
\end{aligned}
$$

令

$$
\varphi(\lambda) = 2 \frac{\prod_{i=1}^m e^{\frac{1}{8}(b_i - a_i)^2 \lambda^2}}{e^{\lambda m\varepsilon}} = 2 e^{\frac{1}{8}\lambda^2 \sum_{i=1}^m (b_i - a_i)^2 - \lambda m\varepsilon}
$$

令 $g(\lambda) = \frac{1}{8} \sum_{i=1}^m (b_i - a_i)^2 \lambda^2 - m\varepsilon\lambda$，易知当 $\lambda^* = \frac{m\varepsilon}{\frac{1}{4}\sum_{i=1}^m (b_i - a_i)^2}$ 时，$g(\lambda)$ 有最小值：

$$
g(\lambda^*) = \frac{-m^2 \varepsilon^2}{\frac{1}{2} \sum_{i=1}^m (b_i - a_i)^2} = \frac{-2m^2 \varepsilon^2}{\sum_{i=1}^m (b_i - a_i)^2}
$$

故

$$
\mathbb{P}\{|\bar{X}_m - \mathbb{E}[\bar{X}_m]| \ge \varepsilon\} \le 2 \frac{\prod_{i=1}^m e^{\frac{1}{8}(b_i - a_i)^2 \lambda^2}}{e^{\lambda m\varepsilon}} \le 2 e^{\frac{-2m^2 \varepsilon^2}{\sum_{i=1}^m (b_i - a_i)^2}} \quad \square
$$
