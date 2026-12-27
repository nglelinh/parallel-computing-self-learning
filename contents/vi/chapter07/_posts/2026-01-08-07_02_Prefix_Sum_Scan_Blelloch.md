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

## Prefix Sum (Scan): Nền tảng của Stream Compaction & Radix Sort trên GPU

Cho mảng $X = [x_0, x_1, \dots, x_{n-1}]$, phép **Exclusive Scan** trả về $Y = [0,\; x_0,\; x_0+x_1,\; \dots,\; \sum_{i=0}^{n-2} x_i]$. Thoạt nhìn bài toán có vẻ tuần tự tuyệt đối ($y_i = y_{i-1} + x_{i-1}$), nhưng nhờ tính kết hợp của phép cộng, ta có thể tính song song trong $O(\log n)$ bước — mở khóa hàng loạt thuật toán GPU quan trọng như **lọc mảng (Stream Compaction)**, **Radix Sort**, và **xây dựng ma trận thưa CSR**.

![Thuật toán Blelloch Exclusive Scan]({{ site.baseurl }}/public/images/diagrams/svg/07_02_blelloch_prefix_scan.svg)

{% include interactive-frame.html path="interactives/chapter07/prefix_scan_tree.html" title="Mô phỏng tương tác: Cây Blelloch Exclusive Scan" height="400px" %}

{% include reel.html src="prefix-scan.mp4" caption="Video minh họa: Thuật toán Blelloch Exclusive Scan (Up-Sweep & Down-Sweep)" %}

## So sánh Hillis–Steele vs Blelloch (Work-Efficient Scan)

| Thuật toán | Độ sâu bước (Span) | Tổng số phép cộng (Work) | Nhận xét |
|---|---|---|---|
| **Tuần tự** | $O(n)$ | $n$ | Không tận dụng song song |
| **Hillis–Steele (Kogge–Stone)** | $\log_2 n$ | $O(n \log_2 n)$ | Ít bước nhất, tốt cho 1 Warp (32 luồng qua `__shfl_up_sync`), nhưng lãng phí năng lượng khi $n$ lớn |
| **Blelloch (Up-Sweep + Down-Sweep)** | $2\log_2 n$ | **$2(n - 1) = O(n)$** | **Work-efficient**: tổng số phép toán chỉ gấp 2× bản tuần tự! |

### Quy trình 2 pha của Blelloch Exclusive Scan

1. **Up-Sweep (Reduce)**: Xây cây tổng từng cặp từ dưới lên trong $\log_2 n$ bước; sau pha này, phần tử cuối cùng chứa tổng toàn mảng.
2. **Đặt gốc về `0`** (phần tử đơn vị của phép cộng).
3. **Down-Sweep**: Đi ngược từ gốc xuống lá; tại mỗi nút, con trái nhận giá trị của cha, còn con phải nhận `cha + con_trái_cũ`.

Để mở rộng cho mảng hàng triệu phần tử lớn hơn 1 Block, ta dùng **Scan phân cấp 3 bước**: (1) Mỗi Block tự Scan cục bộ và ghi tổng Block vào mảng `block_sums`; (2) Scan mảng `block_sums`; (3) Cộng `block_sums[blockIdx.x]` vào mọi phần tử của Block tương ứng.

## Bài tập

1. **Ứng dụng Stream Compaction**: Cho mảng đầu vào `[3, 0, 5, 0, 0, 2, 7]`. Hãy dùng Exclusive Scan trên mảng cờ nhị phân `(x != 0)` để tính chính xác vị trí ghi đầu ra của từng phần tử khác 0 song song trên GPU.
   <details><summary>Lời giải gợi ý</summary>
   Mảng cờ: `[1, 0, 1, 0, 0, 1, 1]`. Exclusive Scan: `[0, 1, 1, 2, 2, 2, 3]`. Các phần tử khác 0 ghi song song vào các chỉ số tương ứng `out[0]=3, out[1]=5, out[2]=2, out[3]=7` — không xung đột!
   </details>
