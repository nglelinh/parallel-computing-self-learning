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

## The Problem: Moving Hundred-Million-Point Datasets Across the Network Kills Scaling

K-Means and PCA iterate over huge datasets $X \in \mathbb{R}^{N \times D}$. Shuffling raw points across nodes every iteration saturates the network.

## Core Solution Idea: Keep Data Stationary; AllReduce Only Sufficient Statistics

Each worker keeps its $N/P$ shard stationary, computes local cluster sums and counts (`local_sum[K][D]`, `local_count[K]`), and runs a tiny **$O(KD)$ `AllReduce`** to update centroids. Likewise, tall-skinny **Parallel PCA** ($N \gg D$) computes local $D \times D$ Gram matrices $X_i^T X_i$, sums them with one `AllReduce`, and eigendecomposes the small result.

![Parallel K-Means and PCA]({{ site.baseurl }}/public/images/diagrams/svg/13_03_parallel_kmeans_pca.svg)

## Self-Check

1. For $N = 10^8$, $D = 128$, $K = 100$ (`float`), compare the size of one K-Means `AllReduce` payload to the full dataset size.
2. Why does the Gram matrix trick fail when $D = 10^6$?
