---
layout: post
title: introduction
order: 1
chapter: home
---

# Tính toán song song tự học

Tính toán song song chia một bài toán cho nhiều đơn vị xử lý cùng chạy: các nhân CPU, các luồng trên GPU, hoặc nhiều máy trong một cụm. Tốc độ tăng thêm không chỉ phụ thuộc vào số đơn vị xử lý. Nó còn phụ thuộc vào cách dữ liệu nằm trong bộ nhớ, chi phí đồng bộ và truyền thông, và phần việc không chia được.

Khóa học đi từ kiến trúc và mô hình hiệu năng đến lập trình bộ nhớ chia sẻ, GPU và bộ nhớ phân tán, rồi đến các thuật toán song song kinh điển và ứng dụng. Mã nguồn dùng C/C++ với Pthreads, OpenMP, CUDA, Thrust và MPI.

## Khám phá tương tác

Trải nghiệm **[Khám phá hệ thống song song]({{ '/explore/' | relative_url }})** — bản đồ kiến trúc song song 4 cấp độ (từ Cụm máy tính & MPI, Nút tính toán NUMA/NVLink, CPU đa nhân & MESI/SIMD, đến GPU SM, HBM Coalescing và Tensor Cores) có mô phỏng từng bước và liên kết trực tiếp đến từng chương học.

## Kiến thức cần có

- C/C++: con trỏ, mảng, hàm.
- Cấu trúc dữ liệu cơ bản.
- Đại số tuyến tính cơ bản: ma trận, phép nhân ma trận, hệ phương trình tuyến tính.
- Hệ điều hành cơ bản: tiến trình, luồng, bộ nhớ.

## Cấu trúc

Khóa học có 15 chương, từ Chương 00 đến Chương 14, chia thành năm phần. Mỗi chương gồm các bài chính và ba bài cuối chương: **Thư viện Minh hoạ**, **Lịch sử** và **Ứng dụng hiện đại**.
