---
layout: post
title: "Parallel K-Means Clustering, PCA, and Data Mining"
chapter: '13'
order: 3
lang: en
categories: [chapter13]
lesson_type: required
excerpt: "Scaling K-Means via stationary data shards + tiny O(KD) AllReduce sufficient statistics, and distributed PCA via local Gram matrices."
---

## Parallel K-Means (`AllReduce`) and Distributed PCA

In parallel **K-Means**, each worker assigns its local $N/P$ points to the nearest of $K$ centroids, accumulates local sums/counts, and synchronizes only $O(KD)$ floats via one `Allreduce`. Similarly, distributed **PCA** ($N \gg D$) computes local $D \times D$ Gram matrices $X_p^T X_p$ via local GEMM and reduces only $O(D^2)$ values across the network.

![Parallel K-Means and PCA]({{ site.baseurl }}/public/images/diagrams/svg/13_03_parallel_kmeans_pca.svg)

## Exercises

1. **Distributed PCA communication**: For $N = 10^8, D = 128$ `double`s, compare gathering raw $X$ vs. reducing $X_p^T X_p$.
   <details><summary>Suggested solution</summary>
   102.4 GB vs. 128 KB (~800,000× less traffic).
   </details>
