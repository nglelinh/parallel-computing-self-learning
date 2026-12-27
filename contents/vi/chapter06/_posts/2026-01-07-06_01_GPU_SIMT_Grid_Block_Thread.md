---
layout: post
title: "Kiến trúc GPU, SIMT, Warp và phân cấp Grid–Block–Thread"
chapter: '06'
order: 1
lang: vi
categories: [chapter06]
lesson_type: required
excerpt: "Hiểu vì sao GPU dùng hàng nghìn luồng nhẹ thay vì vài nhân CPU lớn, cơ chế SIMT theo từng warp 32 luồng và cái giá của warp divergence."
---

## Triết lý phần cứng: Ẩn độ trễ thay vì giảm độ trễ

CPU và GPU giải quyết bài toán hiệu năng theo hai triết lý trái ngược hoàn toàn. Một nhân CPU dành phần lớn diện tích bán dẫn cho bộ nhớ đệm (L1/L2/L3 lớn), bộ dự đoán nhánh (branch predictor) phức tạp và thực thi ngoài thứ tự (out-of-order execution) nhằm giảm độ trễ cho **một luồng đơn lẻ** xuống mức thấp nhất. Ngược lại, GPU hy sinh các mạch điều khiển phức tạp đó để nhồi hàng nghìn đơn vị tính toán (ALU/FP32/Tensor Cores) lên cùng một đế silicon.

Khi một luồng GPU gặp lệnh đọc bộ nhớ toàn cục (Global Memory / HBM) có độ trễ 300–600 chu kỳ, GPU **không ngồi chờ**. Thay vào đó, bộ lập lịch phần cứng (Warp Scheduler) trên mỗi Streaming Multiprocessor (SM) chuyển tức thời (0 chu kỳ tốn phí nhờ tập thanh ghi lưu trạng thái sẵn) sang một nhóm luồng khác đã có dữ liệu sẵn sàng. Nguyên lý này gọi là **ẩn độ trễ bằng thông lượng (latency hiding)**.

| Tiêu chí kiến trúc | CPU đa nhân hiện đại | GPU NVIDIA (Ampere / Hopper) |
|---|---|---|
| Mục tiêu tối ưu | Độ trễ thấp cho từng luồng (Latency) | Thông lượng lớn cho hàng trăm nghìn luồng (Throughput) |
| Số đơn vị tính toán | 8–128 nhân độc lập | 80–144 SM, hàng nghìn nhân FP32/FP64 + Tensor Cores |
| Chuyển ngữ cảnh luồng | Hệ điều hành, tốn ~1–5 µs | Phần cứng SM, **0 chu kỳ** (Register File lưu toàn bộ trạng thái) |
| Băng thông bộ nhớ | 50–300 GB/s (DDR5) | 1.5–3.35 TB/s (HBM2e / HBM3) |
| Bài toán phù hợp | Logic phức tạp, nhiều nhánh rẽ, dữ liệu ít | Toán tử ma trận, đồ họa, huấn luyện AI, mô phỏng vật lý |

![Phân cấp thực thi CUDA và SIMT Warp]({{ site.baseurl }}/public/images/diagrams/svg/06_01_cuda_grid_block_warp.svg)

## Phân cấp thực thi CUDA: Grid, Block, Thread và ánh xạ chỉ số

Để lập trình hàng trăm nghìn luồng mà không bị trói buộc vào số SM cố định của một mẫu GPU cụ thể, CUDA tổ chức không gian luồng thành 3 tầng trừu tượng:

- **Thread (Luồng)**: Đơn vị thực thi nhỏ nhất, sở hữu thanh ghi (registers) và bộ nhớ cục bộ riêng.
- **Thread Block (Khối luồng)**: Tập hợp tối đa 1024 luồng cùng chạy trên **một SM duy nhất**, có thể chia sẻ **Shared Memory** tốc độ cao và đồng bộ hóa qua `__syncthreads()`. Các Block thực thi độc lập với nhau, giúp mã CUDA tự động mở rộng (transparent scalability) từ GPU laptop 20 SM lên GPU trung tâm dữ liệu 132 SM.
- **Grid (Lưới)**: Toàn bộ các Block được khởi chạy cho một lần gọi kernel `kernel<<<gridDim, blockDim>>>(...)`.

### Công thức ánh xạ chỉ số 1D và 2D

Mỗi luồng tự tính chỉ số dữ liệu nó phụ trách thông qua các biến tích hợp sẵn:

- **Lưới 1D** (mảng kích thước $N$):
  $$\text{idx} = \text{blockIdx.x} \times \text{blockDim.x} + \text{threadIdx.x}$$
  Số Block cần khởi chạy được làm tròn lên bằng phép chia nguyên:
  $$\text{gridDim.x} = \left\lfloor \frac{N + \text{blockDim.x} - 1}{\text{blockDim.x}} \right\rfloor$$
- **Lưới 2D** (ảnh hoặc ma trận kích thước $H \times W$):
  $$\text{col} = \text{blockIdx.x} \times \text{blockDim.x} + \text{threadIdx.x}, \qquad \text{row} = \text{blockIdx.y} \times \text{blockDim.y} + \text{threadIdx.y}$$

Vì tổng số luồng khởi chạy $\text{gridDim.x} \times \text{blockDim.x}$ thường lớn hơn $N$, **mọi kernel đều bắt buộc có điều kiện biên** `if (idx < N)` để tránh ghi đè bộ nhớ ngoài mảng (out-of-bounds memory corruption).

```cpp
// Mẫu ánh xạ 2D an toàn biên cho xử lý ảnh / ma trận H x W
__global__ void scale_matrix(float* A, float alpha, int H, int W) {
    int col = blockIdx.x * blockDim.x + threadIdx.x;
    int row = blockIdx.y * blockDim.y + threadIdx.y;
    if (row < H && col < W) {
        A[row * W + col] *= alpha;
    }
}
```

## Mô hình SIMT, Warp 32 luồng và Phân kỳ Warp (Warp Divergence)

Khi một Thread Block được gán vào một SM, phần cứng chia các luồng của Block thành từng nhóm đúng **32 luồng liên tiếp** gọi là **Warp**. Các luồng trong cùng một Warp chia sẻ chung một bộ đếm chương trình (hoặc thực thi đồng bộ theo mô hình **SIMT — Single Instruction, Multiple Threads**): tại mỗi chu kỳ, cả 32 luồng thực hiện cùng một lệnh máy trên 32 thanh ghi dữ liệu khác nhau.

Nếu gặp câu lệnh rẽ nhánh `if / else` khiến một phần Warp đi nhánh `true` và phần còn lại đi nhánh `false`, hiện tượng **Warp Divergence** xảy ra: phần cứng phải thực thi **tuần tự cả hai nhánh** bằng cách bật/tắt mặt nạ hoạt động (active mask) của từng làn luồng. Trong trường hợp xấu nhất, hiệu năng của Warp giảm một nửa (hoặc tệ hơn với `switch` nhiều nhánh).

```cpp
// KÉM: Phân kỳ ngay trong cùng một Warp (luồng chẵn/lẻ rẽ hai nhánh khác nhau)
if (threadIdx.x % 2 == 0) {
    out[idx] = fast_path(x[idx]);
} else {
    out[idx] = slow_path(x[idx]);
}

// TỐT HƠN: Gom nhánh theo ranh giới Warp (32 luồng cùng đi một nhánh)
int warp_id = threadIdx.x / 32;
if (warp_id % 2 == 0) {
    out[idx] = fast_path(x[idx]);
} else {
    out[idx] = slow_path(x[idx]);
}
```

{% include interactive-frame.html path="interactives/chapter06/warp_divergence.html" title="Mô phỏng tương tác: CUDA Warp Divergence" description="Chuyển đổi giữa nhánh phân kỳ theo luồng chẵn/lẻ và gom theo ranh giới Warp 32 luồng để quan sát số chu kỳ thực thi." height="520px" %}

{% include reel.html src="warp-divergence.mp4" caption="Video minh họa: Phân kỳ Warp (Warp Divergence) trong mô hình SIMT GPU." %}

## Occupancy (Độ phủ SM) và ba nút cổ chai tài nguyên

**Occupancy** là tỷ số giữa số Warp đang thường trú (active warps) trên một SM và số Warp tối đa mà SM đó hỗ trợ (thường là 48 hoặc 64 warps/SM, tức 1536–2048 luồng/SM). Occupancy bị giới hạn bởi **tài nguyên thắt cổ chai nhất** trong ba yếu tố sau:

1. **Số thanh ghi mỗi luồng (Registers/Thread)**: Một SM có tổng cộng 65,536 thanh ghi 32-bit. Nếu mỗi luồng dùng 64 thanh ghi, SM chỉ chứa tối đa $65536 / 64 = 1024$ luồng (32 warps → Occupancy 50% trên SM 64-warp).
2. **Dung lượng Shared Memory mỗi Block**: Nếu SM có 96 KB Shared Memory và mỗi Block xin 48 KB, SM chỉ chạy đồng thời tối đa 2 Block.
3. **Kích thước Block (`blockDim.x`)**: Nếu chọn `blockDim.x = 32` (1 warp/block) trên SM giới hạn tối đa 16–32 block/SM, bạn sẽ không bao giờ đạt đủ 64 warps/SM. Thực tế nên chọn `blockDim.x` là bội số của 32 trong khoảng **128, 256 hoặc 512**.

> **Lưu ý quan trọng:** Occupancy 100% không phải lúc nào cũng là nhanh nhất. Đạt 50%–75% Occupancy thường đã đủ để ẩn độ trễ bộ nhớ; đôi khi dùng thêm thanh ghi (làm giảm Occupancy xuống ~50%) nhưng giúp tái sử dụng dữ liệu tốt hơn (register tiling) lại cho tốc độ cao hơn đáng kể.

## Những cạm bẫy thường gặp

- **Quên điều kiện biên `if (idx < N)`**: Khi $N = 1000$ và `blockDim.x = 256`, lưới chạy $4 \times 256 = 1024$ luồng. 24 luồng cuối sẽ đọc/ghi tràn ra ngoài vùng nhớ cấp phát, gây lỗi `illegal memory access` khó tìm.
- **Chọn `blockDim.x` không chia hết cho 32**: Ví dụ `blockDim.x = 50` buộc phần cứng cấp phát 2 Warp (64 luồng) nhưng 14 làn của Warp thứ hai luôn bị vô hiệu hóa, lãng phí 22% năng lực tính toán.
- **Đồng bộ hóa giữa các Block bằng `__syncthreads()`**: `__syncthreads()` chỉ có tác dụng trong phạm vi **một Block**. Mọi nỗ lực đồng bộ giữa các Block khác nhau trong cùng kernel bằng cờ spin-lock trên Global Memory đều có nguy cơ gây deadlock khi số Block vượt quá số SM vật lý.

## Bài tập

1. **Tính kích thước Grid và số luồng dư**: Với mảng $N = 100{,}000$ phần tử và `blockDim.x = 256`, hãy tính `gridDim.x`, tổng số luồng được khởi chạy và số luồng bị vô hiệu hóa bởi điều kiện `if (idx < N)`.
   <details><summary>Lời giải gợi ý</summary>
   $\text{gridDim.x} = \lceil 100000 / 256 \rceil = (100000 + 255) / 256 = 391$ Block. Tổng số luồng: $391 \times 256 = 100{,}096$ luồng. Số luồng dư bị chặn bởi điều kiện biên: $100{,}096 - 100{,}000 = 96$ luồng.
   </details>

2. **Phân tích giới hạn Occupancy**: Một SM có tối đa 64 warps (2048 luồng), 65,536 thanh ghi 32-bit và 64 KB Shared Memory. Kernel của bạn dùng `blockDim.x = 256` (8 warps/block), 48 thanh ghi/luồng và 16 KB Shared Memory/block. Tính Occupancy tối đa và xác định tài nguyên nào đang là nút cổ chai.
   <details><summary>Lời giải gợi ý</summary>
   - Giới hạn theo thanh ghi: mỗi Block cần $256 \times 48 = 12{,}288$ thanh ghi $\Rightarrow \lfloor 65536 / 12288 \rfloor = 5$ Block (40 warps).
   - Giới hạn theo Shared Memory: $\lfloor 64 / 16 \rfloor = 4$ Block (32 warps).
   - Giới hạn theo tổng số luồng: $2048 / 256 = 8$ Block (64 warps).
   Nút cổ chai là **Shared Memory** (chỉ chạy tối đa 4 Block = 32 warps). Occupancy = $32 / 64 = 50\%$.
   </details>

3. **Ánh xạ 2D cho ảnh RGB**: Viết kernel CUDA chuyển ảnh RGB kích thước $H \times W$ (lưu phẳng 3 byte/pixel) sang ảnh xám bằng công thức $Y = 0.299R + 0.587G + 0.114B$ dùng lưới 2D `dim3 block(16, 16)`.
   <details><summary>Lời giải gợi ý</summary>
   Tính `col = blockIdx.x * blockDim.x + threadIdx.x` và `row = blockIdx.y * blockDim.y + threadIdx.y`. Kiểm tra `if (row < H && col < W)`, sau đó tính `int p = (row * W + col) * 3;` và ghi `gray[row * W + col] = (unsigned char)(0.299f*rgb[p] + 0.587f*rgb[p+1] + 0.114f*rgb[p+2]);`.
   </details>

4. **Tránh Warp Divergence**: Xét đoạn mã `if (idx < N) { val = (idx % 2 == 0) ? a[idx] * 2 : a[idx] * 3; }`. Có bao nhiêu Warp bị phân kỳ? Hãy viết lại bằng biểu thức số học không rẽ nhánh để loại bỏ hoàn toàn Warp Divergence.
   <details><summary>Lời giải gợi ý</summary>
   100% các Warp đều bị phân kỳ vì luồng chẵn và lẻ xen kẽ nhau trong mỗi Warp 32 luồng. Có thể khử nhánh bằng: `int factor = 2 + (idx & 1); val = a[idx] * factor;` — cả 32 luồng thực hiện chung một chuỗi lệnh bitwise và nhân.
   </details>
