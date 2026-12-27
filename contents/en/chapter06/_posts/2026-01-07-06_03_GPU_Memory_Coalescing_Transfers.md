---
layout: post
title: "GPU Memory Hierarchy, Coalescing, and Host–Device Transfers"
chapter: '06'
order: 3
lang: en
categories: [chapter06]
lesson_type: required
excerpt: "Why most CUDA kernels are memory-bound, how warp memory coalescing recovers 32x bandwidth, and how to hide PCIe transfer overhead."
---

## The Problem: Starving Thousands of ALUs via Strided Reads and the PCIe Bottleneck

Modern GPUs deliver $1000$–$3350\text{ GB/s}$ of HBM/GDDR bandwidth, yet if 32 threads in a warp fetch 32 `float` values scattered across 32 separate 128-byte cache lines, hardware must transfer $4096\text{ bytes}$ to use only $128\text{ bytes}$—wasting **96.9% of memory bandwidth**. Worse, the PCIe bus connecting CPU and GPU runs at only $16$–$64\text{ GB/s}$; copying small arrays back and forth erases any GPU speedup.

## Core Solution Idea: Coalesced Warp Access and Keeping Data Resident on Device

The GPU memory controller issues transactions at warp granularity in 32-byte sectors / 128-byte cache lines. When thread `k` accesses contiguous address `base + k`, hardware **coalesces** all 32 lane requests into **a single 128-byte burst**.

![GPU Global Memory Coalescing]({{ site.baseurl }}/public/images/diagrams/svg/06_03_gpu_memory_coalescing.svg)

To make row sums coalesced, assign an entire warp or block to sweep *horizontally* along a row (stride 1) and reduce in fast on-chip memory. For Host–Device transfers:
- Keep intermediate tensors resident on the GPU across consecutive kernels.
- Use **pinned host memory** (`cudaMallocHost`) with **CUDA Streams** to overlap PCIe DMA transfers with kernel execution.

## GPU Memory Hierarchy (Fastest to Slowest)

| Memory Space | Scope | Approx. Latency | Practical Role |
| :--- | :--- | :--- | :--- |
| **Registers** | Per-thread | ~1 cycle | Private scalars; excessive use causes *register spilling* |
| **Shared Memory** | Per-block | ~20–30 cycles | Programmer-managed on-chip SRAM for data reuse |
| **L2 / Global DRAM** | Entire grid | ~200–500 cycles | High capacity (8–80 GB); requires coalesced access |

## Self-Check

1. How many bytes of Global Memory traffic does `C[i] = A[i] + B[i]` generate for $N = 10^7$ `float`s? On a $1000\text{ GB/s}$ GPU, what is the theoretical minimum kernel time?
2. Over a $32\text{ GB/s}$ PCIe link, how does the H2D+D2H copy time compare to the kernel time from Question 1?
