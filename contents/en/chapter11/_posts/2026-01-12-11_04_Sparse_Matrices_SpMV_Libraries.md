---
layout: post
title: "Sparse Matrices (CSR), Parallel SpMV, and HPC Libraries"
chapter: '11'
order: 4
lang: en
categories: [chapter11]
lesson_type: required
excerpt: "Eliminating 99.9% zeros via Compressed Sparse Row (CSR), diagnosing SpMV's memory-bound and load-imbalance bottlenecks, and leveraging cuSPARSE/PETSc."
---

## The Problem: Dense Storage Explodes on Real-World Sparse Matrices

A $10^7 \times 10^7$ graph or finite-element matrix would require **400 TB** as a dense array, even though 99.999% of entries are zero.

## Core Solution Idea: Compressed Sparse Row (CSR)

CSR stores only non-zeros in three 1D arrays: `values[]`, `col_idx[]`, and `row_ptr[]` (where row $r$ spans `row_ptr[r]..row_ptr[r+1]-1`).

![CSR Sparse Matrix Format and Parallel SpMV]({{ site.baseurl }}/public/images/diagrams/svg/11_04_sparse_csr_spmv.svg)

## Two Classic SpMV ($y = Ax$) Bottlenecks

1. **Severe Memory-Bound Intensity**: Indirect reads `x[col_idx[k]]` yield $< 0.17\text{ FLOP/Byte}$.
2. **Skewed Row Lengths**: Power-law graphs have hub rows with $10^5$ non-zeros next to rows with 3 non-zeros. In practice, rely on balanced kernels in **cuSPARSE**, **Intel MKL**, or **PETSc/Trilinos**.

## Self-Check

1. Compare dense vs. CSR memory for a $10^6 \times 10^6$ `double` matrix with 20 non-zeros per row.
2. Why does assigning a full 32-thread **warp** per long row improve coalescing over 1 thread per row?
