---
layout: post
title: "Quicksort song song và Mergesort song song"
chapter: '12'
order: 1
lang: vi
categories: [chapter12]
lesson_type: required
excerpt: "Vì sao chỉ song song hóa hai lời gọi đệ quy của Quicksort/Mergesort vẫn bị nghẽn theo định luật Amdahl ở bước phân hoạch/trộn cấp cao nhất, và cách phá bỏ nút thắt đó."
---

## Quicksort và Mergesort Song song: Tháo nút cổ chai ở bước Chia và Trộn

Nếu chỉ song song hóa hai lời gọi đệ quy của **Quicksort** hay **Mergesort** mà giữ nguyên bước phân hoạch (`partition`) hoặc trộn (`merge`) chạy tuần tự mất $O(n)$, thì theo Định luật Amdahl độ sâu song song (Span) vẫn bị kẹt ở $O(n)$ — tốc độ tối đa trên 64 nhân chỉ đạt vài lần!

![Quicksort và Mergesort song song]({{ site.baseurl }}/public/images/diagrams/svg/12_01_parallel_quicksort_mergesort.svg)

## Song song hóa bước Trộn (Parallel Merge) bằng Tìm kiếm Nhị phân

Để đạt Span $O(\log^3 n)$ (cực tốt trên CPU đa nhân), ta chia bài toán trộn hai mảng đã sắp xếp $A[0..m-1]$ và $B[0..k-1]$ bằng **Binary Search**:
1. Chọn phần tử giữa $x = A[m/2]$.
2. Dùng `std::lower_bound` tìm vị trí $q$ của $x$ trong $B$ trong $O(\log k)$.
3. Đặt $x$ trực tiếp vào vị trí cuối cùng `out[m/2 + q]`, rồi gọi đệ quy **song song** để trộn cặp nửa trái $(A_{<m/2}, B_{<q})$ và cặp nửa phải $(A_{>m/2}, B_{\ge q})$!

Tương tự, với **Parallel Quicksort**, bước `partition` trên mảng lớn dùng **Prefix Sum (Scan)** trên cờ `(a[i] < pivot)` để ghi trực tiếp mọi phần tử nhỏ hơn pivot về nửa trái trong $O(\log n)$ bước thay vì vòng lặp 2 con trỏ tuần tự!

## Bài tập

1. **Giới hạn Amdahl của Mergesort có bước Merge tuần tự**: Với $n = 2^{20}$ phần tử, bước Merge ở tầng gốc tốn thời gian $c \cdot n$, trong khi toàn bộ Mergesort tuần tự tốn $c \cdot n \log_2 n = 20 c n$. Hỏi phần tuần tự tối thiểu ở tầng gốc đã chiếm bao nhiêu phần trăm và chặn Speedup tối đa ở mức nào?
   <details><summary>Lời giải gợi ý</summary>
   Riêng tầng gốc đã chiếm $1/20 = 5\%$ (cộng thêm các tầng trên chiếm $1/20 + 1/40 + \dots \approx 10\%$) → Speedup tối đa bị chặn ở $\le 10\times$ dù có 1,000 nhân nếu không dùng Parallel Merge!
   </details>
