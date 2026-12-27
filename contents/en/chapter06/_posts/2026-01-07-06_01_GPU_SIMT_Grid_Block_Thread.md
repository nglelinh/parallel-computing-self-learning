---
layout: post
title: "GPU Architecture, SIMT, Warps, and Grid–Block–Thread Hierarchy"
chapter: '06'
order: 1
lang: en
categories: [chapter06]
lesson_type: required
excerpt: "Why GPUs trade complex control logic for thousands of lightweight threads, how 32-thread SIMT warps hide latency, and why warp divergence hurts throughput."
---

## Latency-Optimized CPUs Stall on Millions of Independent Operations

A modern CPU devotes most of its silicon area to branch predictors, out-of-order schedulers, and deep caches so that a *single* thread finishes as fast as possible. When computing a 10-million-element vector update or large matrix multiply, however, sophisticated speculation adds overhead without multiplying arithmetic throughput—and 300-cycle DRAM latency leaves ALUs starved.

## Hide Latency via SIMT and Zero-Cost Warp Switching

GPUs invert this trade-off: they strip down per-core control logic and pack thousands of ALUs into **Streaming Multiprocessors (SMs)**. Instead of avoiding memory latency with huge caches, an SM keeps dozens of thread groups resident simultaneously and switches away from a stalled group in **a single clock cycle**.

To amortize instruction fetch and decode, hardware executes threads in groups of **32** called **warps** under the **SIMT (Single Instruction, Multiple Threads)** model: all 32 lanes share one instruction stream on different data. In CUDA, programmers organize work into a **Grid $\to$ Block $\to$ Thread** hierarchy so the same binary scales automatically from a laptop GPU to a datacenter H100.

![CUDA Execution Hierarchy and SIMT Warp]({{ site.baseurl }}/public/images/diagrams/svg/06_01_cuda_grid_block_warp.svg)

## Hardware Mechanics and Warp Divergence

Every thread block is assigned to a single SM, giving its threads fast on-chip Shared Memory and barrier synchronization. The main pitfall is **warp divergence**: if threads *within the same warp* take different paths of an `if/else` branch, the SM must serialize both paths using execution masks—halving effective throughput.

```cpp
// Divergence-free branching at warp granularity
int tid = blockIdx.x * blockDim.x + threadIdx.x;
if ((tid / 32) % 2 == 0) {
    // All 32 threads in a warp take the exact same path -> zero divergence
}
```


{% include interactive-frame.html path="interactives/chapter06/warp_divergence.html" title="Interactive: CUDA Warp Divergence Visualizer" height="400px" %}


{% include reel.html src="warp-divergence.mp4" caption="Video animation: CUDA SIMT Warp Divergence vs. warp-aligned branching" %}

## Self-Check

1. A GPU has 80 SMs, each supporting up to 64 resident warps. What is the maximum number of concurrent threads on the device?
2. Does `if (threadIdx.x < 16)` cause warp divergence? What about `if (threadIdx.x < 32)` in a 128-thread block?
