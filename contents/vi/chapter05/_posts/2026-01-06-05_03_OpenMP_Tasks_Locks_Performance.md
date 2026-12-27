---
layout: post
title: "Task, khóa, hiệu năng OpenMP"
chapter: '05'
order: 3
lang: vi
categories:
- chapter05
lesson_type: required
excerpt: "Song song hóa bài toán đệ quy và duyệt cây/đồ thị bằng `#pragma omp task` và ngưỡng cắt cutoff."
---

`#pragma omp for` bất lực trước danh sách liên kết (`while (p != nullptr)`), cây nhị phân hay thuật toán chia để trị như Quicksort/Mergesort vì ta không biết trước số bước lặp. **Vấn đề:** làm sao sinh công việc song song một cách linh hoạt ngay trong lúc chạy mà không làm nổ bộ nhớ vì hàng triệu tác vụ tí hon?

## Ý tưởng cốt lõi của lời giải

**Ý tưởng OpenMP Task + Ngưỡng cắt (Cutoff):** Một luồng duy nhất (`#pragma omp single`) đứng ra sinh các `#pragma omp task` đẩy vào bể tác vụ chung; các luồng rảnh tự động lấy chạy (kết hợp Work Stealing), và đồng bộ kết quả con bằng `#pragma omp taskwait`. Để tránh overhead, luôn kèm điều kiện `if (n > CUTOFF)` (hoặc nhánh tuần tự khi bài toán con nhỏ) để dừng đẻ thêm task!

![Cây tác vụ OpenMP (#pragma omp task và taskwait) kèm ngưỡng cắt cutoff]({{ site.baseurl }}/public/images/diagrams/svg/05_03_openmp_task_dag.svg)
*Cây tác vụ OpenMP (#pragma omp task và taskwait) kèm ngưỡng cắt cutoff*

<div class="textbook-statement" markdown="1">
**Bẫy quên `single` khi dùng `task`.** Nếu viết `#pragma omp task` trực tiếp trong `#pragma omp parallel` mà quên bọc `#pragma omp single`, cả $P$ luồng sẽ đồng loạt tạo ra $P$ bản sao giống hệt nhau của cùng một cây tác vụ!
</div>

```cpp
long fib(int n) {
    if (n < 20) return fib_serial(n); // Ngưỡng cắt cutoff: tránh nổ task!
    long x, y;
    #pragma omp task shared(x)
    x = fib(n - 1);
    #pragma omp task shared(y)
    y = fib(n - 2);
    #pragma omp taskwait
    return x + y;
}
// Gọi từ bên ngoài:
// #pragma omp parallel
// #pragma omp single
// ans = fib(42);
```

## Kiểm chứng nhanh bằng số liệu

Tính `fib(42)` không có cutoff sẽ sinh hơn **500 triệu task** (tràn RAM/chậm hàng chục lần); đặt cutoff `n < 25` chỉ sinh khoảng $10^4$ task, chạy mượt trên 8 nhân với speedup $\approx 6{,}8\times$.

## Bài tập tự kiểm tra

1. Tại sao biến `x, y` trong hàm `fib` trên phải đánh dấu `shared(x)` chứ không để mặc định?
2. Mệnh đề `nowait` trên `#pragma omp for nowait` giúp giảm chi phí gì?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. Trong `#pragma omp task`, biến cục bộ chưa shared ở vùng ngoài mặc định trở thành `firstprivate` — nếu không ghi `shared(x)`, kết quả ghi vào bản sao rồi mất hút!
2. Bỏ rào chắn ngầm (implicit barrier) ở cuối vòng `for` khi hai vòng lặp kế tiếp độc lập nhau.

</details>
