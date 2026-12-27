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

## Chuỗi công cụ biên dịch (Toolchain) chuẩn cho Tính toán Song song

Để đo đạc và tối ưu hiệu năng đáng tin cậy, bước đầu tiên là biên dịch đúng cờ tối ưu. **Không bao giờ benchmark bản biên dịch `-O0` (Debug)**: ở `-O0`, trình biên dịch tắt hoàn toàn tối ưu thanh ghi và SIMD, tạo ra những con số Speedup ảo không phản ánh thực tế.

![Các trình biên dịch và hàm đo thời gian thực (wall-clock) cho từng nền tảng]({{ site.baseurl }}/public/images/diagrams/svg/00_03_parallel_toolchain.svg)

| Nền tảng | Lệnh biên dịch chuẩn (Release) | Hàm đo thời gian thực (Wall-Clock) |
|---|---|---|
| **C++ / `std::thread`** | `g++ -O3 -march=native -pthread app.cpp -o app` | `std::chrono::steady_clock::now()` |
| **OpenMP** | `g++ -O3 -march=native -fopenmp app.cpp -o app` | `omp_get_wtime()` |
| **CUDA C++** | `nvcc -O3 -arch=sm_80 app.cu -o app` | `cudaEventElapsedTime(&ms, start, stop)` |
| **MPI** | `mpicxx -O3 -march=native app.cpp -o app` | `MPI_Wtime()` (sau `MPI_Barrier`) |

## Wall-Clock Time vs CPU Time — Sai lầm kinh điển khi đo đạc

- **CPU Time (`std::clock()`)**: Cộng dồn thời gian chạy của **tất cả các nhân CPU**. Nếu chương trình chạy 10 giây thực tế trên 8 nhân CPU, `std::clock()` sẽ báo **~80 giây** — hoàn toàn vô nghĩa để tính Speedup!
- **Wall-Clock Time (`steady_clock`, `omp_get_wtime`, `MPI_Wtime`)**: Đo thời gian trôi thực tế ngoài đời thực (như đồng hồ bấm giờ). Đây là thước đo **duy nhất đúng** cho Speedup.

## Quy trình Benchmark chuẩn khoa học (5 nguyên tắc)

1. **Chạy khởi động (Warm-up)**: Chạy 1–3 lượt nháp trước khi bấm giờ để khởi tạo thread pool, nạp trang nhớ (page fault), đánh thức GPU và ổn định xung nhịp Turbo Boost.
2. **Lặp nhiều lần & lấy trung vị (Median)**: Chạy tối thiểu 5–10 lần, báo cáo **trung vị (median)** hoặc giá trị tốt nhất cùng độ lệch chuẩn để loại bỏ nhiễu từ hệ điều hành.
3. **Ngăn trình biên dịch tối ưu xóa mã (Dead-Code Elimination)**: Nếu kết quả tính toán không được in ra hoặc dùng ở đâu, `-O3` có thể xóa sạch cả vòng lặp và báo thời gian `0.000 ms`! Luôn in một giá trị checksum (ví dụ `printf("checksum = %.6f\n", sum)`).
4. **Kiểm chứng tính đúng đắn trước khi đo tốc độ**: Luôn so sánh kết quả song song với bản tuần tự (`max_abs_err < 1e-5`) trước khi ghi nhận hiệu năng.
5. **Ghi lại cấu hình phần cứng**: Số nhân vật lý (không nhầm với luồng Hyper-Threading), băng thông RAM/HBM, phiên bản trình biên dịch và cờ biên dịch.

```cpp
// Mẫu khung đo thời gian chuẩn cho C++ / OpenMP
#include <algorithm>
#include <chrono>
#include <cstdio>
#include <vector>

template <typename Fn>
double benchmark_ms(Fn&& fn, int warmup = 2, int runs = 7) {
    for (int i = 0; i < warmup; ++i) fn();
    std::vector<double> times;
    times.reserve(runs);
    for (int i = 0; i < runs; ++i) {
        auto t0 = std::chrono::steady_clock::now();
        fn();
        auto t1 = std::chrono::steady_clock::now();
        times.push_back(std::chrono::duration<double, std::milli>(t1 - t0).count());
    }
    std::sort(times.begin(), times.end());
    return times[runs / 2]; // Trả về trung vị (median)
}
```

## Bài tập

1. **Giải thích hiện tượng `std::clock()`**: Một sinh viên chạy chương trình OpenMP trên 4 nhân thấy chạy xong sau 2 giây thực tế nhưng hàm `clock() / CLOCKS_PER_SEC` in ra `7.8s`. Tại sao?
   <details><summary>Lời giải gợi ý</summary>
   `clock()` đo tổng thời gian CPU cộng dồn trên cả 4 nhân ($4 \times 1.95 \approx 7.8\text{ s}$). Phải thay bằng `omp_get_wtime()` hoặc `std::chrono::steady_clock`.
   </details>

2. **Bẫy Dead-Code Elimination**: Khi benchmark vòng lặp `for (int i=0; i<N; ++i) sum += a[i];` với `-O3`, kết quả đo đột ngột bằng `0.0001 ms`. Nguyên nhân là gì và sửa thế nào?
   <details><summary>Lời giải gợi ý</summary>
   Vì `sum` không bao giờ được sử dụng sau vòng lặp nên `-O3` loại bỏ toàn bộ vòng lặp. Sửa bằng cách in `sum` ra màn hình hoặc gán vào biến `volatile double sink = sum;`.
   </details>

3. **Ý nghĩa của `-march=native`**: Cờ `-march=native` trong `g++` làm gì và tại sao không nên dùng nó khi phát hành file thực thi cho nhiều dòng máy khác nhau?
   <details><summary>Lời giải gợi ý</summary>
   `-march=native` kích hoạt toàn bộ tập lệnh mới nhất của CPU hiện tại (AVX2, FMA, AVX-512) giúp chạy nhanh tối đa, nhưng file nhị phân sẽ báo lỗi `Illegal instruction` nếu chạy trên CPU đời cũ không có các tập lệnh đó.
   </details>
