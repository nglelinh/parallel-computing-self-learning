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

## Mô hình Fork–Join của OpenMP và Quản lý Phạm vi Biến

**OpenMP** cho phép song song hóa mã C/C++ chỉ bằng các chỉ thị tiền xử lý `#pragma omp` — nếu biên dịch không bật `-fopenmp`, mã vẫn chạy tuần tự bình thường. Mô hình thực thi của OpenMP là **Fork–Join**: luồng chính (*master*) tách thành một đội luồng tại `#pragma omp parallel`, thực thi song song, rồi đồng bộ tại **rào chắn ẩn (implicit barrier)** ở cuối khối.

![Mô hình Fork–Join của OpenMP: tự động sinh đội luồng và đồng bộ ở cuối vùng parallel]({{ site.baseurl }}/public/images/diagrams/svg/05_01_openmp_fork_join.svg)

## Quy tắc vàng: Luôn khai báo `default(none)`!

Nguồn gốc số 1 của bug OpenMP là quên phân loại biến chia sẻ (`shared`) hay biến riêng (`private`):

| Mệnh đề phạm vi | Hành vi đối với từng luồng trong vùng `parallel` |
|---|---|
| **`shared(x)`** | Tất cả luồng trỏ vào **cùng 1 vùng nhớ `x`** (cần đồng bộ nếu ghi!) |
| **`private(x)`** | Mỗi luồng có bản sao riêng **chưa khởi tạo giá trị** |
| **`firstprivate(x)`** | Mỗi luồng có bản sao riêng **được chép sẵn giá trị ban đầu** từ ngoài vào |
| **`default(none)`** | Bắt buộc trình biên dịch báo lỗi nếu quên khai báo rõ phạm vi cho bất kỳ biến nào! |

```cpp
#include <omp.h>
#include <cstdio>

int main() {
    int factor = 10;
    #pragma omp parallel default(none) firstprivate(factor)
    {
        int tid = omp_get_thread_num();
        int nthreads = omp_get_num_threads();
        int local_val = tid * factor; // Biến khai báo trong khối mặc định là private
        #pragma omp critical
        printf("Thread %d / %d -> %d\n", tid, nthreads, local_val);
    }
}
```

## Bài tập

1. **Lỗi biến chưa khởi tạo**: Trong `#pragma omp parallel private(x)` với `int x = 5;` ở ngoài, giá trị của `x` bên trong khối là bao nhiêu? Sửa thế nào để mỗi luồng nhận giá trị `5`?
   <details><summary>Lời giải gợi ý</summary>
   Với `private(x)`, `x` bên trong **chưa được khởi tạo** (giá trị rác!). Phải đổi thành `firstprivate(x)`.
   </details>
