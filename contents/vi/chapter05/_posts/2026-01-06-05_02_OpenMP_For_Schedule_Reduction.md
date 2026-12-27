---
layout: post
title: "for, schedule, reduction"
chapter: '05'
order: 2
lang: vi
categories:
- chapter05
lesson_type: required
excerpt: "Phân chia vòng lặp một dòng bằng `omp parallel for`, chọn đúng `schedule` và gộp tổng không khóa với `reduction`."
---

## Chia vòng lặp (`parallel for`), Chiến lược `schedule` và `reduction`

Chỉ thị phổ biến nhất trong OpenMP là `#pragma omp parallel for`, tự động chia các vòng lặp độc lập cho các nhân CPU. Hiệu năng thực tế phụ thuộc vào hai mệnh đề quyết định: **`schedule`** và **`reduction`**.

![So sánh 3 chiến lược lập lịch OpenMP: static, dynamic và guided]({{ site.baseurl }}/public/images/diagrams/svg/05_02_openmp_schedules.svg)

```cpp
// Tính xấp xỉ số Pi bằng tích phân số với OpenMP reduction (0 Race, 0 False Sharing!)
double compute_pi(long long N) {
    double step = 1.0 / (double)N;
    double sum = 0.0;
    #pragma omp parallel for schedule(static) reduction(+:sum)
    for (long long i = 0; i < N; ++i) {
        double x = (i + 0.5) * step;
        sum += 4.0 / (1.0 + x * x);
    }
    return step * sum;
}
```

## Chọn đúng `schedule(...)` và `collapse(2)`

- **`schedule(static)`**: Mặc định, chi phí = 0, giữ Cache & NUMA tốt nhất. Dùng cho mọi vòng lặp có tải đều nhau.
- **`schedule(dynamic, chunk)`**: Dùng khi thời gian mỗi vòng lặp khác nhau mạnh (như Mandelbrot, kiểm tra số nguyên tố).
- **`schedule(guided)`**: Kích thước mảnh giảm dần theo hàm mũ — cân bằng tải tốt cho ma trận tam giác với ít tranh chấp hơn `dynamic`.
- **`collapse(2)`**: Gộp 2 vòng lặp lồng nhau hoàn hảo (`M × N`) thành 1 không gian lặp lớn duy nhất — cực hữu ích khi vòng ngoài `M` quá nhỏ (ví dụ `M = 4` trên máy 32 nhân!).

## Bài tập

1. **Khi nào cần `collapse(2)`?**: Xét lưới 2D kích thước `8 × 10000` trên máy 32 nhân. Nếu chỉ đặt `#pragma omp parallel for` ở vòng ngoài (`8` lần lặp), điều gì xảy ra?
   <details><summary>Lời giải gợi ý</summary>
   24 trong số 32 nhân sẽ ngồi chơi (chỉ dùng tối đa 8 nhân!). Thêm `collapse(2)` biến thành `80,000` vòng lặp chia đều trọn vẹn cho cả 32 nhân.
   </details>
