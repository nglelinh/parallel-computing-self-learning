---
layout: post
title: "GPU Memory Hierarchy, Coalescing, and Host–Device Transfers"
chapter: '06'
order: 3
lang: en
categories: [chapter06]
lesson_type: required
excerpt: "Why most CUDA kernels are memory-bound, how warp memory coalescing recovers 32x bandwidth, and how to hide PCIe transfer overhead."
---

## Memory Coalescing: Why Access Order Drives a 10× Speed Gap

GPU Global Memory (HBM) offers massive bandwidth (1–3 TB/s), but hardware **never fetches isolated 4-byte words**. Every transaction between SMs and L2/HBM moves in **32-byte sectors** (four sectors per 128-byte cache line).

When all 32 threads in a warp load a 4-byte `float` simultaneously:

- **Coalesced (stride = 1)**: 32 consecutive floats ($128\text{ B}$) merge into just **4 sectors** — **100% bandwidth efficiency**.
- **Strided (e.g., stride = 32)**: 32 threads hit 32 separate sectors ($1{,}024\text{ B}$ fetched for $128\text{ B}$ of useful data) — **12.5% efficiency** and a **6–10× slowdown**.

| Warp Access Pattern (32 × `float` = 128B) | 32B Sectors Fetched | Bytes Transferred | Bandwidth Efficiency |
|---|---|---|---|
| Contiguous `A[tid]` (aligned, stride 1) | **4 sectors** | 128 B | **100%** |
| Misaligned `A[tid + 1]` | 5 sectors | 160 B | 80% |
| Stride-2 `A[tid * 2]` | 8 sectors | 256 B | 50% |
| Column-wise `A[tid * 32]` | **32 sectors** | 1,024 B | **12.5%** |

![GPU Memory Coalescing]({{ site.baseurl }}/public/images/diagrams/svg/06_03_gpu_memory_coalescing.svg)

## AoS vs. SoA on GPUs

Because 32 threads execute in lockstep, Array-of-Structs (AoS) forces every warp load to stride over unused fields, whereas Struct-of-Arrays (SoA) guarantees unit-stride coalescing:

```cpp
// POOR (AoS): stride = 4 floats -> ~25% bandwidth efficiency
struct ParticleAoS { float x, y, z, m; };
__global__ void update_aos(ParticleAoS* p, int n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < n) p[i].x += p[i].m * 0.01f;
}

// OPTIMAL (SoA): unit stride -> 100% coalesced
struct ParticlesSoA { float *x, *y, *z, *m; };
__global__ void update_soa(ParticlesSoA p, int n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < n) p.x[i] += p.m[i] * 0.01f;
}
```

## Pinned Memory and CUDA Streams: Overlapping PCIe with Compute

PCIe is **30–100× slower** than on-package HBM. Splitting work into $K$ chunks across multiple **CUDA Streams** backed by **Pinned Host Memory (`cudaMallocHost`)** overlaps H2D transfer, kernel execution, and D2H transfer simultaneously:

```cpp
const int N_STREAMS = 4;
const int chunk = N / N_STREAMS;
size_t chunk_bytes = chunk * sizeof(float);

float *h_in, *h_out;
CUDA_CHECK(cudaMallocHost(&h_in, N * sizeof(float)));   // Required for true async DMA!
CUDA_CHECK(cudaMallocHost(&h_out, N * sizeof(float)));

cudaStream_t streams[N_STREAMS];
for (int s = 0; s < N_STREAMS; ++s) CUDA_CHECK(cudaStreamCreate(&streams[s]));

for (int s = 0; s < N_STREAMS; ++s) {
    int offset = s * chunk;
    CUDA_CHECK(cudaMemcpyAsync(d_in + offset, h_in + offset, chunk_bytes,
                               cudaMemcpyHostToDevice, streams[s]));
    compute_kernel<<<(chunk + 255) / 256, 256, 0, streams[s]>>>(
        d_in + offset, d_out + offset, chunk);
    CUDA_CHECK(cudaMemcpyAsync(h_out + offset, d_out + offset, chunk_bytes,
                               cudaMemcpyDeviceToHost, streams[s]));
}
CUDA_CHECK(cudaDeviceSynchronize());
for (int s = 0; s < N_STREAMS; ++s) CUDA_CHECK(cudaStreamDestroy(streams[s]));
```

## Common Pitfalls

- **Calling `cudaMemcpyAsync` on pageable `malloc` buffers**: Silently falls back to synchronous blocking copies, serializing all streams.
- **Mixing legacy Stream 0 with custom streams**: Stream 0 acts as an implicit global barrier across streams.
- **Over-allocating Pinned Memory**: Excessive page-locked memory starves the host OS.

## Exercises

1. **Sector count for `double`**: A 32-thread warp reads contiguous 8-byte `double` values `d[tid]`. How many bytes and 32B sectors are fetched?
   <details><summary>Suggested solution</summary>
   $32 \times 8 = 256\text{ B}$, requiring $256 / 32 = 8$ aligned sectors (100% efficiency).
   </details>

2. **Stream overlap speedup**: If full H2D, Kernel, and D2H each take $10\text{ ms}$, compare sequential execution vs. a 4-stream pipeline.
   <details><summary>Suggested solution</summary>
   Sequential takes $30\text{ ms}$. With 4 equal chunks ($2.5\text{ ms}$ per stage), the 3-stage pipeline completes in $(4 + 2) \times 2.5 = 15\text{ ms}$ (**2.0× speedup**).
   </details>

3. **Fixing swapped 2D indices**: Why does mapping `row` to `threadIdx.x` hurt Row-Major matrix kernels, and how do you fix it?
   <details><summary>Suggested solution</summary>
   Consecutive threads in a warp vary in `threadIdx.x`. Mapping `row` to `threadIdx.x` causes column-strided (uncoalesced) loads. Always map `col` to `threadIdx.x` and `row` to `threadIdx.y`.
   </details>

4. **Nsight Systems debugging**: If 4 streams appear serialized on the timeline, name the top two causes.
   <details><summary>Suggested solution</summary>
   (1) Pageable host memory instead of `cudaMallocHost`; (2) Accidental synchronization inside the submission loop or work submitted to legacy Stream 0.
   </details>
