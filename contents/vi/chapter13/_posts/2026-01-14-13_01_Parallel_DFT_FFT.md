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

## Bài toán: DFT trực tiếp tốn $O(N^2)$ phép toán — bất khả thi với tín hiệu âm thanh, radar và ảnh lớn

Biến đổi Fourier rời rạc (DFT) trực tiếp đòi hỏi nhân ma trận $N \times N$: với $N = 10^6$ mẫu tín hiệu, $N^2 = 10^{12}$ phép toán. Ngay cả khi chia đều lên nhiều nhân, $O(N^2)$ vẫn quá chậm.

## Ý tưởng cốt lõi: Chia để trị cánh bướm (Cooley–Tukey) + Chuyển vị ma trận cho FFT phân tán

Thuật toán **FFT (Fast Fourier Transform)** tách chuỗi độ dài $N$ thành các phần tử chẵn và lẻ, giảm xuống chỉ còn **$\log_2 N$ tầng cánh bướm (butterfly)** — mỗi tầng thực hiện $N/2$ phép ghép cặp độc lập nhau hoàn toàn ($O(N \log N)$ tổng công việc).

![Sơ đồ cánh bướm FFT song song]({{ site.baseurl }}/public/images/diagrams/svg/13_01_parallel_fft_butterfly.svg)

Điểm mấu chốt khi song song hóa FFT trên cụm phân tán (hoặc FFT 2D/3D):
- Các tầng bước nhảy nhỏ chạy hoàn toàn cục bộ trên RAM/Shared Memory.
- Các tầng bước nhảy lớn đòi hỏi trao đổi dữ liệu xa giữa các máy. Cách giải chuẩn công nghiệp (**Transpose Algorithm / cuFFT / FFTW**) là xem mảng 1D như ma trận 2D: chạy FFT cục bộ theo hàng $\to$ **1 lần chuyển vị toàn cục (`MPI_Alltoall`)** $\to$ chạy FFT cục bộ theo cột!

## Tự kiểm tra

1. Với $N = 2^{20} \approx 10^6$, FFT giảm số phép toán so với DFT trực tiếp khoảng bao nhiêu lần?
2. Trong thuật toán FFT phân tán theo kiểu chuyển vị (Transpose), bước nào tiêu tốn thời gian mạng lớn nhất?
