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

## Bandwidth-Optimal Ring-AllReduce (NCCL) and 3D LLM Parallelism

**Ring-AllReduce** performs a **Reduce-Scatter** ($P-1$ steps) followed by an **AllGather** ($P-1$ steps), moving $2\frac{P-1}{P}N < 2N$ bytes per GPU—**independent of GPU count $P$**. Training 70B+ parameter LLMs combines **Data Parallelism (FSDP/ZeRO)**, intra-node **Tensor Parallelism (TP)** over NVLink, and inter-node **Pipeline Parallelism (PP)** over InfiniBand.

![Ring-AllReduce and 3D LLM Parallelism]({{ site.baseurl }}/public/images/diagrams/svg/10_03_ring_allreduce_3d_parallelism.svg)

{% include interactive-frame.html path="interactives/chapter10/ring_allreduce.html" title="Interactive: Ring-AllReduce GPU Ring Visualizer" height="450px" %}

{% include reel.html src="ring-allreduce.mp4" caption="Video animation: Bandwidth-Optimal Ring-AllReduce (Reduce-Scatter + AllGather)" %}

## Exercises

1. **Ring-AllReduce time**: For 14 GB of BF16 gradients across 8 GPUs with 300 GB/s bidirectional NVLink, estimate the minimum bandwidth time.
   <details><summary>Suggested solution</summary>
   $2 \times (7/8) \times 14 = 24.5\text{ GB}$ per GPU $\Rightarrow 24.5 / 300 \approx 81.7\text{ ms}$.
   </details>
