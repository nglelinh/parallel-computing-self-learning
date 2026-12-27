---
layout: post
title: "Kernel CUDA đầu tiên: Tính tổng từng hàng ma trận"
chapter: '06'
order: 2
lang: vi
categories: [chapter06]
lesson_type: required
excerpt: "Viết hoàn chỉnh chương trình CUDA đầu tiên: ánh xạ chỉ số luồng toàn cục, kiểm tra biên an toàn và quy trình cấp phát–sao chép–khởi chạy kernel."
---

## Vòng đời 5 bước của một chương trình CUDA C++

Trong hệ thống máy tính phổ thông, CPU (Host) và GPU (Device) có hai không gian bộ nhớ vật lý tách biệt nối qua bus PCIe (16–64 GB/s). Một kernel GPU không thể đọc trực tiếp con trỏ nằm trên RAM của CPU nếu không có bước sao chép hoặc quản lý bộ nhớ thống nhất. Do đó, mọi chương trình CUDA tường minh đều tuân theo vòng đời 5 bước chuẩn:

1. **Cấp phát bộ nhớ thiết bị** trên VRAM GPU bằng `cudaMalloc(&d_ptr, bytes)`.
2. **Sao chép dữ liệu đầu vào (H2D)** từ Host sang Device bằng `cudaMemcpy(..., cudaMemcpyHostToDevice)`.
3. **Khởi chạy kernel bất đồng bộ** bằng cú pháp `my_kernel<<<grid, block>>>(...)`. Lưu ý: lời gọi kernel **trả về ngay lập tức trên CPU** trong khi GPU vẫn đang tính!
4. **Đồng bộ & sao chép kết quả (D2H)** về Host bằng `cudaMemcpy(..., cudaMemcpyDeviceToHost)` (hàm đồng bộ này tự động chờ kernel hoàn tất; nếu chỉ đo thời gian hoặc dùng Unified Memory thì phải gọi `cudaDeviceSynchronize()`).
5. **Giải phóng tài nguyên** bằng `cudaFree(d_ptr)`.

![Ánh xạ luồng CUDA tính tổng hàng ma trận]({{ site.baseurl }}/public/images/diagrams/svg/06_02_cuda_row_sum_mapping.svg)

## Kiểm tra lỗi bắt buộc (`CUDA_CHECK`) và mẫu Grid-Stride Loop

Các lệnh gọi CUDA không ném ngoại lệ C++ khi gặp lỗi (ví dụ tràn VRAM, cấu hình `blockDim > 1024`, hay truy cập ngoài mảng). Nếu không kiểm tra mã trả về `cudaError_t`, chương trình sẽ chạy tiếp với dữ liệu rác toàn số `0` mà không báo gì. Hãy luôn bọc mọi lời gọi CUDA bằng macro sau:

```cpp
#include <cstdio>
#include <cstdlib>
#include <cuda_runtime.h>

#define CUDA_CHECK(call) do {                                            \
    cudaError_t err = (call);                                            \
    if (err != cudaSuccess) {                                            \
        fprintf(stderr, "CUDA error %s:%d: %s\n",                        \
                __FILE__, __LINE__, cudaGetErrorString(err));            \
        exit(EXIT_FAILURE);                                              \
    }                                                                    \
} while (0)
```

### Kernel hoàn chỉnh: Tổng từng hàng ma trận & Mẫu Grid-Stride Loop

Giả sử ta có ma trận $A$ kích thước $M \times N$ lưu theo thứ tự hàng (Row-Major). Cách đơn giản nhất là gán **một luồng tính tổng một hàng**. Đồng thời, thay vì giả định số luồng luôn lớn hơn $M$, kỹ thuật **Grid-Stride Loop** giúp kernel hoạt động đúng với mọi kích thước $M$ bất kể cấu hình Grid:

```cpp
// Mỗi luồng xử lý 1 (hoặc nhiều) hàng theo bước nhảy tổng số luồng toàn Grid
__global__ void row_sums_kernel(const float* __restrict__ A,
                                float* __restrict__ out,
                                int M, int N) {
    int stride = gridDim.x * blockDim.x;
    for (int row = blockIdx.x * blockDim.x + threadIdx.x; row < M; row += stride) {
        float sum = 0.0f;
        const float* row_ptr = A + (size_t)row * N;
        for (int col = 0; col < N; ++col) {
            sum += row_ptr[col];
        }
        out[row] = sum;
    }
}

int main() {
    const int M = 4096, N = 1024;
    size_t bytes_A = (size_t)M * N * sizeof(float);
    size_t bytes_out = (size_t)M * sizeof(float);

    float* h_A = (float*)malloc(bytes_A);
    float* h_out = (float*)malloc(bytes_out);
    for (size_t i = 0; i < (size_t)M * N; ++i) h_A[i] = 1.0f;

    float *d_A = nullptr, *d_out = nullptr;
    CUDA_CHECK(cudaMalloc(&d_A, bytes_A));
    CUDA_CHECK(cudaMalloc(&d_out, bytes_out));
    CUDA_CHECK(cudaMemcpy(d_A, h_A, bytes_A, cudaMemcpyHostToDevice));

    int threads = 256;
    int blocks = (M + threads - 1) / threads;
    row_sums_kernel<<<blocks, threads>>>(d_A, d_out, M, N);
    CUDA_CHECK(cudaGetLastError());       // Bắt lỗi cấu hình launch
    CUDA_CHECK(cudaDeviceSynchronize());  // Bắt lỗi thực thi bên trong kernel

    CUDA_CHECK(cudaMemcpy(h_out, d_out, bytes_out, cudaMemcpyDeviceToHost));
    printf("Row 0 sum = %.1f (expected %.1f)\n", h_out[0], (float)N);

    CUDA_CHECK(cudaFree(d_A));
    CUDA_CHECK(cudaFree(d_out));
    free(h_A); free(h_out);
    return 0;
}
```

## Unified Memory (`cudaMallocManaged`) và `cudaMemPrefetchAsync`

Từ kiến trúc Pascal trở đi, CUDA hỗ trợ **Unified Memory**: cấp phát một con trỏ duy nhất bằng `cudaMallocManaged(&ptr, bytes)` dùng chung cho cả CPU và GPU. Trình điều khiển tự động di chuyển trang nhớ (page migration) theo yêu cầu (on-demand page faults).

Tuy nhiên, nếu để GPU tự phát sinh hàng nghìn page fault khi mới vào kernel, thời gian chạy có thể chậm gấp **3–10 lần** so với `cudaMemcpy` tường minh! Cách khắc phục chuẩn công nghiệp là gọi **`cudaMemPrefetchAsync`** để chủ động đẩy dữ liệu sang VRAM trước khi khởi chạy kernel:

```cpp
int device = 0;
CUDA_CHECK(cudaGetDevice(&device));

float *u_A, *u_out;
CUDA_CHECK(cudaMallocManaged(&u_A, bytes_A));
CUDA_CHECK(cudaMallocManaged(&u_out, bytes_out));
// Khởi tạo trên CPU...

// Đẩy trước toàn bộ mảng sang VRAM GPU — loại bỏ page fault!
CUDA_CHECK(cudaMemPrefetchAsync(u_A, bytes_A, device));
CUDA_CHECK(cudaMemPrefetchAsync(u_out, bytes_out, device));

row_sums_kernel<<<blocks, threads>>>(u_A, u_out, M, N);
CUDA_CHECK(cudaDeviceSynchronize());

// Kéo kết quả về CPU trước khi đọc
CUDA_CHECK(cudaMemPrefetchAsync(u_out, bytes_out, cudaCpuDeviceId));
CUDA_CHECK(cudaDeviceSynchronize());
```

| Phương pháp quản lý bộ nhớ | Ưu điểm | Nhược điểm / Lưu ý hiệu năng |
|---|---|---|
| `cudaMalloc` + `cudaMemcpy` | Kiểm soát tuyệt đối thời điểm truyền, dễ tối ưu Streams | Mã dài hơn, phải quản lý hai con trỏ `h_` và `d_` |
| `cudaMallocManaged` (không Prefetch) | Mã cực gọn, hỗ trợ cấu trúc con trỏ phức tạp (cây, danh sách liên kết) | Page fault trên GPU làm giảm băng thông mạnh |
| `cudaMallocManaged` + `cudaMemPrefetchAsync` | Vừa gọn mã vừa đạt hiệu năng tiệm cận `cudaMemcpy` | Cần chỉ định đúng `device` ID và `cudaCpuDeviceId` |

## Đo thời gian chính xác trên GPU bằng CUDA Events

Không bao giờ dùng `std::chrono::high_resolution_clock` bọc quanh lời gọi `kernel<<<...>>>()` mà quên `cudaDeviceSynchronize()`, vì bạn sẽ chỉ đo được ~5 µs thời gian CPU gửi lệnh launch thay vì thời gian GPU tính thật! Cách chuẩn nhất là dùng `cudaEvent_t` đo trực tiếp trên dòng thời gian của GPU:

```cpp
cudaEvent_t start, stop;
CUDA_CHECK(cudaEventCreate(&start));
CUDA_CHECK(cudaEventCreate(&stop));
CUDA_CHECK(cudaEventRecord(start));
row_sums_kernel<<<blocks, threads>>>(d_A, d_out, M, N);
CUDA_CHECK(cudaEventRecord(stop));
CUDA_CHECK(cudaEventSynchronize(stop));
float ms = 0.0f;
CUDA_CHECK(cudaEventElapsedTime(&ms, start, stop));
```

## Những cạm bẫy thường gặp

- **Phân tích hiệu năng của `row_sums_kernel` ở trên**: Khi luồng `row` đọc `A[row * N + col]` và luồng `row + 1` đọc `A[(row+1) * N + col]` ở cùng bước `col`, hai luồng kề nhau trong Warp đang đọc cách nhau tới $N$ phần tử (strided access) — gây lãng phí băng thông (ta sẽ giải quyết triệt để bằng Coalescing ở bài `06_03` và Warp Reduction ở bài `07_01`).
- **Biên dịch thiếu kiến trúc đích**: Khi biên dịch bằng `nvcc`, hãy chỉ rõ cờ kiến trúc GPU của bạn, ví dụ `nvcc -O3 -arch=sm_80 row_sums.cu -o row_sums`, để trình biên dịch phát sinh mã máy tối ưu nhất thay vì kiến trúc mặc định cũ.

## Bài tập

1. **Vector Addition hoàn chỉnh**: Viết chương trình CUDA C++ cộng hai vector $C[i] = A[i] + B[i]$ với $N = 10^7$ phần tử `float`, dùng Grid-Stride Loop, macro `CUDA_CHECK`, và tính băng thông hiệu dụng (GB/s) từ `cudaEventElapsedTime`.
   <details><summary>Lời giải gợi ý</summary>
   Mỗi phần tử đọc 2 `float` (`A[i]`, `B[i]`) và ghi 1 `float` (`C[i]`), tổng lượng dữ liệu truyền là $3 \times 4 \times N = 120\text{ MB}$. Băng thông hiệu dụng $\text{BW} = \frac{3 \times 4 \times N}{\text{ms} \times 10^6}\text{ GB/s}$.
   </details>

2. **Bắt lỗi bất đồng bộ**: Giải thích tại sao cần gọi **cả** `cudaGetLastError()` ngay sau launch **và** `cudaDeviceSynchronize()` sau đó.
   <details><summary>Lời giải gợi ý</summary>
   `cudaGetLastError()` bắt lỗi đồng bộ ngay tại thời điểm khởi chạy (như `blockDim.x = 2048` vượt giới hạn phần cứng). `cudaDeviceSynchronize()` chờ GPU chạy xong và trả về lỗi bất đồng bộ phát sinh bên trong kernel (như truy cập ngoài mảng).
   </details>

3. **Tại sao `row_sums_kernel` bị chậm khi $M$ nhỏ và $N$ rất lớn?**: Giả sử ma trận chỉ có $M = 16$ hàng nhưng $N = 10^6$ cột. Điều gì xảy ra với độ phủ SM?
   <details><summary>Lời giải gợi ý</summary>
   Chỉ có 16 luồng hoạt động (chưa đầy 1 Warp trên 1 SM duy nhất!), bỏ hoang hơn 99% số SM của GPU. Với ma trận ít hàng, nhiều cột, ta phải gán **1 Block cho mỗi hàng** và dùng Parallel Reduction theo chiều cột (Chương 07).
   </details>

4. **Chuyển đổi sang Unified Memory**: Thay thế cặp `cudaMalloc`/`cudaMemcpy` trong ví dụ `row_sums_kernel` bằng `cudaMallocManaged` + `cudaMemPrefetchAsync`. Khi nào bạn vẫn nên ưu tiên dùng `cudaMemcpy` tường minh?
   <details><summary>Lời giải gợi ý</summary>
   Ưu tiên `cudaMemcpyAsync` với Pinned Memory khi cần xây dựng pipeline nhiều CUDA Streams chồng lấn truyền tải H2D/D2H với tính toán, hoặc khi chạy trên các hệ thống Windows/WSL cũ không hỗ trợ đầy đủ page migration phần cứng.
   </details>
