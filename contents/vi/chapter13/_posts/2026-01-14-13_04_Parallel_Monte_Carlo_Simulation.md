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

## Mô phỏng Monte Carlo Song song và Bộ sinh số ngẫu nhiên Counter-Based (Philox)

Mô phỏng **Monte Carlo** (định giá quyền chọn tài chính, dò tia Ray Tracing, vận chuyển neutron) là bài toán **song song tự nhiên (Embarrassingly Parallel)** — mỗi quỹ đạo mẫu hoàn toàn độc lập. Nhưng có một cái bẫy cực kỳ nguy hiểm: **Sinh số ngẫu nhiên (RNG) trong môi trường đa luồng**!

- **Sai lầm 1**: Dùng chung `rand()` toàn cục → bên trong `rand()` có khóa Mutex ẩn làm 64 nhân chạy chậm hơn 1 nhân!
- **Sai lầm 2**: Khởi tạo hạt giống `seed = time(NULL) + tid` với bộ sinh tuyến tính LCG → các luồng sinh ra các chuỗi **tương quan chéo (correlated)** làm sai lệch kết quả thống kê!

![Mô phỏng Monte Carlo với Counter-Based RNG]({{ site.baseurl }}/public/images/diagrams/svg/13_04_parallel_monte_carlo_rng.svg)

## Giải pháp chuẩn HPC/GPU: Counter-Based RNG (`Philox4x32-10`)

Thay vì lưu trạng thái nội bộ khổng lồ (như Mersenne Twister tốn 2.5 KB/luồng — không vừa thanh ghi GPU!), **Counter-Based RNG** (như **Philox** trong `cuRAND` và `PyTorch`) là hàm băm mật mã nhẹ không trạng thái:
$$\text{rand} = f(\text{key} = \text{thread\_id},\; \text{counter} = \text{step})$$
Đảm bảo 100% **độc lập thống kê**, **tái lập kết quả chính xác bất kể số luồng**, và chỉ tốn vài thanh ghi!

## Bài tập

1. **Tốc độ hội tụ của Monte Carlo**: Sai số chuẩn của ước lượng Monte Carlo giảm theo $O(1/\sqrt{M})$ với $M$ là số mẫu. Để giảm sai số đi **10 lần**, bạn cần tăng số mẫu $M$ lên gấp bao nhiêu lần?
   <details><summary>Lời giải gợi ý</summary>
   Cần tăng số mẫu lên gấp $10^2 = \mathbf{100\text{ lần}}$ — đây chính là lý do GPU có hàng nghìn nhân cực kỳ cần thiết cho Monte Carlo!
   </details>
