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

Nhiều sinh viên chạy OpenMP 8 luồng thấy tăng $7\times$ là tưởng đã kịch trần hiệu năng CPU — thực ra họ mới khai thác **1/8 sức mạnh thật** của từng nhân! Bên trong mỗi nhân CPU hiện đại có các thanh ghi vector rộng 256-bit (AVX2 = 8 số `float`) hoặc 512-bit (AVX-512 = 16 số `float`). Nếu code chỉ tính từng số một (scalar), 7/8 làn tính toán trong mỗi nhân bị bỏ trống!

## Ý tưởng cốt lõi của lời giải

**Ý tưởng Vector hóa SIMD:** Viết vòng lặp thân thiện để trình biên dịch tự động vector hóa (auto-vectorization) hoặc gắn chỉ thị `#pragma omp simd`:

- Đảm bảo **không chồng lấn con trỏ (aliasing)** bằng từ khóa `__restrict`.
- Truy cập bộ nhớ liên tục (`stride-1`, ưu tiên bố trí **SoA** thay vì AoS).
- Tránh gọi hàm ngoại lai hay nhánh `if` phức tạp bên trong vòng lặp trong cùng. Kết hợp `#pragma omp parallel for simd` để nhân đôi sức mạnh: **đa nhân $\times$ đa làn SIMD**!

![Vector hóa SIMD (AVX2 256-bit): một lệnh cộng 8 số float32 song song trên 1 nhân CPU]({{ site.baseurl }}/public/images/diagrams/svg/05_04_simd_avx_lanes.svg)
*Vector hóa SIMD (AVX2 256-bit): một lệnh cộng 8 số float32 song song trên 1 nhân CPU*

<div class="textbook-statement" markdown="1">
**Kiểm tra trình biên dịch có vector hóa được không.** Luôn dùng cờ `-O3 -march=native -fopt-info-vec-optimized` (GCC) hoặc `-Rpass=loop-vectorize` (Clang) để xác nhận tận mắt thay vì đoán!
</div>

```cpp
// Kết hợp đa nhân + vector hóa SIMD + __restrict chống aliasing
void saxpy(int n, float a, const float* __restrict x, float* __restrict y) {
    #pragma omp parallel for simd
    for (int i = 0; i < n; ++i) {
        y[i] = a * x[i] + y[i];
    }
}
```

## Kiểm chứng nhanh bằng số liệu

Trên 1 nhân CPU hỗ trợ AVX2 + FMA, một phép tích vô hướng `float` ($N = 10^6$ nằm trong L2/L3 cache) chạy bản scalar mất $1{,}4\text{ ms}$; bật SIMD AVX2 giảm còn $0{,}21\text{ ms}$ (**nhanh hơn $6{,}7\times$ trên cùng 1 nhân duy nhất**!).


{% include interactive-frame.html path="interactives/chapter05/cpu_viz_simd_lanes.html" title="Mô phỏng CPU Viz: Vô hướng (Scalar) vs SIMD AVX2 (8 làn FMA)" description="So sánh số lệnh thực thi và độ phủ 8 làn thanh ghi vector YMM 256-bit khi chạy vòng lặp SAXPY vô hướng so với AVX2 SIMD." height="600px" %}

## Bài tập tự kiểm tra

1. Vì sao nếu không có `__restrict`, trình biên dịch thường từ chối tự động vector hóa hàm `void add(float* c, float* a, float* b, int n)`?
2. Một thanh ghi AVX-512 (512 bit) xử lý đồng thời bao nhiêu số `double` (64 bit)?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. Vì trình biên dịch sợ con trỏ `c` trỏ chồng lên `a+1` (aliasing), khi đó ghi `c[i]` sẽ làm thay đổi `a[i+1]` của bước sau nên không được phép tính 8 bước cùng lúc.
2. $512 / 64 = 8$ số `double`.

</details>
