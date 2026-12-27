---
layout: post
title: "Chiến lược Parallel Prefix quy mô lớn trên đa nhân và cụm máy"
chapter: '11'
order: 1
lang: vi
categories: [chapter11]
lesson_type: required
excerpt: "Mở rộng phép Prefix Sum vượt khỏi giới hạn một block GPU hay một máy đơn lẻ bằng thuật toán 3 pha Block–Scan–Add."
---

## Chiến lược Quét Tiền tố Song song (Multi-Block / Distributed Prefix Scan)

Khi mảng cần tính Prefix Sum lớn hàng tỷ phần tử (vượt xa kích thước 1 GPU Block hoặc nằm rải rác trên $P$ nút cụm MPI), ta dùng **chiến lược 3 pha Block–Scan–Add** tổng quát hóa được cho cả OpenMP, CUDA và MPI:

1. **Pha 1 (Local Scan)**: Mỗi khối/nút $k \in \{0, \dots, P-1\}$ tự tính Prefix Sum cục bộ trên đoạn $N/P$ phần tử của mình và giữ lại tổng cục bộ $S_k$.
2. **Pha 2 (Cross-Block Scan)**: Thực hiện Exclusive Scan trên mảng nhỏ gồm $P$ tổng cục bộ $[S_0, S_1, \dots, S_{P-1}]$ (trong MPI là lệnh `MPI_Exscan`) để thu được độ lệch khởi đầu $O_k = \sum_{j < k} S_j$.
3. **Pha 3 (Uniform Add)**: Mỗi khối/nút $k$ cộng hằng số $O_k$ vào toàn bộ $N/P$ phần tử cục bộ của mình.

![Chiến lược Block-Scan-Add 3 pha]({{ site.baseurl }}/public/images/diagrams/svg/11_01_multiblock_prefix_scan.svg)

Tổng độ phức tạp thời gian là $O(N/P + \log P)$ — tiệm cận tăng tốc tuyến tính $P\times$ ngay khi $N \gg P \log P$!

## Bài tập

1. **Tính hiệu năng trên GPU vs CPU**: Ở Pha 3, mỗi phần tử chỉ đọc 1 `float`, cộng `offset` và ghi lại 1 `float`. Tại sao kỹ thuật **Decoupled Look-back (Single-Pass Scan)** trong thư viện NVIDIA CUB lại nhanh gấp ~1.5–2× so với chiến lược 3 pha chuẩn?
   <details><summary>Lời giải gợi ý</summary>
   Chiến lược 3 pha đọc/ghi mảng lớn ra HBM tới **2 lần** (Pha 1 và Pha 3). Decoupled Look-back cho phép các Block nhìn ngược lại trạng thái của Block trước ngay trong 1 kernel duy nhất, cắt giảm một nửa lưu lượng HBM!
   </details>
