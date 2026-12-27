---
layout: post
title: "Vùng parallel, phạm vi biến shared/private"
chapter: '05'
order: 1
lang: vi
categories:
- chapter05
lesson_type: required
excerpt: "Biến mã tuần tự thành song song chỉ bằng chỉ thị trình biên dịch và tránh lỗi ngầm về phạm vi biến."
---

Viết tay Pthreads cho một vòng lặp tính toán đơn giản mất tới 40–50 dòng quản lý struct, chia đoạn `start..end`, tạo/join luồng. **Vấn đề:** làm sao song song hóa mã C/C++ hiện có nhanh gọn mà vẫn giữ nguyên cấu trúc thuật toán gốc?

## Ý tưởng cốt lõi của lời giải

**Ý tưởng OpenMP (Fork–Join):** Dùng các chỉ thị `#pragma omp ...` để hướng dẫn trình biên dịch tự sinh mã tạo đội luồng tại đầu khối (**Fork**) và tự động đồng bộ hợp nhất ở cuối khối (**Join**). Điểm sống còn cần kiểm soát là **phạm vi biến**: biến khai báo *ngoài* vùng mặc định là `shared` (dùng chung), biến khai báo *trong* vùng là `private` (riêng từng luồng). Luôn viết **`default(none)`** để trình biên dịch ép bạn khai báo tường minh mọi biến — chặn đứng 90% lỗi data race vô ý!

![Mô hình Fork–Join của OpenMP: tự động sinh đội luồng và đồng bộ ở cuối vùng parallel]({{ site.baseurl }}/public/images/diagrams/svg/05_01_openmp_fork_join.svg)
*Mô hình Fork–Join của OpenMP: tự động sinh đội luồng và đồng bộ ở cuối vùng parallel*

<div class="textbook-statement" markdown="1">
**Thói quen lập trình OpenMP an toàn.** Luôn thêm `default(none)` kèm danh sách `shared(...)` và `private(...)` / `firstprivate(...)`. Biến `private` *không* tự khởi tạo từ giá trị bên ngoài — nếu cần kế thừa giá trị ban đầu, dùng `firstprivate`.
</div>

```cpp
#include <omp.h>
int n = 1000;
#pragma omp parallel default(none) shared(n, a, b)
{
    int tid = omp_get_thread_num();   // private tự động
    int nthreads = omp_get_num_threads();
    // ... mỗi luồng làm việc trên phần của mình
}
```

## Kiểm chứng nhanh bằng số liệu

Chi phí một cặp Fork–Join trên OpenMP hiện đại (dùng thread pool ẩn bên dưới) chỉ khoảng $1\text{–}3\,\mu\text{s}$, thấp hơn tạo `std::thread` mới gần $10\times$!

## Bài tập tự kiểm tra

1. Biến `int tmp;` khai báo *trước* `#pragma omp parallel` rồi gán `tmp = a[i]*2;` bên trong vòng lặp sẽ gây lỗi gì?
2. Khác biệt giữa `private(x)` và `firstprivate(x)` là gì?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. `tmp` mặc định là `shared`, mọi luồng cùng ghi đè lên một ô nhớ `tmp` ⇒ Data Race! Hãy khai báo `tmp` ngay bên trong khối hoặc ghi `private(tmp)`.
2. `private(x)` tạo bản sao chưa khởi tạo; `firstprivate(x)` sao chép giá trị của `x` trước khi vào vùng song song.

</details>
