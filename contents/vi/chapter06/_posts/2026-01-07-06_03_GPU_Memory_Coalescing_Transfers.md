---
layout: post
title: "Phân cấp bộ nhớ GPU, Memory Coalescing và truyền dữ liệu Host–Device"
chapter: '06'
order: 3
lang: vi
categories: [chapter06]
lesson_type: required
excerpt: "Tại sao đa số kernel CUDA bị nghẽn ở băng thông bộ nhớ, cơ chế gộp truy cập (coalescing) của warp và cách giảm chi phí truyền qua PCIe."
---

## Memory Coalescing: Vì sao thứ tự đọc quyết định 10× tốc độ GPU?

Bộ nhớ toàn cục (Global Memory / HBM) trên GPU có băng thông lý thuyết khổng lồ (1–3 TB/s), nhưng phần cứng **không bao giờ đọc lẻ 4 byte**. Mọi giao dịch bộ nhớ giữa SM và L2/HBM đều được phục vụ theo từng **sector 32 byte** (tương ứng 4 sector cho một cache line 128 byte).

Khi cả 32 luồng trong cùng một Warp đồng thời thực hiện lệnh đọc 4 byte (`float`):

- **Truy cập hợp nhất (Coalesced, stride = 1)**: 32 luồng đọc 32 số `float` liên tiếp ($32 \times 4 = 128\text{ byte}$). Bộ điều khiển bộ nhớ gộp cả 32 yêu cầu thành đúng **4 sector (128B)** — hiệu suất băng thông đạt **100%**.
- **Truy cập nhảy bước (Strided, ví dụ stride = 32)**: 32 luồng đọc 32 địa chỉ cách nhau 128 byte. Phần cứng phải phát sinh tới **32 giao dịch sector riêng biệt** ($32 \times 32 = 1024\text{ byte}$ truyền từ HBM) chỉ để dùng 128 byte hữu ích — lãng phí **87.5% băng thông** và làm kernel chậm đi gấp **6–10 lần**!

| Mẫu truy cập của 1 Warp (32 × `float` = 128B) | Số sector 32B cần tải | Dữ liệu thực truyền | Hiệu suất băng thông |
|---|---|---|---|
| Liên tiếp `A[tid]` (Stride = 1, căn lề) | **4 sectors** | 128 B | **100%** |
| Lệch địa chỉ `A[tid + 1]` (Unaligned) | 5 sectors | 160 B | 80% |
| Nhảy bước `A[tid * 2]` (Stride = 2) | 8 sectors | 256 B | 50% |
| Nhảy bước `A[tid * 32]` (Đọc theo cột) | **32 sectors** | 1,024 B | **12.5%** |

![Memory Coalescing trên GPU]({{ site.baseurl }}/public/images/diagrams/svg/06_03_gpu_memory_coalescing.svg)

## AoS vs SoA trên GPU: Luật vàng cho cấu trúc dữ liệu

Giống như CPU (Chương 01), nhưng nghiêm trọng hơn gấp bội trên GPU vì 32 luồng thực thi đồng bộ theo Warp:

```cpp
// KÉM (AoS): 32 luồng đọc p[idx].x cách nhau 16 byte (stride = 4 floats) -> chỉ ~25% băng thông!
struct ParticleAoS { float x, y, z, m; };
__global__ void update_aos(ParticleAoS* p, int n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < n) p[i].x += p[i].m * 0.01f;
}

// TỐI ƯU (SoA): 32 luồng đọc x[idx] liền kề nhau (stride = 1) -> 100% coalesced!
struct ParticlesSoA { float *x, *y, *z, *m; };
__global__ void update_soa(ParticlesSoA p, int n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < n) p.x[i] += p.m[i] * 0.01f;
}
```

## Pinned Memory và CUDA Streams: Chồng lấn truyền PCIe với tính toán

Bus PCIe chậm hơn HBM bên trong GPU từ **30 đến 100 lần** (PCIe Gen4 x16 đạt ~25 GB/s so với HBM3 3,350 GB/s). Nếu chương trình chạy tuần tự trên Default Stream (`Stream 0`):

$$\text{H2D toàn bộ} \longrightarrow \text{Chạy Kernel} \longrightarrow \text{D2H toàn bộ}$$

thì các SM tính toán phải ngồi chơi trong suốt thời gian truyền PCIe, và ngược lại, bus PCIe nằm không trong lúc GPU đang tính.

Giải pháp là chia dữ liệu thành $K$ mảnh (chunks) và dùng **nhiều CUDA Streams** kết hợp với **Pinned (Page-Locked) Host Memory** (`cudaMallocHost`):

1. **Pinned Memory (`cudaMallocHost`)**: Khóa vùng RAM Host để hệ điều hành không hoán đổi (swap) ra đĩa, cho phép bộ điều khiển DMA của GPU đọc/ghi trực tiếp qua PCIe với tốc độ gấp ~2× và hỗ trợ `cudaMemcpyAsync` chạy bất đồng bộ thực sự.
2. **Pipeline 3 tầng với Streams**: Khi Stream 0 đang chạy Kernel trên mảnh 0, Stream 1 đồng thời truyền H2D mảnh 1 qua PCIe; khi Stream 0 truyền D2H mảnh 0, Stream 1 chạy Kernel mảnh 1 và Stream 2 truyền H2D mảnh 2. Thời gian tổng có thể giảm tới **2–3×** cho các tác vụ có tỷ lệ truyền tải lớn.

```cpp
// Pipeline chồng lấn H2D / Kernel / D2H với 4 CUDA Streams
const int N_STREAMS = 4;
const int chunk = N / N_STREAMS;
size_t chunk_bytes = chunk * sizeof(float);

float *h_in, *h_out;
CUDA_CHECK(cudaMallocHost(&h_in, N * sizeof(float)));   // Bắt buộc Pinned Memory!
CUDA_CHECK(cudaMallocHost(&h_out, N * sizeof(float)));

cudaStream_t streams[N_STREAMS];
for (int s = 0; s < N_STREAMS; ++s) CUDA_CHECK(cudaStreamCreate(&streams[s]));

for (int s = 0; s < N_STREAMS; ++s) {
    int offset = s * chunk;
    CUDA_CHECK(cudaMemcpyAsync(d_in + offset, h_in + offset, chunk_bytes,
                               cudaMemcpyHostToDevice, streams[s]));
    compute_kernel<<<(chunk + 255) / 256, 256, 0, streams[s]>>>(
        d_in + offset, d_out + offset, chunk);
    CUDA_CHECK(cudaMemcpyAsync(h_out + offset, d_out + offset, chunk_bytes,
                               cudaMemcpyDeviceToHost, streams[s]));
}
CUDA_CHECK(cudaDeviceSynchronize());
for (int s = 0; s < N_STREAMS; ++s) CUDA_CHECK(cudaStreamDestroy(streams[s]));
```

## Những cạm bẫy thường gặp

- **Gọi `cudaMemcpyAsync` với `malloc` thường**: Nếu bộ nhớ Host không được cấp phát bằng `cudaMallocHost` (pageable memory), `cudaMemcpyAsync` sẽ **âm thầm biến thành đồng bộ (blocking)** và toàn bộ các Stream bị tuần tự hóa!
- **Dùng chung Default Stream (`stream 0`)**: Trên chế độ legacy mặc định, mọi thao tác trên Stream 0 tự động đồng bộ với tất cả các Stream khác, phá vỡ hoàn toàn khả năng chồng lấn.
- **Lạm dụng cấp phát Pinned Memory**: Vì Pinned Memory không thể bị hệ điều hành swap, cấp phát quá lớn (ví dụ >50% RAM máy) sẽ làm suy giảm hiệu năng toàn hệ thống.

## Bài tập

1. **Tính số sector truy cập**: Một Warp 32 luồng đọc mảng `double` (8 byte/phần tử) liên tiếp `d[tid]`. Tổng cộng cần bao nhiêu byte và bao nhiêu sector 32 byte?
   <details><summary>Lời giải gợi ý</summary>
   $32 \times 8 = 256\text{ byte}$. Nếu căn lề 32 byte, bộ điều khiển tải đúng $256 / 32 = 8$ sector (hiệu suất 100%).
   </details>

2. **Ước lượng tăng tốc từ CUDA Streams**: Giả sử toàn bộ dữ liệu tốn $T_{\text{H2D}} = 10\text{ ms}$, $T_{\text{kernel}} = 10\text{ ms}$, $T_{\text{D2H}} = 10\text{ ms}$. So sánh tổng thời gian chạy tuần tự (1 stream) với chạy chồng lấn bằng 4 streams (chia 4 mảnh đều nhau, bỏ qua overhead khởi chạy).
   <details><summary>Lời giải gợi ý</summary>
   - Tuần tự: $10 + 10 + 10 = 30\text{ ms}$.
   - 4 streams (mỗi mảnh tốn $2.5\text{ ms}$ cho mỗi pha H2D, Kernel, D2H): tổng số nhịp pipeline là $4 + 2 = 6$ nhịp $\Rightarrow 6 \times 2.5 = 15\text{ ms}$ (tăng tốc **2.0×**).
   </details>

3. **Sửa lỗi Coalescing cho ma trận**: Trong kernel duyệt ma trận $A[H][W]$ lưu Row-Major, lập trình viên viết `int row = blockIdx.x * blockDim.x + threadIdx.x; int col = blockIdx.y * blockDim.y + threadIdx.y;`. Hãy chỉ ra lỗi nghiêm trọng về băng thông và sửa lại.
   <details><summary>Lời giải gợi ý</summary>
   `threadIdx.x` chạy liên tiếp trong cùng một Warp, nên gán `row` theo `threadIdx.x` khiến 32 luồng trong Warp đọc cùng một cột trên 32 hàng khác nhau (stride = $W$, uncoalesced!). Phải đảo lại: `col` theo `threadIdx.x` và `row` theo `threadIdx.y`.
   </details>

4. **Chẩn đoán trên Nsight Systems**: Nếu bạn mở timeline trong `nsys` và thấy H2D, Kernel, D2H trên 4 Stream vẫn xếp hàng nối đuôi nhau thay vì xếp chồng theo chiều dọc, hãy nêu 2 nguyên nhân hàng đầu cần kiểm tra ngay.
   <details><summary>Lời giải gợi ý</summary>
   (1) Quên dùng `cudaMallocHost` (đang dùng `malloc`/`std::vector` pageable nên `cudaMemcpyAsync` bị chặn đồng bộ); (2) Có một lời gọi vô tình rơi vào Default Stream 0 hoặc `cudaDeviceSynchronize()` nằm bên trong vòng lặp `for (int s = ...)`.
   </details>
