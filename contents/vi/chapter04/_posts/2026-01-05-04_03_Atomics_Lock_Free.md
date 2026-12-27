---
layout: post
title: "Atomic và lập trình lock-free"
chapter: '04'
order: 3
lang: vi
categories:
- chapter04
lesson_type: required
excerpt: "Loại bỏ khóa Mutex bằng lệnh phần cứng Compare-And-Swap (CAS) và cái bẫy bộ nhớ tái sắp xếp."
---

## Biến nguyên tử (`std::atomic`), CAS và Lập trình Không khóa (Lock-Free)

Khóa `std::mutex` có thể tốn hàng trăm đến hàng nghìn nano-giây nếu bị tranh chấp (gọi system call `futex` đưa luồng vào trạng thái ngủ). Với các bộ đếm đơn giản, cờ trạng thái hoặc hàng đợi siêu nhanh, **`std::atomic<T>`** sử dụng trực tiếp lệnh phần cứng (như `LOCK XADD`, `LOCK CMPXCHG`) mà **không cần khóa hệ điều hành**.

![Vòng lặp Compare-And-Swap (CAS) cập nhật biến nguyên tử không cần khóa]({{ site.baseurl }}/public/images/diagrams/svg/04_03_atomic_cas_loop.svg)

## Vòng lặp Compare-And-Swap (CAS) và `memory_order`

Phép toán nền tảng của mọi cấu trúc Lock-Free là **CAS (`compare_exchange_weak`)**: so sánh giá trị hiện tại với `expected`; nếu khớp thì ghi `desired` và trả về `true`, nếu có luồng khác vừa sửa trước thì tự động nạp giá trị mới vào `expected` để thử lại:

```cpp
// Cập nhật giá trị lớn nhất toàn cục không cần Mutex bằng vòng lặp CAS
void atomic_max(std::atomic<double>& target, double candidate) {
    double cur = target.load(std::memory_order_relaxed);
    while (cur < candidate &&
           !target.compare_exchange_weak(cur, candidate,
                                         std::memory_order_release,
                                         std::memory_order_relaxed)) {
        // cur đã tự động được cập nhật thành giá trị mới nhất để kiểm tra lại
    }
}
```

### Chọn đúng `std::memory_order`

| Thứ tự bộ nhớ | Ý nghĩa đảm bảo | Ứng dụng điển hình |
|---|---|---|
| **`seq_cst`** (Mặc định) | Toàn bộ luồng thấy cùng một thứ tự toàn cục (an toàn nhất) | Dùng mặc định khi chưa chứng minh được nút cổ chai |
| **`acquire` / `release`** | Mọi ghi *trước* `store(release)` chắc chắn hiển thị *sau* `load(acquire)` | Truyền dữ liệu Producer → Consumer (như cờ `ready`) |
| **`relaxed`** | Chỉ đảm bảo bản thân phép tính nguyên tử, **không** đảm bảo thứ tự lệnh xung quanh | Biến đếm thống kê thuần túy (`hits.fetch_add(1, relaxed)`) |

## Những cạm bẫy kinh điển của Lock-Free

- **Bài toán ABA**: Luồng 1 đọc đỉnh stack là `A`, bị tạm dừng; Luồng 2 pop `A`, pop `B`, rồi push lại đúng địa chỉ `A`. Khi Luồng 1 tỉnh dậy, CAS thấy vẫn là `A` nên tưởng stack không đổi! Khắc phục bằng **Tagged Pointer** (gắn thêm bộ đếm phiên bản) hoặc Hazard Pointers.
- **Tranh chấp Cache Line vẫn tồn tại**: `std::atomic` vẫn chịu hiệu ứng MESI bounce (~40 ns) nếu 64 nhân cùng đập `fetch_add` vào 1 biến — lúc này vẫn phải dùng **cộng cục bộ rồi gộp**!

## Bài tập

1. **Chọn `memory_order` cho cặp cờ `ready`**: Luồng 1 ghi `payload = 123; ready.store(true, ...);`. Luồng 2 chờ `while (!ready.load(...)); use(payload);`. Nên dùng cặp `memory_order` nào nhẹ nhất mà vẫn 100% đúng trên CPU ARM?
   <details><summary>Lời giải gợi ý</summary>
   Luồng 1 dùng `std::memory_order_release`, Luồng 2 dùng `std::memory_order_acquire`. (Nếu dùng `relaxed` trên ARM, CPU có thể đảo thứ tự đọc `payload` trước `ready` và đọc phải rác!)
   </details>
