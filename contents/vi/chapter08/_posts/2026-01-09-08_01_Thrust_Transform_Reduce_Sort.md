---
layout: post
title: "Thư viện Thrust: Transform, Reduce và Sort ở mức thuật toán"
chapter: '08'
order: 1
lang: vi
categories: [chapter08]
lesson_type: required
excerpt: "Viết mã GPU ngắn gọn như C++ STL mà vẫn đạt tốc độ gần tối ưu nhờ thư viện Thrust (và backend CUB), tách biệt ý tưởng thuật toán khỏi chi tiết chia block."
---

## Bài toán: Viết kernel CUDA tay cho mọi thao tác cơ bản vừa dài dòng vừa dễ lỗi

Để sắp xếp một mảng 10 triệu số hoặc tính tổng bình phương trên GPU bằng CUDA thuần, bạn phải tự quản lý `cudaMalloc`, tính kích thước grid, xử lý bank conflict, viết cây reduction hai tầng và kiểm tra lỗi ở mọi dòng. Trong thực tế kỹ thuật, 80% thời gian lập trình nên dành cho logic bài toán thay vì viết lại những thuật toán cơ bản đã được tối ưu đến từng chu kỳ.

## Ý tưởng cốt lõi: Tách "CÁI GÌ" (Algorithm) khỏi "NHƯ THẾ NÀO" (Kernel Scheduling)

**Thrust** cung cấp giao diện giống hệt **C++ STL** (`thrust::host_vector`, `thrust::device_vector`, `transform`, `reduce`, `sort`, `exclusive_scan`), nhưng bên dưới tự động biên dịch xuống các kernel **CUB** đã được tinh chỉnh riêng cho từng thế hệ GPU.

![Quy trình xử lý bằng Thrust trên GPU]({{ site.baseurl }}/public/images/diagrams/svg/08_01_thrust_pipeline.svg)

## Mã nguồn tối giản: 10 dòng thay cho 120 dòng CUDA thuần

```cpp
#include <thrust/device_vector.h>
#include <thrust/transform_reduce.h>
#include <thrust/sort.h>
#include <thrust/functional.h>

struct Square {
    __host__ __device__ float operator()(float x) const { return x * x; }
};

float computeNormAndSort(const std::vector<float>& h_in) {
    thrust::device_vector<float> d_v = h_in; // Tự động cudaMalloc + H2D copy
    float sum_sq = thrust::transform_reduce(
        d_v.begin(), d_v.end(), Square{}, 0.0f, thrust::plus<float>());
    thrust::sort(d_v.begin(), d_v.end());    // Radix sort siêu nhanh trên GPU
    return std::sqrt(sum_sq);
} // Tự động cudaFree khi ra khỏi scope (RAII)
```

Quy tắc vàng của kỹ sư HPC: **luôn dùng Thrust/CUB/cuBLAS trước**, đo thời gian bằng profiler (`nsys`/`ncu`), và chỉ viết kernel CUDA tay cho đúng điểm nghẽn đặc thù chưa có trong thư viện.

## Tự kiểm tra

1. Tại sao `thrust::device_vector` giúp tránh rò rỉ bộ nhớ GPU so với cặp `cudaMalloc`/`cudaFree`?
2. Khi bạn muốn cộng hai mảng `d_a` và `d_b` phần tử theo phần tử trong Thrust, hàm nào tương ứng với `std::transform`?
