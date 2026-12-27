---
layout: post
title: "Xử lý ảnh song song: Lọc 2D, phát hiện biên và tách bộ lọc"
chapter: '13'
order: 2
lang: vi
categories: [chapter13]
lesson_type: required
excerpt: "Khai thác song song dữ liệu mức pixel cho ảnh 4K/8K, dùng Halo Tiling 2D và mẹo tách bộ lọc (Separable Filter) giảm chi phí từ K² xuống 2K."
---

## Bài toán: Lọc ảnh độ phân giải cao (4K/8K) ở tốc độ 60 khung hình/giây

Một khung hình 4K có $3840 \times 2160 \approx 8.3\text{ triệu pixel}$. Áp dụng bộ lọc làm mờ Gaussian $15 \times 15$ đòi hỏi $8.3 \times 10^6 \times 225 \approx 1.87\text{ tỷ}$ phép nhân-cộng cho **mỗi khung hình** — vượt xa năng lực 1 nhân CPU để chạy thời gian thực 60 FPS (mỗi khung chỉ có $16.6\text{ ms}$!).

## Ý tưởng cốt lõi: Song song hóa từng pixel + Tách bộ lọc khả tách (Separable Filter)

1. **Song song dữ liệu 2D**: Mỗi luồng GPU tính độc lập 1 pixel đầu ra; dùng **Shared Memory Halo Tiling 2D** để mỗi pixel chỉ đọc từ DRAM ~1 lần.
2. **Mẹo toán học cực mạnh (Separable Convolution)**: Nhiều bộ lọc 2D phổ biến (Gaussian, Box Blur, Sobel) có ma trận trọng số hạng 1 ($G = u \cdot v^T$). Thay vì tích chập 2D tốn $K^2$ phép toán/pixel, ta chạy **1 lượt lọc ngang 1D ($K$ phép) + 1 lượt lọc dọc 1D ($K$ phép)**. Với $K = 15$, chi phí giảm từ $225$ xuống chỉ còn **$30$ phép (nhanh hơn 7.5 lần)** trước cả khi tối ưu phần cứng!

![Xử lý ảnh song song và tách bộ lọc 1D]({{ site.baseurl }}/public/images/diagrams/svg/13_02_parallel_image_pipeline.svg)

## Tự kiểm tra

1. Một bộ lọc Gaussian 2D kích thước $21 \times 21$ khi tách thành hai lượt lọc 1D sẽ giảm số phép nhân-cộng đi bao nhiêu lần?
2. Khi chạy lượt lọc dọc 1D trên ảnh lưu theo hàng (row-major), vì sao ta nên đọc theo khối 2D (tile) vào Shared Memory thay vì để mỗi luồng quét dọc trực tiếp trên DRAM?
