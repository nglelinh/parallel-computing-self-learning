---
layout: post
title: "First CUDA Kernel: Computing Matrix Row Sums"
chapter: '06'
order: 2
lang: en
categories: [chapter06]
lesson_type: required
excerpt: "Write a complete CUDA kernel from scratch: global thread indexing, ceiling grid sizing, boundary guards, and the host-device execution lifecycle."
---

## The Problem: Assigning One Row per Thread When $M$ Is Not a Multiple of Block Size

Suppose we want the sum of every row in an $M \times N$ row-major matrix $A$. On a GPU, we launch thousands of threads in fixed-size blocks (multiples of 32, such as 256). Because $M$ is rarely a neat multiple of 256, the final block inevitably contains extra threads whose index exceeds $M - 1$; without a guard, they corrupt adjacent GPU memory.

## Core Solution Idea: Global Thread ID + Ceiling Division + Boundary Guard

Each thread computes its unique row index from its block and local thread coordinates:

$$\text{row} = \text{blockIdx.x} \times \text{blockDim.x} + \text{threadIdx.x}$$

The host launches `gridSize = (M + blockSize - 1) / blockSize` blocks, and the kernel opens with `if (row >= M) return;`. The full lifecycle is `cudaMalloc` $\to$ `cudaMemcpy` (H2D) $\to$ `kernel<<<grid, block>>>` $\to$ `cudaMemcpy` (D2H) $\to$ `cudaFree`.

![CUDA Row Sum Thread Mapping]({{ site.baseurl }}/public/images/diagrams/svg/06_02_cuda_row_sum_mapping.svg)

## Minimal Kernel Implementation

```cpp
__global__ void rowSumKernel(const float* A, float* rowSum, int M, int N) {
    int row = blockIdx.x * blockDim.x + threadIdx.x;
    if (row >= M) return; // Guard extra threads in the last block

    float sum = 0.0f;
    int offset = row * N;
    for (int col = 0; col < N; ++col) {
        sum += A[offset + col];
    }
    rowSum[row] = sum;
}

// Host launch:
int blockSize = 256;
int gridSize  = (M + blockSize - 1) / blockSize;
rowSumKernel<<<gridSize, blockSize>>>(d_A, d_rowSum, M, N);
```

Performance foreshadowing: at each iteration `col`, adjacent threads in a warp read `A[row*N + col]` separated by stride $N$—an *uncoalesced* access pattern that wastes DRAM bandwidth, which we diagnose and fix in the very next lesson.

## Self-Check

1. For $M = 1000$ rows and `blockSize = 256`, what is `gridSize`, and how many threads return early?
2. Why is `rowSumKernel<<<1, M>>>` invalid for $M = 10000$?
