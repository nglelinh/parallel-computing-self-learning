---
layout: post
title: "Cân bằng tải: phân công tĩnh và động, work stealing, bài toán song song độc lập"
chapter: '02'
order: 4
lang: vi
categories:
- chapter02
lesson_type: required
excerpt: "Tại sao một nhân chạy chậm lại kéo cả 15 nhân kia ngồi chờ và cơ chế Work Stealing giải quyết thế nào."
---

## Cân bằng tải (Load Balancing) và bài toán Kẻ về đích cuối cùng

Trong hệ thống song song có rào cản đồng bộ, **thời gian hoàn thành của cả nhóm bằng thời gian của luồng chạy chậm nhất**:

$$T_{\text{total}} = \max_{0 \le i < p} T_i$$

Nếu 7 nhân xong việc sau 1 giây còn 1 nhân gặp vùng dữ liệu dày đặc phải chạy 9 giây (ví dụ vẽ tập Mandelbrot, nhân ma trận tam giác, hay duyệt đồ thị có đỉnh bậc rất lớn), thì hiệu suất của cả hệ thống 8 nhân lập tức rớt thảm hại!

![So sánh phân công tĩnh bị lệch tải và phân công động / Work Stealing]({{ site.baseurl }}/public/images/diagrams/svg/02_04_load_balancing.svg)

## Bốn chiến lược lập lịch kinh điển

| Chiến lược | Cơ chế chia việc | Chi phí điều phối | Phù hợp nhất khi |
|---|---|---|---|
| **Static (Khối đều)** | Chia đều $N/p$ vòng lặp liên tiếp ngay từ đầu | **0** (tốt nhất cho Cache) | Chi phí mỗi vòng lặp đồng đều (SAXPY, cộng ảnh) |
| **Static Cyclic / Guided** | Chia khối nhỏ dần theo chu kỳ (block-cyclic) | Rất thấp | Tải tăng/giảm đơn điệu (khử Gauss, ma trận tam giác) |
| **Dynamic (Hàng đợi chung)** | Luồng nào xong trước lấy thêm `chunk` mới từ hàng đợi | Trung bình–Cao (tranh chấp khóa) | Tải biến thiên khó đoán (Ray Tracing, Mandelbrot) |
| **Work Stealing** | Mỗi nhân có hàng đợi `deque` riêng; nhân rảnh "trộm" việc ở đuôi hàng đợi nhân khác | **Rất thấp khi bận**, tự cân bằng khi rảnh | Bài toán đệ quy, cây, đồ thị (OpenMP Tasks, Intel TBB, Tokio, Cilk) |

## Cơ chế Work Stealing (Đánh cắp công việc)

Trong bộ lập lịch **Work Stealing** (Chase-Lev Deque):
- Mỗi nhân CPU tự thêm (`push_bottom`) và lấy (`pop_bottom`) tác vụ mới nhất ở **đầu dưới (LIFO)** hàng đợi riêng — giữ cực tốt tính cục bộ Cache và **không cần khóa** với các nhân khác.
- Chỉ khi một nhân bị hết việc, nó mới chọn ngẫu nhiên một nhân nạn nhân và **trộm (`steal_top`) tác vụ cũ nhất ở đầu trên (FIFO)** — thường là nhánh cây lớn nhất, giúp giảm số lần trộm việc về sau!

## Bài tập

1. **Chọn chiến lược cho vòng lặp tam giác**: Vòng lặp `for (int i = 0; i < N; ++i) for (int j = 0; j < i; ++j) ...` có công việc hàng $i$ tỷ lệ thuận với $i$. Nếu chia Static mặc định trên 4 nhân, nhân 3 phải làm gấp mấy lần nhân 0? Nên đổi sang chiến lược nào?
   <details><summary>Lời giải gợi ý</summary>
   Nhân 0 làm diện tích $\approx \frac{1}{16}$ tam giác, nhân 3 làm $\approx \frac{7}{16}$ (gấp **7 lần** nhân 0!). Đổi sang `schedule(static, 16)` (cyclic) hoặc `schedule(guided)` để cân bằng tải ngay lập tức với chi phí rất thấp.
   </details>

2. **Chọn kích thước `chunk` cho `dynamic`**: Điều gì xảy ra nếu chọn `chunk = 1` vs `chunk = N/p` trong lập lịch Dynamic?
   <details><summary>Lời giải gợi ý</summary>
   `chunk = 1` cân bằng tải tốt nhất nhưng gây tắc nghẽn nghiêm trọng do tranh chấp hàng đợi chung và phá vỡ Cache Line; `chunk = N/p` quay về Static (lệch tải). Thực tế chọn `chunk` đủ lớn để mỗi mảnh chạy ít nhất vài chục micro-giây.
   </details>
