---
layout: post
title: "Prefix Sum (Scan): Thuật toán Hillis–Steele và Blelloch"
chapter: '07'
order: 2
lang: vi
categories: [chapter07]
lesson_type: required
excerpt: "Phá vỡ sự phụ thuộc tuần tự rõ rệt của tổng tiền tố để song song hóa lọc mảng, nén luồng và Radix Sort bằng thuật toán Blelloch đạt hiệu quả công O(N)."
---

## Tổng tiền tố trông có vẻ "bắt buộc phải chạy tuần tự"

Cho mảng $a = [a_0, a_1, \dots, a_{n-1}]$, phép **exclusive scan** tính mảng $y$ với $y_i = \sum_{j < i} a_j$ (ví dụ `[3, 1, 7, 0]` $\to$ `[0, 3, 4, 11]`). Nhìn công thức đệ quy $y_i = y_{i-1} + a_{i-1}$, phần tử sau phụ thuộc trực tiếp vào phần tử trước! Nhưng scan lại là viên gạch nền móng của hầu hết các thuật toán song song phức tạp (lọc phần tử — *stream compaction*, cấp phát bộ nhớ song song, Radix Sort). Làm sao tính nó song song?

## Đánh đổi bước (Span) vs tổng công việc (Work) với cây Blelloch hai pha

Có hai chiến lược kinh điển:
1. **Hillis–Steele (Step-efficient)**: Ở bước $d$, mọi vị trí $i \ge 2^d$ cộng thêm phần tử cách nó $2^d$ về bên trái. Chỉ mất $\log_2 N$ bước, nhưng tổng số phép cộng là **$O(N \log N)$** — khi $N = 10^6$, thuật toán làm thừa gấp **20 lần** công việc so với CPU tuần tự!
2. **Blelloch (Work-efficient)**: Sử dụng cây nhị phân hai pha chỉ tốn đúng **$2(N - 1) = O(N)$** phép cộng trong $2\log_2 N$ bước:
   - **Pha Up-Sweep (Reduce)**: Cộng dồn các tổng từng đoạn từ lá lên gốc (giống hệt Reduction).
   - **Đặt gốc về 0**, rồi chạy **Pha Down-Sweep**: đi ngược từ gốc xuống lá; tại mỗi nút cha có giá trị $v$, con trái nhận $v$, còn con phải nhận `giá_trị_cũ_con_trái + v`.

![Thuật toán Blelloch Exclusive Scan]({{ site.baseurl }}/public/images/diagrams/svg/07_02_blelloch_prefix_scan.svg)

## Ứng dụng ngay: Stream Compaction (Lọc mảng song song)

Muốn lọc các số dương từ mảng `A` mà không biết mỗi luồng sẽ ghi vào vị trí nào của mảng kết quả `Out`:
1. Tạo mảng cờ `flag[i] = (A[i] > 0) ? 1 : 0`.
2. Chạy **Exclusive Scan** trên `flag` để lấy mảng chỉ số đích `pos`.
3. Mọi luồng có `flag[i] == 1` ghi song song `Out[pos[i]] = A[i]` — **không cần bất kỳ lệnh atomic nào!**


{% include interactive-frame.html path="interactives/chapter07/prefix_scan_tree.html" title="Mô phỏng tương tác: Cây Blelloch Exclusive Scan" height="400px" %}


{% include reel.html src="prefix-scan.mp4" caption="Video minh họa: Thuật toán Blelloch Exclusive Scan (Up-Sweep & Down-Sweep)" %}

## Tự kiểm tra

1. Chạy tay thuật toán Blelloch trên mảng `[2, 4, 1, 3]`: ghi lại trạng thái mảng sau Up-Sweep, sau khi gán gốc = 0, và sau Down-Sweep.
2. Tại sao với mảng rất lớn ($N = 10^7$) trên GPU, Blelloch nhanh hơn Hillis–Steele dù có số bước nhiều gấp đôi ($2\log_2 N$ so với $\log_2 N$)?
