---
layout: post
title: "Nền tảng phần cứng: Một nhân CPU, thanh ghi, cache, Process & Thread"
chapter: '00'
order: 2
lang: vi
categories: [chapter00]
lesson_type: required
excerpt: "Bốn mảnh ghép kiến trúc máy tính tối thiểu giúp hiểu tận gốc SIMD, Shared Memory, Message Passing và lý do chương trình song song hay bị nghẽn bộ nhớ."
---

Trước khi bước vào các mô hình tính toán song song (SIMD, OpenMP, CUDA, MPI), ta chỉ cần nắm chắc **bốn cơ chế nền tảng của một máy tính đơn nhân** — từ đó mọi khái niệm ở 14 chương sau sẽ hiện ra tự nhiên thay vì phải học thuộc thuật ngữ.

![Bốn mảnh ghép phần cứng nền tảng trước khi học tính toán song song]({{ site.baseurl }}/public/images/diagrams/svg/00_02_cpu_core_memory_threads.svg)

## Bên trong một nhân CPU chạy lệnh `c = a + b` như thế nào?

Một nhân CPU đơn lẻ gồm ba bộ phận cốt lõi làm việc theo từng **nhịp đồng hồ (clock cycle)**:
- **Bộ điều khiển (Control Unit — CU):** đọc lệnh từ bộ nhớ và giải mã xem phải làm phép toán gì.
- **Bộ tính toán số học (ALU):** thực hiện trực tiếp phép cộng, nhân, so sánh trên các con số.
- **Thanh ghi (Registers):** vài chục ô nhớ siêu nhỏ nằm ngay sát ALU để giữ toán hạng đang tính.

Nhìn vào cấu trúc này, bạn sẽ lập tức thấy rõ ý tưởng của cả phần cứng song song hiện đại:
- Muốn cộng 8 cặp số cùng lúc mà không tốn tiền nhân bản mạch điều khiển? Giữ nguyên **1 Control Unit**, nhân bản **8 ALU** dùng chung thanh ghi rộng $\to$ đó chính là **SIMD** (và mở rộng thành **GPU** với hàng nghìn ALU).
- Muốn chạy các đoạn mã hoàn toàn khác nhau cùng lúc? Nhân bản **cả nhân CPU** (mỗi nhân có Control Unit + ALU riêng) $\to$ đó là CPU đa nhân (**MIMD**).

## Khoảng cách tốc độ giữa Thanh ghi, Cache, RAM và Mạng

ALU tính một phép cộng chỉ mất **~1 chu kỳ** (~0.3 nano-giây), nhưng việc *chờ lấy dữ liệu* từ xa chậm hơn gấp hàng trăm đến hàng nghìn lần:

| Vị trí dữ liệu | Độ trễ xấp xỉ | Ví von dễ nhớ |
| :--- | :--- | :--- |
| **Thanh ghi (Registers)** | ~1 chu kỳ | Sổ tay đang mở ngay trên bàn |
| **L1 / L2 Cache** | ~4–12 chu kỳ | Sách để trên giá ngay cạnh ghế |
| **RAM chính (DRAM)** | ~200–300 chu kỳ | Đi bộ sang tòa nhà bên cạnh lấy sách |
| **Mạng cụm / PCIe** | ~5,000+ chu kỳ | Gửi chuyển phát nhanh sang thành phố khác |

Chính khoảng cách $200\times$ giữa ALU và RAM là gốc rễ của hầu hết mọi kỹ thuật tối ưu trong khóa học này: bố trí mảng theo hàng (Row-Major), Cache Blocking, GPU Memory Coalescing, Shared-Memory Tiling và mô hình Roofline.

## Process và Thread: Nền tảng của RAM chung và RAM riêng

Hệ điều hành tổ chức chương trình đang chạy theo hai cấp:
- **Process (Tiến trình):** có **không gian địa chỉ RAM riêng biệt**, được bảo vệ cô lập — Process A không thể đọc trực tiếp biến trong RAM của Process B. Đây là nền tảng tự nhiên của **Message Passing (MPI)**: nhiều process độc lập gửi/nhận gói tin cho nhau qua mạng.
- **Thread (Luồng):** nằm *bên trong* cùng một Process, nên **dùng chung toàn bộ vùng nhớ Heap và biến toàn cục** (chỉ có Stack và thanh ghi riêng). Đây là nền tảng của **Shared Memory (Pthreads, OpenMP)**: giao tiếp cực nhanh qua biến chung, nhưng lập trình viên phải tự tránh xung đột ghi (*race condition*).

## Phụ thuộc dữ liệu: Cái gì song song được, cái gì không?

Phần cứng không thể tự động chia đôi mọi vòng lặp. Hãy so sánh hai vòng lặp trông gần giống hệt nhau:

```cpp
// (1) Độc lập hoàn toàn: vòng i không cần kết quả của vòng i-1 -> 100% song song!
for (int i = 0; i < N; ++i) c[i] = a[i] + b[i];

// (2) Phụ thuộc vòng lặp (loop-carried dependency): vòng i phải đợi vòng i-1 xong!
for (int i = 1; i < N; ++i) a[i] = a[i - 1] + 1;
```

Ở vòng lặp (2), muốn tính song song ta không thể chỉ gắn `#pragma omp parallel for` — ta phải đổi sang **thuật toán song song chuyên biệt** (như *Prefix Scan* ở Chương 07).

## Tự kiểm tra

1. Nếu một vòng lặp thực hiện 1 phép cộng `float` (1 chu kỳ) nhưng phải đọc 2 số từ RAM chính (~250 chu kỳ), nhân CPU đang bận tính toán hay đang ngồi chờ dữ liệu là chính?
2. Hai thread trong cùng một process có thể dùng chung con trỏ `float* data` được không? Còn hai process chạy trên hai máy khác nhau trong cụm MPI thì sao?


### Minh họa tương tác từng bước

{% include interactive-frame.html path="interactives/chapter00/cpu_execution_threads.html" title="Minh họa từng bước: Bên trong 1 nhân CPU, Cache và Thread" height="520px" %}
