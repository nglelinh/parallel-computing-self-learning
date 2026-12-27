---
layout: post
title: "Large-Scale Parallel Prefix Strategies Across Cores and Clusters"
chapter: '11'
order: 1
lang: en
categories: [chapter11]
lesson_type: required
excerpt: "Scaling Prefix Sum beyond a single GPU block or node to billion-element arrays using the three-phase Block–Scan–Add pattern."
---

## Multi-Block & Distributed Prefix Scan (3-Phase Block–Scan–Add)

Scaling Prefix Sum across CPU cores, GPU blocks, or MPI ranks follows three phases: (1) independent local scan per partition; (2) Exclusive Scan (`MPI_Exscan`) over the $P$ block totals; (3) add each partition's prefix offset to its local elements in $O(N/P + \log P)$ time.

![Three-Phase Multi-Block Prefix Scan]({{ site.baseurl }}/public/images/diagrams/svg/11_01_multiblock_prefix_scan.svg)

## Exercises

1. **Why is NVIDIA CUB's single-pass Decoupled Look-back Scan ~1.5–2× faster than 3-phase Scan?**
   <details><summary>Suggested solution</summary>
   It avoids a second full HBM pass over the array by resolving inter-block prefixes on the fly within one kernel.
   </details>
