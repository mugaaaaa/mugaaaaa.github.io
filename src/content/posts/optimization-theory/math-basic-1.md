---
title: "最优化：一些数学基础（一）"
published: 2026-12-01
description: "向量、矩阵与多元微积分"
tags: [Optimization Theory, Math]
category: math
draft: false
lang: zh_CN
---

# 向量

## 范数
### 定义
函数 $\|\cdot\|: \mathbb{R}^n \to \mathbb{R}_+$ 是范数，如果：
- $\|\mathbf{v}\| \ge 0$，且 $\|\mathbf{v}\| = 0$ iff $\mathbf{v} = \mathbf{0}$（正定）
- $\|\alpha \mathbf{v}\| = \|\alpha\|\|\mathbf{v}\|, \forall \alpha \in \mathbb{R}$（齐次）
- $\|\mathbf{v} + \mathbf{w}\| \le \|\mathbf{v}\| + \|\mathbf{w}\|$（三角不等式）

### 常用范数
- 内积：$\langle \mathbf{x}, \mathbf{y} \rangle = \mathbf{x}^\top \mathbf{y} = \sum_{i=1}^n x_i y_i$。

- $\ell_2$ 范数：$\|\mathbf{x}\|_2 = \left(\sum_{i=1}^n \|x_i\|^2\right)^{1/2}$（常省略下标 $2$）
- $\ell_1$ 范数：$\|\mathbf{x}\|_1 = \sum_{i=1}^n \|x_i\|$。
- $\ell_\infty$ 范数：$\|\mathbf{x}\|_\infty = \max_{1 \le i \le n} \|x_i\|$
- $\ell_p$ 范数 ($p \ge 1$)：$\|\mathbf{x}\|_p = \left(\sum_{i=1}^n \|x_i\|^p\right)^{1/p}$
- $\ell_0$ “范数”：$\|\mathbf{x}\|_0$ 表示向量中非零元素的个数（不满足齐次性，不是严格意义上的范数）
- $\|\mathbf{x}\|_\infty \le \|\mathbf{x}\|_2 \le \|\mathbf{x}\|_1 \le n\|\mathbf{x}\|_\infty$

## 向量不等式

### Cauchy-Schwarz inequality

$\forall \vec{x}, \vec{y} \in \mathbb{R}^n$,

$$
-\|\vec{x}\|\|\vec{y}\| \le \langle \vec{x}, \vec{y} \rangle \le \|\vec{x}\|\|\vec{y}\|
$$

### Hölder inequality

$\forall \vec{x}, \vec{y} \in \mathbb{R}^n$, if $p, q > 1$ and $\frac{1}{p} + \frac{1}{q} = 1$,

$$
|\vec{x}^T \vec{y}| \le \|\vec{x}\|_p \|\vec{y}\|_q
$$

### Minkowski inequality

$\forall \vec{x}, \vec{y} \in \mathbb{R}^n$ and $p \in [1, +\infty)$,

$$
\|\vec{x} + \vec{y}\|_p \le \|\vec{x}\|_p + \|\vec{y}\|_p
$$

## 矩阵

$A, B \in \mathbb{R}^{m \times n}$

### 内积
逐元素相乘再求和：
$$
\langle A, B \rangle = \operatorname{tr}(AB^T) = \sum_{i=1}^m \sum_{j=1}^n a_{ij} b_{ij}
$$

### 矩阵范数

#### Frobenius 范数
内积会自然地导出一个范数 $\|x\| = \sqrt{\langle x, x \rangle}$。在矩阵内积中令 $B = A$ 即得 Frobenius 范数：
$$
\|A\|_F = \sqrt{\sum_{i,j} |a_{ij}|^2} = \sqrt{\operatorname{tr}(A^T A)}
$$
它是由内积导出的范数，在这个范数下，实矩阵空间 $\mathbb{R}^{m \times n}$ 是一个 Hilbert 空间（欧氏空间），具有如下性质：
- 矩阵正交：$\langle A, B \rangle = 0$
- 勾股定理：when $\langle A, B \rangle = 0$, $\|A+B\|_F^2 = \|A\|_F^2 + \|B\|_F^2$
- 正交投影

等。


对于任意 $U \in \mathbb{R}^{m \times m}$ 和 $V \in \mathbb{R}^{n \times n}$，由于迹的循环不变性 $\operatorname{tr}(XYZ) = \operatorname{tr}(ZXY)$，可以推出线性变换不改变 Frobenius 范数：
$$
\Vert{}UAV\Vert{}_F^2 = \operatorname{tr}(V^T A^T U^T U A V) = \operatorname{tr}(V^T A^T A V) = \operatorname{tr}(A^T A V V^T) = \operatorname{tr}(A^T A) = \Vert{}A\Vert{}_F^2
$$

进一步地，在奇异值分解 $A = U \Sigma V^T$ 下，有：
$$
\Vert{}A\Vert{}_F = \Vert{}\Sigma\Vert{}_F = \sqrt{\sum_{i} \sigma_i^2}
$$

#### 诱导（算子）范数 Induced Norm / Operator Norm

由向量范数 $\|\cdot\|$ 导出：

$$
\|A\| := \sup_{\|x\|=1} \|Ax\| = \sup_{\|x\| \neq 0} \frac{\|Ax\|}{\|x\|}
$$

几何意义：把 $\mathbb{R}^n$ 中的单位球面 $\{x : \Vert{}x\Vert{}_p = 1\}$ 作用矩阵 $A$ 作线性变换，会变成 $\mathbb{R}^m$ 中的一个椭球（或更一般的凸体）。这个变形后的图形上，离原点最远的那个点的距离是 $\Vert{}A\Vert{}_p$。

1. 诱导 $\ell_2$ 范数（谱范数，Spectral Norm）：

$$
\|A\|_2 = \sigma_{\max}(A) = \sqrt{\lambda_{\max}(A^T A)}
$$

2. 诱导 $\ell_1$ 范数（最大绝对列和）：

$$
\|A\|_1 = \max_{1 \le j \le n} \sum_{i=1}^m |a_{ij}|
$$

3. 诱导 $\ell_\infty$ 范数（最大绝对行和）：

$$
\|A\|_\infty = \max_{1 \le i \le m} \sum_{j=1}^n |a_{ij}|
$$

> 由定义推出三个算式的过程有点复杂，到时候在其他文章中写（如果有时间）

# 多元微积分

##  梯度与海瑟矩阵

### 梯度 Gradient

给定函数 $f: \mathbb{R}^n \to \mathbb{R}$，且 $f$ 在点 $x$ 的一个邻域内有意义。if $\exist g \in \mathbb{R}^n$ 满足

$$
\lim_{d \to 0} \frac{f(x + d) - f(x) - g^\top d}{\|d\|} = 0
$$

其中 $\|\cdot\|$ 是任意的向量范数，则称 $f$ 在点 $x$ 处可微（或 Fréchet 可微）。此时，称 $g$ 为 $f$ 在点 $x$ 处的**梯度（Gradient）**，记作 $\nabla f(x)$。

$$
\nabla f(x) = \begin{pmatrix}
\frac{\partial f(x)}{\partial x_1} \\
\frac{\partial f(x)}{\partial x_2} \\
\vdots \\
\frac{\partial f(x)}{\partial x_n}
\end{pmatrix}
$$

**可微**：如果对区域 $D$ 上的每一个点 $x$ 都有 $\nabla f(x)$ 存在，则称 $f$ 在 $D$ 上可微。


### Hessian Matrix

如果函数 $f: \mathbb{R}^n \to \mathbb{R}$ 在点 $x$ 处的二阶偏导数 $\frac{\partial^2 f}{\partial x_i \partial x_j}(x)$（$i, j = 1, 2, \dots, n$）都存在，则称矩阵

$$
\nabla^2 f(x) = \begin{bmatrix}
\frac{\partial^2 f(x)}{\partial x_1^2} & \frac{\partial^2 f(x)}{\partial x_1 \partial x_2} & \frac{\partial^2 f(x)}{\partial x_1 \partial x_3} & \cdots & \frac{\partial^2 f(x)}{\partial x_1 \partial x_n} \\
\frac{\partial^2 f(x)}{\partial x_2 \partial x_1} & \frac{\partial^2 f(x)}{\partial x_2^2} & \frac{\partial^2 f(x)}{\partial x_2 \partial x_3} & \cdots & \frac{\partial^2 f(x)}{\partial x_2 \partial x_n} \\
\vdots & \vdots & \vdots & \ddots & \vdots \\
\frac{\partial^2 f(x)}{\partial x_n \partial x_1} & \frac{\partial^2 f(x)}{\partial x_n \partial x_2} & \frac{\partial^2 f(x)}{\partial x_n \partial x_3} & \cdots & \frac{\partial^2 f(x)}{\partial x_n^2}
\end{bmatrix}
$$

为 $f$ 在点 $x$ 处的**海瑟（Hessian）矩阵**。

**二阶（次）连续可微**：当 $\nabla^2 f(x)$ 在区域 $D$ 上的每个点 $x$ 处都存在，且 $\nabla^2 f(x)$ 在区域 $D$ 上连续，则称 $f$ 在 $D$ 上**二阶（次）连续可微**，此时海瑟矩阵是对称矩阵。

> 此时 $\nabla f$ 在 Fréchet 意义下可微。最优化主要考虑连续可微的情况。

## Taylor 展开定理

### Taylor 展开定理

1. **一阶展开**：若 $f: \mathbb{R}^n \to \mathbb{R}$ 连续可微，则有如下一阶展开式：
   - Peano 余项形式：
     $$
     f(x + d) = f(x) + \nabla f(x)^\top d + o(\|d\|)
     $$
   - 中值形式：$\exist t \in (0, 1), s.t.$
     $$
     f(x + d) = f(x) + \nabla f(x + td)^\top d
     $$

2. **二阶展开**：若 $f: \mathbb{R}^n \to \mathbb{R}$ 二阶连续可微，则有如下二阶展开式：
   * Peano 余项形式：
     $$
     f(x + d) = f(x) + \nabla f(x)^\top d + \frac{1}{2} d^\top \nabla^2 f(x) d + o(\|d\|^2)
     $$
   * 中值形式：$\exist \gamma \in (0, 1), s.t.$
     $$
     f(x + d) = f(x) + \nabla f(x)^\top d + \frac{1}{2} d^\top \nabla^2 f(x + \gamma d) d
     $$

---

## 下降方向与一阶必要条件

### 下降方向
若存在 $T > 0$，使得对任意 $t \in (0, T)$ 都有 $x + td \in \operatorname{dom} f_0$ 且 $f_0(x + td) < f_0(x)$，则称 $d$ 是 $f_0$ 在点 $x$ 处的一个**下降方向**。

### 连续可微函数的下降方向
对于在定义域上连续可微的函数 $f_0$ 和点 $x \in \operatorname{dom} f_0$，若可行方向 $d$ 满足

$$
\nabla f_0(x)^\top d < 0
$$

则 $d$ 是 $f_0$ 在点 $x$ 处的一个**下降方向**。

* **证明思路**：若满足 $\nabla f_0(x)^\top d < 0$，利用一阶 Taylor 展开式，容易验证存在 $T > 0$，使得对任意 $t \in (0, T)$ 有 $f_0(x + td) < f_0(x)$。
* **推论**：负梯度方向 $-\nabla f_0(x)$（当 $\nabla f_0(x) \neq 0$ 时）是点 $x$ 处的一个下降方向。
* 在 $f_0$ 的局部最优点 $x^*$ 处没有下降方向，因此对任意可行方向 $d$ 有 $\nabla f_0(x^*)^\top d \ge 0$。

### 一般优化问题的一阶必要条件
设 $f_0$ 是定义在全空间 $\mathbb{R}^n$ 上的连续可微函数，若 $x^*$ 是一个局部最优点，则

$$
\nabla f_0(x^*) = 0
$$

