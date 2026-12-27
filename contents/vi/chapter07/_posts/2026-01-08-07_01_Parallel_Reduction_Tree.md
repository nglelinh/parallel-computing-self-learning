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

## Làm sao cộng 10 triệu phần tử trên GPU mà không nghẽn cổ chai ở 1 biến tổng?

Cộng một mảng $N$ phần tử trên CPU chỉ tốn một vòng lặp `for`. Nhưng trên GPU, nếu để hàng triệu luồng cùng cộng vào một biến tổng bằng `atomicAdd`, tất cả sẽ xếp hàng chờ nhau tuần tự — chậm hơn cả CPU. Ngược lại, nếu chỉ dùng 1 luồng GPU để cộng, ta bỏ phí 99.99% phần cứng.

## Rút gọn theo cây nhị phân + đánh chỉ số liên tiếp (Sequential Addressing)

Phép cộng có tính kết hợp, nên ta ghép từng cặp phần tử cộng song song theo dạng **cây nhị phân**: sau mỗi bước số phần tử giảm một nửa, chỉ mất $\lceil \log_2 N \rceil$ bước thay vì $N$ bước.

Tuy nhiên, cách ghép cặp quyết định tốc độ thực tế trên phần cứng GPU:
- **Cách ngây thơ (Interleaved)**: `if (tid % (2*s) == 0) sdata[tid] += sdata[tid + s];` — vừa gây **warp divergence** (luồng chẵn chạy, luồng lẻ nghỉ trong cùng một warp), vừa gây **bank conflict** khi `s` tăng lên.
- **Cách chuẩn (Sequential Addressing)**: cho bước nhảy `s` giảm dần từ `blockDim.x / 2` về `1`, và chỉ các luồng `tid < s` hoạt động: `sdata[tid] += sdata[tid + s]`. Nhờ đó, các luồng hoạt động luôn nằm dồn về đầu block (triệt tiêu divergence ở hầu hết các warp) và truy cập Shared Memory hoàn toàn không xung đột bank!

![Cây rút gọn song song Sequential Addressing]({{ site.baseurl }}/public/images/diagrams/svg/07_01_gpu_reduction_tree.svg)

## Mã nguồn tối ưu (Shared Memory + Warp Shuffle)

Khi bước nhảy giảm xuống dưới 32, tất cả phần tử còn lại nằm gọn trong 1 warp duy nhất: ta không cần `__syncthreads()` hay Shared Memory nữa mà dùng thẳng lệnh thanh ghi **`__shfl_down_sync`** (tốc độ cao nhất trên GPU hiện đại):

```cpp
__device__ float warpReduceSum(float val) {
    for (int offset = 16; offset > 0; offset >>= 1)
        val += __shfl_down_sync(0xffffffff, val, offset);
    return val;
}

__global__ void blockReduceSum(const float* in, float* blockOut, int N) {
    __shared__ float sdata[256];
    int tid = threadIdx.x;
    int i   = blockIdx.x * blockDim.x + tid;
    sdata[tid] = (i < N) ? in[i] : 0.0f;
    __syncthreads();

    for (int s = blockDim.x / 2; s >= 32; s >>= 1) {
        if (tid < s) sdata[tid] += sdata[tid + s];
        __syncthreads();
    }
    if (tid < 32) {
        float sum = warpReduceSum(sdata[tid]);
        if (tid == 0) blockOut[blockIdx.x] = sum;
    }
}
```


{% include reel.html src="gpu-reduction.mp4" caption="Video minh họa: Cây rút gọn song song Sequential Addressing trên GPU" %}

## Tự kiểm tra

1. Với mảng $N = 1024$ trong một block 1024 luồng, tổng số phép cộng thực hiện trong cây rút gọn là bao nhiêu? So sánh với cách tuần tự.
2. Tại sao hàm `warpReduceSum` không cần gọi `__syncthreads()` giữa các vòng lặp `offset`?
