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

## Bài toán: Thuật toán Blelloch chỉ chạy trong 1 block hoặc 1 nút — làm sao scan mảng 1 tỷ phần tử?

Ở Chương 07 ta thấy thuật toán Blelloch cực nhanh trong Shared Memory của một block (ví dụ 1024 phần tử). Nhưng khi mảng có $N = 10^9$ phần tử nằm rải rác trên hàng nghìn block GPU hoặc hàng trăm node MPI, ta không có cơ chế đồng bộ toàn cục nhanh ở từng tầng của cây nhị phân.

## Ý tưởng cốt lõi: Thuật toán 3 pha (Local Scan $\to$ Scan tổng khối $\to$ Cộng bù Offset)

Chia mảng thành $P$ đoạn liên tiếp (mỗi lõi CPU, block GPU hoặc rank MPI giữ 1 đoạn):
1. **Pha 1 (Song song hoàn toàn)**: Mỗi đơn vị tự chạy scan cục bộ trên đoạn của mình và lưu lại tổng cuối đoạn $S_i$.
2. **Pha 2 (Rất nhỏ)**: Chỉ chạy exclusive scan trên đúng $P$ giá trị tổng đoạn $[S_0, S_1, \dots, S_{P-1}]$ (dùng `MPI_Exscan` trên cụm, hoặc 1 block trên GPU) để thu được độ lệch `offset[i]`.
3. **Pha 3 (Song song hoàn toàn)**: Mỗi đơn vị cộng `offset[i]` vào toàn bộ phần tử trong đoạn của mình.

![Chiến lược Block-Scan-Add 3 pha]({{ site.baseurl }}/public/images/diagrams/svg/11_01_multiblock_prefix_scan.svg)

Trong MPI, pha 2 chỉ tốn đúng 1 lệnh **`MPI_Exscan(&local_total, &offset, 1, MPI_DOUBLE, MPI_SUM, MPI_COMM_WORLD)`** với chi phí $O(\log P)$ — cực kỳ gọn và mở rộng tuyến tính!

## Tự kiểm tra

1. Nếu mảng $N = 10^8$ phần tử được chia cho $P = 100$ rank MPI, chi phí truyền thông ở Pha 2 chỉ phụ thuộc vào $P$ hay phụ thuộc vào $N$?
2. Tại sao thuật toán 3 pha chỉ đọc mảng đầu vào đúng 1 lần và ghi đầu ra 1 lần nếu kết hợp lưu tạm?
