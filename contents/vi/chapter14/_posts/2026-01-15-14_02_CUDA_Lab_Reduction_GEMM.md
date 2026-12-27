---
layout: post
title: "Bài thực hành CUDA: Nấc thang tối ưu Reduction và Tiled GEMM"
chapter: '14'
order: 2
lang: vi
categories: [chapter14]
lesson_type: required
excerpt: "Leo qua 4 nấc thang tối ưu trên GPU: từ kernel Global ngây thơ đến Coalesced, Shared-Memory Tiling (+1 padding) và Warp Shuffle, đo GB/s và TFLOPS thực tế."
---

## Bài toán: Làm sao biết kernel CUDA của bạn đã "đủ nhanh" hay vẫn còn chậm hơn phần cứng 10 lần?

Viết một kernel CUDA chạy ra đúng đáp số chỉ là 10% chặng đường. Trong bài thực hành này, bạn sẽ tối ưu từng bước hai bài toán cốt lõi nhất của GPU — **Reduction** (đại diện Memory-Bound) và **GEMM** (đại diện Compute-Bound) — và đối chiếu trực tiếp với trần phần cứng (Roofline).

![Nấc thang tối ưu bài thực hành CUDA]({{ site.baseurl }}/public/images/diagrams/svg/14_02_cuda_optimization_ladder.svg)

## Nhiệm vụ thực hành

1. **Đo thời gian chuẩn trên GPU**: Dùng **`cudaEventCreate` / `cudaEventRecord` / `cudaEventElapsedTime`** (không dùng `clock()` của CPU vì kernel chạy bất đồng bộ!).
2. **Phần A — Reduction ($N = 16\text{M}$ `float`)**:
   - Phiên bản 1: Interleaved addressing (đo băng thông hiệu dụng GB/s).
   - Phiên bản 2: Sequential addressing + `__shfl_down_sync`. So sánh với băng thông lý thuyết của GPU và `thrust::reduce`.
3. **Phần B — GEMM ($N = 2048$)**:
   - Phiên bản 1: Naive Global Memory GEMM (tính GFLOPS đạt được $= 2N^3 / (t \cdot 10^9)$).
   - Phiên bản 2: Tiled Shared-Memory GEMM ($B = 16$ và $B = 32$). So sánh tỷ lệ phần trăm so với `cublasSgemm`.

## Tự kiểm tra

- Tại sao khi đo tốc độ kernel CUDA ta phải bỏ qua lần chạy đầu tiên (cold start / JIT warmup)?
- Nếu bài Reduction của bạn đạt $800\text{ GB/s}$ trên GPU có đỉnh băng thông $900\text{ GB/s}$, bạn còn có thể tăng tốc thêm 2 lần nữa không?
