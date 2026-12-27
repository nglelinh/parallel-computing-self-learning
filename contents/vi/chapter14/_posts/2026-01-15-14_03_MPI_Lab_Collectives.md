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

## Bài toán: Phân biệt khi nào cụm MPI chậm do kích thước bài toán quá nhỏ hay do thuật toán giao tiếp kém

Khi tăng số tiến trình $P$, thời gian chạy có thể đột ngột tăng ngược trở lại nếu chi phí truyền thông lấn át tính toán. Bài thực hành này giúp bạn đo chính xác đặc tính mạng của cụm và đánh giá khả năng mở rộng chuẩn mực.

![Đo Strong Scaling và Weak Scaling trong MPI]({{ site.baseurl }}/public/images/diagrams/svg/14_03_mpi_scaling_benchmark.svg)

## Nhiệm vụ thực hành

1. **Đo đường đặc tính mạng Ping-Pong**: Rank 0 và Rank 1 truyền qua lại gói tin kích thước từ $8\text{ B}$ đến $16\text{ MB}$ (100 vòng). Từ thời gian đo bằng `MPI_Wtime()`, khớp đường thẳng $T(n) = \alpha + n\beta$ để tìm độ trễ $\alpha$ và băng thông $1/\beta$.
2. **So sánh Collectives**: Tự viết Broadcast bằng vòng lặp `MPI_Send` rồi đo so sánh với `MPI_Bcast` khi $P = 2, 4, 8, 16$.
3. **Thí nghiệm Strong vs Weak Scaling** (bài toán Stencil 2D truyền nhiệt với `MPI_Isend`/`MPI_Irecv`):
   - **Strong Scaling**: Giữ cố định lưới $4096 \times 4096$, tăng $P$ và đo Speedup.
   - **Weak Scaling**: Giữ cố định $1024 \times 1024$ ô **trên mỗi rank**, tăng $P$ và kiểm tra xem thời gian chạy có giữ phẳng (constant) hay không.

## Tự kiểm tra

- Trong thí nghiệm Strong Scaling, tại sao hiệu suất $E(P)$ luôn giảm dần khi $P$ tăng lớn?
- Ở thí nghiệm Weak Scaling, yếu tố nào khiến đường thời gian hơi dốc lên nhẹ theo $\log P$?
