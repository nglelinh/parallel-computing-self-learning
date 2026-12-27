---
layout: post
title: "Phân loại Flynn: SIMD, Bộ nhớ chia sẻ và Truyền thông điệp"
chapter: '01'
order: 2
lang: vi
categories: [chapter01]
lesson_type: required
excerpt: "Tách bạch hai trục kiến trúc độc lập: phân loại luồng lệnh/dữ liệu (Flynn — hiểu rõ SIMD là gì) và tổ chức RAM chung vs. RAM riêng cho hệ đa nhân MIMD."
---

Khi chuyển từ 1 nhân sang nhiều đơn vị tính toán, người mới học rất dễ nhầm lẫn **SIMD**, **Bộ nhớ chia sẻ (RAM chung)** và **Truyền thông điệp (RAM riêng)** là ba lựa chọn ngang hàng nhau. Thực tế, chúng thuộc về **hai câu hỏi thiết kế phần cứng độc lập (hai trục vuông góc)** — tách rõ hai trục này ra, bức tranh kiến trúc máy tính song song sẽ sáng tỏ hoàn toàn.

![Hai trục kiến trúc song song: Phân loại Flynn (SIMD vs MIMD) và Tổ chức bộ nhớ (RAM chung vs RAM riêng)]({{ site.baseurl }}/public/images/diagrams/svg/01_02_flynn_architectures.svg)

## Trục 1: Chung một lệnh hay mỗi nhân chạy lệnh riêng? (Phân loại Flynn, 1966)

Michael Flynn phân loại máy tính dựa trên số **luồng lệnh** (*Instruction Stream*) và số **luồng dữ liệu** (*Data Stream*):

- **SISD** (*Single Instruction, Single Data*): CPU tuần tự kinh điển — 1 lệnh cộng chỉ xử lý đúng 1 cặp số `c[0] = a[0] + b[0]`.
- **SIMD** (*Single Instruction, Multiple Data*): **Không phải là cách nối RAM**, mà là cách **một bộ điều khiển (Control Unit) duy nhất hô cùng 1 lệnh cho nhiều bộ ALU chạy đồng thời trên nhiều phần tử dữ liệu**.
  - **Cơ chế bên trong 1 nhân CPU:** Thay vì thanh ghi 32-bit chỉ chứa 1 số `float`, CPU hiện đại có thanh ghi vector **256-bit (AVX2)** chứa vừa **8 số `float`** (hoặc **512-bit AVX-512** chứa 16 số `float`). Khi CPU phát **duy nhất 1 lệnh** `VADDPS`, cả 8 cặp `a[0..7] + b[0..7]` được cộng song song trong đúng **1 nhịp đồng hồ**!
  - **Ưu & nhược điểm:** Cực kỳ tiết kiệm bóng bán dẫn và điện năng (chỉ cần 1 mạch giải mã lệnh), nhưng rất "ghét" câu lệnh rẽ nhánh `if/else` không đều. Vì chỉ có 1 người hô lệnh, nếu 4 làn đi nhánh `if` và 4 làn đi nhánh `else`, phần cứng buộc phải chạy tuần tự cả hai nhánh bằng mặt nạ (masking) — mất ngay một nửa tốc độ.
  - **Mở rộng lên GPU (SIMT):** GPU áp dụng chính triết lý này ở quy mô lớn hơn: cứ 32 luồng gom thành một *warp* dùng chung một lệnh.
- **MISD** (*Multiple Instruction, Single Data*): Hiếm gặp, chủ yếu dùng trong hệ thống hàng không dự phòng lỗi (nhiều máy chạy thuật toán khác nhau trên cùng 1 dữ liệu cảm biến để biểu quyết).
- **MIMD** (*Multiple Instruction, Multiple Data*): Có nhiều nhân CPU độc lập, mỗi nhân sở hữu Control Unit và ALU riêng nên có thể chạy những chương trình hoàn toàn khác nhau cùng lúc.

## Trục 2: Khi đã có nhiều nhân độc lập (MIMD), chúng dùng RAM chung hay RAM riêng?

Chỉ khi sang thế giới **MIMD** (nhiều nhân độc lập), ta mới phải quyết định cách tổ chức bộ nhớ để các nhân trao đổi dữ liệu với nhau:

- **Bộ nhớ chia sẻ (Shared Memory — RAM chung):** Mọi nhân CPU cùng cắm vào và nhìn thấy **chung một không gian địa chỉ RAM** (ví dụ laptop 8 nhân hay máy chủ 64 nhân). Các luồng giao tiếp *ngầm* bằng cách cùng đọc/ghi biến chung (lập trình bằng **OpenMP**, **Pthreads**). Ưu điểm là dễ viết mã; nhược điểm là dễ gặp *race condition*, *false sharing* và khó mở rộng quá vài trăm nhân vì giao thức giữ nhất quán cache bị nghẽn.
- **Bộ nhớ phân tán / Truyền thông điệp (Distributed Memory — RAM riêng):** Mỗi máy (node) sở hữu thanh RAM riêng hoàn toàn cô lập. Nhân ở máy A muốn lấy dữ liệu từ máy B bắt buộc phải gửi/nhận gói tin tường minh qua mạng (**MPI** `Send`/`Recv`). Khó viết hơn nhưng mở rộng được lên hàng chục nghìn máy trong siêu máy tính.

## Bức tranh thực tế: Cả ba tầng xếp chồng lên nhau

Trong một hệ thống tính toán hiện đại, bạn không phải chọn 1 trong 3 — mà **kết hợp cả 3 tầng cùng lúc**:

| Tầng phần cứng | Bản chất kiến trúc | Công cụ lập trình tiêu biểu |
| :--- | :--- | :--- |
| **Bên trong 1 nhân CPU** | **SIMD** (1 lệnh cho 8–16 phần tử vector) | Auto-vectorization, AVX2 / AVX-512, OpenMP `simd` |
| **Giữa các nhân trong 1 máy** | **MIMD + RAM chung** (Shared Memory) | OpenMP, `std::thread`, Pthreads |
| **Giữa nhiều máy trong cụm** | **MIMD + RAM riêng** (Message Passing) | MPI, NCCL (cụm GPU) |

## Tự kiểm tra

1. Nếu bạn chạy chương trình chỉ dùng **1 luồng duy nhất** trên 1 nhân CPU, chương trình đó vẫn có thể tận dụng **SIMD** được không? Giải thích vì sao.
2. Tại sao câu lệnh `if (a[i] > 0) ... else ...` lại làm giảm hiệu quả của SIMD, trong khi hai nhân MIMD chạy hai nhánh khác nhau lại không bị ảnh hưởng?
3. Vì sao kiến trúc Shared Memory (RAM chung) khó mở rộng lên 10.000 nhân CPU như kiến trúc Message Passing (RAM riêng)?


### Minh họa tương tác từng bước

{% include interactive-frame.html path="interactives/chapter01/simd_shared_distributed.html" title="Minh họa từng bước: SIMD vs Shared Memory vs Distributed Memory" height="520px" %}
