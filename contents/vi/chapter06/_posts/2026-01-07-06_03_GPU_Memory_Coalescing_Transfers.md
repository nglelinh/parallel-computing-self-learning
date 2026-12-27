---
layout: post
title: "Phân cấp bộ nhớ GPU, Memory Coalescing và truyền dữ liệu Host–Device"
chapter: '06'
order: 3
lang: vi
categories: [chapter06]
lesson_type: required
excerpt: "Tại sao đa số kernel CUDA bị nghẽn ở băng thông bộ nhớ, cơ chế gộp truy cập (coalescing) của warp và cách giảm chi phí truyền qua PCIe."
---

## Bài toán: Hàng nghìn nhân tính toán bị đói dữ liệu vì truy cập rải rác và cổ chai PCIe

Một GPU H100 hay RTX 4090 có băng thông bộ nhớ nội bộ từ $1000$ đến $3350\text{ GB/s}$, nhưng chỉ cần 32 luồng trong cùng một warp đọc 32 số `float` nằm rải rác trên 32 dòng cache khác nhau (mỗi dòng 128 byte), phần cứng buộc phải kéo tới $32 \times 128 = 4096\text{ byte}$ chỉ để dùng $128\text{ byte}$ — lãng phí tới **96.9% băng thông**! Chưa kể, đường truyền PCIe giữa CPU và GPU chỉ đạt khoảng $16$–$64\text{ GB/s}$, chậm hơn bộ nhớ GPU hàng chục lần: nếu sao chép dữ liệu qua lại mỗi bước nhỏ, thời gian truyền sẽ nuốt chửng mọi lợi ích tăng tốc.

## Ý tưởng cốt lõi: Gộp truy cập liên tiếp (Coalescing) và giữ dữ liệu lâu trên GPU

Bộ điều khiển bộ nhớ GPU phục vụ yêu cầu theo từng **warp** và theo đơn vị **cache line 128 byte** (hoặc sector 32 byte). Khi luồng `threadIdx.x = k` truy cập phần tử ở địa chỉ liên tiếp `base + k`, phần cứng **gộp (coalesce)** cả 32 yêu cầu của warp thành **duy nhất 1 giao dịch 128 byte** ($32 \times 4\text{ B} = 128\text{ B}$).

![Memory Coalescing trên GPU]({{ site.baseurl }}/public/images/diagrams/svg/06_03_gpu_memory_coalescing.svg)

Để giải quyết bài toán tính tổng hàng ở bài trước theo cách coalesced, thay vì giao 1 luồng xử lý cả hàng (stride = $N$), ta giao **1 block** (hoặc 1 warp) cùng đọc liên tiếp các phần tử dọc theo một hàng rồi cộng dồn (reduction). Về phía Host–Device:
- Giữ dữ liệu trên GPU xuyên suốt chuỗi phép toán thay vì copy qua lại.
- Dùng **pinned memory** (`cudaMallocHost`) kết hợp **CUDA Streams** để chồng lấp (overlap) thời gian truyền PCIe với thời gian tính toán kernel.

## Phân cấp bộ nhớ GPU (nhanh nhất $\to$ chậm nhất)

| Loại bộ nhớ | Phạm vi | Độ trễ xấp xỉ | Ghi chú sử dụng |
| :--- | :--- | :--- | :--- |
| **Registers** | Riêng từng luồng | ~1 chu kỳ | Biến cục bộ nhỏ; quá nhiều sẽ gây *register spilling* |
| **Shared Memory** | Chung trong 1 Block | ~20–30 chu kỳ | SRAM do lập trình viên tự quản lý để tái sử dụng dữ liệu |
| **L2 Cache / Global DRAM** | Toàn bộ Grid | ~200–500 chu kỳ | Dung lượng lớn (8–80 GB), bắt buộc truy cập coalesced |

## Tự kiểm tra

1. Một kernel cộng vector `C[i] = A[i] + B[i]` với $N = 10^7$ số `float` (4 byte) thực hiện bao nhiêu byte đọc/ghi trên Global Memory? Nếu GPU có băng thông $1000\text{ GB/s}$, thời gian chạy lý tưởng tối thiểu là bao nhiêu mili-giây?
2. Giả sử PCIe đạt $32\text{ GB/s}$. Thời gian copy $A, B$ lên GPU và copy $C$ về Host mất bao lâu so với thời gian chạy kernel ở câu 1?
