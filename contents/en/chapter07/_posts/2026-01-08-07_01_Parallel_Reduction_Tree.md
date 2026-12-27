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

## Parallel Reduction: Pushing Toward Peak HBM Bandwidth

Summing (or finding `min`/`max`) an array of $N$ elements is purely **memory-bandwidth bound**: each loaded float performs a single arithmetic op. A naive GPU tree reduction achieves less than **5%** of hardware memory bandwidth; applying the classic **6-step CUDA Reduction Optimization Ladder** lifts it to **85–95% of peak HBM bandwidth**.

![Sequential Addressing Parallel Reduction Tree]({{ site.baseurl }}/public/images/diagrams/svg/07_01_gpu_reduction_tree.svg)

## The CUDA Reduction Optimization Ladder

| Version | Key Optimization | Bottleneck Removed | Relative Bandwidth |
|---|---|---|---|
| **V1. Interleaved + `%`** | `if (tid % (2*s) == 0)` | (Baseline) Severe warp divergence + slow modulo | 1.0× (~5% peak) |
| **V2. Contiguous Index** | `int idx = 2 * s * tid;` | Removes divergence, introduces **bank conflicts** | ~2.2× |
| **V3. Sequential Addressing** | `for (s = blockDim.x/2; s > 0; s >>= 1)` | Eliminates **bank conflicts** + keeps active warps compact | ~4.0× |
| **V4. First Add During Load** | Each thread sums 2+ elements on global load | Halves block count, removes 50% idle threads on step 1 | ~7.5× |
| **V5. Warp Shuffle (`__shfl_down_sync`)** | Register-to-register reduction for final 32 lanes | Eliminates Shared Memory & `__syncthreads()` in last 5 steps | **~12–15×** |
| **V6. Grid-Stride + `float4` Loads** | 128-bit `LDG.E.128` vectorized loads | Saturates HBM (**85–95% peak bandwidth**) | **~16–20×** |

## Warp Shuffle (`__shfl_down_sync`): Register-Only Reduction

Threads within a 32-thread warp exchange registers directly in 1–2 cycles—no Shared Memory and no `__syncthreads()` required:

```cpp
__device__ __forceinline__ float warp_reduce_sum(float val) {
    unsigned mask = 0xffffffff;
    for (int offset = 16; offset > 0; offset >>= 1) {
        val += __shfl_down_sync(mask, val, offset);
    }
    return val; // Lane 0 holds the sum of all 32 threads
}

__global__ void reduce_sum_modern(const float* __restrict__ in,
                                  float* __restrict__ out,
                                  int N) {
    float sum = 0.0f;
    int idx = blockIdx.x * blockDim.x + threadIdx.x;
    int stride = gridDim.x * blockDim.x;
    for (int i = idx; i < N; i += stride) {
        sum += in[i];
    }

    sum = warp_reduce_sum(sum);

    __shared__ float warp_sums[32];
    int lane = threadIdx.x & 31;
    int wid  = threadIdx.x >> 5;
    if (lane == 0) warp_sums[wid] = sum;
    __syncthreads();

    int num_warps = (blockDim.x + 31) >> 5;
    sum = (threadIdx.x < num_warps) ? warp_sums[lane] : 0.0f;
    if (wid == 0) {
        sum = warp_reduce_sum(sum);
        if (lane == 0) atomicAdd(out, sum); // Only 1 atomic per block!
    }
}
```

## Common Pitfalls

- **Forgetting identity padding**: Lanes with `threadIdx.x >= num_warps` must load the operator's identity (`0.0f` for sum, `-INFINITY` for max) before the final warp shuffle.
- **Calling `__shfl_down_sync(0xffffffff, ...)` inside a divergent `if (idx < N)`**: On Volta+, all lanes specified in the mask must converge at the shuffle instruction. Keep bounds guards around the load only, letting excess threads participate with `0.0f`.

## Exercises

1. **Barrier & Shared Memory savings**: For `blockDim.x = 256` (8 warps), compare `__syncthreads()` calls and Shared Memory accesses between classic Sequential Addressing and the two-level Warp Shuffle kernel.
   <details><summary>Suggested solution</summary>
   Sequential Addressing needs 8 barriers and hundreds of Shared Memory ops; two-level Warp Shuffle needs just **1 barrier** and **8 writes + 8 reads** to Shared Memory.
   </details>

2. **Adapt to `reduce_max`**: Modify the kernel above to compute the maximum of an array containing negative floats.
   <details><summary>Suggested solution</summary>
   Initialize accumulators and padded lanes to `-INFINITY` and replace `+` with `fmaxf`.
   </details>

3. **Vectorized `float4` loads**: Why does loading `float4` (`LDG.E.128`) further boost throughput?
   <details><summary>Suggested solution</summary>
   It cuts load instruction issue pressure by 4×, letting the memory pipeline saturate HBM bandwidth with fewer instructions per byte.
   </details>

4. **Divergent shuffle bug**: What happens if $N = 100$ and `warp_reduce_sum` is placed inside `if (idx < N)`?
   <details><summary>Suggested solution</summary>
   In the fourth warp (indices 96–127), only 4 lanes enter the `if`, violating the `0xffffffff` mask and causing undefined behavior or deadlock on Volta+.
   </details>
