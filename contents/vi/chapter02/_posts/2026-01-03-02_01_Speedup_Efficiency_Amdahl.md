---
layout: post
title: "Speedup, hiệu suất, định luật Amdahl"
chapter: '02'
order: 1
lang: vi
categories:
- chapter02
lesson_type: required
excerpt: "Tại sao tăng từ 1 lên 1.000 nhân mà chương trình chỉ nhanh gấp 10 lần — giải mã Định luật Amdahl."
---

## Trần tăng tốc bất biến: Định luật Amdahl (Strong Scaling)

Giả sử bạn có một bài toán với kích thước **cố định** (Strong Scaling) và tỷ lệ thời gian có thể song song hóa là $p \in [0, 1]$, phần còn lại $s = 1 - p$ bắt buộc phải chạy tuần tự (đọc file, khởi tạo, tổng hợp kết quả, vùng găng có khóa). Khi chạy trên $N$ bộ xử lý lý tưởng (bỏ qua chi phí đồng bộ), thời gian thực thi giảm xuống:

$$T(N) = T(1) \left( s + \frac{1 - s}{N} \right)$$

Từ đó ta thu được **Định luật Amdahl**:

$$S_{\text{Amdahl}}(N) = \frac{1}{s + \dfrac{1 - s}{N}} \le \frac{1}{s}$$

Hệ quả gây sốc của định luật này: dù bạn bỏ tiền mua siêu máy tính **10,000 nhân**, nếu chương trình còn **5% mã tuần tự** ($s = 0.05$), tốc độ tăng tốc **không bao giờ vượt quá $1 / 0.05 = 20\times$**!

| Tỷ lệ tuần tự $s$ | Tối đa trên 4 nhân | Tối đa trên 16 nhân | Tối đa trên 64 nhân | Trần tuyệt đối ($N \to \infty$) |
|---|---|---|---|---|
| $s = 0.25$ (25%) | $2.29\times$ | $3.37\times$ | $3.82\times$ | **$4.0\times$** |
| $s = 0.10$ (10%) | $3.08\times$ | $6.40\times$ | $8.77\times$ | **$10.0\times$** |
| $s = 0.05$ (5%) | $3.48\times$ | $9.14\times$ | $15.42\times$ | **$20.0\times$** |
| $s = 0.01$ (1%) | $3.88\times$ | $13.91\times$ | $39.26\times$ | **$100.0\times$** |

![Đường cong tăng tốc Định luật Amdahl bị chặn trần bởi phần tuần tự (1 − p)]({{ site.baseurl }}/public/images/diagrams/svg/02_01_amdahl_law_curves.svg)

{% include interactive-frame.html path="interactives/chapter02/amdahl_gustafson.html" title="Mô phỏng tương tác: Định luật Amdahl vs Gustafson" height="460px" %}

{% include reel.html src="amdahl-speedup.mp4" caption="Video minh họa: Định luật Amdahl và trần tăng tốc 1/s" %}

## Bài học kỹ thuật từ Định luật Amdahl

1. **Profile trước, tối ưu phần tuần tự trước**: Trên máy 64 nhân, tăng tốc phần song song thêm 2× có khi không hiệu quả bằng việc giảm phần tuần tự $s$ từ 5% xuống 1%.
2. **Chi phí ẩn làm tăng $s$**: Trong thực tế, $T(N) = T(1)\left(s + \frac{1-s}{N}\right) + T_{\text{overhead}}(N)$, trong đó $T_{\text{overhead}}(N)$ (khóa Mutex, rào chắn Barrier, truyền thông MPI) **tăng theo $N$** — nghĩa là vượt qua một ngưỡng $N^*$, thêm nhân thậm chí còn làm chương trình **chạy chậm đi**!
3. **Siêu tăng tốc (Superlinear Speedup, $S(N) > N$)**: Hiếm gặp nhưng hoàn toàn có thật! Khi chia mảng dữ liệu lớn cho $N$ nhân, mỗi mảnh con đột ngột nằm gọn trong **L2/L3 Cache riêng** của từng nhân thay vì tràn ra RAM — giảm mạnh Cache Miss và tạo ra $S(N) > N$.

## Bài tập

1. **Tính phần tuần tự cho phép**: Bạn muốn đạt tốc độ tăng tốc $S = 12\times$ trên máy chủ $N = 16$ nhân. Tỷ lệ phần tuần tự $s$ tối đa cho phép là bao nhiêu phần trăm?
   <details><summary>Lời giải gợi ý</summary>
   Giải $\frac{1}{s + (1-s)/16} = 12 \Rightarrow s + \frac{1-s}{16} = \frac{1}{12} \Rightarrow \frac{15}{16}s = \frac{1}{12} - \frac{1}{16} = \frac{1}{48} \Rightarrow s = \frac{16}{720} \approx \mathbf{2.22\%}$.
   </details>

2. **Tối ưu phần nào lời hơn?**: Một chương trình chạy mất 100 s gồm 20 s tuần tự và 80 s song song hoàn toàn. Bạn đang chạy trên 8 nhân. So sánh thời gian chạy giữa hai phương án: (A) Nâng cấp lên 32 nhân; (B) Giữ nguyên 8 nhân nhưng viết lại thuật toán để giảm phần tuần tự từ 20 s xuống 5 s.
   <details><summary>Lời giải gợi ý</summary>
   - Hiện tại (8 nhân): $20 + 80/8 = 30\text{ s}$.
   - Phương án A (32 nhân): $20 + 80/32 = \mathbf{22.5\text{ s}}$.
   - Phương án B (8 nhân, giảm tuần tự): $5 + 80/8 = \mathbf{15.0\text{ s}}$ (nhanh hơn nhiều mà không tốn tiền mua thêm phần cứng!).
   </details>

3. **Giải thích Superlinear Speedup**: Vì sao một chương trình tìm kiếm nhánh cận (Branch-and-Bound) song song trên 4 nhân đôi khi đạt $S(4) = 6\times$?
   <details><summary>Lời giải gợi ý</summary>
   Ngoài hiệu ứng Cache cộng gộp, trong thuật toán tìm kiếm (Search/Branch-and-Bound), một nhân phụ có thể tình cờ chạm tới nghiệm tốt sớm hơn nhiều so với thứ tự duyệt tuần tự và cắt tỉa (prune) luôn toàn bộ không gian tìm kiếm còn lại.
   </details>
