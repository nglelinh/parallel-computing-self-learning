---
layout: post
title: "Ring-AllReduce, NCCL, and 3D Parallelism for LLM Training"
chapter: '10'
order: 3
lang: en
categories: [chapter10]
lesson_type: required
excerpt: "Why centralized Parameter Servers bottleneck at scale, how Ring-AllReduce achieves P-independent bandwidth optimality, and how 3D parallelism trains trillion-parameter LLMs."
---

## Synchronizing Multi-Gigabyte Gradients Across Thousands of GPUs

In distributed deep learning, every step averages an $M$-GB gradient across $P$ GPUs. A centralized **Parameter Server** bottlenecks linearly with $P$. Moreover, 70B–400B parameter models cannot fit in a single 80 GB GPU.

## Bandwidth-Optimal Ring-AllReduce + 3D Parallelism

1. **Ring-AllReduce (powering NVIDIA NCCL)**: Arrange $P$ GPUs in a logical ring, slice the $M$-byte gradient into $P$ chunks, and run two $(P-1)$-step phases: **Reduce-Scatter** (each GPU ends with one fully reduced chunk) followed by **AllGather** (circulate final chunks). Each GPU sends:

$$V_{\text{ring}} = 2 \cdot \frac{P - 1}{P} \cdot M < 2M$$

Traffic per GPU stays **bounded independent of $P$**!

![Ring-AllReduce and 3D LLM Parallelism]({{ site.baseurl }}/public/images/diagrams/svg/10_03_ring_allreduce_3d_parallelism.svg)

2. **3D Parallelism** for giant models:
   - **Data Parallelism (DP / FSDP / ZeRO)**: split batches (and shard optimizer/weights in FSDP).
   - **Tensor Parallelism (TP)**: split individual layer GEMMs across NVLink-connected GPUs inside one node.
   - **Pipeline Parallelism (PP)**: assign sequential Transformer layers across nodes using micro-batches to shrink pipeline bubbles.


{% include interactive-frame.html path="interactives/chapter10/ring_allreduce.html" title="Interactive: Ring-AllReduce GPU Ring Visualizer" height="450px" %}


{% include reel.html src="ring-allreduce.mp4" caption="Video animation: Bandwidth-Optimal Ring-AllReduce (Reduce-Scatter + AllGather)" %}

## Self-Check

1. For $M = 1\text{ GB}$ across $P = 8$ GPUs on a $200\text{ GB/s}$ ring, what is the minimum bandwidth-limited Ring-AllReduce time in milliseconds?
2. Why is Tensor Parallelism typically confined inside an NVLink node while Pipeline/Data Parallelism spans InfiniBand nodes?
