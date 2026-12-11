---
title: "数理逻辑：命题逻辑"
published: 2026-12-07
description: "数理逻辑的命题逻辑部分"
tags: [Mathematical Logic, Proposition Logic, Math]
category: math
draft: false
lang: zh_CN
---

# 数理逻辑 命题逻辑

## 1.
**Basic rules**

| 联结词 | introduction | elimination |
| :---: | :---: | :---: |
| $\land$ | $\dfrac{\varphi \quad \psi}{\varphi \land \psi}\;\land i$ | $\dfrac{\varphi \land \psi}{\varphi}\;\land e_1 \qquad \dfrac{\varphi \land \psi}{\psi}\;\land e_2$ |
| $\lor$ | $\dfrac{\varphi}{\varphi \lor \psi}\;\lor i_1 \qquad \dfrac{\psi}{\varphi \lor \psi}\;\lor i_2$ | $\dfrac{\varphi \lor \psi \quad \boxed{\substack{\varphi \\ \vdots \\ \chi}} \quad \boxed{\substack{\psi \\ \vdots \\ \chi}}}{\chi}\;\lor e$ |
| $\to$ | $\dfrac{\boxed{\substack{\varphi \\ \vdots \\ \psi}}}{\varphi \to \psi}\;\to i$<br>Conditional Proof<br>附加前提法 | $\dfrac{\varphi \quad \varphi \to \psi}{\psi}\;\to e$<br>Modus Ponens<br>假言推理 |
| $\neg$ | $\dfrac{\boxed{\substack{\varphi \\ \vdots \\ \bot}}}{\neg \varphi}\;\neg i$ | $\dfrac{\varphi \quad \neg \varphi}{\bot}\;\neg e$ |
| $\bot$ | no introduction rule for $\bot$ | $\dfrac{\bot}{\varphi}\;\bot e$ |
| $\neg\neg$ | | $\dfrac{\neg\neg \varphi}{\varphi}\;\neg\neg e$ |

**Derived Rules**

* **否定后件** Modus Tollens：$\dfrac{\varphi \to \psi \quad \neg \psi}{\neg \varphi}$
* **反证法** Proof by Contradiction：$\dfrac{\boxed{\substack{\neg \varphi \\ \vdots \\ \bot}}}{\varphi}$
* **排中律** Tertium non datur / Law of Excluded Middle (LEM)：$\dfrac{}{\varphi \lor \neg \varphi}$
* **析取三段论** Disjunctive syllogism (DS)：$\dfrac{\varphi \lor \psi \quad \neg \varphi}{\psi}$

## 2.

* $\vdash$ : proves (a syntactic concept)
* $\models$ : entails (a semantic concept)
* $\Gamma \vdash D \Rightarrow \Gamma \models D$　Soundness　可靠
* $\Gamma \models D \Rightarrow \Gamma \vdash D$　Completeness　完备

## 3. Normal forms

* conjunctive normal forms:
  $$
  L ::= p \mid \neg p \qquad D ::= L \mid L \lor D \qquad C ::= D \mid D \land C
  $$
* dis ....
* & Satisfiable ... 剩下一堆不写了... 离散学过...

## 4. Horn clauses

Horn formula:

$$
P ::= \bot \mid \top \mid p \qquad A ::= P \mid P \land A
$$

$$
C ::= A \to P \qquad H ::= C \mid C \land H
$$

至多一个正文字：

$$
p_1 \land \dots \land p_n \to q = \neg p_1 \lor \dots \lor \neg p_n \lor q
$$

$$
(p \land q \land s \to p) \land (q \land r \to p) \land (p \land s \to s)
$$

$$
(p \land q \land s \to \bot) \land (q \land r \to p) \land (\top \to s)
$$

pseudo code for HORN algorithm:

```text
function HORN(φ):
begin function
    mark all occurrences of ⊤ in φ;
    while there is conjunct P₁ ∧ P₂ ... Pₖ → P' of φ,
          s.t. all Pᵢ are marked but P' isn't do
        mark P'
    end while
    if ⊥ is marked then
        return 'unsatisfiable';
    else
        return 'satisfiable';
```

**example:**

$$
p \land q \land (\neg p \lor \neg q \lor r) \land (\neg r \lor \neg s \lor t) \land (\neg r \lor s) \land (\neg t \lor \neg u)
$$

$$
\varphi_1 = (\top \to p) \land (\top \to q) \land (p \land q \to r) \land (r \land s \to t) \land (r \to s) \land (t \land u \to \bot)
$$

| round | clause | new marked | marked set |
| :---: | :--- | :---: | :--- |
| init | mark all $\top$ | $\top$ | $\{\top\}$ |
| 1 | $\top \to p$ | $p$ | $\{\top, p\}$ |
| 2 | $\top \to q$ | $q$ | $\{\top, p, q\}$ |
| 3 | $p \land q \to r$ | $r$ | $\{\top, p, q, r\}$ |
| 4 | $r \to s$ | $s$ | $\{\top, p, q, r, s\}$ |
| 5 | $r \land s \to t$ | $t$ | $\{\top, p, q, r, s, t\}$ |
| end | `'u'` of $t \land u \to \bot$ is not marked. | NULL | end |

output: `'⊥'` is not marked, return `'satisfiable'`

if `'⊥'` can be inferred, then return `'un--'`

## 5. SAT solvers

### 5.1 linear solvers

$$
\varphi ::= p \mid (\neg \varphi) \mid (\varphi \land \varphi)
$$

$$
T(p) = p \qquad T(\neg \varphi) = \neg T(\varphi)
$$

$$
T(\varphi_1 \land \varphi_2) = T(\varphi_1) \land T(\varphi_2) \qquad T(\varphi_1 \lor \varphi_2) = \neg(\neg T(\varphi_1) \land \neg T(\varphi_2))
$$

$$
T(\varphi_1 \to \varphi_2) = \neg(T(\varphi_1) \land \neg T(\varphi_2))
$$

**example**

1. $\varphi = p \land \neg(q \lor \neg p),\quad T(\varphi) = p \land \neg\neg(\neg q \land \neg\neg p)$
2. $(p \land q \to r) \to (p \to (q \to r))$.
   consider $\varphi_1 = \neg((p \land q \to r) \to (p \to (q \to r)))$
   $$
   T(\varphi_1) = \neg\neg(\neg((p \land q) \land \neg r) \land \neg\neg(p \land \neg\neg(q \land \neg r)))
   $$
