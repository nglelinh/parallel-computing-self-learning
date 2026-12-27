---
layout: post
title: "Môi trường thực hành: gcc, OpenMP, CUDA, MPI, đo thời gian"
chapter: '00'
order: 4
lang: vi
categories:
- chapter00
lesson_type: required
excerpt: "Cách biên dịch đúng cờ tối ưu và đo thời gian thực (wall-clock) không bị đánh lừa bởi CPU time hay compiler."
---

Một sai lầm kinh điển khi đo hiệu năng song song: sinh viên dùng `clock()` trong C rồi thấy bản 4 luồng **chậm gấp 4 lần** bản 1 luồng! Lý do là `clock()` cộng dồn thời gian CPU của cả 4 nhân, chứ không đo thời gian đồng hồ treo tường (wall-clock). Sai lầm thứ hai là quên cờ `-O3`, khiến so sánh bản song song với bản tuần tự chưa tối ưu tạo ra speedup ảo.

## Ý tưởng cốt lõi của lời giải

**Ý tưởng giải quyết:** Luôn tuân thủ kỷ luật đo lường 3 bước:

1. Biên dịch với `-O3 -march=native` (và `-fopenmp` cho OpenMP).
2. Đo bằng đồng hồ treo tường (`omp_get_wtime()`, `std::chrono::steady_clock`, `cudaEventRecord`, `MPI_Wtime()`).
3. Chạy khởi động (warm-up) trước rồi lấy trung vị của 5–10 lần chạy, đồng thời in kết quả cuối để trình biên dịch không xóa mất vòng lặp (dead-code elimination).

![Các trình biên dịch và hàm đo thời gian thực (wall-clock) cho từng nền tảng]({{ site.baseurl }}/public/images/diagrams/svg/00_03_parallel_toolchain.svg)
*Các trình biên dịch và hàm đo thời gian thực (wall-clock) cho từng nền tảng*

<div class="textbook-statement" markdown="1">
**Quy tắc đo Speedup trung thực.** $S_P = T_1^{\text{tối ưu}} / T_P$, trong đó $T_1^{\text{tối ưu}}$ là thời gian đồng hồ treo tường của thuật toán tuần tự tốt nhất đã bật `-O3`.
</div>

```bash
# OpenMP trên CPU
g++ -O3 -march=native -fopenmp main.cpp -o app && OMP_NUM_THREADS=4 ./app
# CUDA trên GPU
nvcc -O3 kernel.cu -o gpu_app && ./gpu_app
# MPI trên cụm hoặc đa tiến trình cục bộ
mpicc -O3 mpi_sum.c -o mpi_app && mpirun -np 4 ./mpi_app
```

## Kiểm chứng nhanh bằng số liệu

Nếu 4 luồng chạy song song hoàn toàn trong $2{,}5\text{ s}$ thời gian thực, `omp_get_wtime()` trả về $2{,}5\text{ s}$, còn `clock()` sẽ báo xấp xỉ $4 \times 2{,}5 = 10{,}0\text{ s}$!

## Bài tập tự kiểm tra

1. Vì sao phải đặt `cudaDeviceSynchronize()` trước khi đọc đồng hồ CPU khi đo một kernel CUDA?
2. Tại sao cần in giá trị biến tổng `sum` ra màn hình sau khi kết thúc vòng lặp đo?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. Vì lời gọi kernel CUDA chạy bất đồng bộ (CPU quay về ngay lập tức trước khi GPU tính xong).
2. Nếu không dùng biến `sum`, trình biên dịch `-O3` có thể xóa trắng cả vòng lặp (dead-code elimination) làm thời gian đo bằng $0\text{ ms}$.

</details>
