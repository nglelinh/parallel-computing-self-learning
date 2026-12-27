---
layout: post
title: "Parallel Reduction: Cây rút gọn song song trên GPU"
chapter: '07'
order: 1
lang: vi
categories: [chapter07]
lesson_type: required
excerpt: "Từ vòng lặp cộng tuần tự O(N) đến cây rút gọn O(log N) trên GPU: vì sao phải đổi từ interleaved sang sequential addressing và dùng warp shuffle."
---

## Bài toán Rút gọn Song song (Parallel Reduction)

Tính tổng (hoặc `min`, `max`, `dot product`) của một mảng $N$ phần tử — ví dụ chuẩn hóa Softmax hay tính hàm mất mát trên hàng chục triệu phần tử — là bài toán **memory-bandwidth bound** điển hình: mỗi phần tử chỉ tốn đúng 1 phép cộng sau khi đọc từ HBM. Vì vậy, mục tiêu của kỹ sư CUDA là đẩy băng thông hiệu dụng của kernel Reduction lên sát ngưỡng **85–95% băng thông HBM phần cứng**.

Cách tiếp cận cây nhị phân giảm độ sâu từ $O(N)$ bước xuống $O(\log_2 N)$ bước, nhưng nếu cài đặt ngây thơ trên GPU, hiệu năng chỉ đạt chưa tới **5%** sức mạnh thực tế. Dưới đây là **bậc thang 6 bước tối ưu kinh điển của CUDA Reduction** (từ kinh điển của Mark Harris đến Warp Shuffle hiện đại).

![Cây rút gọn song song Sequential Addressing]({{ site.baseurl }}/public/images/diagrams/svg/07_01_gpu_reduction_tree.svg)

{% include reel.html src="gpu-reduction.mp4" caption="Video minh họa: Cây rút gọn song song Sequential Addressing trên GPU." %}

## Bậc thang tối ưu hóa Reduction trên GPU

| Phiên bản | Kỹ thuật cải tiến chính | Nút cổ chai được tháo gỡ | Băng thông tương đối |
|---|---|---|---|
| **V1. Interleaved + `%`** | `if (tid % (2*s) == 0)` | (Bản gốc) Phân kỳ Warp nặng + phép chia `%` cực chậm | 1.0× (~5% peak) |
| **V2. Contiguous Index** | `int idx = 2 * s * tid;` | Bỏ phân kỳ nội Warp, nhưng sinh **Shared Bank Conflicts** | ~2.2× |
| **V3. Sequential Addressing** | `for (s = blockDim.x/2; s > 0; s >>= 1)` | Loại bỏ hoàn toàn **Bank Conflicts** + giữ Warp hoạt động gọn | ~4.0× |
| **V4. First Add During Load** | Mỗi luồng cộng sẵn 2+ phần tử khi nạp từ Global | Giảm một nửa số Block, tránh 50% luồng nhàn rỗi ở vòng 1 | ~7.5× |
| **V5. Warp Shuffle (`__shfl_down_sync`)** | Thay 32 luồng cuối bằng trao đổi trực tiếp giữa thanh ghi | Bỏ Shared Memory & `__syncthreads()` cho 5 bước cuối cùng! | **~12–15×** |
| **V6. Grid-Stride + Vectorized `float4`** | Mỗi luồng nạp 4 `float` (128-bit `LDG.E.128`) theo vòng lặp Grid-Stride | Bão hòa hoàn toàn băng thông HBM (**85–95% peak**) | **~16–20×** |

## Warp Shuffle (`__shfl_down_sync`): Rút gọn ngay trong thanh ghi

Từ kiến trúc Kepler trở đi, các luồng trong cùng một Warp (32 luồng) có thể đọc trực tiếp thanh ghi của nhau trong **1–2 chu kỳ** bằng lệnh `__shfl_down_sync(mask, val, delta)` mà **không cần ghi ra Shared Memory và không cần `__syncthreads()`**:

```cpp
// Rút gọn 32 luồng trong 1 Warp chỉ dùng thanh ghi (0 Shared Memory, 0 barrier!)
__device__ __forceinline__ float warp_reduce_sum(float val) {
    unsigned mask = 0xffffffff;
    for (int offset = 16; offset > 0; offset >>= 1) {
        val += __shfl_down_sync(mask, val, offset);
    }
    return val; // Làn 0 của mỗi Warp giữ tổng của cả 32 luồng
}
```

### Kernel Reduction hiện đại (Grid-Stride + Warp Shuffle hai tầng)

Kết hợp Grid-Stride Loop, một đợt `warp_reduce_sum` cho từng Warp, ghi đúng 1 kết quả mỗi Warp vào mảng nhỏ `shared[32]`, rồi dùng Warp 0 gọi `warp_reduce_sum` lần cuối:

```cpp
__global__ void reduce_sum_modern(const float* __restrict__ in,
                                  float* __restrict__ out,
                                  int N) {
    // 1. Grid-stride accumulation ngay trong thanh ghi cục bộ
    float sum = 0.0f;
    int idx = blockIdx.x * blockDim.x + threadIdx.x;
    int stride = gridDim.x * blockDim.x;
    for (int i = idx; i < N; i += stride) {
        sum += in[i];
    }

    // 2. Rút gọn mức Warp lần 1 (trong thanh ghi)
    sum = warp_reduce_sum(sum);

    // 3. Mỗi Warp ghi 1 giá trị vào Shared Memory (tối đa 32 Warps / Block)
    __shared__ float warp_sums[32];
    int lane = threadIdx.x & 31;
    int wid  = threadIdx.x >> 5;
    if (lane == 0) warp_sums[wid] = sum;
    __syncthreads();

    // 4. Warp 0 rút gọn tổng của tất cả các Warp trong Block
    int num_warps = (blockDim.x + 31) >> 5;
    sum = (threadIdx.x < num_warps) ? warp_sums[lane] : 0.0f;
    if (wid == 0) {
        sum = warp_reduce_sum(sum);
        if (lane == 0) atomicAdd(out, sum); // Chỉ 1 atomicAdd cho cả Block!
    }
}
```

> **Tại sao `atomicAdd` cuối cùng lại nhanh?** Nếu gọi `atomicAdd` trên từng phần tử (hàng triệu lần), tắc nghẽn nguyên tử làm GPU đứng hình. Nhưng khi mỗi Block đã rút gọn hàng chục nghìn phần tử xuống đúng **1 số duy nhất**, toàn bộ GPU chỉ thực hiện vài trăm lệnh `atomicAdd` — chi phí gần như bằng 0!

## Những cạm bẫy thường gặp

- **Quên khởi tạo phần tử thừa bằng phần tử đơn vị (identity)**: Khi `threadIdx.x >= num_warps` ở bước 4, bắt buộc gán `0.0f` cho phép cộng (hoặc `-INFINITY` cho `max`, `+INFINITY` cho `min`). Nếu để rác chưa khởi tạo, kết quả Warp Shuffle sẽ sai hoàn toàn.
- **Dùng sai `mask` trong `__shfl_down_sync`**: Trên kiến trúc Volta+ (Independent Thread Scheduling), mọi luồng tham gia mask `0xffffffff` phải cùng đi tới lệnh shuffle; không gọi `warp_reduce_sum` bên trong nhánh `if (idx < N)` khi `N` không chia hết cho 32! (Trong mã trên, vòng lặp `for` đảm bảo mọi luồng trong Warp đều thoát ra và gọi `warp_reduce_sum` đồng loạt.)

## Bài tập

1. **Đếm số giao dịch Shared Memory**: Với `blockDim.x = 256` (8 warps), so sánh số lượt đọc/ghi Shared Memory và số lần `__syncthreads()` giữa Sequential Addressing truyền thống (8 bước trong Shared Memory) và phiên bản Warp Shuffle 2 tầng ở trên.
   <details><summary>Lời giải gợi ý</summary>
   - Sequential Addressing: cần 8 lần `__syncthreads()` và hàng trăm lượt đọc/ghi Shared Memory (256 + 128 + 64 + ...).
   - Warp Shuffle 2 tầng: chỉ cần **1 lần `__syncthreads()`** duy nhất và chỉ **8 lượt ghi + 8 lượt đọc** Shared Memory!
   </details>

2. **Chuyển sang `reduce_max`**: Chỉnh sửa `warp_reduce_sum` và `reduce_sum_modern` để tìm giá trị lớn nhất `max` của mảng `float` (bao gồm cả số âm).
   <details><summary>Lời giải gợi ý</summary>
   Khởi tạo `float best = -INFINITY;`, thay `+=` bằng `best = fmaxf(best, ...)`, và gán phần tử đệm ngoài `num_warps` bằng `-INFINITY`.
   </details>

3. **Tăng tốc bằng đọc vector 128-bit (`float4`)**: Tại sao đọc 4 số `float` một lúc qua `reinterpret_cast<const float4*>(in)[i]` lại giúp cải thiện băng thông hơn nữa?
   <details><summary>Lời giải gợi ý</summary>
   Giảm 4× số lượng lệnh nạp (`LDG.E.128` thay vì 4 lệnh `LDG.E.32`), giảm áp lực lên Warp Scheduler và bộ phát lệnh (Instruction Issue) để đạt sát băng thông đỉnh HBM.
   </details>

4. **Lỗi ẩn khi gọi `warp_reduce_sum` trong `if (idx < N)`**: Điều gì xảy ra nếu mảng có $N = 100$ phần tử và bạn bọc `warp_reduce_sum` bên trong `if (idx < N)`?
   <details><summary>Lời giải gợi ý</summary>
   Warp thứ 4 (chỉ số 96..127) chỉ có 4 luồng thỏa mãn `idx < 100`. Nếu truyền mặt nạ `0xffffffff`, phần cứng Volta+ sẽ chờ 28 luồng kia không bao giờ tới → hành vi không xác định (UB) hoặc deadlock. Phải để `if (idx < N)` chỉ bọc lệnh nạp giá trị, còn mọi luồng đều gọi `warp_reduce_sum` (luồng dư mang giá trị `0.0f`).
   </details>
