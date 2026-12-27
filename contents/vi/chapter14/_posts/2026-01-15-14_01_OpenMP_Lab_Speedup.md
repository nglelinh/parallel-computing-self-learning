---
layout: post
title: "Bài thực hành OpenMP: Đo Speedup, chẩn đoán False Sharing và lập lịch"
chapter: '14'
order: 1
lang: vi
categories: [chapter14]
lesson_type: required
excerpt: "Quy trình thực hành chuẩn khoa học: thiết lập mốc tuần tự -O3, đo speedup theo số luồng, phát hiện false sharing và tối ưu schedule."
---

## Bài toán: Báo cáo tăng tốc "ảo" vì so sánh với mã tuần tự chưa tối ưu hoặc dính False Sharing

Lỗi phổ biến nhất trong các bài lab tính toán song song là biên dịch mã tuần tự ở mức `-O0` (chậm bất thường) để tạo ra biểu đồ tăng tốc siêu tuyến tính giả, hoặc quên phát hiện false sharing khiến chương trình 8 luồng chạy chậm hơn 1 luồng.

## Quy trình thực hành 4 bước chuẩn kỹ sư HPC

![Quy trình thực hành OpenMP chuẩn HPC]({{ site.baseurl }}/public/images/diagrams/svg/14_01_openmp_lab_workflow.svg)

1. **Thiết lập mốc chuẩn (Baseline)**: Biên dịch mã tuần tự bằng `g++ -O3 -march=native -fopenmp`, chạy warm-up 1 lần rồi lấy trung vị (median) của 5 lần đo bằng `omp_get_wtime()`.
2. **Thí nghiệm 1 — False Sharing**: Viết vòng lặp đếm số nguyên tố / tích phân $\pi$ ghi vào mảng `double partial[T]` không đệm, rồi sửa bằng `alignas(64)` hoặc `reduction(+:sum)`. Ghi lại sự nhảy vọt của tốc độ khi $T = 1, 2, 4, 8, 16$.
3. **Thí nghiệm 2 — Schedule trên tải không đều**: Duyệt ma trận tam giác hoặc tập Mandelbrot với `schedule(static)`, `schedule(dynamic, 16)` và `schedule(guided)`.
4. **Kiểm chứng đúng đắn & Vẽ đường cong**: Bắt buộc kiểm tra sai số $|\text{res}_{\text{par}} - \text{res}_{\text{seq}}| < 10^{-6}$ rồi vẽ biểu đồ Speedup $S(P)$ và Efficiency $E(P)$ so với đường lý tưởng.

## Tiêu chí đánh giá bài lab

- Không có data race khi chạy với `TSAN` (`-fsanitize=thread`) hoặc kiểm tra kết quả lặp lại.
- Giải thích được nguyên nhân phần cứng (băng thông RAM, false sharing hay mất cân bằng tải) tại điểm đồ thị Speedup bắt đầu bão hòa.
