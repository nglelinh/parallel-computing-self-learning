---
layout: post
title: "Parallel Sample Sort (Clusters) and Radix Sort (GPUs)"
chapter: '12'
order: 3
lang: en
categories: [chapter12]
lesson_type: required
excerpt: "The two fastest production parallel sorting algorithms: load-balanced regular sampling for MPI clusters and O(N) Scan-powered Radix Sort for GPUs."
---

## The Problem: Skewed Distributions Ruin Naive Bucket Sort, and Comparisons Diverge on GPUs

Uniform bucket ranges overload one worker on skewed data, while comparison-based sorts trigger frequent branch divergence on SIMT GPUs.

## Core Solution Idea: Regular Sampling (Sample Sort) & Bit-Level Distribution (Radix Sort)

1. **Parallel Sample Sort (MPI Champion)**: Each rank sorts locally, picks regular samples, and derives $P-1$ global **splitters** guaranteeing balanced partitions regardless of skew—requiring only **one `MPI_Alltoallv`**!
2. **GPU Radix Sort (Powering `thrust::sort` / CUB)**: Processes 4 bits per pass (8 passes for 32-bit keys) using **Histogram $\to$ Exclusive Prefix Scan $\to$ Scatter**, achieving **$O(N)$ work** with minimal warp divergence.

![Sample Sort and GPU Radix Sort]({{ site.baseurl }}/public/images/diagrams/svg/12_03_sample_radix_sort.svg)

## Self-Check

1. How can IEEE 754 `float` keys be transformed so unsigned integer Radix Sort orders them correctly (including negative numbers)?
2. Why does Sample Sort scale far better on large clusters than Odd–Even Transposition Sort?
