---
layout: post
title: "Bài thực hành MPI: Benchmark Collectives, Strong và Weak Scaling"
chapter: '14'
order: 3
lang: vi
categories: [chapter14]
lesson_type: required
excerpt: "Thực hành chạy mpirun, đo độ trễ Ping-Pong ước lượng α–β, thực hiện Halo Exchange không chặn và vẽ biểu đồ Strong Scaling vs Weak Scaling."
---

## Bài thực hành tổng hợp 3: MPI Collectives, Halo Overlap & Scaling

Bài lab này thực hành triển khai phương trình truyền nhiệt 2D phân tán (2D Heat Equation 5-point Stencil) trên $P = 1, 2, 4, 8, 16$ tiến trình MPI:

![Đo Strong Scaling và Weak Scaling trong MPI]({{ site.baseurl }}/public/images/diagrams/svg/14_03_mpi_scaling_benchmark.svg)

### Yêu cầu triển khai & đo đạc
1. **Phân hoạch lưới 2D** bằng `MPI_Cart_create` và `MPI_Cart_shift` để tự động xác định 4 hàng xóm (Trên, Dưới, Trái, Phải).
2. **Đóng gói cột viền không liên tiếp** bằng `MPI_Type_vector` (tránh tự copy thủ công).
3. **So sánh 2 phiên bản trao đổi Halo**: (a) `MPI_Sendrecv` đồng bộ vs (b) `MPI_Isend`/`MPI_Irecv` chồng lấn với tính toán phần lõi (`compute_interior`).
4. **Vẽ 2 biểu đồ chuẩn HPC**: Strong Scaling (lưới cố định $4096 \times 4096$) và Weak Scaling (mỗi Rank giữ cố định $1024 \times 1024$). Dùng `MPI_Barrier` trước `MPI_Wtime()` và lấy `MPI_Reduce(..., MPI_MAX)` trên thời gian các Rank!

## Bài tập báo cáo

1. **Tại sao phải dùng `MPI_MAX` thay vì `MPI_AVG` khi báo cáo thời gian chạy MPI?**
   <details><summary>Lời giải gợi ý</summary>
   Vì toàn bộ ứng dụng MPI chỉ thực sự hoàn thành khi **tiến trình chậm nhất (straggler)** hoàn tất (`max_rank T_rank`), không phải thời gian trung bình!
   </details>
