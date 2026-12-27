---
layout: post
title: "Mô-đun bộ nhớ, xen kẽ, xung đột bank"
chapter: '03'
order: 1
lang: vi
categories:
- chapter03
lesson_type: required
excerpt: "Cách phần cứng chia RAM thành nhiều bank độc lập và cái bẫy stride là lũy thừa của 2."
---

Một chip DRAM đơn lẻ không thể trả lời đồng thời 4 hay 32 yêu cầu đọc cùng một chu kỳ. **Vấn đề:** làm sao phục vụ băng thông song song cao mà không phải xây cả bộ nhớ đa cổng đắt đỏ?

## Ý tưởng cốt lõi của lời giải

**Ý tưởng Xen kẽ Bộ nhớ (Interleaving):** Chia bộ nhớ thành $B$ mô-đun độc lập gọi là **bank** và phân bổ các địa chỉ liên tiếp xoay vòng `bank = addr mod B`. Nhờ vậy, truy cập liên tiếp (`stride-1`) tự động rải đều vào $B$ bank khác nhau trong 1 chu kỳ! Ngược lại, nếu bước nhảy `stride` là bội số của $B$ (hay gặp nhất là mảng kích thước lũy thừa của 2 như `1024`), mọi luồng cùng đâm vào **1 bank duy nhất** gây **xung đột bank (bank conflict)** và bị xếp hàng tuần tự.

![Xen kẽ bộ nhớ (Memory Interleaving) giúp truy cập stride-1 không xung đột bank]({{ site.baseurl }}/public/images/diagrams/svg/03_01_bank_interleaving.svg)
*Xen kẽ bộ nhớ (Memory Interleaving) giúp truy cập stride-1 không xung đột bank*

<div class="textbook-statement" markdown="1">
**Mẹo khử xung đột Bank (Padding).** Khi cần duyệt theo cột trên mảng 2D có số cột $N = 2^k$ (ví dụ $32$ trên Shared Memory GPU), chỉ cần đệm thêm 1 cột giả thành $N + 1 = 33$: vì $\gcd(33, 32) = 1$, các phần tử cùng cột tự động rơi vào 32 bank hoàn toàn khác nhau!
</div>

```cpp
// Mảng 32x32 trên Shared Memory: cột bị 32-way bank conflict
// Thêm 1 cột đệm -> 0 bank conflict!
__shared__ float tile[32][33];
```

## Kiểm chứng nhanh bằng số liệu

Với $B = 32$ bank: mảng `tile[32][32]` có `tile[r][0]` nằm ở địa chỉ `32*r`, nên `32*r mod 32 = 0` — cả 32 luồng đập vào Bank 0 (chậm $32\times$). Đổi thành `tile[32][33]` ⇒ `(33*r) mod 32 = r` — trải đều hoàn hảo 0..31!

## Bài tập tự kiểm tra

1. Với 8 bank nhớ, các phần tử `A[0], A[2], A[4], A[6], A[8], A[10], A[12], A[14]` (stride-2) rơi vào bao nhiêu bank khác nhau? Mức độ xung đột là mấy chiều?
2. Tại sao stride-3 với 8 bank lại không gây xung đột?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. Chỉ rơi vào 4 bank chẵn `{0, 2, 4, 6}`, mỗi bank nhận 2 yêu cầu ⇒ xung đột 2 chiều (2-way).
2. Vì $\gcd(3, 8) = 1$, phép nhân với $3 \pmod 8$ là một song ánh trên $\{0,\dots,7\}$.

</details>
