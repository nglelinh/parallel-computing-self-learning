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

## Bài toán: Quicksort cần truy cập ngẫu nhiên toàn cục — rất tốn kém trên cụm phân tán không chia sẻ bộ nhớ

Trên mạng vòng 1D (MPI) hoặc lưới 2D (mesh), mỗi bộ xử lý chỉ giao tiếp nhanh nhất với **láng giềng kề cạnh**. Các thuật toán cần nhảy cóc địa chỉ xa gây nghẽn mạng.

## Ý tưởng cốt lõi: So sánh–Tách (Compare–Split) chỉ với láng giềng kề cạnh

1. **Odd–Even Transposition Sort**: Trước hết mỗi rank tự sắp xếp cục bộ mảng con $N/P$ phần tử của mình. Sau đó lặp tối đa $P$ pha xen kẽ:
   - **Pha Chẵn**: các cặp rank $(0,1), (2,3), \dots$ trao đổi mảng con, trộn lại rồi rank trái giữ nửa nhỏ, rank phải giữ nửa lớn.
   - **Pha Lẻ**: các cặp $(1,2), (3,4), \dots$ làm tương tự.
   Toàn bộ dữ liệu hội tụ thành mảng sắp xếp toàn cục sau đúng $P$ pha mà **chỉ giao tiếp cục bộ với láng giềng**!
2. **Shearsort (Lưới 2D $\sqrt{N} \times \sqrt{N}$)**: Luân phiên sắp xếp các **hàng** theo kiểu rắn uốn (hàng chẵn tăng dần, hàng lẻ giảm dần) và sắp xếp các **cột** từ trên xuống dưới. Sau mỗi 2 pha, số hàng "sạch" tăng gấp đôi nên toàn bộ lưới sắp xếp xong chỉ sau **$\log_2 N + 1$ pha**!

![Odd-Even Transposition Sort và Shearsort]({{ site.baseurl }}/public/images/diagrams/svg/12_02_oddeven_shearsort.svg)

## Tự kiểm tra

1. Chạy tay Odd–Even Sort trên 4 số `[8, 3, 5, 1]` qua từng pha Chẵn/Lẻ cho tới khi hoàn toàn có thứ tự.
2. Tại sao Shearsort buộc phải sắp xếp các hàng theo chiều xen kẽ (snake-like: $\to$ rồi $\leftarrow$) thay vì cùng chiều $\to$?
