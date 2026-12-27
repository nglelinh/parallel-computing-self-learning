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

## Tensor Cores: Nhân ma trận ở mức phần cứng

Trong khi các nhân CUDA truyền thống thực hiện từng phép nhân-cộng vô hướng `FMA` (1 phép/chu kỳ/làn), **Tensor Cores** (từ kiến trúc Volta, Ampere, Hopper đến Blackwell) thực hiện trọn vẹn một phép nhân-cộng ma trận nhỏ:

$$D_{m \times n} = A_{m \times k} \times B_{k \times n} + C_{m \times n}$$

chỉ trong **một lệnh cấp Warp** (ví dụ `mma.sync.aligned.m16n8k16` ở độ chính xác hỗn hợp FP16/BF16 tích lũy FP32, hoặc FP8 trên Hopper/Blackwell). Nhờ đó, thông lượng tính toán của Tensor Cores cao hơn nhân FP32 thông thường từ **8× đến 16×** (ví dụ NVIDIA H100 đạt ~67 TFLOP/s FP32 nhưng lên tới **989 TFLOP/s BF16 Tensor Core**).

![Tensor Cores và lập trình mức khối Triton]({{ site.baseurl }}/public/images/diagrams/svg/08_04_tensor_cores_triton.svg)

### Gọi Tensor Cores trong CUDA C++ qua WMMA API

```cpp
#include <mma.h>
using namespace nvcuda;

// Một Warp (32 luồng) cộng tác nhân khối ma trận 16x16x16 (FP16 -> FP32)
__global__ void wmma_gemm_tile(const half* A, const half* B, float* C, int N) {
    wmma::fragment<wmma::matrix_a, 16, 16, 16, half, wmma::row_major> a_frag;
    wmma::fragment<wmma::matrix_b, 16, 16, 16, half, wmma::row_major> b_frag;
    wmma::fragment<wmma::accumulator, 16, 16, 16, float> c_frag;
    wmma::fill_fragment(c_frag, 0.0f);

    int row = blockIdx.y * 16;
    int col = blockIdx.x * 16;
    for (int k = 0; k < N; k += 16) {
        wmma::load_matrix_sync(a_frag, A + row * N + k, N);
        wmma::load_matrix_sync(b_frag, B + k * N + col, N);
        wmma::mma_sync(c_frag, a_frag, b_frag, c_frag);
    }
    wmma::store_matrix_sync(C + row * N + col, c_frag, N, wmma::mem_row_major);
}
```

## Soi dưới nắp ca-pô: PTX, SASS và Profiling với Nsight Compute (`ncu`)

Khi viết kernel hiệu năng cao, kỹ sư không bao giờ đoán mò nguyên nhân chậm — họ kiểm tra hai lớp công cụ chuẩn:

1. **PTX & SASS**: `nvcc` biên dịch CUDA C++ thành hợp ngữ ảo **PTX** (độc lập thế hệ GPU), rồi trình biên dịch `ptxas` dịch PTX thành mã máy thật **SASS** (gắn với kiến trúc như `sm_80`, `sm_90`).
   - Xem PTX: `nvcc -O3 -arch=sm_80 -ptx kernel.cu`
   - Xem SASS thật: `cuobjdump --dump-sass ./my_binary` — giúp kiểm chứng trực tiếp trình biên dịch có phát sinh lệnh `LDG.E.128` (nạp vector), `HMMA` (Tensor Core), hay bị tràn thanh ghi (`LDL`/`STL` — register spill cực chậm!) hay không.
2. **Nsight Compute (`ncu`)**: Công cụ profiling chuẩn để đo trực tiếp hai chỉ số vàng trên biểu đồ Roofline:
   - `Compute (SM) Throughput (%)`: Nếu cao (>80%) → kernel đang **Compute-bound** (cần dùng Tensor Cores, giảm độ chính xác xuống BF16/FP8, hoặc tối ưu thuật toán).
   - `Memory (DRAM) Throughput (%)`: Nếu cao (>80%) → kernel đang **Memory-bound** (cần **Kernel Fusion**, Tiling vào Shared Memory, hoặc đọc vector `float4`).

```bash
# Chạy phân tích Roofline & nút cổ chai đầy đủ cho 1 kernel
ncu --set full -o profile_report ./matmul_tiled
```

## Triton: Lập trình GPU ở mức Khối (Block-Level) cho AI hiện đại

Viết tay Tiled GEMM + Shared Memory + Bank-Conflict Padding + Async Copy + Tensor Core WMMA bằng CUDA C++ dễ tốn hàng trăm dòng mã rất khó bảo trì. **OpenAI Triton** giải quyết bài toán này bằng cách nâng mức trừu tượng từ **Thread-level** (CUDA) lên **Block/Tile-level** ngay trong Python: bạn mô tả phép toán trên các khối (tiles), còn trình biên dịch Triton tự động sinh mã Coalescing, Shared Memory tiling, tránh Bank Conflict và lệnh Tensor Core (`tl.dot`).

```python
import triton
import triton.language as tl

# Kernel hợp nhất (Fused Softmax / Vector Add) viết bằng Triton — tự động Coalescing!
@triton.jit
def fused_add_relu_kernel(x_ptr, y_ptr, out_ptr, n_elements, BLOCK_SIZE: tl.constexpr):
    pid = tl.program_id(axis=0)
    offsets = pid * BLOCK_SIZE + tl.arange(0, BLOCK_SIZE)
    mask = offsets < n_elements

    x = tl.load(x_ptr + offsets, mask=mask)
    y = tl.load(y_ptr + offsets, mask=mask)
    # Hợp nhất phép cộng + ReLU ngay trên thanh ghi, bỏ 1 lượt ghi/đọc HBM thừa!
    out = tl.maximum(x + y, 0.0)
    tl.store(out_ptr + offsets, out, mask=mask)
```

### Vì sao Kernel Fusion (như FlashAttention) lại bùng nổ tốc độ AI?

Trong PyTorch chuẩn, nếu bạn viết `z = torch.relu(x + y)`, PyTorch khởi chạy **2 kernel riêng biệt**: kernel 1 đọc `x, y` và ghi mảng trung gian `tmp` ra HBM; kernel 2 đọc lại `tmp` từ HBM rồi ghi `z`. Hợp nhất hai phép toán vào một kernel duy nhất (bằng CUDA C++, Triton, hoặc `torch.compile`) cắt giảm **33–50% lưu lượng HBM** — và trong **FlashAttention**, việc giữ toàn bộ ma trận điểm Attention trên SRAM mà không bao giờ ghi $N \times N$ ra HBM giúp tăng tốc 2–4× và giảm bộ nhớ từ $O(N^2)$ xuống $O(N)$.

| Tiêu chí | CUDA C++ | OpenAI Triton | PyTorch + `torch.compile` |
|---|---|---|---|
| Mức trừu tượng | Từng Thread / Warp / Shared Mem | Từng Block / Tile (`tl.arange`, `tl.dot`) | Biểu đồ Tensor tự động hợp nhất |
| Kiểm soát phần cứng | Tuyệt đối (PTX, inline SASS, Warp Sync) | Rất cao cho các mẫu Tile/Fusion chuẩn | Tự động (sinh mã Triton bên dưới) |
| Khi nào nên dùng | Thư viện nền tảng (`cuBLAS`, FlashAttention-3) | Custom AI ops, Fused LayerNorm/RoPE/Attention | Bước tối ưu đầu tiên cho mọi mô hình PyTorch |

## Bài tập

1. **Chẩn đoán Roofline từ báo cáo `ncu`**: Một kernel có `SM Throughput = 18%` và `DRAM Throughput = 89%`. Kernel này đang bị giới hạn bởi yếu tố nào, và bạn nên thử 2 kỹ thuật tối ưu nào trước tiên?
   <details><summary>Lời giải gợi ý</summary>
   Kernel đang **Memory-bound** (bão hòa băng thông HBM). Hai hướng ưu tiên: (1) **Kernel Fusion** để tránh ghi/đọc mảng trung gian ra HBM; (2) **Shared Memory Tiling** hoặc giảm độ chính xác lưu trữ (FP32 → BF16/FP8) để giảm một nửa lượng byte truyền.
   </details>

2. **Tính lượng HBM tiết kiệm nhờ Fusion**: Xét chuỗi 3 phép toán phần tử `y = sigmoid(a * x + b)` trên $N = 10^8$ phần tử `float` (400 MB/mảng). So sánh tổng lượng byte đọc/ghi HBM khi chạy 3 kernel rời (`mul`, `add`, `sigmoid`) so với 1 kernel Triton hợp nhất.
   <details><summary>Lời giải gợi ý</summary>
   - 3 kernel rời: `mul` (đọc `a, x`, ghi `t1` = 3 mảng) + `add` (đọc `t1, b`, ghi `t2` = 3 mảng) + `sigmoid` (đọc `t2`, ghi `y` = 2 mảng) = **8 mảng = 3.2 GB**.
   - 1 kernel hợp nhất: đọc `a, x, b`, ghi `y` = **4 mảng = 1.6 GB** (giảm đúng **50% lưu lượng HBM**, tăng tốc ~2×!).
   </details>

3. **Phát hiện Register Spill trong SASS**: Nếu `cuobjdump --dump-sass` xuất hiện nhiều lệnh `STL` (Store Local) và `LDL` (Load Local), điều gì đang xảy ra và cách khắc phục?
   <details><summary>Lời giải gợi ý</summary>
   Kernel dùng vượt quá số thanh ghi tối đa mỗi luồng (255) nên trình biên dịch phải "tràn" (spill) biến cục bộ xuống Local Memory (nằm trên HBM/L1!). Khắc phục bằng cách giảm kích thước mảng cục bộ, hạ độ unroll vòng lặp, hoặc đặt giới hạn `__launch_bounds__(maxThreadsPerBlock, minBlocksPerMultiprocessor)`.
   </details>

4. **Chọn công cụ phù hợp**: Bạn cần viết một toán tử Fused SwiGLU (`silu(x) * y`) cho mô hình LLM trong PyTorch. Bạn nên bắt đầu bằng `torch.compile`, Triton, hay inline PTX? Giải thích ngắn gọn.
   <details><summary>Lời giải gợi ý</summary>
   Bắt đầu ngay bằng `torch.compile` (tự sinh kernel Triton hợp nhất cho phép toán elementwise trong vài giây). Chỉ chuyển sang tự viết kernel Triton hoặc CUDA C++ khi `ncu` cho thấy mã sinh tự động chưa đạt >85% băng thông HBM.
   </details>
