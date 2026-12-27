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

## Xử lý Ảnh Song song: Từ Tích chập 2D đến Tách Bộ lọc 1D (Separable Filters)

Xử lý ảnh độ phân giải 4K/8K ($3840 \times 2160$ trở lên) ở 60 FPS có tính song song dữ liệu tự nhiên tuyệt vời (mỗi pixel đầu ra độc lập). Tuy nhiên, hai tối ưu thuật toán + phần cứng sau tạo ra khác biệt khổng lồ:

1. **Tách bộ lọc 2D khả tách (Separable Filter — ví dụ Gaussian Blur, Sobel)**: Thay vì quét cửa sổ 2D kích thước $K \times K$ ($K^2$ phép nhân/pixel), tách thành 1 lần quét ngang $1 \times K$ rồi 1 lần quét dọc $K \times 1$ (chỉ $2K$ phép nhân/pixel!). Với $K = 15$, giảm từ **225 xuống 30 phép nhân (nhanh hơn 7.5×)**!
2. **Halo Tiling trên Shared Memory + Constant Memory**: Nạp cả vùng ảnh $(T + 2R) \times (T + 2R)$ vào SRAM để loại bỏ đọc lặp từ HBM.

![Xử lý ảnh song song và tách bộ lọc 1D]({{ site.baseurl }}/public/images/diagrams/svg/13_02_parallel_image_pipeline.svg)

## Bài tập

1. **Tiết kiệm phép toán nhờ tách bộ lọc**: Tính tỷ lệ giảm số phép nhân-cộng khi áp dụng Gaussian Blur $21 \times 21$ dạng tách 1D+1D so với tích chập 2D trực tiếp.
   <details><summary>Lời giải gợi ý</summary>
   $21^2 = 441$ so với $2 \times 21 = 42$ → giảm **10.5 lần** số phép tính!
   </details>
