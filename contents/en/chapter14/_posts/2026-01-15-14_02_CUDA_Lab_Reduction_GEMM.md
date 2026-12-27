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

## Capstone Lab 2: CUDA Reduction Ladder & Tiled GEMM vs. `cuBLAS`

Benchmark and profile with `cudaEvent_t` and `ncu`: (A) climb from divergent interleaved reduction to two-level `__shfl_down_sync` + `float4` (>85% peak HBM); (B) measure GFLOP/s progression across `matmul_naive`, `matmul_tiled (TILE=32)`, and `cublasSgemm` on $2048 \times 2048$ matrices while verifying `max_err < 1e-3`.

![CUDA Optimization Ladder]({{ site.baseurl }}/public/images/diagrams/svg/14_02_cuda_optimization_ladder.svg)

## Lab Question

1. **How do `ncu` DRAM vs. SM throughput metrics shift from Naive to Tiled GEMM?**
   <details><summary>Suggested solution</summary>
   Global DRAM traffic drops 32× while SM compute throughput jumps by an order of magnitude.
   </details>
