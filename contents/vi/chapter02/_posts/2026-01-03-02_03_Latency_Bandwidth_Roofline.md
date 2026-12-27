---
layout: post
title: "Độ trễ, băng thông, mô hình Roofline"
chapter: '02'
order: 3
lang: vi
categories:
- chapter02
lesson_type: required
excerpt: "Biết ngay một kernel đang bị nghẽn tính toán hay nghẽn băng thông RAM chỉ bằng một phép chia."
---

## Mô hình Roofline: Bản đồ định vị nút cổ chai hiệu năng

Đừng bao giờ tối ưu hóa mù quáng! Trước khi viết lại mã song song, bạn phải biết thuật toán của mình đang bị chặn bởi **tốc độ tính toán của CPU/GPU (Compute-Bound)** hay bởi **băng thông bộ nhớ RAM/HBM (Memory-Bound)**. **Mô hình Roofline** (Williams, Waterman & Patterson, 2009) trả lời câu hỏi này bằng một công thức duy nhất cực kỳ trực quan.

### Cường độ số học (Arithmetic Intensity — $I$)

$$I = \frac{\text{Tổng số phép tính dấu phẩy động (FLOPs)}}{\text{Tổng lượng dữ liệu truyền từ RAM/HBM (Bytes)}} \quad \left[\frac{\text{FLOP}}{\text{Byte}}\right]$$

Hiệu năng thực tế tối đa có thể đạt được trên một phần cứng có đỉnh tính toán $P_{\text{peak}}$ (FLOP/s) và băng thông bộ nhớ đỉnh $B_{\text{peak}}$ (Byte/s) bị chặn bởi đường mái nhà (Roofline):

$$P_{\text{attainable}} \le \min\big(P_{\text{peak}},\; I \times B_{\text{peak}}\big)$$

Điểm giao giữa hai đoạn thẳng gọi là **điểm gãy (Ridge Point)**:
$$I^* = \frac{P_{\text{peak}}}{B_{\text{peak}}}$$

- Nếu **$I < I^*$ (Vùng Memory-Bound)**: Tăng tốc độ tính toán hay thêm ALU gần như **vô ích**! Bạn chỉ có thể tăng tốc bằng cách **tăng $I$** (Cache Blocking / Tiling, Kernel Fusion, giảm độ chính xác xuống FP16/BF16) hoặc tối ưu Coalescing.
- Nếu **$I \ge I^*$ (Vùng Compute-Bound)**: Băng thông bộ nhớ đã dư; lúc này mới tập trung vào SIMD/AVX2, FMA, Tensor Cores và tránh phân kỳ nhánh.

![Mô hình Roofline: Vùng Memory-Bound (nghiêng) và vùng Compute-Bound (nằm ngang)]({{ site.baseurl }}/public/images/diagrams/svg/02_03_roofline_model.svg)

{% include interactive-frame.html path="interactives/chapter02/roofline_model.html" title="Mô phỏng tương tác: Mô hình Roofline" height="440px" %}

## Bảng so sánh Cường độ số học của các toán tử kinh điển

| Toán tử (kiểu `float` 4B) | FLOPs | Bytes từ RAM/HBM | Cường độ $I$ (FLOP/B) | Phân loại trên phần cứng hiện đại |
|---|---|---|---|---|
| **SAXPY** ($y \leftarrow ax + y$) | $2N$ | $12N$ (đọc $x,y$; ghi $y$) | **$0.167$** | Cực kỳ Memory-Bound |
| **Dot Product / Reduction** | $2N$ | $8N$ (đọc $x,y$) | **$0.25$** | Memory-Bound |
| **SpMV (Ma trận thưa CSR)** | $2\,\text{nnz}$ | $\approx 12\,\text{nnz}$ | **$\approx 0.17$** | Memory-Bound |
| **Tiled GEMM ($N \times N$, tile $T$)** | $2N^3$ | $\approx 8N^3 / T$ | **$T / 4$** (lớn khi $T \ge 32$) | **Compute-Bound** |

## Độ trễ (Latency) vs Băng thông (Bandwidth) — Định luật Little

**Độ trễ** là thời gian chờ cho 1 gói dữ liệu đầu tiên quay về (ví dụ 60 ns với DDR5, 400 chu kỳ với GPU HBM). **Băng thông** là tổng lưu lượng truyền được trong 1 giây. Theo **Định luật Little**, để bão hòa băng thông $B$ khi độ trễ là $L$, hệ thống cần duy trì lượng dữ liệu đang bay trên đường ống (in-flight concurrency) tối thiểu:

$$\text{Concurrency} = B \times L$$

Ví dụ: với GPU có $B = 2\text{ TB/s}$ và $L = 300\text{ ns}$, cần tới $2 \times 10^{12} \times 300 \times 10^{-9} = \mathbf{600\text{ KB}}$ dữ liệu đang đồng thời được yêu cầu trên toàn GPU — đó chính là lý do GPU cần hàng chục nghìn luồng cùng chạy để đạt băng thông đỉnh!

## Bài tập

1. **Tính điểm gãy Roofline**: Một máy chủ CPU có $P_{\text{peak}} = 1.6\text{ TFLOP/s}$ và băng thông RAM $B_{\text{peak}} = 200\text{ GB/s}$. Tính điểm gãy $I^*$ và hiệu năng tối đa có thể đạt được cho phép toán SAXPY ($I = 0.167$ FLOP/B).
   <details><summary>Lời giải gợi ý</summary>
   $I^* = 1600 / 200 = \mathbf{8.0\text{ FLOP/B}}$. Với SAXPY ($0.167 < 8.0$), hiệu năng bị chặn bởi RAM ở mức $0.167 \times 200 \approx \mathbf{33.3\text{ GFLOP/s}}$ (chỉ ~2.1% đỉnh CPU!).
   </details>

2. **Tác động của lượng tử hóa FP32 → FP16**: Trong suy luận LLM (Decode phase, batch=1), nhân ma trận-vector `GEMV` bị Memory-Bound. Khi nén trọng số từ FP32 (4B) xuống FP16 (2B), $I$ và tốc độ sinh token thay đổi ra sao?
   <details><summary>Lời giải gợi ý</summary>
   Lượng byte cần đọc từ HBM giảm một nửa → Cường độ $I$ tăng gấp **2×** → tốc độ sinh token tăng gần **2×** (đó là lý do lượng tử hóa INT8/INT4/FP8 tăng tốc suy luận LLM mạnh đến vậy!).
   </details>
