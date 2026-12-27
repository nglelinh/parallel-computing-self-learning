---
layout: post
title: "Phần cứng đồng bộ, cài đặt barrier, affinity, số luồng"
chapter: '03'
order: 4
lang: vi
categories:
- chapter03
lesson_type: required
excerpt: "Cách phần cứng hỗ trợ lệnh nguyên tử, cài đặt rào chắn Barrier không bị kẹt và ghim luồng đúng nhân vật lý."
---

Trong các thuật toán lặp theo bước thời gian (mô phỏng nhiệt, Jacobi), không luồng nào được phép tính bước $t+1$ trước khi mọi luồng tính xong bước $t$. **Vấn đề:** nếu tự viết rào chắn đơn giản bằng `if (++count == P) count = 0;` rồi lặp lại ngay ở bước tiếp theo, các luồng nhanh có thể quay vòng trước khi luồng chậm kịp thoát vòng lặp `while (count < P)` → **treo vĩnh viễn!**

## Ý tưởng cốt lõi của lời giải

**Ý tưởng Rào chắn Đảo chiều (Sense-Reversing Barrier):** Mỗi luồng giữ một cờ địa phương `local_sense` đảo giữa `true/false` sau mỗi lần qua rào chắn. Luồng đến cuối cùng reset `count = 0` rồi lật cờ toàn cục `global_sense = local_sense`. Các luồng khác chờ đúng trạng thái `global_sense == local_sense`, đảm bảo không bao giờ bị lẫn giữa hai pha liên tiếp! Ngoài ra, ghim luồng (**Thread Affinity** `OMP_PROC_BIND=close/spread`) giữ luồng cố định trên nhân vật lý để không mất nóng L1/L2 cache.

![Cơ chế đồng bộ Rào chắn (Barrier): mọi luồng dừng đợi cho tới khi luồng cuối cùng chạm vạch]({{ site.baseurl }}/public/images/diagrams/svg/03_04_barrier_sync.svg)
*Cơ chế đồng bộ Rào chắn (Barrier): mọi luồng dừng đợi cho tới khi luồng cuối cùng chạm vạch*

<div class="textbook-statement" markdown="1">
**Chọn số luồng tối ưu.** Với tác vụ thuần tính toán (compute-bound), đặt số luồng bằng số **nhân vật lý** ($P_{\text{phys}}$); mở quá nhiều luồng (oversubscription) gây chuyển ngữ cảnh (context switch) và phá hủy cache.
</div>

```cpp
// Ý tưởng Sense-Reversing Barrier tái sử dụng an toàn
struct Barrier {
    std::atomic<int> count{0};
    std::atomic<bool> sense{false};
    int num_threads;
    void wait(bool &local_sense) {
        local_sense = !local_sense;
        if (count.fetch_add(1) == num_threads - 1) {
            count.store(0);
            sense.store(local_sense, std::memory_order_release);
        } else {
            while (sense.load(std::memory_order_acquire) != local_sense) {}
        }
    }
};
```

## Kiểm chứng nhanh bằng số liệu

Trên CPU 64 nhân, rào chắn tập trung (1 biến `count` chung) có chi phí $O(P)$ do tranh chấp 1 dòng cache; chuyển sang **Tree Barrier** hoặc **Dissemination Barrier** hạ chi phí xuống $O(\log P) = 6$ bước!

## Bài tập tự kiểm tra

1. Tại sao lệnh `fetch_add` ở rào chắn cần hỗ trợ phần cứng (như `LOCK XADD` trên x86 hay `LL/SC` trên ARM)?
2. Khi nào ta chọn `OMP_PROC_BIND=spread` thay vì `close`?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. Để đọc–cộng–ghi thực hiện không thể bị ngắt giữa chừng bởi nhân khác.
2. Chọn `spread` khi tác vụ bị nghẽn băng thông RAM (memory-bound) để trải đều luồng lên tất cả các socket, tận dụng tổng băng thông toàn máy.

</details>
