---
layout: post
title: "Distributed Parallel GEMM (SUMMA) and Matrix Powers"
chapter: '11'
order: 2
lang: en
categories: [chapter11]
lesson_type: required
excerpt: "Why 2D checkerboard partitioning cuts distributed GEMM communication by √P over 1D row strips, plus O(log k) repeated squaring for A^k."
---

## Distributed 2D Matrix Multiplication (Cannon & SUMMA)

Decomposing $N \times N$ matrices across a $\sqrt{P} \times \sqrt{P}$ 2D processor grid reduces per-node communication volume by $\sqrt{P}\times$ compared to 1D row slicing. **SUMMA** broadcasts pivot panels of $A$ along process rows and $B$ along process columns, feeding local vendor BLAS `dgemm` calls.

![2D SUMMA Parallel GEMM]({{ site.baseurl }}/public/images/diagrams/svg/11_02_parallel_gemm_2d_summa.svg)

## Exercises

1. **Communication reduction**: On $P = 64$ nodes, by what factor does 2D decomposition cut per-node communication over 1D slicing?
   <details><summary>Suggested solution</summary>
   By $\sqrt{64} = 8\times$.
   </details>
