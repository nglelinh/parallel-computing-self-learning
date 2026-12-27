---
layout: post
title: "Mô phỏng Monte Carlo song song và bộ sinh số ngẫu nhiên độc lập"
chapter: '13'
order: 4
lang: vi
categories: [chapter13]
lesson_type: required
excerpt: "Vì sao bài toán 'song song dễ dàng' (embarrassingly parallel) như Monte Carlo vẫn có thể cho kết quả sai lệch nghiêm trọng nếu dùng sai bộ sinh số ngẫu nhiên (RNG)."
---

## Bài toán: Monte Carlo tưởng như dễ song song nhất, nhưng cực dễ hỏng vì lỗi RNG!

Mô phỏng Monte Carlo ước lượng tích phân, định giá quyền chọn tài chính hay đường đi neutron bằng cách chạy $N$ phép thử ngẫu nhiên độc lập rồi lấy trung bình (sai số giảm theo $1/\sqrt{N}$). Nếu bạn gọi hàm `rand()` chuẩn của C trong vòng lặp `#pragma omp parallel for`:
1. `rand()` dùng một biến trạng thái toàn cục có khóa mutex $\to$ **các luồng xếp hàng chờ nhau**, chạy chậm hơn cả tuần tự!
2. Nếu tự cấp hạt giống `seed = thread_id` cho các RNG cổ điển (như LCG), chuỗi số ngẫu nhiên giữa các luồng có thể **tương quan hoặc trùng lặp nhau**, làm sai lệch hoàn toàn kết quả thống kê!

## Ý tưởng cốt lõi: Bộ sinh số ngẫu nhiên dựa trên bộ đếm (Counter-Based RNG: Philox / Threefry)

Thay vì cập nhật trạng thái tuần tự kiểu cũ, các bộ sinh hiện đại như **Philox** (mặc định trong PyTorch, JAX, cuRAND) là một hàm băm mật mã siêu nhẹ:

$$u = \text{Philox}(\text{key}=\text{seed},\; \text{counter}=(\text{thread\_id},\; \text{step}))$$

- **Độc lập thống kê tuyệt đối** giữa hàng triệu luồng GPU/CPU.
- **Tái lập chính xác 100%** (deterministic) bất kể chạy trên 1 hay 1000 nhân!
- **Không tốn trạng thái bộ nhớ** và nhảy tới bước thứ $k$ trong $O(1)$.

![Mô phỏng Monte Carlo với Counter-Based RNG]({{ site.baseurl }}/public/images/diagrams/svg/13_04_parallel_monte_carlo_rng.svg)

## Tự kiểm tra

1. Để giảm sai số chuẩn của ước lượng Monte Carlo đi **10 lần** (nhờ tỷ lệ $1/\sqrt{N}$), bạn cần tăng số mẫu mô phỏng $N$ lên bao nhiêu lần?
2. Tại sao dùng `time(NULL)` làm hạt giống bên trong các luồng OpenMP khởi chạy cùng lúc lại là một lỗi nghiêm trọng?
