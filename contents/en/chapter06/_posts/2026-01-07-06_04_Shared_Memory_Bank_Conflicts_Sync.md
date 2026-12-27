---
layout: post
title: "Shared Memory, Bank Conflicts, Block Sync, and CUDA Error Checking"
chapter: '06'
order: 4
lang: en
categories: [chapter06]
lesson_type: required
excerpt: "Unlocking on-chip SRAM speed by eliminating 32-way bank conflicts with +1 padding, using __syncthreads() safely, and catching asynchronous CUDA errors."
---

## The Problem: Shared Memory That Stalls or Deadlocks

On-chip Shared Memory is roughly 10x faster than Global DRAM, yet two subtle pitfalls routinely ruin it:
1. **Bank Conflicts**: Shared Memory is striped across **32 four-byte banks** (`s[i]` maps to bank `i % 32`). When threads in a warp access *different* addresses that land in the *same* bank—such as reading down a column of `tile[32][32]`—hardware serializes them; a 32-way conflict cuts SRAM throughput by **32x**.
2. **Unsynchronized Races & Barrier Deadlocks**: Reading Shared Memory before peer threads finish writing causes races, whereas placing `__syncthreads()` inside a divergent `if` branch hangs the block forever.

## Core Solution Idea: +1 Padding, Unconditional Barriers, and Mandatory Error Macros

Adding a **single padding column** (`__shared__ float tile[32][33];`) shifts consecutive rows by $33 \equiv 1 \pmod{32}$ banks. Now 32 threads reading down any column hit **32 distinct banks** in a single clock cycle.

![Shared Memory Bank Conflicts]({{ site.baseurl }}/public/images/diagrams/svg/06_04_shared_mem_bank_conflicts.svg)

## Production Pattern: Conflict-Free Transpose & Error Checking

```cpp
#define CUDA_CHECK(call) do {                                   \
    cudaError_t err = (call);                                   \
    if (err != cudaSuccess) {                                   \
        fprintf(stderr, "CUDA error %s:%d: %s\n",               \
                __FILE__, __LINE__, cudaGetErrorString(err));   \
        exit(EXIT_FAILURE);                                     \
    }                                                           \
} while (0)

__global__ void transposeNoConflict(const float* in, float* out, int N) {
    __shared__ float tile[32][33]; // +1 column eliminates 32-way bank conflicts
    int x = blockIdx.x * 32 + threadIdx.x;
    int y = blockIdx.y * 32 + threadIdx.y;
    if (x < N && y < N) tile[threadIdx.y][threadIdx.x] = in[y * N + x];
    __syncthreads(); // Every thread in the block MUST reach this line

    int ox = blockIdx.y * 32 + threadIdx.x;
    int oy = blockIdx.x * 32 + threadIdx.y;
    if (ox < N && oy < N) out[oy * N + ox] = tile[threadIdx.x][threadIdx.y];
}
```

Because kernel launches are asynchronous, always pair launches with `CUDA_CHECK(cudaGetLastError())` and `CUDA_CHECK(cudaDeviceSynchronize())` during testing.

## Self-Check

1. If all 32 threads in a warp read the *exact same* address `s[0]`, does a 32-way bank conflict occur? (Hint: hardware *broadcast*.)
2. Why would moving `__syncthreads()` inside `if (x < N)` cause a deadlock when $N$ is not a multiple of 32?
