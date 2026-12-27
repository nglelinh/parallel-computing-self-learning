---
layout: post
title: "Odd–Even Transposition Sort and 2D Shearsort"
chapter: '12'
order: 2
lang: en
categories: [chapter12]
lesson_type: required
excerpt: "How neighbor-only Compare–Split turns simple local swaps into clean distributed sorting on 1D MPI rings and 2D meshes."
---

## Sorting Networks: Odd–Even Transposition, Shearsort, and Bitonic Sort

Data-oblivious sorting networks avoid branch divergence and fit fixed topologies cleanly: **Odd–Even Transposition** ($P$ phases of local sort + neighbor Merge-Split on 1D MPI rings), **Shearsort** ($\log_2 \sqrt{N} + 1$ snake-row/column sweeps on 2D meshes), and **Bitonic Sort** ($O(\log^2 N)$ steps inside GPU Warps/Shared Memory).

![Odd-Even and Shearsort]({{ site.baseurl }}/public/images/diagrams/svg/12_02_oddeven_shearsort.svg)

## Exercises

1. **Shearsort phases**: How many row and column phases does Shearsort need on a $16 \times 16$ mesh?
   <details><summary>Suggested solution</summary>
   $\log_2(16) + 1 = 5$ row phases and 4 column phases.
   </details>
