---
title: "随机过程回顾（一）"
published: 2026-12-08
description: "基础概念、离散时间 Markov 链及 Poisson 过程"
tags: [Stochastic Process, Math]
category: math
draft: false
lang: zh_CN
---

> 还未完成
> 
> 随机过程这门课在机器学习中有很多应用，于是我最近想捡回这部分知识并与其他课程串联

## 第 1 页

**随机过程回顾**

**一、**

**相关函数：** $R_X(t, s) = \mathbb{E}[X(t)X(s)] \quad \forall t, s$

**宽平稳：**
$$\begin{cases} \mathbb{E}(X(t)) = \mathbb{E}(X(s)) \\ R_X(t, s) = R_X(t+D, s+D) \end{cases} \quad \text{holds for all } t, s, D$$

**严平稳：** $\forall n, t_1, \dots, t_n, D \text{ holds},$
$$F_{t_1, \dots, t_n}(x_1, \dots, x_n) = F_{t_1+D, \dots, t_n+D}(x_1, \dots, x_n)$$

**遍历性：** $\lim_{T \to \infty} \frac{1}{T} \int_{-\frac{T}{2}}^{\frac{T}{2}} X(t)\,dt = \mathbb{E}(X(t))$

**全期望公式：** $\mathbb{E}(\mathbb{E}(X \mid Y)) = \mathbb{E}(X)$

**特征函数：** $\varphi_X(\omega) = \mathbb{E}(e^{i\omega X})$

**概率母函数：** $G_X(z) = \mathbb{E}(z^X)$

> $*$ $X_1, \dots, X_n, \dots \text{ i.i.d.}, \ \mu, \ \sigma^2$
>
> prove that $\lim_{n \to +\infty} \sup_{x \in \mathbb{R}} \left| P\left(\frac{X_1 + \dots + X_n - n\mu}{\sqrt{n}\sigma} \le x\right) - \Phi(x) \right| = 0$
>
> **proof:** $Y_k = \frac{X_k - \mu}{\sigma}, \quad Z_n = \frac{Y_1 + \dots + Y_n}{\sqrt{n}}$
> $$\begin{aligned}
> \varphi_{Z_n}(\omega) &= \mathbb{E}\left(e^{i\omega \frac{Y_1 + \dots + Y_n}{\sqrt{n}}}\right) \\
> &= \prod_{k=1}^{n} \mathbb{E}\left(e^{i\omega \frac{Y_k}{\sqrt{n}}}\right) \\
> &= \left(\varphi_{Y_1}\left(\frac{\omega}{\sqrt{n}}\right)\right)^n \quad (\text{because } Y_1, \dots, Y_n \text{ i.i.d.})
> \end{aligned}$$
> where
> $$\begin{aligned}
> \varphi_{Y_1}\left(\frac{\omega}{\sqrt{n}}\right) &= 1 + \varphi'_{Y_1}(0)\frac{\omega}{\sqrt{n}} + \frac{1}{2}\varphi''_{Y_1}(0)\left(\frac{\omega}{\sqrt{n}}\right)^2 + o\left(\frac{1}{n}\right) \\
> &= 1 - \frac{\omega^2}{2n} + o\left(\frac{1}{n}\right)
> \end{aligned}$$
> $$\lim_{n \to \infty} \varphi_{Z_n}(\omega) = \lim_{n \to \infty} \left(1 - \frac{\omega^2}{2n} + o\left(\frac{1}{n}\right)\right)^n = e^{-\frac{\omega^2}{2}}$$
>
> $Z \sim N(0, 1)$，进而收敛于 $\Phi(x)$。
> 下略，用 Pólya 推到一致收敛

---

## 第 2 页

> *右上角注：* $P \leftarrow$ 转移概率矩阵，$p_{ij}$ 一步转移概率

**二、离散时间 Markov 链**

**1. 定义**

$n$ 步转移概率：$p_{ij}(k, k+n) = P(X_{k+n} = j \mid X_k = i)$

齐次 Markov 链：$n$ 步转移概率不依赖时间

**2. Chapman-Kolmogorov 方程**
$$p_{ij}^{(n+m)} = \sum_{k \in E} p_{ik}^{(n)} p_{kj}^{(m)}, \qquad P^{(n+m)} = P^{(n)} P^{(m)}$$

**3. 状态分类**

**a.** 可达，相通，闭集。单状态闭集为 **吸收态**。

**b. 不可约：** 闭集 $C \subseteq E$ 无闭的真子集则 **不可约**；$E$ 不可约 $\to$ 该 Markov 链 **不可约**。

**c. 周期性：** $d_i = \gcd\{n : p_{ii}^{(n)} > 0\}$。

$d_i = 1 \to i$ 为 **非周期态**；$d_i > 1 \to i$ 为 **周期态**；$i \leftrightarrow j \Rightarrow d_i = d_j$

**d. 常返性：**

首达概率：$f_{ij}^{(n)} = P(X_n = j, X_{n-1} \neq j, \dots, X_1 \neq j \mid X_0 = i)$

若 $f_{ii} = \sum_{n=1}^{\infty} f_{ii}^{(n)} = 1$，则 $i$ 为 **常返态**；否则为 **非常返 / 过渡态 / 瞬时态**。

首达时间：$\tau_i = \inf\{n \ge 1 : X_n = i\}$，$\tau_i = \infty \text{ if } \{n \ge 1 : X_n = i\} = \varnothing$。

---

## 第 3 页

> $\sum_{m=0}^{k} \binom{k}{m}\binom{k}{k-m} = \binom{2k}{k}$
> Stirling：$n! \sim \sqrt{2\pi n}\left(\frac{n}{e}\right)^n, \ n \to \infty$

**平均首达时间：** $\mu_i = \mathbb{E}(\tau_i \mid X_0 = i) = \sum_{n=1}^{\infty} n f_{ii}^{(n)}$

若 $\mu_i < \infty$，则 $i$ **正常返**；否则 **零常返**。

> **2 维随机游走常返性：**
> 
> 考虑 $x\text{-}y$ 直角坐标系，在一个轴的方向上，由 $0$ 返回 $0$ 必为偶数步且一半朝正方向，一半负方向。则
> $$\begin{aligned}
> p_{00}^{(2k)} &= \binom{2k}{k} \sum_{m=0}^{k} \binom{k}{m}\binom{k}{m}\left(\frac{1}{4}\right)^{2k} \\
> &= \binom{2k}{k} \sum_{m=0}^{k} \binom{k}{m}\binom{k}{k-m}\left(\frac{1}{4}\right)^{2k} \\
> &= \binom{2k}{k}\binom{2k}{k}\left(\frac{1}{4}\right)^{2k} \quad (\leftarrow \text{其实直接想重复元素全排列就能到这里}) \\
> &= \left(\frac{(2k)!}{(k!)^2}\right)^2 \left(\frac{1}{4}\right)^{2k} \\
> &\sim \left(\frac{\sqrt{4\pi k}\left(\frac{2k}{e}\right)^{2k}}{2\pi k\left(\frac{k}{e}\right)^{2k}}\right)^2 \left(\frac{1}{4}\right)^{2k} = \frac{1}{\pi k}
> \end{aligned}$$
> 
> $\sum_{k=1}^{\infty} p_{00}^{(2k)}$ 发散，所有状态常返。
>
> **3 维随机游走常返性：**
> $$p_{00}^{(2k)} = \sum_{n+m+l=k} \frac{(2k)!}{n!n!m!m!l!l!} \left(\frac{1}{6}\right)^{2k}$$
>
> 考虑 $3 \mid k$ 的情况，$k = 3j$，不妨设 $n \le m \le l$，
> $$\frac{(j!)^3}{n!m!l!} = \frac{(n+1)\cdots j \cdot (m+1)\cdots j}{(j+1)\cdots l} \le 1$$
> $$p_{00}^{(2k)} < \frac{(2k)!}{k!k!}\left(\frac{1}{2}\right)^{2k} \sum_{n+m+l=k} \frac{k!}{n!m!l!} \frac{k!}{(j!)^3} \left(\frac{1}{3}\right)^{2k}$$
> 
> $$\begin{aligned}
> &= \frac{(2k)!}{(k!)^2}\left(\frac{1}{2}\right)^{2k} \cdot 3^k \frac{k!}{(j!)^3}\left(\frac{1}{3}\right)^{2k} \\
> &\sim \frac{\sqrt{4\pi k}\left(\frac{2k}{e}\right)^{2k}}{\left[\sqrt{2\pi k}\left(\frac{k}{e}\right)^k\right]^2}\left(\frac{1}{2}\right)^{2k} \cdot 3^k \frac{\sqrt{2\pi k}\left(\frac{k}{e}\right)^k}{\left[\sqrt{2\pi \frac{k}{3}}\left(\frac{k}{3e}\right)^{k/3}\right]^3} \cdot \left(\frac{1}{3}\right)^{2k} \\
> &= \frac{1}{2}\left(\frac{3}{\pi k}\right)^{\frac{3}{2}}
> \end{aligned}$$
> 
> $\sum_{k=1}^{\infty} p_{00}^{(2k)}$ 收敛，所有状态都非常返。

**4. Markov 链的常返：**

**零常返：** $\lim_{n \to \infty} p_{ii}^{(n)} = 0$，$\lim_{n \to \infty} p_{ij}^{(n)} = 0 \quad \forall i$

**非周期正常返：** $\lim_{n \to \infty} p_{ii}^{(n)} = \frac{1}{\mu_i}$，$\lim_{n \to \infty} p_{ij}^{(n)} = \frac{f_{ij}}{\mu_j}$，$f_{ij} = \sum_{n=1}^{\infty} f_{ij}^{(n)}$

**4. Markov 链的常返：**

**零常返：** $\lim_{n \to \infty} p_{ii}^{(n)} = 0$，$\lim_{n \to \infty} p_{ij}^{(n)} = 0 \quad \forall i$

**非周期正常返：** $\lim_{n \to \infty} p_{ii}^{(n)} = \frac{1}{\mu_i}$，$\lim_{n \to \infty} p_{ij}^{(n)} = \frac{f_{ij}}{\mu_j}$，$f_{ij} = \sum_{n=1}^{\infty} f_{ij}^{(n)}$

**周期为 $d_i$ 的正常返：** $\lim_{n \to \infty} p_{ii}^{(n d_i)} = \frac{d_i}{\mu_i}$

**5. 极限行为，平稳分布**

**极限分布：** $\lim_{n \to \infty} P(X_n = i) = p_i$

**平稳分布：** 满足平衡方程 $\vec{\pi} = \vec{\pi}P$ 的 $\vec{\pi}$（*注：右乘，与一般线性方程习惯不同*）

Google PageRank.

---

## 第 5 页

**三、Poisson 过程**
**1、基本概念**
**计数过程：**
1. $N(t) \in \mathbb{Z}^+$
2. $\forall s, t$, if $s < t$, then $N(s) \le N(t)$
3. $N(t) - N(s)$ 为 $s$ 至 $t$ 间事件发生次数

**Poisson 过程：**
1. $N(0) = 0$
2. $N(t) - N(s)$ 仅依赖于 $t - s$（平稳增量）
3. $\forall t_1 < t_2 \le t_3 < t_4$，$N(t_4) - N(t_3)$ 独立于 $N(t_2) - N(t_1)$（独立增量）
4. $\lim_{\Delta t \to 0} \frac{P(N(t+\Delta t) - N(t) \ge 2)}{P(N(t+\Delta t) - N(t) = 1)} = 0$

**Poisson 过程概率分布：**
$$P(N(t) = k) = \frac{(\lambda t)^k}{k!} e^{-\lambda t}$$

> **proof:** let $p_k(t) = P(N(t) = k)$
> $$\begin{aligned}
> p_0(t+s) &= P(N(s+t) = 0) = P(N(s) = 0, N(s+t) - N(s) = 0) \\
> &= P(N(s) = 0)\,P(N(t+s) - N(s) = 0) \\
> &= P(N(t+s) - N(s) = 0, N(s) - N(0) = 0) \\
> &= p_0(s) \cdot p_0(t)
> \end{aligned}$$
>
> 故 $p_0(t)$ 为 $a^t$ 的形式，令 $a = e^{-\lambda}$。
>
> $$P(N(\Delta t) = 0) = e^{-\lambda \Delta t} = 1 - \lambda \Delta t + o(\Delta t)$$
>
> 由于 $P(N(\Delta t) = 0) + P(N(\Delta t) = 1) + P(N(\Delta t) \ge 2) = 1$，
> $$\begin{aligned}
> \therefore P(N(\Delta t) = 1) + P(N(\Delta t) \ge 2) &= 1 - P(N(\Delta t) = 0) = \lambda \Delta t + o(\Delta t) \\
> &= P(N(\Delta t) = 1)\left(1 + \frac{P(N(\Delta t) \ge 2)}{P(N(\Delta t) = 1)}\right) = \lambda \Delta t + o(\Delta t)
> \end{aligned}$$
> where $\lim_{\Delta t \to 0} \frac{P(N(\Delta t) \ge 2)}{P(N(\Delta t) = 1)} = 0$
> $$\begin{aligned}
> P(N(\Delta t) = 1) &= (\lambda \Delta t + o(\Delta t))\left(\frac{1}{1 + \frac{P(N(\Delta t) \ge 2)}{P(N(\Delta t) = 1)}}\right) \\
> &= (\lambda \Delta t + o(\Delta t))\left(\frac{1}{1 + o(1)}\right) \\
> &= (\lambda \Delta t + o(\Delta t))(1 + o(1)) \\
> &= \lambda \Delta t + o(\Delta t)
> \end{aligned}$$
> $$\begin{aligned}
> P(N(\Delta t) \ge 2) &= 1 - P(N(\Delta t) = 1) - P(N(\Delta t) = 0) \\
> &= 1 - (\lambda \Delta t + o(\Delta t)) - (1 - \lambda \Delta t + o(\Delta t)) \\
> &= o(\Delta t)
> \end{aligned}$$
>
>**概率母函数：**
>$$G(z, t) = \mathbb{E}(z^{N(t)}) = \sum_{k=0}^{\infty} z^k P(N(t) = k)$$
>$$\begin{aligned}
>G(z, t+\Delta t) - G(z, t) &= \mathbb{E}(z^{N(t+\Delta t)}) - \mathbb{E}(z^{N(t)}) \\
>&= \mathbb{E}(z^{N(t+\Delta t)} - z^{N(t)}) \\
>&= \mathbb{E}(z^{N(t)}) \cdot \mathbb{E}(z^{N(t+\Delta t)-N(t)} - 1) \\
>&= G(z, t)\left(\sum_{k=0}^{\infty} z^k P(N(t+\Delta t)-N(t)=k) - 1\right) \\
>&= G(z, t)\left(\sum_{k=0}^{\infty} z^k P(N(\Delta t)-N(0)=k) - 1\right) \\
>&= G(z, t)\left(P(N(\Delta t)=0) + z^1 P(N(\Delta t)=1) + \sum_{k=2}^{\infty} z^k P(N(\Delta t)=k) - 1\right) \\
>&= G(z, t)\left(1 - \lambda \Delta t + z\lambda \Delta t + o(\Delta t) - 1\right)
>\end{aligned}$$
>
>
> (构造出 $\frac{\partial G(z, t)}{\partial t}$ 即可)
> 故
$$\frac{\partial G(z, t)}{\partial t} = G(z, t) \cdot \lambda(z - 1)$$
>
> 解微分方程并代入 $G(z, 0) = \mathbb{E}(z^{N(0)}) = 1$，得
> $$G(z, t) = e^{\lambda t(z-1)} = e^{-\lambda t} \sum_>{k=0}^{\infty} \frac{(\lambda t)^k}{k!} z^k$$
>
> 故 $P(N(t) = k) = \frac{(\lambda t)^k}{k!} e^>{-\lambda t}$。

**2、第 $n$ 次事件到达时刻 $S_n$ 服从 $\Gamma$ 分布：**
$$f_{S_n}(t) = \frac{\lambda(\lambda t)^{n-1}}{(n-1)!} e^{-\lambda t}, \quad t \ge 0$$

> $\Gamma$ 分布：
> $$\lambda \frac{(\lambda t)^{\alpha-1}}{\Gamma(\alpha)} e^{-\lambda t}, \qquad 2\ \text{params}: \begin{cases} \alpha \\ \lambda \end{cases}$$