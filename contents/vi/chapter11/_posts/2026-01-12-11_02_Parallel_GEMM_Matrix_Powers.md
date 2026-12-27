---
layout: post
title: "Nhân ma trận phân tán (SUMMA / Cannon) và lũy thừa ma trận"
chapter: '11'
order: 2
lang: vi
categories: [chapter11]
lesson_type: required
excerpt: "Vì sao chia ma trận theo khối 2D (checkerboard) giảm lưu lượng mạng đi √P lần so với chia theo hàng 1D, và tính lũy thừa ma trận A^k trong O(log k) bước."
---

## Bài toán: Chia ma trận theo hàng 1D làm bùng nổ lưu lượng truyền thông khi số máy $P$ tăng

Muốn nhân hai ma trận lớn $C = A \times B$ ($N \times N$) trên $P$ máy phân tán: nếu chia $A$ theo từng dải hàng ngang (1D) cho $P$ máy, thì mỗi máy vẫn phải nhận **toàn bộ ma trận $B$** ($N^2$ phần tử) để tính phần hàng của mình — tổng dữ liệu di chuyển qua mạng không giảm khi tăng $P$!

## Ý tưởng cốt lõi: Phân hoạch lưới 2D (SUMMA) + Bình phương lặp cho $A^k$

Xếp $P = q \times q$ máy thành lưới vuông $q \times q$, mỗi máy giữ một khối con $(N/q) \times (N/q)$ của $A, B, C$. Trong thuật toán **SUMMA**:
- Ở mỗi bước $k$, máy giữ cột khối $k$ của $A$ chỉ quảng bá (broadcast) dọc theo **hàng máy** của mình; máy giữ hàng khối $k$ của $B$ chỉ quảng bá dọc theo **cột máy**.
- Tổng dữ liệu mỗi máy nhận giảm xuống chỉ còn **$O(N^2 / \sqrt{P})$** — tiết kiệm đúng **$\sqrt{P}$ lần** băng thông mạng so với chia 1D!

![Nhân ma trận phân tán 2D SUMMA]({{ site.baseurl }}/public/images/diagrams/svg/11_02_parallel_gemm_2d_summa.svg)

Để tính **lũy thừa ma trận $A^k$** (ứng dụng trong chuỗi Markov và đếm đường đi trên đồ thị), ta kết hợp GEMM song song với **bình phương lặp (repeated squaring)**: viết $k$ ở dạng nhị phân để chỉ cần $\lceil \log_2 k \rceil$ phép nhân ma trận thay vì $k - 1$ phép!

## Tự kiểm tra

1. Với $P = 64$ máy ($8 \times 8$), phân hoạch 2D SUMMA giảm lượng dữ liệu mỗi máy phải nhận đi bao nhiêu lần so với phân hoạch 1D theo hàng?
2. Để tính $A^{1000}$, phương pháp bình phương lặp cần tối đa bao nhiêu phép nhân ma trận?
