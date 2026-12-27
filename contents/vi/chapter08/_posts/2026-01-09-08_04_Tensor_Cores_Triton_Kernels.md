---
layout: post
title: "Tensor Cores và lập trình kernel hiện đại với Triton"
chapter: '08'
order: 4
lang: vi
categories: [chapter08]
lesson_type: required
excerpt: "Hiểu bước nhảy phần cứng từ phép nhân vô hướng sang lệnh nhân ma trận Tensor Core (MMA) và cách Triton giúp viết kernel tối ưu ở mức khối bằng Python."
---

## Bài toán: CUDA Core vô hướng chạm trần và việc viết kernel tối ưu bằng C++ quá tốn công

Ngay cả khi đã dùng Tiled GEMM, nhân từng cặp số `float` trên CUDA Core thông thường vẫn lãng phí năng lượng giải mã lệnh. Các mô hình AI hiện đại dành hơn 90% thời gian cho phép nhân ma trận ở độ chính xác hỗn hợp (FP16/BF16/FP8). Mặt khác, viết một kernel CUDA khai thác trọn vẹn Tensor Core, Async Copy và tránh bank conflict thường cần hàng trăm dòng PTX/C++ cực kỳ khó bảo trì.

## Ý tưởng cốt lõi: Lệnh nhân ma trận phần cứng (Tensor Cores) + Lập trình mức khối (Triton)

1. **Tensor Cores (MMA — Matrix Multiply-Accumulate)**: Thay vì 1 lệnh chỉ nhân 2 số vô hướng, cả warp 32 luồng phối hợp thực thi **1 lệnh phần cứng duy nhất** để tính $D = A \times B + C$ trên các khối ma trận nhỏ (ví dụ $16 \times 16$) với đầu vào FP16/BF16 và cộng dồn ở **FP32** để giữ độ chính xác số học — cho thông lượng TFLOPS cao gấp **8–16 lần** CUDA Core thường.
2. **Triton (OpenAI)**: Nâng mức trừu tượng từ *từng luồng* (CUDA) lên *từng khối/tile*. Bạn viết Python thao tác trực tiếp trên các khối dữ liệu (`tl.load`, `tl.dot`, `tl.store`); trình biên dịch Triton sẽ tự động sinh mã coalescing, quản lý Shared Memory, tránh bank conflict và phát sinh lệnh Tensor Core!

![Tensor Cores và lập trình mức khối Triton]({{ site.baseurl }}/public/images/diagrams/svg/08_04_tensor_cores_triton.svg)

## Mã nguồn tối giản: Kernel cộng vector / hợp nhất trong Triton

```python
import triton
import triton.language as tl

@triton.jit
def fused_add_relu_kernel(x_ptr, y_ptr, out_ptr, N, BLOCK: tl.constexpr):
    pid = tl.program_id(0)
    offs = pid * BLOCK + tl.arange(0, BLOCK)
    mask = offs < N
    x = tl.load(x_ptr + offs, mask=mask)
    y = tl.load(y_ptr + offs, mask=mask)
    out = tl.maximum(x + y, 0.0)   # Hợp nhất Add + ReLU ngay trên thanh ghi!
    tl.store(out_ptr + offs, out, mask=mask)
```

Chỉ trong 10 dòng Python, kernel trên đã đạt tốc độ ngang ngửa CUDA C++ viết tay vì hợp nhất hai phép toán thành 1 lần đọc/ghi DRAM.

## Tự kiểm tra

1. Tại sao Tensor Cores dùng đầu vào FP16/BF16 nhưng lại cộng dồn (accumulate) ở FP32?
2. Điểm khác biệt cốt lõi nhất về tư duy lập trình giữa CUDA (`threadIdx.x`) và Triton (`tl.arange(0, BLOCK)`) là gì?
