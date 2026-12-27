---
layout: post
title: "Shared Memory, Bank Conflicts, đồng bộ Block và kiểm tra lỗi CUDA"
chapter: '06'
order: 4
lang: vi
categories: [chapter06]
lesson_type: required
excerpt: "Cách khai thác SRAM trên chip nhanh gấp 10 lần DRAM, tránh xung đột 32 bank bằng kỹ thuật padding +1, dùng __syncthreads() an toàn và bắt lỗi CUDA."
---

## Bài toán: Đã đưa dữ liệu vào Shared Memory nhưng hiệu năng vẫn chậm bất thường hoặc sai kết quả ngẫu nhiên

Shared Memory là vùng SRAM trên chip (tốc độ cao gấp ~10 lần Global DRAM) cho phép các luồng trong cùng một block tái sử dụng dữ liệu chung. Nhưng hai lỗi kinh điển thường phá hỏng lợi ích này:
1. **Bank Conflict**: Shared Memory được chia thành **32 bank** rộng 4 byte (32 bit) xếp xen kẽ (phần tử `s[i]` nằm ở bank `i % 32`). Nếu nhiều luồng trong cùng một warp truy cập các địa chỉ *khác nhau* nhưng rơi vào *cùng một bank* (ví dụ đọc theo cột của mảng 2D `tile[32][32]`), phần cứng buộc phải xếp hàng chạy tuần tự — xung đột 32 chiều làm chậm Shared Memory tới **32 lần**!
2. **Race Condition & Deadlock với `__syncthreads()`**: Nếu luồng đọc dữ liệu từ Shared Memory trước khi luồng khác ghi xong, kết quả bị sai; ngược lại, nếu đặt `__syncthreads()` bên trong một nhánh `if` mà chỉ một số luồng đi vào, cả block sẽ treo vĩnh viễn (deadlock).

## Ý tưởng cốt lõi: Padding +1 để lệch bank, đồng bộ ngoài nhánh rẽ và bọc mọi lệnh gọi CUDA

Để xóa sạch xung đột khi đọc cột của mảng 2D `32 x 32`, ta chỉ cần thêm **đúng 1 cột đệm (padding)**: khai báo `__shared__ float tile[32][33];`. Lúc này, hai phần tử cùng cột `tile[r][c]` và `tile[r+1][c]` cách nhau $33 \equiv 1 \pmod{32}$ bank — nên 32 luồng đọc cùng một cột sẽ rơi vào **32 bank hoàn toàn khác nhau**, phục vụ trong đúng **1 chu kỳ**!

![Xung đột Bank trong Shared Memory]({{ site.baseurl }}/public/images/diagrams/svg/06_04_shared_mem_bank_conflicts.svg)

## Mẫu mã chuẩn: Chuyển vị không xung đột & Macro kiểm tra lỗi

```cpp
#define CUDA_CHECK(call) do {                                   \
    cudaError_t err = (call);                                   \
    if (err != cudaSuccess) {                                   \
        fprintf(stderr, "CUDA error %s:%d: %s\n",               \
                __FILE__, __LINE__, cudaGetErrorString(err));   \
        exit(EXIT_FAILURE);                                     \
    }                                                           \
} while (0)

__global__ void transposeNoConflict(const float* in, float* out, int N) {
    __shared__ float tile[32][33]; // +1 cột padding -> 0 bank conflicts!
    int x = blockIdx.x * 32 + threadIdx.x;
    int y = blockIdx.y * 32 + threadIdx.y;
    if (x < N && y < N) tile[threadIdx.y][threadIdx.x] = in[y * N + x];
    __syncthreads(); // MỌI luồng trong block bắt buộc đi qua dòng này

    int ox = blockIdx.y * 32 + threadIdx.x;
    int oy = blockIdx.x * 32 + threadIdx.y;
    if (ox < N && oy < N) out[oy * N + ox] = tile[threadIdx.x][threadIdx.y];
}
```

Đừng quên: lệnh khởi chạy `kernel<<<...>>>` chạy bất đồng bộ nên không trả về mã lỗi trực tiếp — luôn gọi `CUDA_CHECK(cudaGetLastError())` ngay sau khi launch và `CUDA_CHECK(cudaDeviceSynchronize())` khi debug.

## Tự kiểm tra

1. Nếu tất cả 32 luồng trong một warp cùng đọc *chính xác một địa chỉ* `s[0]` trong Shared Memory, có xảy ra bank conflict 32 chiều không? (Gợi ý: cơ chế *broadcast*).
2. Tại sao đặt `__syncthreads()` bên trong `if (x < N)` ở hàm `transposeNoConflict` lại có thể gây treo máy?
