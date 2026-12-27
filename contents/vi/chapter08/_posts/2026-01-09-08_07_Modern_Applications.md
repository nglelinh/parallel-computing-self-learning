---
layout: post
title: "Ứng dụng hiện đại — Chương 08"
chapter: '08'
order: 7
lang: vi
categories: [chapter08]
lesson_type: optional
excerpt: "Các hệ thống thực tế ứng dụng kiến thức Chương 08."
---

- **FlashAttention & PyTorch 2 (`torch.compile`)**: hợp nhất Softmax + nhân ma trận QKV bằng Tiling + Triton/CUDA để giảm bộ nhớ từ $O(N^2)$ xuống $O(N)$.
- **RAPIDS cuDF & cuML**: xử lý bảng dữ liệu hàng tỷ dòng trên GPU xây dựng trực tiếp trên Thrust và CUB.
- **Suy luận lượng tử hóa (FP8/INT4)**: dùng Tensor Cores để chạy mô hình ngôn ngữ lớn với độ trễ mili-giây.
