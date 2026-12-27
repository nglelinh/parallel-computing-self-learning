---
layout: post
title: "Histogram song song và kỹ thuật Privatization"
chapter: '07'
order: 3
lang: vi
categories: [chapter07]
lesson_type: required
excerpt: "Giải quyết tắc nghẽn atomicAdd trên Global Memory khi đếm tần suất bằng cách tạo bản sao cục bộ trong Shared Memory rồi gộp một lần duy nhất."
---

## Histogram Song song và Kỹ thuật Tư nhân hóa (Privatization)

Tính biểu đồ tần suất (Histogram 256 mức xám cho ảnh 4K/8K hoặc phân nhóm hạt) có một đặc thù: nhiều luồng đọc các pixel khác nhau nhưng lại cùng cộng dồn vào **một vài bin nóng (hot bins)** — ví dụ ảnh có nền đen rộng khiến hàng triệu luồng cùng gọi `atomicAdd(&global_hist[0], 1)` lên Global Memory! Khi đó, mọi lệnh nguyên tử bị xếp hàng tuần tự trên HBM, làm GPU chạy chậm gấp **20–50 lần**.

![Histogram song song bằng Privatization]({{ site.baseurl }}/public/images/diagrams/svg/07_03_histogram_privatization.svg)

## Giải pháp: Shared Memory Privatization

Thay vì để cả triệu luồng tranh giành 1 mảng `global_hist` duy nhất trên HBM, mỗi **Thread Block** tạo một bản sao riêng **`__shared__ unsigned int s_hist[256]`** trên SRAM siêu nhanh:

1. Khởi tạo `s_hist[0..255] = 0` song song và gọi `__syncthreads()`.
2. Mỗi luồng duyệt dữ liệu theo **Grid-Stride Loop** và gọi `atomicAdd(&s_hist[bin], 1)` trên Shared Memory (nhanh hơn HBM ~15× và chỉ tranh chấp nội bộ trong 1 Block!).
3. Gọi `__syncthreads()`, rồi cộng gộp `s_hist` vào `global_hist` bằng đúng **256 lệnh `atomicAdd` mỗi Block** thay vì hàng triệu lệnh!

```cpp
__global__ void histogram_privatized(const unsigned char* __restrict__ data,
                                     unsigned int* __restrict__ global_hist,
                                     size_t N) {
    __shared__ unsigned int s_hist[256];
    for (int i = threadIdx.x; i < 256; i += blockDim.x) s_hist[i] = 0;
    __syncthreads();

    size_t idx = (size_t)blockIdx.x * blockDim.x + threadIdx.x;
    size_t stride = (size_t)gridDim.x * blockDim.x;
    for (size_t i = idx; i < N; i += stride) {
        atomicAdd(&s_hist[data[i]], 1u);
    }
    __syncthreads();

    for (int i = threadIdx.x; i < 256; i += blockDim.x) {
        if (s_hist[i] > 0) atomicAdd(&global_hist[i], s_hist[i]);
    }
}
```

## Bài tập

1. **Đếm số lệnh `atomicAdd` lên Global Memory**: Với ảnh $4096 \times 4096$ ($16.7\text{M}$ pixel) chạy trên 128 Block, phương pháp Privatization giảm số lệnh `atomicAdd` lên HBM bao nhiêu lần so với bản Naive?
   <details><summary>Lời giải gợi ý</summary>
   Bản Naive gọi $16{,}777{,}216$ lần `atomicAdd` lên HBM; bản Privatized gọi tối đa $128 \times 256 = 32{,}768$ lần — giảm hơn **512 lần**!
   </details>
