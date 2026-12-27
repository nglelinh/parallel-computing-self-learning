---
layout: post
title: "Tiled Matrix Multiplication (GEMM) in Shared Memory"
chapter: '08'
order: 3
lang: en
categories: [chapter08]
lesson_type: required
excerpt: "Why naive GPU GEMM achieves under 5% of peak FLOPS and how B×B Shared-Memory tiling slashes DRAM traffic by B× to reach the Compute Roofline."
---

## Naive GEMM Re-Reads Every Element $N$ Times from DRAM

Multiplying two $N \times N$ matrices requires $2N^3$ FLOPs. When a naive kernel has each thread compute one output $C[r][c]$ directly from Global DRAM, every element of $A$ and $B$ is fetched $N$ times—yielding an Operational Intensity of only:

$$I_{\text{naive}} = \frac{2N \text{ FLOPs}}{2N \times 4\text{ B}} = 0.25\text{ FLOP/Byte}$$

Stuck deep in the Memory-Bound region, the GPU idles at **2–5%** of peak compute.

## Reuse $B \times B$ Tiles in Shared Memory

Each $B \times B$ thread block cooperatively loads a sub-tile $A_s$ and $B_s$ into Shared Memory. After `__syncthreads()`, every loaded element participates in **$B$ multiply-adds** at on-chip SRAM speed:

$$I_{\text{tiled}} = \frac{B}{4}\text{ FLOP/Byte}$$

For $B = 32$, Global DRAM traffic drops by **32x** and intensity rises to **$8\text{ FLOP/Byte}$**, propelling GEMM toward the Compute Roofline.

![Tiled Matrix Multiplication]({{ site.baseurl }}/public/images/diagrams/svg/08_03_tiled_gemm.svg)

## Minimal Tiled GEMM Kernel

```cpp
#define B 32
__global__ void tiledGemm(const float* A, const float* Bmat, float* C, int N) {
    __shared__ float As[B][B], Bs[B][B];
    int row = blockIdx.y * B + threadIdx.y;
    int col = blockIdx.x * B + threadIdx.x;
    float acc = 0.0f;

    for (int t = 0; t < (N + B - 1) / B; ++t) {
        int aCol = t * B + threadIdx.x;
        int bRow = t * B + threadIdx.y;
        As[threadIdx.y][threadIdx.x] = (row < N && aCol < N) ? A[row * N + aCol] : 0.0f;
        Bs[threadIdx.y][threadIdx.x] = (bRow < N && col < N) ? Bmat[bRow * N + col] : 0.0f;
        __syncthreads();

        for (int k = 0; k < B; ++k) acc += As[threadIdx.y][k] * Bs[k][threadIdx.x];
        __syncthreads(); // Ensure tile reads finish before next load overwrites SRAM
    }
    if (row < N && col < N) C[row * N + col] = acc;
}
```


{% include reel.html src="tiled-gemm.mp4" caption="Video animation: Shared-Memory Tiled GEMM cutting DRAM traffic by B×" %}

## Self-Check

1. Why are **two** `__syncthreads()` calls required inside the `t` loop? What race condition occurs if the second one is omitted?
2. Increasing $B$ from 16 to 32 increases Shared Memory usage for `As` and `Bs` (`float`) from how many KB to how many KB?
