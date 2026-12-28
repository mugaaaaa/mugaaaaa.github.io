---
title: "机器学习：支持向量机"
published: 2026-12-28
description: "机器学习：支持向量机"
tags: [Machine Learning, SVM, Math]
category: math
draft: false
lang: zh_CN
---

# 支持向量机

## 零
### ① 点到超平面距离

设点为 $x$，超平面满足 $w^T m_1 + b = 0$，$h(x) = w^T x + b$。

令 $m_2 = x - m_1$，则 $x = m_1 + m_2$（$m_1$：点到超平面垂足；$m_2$：沿法向量到 $x$）。

则：

$$
h(x) = w^T x + b = w^T(m_1 + m_2) + b = w^T m_2
$$

设 $m_2 = \gamma \cdot \frac{w}{\|w\|}$，则：

$$
h(x) = \gamma \frac{w^T w}{\|w\|} = \gamma \|w\|
$$

$$
\gamma = \frac{h(x)}{\|w\|} = \frac{w^T x + b}{\|w\|}
$$

则距离：

$$
d=\frac{y h(x)}{\|w\|} = \frac{y(w^T x + b)}{\|w\|}
$$

> 3 维中，若 $P_0 = [x_0, y_0, z_0]$，超平面 $Ax + By + Cz + D = 0$，则 
> $$
> d = \frac{|Ax_0 + By_0 + Cz_0 + D|}{\sqrt{A^2 + B^2 + C^2}}
> $$

---

## 一、

### ① 写出问题

一开始要求的是：

$$
w^*, b^* = \arg\max_{w, b} \left\{ \frac{1}{\|w\|} \min_n \left[ y^{(n)}(w^T x^{(n)} + b) \right] \right\}
$$

利用一个随意伸缩的自由度来简化问题，令 $\min_n y^{(n)}(w^T x^{(n)} + b) = 1$（即让 $y^{(n)}(w^T x^{(n)} + b) \ge 1, \ n = 1, \dots, N$）。

则问题等价于：

$$
\max_{w, b} \frac{1}{\|w\|}, \quad \text{s.t. (约束)}
$$

写成如下形式以方便计算：

$$
\min_{w, b} \frac{1}{2}\|w\|^2, \quad \text{s.t.} \quad 1 - y^{(n)}(w^T x^{(n)} + b) \le 0, \quad n = 1, \dots, N
$$

### ② 求 Lagrange 对偶

> ※ 这里几乎就是最优化的内容了，我用最优化那边的习惯写（如不等约束写成 $g \le 0$）

$$
L(w, b, \lambda) = \frac{1}{2}\|w\|^2 + \sum_{n=1}^N \lambda_n \left(y^{(n)}(w^T x^{(n)} + b) - 1\right)
$$

>**KKT：**
>
> 1. $y^{(k)}(w^T x^{(k)} + b) - 1 \ge 0$（原始可行）
> 2. $\lambda_k \le 0$（对偶可行）
> 3. $[y^{(k)}(w^T x^{(k)} + b) - 1]\lambda_k = 0$（互补松弛）
> 4. $\nabla L = 0$（平稳约束）

Lagrange 函数

$$
L(w, b, \lambda) = \frac{1}{2}\|w\|^2 + \sum_{k=1}^N \lambda_k \left[y^{(k)}(w^T x^{(k)} + b) - 1\right]
$$

令梯度为零求 $\min L$：

$$
\frac{\partial L}{\partial w} = w + \sum_{k=1}^N \lambda_k y^{(k)} x^{(k)} = 0 \implies w^* = -\sum_{k=1}^N \lambda_k y^{(k)} x^{(k)}
$$

$$
\frac{\partial L}{\partial b} = \sum_{k=1}^N \lambda_k y^{(k)} = 0
$$

代入得：

$$
\begin{aligned}
L(w^*, b^*, \lambda) &= \frac{1}{2} w^{*T} w^* + w^{*T} \underbrace{\sum_{k=1}^N \lambda_k y^{(k)} x^{(k)}}_{-w^*} + b^* \underbrace{\sum_{k=1}^N \lambda_k y^{(k)}}_{0} - \sum_{k=1}^N \lambda_k \\
&= \frac{1}{2} w^{*T} w^* - w^{*T} w^* - \sum_{k=1}^N \lambda_k \\
&= -\frac{1}{2} w^{*T} w^* - \sum_{k=1}^N \lambda_k
\end{aligned}
$$

$$
\begin{aligned}
g(\lambda) &= -\frac{1}{2} w^{*T} w^* - \sum_{k=1}^N \lambda_k \\
&= -\sum_{k=1}^N \lambda_k - \frac{1}{2}\sum_{n=1}^N \sum_{m=1}^N \lambda_n \lambda_m y^{(n)} y^{(m)} x^{(n)T} x^{(m)}
\end{aligned}
$$

### ③ 即得对偶问题

$$
\max_{\lambda} -\sum_{k=1}^N \lambda_k - \frac{1}{2}\sum_{n=1}^N \sum_{m=1}^N \lambda_n \lambda_m y^{(n)} y^{(m)} x^{(n)T} x^{(m)}
$$

$$
\text{s.t.} \quad \lambda_k \le 0, \quad \sum_{k=1}^N \lambda_k y^{(k)} = 0
$$

### ④ 由乘子反推分类器

$$
w^* = -\sum_n \lambda_n^* y^{(n)} x^{(n)}
$$

$$
b^* = \frac{1}{N_S} \sum_{n \in S} \left(y^{(n)} + \sum_m \lambda_m^* y^{(m)} x^{(n)T} x^{(m)}\right)
$$

$S$：支持向量的集合。

### ⑤ 支持向量
