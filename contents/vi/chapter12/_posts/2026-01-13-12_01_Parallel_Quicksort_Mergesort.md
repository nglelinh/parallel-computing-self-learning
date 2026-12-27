---
layout: post
title: "Quicksort song song và Mergesort song song"
chapter: '12'
order: 1
lang: vi
categories: [chapter12]
lesson_type: required
excerpt: "Vì sao chỉ song song hóa hai lời gọi đệ quy của Quicksort/Mergesort vẫn bị nghẽn theo định luật Amdahl ở bước phân hoạch/trộn cấp cao nhất, và cách phá bỏ nút thắt đó."
---

## Bài toán: Song song hóa ngây thơ Quicksort và Mergesort chỉ đạt tăng tốc tối đa ~2–4 lần!

Nhiều người nghĩ chỉ cần thêm `#pragma omp task` cho hai nhánh đệ quy trái và phải là Quicksort/Mergesort sẽ tăng tốc tuyến tính. Sai lầm! Ở cấp đệ quy đầu tiên (toàn bộ mảng $N$ phần tử), **bước phân hoạch (`partition`) của Quicksort** hoặc **bước trộn (`merge`) của Mergesort** vẫn chạy *tuần tự 1 luồng* mất $O(N)$ thời gian! Theo định luật Amdahl, phần tuần tự $O(N)$ ở đỉnh cây này chặn đứng tốc độ dù bạn có 128 nhân.

## Ý tưởng cốt lõi: Song song hóa ngay chính bước Partition và bước Merge

- **Parallel Partition (Quicksort)**: Dùng **Exclusive Prefix Scan** trên cờ `a[i] < pivot` để mọi luồng ghi song song các phần tử nhỏ hơn pivot về nửa trái và lớn hơn về nửa phải trong $O(\log N)$ bước!
- **Parallel Merge (Mergesort)**: Lấy phần tử trung vị `mid` của mảng $A$, dùng **tìm kiếm nhị phân** tìm vị trí tương ứng của nó trong mảng $B$ ($O(\log N)$), cắt bài toán trộn thành **hai bài toán trộn con độc lập** chạy song song.

![Quicksort và Mergesort song song]({{ site.baseurl }}/public/images/diagrams/svg/12_01_parallel_quicksort_mergesort.svg)

## Tự kiểm tra

1. Nếu `merge` vẫn chạy tuần tự $O(N)$ ở tầng gốc, thời gian chạy tối thiểu của Mergesort trên $P = \infty$ nhân là bao nhiêu?
2. Tại sao Parallel Quicksort trong thực tế vẫn phải dùng kỹ thuật **cutoff** (chuyển sang `std::sort` tuần tự khi mảng con nhỏ hơn ~4096 phần tử)?
