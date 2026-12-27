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

Câu lệnh tưởng chừng 1 bước `counter++` thực chất là 3 lệnh máy: **Đọc (Load) → Cộng 1 (Add) → Ghi (Store)**. Khi 2 luồng cùng chạy `counter++` trên `counter = 0`, cả hai đều đọc `0`, cộng thành `1`, rồi cùng ghi đè `1` — **mất 1 lần đếm!** Ngoài ra, trong bài toán Producer–Consumer, nếu Consumer cứ lặp `while (queue.empty()) {}` thì tốn $100\%$ CPU chỉ để chờ.

## Ý tưởng cốt lõi của lời giải

**Ý tưởng giải quyết:**

- **Mutex + RAII (`std::lock_guard`):** Biến đoạn đọc–sửa–ghi thành **đoạn tới hạn (critical section)** độc quyền; `lock_guard` tự động mở khóa ngay cả khi có ngoại lệ.
- **Biến điều kiện (`std::condition_variable`):** Cho Consumer **ngủ nhường CPU** cho tới khi Producer đẩy hàng vào và gọi `notify_one()`. Luôn truyền biểu thức kiểm tra `cv.wait(lk, [&]{ return !q.empty(); })` để chống *đánh thức giả (spurious wakeup)*!

![Mutex chỉ cho phép 1 luồng vào Đoạn Tới hạn tại một thời điểm]({{ site.baseurl }}/public/images/diagrams/svg/04_02_mutex_critical_section.svg)
*Mutex chỉ cho phép 1 luồng vào Đoạn Tới hạn tại một thời điểm*

<div class="textbook-statement" markdown="1">
**Nguyên tắc Đoạn Tới hạn tối giản.** Giữ đoạn nằm trong khóa `mutex` càng ngắn càng tốt — chỉ khóa đúng lúc chạm dữ liệu dùng chung, đừng bao giờ giữ khóa khi đang tính toán nặng hay chờ I/O!
</div>

```cpp
// Producer–Consumer an toàn với condition_variable
std::mutex mtx;
std::condition_variable cv;
std::queue<int> q;

// Consumer: ngủ cho đến khi hàng đợi khác rỗng (chống spurious wakeup)
std::unique_lock<std::mutex> lk(mtx);
cv.wait(lk, [&]{ return !q.empty(); });
int item = q.front(); q.pop();
lk.unlock(); // Mở khóa ngay trước khi xử lý item!
```

## Kiểm chứng nhanh bằng số liệu

Nếu 4 luồng chạy `counter++` $10^6$ lần *bên trong* 1 mutex chung, thực thi bị tuần tự hóa hoàn toàn (speedup $< 0{,}2\times$). Nếu mỗi luồng cộng vào biến cục bộ rồi chỉ khóa mutex **1 lần duy nhất** ở cuối để cộng dồn, thời gian giảm hơn $100\times$!

## Bài tập tự kiểm tra

1. Vì sao `cv.wait()` bắt buộc dùng `std::unique_lock` thay vì `std::lock_guard`?
2. Điều gì xảy ra nếu thay `cv.wait(lk, [&]{ return !q.empty(); })` bằng `if (q.empty()) cv.wait(lk);`?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. Vì `wait()` cần tạm thời mở khóa mutex khi luồng đi ngủ rồi khóa lại khi thức dậy; `lock_guard` không cho phép mở khóa giữa chừng.
2. Khi xảy ra *spurious wakeup* (hoặc Consumer khác nhanh tay lấy mất phần tử vừa đẩy), luồng sẽ gọi `q.front()` trên hàng đợi rỗng → crash!

</details>
