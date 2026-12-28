---
title: "机器学习：线性模型"
published: 2026-12-28
description: "机器学习：线性模型"
tags: [Machine Learning, Linear Model, Math]
category: math
draft: false
lang: zh_CN
---

# 机器学习 线性模型

## 一、① 一元线性回归

$$
f(x) = xw
$$

- $x$：行向量
- $w$：列向量

$$
X = \begin{bmatrix} x^{(1)} \\ \vdots \\ x^{(n)} \end{bmatrix}, \quad L(w) = \frac{1}{n}\|Xw - y\|^2
$$

> **向量求导：**
> 1. $\frac{\partial \|u\|^2}{\partial u} = 2u$
> 2. $\frac{\partial L}{\partial w} = \frac{\partial u^T}{\partial w} \cdot \frac{\partial L}{\partial u}$
> 3. 分母布局（如 $\frac{\partial (xw)}{\partial w} = x^T$，形状以分母为准）

### ② 正规方程

$$
\frac{\partial L}{\partial w} = \frac{2}{n} X^T (Xw - y)
$$

$$
H = \frac{\partial^2 L}{\partial w \partial w^T} = \frac{2}{n} X^T X
$$

由于 $v^T H v = \frac{2}{n}\|Xv\|^2 \ge 0$，故 $H$ 半正定，$L$ 凸。

令 $\frac{\partial L}{\partial w} = 0$ 得：

$$
X^T X w = X^T y \implies w^* = (X^T X)^{-1} X^T y
$$

此时 $L$ 有最小值 $L^*$。

### ③ 梯度下降

$$
w^{(t+1)} = w^{(t)} - r \cdot \left.\frac{\partial L}{\partial w}\right|_{w = w^{(t)}}
$$

### ④ 随机梯度（抽样）

$$
w^{(t+1)} = w^{(t)} - r \cdot \frac{1}{|B_t|} \sum_{i \in B_t} \frac{\partial l(w, x^{(i)}, y^{(i)})}{\partial w}
$$

### ⑤ Newton 法

$$
w^{(t+1)} = w^{(t)} - H^{-1} \nabla L(w^{(t)}) = w^{(t)} - (\nabla^2 L)^{-1} \nabla L
$$

> **※ 一维下：**
> $$
> x_{t+1} = x_t - \frac{f'(x_t)}{f''(x_t)}
> $$

---

## 二、① Logistic 回归

$$
f(x) = \sigma(xw), \quad \sigma(z) = \frac{1}{1 + e^{-z}} \quad (\text{sigmoid})
$$

> **※ 导数：**
> $$
> \frac{\partial \sigma(z)}{\partial z} = \sigma(z)[1 - \sigma(z)]
> $$

**决策边界：** $\{x ; xw = 0\}$

尽管 sigmoid 非 linear，但是决策边界 linear，所以它是线性分类器。

### ③ 交叉熵

$$
l(w) = -y \ln p - (1 - y)\ln(1 - p), \quad p = \sigma(xw)
$$

$$
\begin{aligned}
\frac{\partial l(w)}{\partial w} &= \frac{\partial l(w)}{\partial p} \cdot \frac{\partial p}{\partial z} \cdot \frac{\partial z}{\partial w} \qquad (z = xw) \\
&= \left(-\frac{y}{p} + \frac{1 - y}{1 - p}\right) \cdot \sigma(xw)[1 - \sigma(xw)] \cdot x^T \\
&= \frac{-y[1 - \sigma(xw)] + \sigma(xw)(1 - y)}{\sigma(xw)[1 - \sigma(xw)]} \cdot \sigma(xw)[1 - \sigma(xw)] x^T \\
&= (-y + y\sigma(xw) + \sigma(xw) - \sigma(xw)y) x^T \\
&= [-y + \sigma(xw)] x^T
\end{aligned}
$$

$$
H = \frac{\partial^2 l(w)}{\partial w \partial w^T} = \sigma(xw)[1 - \sigma(xw)] \cdot x^T x
$$

$$
v^T H v = \sigma(xw)[1 - \sigma(xw)](xv)^2 \ge 0
$$

故交叉熵的 Hessian 半正定。

### ④ One-vs-All

略

### softmax

$$
f_i(x) = \operatorname{softmax}_i(xW) = \frac{e^{xw_i}}{\sum_{k=1}^K e^{xw_k}}, \quad W = [w_1, \dots, w_K]
$$

**softmax 交叉熵梯度：**

$$
l = -\sum_k y_k \ln p_k, \quad \ln p_k = z_k - \ln \sum_s e^{z_s}
$$

$$
\frac{\partial (\ln p_k)}{\partial z_j} = \delta_{kj} - \frac{e^{z_j}}{\sum_s e^{z_s}} = \delta_{kj} - p_j
$$

$$
\text{then } \frac{\partial l}{\partial z_j} = -\sum_k y_k (\delta_{kj} - p_j) = -y_j + \sum_k y_k p_j = p_j - y_j
$$

$$
\frac{\partial l}{\partial w_j} = (p_j^{(l)} - y_j^{(l)}) x^{(l)T}
$$

$$
\frac{\partial L}{\partial w_j} = \frac{1}{N}\sum_l (p_j^{(l)} - y_j^{(l)}) x^{(l)T}
$$

$$
\frac{\partial L}{\partial W} = \frac{1}{N}\sum_l x^{(l)T}(p^{(l)} - y^{(l)})
$$
> 后面这三条得好々推一下
---

## 三、概率相关

### ① 多元高斯

- **一元：**
  $$
  N(z; \mu, \sigma^2) = \frac{1}{\sqrt{2\pi\sigma^2}} e^{-\frac{(z - \mu)^2}{2\sigma^2}}
  $$

- **多元：**
  $$
  N(z; \mu, \Sigma) = \frac{1}{(2\pi)^{D/2}|\Sigma|^{1/2}} e^{-\frac{1}{2}(z - \mu)^T \Sigma^{-1} (z - \mu)}
  $$
  （其中 $\Sigma$ 为协方差矩阵）

### ② 由极大似然推导一些损失函数

跳过先。

---

## 四、正则化

> **最优化课程中为「邻近算子」：**
> $$
> \operatorname{prox}_{\alpha r}(u) = \arg\min_x \left\{ r(x) + \frac{1}{2\alpha}\|x - u\|_2^2 \right\}
> $$
> $$
> \operatorname{prox}_{\alpha \lambda \|\cdot\|_1}(u) = \operatorname{sign}(u) \cdot \max\left(0, |u| - \alpha\lambda\right) \quad (\text{软阈值})
> $$
> $$
> \operatorname{prox}_{\alpha \lambda \|\cdot\|_2}(u) = \begin{cases} \left(1 - \dfrac{\alpha\lambda}{\|u\|_2}\right) u, & \|u\|_2 > \alpha\lambda \\ 0, & \|u\|_2 \le \alpha\lambda \end{cases}
> $$
> $$
> \operatorname{prox}_{\alpha \lambda \|\cdot\|_2^2}(u) = \frac{u}{1 + 2\alpha\lambda}
> $$

- **$L_1$ 正则化：**
  $$
  \min_w (w - a)^2 + \lambda |w| \implies \operatorname{sign}(a)\max\left(|a| - \frac{\lambda}{2}, 0\right)
  $$

- **$L_2$ 正则化：**
  $$
  \min_w (w - a)^2 + \lambda \|w\|^2 \implies \frac{a}{1 + \lambda}
  $$
