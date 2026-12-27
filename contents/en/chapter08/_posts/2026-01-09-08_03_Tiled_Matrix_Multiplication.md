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

## Why Naive GEMM Starves at 3% of Peak Compute

General Matrix Multiplication $C = A \times B$ ($M \times K$ by $K \times N$) requires $2MNK$ FLOPs. In a **Naive GEMM**, each thread computes one output element $C_{ij}$ by streaming row $i$ of $A$ and column $j$ of $B$ directly from Global Memory:

$$\text{AI}_{\text{naive}} = \frac{2\text{ FLOPs}}{2 \times 4\text{ bytes}} = \mathbf{0.25\text{ FLOP/byte}}$$

On an A100 GPU (ridge point $\approx 9.75\text{ FLOP/byte}$), an AI of $0.25$ caps throughput at $\sim 0.5\text{ TFLOP/s}$—leaving **97% of the FP32 ALUs idle**.

![Tiled GEMM on Shared Memory]({{ site.baseurl }}/public/images/diagrams/svg/08_03_tiled_gemm.svg)

## Shared-Memory Tiled GEMM

All $T$ threads in a $T \times T$ block row share the same $A$ values, and all $T$ threads in a column share the same $B$ values. By cooperatively loading $T \times T$ tiles into Shared Memory once per phase, global memory traffic drops by **$T\times$**, boosting Arithmetic Intensity to $\text{AI}_{\text{tiled}} = \frac{T}{4}\text{ FLOP/byte}$ ($8.0\text{ FLOP/byte}$ at $T = 32$):

```cpp
constexpr int TILE = 32;

__global__ void matmul_tiled(const float* __restrict__ A,
                             const float* __restrict__ B,
                             float* __restrict__ C,
                             int M, int N, int K) {
    __shared__ float As[TILE][TILE];
    __shared__ float Bs[TILE][TILE];

    int row = blockIdx.y * TILE + threadIdx.y;
    int col = blockIdx.x * TILE + threadIdx.x;
    float acc = 0.0f;

    int num_tiles = (K + TILE - 1) / TILE;
    for (int t = 0; t < num_tiles; ++t) {
        int a_col = t * TILE + threadIdx.x;
        int b_row = t * TILE + threadIdx.y;

        As[threadIdx.y][threadIdx.x] = (row < M && a_col < K) ? A[row * K + a_col] : 0.0f;
        Bs[threadIdx.y][threadIdx.x] = (b_row < K && col < N) ? B[b_row * N + col] : 0.0f;

        __syncthreads(); // Barrier 1: wait for tile load

        #pragma unroll
        for (int k = 0; k < TILE; ++k) {
            acc += As[threadIdx.y][k] * Bs[k][threadIdx.x];
        }

        __syncthreads(); // Barrier 2: prevent overwriting tile before slow warps finish
    }

    if (row < M && col < N) {
        C[row * N + col] = acc;
    }
}
```

## Bridging the Gap to `cuBLAS` (2D Register Tiling)

| GEMM Optimization Level | HBM Traffic Reduction | Remaining Bottleneck | % Peak FP32 |
|---|---|---|---|
| Naive GEMM | 1× | HBM Bandwidth (AI = 0.25) | ~3–5% |
| Shared-Memory Tiled (`TILE=32`) | **32×** | Shared Memory Bandwidth | ~20–35% |
| 2D Register Tiling + `float4` + Double Buffering | >128× | Compute ALUs / Tensor Cores | **~85–95% (`cuBLAS`)** |

## Common Pitfalls

- **Omitting the second `__syncthreads()`**: Fast warps race ahead to tile `t + 1` and overwrite `As`/`Bs` while slower warps are still reading tile `t`.
- **Skipping zero-padding on partial boundary tiles**: Uninitialized Shared Memory slots corrupt edge rows/columns when $M, N, K$ are not multiples of `TILE`.

## Exercises

1. **HBM traffic savings**: For $M=N=K=4096$ and `TILE=32`, compare total HBM bytes read by Naive vs. Tiled GEMM.
   <details><summary>Suggested solution</summary>
   Naive reads $4096^2 \times 8192 \times 4\text{ B} = 549.8\text{ GB}$; Tiled (`TILE=32`) cuts this 32× to **17.18 GB**.
   </details>

2. **Why `As[ty][k]` has zero bank conflicts**: All 32 lanes in a warp read the exact same address `As[ty][k]`—why doesn't that stall?
   <details><summary>Suggested solution</summary>
   Shared Memory hardware **broadcasts** a single address to all requesting lanes in 1 cycle. Meanwhile `Bs[k][tx]` hits 32 distinct banks—also conflict-free!
   </details>

3. **Why `blockDim(64, 64)` fails**: Explain why you cannot simply set `TILE = 64` in the kernel above.
   <details><summary>Suggested solution</summary>
   $64 \times 64 = 4096$ threads exceeds the hardware limit of **1,024 threads/block**. Larger tiles require each thread to compute multiple outputs (register tiling).
   </details>

4. **Floating-point tolerance**: Why must GPU GEMM outputs be verified against CPU with a tolerance like `1e-3f` instead of exact `==`?
   <details><summary>Suggested solution</summary>
   IEEE 754 addition is non-associative, and GPU fused multiply-add (FMA) rounds once instead of twice.
   </details>
