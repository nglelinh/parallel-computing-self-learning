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

## Ring-AllReduce (NCCL) và Song song hóa 3D cho Huấn luyện LLM

Huấn luyện một mô hình ngôn ngữ lớn (LLM 70B–671B tham số) đòi hỏi đồng bộ hàng trăm Gigabyte gradient qua hàng trăm đến hàng nghìn GPU ở mỗi bước cập nhật! Nếu dùng máy chủ tham số trung tâm (Parameter Server), băng thông của nút trung tâm lập tức vỡ trận khi số GPU $P$ tăng lên.

**Ring-AllReduce** (nền tảng của thư viện **NVIDIA NCCL** và PyTorch DDP) giải quyết hoàn hảo bài toán này bằng hai pha nối tiếp trên vòng logic $P$ GPU:

1. **Reduce-Scatter ($P - 1$ bước)**: Chia mảng gradient $N$ phần tử thành $P$ mảnh. Mỗi GPU gửi mảnh của mình sang GPU kế tiếp theo vòng và cộng dồn mảnh nhận được. Sau $P - 1$ bước, mỗi GPU giữ **tổng hoàn chỉnh của đúng 1 mảnh** ($N/P$).
2. **AllGather ($P - 1$ bước)**: Mỗi GPU truyền mảnh tổng hoàn chỉnh đó đi một vòng để mọi GPU đều có trọn vẹn $N$ phần tử.

**Điều kỳ diệu về băng thông**: Tổng lượng dữ liệu mỗi GPU gửi đi là:
$$V_{\text{ring}} = 2 \cdot \frac{P - 1}{P} N < 2N$$
Con số này **hoàn toàn độc lập với số lượng GPU $P$**! Dù mở rộng từ 8 GPU lên 1,024 GPU, lưu lượng trên mỗi liên kết NVLink/InfiniBand không hề tăng quá $2N$!

![Ring-AllReduce và Song song hóa 3D cho LLM]({{ site.baseurl }}/public/images/diagrams/svg/10_03_ring_allreduce_3d_parallelism.svg)

{% include interactive-frame.html path="interactives/chapter10/ring_allreduce.html" title="Mô phỏng tương tác: Ring-AllReduce trên vòng GPU" height="450px" %}

{% include reel.html src="ring-allreduce.mp4" caption="Video minh họa: Ring-AllReduce (Reduce-Scatter + AllGather) tối ưu băng thông" %}

## Song song hóa 3D + ZeRO/FSDP cho Mô hình Tỷ Tham số

Khi một mô hình không còn nằm vừa trong 80 GB VRAM của 1 GPU (mô hình 70B ở FP16 + trạng thái AdamW tốn >1,100 GB VRAM!), các hệ thống như **Megatron-LM** và **PyTorch FSDP / DeepSpeed ZeRO** phối hợp 3 trục song song:

- **Data Parallelism (DP / FSDP-ZeRO)**: Chia batch dữ liệu qua các nhóm GPU; **ZeRO/FSDP** cắt nhỏ cả trọng số, gradient và trạng thái optimizer để không nhân bản dư thừa.
- **Tensor Parallelism (TP)**: Cắt ngang từng ma trận trọng số trong cùng 1 lớp Transformer (đòi hỏi băng thông cực cao **NVLink 900 GB/s** trong cùng một máy chủ 8 GPU).
- **Pipeline Parallelism (PP)**: Chia các tầng (layers) của mô hình dọc theo nhiều máy chủ (giao tiếp rất ít, phù hợp InfiniBand liên máy chủ; dùng lịch **1F1B** giảm bong bóng *pipeline bubble*).

## Bài tập

1. **Tính thời gian Ring-AllReduce**: Đồng bộ mô hình 7B tham số ở BF16 ($14\text{ GB}$ gradient) trên vòng 8 GPU nối NVLink $300\text{ GB/s}$ mỗi chiều. Tính thời gian truyền băng thông tối thiểu.
   <details><summary>Lời giải gợi ý</summary>
   Lượng dữ liệu mỗi GPU gửi: $2 \times \frac{7}{8} \times 14\text{ GB} = 24.5\text{ GB}$. Thời gian băng thông tối thiểu: $24.5 / 300 \approx \mathbf{81.7\text{ ms}}$ (trong thực tế còn được chồng lấn với pha lan truyền ngược Backward Pass!).
   </details>
