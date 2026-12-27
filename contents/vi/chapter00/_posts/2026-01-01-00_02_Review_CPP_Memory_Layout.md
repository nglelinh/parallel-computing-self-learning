---
layout: post
title: "Ôn C/C++, mảng và bố trí bộ nhớ"
chapter: '00'
order: 2
lang: vi
categories:
- chapter00
lesson_type: required
excerpt: "Tại sao hai vòng lặp tính cùng một kết quả trên ma trận lại chênh tốc độ tới 5–10 lần do bố trí bộ nhớ."
---

Sinh viên mới viết code C/C++ thường nghĩ mảng 2 chiều `A[i][j]` là một bảng vuông trên giấy, nên duyệt theo hàng trước hay cột trước đều như nhau. Thực tế, **bộ nhớ RAM chỉ là một dãy byte 1 chiều**. Nếu duyệt ngược chiều lưu trữ, mỗi lần đọc một phần tử sẽ làm trượt cache (cache miss), khiến CPU phải chờ RAM hàng trăm chu kỳ — chậm hơn 5–10 lần dù số phép toán y hệt nhau.

## Ý tưởng cốt lõi của lời giải

**Ý tưởng giải quyết:** Luôn cấp phát mảng 2D thành **một khối liền mạch 1 chiều** `A[i * cols + j]` và đặt vòng lặp theo chỉ số cuối `j` (bước nhảy `stride-1`) ở trong cùng. Khi CPU tải một dòng cache (64 byte = 8 số `double`), 7 phần tử tiếp theo đã nằm sẵn trong L1 cache miễn phí!

![Bố trí mảng 2D trong RAM: Row-Major (C/C++) so với Column-Major]({{ site.baseurl }}/public/images/diagrams/svg/00_02_row_vs_col_major.svg)
*Bố trí mảng 2D trong RAM: Row-Major (C/C++) so với Column-Major*

<div class="textbook-definition" markdown="1">
**Bố trí Row-Major (C/C++).** Phần tử $(i, j)$ của ma trận kích thước $M \times N$ nằm tại địa chỉ tuyến tính $\text{offset}(i, j) = i \cdot N + j$. Hai phần tử liên tiếp theo hàng cách nhau $1$ đơn vị (stride-1); theo cột cách nhau $N$ đơn vị (stride-$N$).
</div>

```cpp
// TỐT: duyệt theo hàng (stride-1, tận dụng toàn bộ cache line 64B)
double sum = 0.0;
for (int i = 0; i < N; ++i)
    for (int j = 0; j < N; ++j)
        sum += A[i * N + j];
```

## Kiểm chứng nhanh bằng số liệu

Với ma trận $4096 \times 4096$ kiểu `double` ($128\text{ MB}$), vòng lặp `i-j` (stride-1) chỉ cần $16{,}7\text{M} / 8 \approx 2{,}1\text{ triệu}$ lần tải cache line. Vòng lặp `j-i` (stride-4096 = $32\text{ KB}$) gây trượt cache gần như mọi phần tử, tăng lượng truyền RAM lên gần $8\times$.

## Bài tập tự kiểm tra

1. Tính chỉ số tuyến tính của phần tử `A[3][5]` trong ma trận $10 \times 8$ lưu theo Row-Major.
2. Nếu mỗi phần tử là `float` (4 byte) và dòng cache rộng 64 byte, một lần tải dòng cache mang về bao nhiêu phần tử liên tiếp?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. $\text{offset} = 3 \times 8 + 5 = 29$.
2. $64 / 4 = 16$ phần tử `float` liên tiếp.

</details>
