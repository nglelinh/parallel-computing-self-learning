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

## Tại sao GEMM ngây thơ bị nghẽn cổ chai ở HBM?

Phép nhân ma trận tổng quát $C = A \times B$ ($M \times K$ nhân $K \times N$) là trái tim của gần như toàn bộ Deep Learning (Linear, Attention, Conv2D im2col) và tính toán khoa học. Tổng số phép tính dấu phẩy động là $2MNK$ (mỗi phần tử $C_{ij}$ cần $K$ phép nhân và $K$ phép cộng).

Ở phiên bản **Naive GEMM**, mỗi luồng tính một phần tử $C_{ij}$ bằng cách duyệt toàn bộ hàng $i$ của $A$ và cột $j$ của $B$ trực tiếp từ Global Memory:

```cpp
// NAIVE GEMM: Mỗi phép FMA (2 FLOPs) phải đọc 2 số float (8 bytes) từ HBM!
__global__ void matmul_naive(const float* A, const float* B, float* C,
                             int M, int N, int K) {
    int col = blockIdx.x * blockDim.x + threadIdx.x;
    int row = blockIdx.y * blockDim.y + threadIdx.y;
    if (row < M && col < N) {
        float acc = 0.0f;
        for (int k = 0; k < K; ++k) {
            acc += A[row * K + k] * B[k * N + col];
        }
        C[row * N + col] = acc;
    }
}
```

Hãy tính **Cường độ số học (Arithmetic Intensity — AI)** của kernel trên:
$$\text{AI}_{\text{naive}} = \frac{2\text{ FLOPs}}{2 \times 4\text{ bytes}} = \mathbf{0.25\text{ FLOP/byte}}$$

Trên một GPU NVIDIA A100 (đỉnh FP32 ~19.5 TFLOP/s, HBM ~2.0 TB/s), điểm gãy Roofline là $19.5 / 2.0 \approx 9.75\text{ FLOP/byte}$. Với $\text{AI} = 0.25$, kernel Naive chỉ đạt tối đa $0.25 \times 2.0 = \mathbf{0.5\text{ TFLOP/s}}$ — tức bỏ phí hơn **97% năng lực tính toán** vì suốt ngày chờ HBM!

![Nhân ma trận phân khối Tiled GEMM]({{ site.baseurl }}/public/images/diagrams/svg/08_03_tiled_gemm.svg)

{% include reel.html src="tiled-gemm.mp4" caption="Video minh họa: Nhân ma trận phân khối (Tiled GEMM) trên Shared Memory GPU." %}

## Ý tưởng đột phá: Tiled Shared-Memory GEMM

Nhận xét quan trọng: trong một Block kích thước $T \times T$ (ví dụ $T = 32$), tất cả $T$ luồng trên cùng một hàng đều cần **cùng một phần tử** của $A$, và $T$ luồng trên cùng một cột đều cần **cùng một phần tử** của $B$. Thay vì để mỗi luồng tự đọc từ HBM lặp lại $T$ lần, cả Block hợp tác:

1. Chia chiều $K$ thành các giai đoạn (tiles) rộng $T$.
2. Mỗi luồng nạp **đúng 1 phần tử** của khối con $A_{\text{tile}}$ và **đúng 1 phần tử** của khối con $B_{\text{tile}}$ vào Shared Memory (tổng cộng $2T^2$ lượt đọc HBM thay vì $2T^3$).
3. Gọi `__syncthreads()` để đảm bảo cả hai khối $T \times T$ đã sẵn sàng trên SRAM.
4. Mỗi luồng thực hiện $T$ phép nhân-cộng FMA trực tiếp từ Shared Memory nhanh gấp 20×.
5. Gọi `__syncthreads()` **lần thứ hai** trước khi sang tile tiếp theo để không luồng nào ghi đè dữ liệu mà luồng khác vẫn đang đọc!

Cường độ số học tăng lên đúng **$T$ lần**:
$$\text{AI}_{\text{tiled}} = \frac{2 T^3\text{ FLOPs}}{2 T^2 \times 4\text{ bytes}} = \frac{T}{4}\text{ FLOP/byte}$$
Với $T = 32$, $\text{AI}_{\text{tiled}} = \mathbf{8.0\text{ FLOP/byte}}$ — cắt giảm **32× lưu lượng HBM** và tăng tốc thực tế thường đạt **8–15×** so với Naive GEMM!

```cpp
constexpr int TILE = 32;

__global__ void matmul_tiled(const float* __restrict__ A,
                             const float* __restrict__ B,
                             float* __restrict__ C,
                             int M, int N, int K) {
    __shared__ float As[TILE][TILE];
    __shared__ float Bs[TILE][TILE];

    int row = blockIdx.y * TILE + threadIdx.y;
    int col = blockIdx.x * TILE + threadIdx.x;
    float acc = 0.0f;

    int num_tiles = (K + TILE - 1) / TILE;
    for (int t = 0; t < num_tiles; ++t) {
        int a_col = t * TILE + threadIdx.x;
        int b_row = t * TILE + threadIdx.y;

        // Nạp biên an toàn: đệm 0.0f nếu vượt kích thước ma trận
        As[threadIdx.y][threadIdx.x] = (row < M && a_col < K) ? A[row * K + a_col] : 0.0f;
        Bs[threadIdx.y][threadIdx.x] = (b_row < K && col < N) ? B[b_row * N + col] : 0.0f;

        __syncthreads(); // Barrier 1: chờ nạp xong trước khi tính

        #pragma unroll
        for (int k = 0; k < TILE; ++k) {
            acc += As[threadIdx.y][k] * Bs[k][threadIdx.x];
        }

        __syncthreads(); // Barrier 2: chờ tính xong trước khi ghi đè tile kế tiếp!
    }

    if (row < M && col < N) {
        C[row * N + col] = acc;
    }
}
```

## Con đường từ Tiled GEMM tới tốc độ `cuBLAS` (Register Tiling)

Tiled Shared-Memory GEMM đã giải quyết nút cổ chai HBM, nhưng vẫn còn khoảng cách 3–5× so với thư viện chuẩn `cuBLAS` vì mỗi phép FMA vẫn tốn 2 lượt đọc Shared Memory. Các thư viện công nghiệp (`cuBLAS`, `CUTLASS`) thêm thêm một tầng **Register Tiling (2D Thread Coarsening)**: mỗi luồng không chỉ tính 1 phần tử mà tính cả một khối con $8 \times 8$ của $C$ ngay trên thanh ghi, đưa Arithmetic Intensity lên mức bão hòa 100% FP32/Tensor Cores.

| Cấp độ tối ưu GEMM | Lưu lượng HBM giảm | Nút cổ chai chính còn lại | % hiệu năng đỉnh FP32 |
|---|---|---|---|
| Naive GEMM | 1× | HBM Bandwidth (AI = 0.25) | ~3–5% |
| Shared-Memory Tiled (`TILE=32`) | **32×** | Shared Memory Bandwidth & Issue | ~20–35% |
| 2D Register Tiling + `float4` + Double Buffering | >128× | Khả năng tính toán của ALU / Tensor Core | **~85–95% (`cuBLAS`)** |

## Những cạm bẫy thường gặp

- **Thiếu `__syncthreads()` thứ hai cuối vòng lặp `for (int t ...)`**: Một Warp chạy nhanh có thể quay sang vòng lặp `t + 1` và ghi đè `As`/`Bs` trong khi Warp chậm hơn vẫn đang đọc dữ liệu của vòng `t` → sai kết quả ngẫu nhiên (race condition).
- **Quên đệm `0.0f` khi $M, N, K$ không chia hết cho `TILE`**: Nếu không gán `0.0f` cho ô nằm ngoài ma trận, ô Shared Memory sẽ chứa rác từ lần chạy trước, làm hỏng tích vô hướng của cả hàng/cột biên.

## Bài tập

1. **Tính giảm lưu lượng HBM**: Với $M = N = K = 4096$ và `TILE = 32`, hãy tính tổng lượng dữ liệu đọc từ HBM (GB) của Naive GEMM so với Tiled GEMM.
   <details><summary>Lời giải gợi ý</summary>
   - Naive: mỗi phần tử $C$ đọc $2K = 8192$ `float` → tổng $4096^2 \times 8192 \times 4\text{ B} = 549.8\text{ GB}$!
   - Tiled (`TILE=32`): giảm 32× còn $549.8 / 32 \approx \mathbf{17.18\text{ GB}}$!
   </details>

2. **Tại sao `As[ty][k]` không bị Bank Conflict?**: Khi 32 luồng trong cùng một Warp (`ty` giống nhau, `tx = 0..31`) cùng đọc `As[ty][k]` tại bước `k`, có xảy ra bank conflict không?
   <details><summary>Lời giải gợi ý</summary>
   **Không!** Cả 32 luồng đều đọc **cùng một địa chỉ duy nhất** `As[ty][k]`, nên phần cứng Shared Memory kích hoạt cơ chế **Broadcast** phục vụ trong đúng 1 chu kỳ. Tương tự, `Bs[k][tx]` có `tx = 0..31` đọc 32 bank liên tiếp khác nhau → cũng 0 bank conflict!
   </details>

3. **Ảnh hưởng của `TILE = 64`**: Điều gì xảy ra nếu bạn tăng `TILE` từ 32 lên 64 với `blockDim(64, 64)`?
   <details><summary>Lời giải gợi ý</summary>
   Lỗi launch ngay lập tức! Một Block chứa $64 \times 64 = 4096$ luồng, vượt xa giới hạn phần cứng tối đa **1024 luồng/Block** của CUDA (và 2 mảng `As`, `Bs` cũng chiếm 32 KB). Muốn dùng tile $64 \times 64$ phải dùng kỹ thuật Thread Coarsening (mỗi luồng tính nhiều phần tử).
   </details>

4. **Kiểm chứng bằng CPU / `cuBLAS`**: Tại sao khi kiểm tra độ chính xác của `matmul_tiled` so với CPU, ta cần dùng sai số tương đối `fabs(c_gpu - c_cpu) < 1e-3f` thay vì so sánh bằng tuyệt đối `==`?
   <details><summary>Lời giải gợi ý</summary>
   Phép cộng số dấu phẩy động IEEE 754 không có tính kết hợp ($(a+b)+c \neq a+(b+c)$) và GPU sử dụng lệnh hợp nhất FMA (`fmaf`) chỉ làm tròn một lần thay vì hai lần như `a*b + c` tách rời.
   </details>
