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

## Shared Memory: Bộ nhớ đệm lập trình được ngay trên SM

**Shared Memory (`__shared__`)** là vùng SRAM nằm trực tiếp trên từng SM với độ trễ chỉ ~20–30 chu kỳ (nhanh gấp **15–20×** so với HBM Global Memory) và băng thông tổng hợp lên tới **10–20 TB/s**. Khác với L1 Cache do phần cứng tự quản lý, lập trình viên kiểm soát hoàn toàn những gì được nạp vào Shared Memory — biến nó thành vũ khí tối thượng cho hai mục đích:

1. **Tái sử dụng dữ liệu giữa các luồng trong cùng Block** (ví dụ Tiled GEMM ở Chương 08, Stencil ở Chương 07).
2. **Chuyển đổi mẫu truy cập không hợp nhất thành hợp nhất** (ví dụ chuyển vị ma trận — Matrix Transpose).

## Kiến trúc 32 Bank và Xung đột Bank (Bank Conflicts)

Để phục vụ cả 32 luồng của một Warp trong **đúng 1 chu kỳ**, phần cứng chia Shared Memory thành **32 mô-đun độc lập (Banks)** có độ rộng mỗi bank là **4 byte (32 bit)**. Từ nhớ 4 byte ở vị trí `word_idx` thuộc về bank:

$$\text{bank\_id} = \text{word\_idx} \bmod 32 = \left\lfloor \frac{\text{byte\_addr}}{4} \right\rfloor \bmod 32$$

- **0 xung đột (1 chu kỳ)**: 32 luồng truy cập vào 32 bank khác nhau, **hoặc** nhiều luồng đọc cùng một địa chỉ chính xác (phần cứng phát quảng bá — **broadcast** trong 1 chu kỳ).
- **$k$-way Bank Conflict ($k$ chu kỳ)**: Nếu có $k$ luồng trong cùng một Warp truy cập vào **$k$ địa chỉ khác nhau nhưng rơi vào cùng một bank**, phần cứng buộc phải tuần tự hóa thành $k$ giao dịch nối tiếp! Trường hợp tệ nhất là **32-way bank conflict** (stride = 32 `float`), làm Shared Memory chậm đi đúng 32 lần.

![Xung đột Bank trong Shared Memory]({{ site.baseurl }}/public/images/diagrams/svg/06_04_shared_mem_bank_conflicts.svg)

## Nghiên cứu điển hình: Chuyển vị ma trận (Naive vs Shared vs `+1` Padding)

Xét bài toán chuyển vị ma trận vuông $B = A^T$ kích thước $N \times N$:

1. **Phiên bản 1 (Naive Global Memory)**: Đọc $A[\text{row}][col]$ hợp nhất (coalesced), nhưng ghi $B[\text{col}][\text{row}]$ nhảy bước $N$ (uncoalesced!) → chỉ đạt ~15–25% băng thông HBM.
2. **Phiên bản 2 (Shared Memory Tile `float tile[32][32]`)**: Nạp khối $32 \times 32$ từ $A$ vào `tile` (đọc Global coalesced), gọi `__syncthreads()`, rồi đọc theo cột `tile[threadIdx.x][threadIdx.y]` để ghi ra $B$ (ghi Global coalesced!). Tuy nhiên, vì mỗi hàng của `tile` rộng đúng 32 `float`, mọi phần tử trong cùng một cột `tile[0..31][c]` đều rơi vào **cùng Bank `c`** → sinh ra **32-way bank conflict**!
3. **Phiên bản 3 (`+1` Padding Trick: `float tile[32][33]`)**: Chỉ cần thêm **đúng 1 cột đệm** (`TILE + 1 = 33`), hàng kế tiếp sẽ dịch sang 1 bank mới:
   $$\text{bank}(\text{tile}[r][c]) = (33r + c) \bmod 32 = (r + c) \bmod 32$$
   Khi $r$ chạy từ $0$ đến $31$ với $c$ cố định, $(r + c) \bmod 32$ quét trọn vẹn 32 bank khác nhau → **0 bank conflict**!

```cpp
constexpr int TILE = 32;

// TỐI ƯU: Chuyển vị ma trận 100% Coalesced Global + 0 Bank Conflict Shared Memory
__global__ void transpose_padded(const float* __restrict__ A,
                                 float* __restrict__ B,
                                 int N) {
    // +1 cột đệm giúp loại bỏ hoàn toàn 32-way bank conflict khi đọc theo cột!
    __shared__ float tile[TILE][TILE + 1];

    int x = blockIdx.x * TILE + threadIdx.x;
    int y = blockIdx.y * TILE + threadIdx.y;

    // 1. Đọc Global Memory hợp nhất theo hàng -> ghi vào Shared Memory
    if (x < N && y < N) {
        tile[threadIdx.y][threadIdx.x] = A[y * N + x];
    }
    __syncthreads(); // Chờ toàn bộ Block nạp xong tile

    // 2. Đảo tọa độ Block để ghi Global Memory hợp nhất theo hàng của B
    int bx = blockIdx.y * TILE + threadIdx.x;
    int by = blockIdx.x * TILE + threadIdx.y;
    if (bx < N && by < N) {
        B[by * N + bx] = tile[threadIdx.x][threadIdx.y]; // 0 bank conflicts!
    }
}
```

| Phiên bản Matrix Transpose ($4096 \times 4096$) | Đọc Global | Ghi Global | Shared Bank Conflicts | Hiệu suất băng thông thực tế |
|---|---|---|---|---|
| 1. Naive Global | Coalesced | Strided (kém) | Không dùng | ~20–30% peak HBM |
| 2. Shared `tile[32][32]` | Coalesced | Coalesced | **32-way conflict** | ~65–75% peak HBM |
| 3. Shared `tile[32][33]` (`+1` pad) | Coalesced | Coalesced | **0 conflicts** | **~85–92% peak HBM** |

## Đồng bộ hóa `__syncthreads()` và bẫy Deadlock

`__syncthreads()` là rào cản (barrier) ở mức Block đảm bảo hai điều: (a) mọi luồng trong Block đã chạm tới dòng lệnh này, và (b) mọi ghi vào Shared/Global Memory trước rào cản đã hiển thị với các luồng khác trong Block.

**Quy tắc tuyệt đối**: Không bao giờ đặt `__syncthreads()` bên trong một nhánh `if` mà chỉ một phần luồng của Block đi vào — nếu không các luồng đi vào nhánh `if` sẽ chờ vĩnh viễn (treo cứng GPU / **Deadlock**)!

```cpp
// NGUY HIỂM: DEADLOCK nếu N không chia hết cho blockDim.x!
if (x < N && y < N) {
    tile[ty][tx] = A[y * N + x];
    __syncthreads(); // Luồng biên (x >= N) không bao giờ tới đây -> TREO!
}

// ĐÚNG: Đưa __syncthreads() ra ngoài khối if
if (x < N && y < N) {
    tile[ty][tx] = A[y * N + x];
}
__syncthreads();
```

## Bài tập

1. **Tính bậc xung đột Bank**: Một Warp đọc `s[threadIdx.x * s_stride]` với `float s[1024]`. Xác định bậc bank conflict cho các trường hợp `s_stride = 1, 2, 3, 16, 32`.
   <details><summary>Lời giải gợi ý</summary>
   Bậc xung đột bằng $\gcd(\text{s\_stride}, 32)$: với `1` → 1 (0 conflict); `2` → 2-way; `3` → 1 (0 conflict vì $\gcd(3,32)=1$); `16` → 16-way; `32` → 32-way.
   </details>

2. **Chứng minh công thức `+1` padding**: Với `__shared__ float tile[32][33]`, hãy chứng minh rằng hai phần tử `tile[r1][c]` và `tile[r2][c]` với $0 \le r_1 < r_2 < 32$ không bao giờ cùng bank.
   <details><summary>Lời giải gợi ý</summary>
   $\text{bank}(r_1, c) = (33 r_1 + c) \bmod 32 = (r_1 + c) \bmod 32$. Nếu hai phần tử cùng bank thì $r_1 + c \equiv r_2 + c \pmod{32} \Rightarrow r_2 - r_1 \equiv 0 \pmod{32}$, vô lý vì $0 < r_2 - r_1 < 32$.
   </details>

3. **Tác động của `+1` padding đến dung lượng Shared Memory**: Mảng `tile[32][33]` tốn thêm bao nhiêu byte so với `tile[32][32]`? Có làm giảm Occupancy không?
   <details><summary>Lời giải gợi ý</summary>
   Chỉ tốn thêm $32 \times 4 = 128\text{ byte}$ (4,224 B so với 4,096 B, tức +3.1%) — gần như không ảnh hưởng tới số Block thường trú trên SM, trong khi đổi lại loại bỏ hoàn toàn 32-way bank conflict.
   </details>

4. **Shared Memory động (`extern __shared__`)**: Viết lại khai báo `tile` để kích thước Shared Memory có thể truyền động tại thời điểm gọi kernel `<<<grid, block, shared_bytes>>>`.
   <details><summary>Lời giải gợi ý</summary>
   Khai báo `extern __shared__ float tile[];` trong kernel, tính chỉ số 1D `tile[ty * (TILE + 1) + tx]`, và truyền `TILE * (TILE + 1) * sizeof(float)` vào tham số thứ 3 của `<<<grid, block, shared_bytes>>>`.
   </details>
