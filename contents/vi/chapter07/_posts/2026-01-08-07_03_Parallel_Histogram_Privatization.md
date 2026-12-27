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

## Bài toán: Hàng triệu luồng cùng tranh nhau cộng vào một vài thùng (bin)

Để tính biểu đồ tần suất (histogram) 256 mức xám của một bức ảnh 4K (~8 triệu pixel), mỗi luồng đọc một pixel `p` và tăng `hist[p]++`. Vì nhiều luồng có thể đọc cùng một giá trị pixel tại cùng một thời điểm, ta bắt buộc phải dùng `atomicAdd(&hist[p], 1)`. Nếu bức ảnh có nền trời rộng cùng một màu xám, hàng chục nghìn luồng sẽ dồn vào **đúng 1 địa chỉ trên Global Memory**, biến GPU thành một hàng đợi tuần tự chậm chạp!

## Ý tưởng cốt lõi: Tư hữu hóa (Privatization) trong Shared Memory

Thay vì để mọi block tranh nhau một mảng `hist[256]` duy nhất trên Global DRAM, ta cấp cho **mỗi block một bản sao riêng `s_hist[256]` nằm ngay trong Shared Memory** trên chip:
1. Khởi tạo `s_hist[0..255] = 0` song song trong block, gọi `__syncthreads()`.
2. Các luồng trong block thực hiện `atomicAdd(&s_hist[pixel], 1)` với tốc độ SRAM (chỉ cạnh tranh trong nội bộ vài trăm luồng cùng block).
3. Sau `__syncthreads()`, mỗi block gộp `s_hist[b]` vào mảng `global_hist[b]` **đúng 1 lần duy nhất**.

![Histogram song song bằng Privatization]({{ site.baseurl }}/public/images/diagrams/svg/07_03_histogram_privatization.svg)

## Mã nguồn tối giản

```cpp
__global__ void histPrivatized(const unsigned char* img, unsigned int* globalHist, int N) {
    __shared__ unsigned int s_hist[256];
    for (int b = threadIdx.x; b < 256; b += blockDim.x) s_hist[b] = 0;
    __syncthreads();

    int idx = blockIdx.x * blockDim.x + threadIdx.x;
    int stride = blockDim.x * gridDim.x;
    for (int i = idx; i < N; i += stride) {
        atomicAdd(&s_hist[img[i]], 1); // Atomic cục bộ siêu nhanh trên SRAM
    }
    __syncthreads();

    for (int b = threadIdx.x; b < 256; b += blockDim.x) {
        atomicAdd(&globalHist[b], s_hist[b]); // Chỉ 1 lần gộp/bin/block!
    }
}
```

## Tự kiểm tra

1. Nếu ảnh có $N = 8\times 10^6$ pixel và ta chạy 100 block, số lệnh `atomicAdd` lên Global Memory giảm đi bao nhiêu lần nhờ kỹ thuật Privatization?
2. Khi số thùng (bin) quá lớn (ví dụ 65,536 bin) vượt quá dung lượng Shared Memory (48–100 KB), ta có thể xử lý bằng cách nào?
