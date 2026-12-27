---
layout: post
title: "Thuật toán Stencil và kỹ thuật Halo Tiling trên Shared Memory"
chapter: '07'
order: 4
lang: vi
categories: [chapter07]
lesson_type: required
excerpt: "Tăng mạnh cường độ tính toán cho bài toán lọc ảnh, tích chập và phương trình đạo hàm riêng bằng cách nạp cả vùng biên (halo) vào Shared Memory."
---

## Bài toán: Mỗi phần tử bị đọc lặp lại hàng chục lần từ Global DRAM

Trong lọc ảnh (convolution), làm mờ Gaussian hay giải phương trình truyền nhiệt 2D/3D (**stencil**), mỗi điểm đầu ra phụ thuộc vào chính nó và các điểm lân cận trong bán kính $R$:

$$\text{out}[i] = \sum_{k=-R}^{R} w_k \cdot \text{in}[i + k]$$

Nếu viết kernel ngây thơ đọc trực tiếp từ Global Memory, với stencil 1D 7 điểm ($R=3$) mỗi phần tử bị đọc lại **7 lần**; với bộ lọc 2D $5 \times 5$, mỗi pixel bị đọc lại **25 lần** từ DRAM chậm chạp!

## Ý tưởng cốt lõi: Shared-Memory Tiling kèm viền biên (Halo Cells)

Các luồng liền kề trong cùng một block dùng chung hầu hết các điểm lân cận của nhau. Vì vậy, mỗi block cấp phát một mảng Shared Memory kích thước `TILE_DIM + 2 * R`:
- Phần giữa (`TILE_DIM`) chứa dữ liệu chính của block.
- Hai dải rìa (`R` phần tử mỗi bên) gọi là **halo cells** (tế bào viền) được nạp thêm vào đầu và cuối tile.

Sau một lệnh `__syncthreads()`, mỗi phần tử chỉ phải đi qua đường truyền DRAM **xấp xỉ 1 lần**, còn toàn bộ $2R + 1$ phép đọc lân cận được phục vụ ở tốc độ SRAM trên chip!

![Stencil Halo Tiling trên Shared Memory]({{ site.baseurl }}/public/images/diagrams/svg/07_04_stencil_halo_tiling.svg)

## Mã nguồn tối giản (1D Stencil bán kính $R=3$)

```cpp
#define TILE 256
#define R 3

__global__ void stencil1D(const float* in, float* out, const float* w, int N) {
    __shared__ float s[TILE + 2 * R];
    int g = blockIdx.x * TILE + threadIdx.x;
    int l = threadIdx.x + R;

    s[l] = (g < N) ? in[g] : 0.0f;
    if (threadIdx.x < R) {
        s[l - R]    = (g >= R) ? in[g - R] : 0.0f;                 // Halo trái
        s[l + TILE] = (g + TILE < N) ? in[g + TILE] : 0.0f;        // Halo phải
    }
    __syncthreads();

    if (g < N) {
        float acc = 0.0f;
        for (int k = -R; k <= R; ++k) acc += w[k + R] * s[l + k];
        out[g] = acc;
    }
}
```

## Tự kiểm tra

1. Với stencil 2D bán kính $R = 2$ (cửa sổ $5 \times 5$) và kích thước tile $16 \times 16$, mảng Shared Memory cần bao nhiêu phần tử (gồm cả halo)? Tỷ lệ giảm số lần đọc Global Memory là bao nhiêu?
2. Nếu bán kính $R$ nhỏ và trọng số `w` không đổi trên toàn lưới, ta nên đặt `w` vào vùng bộ nhớ đặc biệt nào của GPU (`__constant__`)?
