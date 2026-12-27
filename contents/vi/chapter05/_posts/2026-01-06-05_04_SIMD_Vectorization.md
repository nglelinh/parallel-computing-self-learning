---
layout: post
title: "Vector hóa SIMD"
chapter: '05'
order: 4
lang: vi
categories:
- chapter05
lesson_type: required
excerpt: "Khai thác tầng song song ẩn ngay bên trong 1 nhân CPU (AVX2/AVX-512) mà không cần thêm luồng."
---

## Vector hóa SIMD: Khai thác 8–16 làn tính toán ngay bên trong 1 nhân CPU

Trước cả khi mở rộng sang nhiều nhân, mỗi nhân CPU hiện đại đã tích hợp các đơn vị vector **SIMD (Single Instruction, Multiple Data)** rộng **256-bit (AVX2: 8 `float` / 4 `double` mỗi lệnh)** hoặc **512-bit (AVX-512: 16 `float` / 8 `double`)**, và ARM **NEON/SVE**. Nếu viết mã vô hướng (scalar) khiến trình biên dịch không vector hóa được, bạn đang bỏ hoang **87.5% năng lực ALU của chính nhân đó**!

![Vector hóa SIMD (AVX2 256-bit): một lệnh cộng 8 số float32 song song trên 1 nhân CPU]({{ site.baseurl }}/public/images/diagrams/svg/05_04_simd_avx_lanes.svg)

{% include interactive-frame.html path="interactives/chapter05/cpu_viz_simd_lanes.html" title="Mô phỏng CPU Viz: Vô hướng (Scalar) vs SIMD AVX2 (8 làn FMA)" description="So sánh số lệnh thực thi và độ phủ 8 làn thanh ghi vector YMM 256-bit khi chạy vòng lặp SAXPY vô hướng so với AVX2 SIMD." height="600px" %}

## Ba cách viết mã SIMD hiệu quả trong C++

1. **Auto-Vectorization + `#pragma omp simd`**: Cách sạch và khả chuyển nhất — kết hợp thêm `__restrict__` để khẳng định không chồng lấn con trỏ, bố cục **SoA**, và biên dịch với `-O3 -march=native -fopt-info-vec-optimized` để kiểm tra trình biên dịch đã vector hóa thành công hay chưa.
2. **Kết hợp đa nhân + SIMD**: `#pragma omp parallel for simd` vừa chia vòng lặp cho $p$ nhân vừa vector hóa 8 làn trên mỗi nhân → tổng cộng $8p$ phép toán mỗi chu kỳ!
3. **AVX2 Intrinsics (`<immintrin.h>`)**: Khi cần kiểm soát tuyệt đối từng lệnh `vfmadd213ps` hoặc xử lý mặt nạ phức tạp.

```cpp
// Khai thác đồng thời đa nhân (OpenMP) + 8 làn AVX2 SIMD trên mỗi nhân!
void saxpy_omp_simd(int n, float a,
                    const float* __restrict__ x,
                    float* __restrict__ y) {
    #pragma omp parallel for simd schedule(static)
    for (int i = 0; i < n; ++i) {
        y[i] = a * x[i] + y[i];
    }
}
```

## Những rào cản phá hỏng Vector hóa

- **Phụ thuộc vòng lặp (Loop-Carried Dependency)**: Ví dụ `a[i] = a[i - 1] + b[i]` không thể vector hóa trực tiếp vì phần tử `i` cần kết quả `i - 1`.
- **Truy cập nhảy bước (AoS / Gather-Scatter)** và **nhánh `if` phức tạp** trong vòng lặp trong cùng.

## Bài tập

1. **Kiểm tra báo cáo Vector hóa**: Cờ biên dịch GCC nào in ra chi tiết những vòng lặp nào đã được vector hóa và lý do vòng lặp khác bị bỏ qua?
   <details><summary>Lời giải gợi ý</summary>
   `-fopt-info-vec-optimized` (in các vòng đã vector hóa) và `-fopt-info-vec-missed` (chỉ rõ nguyên nhân bỏ qua như aliasing hay phụ thuộc dữ liệu).
   </details>
