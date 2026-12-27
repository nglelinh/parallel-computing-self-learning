---
layout: post
title: "for, schedule, reduction"
chapter: '05'
order: 2
lang: vi
categories:
- chapter05
lesson_type: required
excerpt: "Phân chia vòng lặp một dòng bằng `omp parallel for`, chọn đúng `schedule` và gộp tổng không khóa với `reduction`."
---

Khi song song hóa vòng `for`, ta đối mặt ngay hai vấn đề quen thuộc: (1) cộng dồn `sum += f(i)` gây Data Race, mà thêm `#pragma omp critical` thì chậm thảm hại; (2) nếu vòng lặp có thời gian mỗi bước không đều (như duyệt ma trận tam giác), chia đều mặc định làm lệch tải.

## Ý tưởng cốt lõi của lời giải

**Ý tưởng giải quyết của OpenMP:**

- **`reduction(+:sum)`:** Trình biên dịch tự tạo 1 bản sao cục bộ `sum_local = 0` cho từng luồng (không xung đột, không false sharing!), cuối vòng lặp mới cộng gộp $P$ bản sao lại đúng 1 lần!
- **`schedule(kind, chunk)`:** Dùng `static` (mặc định, ít overhead nhất) khi các bước bằng nhau; dùng `dynamic, chunk` hoặc `guided` khi thời gian mỗi bước lệch mạnh (như ma trận tam giác hay ray tracing).

![So sánh 3 chiến lược lập lịch OpenMP: static, dynamic và guided]({{ site.baseurl }}/public/images/diagrams/svg/05_02_openmp_schedules.svg)
*So sánh 3 chiến lược lập lịch OpenMP: static, dynamic và guided*

<div class="textbook-statement" markdown="1">
**Điều kiện dùng `#pragma omp parallel for`.** Vòng lặp phải ở dạng chuẩn (số vòng lặp biết trước khi vào vòng) và **không có phụ thuộc giữa các vòng lặp** (loop-carried dependency, như `a[i] = a[i-1] + 1`).
</div>

```cpp
// Tính gần đúng số Pi bằng tích phân hình thang — 1 dòng OpenMP chuẩn mực
double sum = 0.0, step = 1.0 / N;
#pragma omp parallel for schedule(static) reduction(+:sum)
for (long i = 0; i < N; ++i) {
    double x = (i + 0.5) * step;
    sum += 4.0 / (1.0 + x * x);
}
double pi = step * sum;
```

## Kiểm chứng nhanh bằng số liệu

Tính $\pi$ với $N = 10^8$ trên 8 nhân: `#pragma omp critical` tốn $4{,}2\text{ s}$ (chậm hơn tuần tự $15\times$!); đổi sang `reduction(+:sum)` chạy xong trong $0{,}038\text{ s}$ (tăng tốc **$7{,}4\times$**!).

## Bài tập tự kiểm tra

1. Vòng lặp `for (int i = 0; i < N; ++i) for (int j = i; j < N; ++j)` (tam giác trên) nên dùng `schedule(static)` hay `schedule(guided)`? Vì sao?
2. Mệnh đề `collapse(2)` dùng trong tình huống nào?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. `schedule(guided)` (hoặc `static, 1` / `dynamic, 16`), vì hàng đầu `i=0` dài $N$ còn hàng cuối chỉ dài $1$ — `static` mặc định sẽ dồn gần hết việc vào luồng đầu.
2. Khi vòng ngoài quá ít bước (ví dụ chỉ 4 hàng trên máy 16 nhân), `collapse(2)` gộp 2 vòng lặp lồng nhau thành 1 không gian chỉ số lớn để chia đủ cho mọi nhân.

</details>
