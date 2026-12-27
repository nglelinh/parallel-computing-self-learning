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

## Phép toán Stencil (Tích chập / Lưới sai phân) và Halo Tiling trên Shared Memory

**Stencil** cập nhật mỗi phần tử đầu ra dựa trên chính nó và các lân cận trong bán kính $R$ — xuất hiện dày đặc trong lọc ảnh (Gaussian Blur, Sobel), phương trình nhiệt/sóng (FDM) và CNN. Với Stencil 1D bán kính $R = 3$ (cửa sổ $2R+1 = 7$ điểm), nếu mỗi luồng tự đọc 7 điểm từ Global Memory, **mỗi phần tử đầu vào bị đọc lặp lại tới 7 lần** từ HBM!

![Stencil Halo Tiling trên Shared Memory]({{ site.baseurl }}/public/images/diagrams/svg/07_04_stencil_halo_tiling.svg)

## Halo Tiling + Constant Memory cho bộ lọc

Để loại bỏ đọc thừa từ HBM, mỗi Block có `TILE` luồng nạp một vùng Shared Memory kích thước **`TILE + 2*R`** gồm:
- `TILE` phần tử lõi bên trong khối.
- `R` phần tử viền trái và `R` phần tử viền phải (**Halo / Ghost Cells**).
- Các trọng số bộ lọc cố định `c_weights[2*R + 1]` đặt vào **`__constant__`** (có Constant Cache phát quảng bá 1 chu kỳ cho cả Warp!).

```cpp
constexpr int TILE = 256;
constexpr int R = 3;
__constant__ float c_w[2 * R + 1];

__global__ void stencil_1d_tiled(const float* __restrict__ in,
                                 float* __restrict__ out, int N) {
    __shared__ float s[TILE + 2 * R];
    int gidx = blockIdx.x * TILE + threadIdx.x;
    int sidx = threadIdx.x + R;

    // 1. Nạp phần tử lõi
    s[sidx] = (gidx < N) ? in[gidx] : 0.0f;
    // 2. Các luồng đầu nạp viền Halo trái & phải
    if (threadIdx.x < R) {
        int left  = gidx - R;
        int right = gidx + TILE;
        s[threadIdx.x]            = (left >= 0 && left < N) ? in[left] : 0.0f;
        s[sidx + TILE]            = (right < N) ? in[right] : 0.0f;
    }
    __syncthreads();

    if (gidx < N) {
        float acc = 0.0f;
        #pragma unroll
        for (int k = -R; k <= R; ++k) acc += c_w[k + R] * s[sidx + k];
        out[gidx] = acc;
    }
}
```

## Bài tập

1. **Tính tỷ lệ tái sử dụng dữ liệu cho Stencil 2D**: Với lọc ảnh 2D cửa sổ $5 \times 5$ ($R = 2$) dùng khối `TILE = 16 × 16`, một Block phải nạp bao nhiêu pixel vào Shared Memory so với bản Naive (mỗi pixel tự đọc 25 lần)?
   <details><summary>Lời giải gợi ý</summary>
   - Naive: $16 \times 16 \times 25 = \mathbf{6{,}400}$ lượt đọc HBM.
   - Halo Tiling: $(16 + 4)^2 = \mathbf{400}$ lượt đọc HBM — giảm **16× lưu lượng HBM**!
   </details>
