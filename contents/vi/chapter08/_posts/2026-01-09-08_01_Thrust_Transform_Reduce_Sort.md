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

## Thư viện Thrust: Sức mạnh STL ngay trên GPU

Không phải lúc nào bạn cũng cần tự viết tay hàng trăm dòng kernel CUDA cho các thao tác chuẩn như sắp xếp (`sort`), rút gọn (`reduce`), quét tiền tố (`exclusive_scan`), hay lọc mảng (`copy_if`). **NVIDIA Thrust** (tích hợp sẵn trong CUDA Toolkit) cung cấp giao diện giống hệt C++ STL nhưng chạy song song ở tốc độ gần đỉnh phần cứng trên GPU.

![Quy trình xử lý bằng Thrust trên GPU]({{ site.baseurl }}/public/images/diagrams/svg/08_01_thrust_pipeline.svg)

## `device_vector`, `transform_reduce` và `sort_by_key`

```cpp
#include <thrust/device_vector.h>
#include <thrust/transform_reduce.h>
#include <thrust/sort.h>

// Tính chuẩn Euclid L2 ||x||_2 trong 1 kernel duy nhất (không tạo mảng trung gian!)
struct square_op {
    __host__ __device__ float operator()(float x) const { return x * x; }
};

float gpu_l2_norm(const thrust::device_vector<float>& d_x) {
    float sum_sq = thrust::transform_reduce(
        d_x.begin(), d_x.end(), square_op{}, 0.0f, thrust::plus<float>{});
    return std::sqrt(sum_sq);
}
```

> **Lưu ý hiệu năng**: Tránh gọi `d_vec[i]` trong vòng lặp trên CPU! Mỗi lần truy cập `d_vec[i]` phát sinh một lệnh `cudaMemcpy` 4 byte riêng lẻ qua PCIe cực chậm. Luôn sao chép cả mảng bằng `thrust::host_vector` hoặc truyền `thrust::raw_pointer_cast(d_vec.data())` vào kernel.

## Bài tập

1. **Vì sao `transform_reduce` nhanh hơn `transform` rồi mới `reduce`?**
   <details><summary>Lời giải gợi ý</summary>
   `transform_reduce` hợp nhất hai bước trong **1 kernel duy nhất** (Kernel Fusion), tránh ghi và đọc lại toàn bộ mảng bình phương trung gian ra HBM — tiết kiệm 50–66% băng thông bộ nhớ!
   </details>
