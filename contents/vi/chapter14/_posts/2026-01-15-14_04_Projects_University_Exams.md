---
layout: post
title: "Đồ án môn học và Bộ đề ôn tập chuẩn đại học"
chapter: '14'
order: 4
lang: vi
categories: [chapter14]
lesson_type: required
excerpt: "Bản đồ quyết định chọn kiến trúc song song phù hợp, 4 gợi ý đồ án cuối khóa thực tế và bộ câu hỏi tổng hợp theo tư duy đặt vấn đề – giải pháp."
---

## Bản đồ Quyết định Kiến trúc & Bộ đề Ôn thi Đại học

Sau 14 chương từ thanh ghi CPU, bộ nhớ đệm MESI, OpenMP, CUDA Tensor Cores đến MPI và Ring-AllReduce, kỹ năng quan trọng nhất của kỹ sư hệ thống song song là **chọn đúng công cụ cho đúng bài toán và chẩn đoán đúng nút cổ chai**.

![Bản đồ quyết định chọn kiến trúc song song]({{ site.baseurl }}/public/images/diagrams/svg/14_04_parallel_decision_map.svg)

## Đề thi tổng hợp mẫu (Chuẩn cuối kỳ Đại học — 90 phút)

1. **Câu 1 (Amdahl & Roofline — 25 điểm)**: Một chương trình có 4% phần tuần tự chạy trên máy 32 nhân (đỉnh 2 TFLOP/s, RAM 250 GB/s). (a) Tính trần Speedup theo Amdahl trên 32 nhân và khi $N \to \infty$. (b) Một kernel mới đọc 3 mảng `float`, ghi 1 mảng `float` và thực hiện 4 FLOP/phần tử. Kernel này bị Memory-Bound hay Compute-Bound? Tính GFLOP/s tối đa.
   <details><summary>Đáp án gợi ý</summary>
   (a) $S(32) = \frac{1}{0.04 + 0.96/32} = \frac{1}{0.07} \approx 14.29\times$; trần $1/0.04 = 25\times$. (b) Bytes = $4 \times 4 = 16\text{ B}$, $I = 4/16 = 0.25\text{ FLOP/B} < I^* = 2000/250 = 8.0 \Rightarrow$ **Memory-Bound**, tối đa $0.25 \times 250 = \mathbf{62.5\text{ GFLOP/s}}$.
   </details>

2. **Câu 2 (Bộ nhớ chia sẻ & OpenMP — 25 điểm)**: Chỉ ra **hai lỗi hiệu năng/đúng đắn** trong đoạn mã sau và viết lại tối ưu:
   `double hist[4] = {0}; #pragma omp parallel for for (int i=0; i<N; ++i) hist[bin(a[i])] += a[i];`
   <details><summary>Đáp án gợi ý</summary>
   Lỗi 1: **Data Race** khi nhiều luồng cùng ghi `hist[b]`. Lỗi 2: **False Sharing** vì cả 4 `double` (32B) nằm trong cùng 1 Cache Line 64B. Khắc phục: dùng `#pragma omp parallel for reduction(+:hist[:4])` (OpenMP 4.5+) hoặc mảng cục bộ mỗi luồng rồi gộp.
   </details>

3. **Câu 3 (CUDA Tiling & Bank Conflicts — 25 điểm)**: Giải thích tại sao `__shared__ float tile[32][33]` loại bỏ được 32-way bank conflict khi chuyển vị ma trận, và tính độ tăng Cường độ số học của Tiled GEMM (`TILE = 32`) so với Naive GEMM.
   <details><summary>Đáp án gợi ý</summary>
   Padding `+1` làm địa chỉ theo cột dịch sang bank $(33r + c) \bmod 32 = (r + c) \bmod 32$, quét đủ 32 bank khác nhau (0 xung đột). Tiled GEMM giảm lưu lượng HBM đúng $32\times$, nâng AI từ $0.25$ lên $8.0\text{ FLOP/B}$.
   </details>

4. **Câu 4 (MPI & Distributed AI — 25 điểm)**: Chứng minh tổng lưu lượng gửi mỗi GPU của Ring-AllReduce là $2\frac{P-1}{P}N$ (độc lập với $P$) và phân biệt vai trò của Data Parallelism (FSDP), Tensor Parallelism (NVLink) và Pipeline Parallelism (InfiniBand) khi huấn luyện LLM 70B.
   <details><summary>Đáp án gợi ý</summary>
   Pha Reduce-Scatter gửi $P-1$ mảnh kích thước $N/P$; pha AllGather gửi tiếp $P-1$ mảnh kích thước $N/P$ → tổng $2\frac{P-1}{P}N < 2N$. TP cần băng thông cực cao (trong 1 node NVLink), PP cắt theo tầng ít giao tiếp (giữa các node InfiniBand), FSDP/DP mở rộng batch và phân mảnh trạng thái optimizer.
   </details>
