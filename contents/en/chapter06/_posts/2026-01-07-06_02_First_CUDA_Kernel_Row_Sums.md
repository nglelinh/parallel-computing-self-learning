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

## The 5-Step Explicit CUDA C++ Lifecycle

In discrete GPU systems, CPU (Host) and GPU (Device) maintain separate physical memories connected across PCIe (16–64 GB/s). Every explicit CUDA program follows five core steps:

1. **Allocate device memory** with `cudaMalloc(&d_ptr, bytes)`.
2. **Copy inputs Host-to-Device (H2D)** via `cudaMemcpy(..., cudaMemcpyHostToDevice)`.
3. **Launch the kernel asynchronously** with `my_kernel<<<grid, block>>>(...)`. Crucially, the launch **returns immediately on the CPU** while the GPU executes in the background.
4. **Synchronize & copy results Device-to-Host (D2H)** via `cudaMemcpy(..., cudaMemcpyDeviceToHost)` (or `cudaDeviceSynchronize()` when timing or reading Unified Memory).
5. **Release GPU memory** with `cudaFree(d_ptr)`.

![CUDA Thread Mapping for Matrix Row Sums]({{ site.baseurl }}/public/images/diagrams/svg/06_02_cuda_row_sum_mapping.svg)

## Mandatory Error Checking (`CUDA_CHECK`) and the Grid-Stride Loop

CUDA API calls return `cudaError_t` rather than throwing C++ exceptions. Unchecked errors fail silently and leave output buffers full of zeros. Always wrap API calls with a helper macro:

```cpp
#include <cstdio>
#include <cstdlib>
#include <cuda_runtime.h>

#define CUDA_CHECK(call) do {                                            \
    cudaError_t err = (call);                                            \
    if (err != cudaSuccess) {                                            \
        fprintf(stderr, "CUDA error %s:%d: %s\n",                        \
                __FILE__, __LINE__, cudaGetErrorString(err));            \
        exit(EXIT_FAILURE);                                              \
    }                                                                    \
} while (0)
```

### Complete Row-Sums Kernel Using a Grid-Stride Loop

A **Grid-Stride Loop** decouples problem size $M$ from grid size so the same kernel remains correct whether you launch 1 block or 10,000 blocks:

```cpp
__global__ void row_sums_kernel(const float* __restrict__ A,
                                float* __restrict__ out,
                                int M, int N) {
    int stride = gridDim.x * blockDim.x;
    for (int row = blockIdx.x * blockDim.x + threadIdx.x; row < M; row += stride) {
        float sum = 0.0f;
        const float* row_ptr = A + (size_t)row * N;
        for (int col = 0; col < N; ++col) {
            sum += row_ptr[col];
        }
        out[row] = sum;
    }
}

int main() {
    const int M = 4096, N = 1024;
    size_t bytes_A = (size_t)M * N * sizeof(float);
    size_t bytes_out = (size_t)M * sizeof(float);

    float* h_A = (float*)malloc(bytes_A);
    float* h_out = (float*)malloc(bytes_out);
    for (size_t i = 0; i < (size_t)M * N; ++i) h_A[i] = 1.0f;

    float *d_A = nullptr, *d_out = nullptr;
    CUDA_CHECK(cudaMalloc(&d_A, bytes_A));
    CUDA_CHECK(cudaMalloc(&d_out, bytes_out));
    CUDA_CHECK(cudaMemcpy(d_A, h_A, bytes_A, cudaMemcpyHostToDevice));

    int threads = 256;
    int blocks = (M + threads - 1) / threads;
    row_sums_kernel<<<blocks, threads>>>(d_A, d_out, M, N);
    CUDA_CHECK(cudaGetLastError());       // Catch launch configuration errors
    CUDA_CHECK(cudaDeviceSynchronize());  // Catch async kernel execution errors

    CUDA_CHECK(cudaMemcpy(h_out, d_out, bytes_out, cudaMemcpyDeviceToHost));
    printf("Row 0 sum = %.1f (expected %.1f)\n", h_out[0], (float)N);

    CUDA_CHECK(cudaFree(d_A));
    CUDA_CHECK(cudaFree(d_out));
    free(h_A); free(h_out);
    return 0;
}
```

## Unified Memory (`cudaMallocManaged`) and `cudaMemPrefetchAsync`

`cudaMallocManaged` allocates a single pointer accessible from both CPU and GPU, migrating pages automatically on demand. However, relying on GPU demand page faults can slow a kernel by **3–10×**. Always pair Unified Memory with **`cudaMemPrefetchAsync`** before launching the kernel:

```cpp
int device = 0;
CUDA_CHECK(cudaGetDevice(&device));

float *u_A, *u_out;
CUDA_CHECK(cudaMallocManaged(&u_A, bytes_A));
CUDA_CHECK(cudaMallocManaged(&u_out, bytes_out));

CUDA_CHECK(cudaMemPrefetchAsync(u_A, bytes_A, device));
CUDA_CHECK(cudaMemPrefetchAsync(u_out, bytes_out, device));

row_sums_kernel<<<blocks, threads>>>(u_A, u_out, M, N);
CUDA_CHECK(cudaDeviceSynchronize());

CUDA_CHECK(cudaMemPrefetchAsync(u_out, bytes_out, cudaCpuDeviceId));
CUDA_CHECK(cudaDeviceSynchronize());
```

## Accurate GPU Timing with CUDA Events

Never time an asynchronous kernel with CPU `std::chrono` without synchronizing first—you will measure only the ~5 µs launch overhead. Use `cudaEvent_t` to record timestamps directly on the GPU timeline:

```cpp
cudaEvent_t start, stop;
CUDA_CHECK(cudaEventCreate(&start));
CUDA_CHECK(cudaEventCreate(&stop));
CUDA_CHECK(cudaEventRecord(start));
row_sums_kernel<<<blocks, threads>>>(d_A, d_out, M, N);
CUDA_CHECK(cudaEventRecord(stop));
CUDA_CHECK(cudaEventSynchronize(stop));
float ms = 0.0f;
CUDA_CHECK(cudaEventElapsedTime(&ms, start, stop));
```

## Common Pitfalls

- **Strided access in naive row sums**: Thread `row` and `row + 1` read addresses separated by $N$ floats on each inner-loop step—an uncoalesced pattern we will fix in `06_03` and `07_01`.
- **Default legacy architecture flags**: Compile with `-O3 -arch=sm_80` (matching your GPU) so `nvcc` emits native SASS instructions.

## Exercises

1. **Vector Add + Effective Bandwidth**: Write a complete CUDA C++ vector addition ($N = 10^7$ floats) using a Grid-Stride Loop, `CUDA_CHECK`, and `cudaEventElapsedTime` to compute achieved bandwidth in GB/s.
   <details><summary>Suggested solution</summary>
   Each element reads 2 floats (`A[i]`, `B[i]`) and writes 1 float (`C[i]`), totaling $12N$ bytes ($120\text{ MB}$). Achieved bandwidth is $\frac{12N}{\text{ms} \times 10^6}\text{ GB/s}$.
   </details>

2. **Two-stage error checking**: Why do production CUDA codes call both `cudaGetLastError()` and `cudaDeviceSynchronize()`?
   <details><summary>Suggested solution</summary>
   `cudaGetLastError()` catches synchronous launch errors (invalid grid/block dimensions), while `cudaDeviceSynchronize()` surfaces asynchronous device-side faults (out-of-bounds memory accesses, illegal instructions).
   </details>

3. **Short-wide matrices ($M = 16, N = 10^6$)**: Why does assigning 1 thread per row fail catastrophically here?
   <details><summary>Suggested solution</summary>
   Only 16 threads run—less than a single warp on one SM—leaving >99% of the GPU idle. Assign one **block per row** and perform parallel reduction across columns (Chapter 07).
   </details>

4. **Explicit `cudaMemcpy` vs Unified Memory**: When is explicit `cudaMemcpyAsync` still preferable over `cudaMallocManaged` + prefetch?
   <details><summary>Suggested solution</summary>
   When building multi-stream overlapped H2D/compute/D2H pipelines with pinned host memory, or on platforms with limited hardware page-fault migration.
   </details>
