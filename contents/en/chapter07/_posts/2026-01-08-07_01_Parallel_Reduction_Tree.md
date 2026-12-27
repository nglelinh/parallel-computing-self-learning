---
layout: post
title: "Parallel Reduction: Binary Reduction Trees on GPUs"
chapter: '07'
order: 1
lang: en
categories: [chapter07]
lesson_type: required
excerpt: "Transforming an O(N) serial sum into an O(log N) GPU tree: eliminating warp divergence and bank conflicts via sequential addressing and warp shuffles."
---

## Summing Millions of Elements Without Serializing on One Accumulator

Summing an array on a CPU is a trivial loop, yet on a GPU, having millions of threads call `atomicAdd` on one variable serializes execution to a crawl—while using a single thread leaves 99.99% of the chip idle.

## Binary Reduction Tree with Sequential Addressing

Because addition is associative, pairwise summation halves the active elements each round, finishing in $\lceil \log_2 N \rceil$ steps. The crucial engineering detail is **how** pairs are mapped to threads:
- **Naive interleaved indexing** (`tid % (2*s) == 0`) splits every warp into active/idle lanes (warp divergence) and triggers Shared Memory bank conflicts.
- **Sequential addressing** starts with `s = blockDim.x / 2` and halves `s` each round while keeping `tid < s` active. Active threads stay packed in contiguous warps, eliminating divergence and bank conflicts simultaneously.

![GPU Parallel Reduction Tree]({{ site.baseurl }}/public/images/diagrams/svg/07_01_gpu_reduction_tree.svg)

## Modern Implementation (Shared Memory + Warp Shuffle)

Once `s < 32`, all remaining values live inside a single warp—so we bypass Shared Memory and `__syncthreads()` entirely using register-to-register **`__shfl_down_sync`**:

```cpp
__device__ float warpReduceSum(float val) {
    for (int offset = 16; offset > 0; offset >>= 1)
        val += __shfl_down_sync(0xffffffff, val, offset);
    return val;
}

__global__ void blockReduceSum(const float* in, float* blockOut, int N) {
    __shared__ float sdata[256];
    int tid = threadIdx.x;
    int i   = blockIdx.x * blockDim.x + tid;
    sdata[tid] = (i < N) ? in[i] : 0.0f;
    __syncthreads();

    for (int s = blockDim.x / 2; s >= 32; s >>= 1) {
        if (tid < s) sdata[tid] += sdata[tid + s];
        __syncthreads();
    }
    if (tid < 32) {
        float sum = warpReduceSum(sdata[tid]);
        if (tid == 0) blockOut[blockIdx.x] = sum;
    }
}
```


{% include reel.html src="gpu-reduction.mp4" caption="Video animation: GPU Sequential-Addressing Parallel Reduction Tree" %}

## Self-Check

1. For $N = 1024$ elements in one block, how many total additions does the reduction tree perform compared to a serial loop?
2. Why does `warpReduceSum` not require `__syncthreads()` between iterations?
