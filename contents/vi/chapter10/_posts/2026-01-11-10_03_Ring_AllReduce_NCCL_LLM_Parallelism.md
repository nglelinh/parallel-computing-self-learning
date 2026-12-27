---
layout: post
title: "Ring-AllReduce, NCCL và Song song hóa 3D cho huấn luyện LLM"
chapter: '10'
order: 3
lang: vi
categories: [chapter10]
lesson_type: required
excerpt: "Hiểu vì sao Parameter Server nghẽn cổ chai, cách Ring-AllReduce đạt băng thông tối ưu độc lập với số GPU P, và bộ ba Data–Tensor–Pipeline Parallelism."
---

## Huấn luyện mô hình AI hàng trăm tỷ tham số trên hàng nghìn GPU

Trong huấn luyện học sâu phân tán, mỗi bước tối ưu yêu cầu tất cả $P$ GPU tính trung bình gradient (kích thước $M$ gigabyte). Nếu dùng kiến trúc **Parameter Server** tập trung (mọi GPU gửi gradient về 1 máy chủ trung tâm), băng thông tại máy chủ trung tâm bị quá tải tuyến tính theo $P$ — thêm GPU càng nhiều mạng càng nghẽn! Ngoài ra, một mô hình 70B–400B tham số thậm chí **không chứa vừa VRAM của một GPU đơn lẻ** (80 GB).

## Ring-AllReduce tối ưu băng thông + Song song hóa 3D

1. **Ring-AllReduce (cốt lõi của thư viện NCCL)**: Xếp $P$ GPU thành một vòng tròn và chia vector gradient $M$ thành $P$ lát nhỏ ($M/P$). Thuật toán chạy 2 pha:
   - **Reduce-Scatter** ($P-1$ bước): mỗi GPU gửi 1 lát cho láng giềng bên phải và cộng dồn lát nhận từ bên trái; cuối pha, mỗi GPU giữ tổng hoàn chỉnh của đúng 1 lát.
   - **AllGather** ($P-1$ bước): chuyền các lát đã cộng xong đi vòng quanh để mọi GPU đều có đủ $P$ lát.
   Tổng lượng dữ liệu mỗi GPU phải gửi là:

$$V_{\text{ring}} = 2 \cdot \frac{P - 1}{P} \cdot M < 2M$$

Con số này **hoàn toàn không tăng khi $P$ tăng lên hàng nghìn GPU** (bandwidth-optimal)!

![Ring-AllReduce và Song song hóa 3D cho LLM]({{ site.baseurl }}/public/images/diagrams/svg/10_03_ring_allreduce_3d_parallelism.svg)

2. **Song song hóa 3D (3D Parallelism)** khi mô hình không vừa 1 GPU:
   - **Data Parallelism (DP / FSDP / ZeRO)**: chia dữ liệu batch (và chia mảnh trọng số/optimizer với FSDP) giữa các bản sao.
   - **Tensor Parallelism (TP)**: cắt ngang chính ma trận trọng số của từng tầng Transformer đặt trên các GPU nối bằng NVLink siêu tốc trong cùng 1 máy.
   - **Pipeline Parallelism (PP)**: chia các tầng mạng nối tiếp nhau lên các máy khác nhau theo kiểu dây chuyền (kèm micro-batch để giảm *pipeline bubble*).


{% include interactive-frame.html path="interactives/chapter10/ring_allreduce.html" title="Mô phỏng tương tác: Ring-AllReduce trên vòng GPU" height="450px" %}


{% include reel.html src="ring-allreduce.mp4" caption="Video minh họa: Ring-AllReduce (Reduce-Scatter + AllGather) tối ưu băng thông" %}

## Tự kiểm tra

1. Với mô hình có gradient $M = 1\text{ GB}$ trên $P = 8$ GPU nối vòng NVLink $200\text{ GB/s}$ mỗi chiều, thời gian tối thiểu cho 1 vòng Ring-AllReduce ($2\frac{P-1}{P}M / B$) là bao nhiêu mili-giây?
2. Tại sao **Tensor Parallelism** thường chỉ dùng trong nội bộ 1 node (8 GPU nối NVLink) còn **Pipeline / Data Parallelism** dùng giữa các node qua InfiniBand?
