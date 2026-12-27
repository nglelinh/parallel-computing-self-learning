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

## CPU giỏi giảm độ trễ, nhưng nghẽn khi xử lý hàng triệu điểm dữ liệu độc lập

Một CPU hiện đại dành phần lớn diện tích silicon cho bộ dự đoán nhánh (branch predictor), thực thi ngoài thứ tự (out-of-order execution) và bộ đệm L1/L2/L3 khổng lồ để chạy *một* luồng nhanh nhất có thể. Nhưng khi ta cần cộng hai vector 10 triệu phần tử hoặc tính tích ma trận cho mạng nơ-ron, ta không cần đoán nhánh tinh vi — ta cần hàng nghìn phép toán số học chạy đồng thời. Nếu vẫn giữ kiến trúc CPU, chi phí mạch điều khiển trên mỗi phép toán quá đắt và độ trễ truy cập DRAM (vài trăm chu kỳ) khiến nhân xử lý liên tục ngồi chờ.

## Che giấu độ trễ bằng SIMT và hàng nghìn luồng nhẹ

GPU đảo ngược triết lý thiết kế: cắt giảm mạch điều khiển phức tạp và cache lớn, thay bằng hàng nghìn đơn vị số học (ALU) gom vào các **Streaming Multiprocessor (SM)**. Để che giấu độ trễ bộ nhớ mà không cần cache khổng lồ, phần cứng giữ đồng thời hàng trăm luồng trên mỗi SM và chuyển đổi giữa các nhóm luồng chỉ trong **1 chu kỳ** (zero-overhead context switch).

Để giảm chi phí bộ giải mã lệnh, GPU thực thi theo mô hình **SIMT (Single Instruction, Multiple Threads)**: cứ **32 luồng liên tiếp** tạo thành một **warp** dùng chung một bộ đếm chương trình (PC) và cùng thực thi một lệnh tại mỗi nhịp đồng hồ. Về mặt lập trình, CUDA tổ chức các luồng theo phân cấp 3 tầng **Grid $\to$ Block $\to$ Thread** để mã nguồn tự co giãn theo số lượng SM của từng dòng GPU.

![Phân cấp thực thi CUDA và SIMT Warp]({{ site.baseurl }}/public/images/diagrams/svg/06_01_cuda_grid_block_warp.svg)

## Cơ chế phần cứng & cái bẫy Warp Divergence

Khi một block được cấp phát cho một SM, toàn bộ các luồng trong block sống cùng nhau trên SM đó, chia sẻ Shared Memory và đồng bộ được với nhau. Tuy nhiên, nếu 32 luồng trong cùng một warp gặp câu lệnh `if (threadIdx.x % 2 == 0) { A(); } else { B(); }`, phần cứng không thể chạy đồng thời hai nhánh trên cùng một warp. Nó buộc phải chạy tuần tự: lượt 1 bật mặt nạ cho nhánh `if` (16 luồng còn lại ngồi chơi), lượt 2 bật mặt nạ cho nhánh `else`. Hiện tượng này gọi là **warp divergence**, làm giảm một nửa thông lượng (thậm chí tệ hơn với nhiều nhánh lồng nhau).

```cpp
// Tránh divergence bên trong warp: rẽ nhánh theo chỉ số warp (tid / 32)
int tid = blockIdx.x * blockDim.x + threadIdx.x;
if ((tid / 32) % 2 == 0) {
    // Toàn bộ 32 luồng trong warp cùng đi nhánh này -> 0 divergence
}
```


{% include interactive-frame.html path="interactives/chapter06/warp_divergence.html" title="Mô phỏng tương tác: CUDA Warp Divergence" height="400px" %}


{% include reel.html src="warp-divergence.mp4" caption="Video minh họa: Phân kỳ Warp (Warp Divergence) trong mô hình SIMT" %}

## Tự kiểm tra

1. Giả sử một GPU có 80 SM, mỗi SM chạy tối đa 64 warp cùng lúc. Tổng số luồng đồng thời tối đa trên toàn GPU là bao nhiêu?
2. Đoạn mã `if (threadIdx.x < 16) doA(); else doB();` có gây warp divergence không? Nếu đổi thành `if (threadIdx.x < 32) doA(); else doB();` với block 128 luồng thì sao?
