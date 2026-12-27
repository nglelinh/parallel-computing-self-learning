---
layout: post
title: "Bài thực hành OpenMP: Đo Speedup, chẩn đoán False Sharing và lập lịch"
chapter: '14'
order: 1
lang: vi
categories: [chapter14]
lesson_type: required
excerpt: "Quy trình thực hành chuẩn khoa học: thiết lập mốc tuần tự -O3, đo speedup theo số luồng, phát hiện false sharing và tối ưu schedule."
---

## Bài thực hành tổng hợp 1: OpenMP Speedup, False Sharing & NUMA

Bài lab này dẫn bạn qua trọn vẹn quy trình tối ưu một chương trình C++ đa nhân thực tế (tính tích phân $\pi$ + nhân ma trận $N \times N$) từ bản tuần tự ngây thơ tới bản đạt hiệu suất gần đỉnh CPU:

![Quy trình thực hành OpenMP chuẩn HPC]({{ site.baseurl }}/public/images/diagrams/svg/14_01_openmp_lab_workflow.svg)

### Quy trình 5 bước đo đạc chuẩn báo cáo thí nghiệm

1. **Mốc chuẩn tuần tự (`T1`)**: Biên dịch `-O3 -march=native` (KHÔNG dùng `-O0`), đo trung vị 7 lần bằng `omp_get_wtime()`, ghi checksum kiểm chứng.
2. **Thí nghiệm False Sharing**: Cố tình dùng mảng `double partial[T]` không đệm, chạy với $T = 1, 2, 4, 8$ luồng để tự mắt chứng kiến Speedup sụt giảm; sau đó thay bằng `reduction(+:sum)` hoặc `alignas(64)` và ghi nhận bước nhảy hiệu năng.
3. **Đổi thứ tự vòng lặp & SIMD**: Trong GEMM, đo `i-j-k` vs `i-k-j` vs `i-k-j + #pragma omp parallel for simd` + Cache Blocking (`B = 64`).
4. **Khảo sát `schedule` cho tải lệch**: Chạy vòng lặp tam giác (hoặc vẽ Mandelbrot) với `static`, `dynamic, 16`, và `guided` để vẽ đồ thị Speedup.
5. **Ghim nhân (`OMP_PROC_BIND=spread OMP_PLACES=cores`)**: Đo lại trên máy nhiều nhân và tính $S(p)$, $E(p)$ so với đường lý tưởng Amdahl.

## Bài tập báo cáo

1. **Giải thích đồ thị Efficiency giảm dần**: Khi vẽ $E(p)$ cho SAXPY với $p = 1, 2, 4, 8, 16$ nhân, vì sao $E(p)$ giảm mạnh ngay từ $p = 4$ trở đi dù chương trình có 0% phần tuần tự?
   <details><summary>Lời giải gợi ý</summary>
   SAXPY bị **Memory-Bound** ($I = 0.167$): chỉ cần 2–4 nhân đã bão hòa toàn bộ băng thông DDR5 của Socket, nên thêm nhân 8–16 không thể tăng thêm băng thông RAM!
   </details>
