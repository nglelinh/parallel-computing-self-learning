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

## Shared Memory: Programmer-Managed On-Chip SRAM

**Shared Memory (`__shared__`)** resides directly on each SM with ~20–30 cycle latency (**15–20× faster** than Global HBM) and 10–20 TB/s aggregate bandwidth. Unlike hardware-managed caches, you control exactly what stays in Shared Memory—making it essential for (1) data reuse across threads in a block and (2) turning strided global accesses into coalesced ones.

## 32 Banks and Bank Conflicts

To service all 32 threads in a warp in **one cycle**, Shared Memory is split into **32 independent 4-byte-wide banks**:

$$\text{bank\_id} = \text{word\_idx} \bmod 32 = \left\lfloor \frac{\text{byte\_addr}}{4} \right\rfloor \bmod 32$$

- **Conflict-free (1 cycle)**: All 32 threads access distinct banks, or multiple threads read the exact same address (hardware **broadcast**).
- **$k$-way bank conflict ($k$ cycles)**: $k$ threads in the same warp access $k$ *different* addresses mapping to the same bank, serializing the request into $k$ transactions.

![Shared Memory Bank Conflicts]({{ site.baseurl }}/public/images/diagrams/svg/06_04_shared_mem_bank_conflicts.svg)

## Case Study: Matrix Transpose (Naive vs. Shared vs. `+1` Padding)

In `tile[32][32]`, reading down a column `tile[0..31][c]` hits the exact same bank `c` across all 32 threads—causing a **32-way bank conflict**. Adding **one padding column** (`tile[32][33]`) shifts every row by 1 bank so $(33r + c) \bmod 32 = (r + c) \bmod 32$, hitting 32 distinct banks with **zero conflicts**:

```cpp
constexpr int TILE = 32;

__global__ void transpose_padded(const float* __restrict__ A,
                                 float* __restrict__ B,
                                 int N) {
    __shared__ float tile[TILE][TILE + 1]; // +1 padding eliminates 32-way bank conflict

    int x = blockIdx.x * TILE + threadIdx.x;
    int y = blockIdx.y * TILE + threadIdx.y;
    if (x < N && y < N) {
        tile[threadIdx.y][threadIdx.x] = A[y * N + x]; // Coalesced global read
    }
    __syncthreads();

    int bx = blockIdx.y * TILE + threadIdx.x;
    int by = blockIdx.x * TILE + threadIdx.y;
    if (bx < N && by < N) {
        B[by * N + bx] = tile[threadIdx.x][threadIdx.y]; // Coalesced global write, 0 conflicts
    }
}
```

| Matrix Transpose Version ($4096 \times 4096$) | Global Read | Global Write | Bank Conflicts | Achieved HBM Bandwidth |
|---|---|---|---|---|
| 1. Naive Global | Coalesced | Strided | N/A | ~20–30% peak |
| 2. Shared `tile[32][32]` | Coalesced | Coalesced | **32-way** | ~65–75% peak |
| 3. Shared `tile[32][33]` (`+1` pad) | Coalesced | Coalesced | **0 conflicts** | **~85–92% peak** |

## `__syncthreads()` and the Divergent Deadlock Trap

Never place `__syncthreads()` inside a conditional branch that only some threads in the block take—out-of-bounds threads will skip the barrier and deadlock the entire block forever. Always place `__syncthreads()` outside the `if (x < N && y < N)` guard.

## Exercises

1. **Bank conflict degree**: For `s[threadIdx.x * stride]` on a `float` array, find the conflict degree for `stride = 1, 2, 3, 16, 32`.
   <details><summary>Suggested solution</summary>
   Conflict degree is $\gcd(\text{stride}, 32)$: `1` → conflict-free; `2` → 2-way; `3` → conflict-free; `16` → 16-way; `32` → 32-way.
   </details>

2. **Prove `+1` padding**: Prove that `tile[r1][c]` and `tile[r2][c]` ($0 \le r_1 < r_2 < 32$) in `tile[32][33]` never share a bank.
   <details><summary>Suggested solution</summary>
   $(33r_1 + c) \equiv (r_1 + c) \pmod{32}$. Matching banks would require $r_2 - r_1 \equiv 0 \pmod{32}$, impossible since $0 < r_2 - r_1 < 32$.
   </details>

3. **Memory overhead of `+1` padding**: How many extra bytes does `tile[32][33]` consume over `tile[32][32]`?
   <details><summary>Suggested solution</summary>
   Only $32 \times 4 = 128\text{ bytes}$ (+3.1%), with negligible occupancy impact.
   </details>

4. **Dynamic Shared Memory**: Rewrite `tile` using `extern __shared__ float tile[];` and specify the dynamic byte count at kernel launch.
   <details><summary>Suggested solution</summary>
   Index as `tile[ty * (TILE + 1) + tx]` and launch with `TILE * (TILE + 1) * sizeof(float)` as the third `<<<...>>>` argument.
   </details>
