---
layout: post
title: "Pthreads và C++ threads"
chapter: '04'
order: 1
lang: vi
categories:
- chapter04
lesson_type: required
excerpt: "Quản lý vòng đời luồng hệ điều hành, truyền dữ liệu an toàn và vì sao dùng chung Heap nhưng tách riêng Stack."
---

## Tiến trình (Process) vs Luồng (Thread) và `std::thread` / `std::jthread`

Mỗi **Tiến trình (Process)** sở hữu không gian địa chỉ ảo tách biệt do hệ điều hành cô lập; giao tiếp giữa các tiến trình cần IPC (pipe, socket, shared memory). Trong khi đó, các **Luồng (Threads)** trong cùng một tiến trình **chia sẻ chung Heap, biến toàn cục và bộ mô tả file**, nhưng mỗi luồng sở hữu **Stack, bộ đếm chương trình (PC) và tập thanh ghi CPU riêng**.

![Mô hình bộ nhớ đa luồng: Heap & Global dùng chung, mỗi luồng có Stack & thanh ghi riêng]({{ site.baseurl }}/public/images/diagrams/svg/04_01_process_threads_memory.svg)

## Mẫu quản lý vòng đời luồng hiện đại trong C++11/20

Trong C++ hiện đại, hãy ưu tiên `std::thread` (hoặc `std::jthread` từ C++20 — tự động gọi `join()` trong destructor theo nguyên lý RAII) thay vì gọi trực tiếp `pthread_create`. Khi truyền tham số theo tham chiếu, bắt buộc bọc bằng `std::ref(x)` vì hàm tạo `std::thread` mặc định sao chép tham số theo giá trị.

```cpp
#include <iostream>
#include <numeric>
#include <thread>
#include <vector>

void partial_sum(const std::vector<double>& a, size_t lo, size_t hi, double& out) {
    double s = 0.0; // Biến cục bộ trên Stack/Thanh ghi -> tránh False Sharing!
    for (size_t i = lo; i < hi; ++i) s += a[i];
    out = s;
}

int main() {
    const size_t N = 10'000'000;
    std::vector<double> a(N, 1.0);
    unsigned T = std::max(1u, std::thread::hardware_concurrency());
    std::vector<double> partials(T, 0.0);
    std::vector<std::thread> workers;

    size_t chunk = (N + T - 1) / T;
    for (unsigned t = 0; t < T; ++t) {
        size_t lo = t * chunk;
        size_t hi = std::min(N, lo + chunk);
        workers.emplace_back(partial_sum, std::cref(a), lo, hi, std::ref(partials[t]));
    }
    for (auto& w : workers) w.join(); // Bắt buộc join() trước khi hủy std::thread!

    double total = std::accumulate(partials.begin(), partials.end(), 0.0);
    std::cout << "Total = " << total << "\n";
}
```

## Những cạm bẫy thường gặp

- **Quên gọi `join()` hoặc `detach()`**: Nếu một đối tượng `std::thread` vẫn đang `joinable()` khi ra khỏi phạm vi (hoặc khi có ngoại lệ), destructor của nó gọi ngay **`std::terminate()`** làm sập toàn bộ chương trình! (Dùng `std::jthread` của C++20 sẽ loại bỏ hoàn toàn lỗi này.)
- **Con trỏ treo (Dangling Reference) khi `detach()`**: Luồng nền tham chiếu đến biến cục bộ trên Stack của hàm cha đã thoát → lỗi truy cập bộ nhớ nghiêm trọng.
- **Tạo quá nhiều luồng (Oversubscription)**: Khởi tạo 1,000 luồng CPU-bound trên máy 8 nhân gây context-switch liên tục; hãy dùng **Thread Pool** có kích thước bằng `std::thread::hardware_concurrency()`.

## Bài tập

1. **Tại sao cần `std::ref`?**: Đoạn mã `std::thread t(inc, x);` với `void inc(int& v)` sẽ báo lỗi biên dịch gì và cách sửa?
   <details><summary>Lời giải gợi ý</summary>
   `std::thread` sao chép đối số vào kho lưu trữ nội bộ rồi truyền dạng rvalue, không thể ràng buộc vào tham chiếu không-const `int&`. Sửa bằng `std::thread t(inc, std::ref(x));`.
   </details>

2. **Chi phí tạo luồng vs Thread Pool**: Tại sao máy chủ web xử lý 10,000 yêu cầu/giây không tạo `std::thread` mới cho từng yêu cầu?
   <details><summary>Lời giải gợi ý</summary>
   Mỗi lần `pthread_create` tốn ~10–50 µs và cấp phát vài MB stack ảo; dùng Thread Pool cố định giúp tái sử dụng luồng với độ trễ đẩy việc xuống dưới ~1 µs.
   </details>
