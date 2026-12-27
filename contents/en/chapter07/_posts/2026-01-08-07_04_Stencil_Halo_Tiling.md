---
layout: post
title: "Stencil Computations and Shared-Memory Halo Tiling"
chapter: '07'
order: 4
lang: en
categories: [chapter07]
lesson_type: required
excerpt: "Boosting arithmetic intensity for image convolutions and PDE solvers by staging interior tiles plus halo cells into on-chip Shared Memory."
---

## The Problem: Fetching Every Neighbor Repeatedly from Slow DRAM

In image filtering, convolutions, and PDE **stencil** updates, each output depends on a window of neighbors within radius $R$:

$$\text{out}[i] = \sum_{k=-R}^{R} w_k \cdot \text{in}[i + k]$$

A naive kernel reading directly from Global DRAM fetches every input $2R+1$ times in 1D—and **25 times** for a $5 \times 5$ 2D filter!

## Core Solution Idea: Shared-Memory Tiling with Halo Cells

Adjacent threads in a block share almost the same neighborhoods. Each block stages a tile of size `TILE_DIM + 2 * R` into Shared Memory: the interior `TILE_DIM` elements plus $R$ **halo cells** on each side. After `__syncthreads()`, every element crosses DRAM only **~1x**, while all $2R+1$ stencil reads hit on-chip SRAM.

![Stencil Halo Tiling]({{ site.baseurl }}/public/images/diagrams/svg/07_04_stencil_halo_tiling.svg)

## Minimal 1D Stencil Kernel ($R = 3$)

```cpp
#define TILE 256
#define R 3

__global__ void stencil1D(const float* in, float* out, const float* w, int N) {
    __shared__ float s[TILE + 2 * R];
    int g = blockIdx.x * TILE + threadIdx.x;
    int l = threadIdx.x + R;

    s[l] = (g < N) ? in[g] : 0.0f;
    if (threadIdx.x < R) {
        s[l - R]    = (g >= R) ? in[g - R] : 0.0f;          // Left halo
        s[l + TILE] = (g + TILE < N) ? in[g + TILE] : 0.0f; // Right halo
    }
    __syncthreads();

    if (g < N) {
        float acc = 0.0f;
        for (int k = -R; k <= R; ++k) acc += w[k + R] * s[l + k];
        out[g] = acc;
    }
}
```

## Self-Check

1. For a 2D $5 \times 5$ stencil ($R = 2$) with a $16 \times 16$ output tile, how many Shared Memory elements (including halos) are loaded, and what is the Global DRAM traffic reduction factor?
2. Why is `__constant__` memory an ideal home for small read-only stencil weights `w`?
