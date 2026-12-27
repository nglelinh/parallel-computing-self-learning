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

## Bản đồ quyết định: Chọn đúng vũ khí song song cho bài toán thực tế

Sau 14 chương, kỹ năng quan trọng nhất của một kỹ sư hệ thống không phải là thuộc lòng cú pháp, mà là **nhìn vào đặc điểm dữ liệu và nút thắt phần cứng để chọn đúng mô hình**:

![Bản đồ quyết định chọn kiến trúc song song]({{ site.baseurl }}/public/images/diagrams/svg/14_04_parallel_decision_map.svg)

## 4 gợi ý Đồ án cuối khóa (Capstone Projects)

1. **Bộ giải mô phỏng chất lỏng / truyền nhiệt 2D lai MPI + OpenMP**: Chồng lấp halo exchange (`MPI_Isend`/`Irecv`) với vùng lõi OpenMP, báo cáo đủ Strong & Weak scaling.
2. **Tối ưu Kernel Attention / Softmax tùy chỉnh bằng CUDA & Triton**: So sánh phiên bản ngây thơ với phiên bản hợp nhất (fused) trên Shared Memory, phân tích trên mô hình Roofline.
3. **Hệ thống tìm kiếm láng giềng gần nhất (Exact k-NN / K-Means) trên GPU**: Kết hợp Tiled GEMM + Thrust/CUB Radix Sort xử lý 1 triệu vector 128 chiều.
4. **Cài đặt và Benchmark Ring-AllReduce bằng MPI**: So sánh thông lượng của Ring-AllReduce tự cài đặt với `MPI_Allreduce` chuẩn trên các gói tin từ 1 KB đến 64 MB.

## Bộ câu hỏi ôn tập chuẩn thi cuối kỳ (Tập trung bản chất)

1. **Amdahl & Roofline**: Một chương trình có 5% phần tuần tự. Speedup tối đa là bao nhiêu? Một kernel có cường độ tính toán $I = 1\text{ FLOP/B}$ chạy trên GPU đỉnh $20\text{ TFLOPS}$ và băng thông $1\text{ TB/s}$ sẽ bị giới hạn bởi gì và đạt tối đa bao nhiêu TFLOPS?
2. **Shared Memory & Coalescing**: Giải thích cơ chế gây ra *False Sharing* trên CPU (cache line 64B) và *Bank Conflict* trên GPU (32 banks 4B). Cách khắc phục điểm chung của cả hai là gì?
3. **Thuật toán song song**: Tại sao *Blelloch Scan* tốn $O(N)$ công còn *Hillis–Steele* tốn $O(N \log N)$? Nêu cách dùng Exclusive Scan để song song hóa phép lọc mảng không cần atomic.
4. **Phân tán & AI**: Chứng minh tổng lưu lượng mỗi GPU gửi trong *Ring-AllReduce* là $2\frac{P-1}{P}M$ và giải thích tại sao tính chất này quyết định khả năng mở rộng huấn luyện LLM.
