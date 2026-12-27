---
layout: post
title: "Biến đổi Fourier nhanh (FFT) song song"
chapter: '13'
order: 1
lang: vi
categories: [chapter13]
lesson_type: required
excerpt: "Giảm độ phức tạp từ O(N²) xuống O(N log N) bằng sơ đồ cánh bướm Cooley–Tukey và hiểu nút thắt All-to-All ở các tầng bước nhảy lớn trên cụm phân tán."
---

## Biến đổi Fourier Nhanh Song song (Parallel Cooley–Tukey FFT)

Biến đổi Fourier rời rạc (DFT) trực tiếp tốn $O(N^2)$ phép tính. Thuật toán **Cooley–Tukey FFT** giảm xuống $O(N \log_2 N)$ qua $\log_2 N$ tầng **cánh bướm (Butterfly Stages)** — trong mỗi tầng, toàn bộ $N/2$ cặp cánh bướm hoàn toàn độc lập với nhau!

![Sơ đồ cánh bướm FFT song song]({{ site.baseurl }}/public/images/diagrams/svg/13_01_parallel_fft_butterfly.svg)

## Bài toán giao tiếp trên Cụm phân tán (2D/3D Parallel FFT)

Ở các tầng đầu (bước nhảy nhỏ), cánh bướm nằm gọn trong bộ nhớ cục bộ của từng nút. Ở các tầng sau (bước nhảy lớn hơn $N/P$), cánh bướm cắt ngang sang nút khác! Để tối ưu, **2D/3D Parallel FFT** (như `FFTW-MPI`, `cuFFTMp`) chia mảng thành các tấm (slabs) hoặc thanh (pencils):
1. Chạy hàng loạt 1D FFT cục bộ theo trục X (0 giao tiếp mạng).
2. Thực hiện chuyển vị toàn cục (**`MPI_Alltoall`**).
3. Chạy hàng loạt 1D FFT cục bộ theo trục Y (và Z).

Nút cổ chai số 1 của FFT quy mô lớn không phải là tính toán mà là băng thông mạng của bước **`MPI_Alltoall`**!

## Bài tập

1. **Đếm số phép tính của FFT**: So sánh tổng số phép tính ước lượng của DFT ($N^2$) và FFT ($N \log_2 N$) với tín hiệu $N = 1{,}048{,}576$ ($2^{20}$) mẫu.
   <details><summary>Lời giải gợi ý</summary>
   DFT: $2^{40} \approx 1.1 \times 10^{12}$ phép tính; FFT: $20 \times 2^{20} \approx 2.1 \times 10^7$ phép tính — nhanh hơn **52,428 lần** trước cả khi song song hóa!
   </details>
