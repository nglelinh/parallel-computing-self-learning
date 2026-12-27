---
layout: post
title: "Nhân ma trận phân khối (Tiled GEMM) trên Shared Memory"
chapter: '08'
order: 3
lang: vi
categories: [chapter08]
lesson_type: required
excerpt: "Tại sao nhân ma trận ngây thơ chỉ đạt chưa tới 5% sức mạnh GPU và cách phân khối B×B đẩy GEMM từ Memory-Bound lên sát trần Compute Roofline."
---

## Nhân ma trận ngây thơ đọc lại cùng một phần tử $N$ lần từ DRAM

Để tính $C = A \times B$ với ma trận vuông $N \times N$, phép nhân cần $2N^3$ phép toán dấu phẩy động (FLOPs). Nếu viết kernel ngây thơ để mỗi luồng tính một phần tử $C[r][c]$ bằng vòng lặp đọc trực tiếp `A[r][k]` và `B[k][c]` từ Global DRAM, mỗi phần tử của $A$ và $B$ bị kéo qua đường truyền bộ nhớ tới **$N$ lần**! Cường độ tính toán (Operational Intensity) chỉ là:

$$I_{\text{naive}} = \frac{2N \text{ FLOPs}}{2N \times 4\text{ B}} = 0.25\text{ FLOP/Byte}$$

Với cường độ 0.25 FLOP/Byte, GPU bị kẹt cứng ở vùng **Memory-Bound**, chỉ dùng được khoảng **2–5%** sức mạnh tính toán thực tế.

## Tái sử dụng khối $B \times B$ trên Shared Memory (Tiled GEMM)

Thay vì đọc từng phần tử lẻ từ DRAM, mỗi block $B \times B$ luồng (ví dụ $B = 32$) hợp lực nạp từng cặp **ô vuông (tile)** $A_s[B][B]$ và $B_s[B][B]$ vào Shared Memory. Sau `__syncthreads()`, mỗi phần tử vừa nạp được tái sử dụng tới **$B$ lần** ngay trên SRAM để nhân cộng vào biến thanh ghi `acc`:

$$I_{\text{tiled}} = \frac{2B \text{ FLOPs}}{2 \times 4\text{ B}} = \frac{B}{4}\text{ FLOP/Byte}$$

Với $B = 32$, lưu lượng đọc Global DRAM **giảm đúng 32 lần** và cường độ tính toán tăng từ $0.25$ lên **$8\text{ FLOP/Byte}$**, đẩy thuật toán tiến thẳng lên trần tính toán của mô hình Roofline!

![Nhân ma trận phân khối Tiled GEMM]({{ site.baseurl }}/public/images/diagrams/svg/08_03_tiled_gemm.svg)

## Mã nguồn tối giản (Tiled GEMM)

```cpp
#define B 32
__global__ void tiledGemm(const float* A, const float* Bmat, float* C, int N) {
    __shared__ float As[B][B], Bs[B][B];
    int row = blockIdx.y * B + threadIdx.y;
    int col = blockIdx.x * B + threadIdx.x;
    float acc = 0.0f;

    for (int t = 0; t < (N + B - 1) / B; ++t) {
        int aCol = t * B + threadIdx.x;
        int bRow = t * B + threadIdx.y;
        As[threadIdx.y][threadIdx.x] = (row < N && aCol < N) ? A[row * N + aCol] : 0.0f;
        Bs[threadIdx.y][threadIdx.x] = (bRow < N && col < N) ? Bmat[bRow * N + col] : 0.0f;
        __syncthreads();

        for (int k = 0; k < B; ++k) acc += As[threadIdx.y][k] * Bs[k][threadIdx.x];
        __syncthreads(); // Chờ tính xong mới nạp tile tiếp theo!
    }
    if (row < N && col < N) C[row * N + col] = acc;
}
```


{% include reel.html src="tiled-gemm.mp4" caption="Video minh họa: Nhân ma trận phân khối (Tiled GEMM) trên Shared Memory" %}

## Tự kiểm tra

1. Trong hàm `tiledGemm`, vì sao phải có **hai** lệnh `__syncthreads()` bên trong vòng lặp `for (int t ...)`? Bỏ lệnh thứ hai sẽ gây lỗi gì?
2. Nếu tăng $B$ từ 16 lên 32, dung lượng Shared Memory mỗi block cần cho `As` và `Bs` (kiểu `float`) tăng từ bao nhiêu KB lên bao nhiêu KB?
