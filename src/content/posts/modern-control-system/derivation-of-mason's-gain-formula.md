---
title: "Mason 公式推导"
published: 2026-12-14
description: "从信号流图的线性方程组与克莱姆法则出发，借助置换的轮换分解严格证明梅森增益公式"
tags: [Control Theory, Signal Flow Graph, Linear Algebra, Proof, Math]
category: math
draft: false
lang: zh_CN
---

# Mason 增益公式

**Mason's Gain Formula**　设线性信号流图具有输入节点 $R$ 与输出节点 $C$，系统良定，则输入到输出的总传递函数为
$$
G = \frac{C}{R} = \frac{1}{\Delta} \sum_{k} P_k \Delta_k.
$$

![信号流图基本结构示例](./figures/fig0-sfg-overview.svg)

式中所涉记号定义如下。

- $P_k$ 为从输入节点 $R$ 到输出节点 $C$ 的第 $k$ 条 **前向通路（forward path）** 增益，其中前向通路指各节点至多经过一次的有向简单路。
- $\Delta$ 为信号流图的**特征式（graph determinant）**，定义为
  $$
  \Delta = 1 - \sum_{i} L_i + \sum_{i < j}' L_i L_j - \sum_{i < j < k}' L_i L_j L_k + \cdots
  $$
  其中 $L_i$ 为第 $i$ 个独立环路（有向简单圈，包括长度为 $1$ 的自环）的增益，$\sum'$ 表示仅对**互不接触**（无公共节点）的环路组合求和。
- $\Delta_k$ 为第 $k$ 条前向通路对应的**余因子式（cofactor）**，即将 $\Delta$ 中所有与第 $k$ 条前向通路共享至少一个节点的环路全部剔除后所得之表达式。

## 1. Cramer 求解节点方程

设信号流图包含一个纯源节点 $x_0 = R$（入度为 $0$）以及 $n$ 个非源节点 $x_1, x_2, \dots, x_n$，令输出节点为 $x_n = C$。若原图中指定输入节点存在连入支路，可串联一条单位增益支路 $R_{\text{in}} \xrightarrow{1} R$ 以化归为纯源情形。若两节点之间存在多条同向并联支路，将其增益相加合并为单条支路。

记 $t_{ij}$ 为**由节点 $x_j$ 指向节点 $x_i$** 的支路增益（无该支路时取 $t_{ij} = 0$，自环增益记作 $t_{ii}$）。由信号流图节点信号的线性叠加律，对每个非源节点 $x_i$ 有

$$
x_i = t_{i0} x_0 + \sum_{j=1}^{n} t_{ij} x_j, \quad i = 1, 2, \dots, n.
$$

移项得

$$
x_i - \sum_{j=1}^{n} t_{ij} x_j = t_{i0} x_0, \quad i = 1, 2, \dots, n.
$$

令未知向量 $\mathbf{x} = [x_1, x_2, \dots, x_n]^T$，输入向量 $\mathbf{b} = [t_{10}, t_{20}, \dots, t_{n0}]^T$，内部增益矩阵 $T = [t_{ij}]_{n \times n}$，上述方程组写为矩阵形式

$$
(I - T)\mathbf{x} = \mathbf{b}\,x_0.
$$

记 $A = I - T$，其 $(i, j)$ 元为

$$
a_{ij} = \delta_{ij} - t_{ij} =
\begin{cases}
1 - t_{ii}, & i = j, \\
-t_{ij}, & i \neq j.
\end{cases}
$$

当 $\det(A) \neq 0$ 时，由 Cramer 法则得

$$
\frac{C}{R} = \frac{x_n}{x_0} = \frac{\det(A_n)}{\det(A)},
$$

其中 $A_n$ 为将 $A$ 的第 $n$ 列替换为 $\mathbf{b}$ 所得矩阵，即

$$
A_n =
\begin{bmatrix}
1 - t_{11} & -t_{12} & \cdots & -t_{1,n-1} & t_{10} \\
-t_{21} & 1 - t_{22} & \cdots & -t_{2,n-1} & t_{20} \\
\vdots & \vdots & \ddots & \vdots & \vdots \\
-t_{n1} & -t_{n2} & \cdots & -t_{n,n-1} & t_{n0}
\end{bmatrix}.
$$

注意 $A_n$ 第 $n$ 列的符号结构，该列元素均为正号 $+t_{i0}$，且 $(n, n)$ 位置不含 $1$。由此只需分别证明 $\det(A) = \Delta$ 与 $\det(A_n) = \sum_k P_k \Delta_k$。

## 2. 分母行列式 $\det(A)$ 的展开

### 2.1 证明非零展开项仅含不交环路

由行列式的 Liebniz 展开式（因 $\det(A) = \det(A^T)$ 且 $\operatorname{sgn}(\sigma^{-1}) = \operatorname{sgn}(\sigma)$，对行指标与对列指标做置换等价），有

$$
\det(A) = \sum_{\sigma \in S_n} \operatorname{sgn}(\sigma) \prod_{j=1}^{n} a_{\sigma(j), j},
$$

其中 $S_n$ 为 $\{1, 2, \dots, n\}$ 上的对称群，$\operatorname{sgn}(\sigma) \in \{+1, -1\}$ 为置换 $\sigma$ 的奇偶符号。

对固定置换 $\sigma \in S_n$，在乘积 $\prod_{j=1}^{n} a_{\sigma(j), j}$ 中，每个列指标 $j$ 恰选取一个行指标 $\sigma(j)$。由于 $a_{ij}$ 对应节点 $x_j$ 指向 $x_i$ 的转移，这一选取等价于在有向图上为每个顶点 $x_j$ 指定唯一出向对应 $x_j \mapsto x_{\sigma(j)}$。又因 $\sigma$ 为双射，每个行指标同样恰被选取一次，故该映射诱导的子图中**每个顶点的入度与出度均为 $1$**。

![行列式展开为何只产生互不接触的环路](./figures/fig1-det-disjoint-loops.svg)

根据有限集上置换的**轮换分解定理**（参见 [Wikipedia — Cyclic permutation](https://en.wikipedia.org/wiki/Cyclic_permutation)、[维基百科 — 置换群](https://zh.wikipedia.org/wiki/%E7%BD%AE%E6%8D%A2%E7%BE%A4) 与 [OI Wiki — 置换群](https://oi-wiki.org/math/permutation-group/)），$\sigma$ 将指标集 $V = \{1, 2, \dots, n\}$ 唯一划分为若干互不相交的轨道（轮换），且在不计轮换先后顺序与起点选取时该分解唯一。

- 若某轮换 $C = (j_1, j_2, \dots, j_k)$ 满足长度 $k \ge 2$，其中 $\sigma(j_s) = j_{s+1}$（约定 $j_{k+1} = j_1$），则对应的边乘积为 $\prod_{s=1}^k (-t_{j_{s+1}, j_s})$。仅当图上存在有向环路 $x_{j_1} \to x_{j_2} \to \dots \to x_{j_k} \to x_{j_1}$ 时，该项方非零；否则因至少有一条边满足 $t_{\sigma(j), j} = 0$ 而使整项为零。
- 若存在两环路相交（共享某顶点 $x_v$），则在诱导子图中顶点 $x_v$ 的出度与入度至少为 $2$，对应矩阵第 $v$ 列与第 $v$ 行至少需各取两项，违背置换的双射性。故同一置换 $\sigma$ 中存活下来的非平凡轮换必两两无公共节点，即**互不接触的环路**。

### 2.2 轮换项的符号与展开

下面严格验证每一个存活项的代数表达及其符号。对任意 $\sigma \in S_n$，将其长度 $k = 1$ 的轨道（即 $1$-轮换）全体记为不动点集

$$
\operatorname{Fix}(\sigma) = \{j \in V \mid \sigma(j) = j\},
$$

将长度 $k \ge 2$ 的轮换依次记为 $C_1, \dots, C_p$。不动点在置换意义下即为 $k = 1$ 的轮换情形，此处之所以将 $k = 1$ 与 $k \ge 2$ 分开讨论，是因为矩阵 $A = I - T$ 的非对角元（对应 $k \ge 2$）仅含单项 $-t_{\sigma(j), j}$，而对角元（对应 $k = 1$）因含有单位阵 $I$ 而呈两项之和 $1 - t_{jj}$，需要额外展开以区分节点空闲（取 $1$）与取自环（取 $-t_{jj}$）两种情形。由轮换分解的不交性，指标集 $V$ 具有不交并划分

$$
V = \left(\bigsqcup_{r=1}^{p} C_r\right) \sqcup \operatorname{Fix}(\sigma).
$$

按此划分将连乘 $\prod_{j=1}^{n} a_{\sigma(j), j}$ 拆分为各不交子集上乘积的乘积，并分别代入 $a_{ij} = \delta_{ij} - t_{ij}$ 的分段定义。

- 当 $j \in C_r$ 时，因 $|C_r| \ge 2$，必有 $\sigma(j) \neq j$，故 $a_{\sigma(j), j}$ 为非对角元，即 $a_{\sigma(j), j} = -t_{\sigma(j), j}$。
- 当 $j \in \operatorname{Fix}(\sigma)$ 时，$\sigma(j) = j$，故 $a_{\sigma(j), j} = a_{jj}$ 为对角元，即 $a_{jj} = 1 - t_{jj}$。

于是立即得到拆解式

$$
\prod_{j=1}^{n} a_{\sigma(j), j} = \left(\prod_{r=1}^{p} \prod_{j \in C_r} (-t_{\sigma(j), j})\right) \cdot \prod_{j \in \operatorname{Fix}(\sigma)} (1 - t_{jj}).
$$

![环路符号与不动点展开](./figures/fig2-fixed-points-and-signs.svg)

进而确定各因子符号并展开不动点乘积。

1. **长度 $k \ge 2$ 的轮换 $C_r$**。设 $|C_r| = k$，环路增益为 $L(C_r) = \prod_{j \in C_r} t_{\sigma(j), j}$。该轮换贡献 $k$ 个非对角负号，故有
   $$
   \prod_{j \in C_r} (-t_{\sigma(j), j}) = (-1)^k L(C_r).
   $$
   另一方面，长度为 $k$ 的轮换可分解为 $k - 1$ 个对换之积，因此其置换奇偶性为 $\operatorname{sgn}(C_r) = (-1)^{k-1}$。由于置换符号 $\operatorname{sgn}$ 为群同态且不交轮换可交换，有 $\operatorname{sgn}(\sigma) = \prod_{r=1}^p (-1)^{|C_r|-1}$（不动点作为 $1$-轮换贡献 $+1$）。将每个轮换的矩阵负号与置换奇偶符号配对相乘，得
   $$
   (-1)^{k-1} \cdot (-1)^k L(C_r) = (-1)^{2k-1} L(C_r) = -L(C_r).
   $$
   可见无论环长 $k \ge 2$ 取何值，每个环路恒贡献因子 $-L(C_r)$。

2. **不动点集 $\operatorname{Fix}(\sigma)$ 上的乘积**。利用多项式展开（按取 $-t_{jj}$ 的指标子集 $S$ 求和），有
   $$
   \prod_{j \in \operatorname{Fix}(\sigma)} (1 - t_{jj}) = \sum_{S \subseteq \operatorname{Fix}(\sigma)} \prod_{j \in S} (-t_{jj}) = \sum_{S \subseteq \operatorname{Fix}(\sigma)} \prod_{j \in S} (-L_j),
   $$
   其中 $L_j = t_{jj}$ 为顶点 $x_j$ 处的自环增益（长度为 $1$ 的环路）。对 $j \in \operatorname{Fix}(\sigma) \setminus S$ 相当于选取了因子 $1$（节点 $x_j$ 不参与任何环路），对 $j \in S$ 则相当于选取了节点 $x_j$ 处的自环，同样贡献 $-L_j$。

将上述两步代回，得单个置换对行列式的贡献为

$$
\operatorname{sgn}(\sigma) \prod_{j=1}^{n} a_{\sigma(j), j} = \sum_{S \subseteq \operatorname{Fix}(\sigma)} \left(\prod_{r=1}^{p} \big(-L(C_r)\big)\right) \left(\prod_{j \in S} (-L_j)\right).
$$

注意二元组 $(\sigma, S)$（满足 $S \subseteq \operatorname{Fix}(\sigma)$）与 $V$ 上**互不相交有向简单圈族** $\mathcal{L} = \{C_1, \dots, C_p\} \cup \{\{j\} \mid j \in S\}$（包含长度 $1$ 的自环）之间存在一一对应。事实上，给定 $\mathcal{L}$，其中所有长度 $\ge 2$ 的圈唯一确定 $\sigma$ 的非平凡轮换，其余节点均在 $\operatorname{Fix}(\sigma)$ 中，而长度 $1$ 的圈恰好确定子集 $S$。若 $\mathcal{L}$ 中包含原图不存在的边，则对应项为零。对所有 $\sigma \in S_n$ 求和并按环路总数 $m = |\mathcal{L}|$ 归并，便得

$$
\det(A) = \sum_{\mathcal{L} \text{ 互不接触}} (-1)^{|\mathcal{L}|} \prod_{C \in \mathcal{L}} L(C) = 1 - \sum_{i} L_i + \sum_{i < j}' L_i L_j - \sum_{i < j < k}' L_i L_j L_k + \cdots = \Delta.
$$

## 3. 分子行列式 $\det(A_n)$ 的展开

同理展开分子行列式

$$
\det(A_n) = \sum_{\sigma \in S_n} \operatorname{sgn}(\sigma) \prod_{j=1}^{n} (A_n)_{\sigma(j), j}.
$$

对比 $A_n$ 与 $A$ 可知，对列指标 $j \in \{1, \dots, n-1\}$ 仍有 $(A_n)_{ij} = a_{ij} = \delta_{ij} - t_{ij}$，而第 $n$ 列变为 $(A_n)_{in} = t_{i0}$。在图上，第 $n$ 列不再表示从 $x_n$ 引出的支路，而是表示从输入源节点 $x_0$ 引出的支路 $x_0 \to x_{\sigma(n)}$；第 $n$ 行仍表示连入输出节点 $x_n$ 的支路。

![分子行列式的前向通路与余子式分解](./figures/fig3-numerator-forward-path.svg)

### 3.1 含 $n$ 轮换与前向通路 $P_k$

对任意 $\sigma \in S_n$，设 $C_0$ 为 $\sigma$ 中唯一包含指标 $n$ 的轮换，并记 $v_1 = \sigma(n)$。

- 若 $v_1 = n$，则 $C_0 = (n)$ 为长度 $r = 1$ 的轮换，对应的矩阵元为 $(A_n)_{n,n} = t_{n0}$，对应直达支路 $x_0 \to x_n$。因 $(A_n)_{n,n}$ 不含常数项 $1$，不存在跳过输入的空项；此时 $\operatorname{sgn}(C_0) = (-1)^{1-1} = +1$，该轮换净贡献 $+t_{n0}$。
- 若 $v_1 \neq n$，由于 $\sigma$ 为双射且 $\sigma(n) = v_1 \neq n$，故 $v_1$ 不可能为 $\sigma$ 的不动点（否则 $\sigma(v_1) = v_1 = \sigma(n)$ 与单射矛盾）。沿轨道迭代 $v_{s+1} = \sigma(v_s)$，在有限集 $V$ 上必于有限步后首次回到轮换起点 $v_r = n$（$r \ge 2$），从而得到轮换

$$
C_0 = (n, v_1, v_2, \dots, v_{r-1}),
$$

其中 $v_1, \dots, v_{r-1}, n$ 两两互异。它在图上对应的支路序列为

$$
x_0 \longrightarrow x_{v_1} \longrightarrow x_{v_2} \longrightarrow \cdots \longrightarrow x_{v_{r-1}} \longrightarrow x_n.
$$

因所有中间顶点互不重复，该序列恰好构成从 $R$ 到 $C$ 的一条**前向通路**（若某条支路不存在，则该项为零）。计算 $C_0$ 上的边乘积，首项来自第 $n$ 列的正元 $+t_{v_1, 0}$，其余 $r - 1$ 项均来自前 $n-1$ 列的非对角元 $-t_{v_{s+1}, v_s}$，故

$$
\prod_{j \in C_0} (A_n)_{\sigma(j), j} = t_{v_1, 0} \prod_{s=1}^{r-1} (-t_{v_{s+1}, v_s}) = (-1)^{r-1} \, t_{v_1, 0} \prod_{s=1}^{r-1} t_{v_{s+1}, v_s}.
$$

乘以 $r$-轮换自身的奇偶符号 $\operatorname{sgn}(C_0) = (-1)^{r-1}$，得 $(-1)^{r-1} \cdot (-1)^{r-1} = +1$。因此无论通路长度 $r \ge 1$ 如何，每条前向通路均以正号贡献其路径增益 $P = t_{v_1, 0} \prod_{s=1}^{r-1} t_{v_{s+1}, v_s}$。

### 3.2 其余节点子集与余子式 $\Delta_k$

固定含 $n$ 轮换 $C_0$（对应前向通路 $P_k$，其占用非源节点集记为 $V(P_k) = \{v_1, \dots, v_{r-1}, n\}$），令补集为 $U_k = V \setminus V(P_k)$。置换 $\sigma$ 在 $U_k$ 上的限制 $\tau = \sigma|_{U_k}$ 遍历 $U_k$ 上的全部置换群 $S(U_k)$，且有 $\operatorname{sgn}(\sigma) = \operatorname{sgn}(C_0)\operatorname{sgn}(\tau)$。

因 $n \in V(P_k)$，故对所有 $j \in U_k$ 均有 $j < n$，从而 $(A_n)_{\tau(j), j} = a_{\tau(j), j}$。按前向通路 $P_k$ 对所有置换分类求和，得

$$
\det(A_n) = \sum_{k} P_k \sum_{\tau \in S(U_k)} \operatorname{sgn}(\tau) \prod_{j \in U_k} a_{\tau(j), j} = \sum_{k} P_k \det\big((I - T)_{U_k}\big),
$$

其中 $(I - T)_{U_k}$ 为自 $A = I - T$ 中删去 $V(P_k)$ 所对应全部行与列后所得的主子矩阵（当 $U_k = \varnothing$ 时约定空行列式为 $1$）。

对子图 $U_k$ 上的主子式 $\det\big((I - T)_{U_k}\big)$ 重复第 2 节的展开，即得其等于所有仅由 $U_k$ 中顶点构成的互不接触环路组合之代数和。由于 $U_k = V \setminus V(P_k)$ 恰好剔除了前向通路 $P_k$ 经过的全部节点，任何与 $P_k$ 相接触的环路均被排除在外，故

$$
\det\big((I - T)_{U_k}\big) = 1 - \sum_{C_i \cap V(P_k) = \varnothing} L_i + \sum_{C_i, C_j \cap V(P_k) = \varnothing}' L_i L_j - \cdots = \Delta_k.
$$

> **注**　在矩阵 $A_n$ 中以 $\mathbf{b}$ 替换第 $n$ 列，虽消去了从输出节点 $x_n$ 引出的反馈支路，但这并不影响任何 $\Delta_k$ 的计算。因为每条前向通路 $P_k$ 均终结于 $x_n$，即 $x_n \in V(P_k)$ 恒成立，故一切经过 $x_n$ 的环路必然与所有前向通路接触，在所有余子式 $\Delta_k$ 中本应全部删去。

综上，$\det(A_n) = \sum_k P_k \Delta_k$。结合 $\det(A) = \Delta$，即证得

$$
G = \frac{C}{R} = \frac{\det(A_n)}{\det(A)} = \frac{1}{\Delta} \sum_{k} P_k \Delta_k. \qquad \blacksquare
$$

## 4. 例子

考察包含源节点 $x_0 = R$ 与非源节点 $x_1, x_2, x_3 = C$ 的信号流图。

![算例信号流图](./figures/fig4-example-sfg.svg)

该图有两条前向通路 $P_1 = abc$（经过 $x_1, x_2, x_3$）与 $P_2 = d$（直达 $x_3$），以及一个环路 $L_1 = bf$（经过 $x_1, x_2$）。此时 $t_{10} = a,\; t_{30} = d,\; t_{21} = b,\; t_{12} = f,\; t_{32} = c$，对应矩阵为

$$
A = I - T =
\begin{bmatrix}
1 & -f & 0 \\
-b & 1 & 0 \\
0 & -c & 1
\end{bmatrix}, \qquad
A_3 =
\begin{bmatrix}
1 & -f & a \\
-b & 1 & 0 \\
0 & -c & d
\end{bmatrix}.
$$

直接计算行列式，分母为

$$
\Delta = \det(A) = 1 - bf = 1 - L_1.
$$

按第 $3$ 列展开分子行列式，得

$$
\det(A_3) = a \det\begin{bmatrix} -b & 1 \\ 0 & -c \end{bmatrix} + d \det\begin{bmatrix} 1 & -f \\ -b & 1 \end{bmatrix} = abc \cdot 1 + d(1 - bf) = P_1 \Delta_1 + P_2 \Delta_2.
$$

其中 $P_1 = abc$ 占用了 $\{x_1, x_2, x_3\}$，补集为空集，故 $\Delta_1 = 1$；$P_2 = d$ 仅占用 $\{x_3\}$，剩余子图 $\{x_1, x_2\}$ 上留存主子矩阵 $\begin{bmatrix} 1 & -f \\ -b & 1 \end{bmatrix}$，对应与 $P_2$ 不接触的环路余子式 $\Delta_2 = 1 - bf = 1 - L_1$。

## 参考资料

- [Wikipedia — Cyclic permutation](https://en.wikipedia.org/wiki/Cyclic_permutation)（循环置换与不交轮换分解定理）
- [Wikipedia — Permutation (Cycle notation)](https://en.wikipedia.org/wiki/Permutation#Cycle_notation)（轮换记法与置换奇偶性）
- [维基百科 — 置换群](https://zh.wikipedia.org/wiki/%E7%BD%AE%E6%8D%A2%E7%BE%A4)
- [OI Wiki — 置换群](https://oi-wiki.org/math/permutation-group/)（置换的轮换分解与不动点）
