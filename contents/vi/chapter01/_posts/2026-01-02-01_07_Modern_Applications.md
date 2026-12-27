---
layout: post
title: "Ứng dụng hiện đại"
chapter: '01'
order: 7
lang: vi
categories:
- chapter01
lesson_type: optional
excerpt: "Cách SIMD, đa nhân, phân cấp bộ nhớ và cụm phân tán hội tụ trong chip AI, trình duyệt và hạ tầng cloud."
---

Mọi thiết bị điện tử quanh bạn hôm nay — từ điện thoại trên tay đến cụm máy chủ huấn luyện AI — đều là **kiến trúc song song lai (hybrid parallel architecture)** kết hợp đồng thời toàn bộ các ý tưởng của Chương 01.

## 1. Chip SoC hiện đại: Apple M-series & AMD EPYC
Một con chip như Apple M3/M4 hay AMD EPYC không phải là "SIMD" hay "MIMD" đơn thuần, mà là **MIMD đa nhân lồng SIMD bên trong từng nhân**, đi kèm bộ nhớ thống nhất (Unified Memory) băng thông hàng trăm GB/s:
- **Mức luồng (MIMD):** 12 đến 192 nhân CPU chạy độc lập các tiến trình hệ điều hành và OpenMP.
- **Mức lệnh (SIMD):** Mỗi nhân tích hợp thanh ghi vector 128–512 bit (ARM NEON / AVX-512) tăng tốc giải mã video, xử lý âm thanh và đại số tuyến tính.
- **Mức bộ tăng tốc:** Tích hợp GPU và NPU chuyên biệt cho phép nhân ma trận dày đặc.

## 2. Huấn luyện Mô hình Ngôn ngữ Lớn (LLM) trên siêu cụm GPU
Một cụm huấn luyện LLM hiện đại (như hàng nghìn GPU NVIDIA Hopper/Blackwell) vận hành đồng thời cả **3 cấp độ song song**:
1. **Trong 1 nhân Tensor Core:** Nhân ma trận nhỏ $4\times 4$ theo kiểu SIMD/SIMT trong 1 chu kỳ.
2. **Trong 1 máy chủ (8 GPU):** 8 GPU chia sẻ dữ liệu siêu tốc qua cầu nối **NVLink** (tương tự mô hình Shared Memory tốc độ ~900 GB/s).
3. **Giữa hàng nghìn máy chủ:** Trao đổi gradient qua mạng **InfiniBand** bằng thuật toán tập thể **Ring-AllReduce / NCCL** (mô hình Distributed Message Passing kiểu MPI).

## 3. Cơ sở dữ liệu phân tích & Trình duyệt web
- **Cơ sở dữ liệu cột (DuckDB, ClickHouse, Apache Parquet):** Lưu bảng theo từng cột thay vì từng hàng — chính là ứng dụng trực tiếp của **SoA (Structure of Arrays)** để tối ưu L1/L2 Cache và chạy lọc/tổng hợp bằng lệnh **SIMD** nhanh gấp 10–50 lần SQL truyền thống.
- **Trình duyệt web (Chrome, Firefox):** Dùng mô hình **đa tiến trình** (mỗi tab một Process cách ly bộ nhớ để tránh sập toàn trình duyệt) kết hợp **đa luồng + GPU** để dựng đồ họa 60–120 khung hình/giây mượt mà.
