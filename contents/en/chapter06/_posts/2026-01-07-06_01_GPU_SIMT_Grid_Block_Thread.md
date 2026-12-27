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

## Hardware Philosophy: Latency Hiding vs. Latency Minimization

CPUs and GPUs solve performance with opposite silicon budgets. A CPU core dedicates most of its die area to large caches (L1/L2/L3), aggressive branch predictors, and out-of-order execution machinery to minimize the latency of a **single thread**. A GPU strips away that control overhead and packs thousands of arithmetic units (FP32/FP64/Tensor Cores) onto the die instead.

When a GPU thread stalls on a 300–600 cycle Global Memory (HBM) load, the GPU does **not** sit idle. Its Streaming Multiprocessor (SM) warp scheduler switches instantaneously—with **zero context-switch overhead**, because every active thread's state remains live in the SM's large register file—to another ready group of threads. This is **latency hiding through massive parallelism**.

| Architectural Dimension | Modern Multi-Core CPU | NVIDIA GPU (Ampere / Hopper) |
|---|---|---|
| Primary design goal | Low single-thread latency | High aggregate throughput |
| Compute units | 8–128 independent cores | 80–144 SMs, thousands of FP32/FP64 + Tensor Cores |
| Thread context switch | OS-managed (~1–5 µs) | Hardware SM scheduler (**0 cycles**, resident registers) |
| Memory bandwidth | 50–300 GB/s (DDR5) | 1.5–3.35 TB/s (HBM2e / HBM3) |
| Best-fit workloads | Control-heavy, irregular branching | Matrix math, rendering, AI training, physics sims |

![CUDA Execution Hierarchy and SIMT Warp]({{ site.baseurl }}/public/images/diagrams/svg/06_01_cuda_grid_block_warp.svg)

## CUDA Execution Hierarchy: Grid, Block, Thread & Index Mapping

To write code that scales seamlessly from a 20-SM laptop GPU to a 132-SM datacenter GPU without changing a line of source code, CUDA structures execution into three tiers:

- **Thread**: Smallest execution unit with private registers and local memory.
- **Thread Block**: Up to 1,024 threads scheduled onto **one SM**, sharing fast on-chip **Shared Memory** and able to synchronize via `__syncthreads()`. Blocks execute independently, enabling transparent hardware scaling.
- **Grid**: The complete set of blocks launched by `kernel<<<gridDim, blockDim>>>(...)`.

### 1D and 2D Global Index Formulas

- **1D Grid** (array of length $N$):
  $$\text{idx} = \text{blockIdx.x} \times \text{blockDim.x} + \text{threadIdx.x}, \qquad \text{gridDim.x} = \left\lfloor \frac{N + \text{blockDim.x} - 1}{\text{blockDim.x}} \right\rfloor$$
- **2D Grid** (image or $H \times W$ matrix):
  $$\text{col} = \text{blockIdx.x} \times \text{blockDim.x} + \text{threadIdx.x}, \qquad \text{row} = \text{blockIdx.y} \times \text{blockDim.y} + \text{threadIdx.y}$$

Because total launched threads $\text{gridDim.x} \times \text{blockDim.x}$ usually exceed $N$, **every kernel must include a bounds check** `if (idx < N)` to prevent out-of-bounds memory corruption.

```cpp
// Bounds-safe 2D kernel for an H x W matrix
__global__ void scale_matrix(float* A, float alpha, int H, int W) {
    int col = blockIdx.x * blockDim.x + threadIdx.x;
    int row = blockIdx.y * blockDim.y + threadIdx.y;
    if (row < H && col < W) {
        A[row * W + col] *= alpha;
    }
}
```

## SIMT Execution, 32-Thread Warps & Warp Divergence

Once assigned to an SM, threads in a block are partitioned into groups of **32 consecutive threads** called **Warps**. Under **SIMT (Single Instruction, Multiple Threads)**, all 32 threads in a warp execute the same instruction in lockstep on their own registers.

When a conditional branch (`if / else`) splits threads within the same warp onto different paths, **Warp Divergence** occurs: the SM serializes both branches using per-lane execution masks, leaving masked-off lanes idle.

```cpp
// POOR: Intra-warp divergence (even and odd lanes split inside every warp)
if (threadIdx.x % 2 == 0) {
    out[idx] = fast_path(x[idx]);
} else {
    out[idx] = slow_path(x[idx]);
}

// BETTER: Align branches to 32-thread warp boundaries
int warp_id = threadIdx.x / 32;
if (warp_id % 2 == 0) {
    out[idx] = fast_path(x[idx]);
} else {
    out[idx] = slow_path(x[idx]);
}
```

{% include interactive-frame.html path="interactives/chapter06/warp_divergence.html?lang=en" title="Interactive Simulation: CUDA Warp Divergence" description="Toggle between even/odd thread branching and warp-aligned branching to compare serialized SIMT execution cycles." height="520px" %}

## Occupancy and the Three SM Resource Limits

**Occupancy** is the ratio of active warps resident on an SM to the hardware maximum (typically 48 or 64 warps/SM). It is capped by the tightest of three resources:

1. **Registers per thread**: Each SM has 65,536 32-bit registers. At 64 registers/thread, an SM holds at most $65536 / 64 = 1024$ threads (32 warps = 50% occupancy on a 64-warp SM).
2. **Shared memory per block**: If an SM has 96 KB of shared memory and each block requests 48 KB, at most 2 blocks can reside concurrently.
3. **Block size (`blockDim.x`)**: Choose multiples of 32—typically **128, 256, or 512**—so neither warp slots nor max-blocks-per-SM cap occupancy prematurely.

> **Practical note:** 100% occupancy is rarely required for peak speed. Once occupancy reaches 50–75%, latency is largely hidden; spending more registers per thread for register tiling often runs faster at lower occupancy.

## Common Pitfalls

- **Omitting `if (idx < N)`**: Launches beyond $N$ silently corrupt neighboring GPU buffers or trigger asynchronous `illegal memory access` errors.
- **Non-multiple-of-32 block sizes**: A block of 50 threads consumes 2 full warps (64 lanes), wasting 14 lanes permanently.
- **Expecting `__syncthreads()` to sync across blocks**: `__syncthreads()` synchronizes only threads inside a single block.

## Exercises

1. **Grid sizing & guard threads**: For $N = 100{,}000$ and `blockDim.x = 256`, compute `gridDim.x`, total launched threads, and how many threads are masked off by `if (idx < N)`.
   <details><summary>Suggested solution</summary>
   $\text{gridDim.x} = (100000 + 255) / 256 = 391$ blocks, launching $391 \times 256 = 100{,}096$ threads; $96$ excess threads exit immediately at the bounds check.
   </details>

2. **Occupancy bottleneck**: An SM supports 64 warps (2,048 threads), 65,536 registers, and 64 KB shared memory. A kernel uses `blockDim.x = 256`, 48 registers/thread, and 16 KB shared memory/block. Find the maximum occupancy and limiting resource.
   <details><summary>Suggested solution</summary>
   Registers allow $\lfloor 65536 / (256 \times 48) \rfloor = 5$ blocks (40 warps); shared memory allows $64 / 16 = 4$ blocks (32 warps); thread limit allows 8 blocks. **Shared memory** is the bottleneck, capping occupancy at $32 / 64 = 50\%$.
   </details>

3. **2D RGB-to-Grayscale kernel**: Write a bounds-checked 2D CUDA kernel converting a flattened $H \times W$ RGB image to grayscale via $Y = 0.299R + 0.587G + 0.114B$.
   <details><summary>Suggested solution</summary>
   Compute `col` and `row`, guard with `if (row < H && col < W)`, index `int p = (row * W + col) * 3`, and store `(unsigned char)(0.299f*rgb[p] + 0.587f*rgb[p+1] + 0.114f*rgb[p+2])`.
   </details>

4. **Branchless warp rewrite**: Eliminate warp divergence in `val = (idx % 2 == 0) ? a[idx] * 2 : a[idx] * 3;`.
   <details><summary>Suggested solution</summary>
   Replace with `int factor = 2 + (idx & 1); val = a[idx] * factor;` so all 32 lanes execute the exact same instructions with zero divergence.
   </details>
