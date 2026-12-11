---
title: "随机过程笔记：概率论与信号与系统的关系"
published: 2026-06-01
description: "概率母函数、矩母函数、特征函数等东西与信号与系统中等, z 变换、拉普拉斯变换、傅里叶变换的关系"
tags: [Probability, Stochastic Process, Signals and Systems, Fourier Transform, Math]
category: math
draft: false
lang: zh_CN
---

# 大致关系

| 概率论对象 | 形式 | 作用于 | 信号与系统对应 | 核 | 是否总存在 |
| --- | --- | --- | --- | --- | --- |
| 概率母函数 $G_X(z)$ | $$G_X(z) = E(z^x) = \sum_{k=0}^{\infty} p_k z^k$$ | 整数值 PMF $p_k$ | z 变换 / DTFT | $z^k$ | $\lvert z\rvert\le 1$ 收敛 |
| 矩母函数 $M_X(s)$ | $$M_X(s) = E(e^{sX}) = \int_{k=0}^{\infty} e^{sx} f_X(x) dx$$ | 连续密度 $f_X$ | 双边拉普拉斯变换 | $e^{sx}$ | 否(看 ROC) |
| 特征函数 $\varphi_X(t)$ | $$\phi_X(t) = E[e^{itX}] = \int_{-\infty}^{\infty} f_X(x) e^{itx} dx$$ | 任意分布 | 傅里叶变换 | $e^{itx}$ | **是** |

为什么会这样？
因为他们都和“线性时不变”/“线性移不变”系统及其卷积运算有关。
一个系统满足线性和移不变性时，那么他对任何输入的处理过程，等价于一个卷积操作，例如：

| 概率论 | 信号与系统 | 解说 |
|--------|-------------|------|
| 独立随机变量之和的概率密度 $ f_Z(z) = \int f_X(x) f_Y(z-x)\,dx $ | LTI 系统零状态响应 $ y(t) = \int x(\tau) h(t-\tau)\,d\tau $ | 两者都通过**卷积**实现组合：概率密度的卷积给出和分布，输入与冲激响应的卷积给出系统输出。 |
| 全概率公式 $ P(A) = \sum_i P(B_i) P(A \mid B_i) $ | 叠加原理 $ T\big[\sum a_i x_i\big] = \sum a_i T[x_i] $ | 将复杂对象**分解为基本单元的加权和**，利用线性性质分别处理后再合成。 |
| 期望 $ E[e^{j\omega X}] $ （特征函数） | 积分 $ \int x(t) e^{-j\omega t}\,dt $ （傅里叶变换） | 将原空间**投影到指数正交基底**上，提取统计/频率特征（“特征值/频谱”）。 |

# 对比

## 概率母函数 <=> z 变换
概率母函数：

$$
G_X(z) = E(z^x) = \sum_{k=0}^{\infty} p_k z^k
$$

离散 z 变换：

$$
X(z) = \sum_{n=-\infty}^{\infty} x[n] z^{-n}
$$

异同：$z$ 换成 $z^{-1}$
共同性质：

| 概率母函数 (PGF) | 离散 z 变换 | 共同性质与说明 |
|-----------------|-------------|----------------|
| $ G_X(z) = E(z^X) = \sum_{k=0}^\infty p_k z^k $ | $ X(z) = \sum_{n=-\infty}^\infty x[n] z^{-n} $ | **定义形式对称**：用 $z \leftrightarrow z^{-1}$ 可将 PGF 化为因果序列的 z 变换 |
| 线性：$ aX+bY \;\longrightarrow\; aG_X + bG_Y $ | 线性：$ a x_1[n] + b x_2[n] \;\longleftrightarrow\; a X_1(z) + b X_2(z) $ | **线性性质**：两者都是线性积分/求和变换 |
| 独立和的 PGF 等于乘积：$ G_{X+Y}(z) = G_X(z) G_Y(z) $ | 卷积的 z 变换等于乘积：$ x_1 * x_2 \;\longleftrightarrow\; X_1(z) X_2(z) $ | **卷积定理**：加法(独立和)与卷积分别在不同域变成乘法 |
| 由 PGF 唯一确定分布 (在收敛圆内) | 由 z 变换与 ROC 唯一确定序列 | **唯一性**：变换对在收敛域内是一一对应的 |
| $ G_X(1)=1 $, $ G_X'(1)=E[X] $, 高阶矩由高阶导数得 | 终值/初值定理：$ x[0] = \lim_{z\to\infty} X(z) $, 序列和 $ \sum x[n] = X(1) $ | **值/矩提取**：在特定点（通常 $z=1$）的函数值及导数给出原对象的重要数字特征 |
| 收敛半径 $ R \ge 1 $ 保证 $ \|s\|<R $ 内绝对收敛 | 收敛环 $ R_- < \|s\| < R_+ $ 内绝对一致收敛 | **收敛域**：都存在圆盘/环状绝对收敛域，且受原序列增长性控制 |
| 概率分布的非负性、总概率为 1 的特殊约束 | 一般序列无概率约束，可为任意实/复值 | **差异（约束不同）**：PGF 受概率公理限制，z 变换更为一般 |

## 矩母函数 <=> 双边 Laplace 变换

矩母函数：

$$
M_X(s) = E(e^{sX}) = \int_{k=0}^{\infty} e^{sx} f_X(x) dx
$$

双边 Laplace 变换：
$$
F(s) = \int_{-\infty}^{\infty} e^{-st} f(t)dt
$$

| 矩母函数 (MGF) | 双边拉普拉斯变换 | 共同性质与说明 |
|---------------|------------------|----------------|
| $ M_X(s) = E[e^{sX}] = \int_{-\infty}^{\infty} e^{sx} f_X(x)\,dx $ | $ \mathcal{L}\{f\}(s) = \int_{-\infty}^{\infty} e^{-st} f(t)\,dt $ | **定义形式对称**：令 $s \leftrightarrow -s$，MGF 可看作概率密度函数的双边拉氏变换（时间反转） |
| 线性：$ M_{aX+b}(s) = e^{sb} M_X(as) $；算子本身线性（期望与积分） | 线性：$ \mathcal{L}\{a f + b g\} = a \mathcal{L}\{f\} + b \mathcal{L}\{g\} $ | **积分变换的线性**：期望算子和积分算子都是线性的 |
| 独立和的 MGF 等于乘积：$ M_{X+Y}(s) = M_X(s) M_Y(s) $ | 卷积的拉氏变换等于乘积：$ \mathcal{L}\{f * g\}(s) = \mathcal{L}\{f\}(s) \mathcal{L}\{g\}(s) $ | **卷积定理**：独立和的密度卷积对应变换域相乘 |
| 矩提取：$ M_X^{(n)}(0) = E[X^n] $ | 矩提取（带符号）：$ \mathcal{L}\{f\}^{(n)}(0) = (-1)^n \int t^n f(t)\,dt $ | **原点处的导数生成矩**：变换在零点的导数直接编码原对象的矩信息 |
| 唯一确定分布（若在 0 的某邻域内存在） | 唯一确定函数（给定收敛域） | **唯一性**：在收敛域内，变换与正变换一一对应 |
| 收敛要求：存在 $ \delta>0 $ 使 $ \|s\|<\delta $ 时积分绝对收敛 | 收敛带：$ \alpha < \operatorname{Re}(s) < \beta $ 内绝对收敛 | **收敛域**：都存在使积分绝对收敛的区域，且与尾部分布/增长性相关 |
| 受概率约束：$ f_X \ge 0,\; \int f_X = 1,\; M_X(0)=1 $ | 无此约束，f 可为任意实/复值函数 | **差异（约束不同）**：MGF 受概率公理限制，拉氏变换更为一般 |

## 特征函数 <=> Fourier 变换

特征函数

$$
\phi_X(t) = E[e^{itX}] = \int_{-\infty}^{\infty} f_X(x) e^{itx} dx
$$

Fourier 变换

$$
X(i \omega) = \int_{-\infty}^{\infty} x(t) e^{-i \omega t} dt
$$

| 特征函数 (CF) | 傅里叶变换 (FT) | 共同性质与说明 |
|--------------|----------------|----------------|
| $ \phi_X(\omega) = E[e^{i\omega X}] = \int_{-\infty}^{\infty} e^{i\omega x} f_X(x)\,dx $ | $ X(i\omega) = \int_{-\infty}^{\infty} x(t) e^{-i\omega t}\,dt $ | **定义形式对称**：用 $ \omega \leftrightarrow -\omega $ 可将 CF 化为密度函数的傅里叶变换（复共轭关系） |
| 线性：$ \phi_{aX+b}(\omega) = e^{i\omega b} \phi_X(a\omega) $；算子线性 | 线性：$ \mathcal{F}\{a f + b g\} = a \mathcal{F}\{f\} + b \mathcal{F}\{g\} $ | **积分变换的线性**：两者都保持线性叠加 |
| 独立和的 CF 等于乘积：$ \phi_{X+Y}(\omega) = \phi_X(\omega) \phi_Y(\omega) $ | 卷积定理：$ \mathcal{F}\{f * g\} = \mathcal{F}\{f\} \cdot \mathcal{F}\{g\} $ | **卷积定理**：独立和对应密度卷积，变换域相乘 |
| 矩提取（若可微）：$ \phi_X^{(n)}(0) = i^n E[X^n] $ | 矩提取：$ \mathcal{F}\{f\}^{(n)}(0) = (-i)^n \int t^n f(t)\,dt $ | **原点导数生成矩**：高阶导数直接联系到分布的矩 |
| 唯一确定分布（处处存在且一致连续） | 唯一确定函数（在可积函数类中） | **唯一性**：变换可逆，原函数由其变换唯一决定 |
| 总存在：任何随机变量的 CF 对所有实数 ω 都有定义且一致连续 | 存在条件较严：需函数绝对可积等 | **存在性差异**：CF 因 $ \|e^{i\omega X}\|=1 $ 总存在，FT 需要函数衰减足够快 |
| $ \phi(0)=1 $，$ \|\phi(\omega)\| \le 1 $，且是非负定函数 | 无此特殊约束 | **差异（约束不同）**：CF 受概率公理与 Bochner 定理的严格限制，FT 更为一般 |