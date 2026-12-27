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

## Bài thực hành tổng hợp 2: Nấc thang tối ưu CUDA Reduction & Tiled GEMM

Bài lab này tái hiện toàn bộ quy trình tối ưu của kỹ sư GPU thực thụ bằng `nvcc`, `cudaEvent_t`, và `ncu` (Nsight Compute):

![Nấc thang tối ưu bài thực hành CUDA]({{ site.baseurl }}/public/images/diagrams/svg/14_02_cuda_optimization_ladder.svg)

### Phần A: Leo 4 bậc thang CUDA Reduction ($N = 64 \times 10^6$ `float`)
- **Bậc 1**: Interleaved addressing (`tid % (2*s) == 0`) → đo GB/s thực tế.
- **Bậc 2**: Sequential addressing → ghi nhận loại bỏ Bank Conflicts & Warp Divergence.
- **Bậc 3**: Grid-Stride + Warp Shuffle hai tầng (`__shfl_down_sync`).
- **Bậc 4**: Vectorized `float4` loads (`LDG.E.128`) → đối chiếu tỷ lệ % so với băng thông đỉnh HBM (mục tiêu >85% peak!).

### Phần B: Nhân ma trận $2048 \times 2048$ (Naive → Tiled → `cuBLAS`)
- So sánh GFLOP/s đạt được giữa: (1) `matmul_naive`, (2) `matmul_tiled` (`TILE = 32`), và (3) `cublasSgemm`.
- Kiểm chứng sai số cực đại `max |C_gpu - C_ref| < 1e-3` trước khi ghi nhận kết quả!

## Bài tập báo cáo

1. **Đọc chỉ số Nsight Compute**: Sau khi chạy `ncu` trên `matmul_naive` và `matmul_tiled`, chỉ số `DRAM Throughput (%)` và `SM Throughput (%)` thay đổi theo chiều hướng nào?
   <details><summary>Lời giải gợi ý</summary>
   Ở `matmul_naive`, `DRAM Throughput` rất cao còn `SM Throughput` thấp (Memory-Bound). Sang `matmul_tiled`, lưu lượng DRAM giảm 32× và `SM Throughput` tăng vọt lên gấp ~10×!
   </details>
