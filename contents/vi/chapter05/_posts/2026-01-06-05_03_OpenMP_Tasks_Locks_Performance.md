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

## OpenMP Tasks (`#pragma omp task`) cho Đệ quy, Cây và Đồ thị

`#pragma omp parallel for` chỉ hoạt động với vòng lặp `for` biết trước số bước. Với các bài toán **đệ quy, chia để trị (Quicksort, Mergesort), duyệt cây hoặc đồ thị phụ thuộc DAG**, ta dùng **OpenMP Tasks** chạy trên bộ lập lịch Work Stealing.

![Cây tác vụ OpenMP (#pragma omp task và taskwait) kèm ngưỡng cắt cutoff]({{ site.baseurl }}/public/images/diagrams/svg/05_03_openmp_task_dag.svg)

## Quy tắc vàng: Luôn đặt ngưỡng cắt `cutoff`!

Nếu sinh task cho tới tận trường hợp cơ sở (`n <= 1`), hàng triệu task siêu nhỏ sẽ làm chi phí điều phối vượt xa thời gian tính toán! Luôn dùng mệnh đề `if (n > CUTOFF)` hoặc nhánh tuần tự khi bài toán con nhỏ hơn ngưỡng (ví dụ `n < 2048`):

```cpp
// Mẫu chuẩn: #pragma omp parallel -> #pragma omp single (chỉ 1 luồng gieo gốc!)
void parallel_mergesort(int* a, int* tmp, int lo, int hi) {
    int n = hi - lo;
    if (n <= 1) return;
    if (n < 4096) { std::sort(a + lo, a + hi); return; } // Cutoff tuần tự!

    int mid = lo + n / 2;
    #pragma omp task shared(a, tmp)
    parallel_mergesort(a, tmp, lo, mid);

    #pragma omp task shared(a, tmp)
    parallel_mergesort(a, tmp, mid, hi);

    #pragma omp taskwait // Chờ cả 2 nhánh con hoàn tất trước khi trộn (merge)
    std::merge(a + lo, a + mid, a + mid, a + hi, tmp + lo);
    std::copy(tmp + lo, tmp + hi, a + lo);
}
```

## Bài tập

1. **Tại sao phải bọc lời gọi gốc trong `#pragma omp single`?**
   <details><summary>Lời giải gợi ý</summary>
   Nếu không có `single`, cả $p$ luồng trong vùng `parallel` sẽ cùng gọi `parallel_mergesort` và chạy trùng lặp toàn bộ bài toán $p$ lần! `single` chỉ cho 1 luồng tạo task gốc, còn các luồng khác rảnh ở barrier sẽ tự động đánh cắp (steal) các task con.
   </details>
