---
layout: post
title: "Mutex, đoạn tới hạn, biến điều kiện"
chapter: '04'
order: 2
lang: vi
categories:
- chapter04
lesson_type: required
excerpt: "Bảo vệ dữ liệu dùng chung khỏi race condition và cơ chế ngủ–đánh thức không tốn CPU bằng Condition Variable."
---

## Mutex, Đoạn tới hạn (Critical Section) và Biến điều kiện (Condition Variable)

Khi nhiều luồng cùng cập nhật một cấu trúc dữ liệu chia sẻ (hàng đợi, bảng băm, số dư tài khoản), ta phải bọc **Đoạn tới hạn (Critical Section)** bằng khóa loại trừ lẫn nhau **`std::mutex`** sao cho tại mỗi thời điểm chỉ có tối đa 1 luồng được phép đi vào.

![Mutex chỉ cho phép 1 luồng vào Đoạn Tới hạn tại một thời điểm]({{ site.baseurl }}/public/images/diagrams/svg/04_02_mutex_critical_section.svg)

## RAII Locking (`std::lock_guard`, `std::unique_lock`) và Hàng đợi Producer–Consumer

**Không bao giờ** gọi thủ công `mtx.lock()` và `mtx.unlock()` rời nhau — chỉ cần một lệnh `return` sớm hoặc ngoại lệ (exception) xảy ra ở giữa, khóa sẽ bị giữ vĩnh viễn gây treo toàn bộ hệ thống! Luôn dùng `std::lock_guard` (nhẹ nhất) hoặc `std::unique_lock` (bắt buộc khi đi kèm `std::condition_variable`).

Để một luồng Consumer chờ dữ liệu mới từ Producer mà **không đốt 100% CPU** bằng vòng lặp `while (q.empty());` (busy-wait), ta dùng **`std::condition_variable`** kèm **vòng kiểm tra điều kiện (predicate)** chống hiện tượng *Spurious Wakeup* (tỉnh dậy giả từ hệ điều hành):

```cpp
#include <condition_variable>
#include <mutex>
#include <queue>

template <typename T>
class ThreadSafeQueue {
    std::queue<T> q_;
    std::mutex mtx_;
    std::condition_variable cv_;
    bool closed_ = false;
public:
    void push(T item) {
        {
            std::lock_guard<std::mutex> lk(mtx_);
            q_.push(std::move(item));
        }
        cv_.notify_one(); // Thông báo sau khi đã nhả khóa để tránh wake-then-block!
    }

    bool pop(T& out) {
        std::unique_lock<std::mutex> lk(mtx_);
        // Luôn truyền predicate để chống Spurious Wakeup và Lost Wakeup!
        cv_.wait(lk, [&] { return !q_.empty() || closed_; });
        if (q_.empty()) return false;
        out = std::move(q_.front());
        q_.pop();
        return true;
    }

    void close() {
        { std::lock_guard<std::mutex> lk(mtx_); closed_ = true; }
        cv_.notify_all();
    }
};
```

## Những cạm bẫy thường gặp

- **Giữ khóa quá lâu (Coarse-Grained Locking)**: Thực hiện I/O, tính toán nặng hoặc gọi hàm bên ngoài trong khi đang giữ Mutex sẽ biến chương trình đa luồng thành tuần tự. Hãy thu hẹp vùng găng chỉ đúng vài dòng cập nhật cấu trúc dữ liệu.
- **Dùng `if (q.empty()) cv.wait(lk);` thay vì `while` / predicate**: Hệ điều hành có thể đánh thức luồng dù điều kiện chưa thỏa (*spurious wakeup*), khiến `q.front()` gây sập chương trình!

## Bài tập

1. **Giải thích "Wake-then-Block"**: Tại sao trong hàm `push()` ở trên ta mở một khối `{ ... }` để `lock_guard` nhả khóa *trước* khi gọi `cv_.notify_one()`?
   <details><summary>Lời giải gợi ý</summary>
   Nếu gọi `notify_one()` khi vẫn đang giữ `mtx_`, luồng Consumer tỉnh dậy lập tức cố khóa `mtx_`, bị chặn và ngủ lại ngay — tốn thêm 2 lần chuyển ngữ cảnh vô ích.
   </details>

2. **Đọc nhiều – Ghi ít (`std::shared_mutex`)**: Với bảng cấu hình đọc 99% và chỉ ghi 1%, nên thay `std::mutex` bằng khóa gì để nhiều luồng cùng đọc song song?
   <details><summary>Lời giải gợi ý</summary>
   Dùng `std::shared_mutex` (Reader-Writer Lock): luồng đọc dùng `std::shared_lock` (cho phép đọc đồng thời), luồng ghi dùng `std::unique_lock` (độc quyền).
   </details>
