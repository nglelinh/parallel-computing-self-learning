---
layout: post
title: "Parallel Histogram and Shared-Memory Privatization"
chapter: '07'
order: 3
lang: en
categories: [chapter07]
lesson_type: required
excerpt: "Eliminating global atomicAdd contention by maintaining per-block private histograms in on-chip Shared Memory and merging once."
---

## The Problem: Millions of Threads Contending for the Same Bin

Computing a 256-bin grayscale histogram on a 4K image (~8 million pixels) requires atomic increments (`atomicAdd(&hist[p], 1)`). If large regions share the same brightness (like a blue sky), tens of thousands of threads hammer **the exact same Global DRAM address**, serializing the GPU.

## Core Solution Idea: Shared-Memory Privatization

Give **each thread block its own private `s_hist[256]` copy in fast on-chip Shared Memory**:
1. Zero `s_hist[0..255]` in parallel, then `__syncthreads()`.
2. Accumulate pixel counts via fast on-chip `atomicAdd(&s_hist[pixel], 1)` using a grid-stride loop.
3. After `__syncthreads()`, merge each bin into `globalHist[b]` **once per block**.

![Privatized GPU Histogram]({{ site.baseurl }}/public/images/diagrams/svg/07_03_histogram_privatization.svg)

## Minimal Implementation

```cpp
__global__ void histPrivatized(const unsigned char* img, unsigned int* globalHist, int N) {
    __shared__ unsigned int s_hist[256];
    for (int b = threadIdx.x; b < 256; b += blockDim.x) s_hist[b] = 0;
    __syncthreads();

    int idx = blockIdx.x * blockDim.x + threadIdx.x;
    int stride = blockDim.x * gridDim.x;
    for (int i = idx; i < N; i += stride) {
        atomicAdd(&s_hist[img[i]], 1); // Fast on-chip SRAM atomic
    }
    __syncthreads();

    for (int b = threadIdx.x; b < 256; b += blockDim.x) {
        atomicAdd(&globalHist[b], s_hist[b]); // Only 1 global merge per bin per block
    }
}
```

## Self-Check

1. For $N = 8\times 10^6$ pixels across 100 blocks, by what factor does privatization cut Global Memory atomic operations?
2. What strategy can you use if there are 65,536 bins—too large to fit in Shared Memory?
