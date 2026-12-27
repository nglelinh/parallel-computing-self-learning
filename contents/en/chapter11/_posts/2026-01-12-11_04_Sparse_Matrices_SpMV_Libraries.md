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

## Sparse Matrices (CSR) and Parallel SpMV

**CSR (Compressed Sparse Row)** stores only non-zero entries via `values[nnz]`, `col_idx[nnz]`, and `row_ptr[M+1]`. Parallel **SpMV** (`y = A * x`) is heavily memory-bound ($I \approx 0.17\text{ FLOP/B}$) with irregular indirect loads `x[col_idx[k]]`. For power-law row skew on GPUs, assign a warp per row (CSR-Vector) or use **`cuSPARSE`**.

![CSR Sparse Matrix Format and Parallel SpMV]({{ site.baseurl }}/public/images/diagrams/svg/11_04_sparse_csr_spmv.svg)

## Exercises

1. **CSR compression ratio**: Compare dense vs. CSR memory for a $10^5 \times 10^5$ `double` matrix averaging 10 non-zeros per row.
   <details><summary>Suggested solution</summary>
   Dense: 80 GB; CSR: $8 + 4 + 0.4 = 12.4\text{ MB}$ (**6,450× smaller**).
   </details>
