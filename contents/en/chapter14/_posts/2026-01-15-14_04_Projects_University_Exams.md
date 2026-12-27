---
layout: post
title: "Capstone Projects and University Exam Review"
chapter: '14'
order: 4
lang: en
categories: [chapter14]
lesson_type: required
excerpt: "A unified decision map for selecting parallel architectures, four capstone project blueprints, and conceptual final-exam problems."
---

## Parallel Systems Decision Map

The hallmark of a strong systems engineer is diagnosing the hardware bottleneck first and picking the right programming model:

![Parallel Systems Decision Map]({{ site.baseurl }}/public/images/diagrams/svg/14_04_parallel_decision_map.svg)

## Four Capstone Project Blueprints

1. **Hybrid MPI + OpenMP 2D PDE Solver**: Overlap `MPI_Isend`/`Irecv` halos with OpenMP interior compute; report Strong & Weak Scaling.
2. **Fused Softmax / FlashAttention Micro-Kernel (CUDA & Triton)**: Benchmark DRAM traffic and Roofline utilization against naive PyTorch ops.
3. **GPU Exact k-NN / K-Means Engine**: Combine Tiled GEMM with Thrust/CUB sorting on 1M 128-D vectors.
4. **Custom MPI Ring-AllReduce**: Implement Reduce-Scatter + AllGather and benchmark against vendor `MPI_Allreduce` from 1 KB to 64 MB.

## Comprehensive Exam Review Questions

1. **Amdahl & Roofline**: With a 5% serial fraction, what is the maximum speedup? On a $20\text{ TFLOPS}$, $1\text{ TB/s}$ GPU, what is the peak attainable performance of a kernel with $I = 1\text{ FLOP/Byte}$?
2. **Memory Pathology**: Contrast CPU *False Sharing* (64B cache lines) and GPU *Bank Conflicts* (32 four-byte banks). What structural fix solves both?
3. **Primitives**: Why is Blelloch scan $O(N)$ work while Hillis–Steele is $O(N \log N)$? Show how exclusive scan enables atomic-free stream compaction.
4. **Distributed AI**: Derive the $2\frac{P-1}{P}M$ per-GPU traffic formula for Ring-AllReduce and explain why it unlocks thousand-GPU LLM training.
