---
layout: post
title: "Odd–Even Transposition Sort và Shearsort trên mạng lưới"
chapter: '12'
order: 2
lang: vi
categories: [chapter12]
lesson_type: required
excerpt: "Tại sao thuật toán tưởng như chậm (Bubble Sort) khi biến đổi thành Odd–Even Compare-Split lại tỏa sáng trên mạng vòng MPI và lưới 2D Shearsort."
---

## Mạng Sắp xếp: Odd–Even Transposition Sort và Shearsort trên Lưới 2D

Trong phần cứng chuyên dụng (FPGA, GPU Warp, mạng cụm 1D/2D), các thuật toán sắp xếp dựa trên **Mạng so sánh–hoán đổi (Sorting Networks)** có ưu điểm vượt trội: **mẫu giao tiếp cố định hoàn toàn (data-oblivious)**, không phân kỳ nhánh!

![Odd-Even Transposition Sort và Shearsort]({{ site.baseurl }}/public/images/diagrams/svg/12_02_oddeven_shearsort.svg)

| Thuật toán | Kiến trúc phù hợp | Độ phức tạp bước song song | Nhận xét thực tế |
|---|---|---|---|
| **Odd–Even Transposition** | Mảng 1D / Cụm MPI vòng thẳng | $P$ pha (mỗi pha so sánh cặp `(2i, 2i+1)` rồi `(2i+1, 2i+2)`) | Đơn giản; trong MPI mỗi Rank giữ $N/P$ phần tử rồi thực hiện **Merge-Split** |
| **Shearsort** | Lưới 2D $\sqrt{N} \times \sqrt{N}$ | $2\log_2\sqrt{N} + 1$ pha xen kẽ sắp hàng (rắn bò) và sắp cột | Chứng minh bằng **Nguyên lý 0–1 (Zero–One Principle)**: mỗi pha hàng+cột giảm một nửa số hàng "bẩn"! |
| **Bitonic Sort** | GPU Shared Memory / Warp | $O(\log^2 N)$ bước | Tiêu chuẩn vàng để sắp xếp các khối nhỏ (32–4096 phần tử) ngay trong thanh ghi/SRAM GPU |

## Bài tập

1. **Đếm số pha của Shearsort**: Trên lưới $16 \times 16$ ($N = 256$), Shearsort cần tối đa bao nhiêu vòng lặp (mỗi vòng gồm 1 pha sắp hàng + 1 pha sắp cột)?
   <details><summary>Lời giải gợi ý</summary>
   Cần $\lceil \log_2 16 \rceil + 1 = 5$ pha hàng và $4$ pha cột (tổng cộng 9 pha cơ bản).
   </details>
