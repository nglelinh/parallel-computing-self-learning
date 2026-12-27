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

## Mô-đun bộ nhớ (Memory Banks) và Xen kẽ bộ nhớ (Interleaving)

Bộ nhớ DRAM hiện đại không thể đáp ứng yêu cầu truy cập liên tiếp của CPU/GPU chỉ bằng một chip đơn lẻ vì chu kỳ phục hồi hàng (row cycle time) rất dài. Để nhân rộng băng thông, phần cứng chia bộ nhớ thành $B$ **ngân hàng bộ nhớ độc lập (Memory Banks)** có thể hoạt động song song.

Với kỹ thuật **xen kẽ bộ nhớ bậc thấp (Low-Order Interleaving)**, địa chỉ từ $a$ được ánh xạ vào bank:

$$\text{bank}(a) = a \bmod B$$

- **Truy cập liên tiếp (Stride-1)**: Các phần tử `a, a+1, ..., a+B-1` rơi vào đúng $B$ bank khác nhau → phục vụ song song với **băng thông tối đa**.
- **Xung đột Bank (Bank Conflict)**: Nếu bước nhảy `stride` là bội số của $B$ (đặc biệt các lũy thừa của 2 như $16, 32, 64, 1024$), mọi yêu cầu liên tiếp lại dồn vào **cùng 1 bank** khiến tốc độ băng thông sụt giảm nghiêm trọng!

![Xen kẽ bộ nhớ (Memory Interleaving) giúp truy cập stride-1 không xung đột bank]({{ site.baseurl }}/public/images/diagrams/svg/03_01_bank_interleaving.svg)

## Bẫy Lũy thừa của 2 (Power-of-2 Stride Aliasing)

Không chỉ ở DRAM Banks hay GPU Shared Memory (32 banks), ngay cả trong **L1/L2 Cache kết hợp tập (Set-Associative Cache)** trên CPU, truy cập mảng kích thước lũy thừa của 2 (như cột của ma trận $1024 \times 1024$ `float`, stride = 4096 byte) sẽ ép toàn bộ phần tử rơi vào **cùng một Cache Set** → gây hiện tượng **Conflict Miss / Cache Thrashing** làm tốc độ tụt 3–5×!

**Mẹo kỹ thuật kinh điển**: Khi cần duyệt theo cột trên mảng kích thước lũy thừa của 2, chỉ cần cộng thêm phần đệm nhỏ vào chiều hàng (ví dụ `1024 + 16` hoặc `TILE + 1` trên GPU) để phá vỡ ước chung lớn nhất $\gcd(\text{stride}, B) = 1$.

## Bài tập

1. **Tính số bank xung đột**: Hệ thống có $B = 16$ memory banks. Xét 16 yêu cầu đọc liên tiếp với bước nhảy `stride = 1, 3, 4, 8, 16`. Trường hợp nào không xung đột, và trường hợp `stride = 4` chỉ tận dụng được bao nhiêu bank?
   <details><summary>Lời giải gợi ý</summary>
   Số bank được sử dụng là $B / \gcd(\text{stride}, B)$: `stride = 1` và `3` dùng đủ 16 bank (0 xung đột); `stride = 4` chỉ dùng $16/4 = 4$ bank (4-way conflict); `stride = 8` dùng 2 bank; `stride = 16` dồn hết vào 1 bank!
   </details>

2. **Tại sao số lẻ (như 33 hay 65) luôn tránh được xung đột với $B = 2^k$?**:
   <details><summary>Lời giải gợi ý</summary>
   Vì mọi số lẻ đều nguyên tố cùng nhau với $2^k$ ($\gcd(2m+1, 2^k) = 1$), nên $(r \cdot \text{stride}) \bmod 2^k$ quét đủ toàn bộ $2^k$ bank khác nhau.
   </details>
