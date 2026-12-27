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

Trong bài toán vẽ tập Mandelbrot hay kiểm tra số nguyên tố trên đoạn $[1, N]$, số phép tính cho từng phần tử chênh nhau hàng trăm lần. Nếu chia đều chỉ số kiểu tĩnh (`0..N/4`, `N/4..N/2`, ...), 3 nhân làm xong trong $0{,}2\text{ s}$ rồi ngồi chơi nhìn nhân thứ 4 cày tiếp $3{,}8\text{ s}$! **Thời gian chạy song song luôn bị chốt bởi kẻ về đích cuối cùng: $T_P = \max_i T_i$.**

## Ý tưởng cốt lõi của lời giải

**Ý tưởng giải quyết:**

- **Chia khối nhỏ + Phân công động (Dynamic Scheduling):** Chặt việc thành nhiều gói nhỏ (chunk) cho vào hàng đợi chung; nhân nào xong sớm tự lấy gói tiếp theo. Nhược điểm: nếu hàng đợi trung tâm bị tranh chấp khóa quá nhiều khi $P$ lớn.
- **Work Stealing (Đánh cắp việc):** Mỗi nhân có hàng đợi 2 đầu (deque) riêng — tự đẩy/lấy ở đầu *dưới* (không cần khóa, giữ nóng cache). Chỉ khi nào rảnh, nhân đó mới lén "đánh cắp" một gói lớn từ đầu *trên* của nhân đang bận!

![So sánh phân công tĩnh bị lệch tải và phân công động / Work Stealing]({{ site.baseurl }}/public/images/diagrams/svg/02_04_load_balancing.svg)
*So sánh phân công tĩnh bị lệch tải và phân công động / Work Stealing*

<div class="textbook-definition" markdown="1">
**Hệ số mất cân bằng tải (Load Imbalance).** Nếu nhân $i$ làm việc trong thời gian $T_i$, thời gian trung bình là $\bar{T} = \frac{1}{P}\sum_{i=1}^P T_i$, thì độ lệch tải là $\lambda = \frac{\max_i T_i}{\bar{T}} \ge 1$. Cân bằng lý tưởng khi $\lambda = 1$.
</div>

## Kiểm chứng nhanh bằng số liệu

4 nhân có thời gian làm việc là $1{,}0\text{ s}, 1{,}2\text{ s}, 1{,}4\text{ s}, 4{,}4\text{ s}$ ⇒ $\bar{T} = 2{,}0\text{ s}$, nhưng $T_{\text{thực}} = 4{,}4\text{ s}$ ($\lambda = 2{,}2$, lãng phí hơn $54\%$ năng lực tính toán!).

## Bài tập tự kiểm tra

1. Vì sao không nên chọn kích thước gói `chunk = 1` cho vòng lặp có 10 triệu phép cộng siêu nhẹ?
2. Trong Work Stealing, vì sao kẻ đánh cắp lấy từ đầu *trên* (công việc lớn/cũ) còn chủ sở hữu lấy từ đầu *dưới*?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. Chi phí đồng bộ lấy gói sẽ lớn hơn bản thân phép cộng, làm chậm chương trình.
2. Giảm xung đột hai đầu deque, đồng thời kẻ đánh cắp lấy được nhánh lớn (ít phải đánh cắp nhiều lần), còn chủ sở hữu giữ dữ liệu vừa sinh nóng trong cache.

</details>
