---
layout: post
title: "Lập trình song song và các nền tảng"
chapter: '00'
order: 1
lang: vi
categories:
- chapter00
lesson_type: required
excerpt: "Vấn đề giới hạn đơn nhân và tư duy phân rã bài toán lên CPU đa nhân, GPU và cụm máy."
---

Khi dữ liệu phình to từ hàng triệu phần tử lên hàng tỷ tham số, một chương trình chạy tuần tự trên một nhân CPU mất hàng giờ dù chiếc máy tính đang có 8, 16 hay hàng nghìn nhân nhàn rỗi. **Vấn đề đặt ra** không chỉ là 'chạy nhanh hơn', mà là làm sao chia một bài toán lớn thành nhiều phần chạy đồng thời mà kết quả vẫn chính xác tuyệt đối và chi phí phối hợp không ăn hết lợi ích tăng tốc.

## Ý tưởng cốt lõi của lời giải

Thay vì ép một bộ xử lý làm nhanh hơn, ta **tách bài toán thành các đơn vị độc lập** rồi ánh xạ lên đúng nền tảng phần cứng phù hợp:

- **CPU đa nhân (bộ nhớ chia sẻ):** vài chục nhân mạnh, độ trễ thấp, phù hợp cho tác vụ nhánh phức tạp (Pthreads, OpenMP).
- **GPU (hàng nghìn nhân nhẹ):** thông lượng cực cao cho phép tính lặp đều trên mảng lớn (CUDA, Triton).
- **Cụm máy phân tán (truyền thông điệp):** kết hợp RAM và GPU của nhiều máy qua mạng (MPI, NCCL).

![Thực thi tuần tự trên 1 nhân so với chia việc song song trên 4 nhân]({{ site.baseurl }}/public/images/diagrams/svg/00_01_serial_vs_parallel.svg)
*Thực thi tuần tự trên 1 nhân so với chia việc song song trên 4 nhân*

<div class="textbook-statement" markdown="1">
**Nguyên lý nền tảng.** Một chương trình song song chỉ nhanh hơn bản tuần tự khi thời gian tính toán tiết kiệm được lớn hơn tổng chi phí chia việc, đồng bộ và truyền dữ liệu: $T_P = T_{\text{tính}}/P + T_{\text{phối hợp}} < T_1$.
</div>

```cpp
// Ý tưởng: cộng mảng 10 triệu phần tử song song bằng OpenMP
#include <omp.h>
double sum = 0.0;
#pragma omp parallel for reduction(+:sum)
for (long i = 0; i < N; ++i) {
    sum += a[i];
}
```

## Kiểm chứng nhanh bằng số liệu

Với $N = 10^7$ số `double`, một nhân mất khoảng $12\text{ ms}$. Trên 4 nhân độc lập (không tranh chấp biến `sum` nhờ `reduction`), mỗi nhân cộng $2{,}5 \times 10^6$ phần tử trong $\approx 3{,}2\text{ ms}$, đạt tăng tốc $S \approx 3{,}75\times$.

## Bài tập tự kiểm tra

1. Giả sử một tác vụ tốn $T_1 = 20\text{ s}$ trên 1 nhân. Khi chia cho 8 nhân, chi phí đồng bộ cố định là $1{,}5\text{ s}$. Tính thời gian chạy $T_8$ và hệ số tăng tốc $S_8$.
2. Bài toán xử lý ảnh độ phân giải 4K (áp bộ lọc $3\times 3$ cho từng pixel) hợp với nền tảng CPU hay GPU hơn? Vì sao?

<details markdown="1">
<summary><strong>Gợi ý hướng giải</strong></summary>

1. $T_8 = 20/8 + 1{,}5 = 4{,}0\text{ s}$, suy ra $S_8 = 20 / 4{,}0 = 5{,}0\times$.
2. Hợp với **GPU** vì hàng triệu pixel thực hiện cùng một phép tính độc lập, không phụ thuộc nhánh phức tạp.

</details>
