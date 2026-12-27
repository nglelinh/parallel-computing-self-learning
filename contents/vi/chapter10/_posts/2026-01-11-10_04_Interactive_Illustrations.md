---
layout: post
title: "Minh họa tương tác — Chương 10"
chapter: '10'
order: 4
lang: vi
categories: [chapter10]
lesson_type: optional
excerpt: "Tổng hợp trực quan và mô phỏng tương tác cho Chương 10."
---

Trang này tổng hợp các hình minh họa và mô phỏng tương tác cốt lõi của Chương 10:

- **Ring-AllReduce tương tác**: quan sát từng bước Reduce-Scatter và AllGather trên vòng GPU.
- **3D Parallelism**: cân bằng giữa bộ nhớ VRAM và lưu lượng truyền thông.

Hãy thử thay đổi số tiến trình $P$, kích thước gói tin hoặc độ trễ mạng để trực giác hóa chi phí truyền thông trong thực tế.

{% include interactive-frame.html path="interactives/chapter10/ring_allreduce.html" title="Mô phỏng tương tác: Ring-AllReduce trên vòng GPU" height="450px" %}
