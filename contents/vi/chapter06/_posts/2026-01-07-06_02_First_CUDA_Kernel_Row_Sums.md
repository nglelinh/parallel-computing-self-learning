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

## Bài toán: Làm sao giao đúng 1 dòng dữ liệu cho 1 luồng khi số hàng không chia hết cho kích thước block?

Ta cần tính tổng từng hàng của ma trận $A$ kích thước $M \times N$ lưu theo hàng (row-major) để thu được vector kết quả `rowSum` độ dài $M$. Trên CPU, ta viết hai vòng lặp lồng nhau. Khi đưa lên GPU, ta muốn hàng nghìn hàng được cộng song song cùng lúc. Nhưng kích thước block luôn chọn là bội số của 32 (thường là 128 hoặc 256), trong khi $M$ có thể là một số lẻ bất kỳ như $M = 10000$. Nếu khởi chạy đủ block để phủ hết $M$, sẽ có những luồng dư vượt quá $M-1$ — nếu không chặn lại, chúng sẽ ghi đè vùng nhớ bất hợp pháp (illegal memory access).

## Ý tưởng cốt lõi: Công thức chỉ số toàn cục + phép chia làm tròn lên + chốt chặn biên

Mỗi luồng tính chỉ số hàng duy nhất của mình từ tọa độ block và vị trí bên trong block:

$$\text{row} = \text{blockIdx.x} \times \text{blockDim.x} + \text{threadIdx.x}$$

Ta chọn số block là $\lceil M / B \rceil = (M + B - 1) / B$ (với $B = 256$), và đặt ngay dòng bảo vệ `if (row >= M) return;` ở đầu kernel. Toàn bộ chương trình chạy theo chu trình chuẩn: `cudaMalloc` (cấp phát trên GPU) $\to$ `cudaMemcpy` (Host sang Device) $\to$ `kernel<<<grid, block>>>(...)` $\to$ `cudaMemcpy` (Device về Host) $\to$ `cudaFree`.

![Ánh xạ luồng CUDA tính tổng hàng ma trận]({{ site.baseurl }}/public/images/diagrams/svg/06_02_cuda_row_sum_mapping.svg)

## Mã nguồn tối giản

```cpp
__global__ void rowSumKernel(const float* A, float* rowSum, int M, int N) {
    int row = blockIdx.x * blockDim.x + threadIdx.x;
    if (row >= M) return; // Chặn luồng dư ở block cuối

    float sum = 0.0f;
    int offset = row * N;
    for (int col = 0; col < N; ++col) {
        sum += A[offset + col];
    }
    rowSum[row] = sum;
}

// Trên Host:
int blockSize = 256;
int gridSize  = (M + blockSize - 1) / blockSize;
rowSumKernel<<<gridSize, blockSize>>>(d_A, d_rowSum, M, N);
```

Lưu ý tinh tế về hiệu năng: ở bài toán trên, tại mỗi bước `col`, 32 luồng trong cùng một warp đọc `A[row*N + col]` cách nhau $N$ phần tử — đây là truy cập *không liên tiếp* (uncoalesced). Ta sẽ thấy chính xác vì sao điều này làm chậm GPU và cách khắc phục ở ngay bài sau.

## Tự kiểm tra

1. Với $M = 1000$ hàng và `blockSize = 256`, `gridSize` bằng bao nhiêu và có bao nhiêu luồng bị chặn bởi `if (row >= M)`?
2. Vì sao ta không nên gọi `rowSumKernel<<<1, M>>>` khi $M = 10000$?
