---
layout: post
title: "Mô hình lập trình: SPMD, song song dữ liệu, song song tác vụ"
chapter: '01'
order: 4
lang: vi
categories:
- chapter01
lesson_type: required
excerpt: "Cách tổ chức mã nguồn sạch sẽ qua SPMD và phân biệt khi nào nên chọn song song dữ liệu hay tác vụ."
---

Chẳng lẽ chạy trên 1.000 nhân thì lập trình viên phải viết 1.000 file mã nguồn khác nhau? **Vấn đề đặt ra** là tìm một mô hình lập trình duy nhất vừa gọn để viết 1 lần, vừa diễn đạt tự nhiên cả bài toán mảng đều (nhân ma trận) lẫn bài toán bất quy tắc (đệ quy cây, đồ thị).

## Ý tưởng cốt lõi của lời giải

**Ý tưởng SPMD (Single Program, Multiple Data):** Mọi luồng/tiến trình chạy **cùng một file chương trình**, nhưng mỗi luồng hỏi định danh riêng (`tid` / `rank`) để tự tính phần dữ liệu mình phụ trách (`start..end`). Trên nền SPMD, ta chọn một trong hai kiểu phân rã:

- **Song song dữ liệu:** Chia mảng thành các lát bằng nhau (OpenMP `for`, CUDA kernel).
- **Song song tác vụ:** Biểu diễn bài toán thành đồ thị phụ thuộc DAG các công việc không đều (OpenMP `task`, thread pool).

![So sánh Song song Dữ liệu (Data Parallelism) và Song song Tác vụ (Task Parallelism)]({{ site.baseurl }}/public/images/diagrams/svg/01_04_data_vs_task_parallel.svg)
*So sánh Song song Dữ liệu (Data Parallelism) và Song song Tác vụ (Task Parallelism)*

<div class="textbook-definition" markdown="1">
**Mô hình SPMD.** Một chương trình duy nhất được thực thi đồng thời bởi $P$ luồng/tiến trình với chỉ số $r \in \{0, 1, \dots, P-1\}$. Đường đi thực thi và miền dữ liệu của mỗi đơn vị phụ thuộc vào $r$.
</div>

```cpp
// Công thức chia đều N phần tử cho P luồng trong SPMD (xử lý cả khi N không chia hết cho P)
int base = N / P, rem = N % P;
int start = tid * base + (tid < rem ? tid : rem);
int count = base + (tid < rem ? 1 : 0);
int end   = start + count;
```

## Kiểm chứng nhanh bằng số liệu

Với $N = 10$ phần tử và $P = 3$ luồng: `base = 3, rem = 1`. Luồng 0 nhận `[0..4)` (4 phần tử), luồng 1 nhận `[4..7)` (3 phần tử), luồng 2 nhận `[7..10)` (3 phần tử) — chênh lệch tối đa đúng $1$ phần tử!

## Bài tập tự kiểm tra

1. Dùng công thức SPMD trên, tính `[start, end)` cho từng luồng khi $N = 14, P = 4$.
2. Thuật toán Quicksort đệ quy nên dùng song song dữ liệu hay song song tác vụ? Vì sao?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. `base = 3, rem = 2` ⇒ T0: `[0,4)`, T1: `[4,8)`, T2: `[8,11)`, T3: `[11,14)`.
2. **Song song tác vụ**, vì hai nhánh đệ quy sau bước partition có kích thước không bằng nhau và sinh động theo thời gian chạy.

</details>
