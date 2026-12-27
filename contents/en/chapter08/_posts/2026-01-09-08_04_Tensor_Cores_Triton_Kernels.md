---
layout: post
title: "Tensor Cores and Modern Block-Level Kernels with Triton"
chapter: '08'
order: 4
lang: en
categories: [chapter08]
lesson_type: required
excerpt: "From scalar FMA instructions to warp-level Tensor Core MMA units, and how Triton lets engineers write near-peak fused GPU kernels at block granularity in Python."
---

## Tensor Cores: Hardware Matrix-Multiply Engines

While standard CUDA cores execute scalar fused multiply-adds, **Tensor Cores** execute an entire small matrix multiply-accumulate $D_{m \times n} = A_{m \times k} B_{k \times n} + C_{m \times n}$ in a **single warp-level instruction** (`mma.sync`), delivering **8–16× higher throughput** than FP32 cores (e.g., ~989 TFLOP/s BF16 vs. ~67 TFLOP/s FP32 on NVIDIA H100).

![Tensor Cores and Triton Block-Level Programming]({{ site.baseurl }}/public/images/diagrams/svg/08_04_tensor_cores_triton.svg)

### Programming Tensor Cores in CUDA C++ (WMMA API)

```cpp
#include <mma.h>
using namespace nvcuda;

__global__ void wmma_gemm_tile(const half* A, const half* B, float* C, int N) {
    wmma::fragment<wmma::matrix_a, 16, 16, 16, half, wmma::row_major> a_frag;
    wmma::fragment<wmma::matrix_b, 16, 16, 16, half, wmma::row_major> b_frag;
    wmma::fragment<wmma::accumulator, 16, 16, 16, float> c_frag;
    wmma::fill_fragment(c_frag, 0.0f);

    int row = blockIdx.y * 16;
    int col = blockIdx.x * 16;
    for (int k = 0; k < N; k += 16) {
        wmma::load_matrix_sync(a_frag, A + row * N + k, N);
        wmma::load_matrix_sync(b_frag, B + k * N + col, N);
        wmma::mma_sync(c_frag, a_frag, b_frag, c_frag);
    }
    wmma::store_matrix_sync(C + row * N + col, c_frag, N, wmma::mem_row_major);
}
```

## Under the Hood: PTX, SASS & Nsight Compute (`ncu`)

Never guess why a kernel is slow—inspect the compiled instructions and Roofline counters:

1. **PTX & SASS**: `nvcc` compiles CUDA C++ to virtual **PTX**, then `ptxas` lowers PTX to hardware **SASS** (`cuobjdump --dump-sass ./binary`). Verify vectorized loads (`LDG.E.128`), Tensor Core ops (`HMMA`), and absence of register spills (`LDL`/`STL`).
2. **Nsight Compute (`ncu --set full`)**:
   - High `SM Throughput` (>80%) → **Compute-bound** (use Tensor Cores, lower precision BF16/FP8, or algorithmic improvements).
   - High `DRAM Throughput` (>80%) → **Memory-bound** (apply **Kernel Fusion**, Shared Memory tiling, or `float4` vectorization).

## Triton: Block-Level GPU Programming & Kernel Fusion

**OpenAI Triton** raises GPU programming from individual threads to **tiles/blocks** in Python, automating coalescing, Shared Memory management, bank-conflict avoidance, and Tensor Core emission (`tl.dot`):

```python
import triton
import triton.language as tl

@triton.jit
def fused_add_relu_kernel(x_ptr, y_ptr, out_ptr, n_elements, BLOCK_SIZE: tl.constexpr):
    pid = tl.program_id(axis=0)
    offsets = pid * BLOCK_SIZE + tl.arange(0, BLOCK_SIZE)
    mask = offsets < n_elements

    x = tl.load(x_ptr + offsets, mask=mask)
    y = tl.load(y_ptr + offsets, mask=mask)
    out = tl.maximum(x + y, 0.0) # Fused in registers — eliminates intermediate HBM round-trip!
    tl.store(out_ptr + offsets, out, mask=mask)
```

Fusing elementwise chains or keeping Attention score tiles on SRAM (**FlashAttention**) eliminates costly HBM round-trips, yielding **2–4×** speedups and $O(N)$ memory instead of $O(N^2)$.

## Exercises

1. **Roofline diagnosis**: `ncu` reports `SM Throughput = 18%` and `DRAM Throughput = 89%`. What is the bottleneck and which two optimizations should you try first?
   <details><summary>Suggested solution</summary>
   **Memory-bound**. Prioritize (1) Kernel Fusion to eliminate intermediate HBM traffic, and (2) Shared Memory tiling or lower-precision storage (BF16/FP8).
   </details>

2. **Fusion bandwidth savings**: Compare total HBM traffic for `y = sigmoid(a * x + b)` ($N = 10^8$ floats, 400 MB/array) across 3 separate kernels vs. 1 fused Triton kernel.
   <details><summary>Suggested solution</summary>
   3 separate kernels move 8 arrays (3.2 GB); 1 fused kernel moves only 4 arrays (`a, x, b` read + `y` written = 1.6 GB) — cutting HBM traffic in half (~2× speedup).
   </details>

3. **Register spills in SASS**: What do frequent `LDL`/`STL` instructions in `cuobjdump --dump-sass` indicate?
   <details><summary>Suggested solution</summary>
   Register spilling to Local Memory (slow L1/HBM). Reduce local array sizes, dial back loop unrolling, or guide the compiler with `__launch_bounds__`.
   </details>

4. **Tool selection**: Should you start implementing Fused SwiGLU (`silu(x) * y`) for PyTorch with `torch.compile`, custom Triton, or inline PTX?
   <details><summary>Suggested solution</summary>
   Start with `torch.compile`, which auto-generates fused Triton code for elementwise ops; only drop to hand-written Triton/CUDA if `ncu` shows <85% HBM utilization.
   </details>
