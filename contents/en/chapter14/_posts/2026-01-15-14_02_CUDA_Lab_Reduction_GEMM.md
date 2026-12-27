---
layout: post
title: "CUDA Lab: Optimization Ladder for Reduction and Tiled GEMM"
chapter: '14'
order: 2
lang: en
categories: [chapter14]
lesson_type: required
excerpt: "Climbing the 4-step GPU optimization ladder on Reduction (GB/s) and GEMM (GFLOPS), timed accurately with CUDA Events and benchmarked against Thrust/cuBLAS."
---

## The Problem: Knowing Whether Your CUDA Kernel Is Near Peak or 10x Too Slow

Correct output is only the starting line. This lab climbs the hardware Roofline on one memory-bound kernel (**Reduction**) and one compute-bound kernel (**GEMM**).

![CUDA Optimization Ladder]({{ site.baseurl }}/public/images/diagrams/svg/14_02_cuda_optimization_ladder.svg)

## Lab Tasks

1. **Accurate GPU Timing**: Measure with `cudaEventRecord` / `cudaEventElapsedTime` after a warm-up launch.
2. **Part A — Reduction ($N = 16\text{M}$ floats)**: Compare naive interleaved addressing vs. sequential addressing + `__shfl_down_sync` in effective GB/s against `thrust::reduce`.
3. **Part B — GEMM ($N = 2048$)**: Compare naive GEMM vs. $32 \times 32$ Shared-Memory Tiled GEMM in GFLOPS ($2N^3 / (t \cdot 10^9)$) against `cublasSgemm`.

## Self-Check

- Why must the first kernel launch be excluded from timing benchmarks?
- If your reduction achieves $800\text{ GB/s}$ on a $900\text{ GB/s}$ GPU, is another 2x speedup physically possible?
