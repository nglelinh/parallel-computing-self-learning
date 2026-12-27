---
layout: post
title: "Minh họa tương tác — Chương 06"
chapter: '06'
order: 5
lang: vi
categories: [chapter06]
lesson_type: optional
excerpt: "Tổng hợp trực quan và mô phỏng tương tác cho Chương 06."
---

Trang này tổng hợp các minh họa trực quan giúp bạn kiểm chứng ngay bằng mắt các cơ chế phần cứng và thuật toán cốt lõi của Chương 06:

- **Phân cấp Grid–Block–Warp & Divergence**: quan sát mặt nạ thực thi 32 luồng khi gặp lệnh `if/else`.
- **Memory Coalescing & Bank Padding**: so sánh số giao dịch bộ nhớ khi stride = 1 vs stride = 32.

Khi tự thực hành, hãy thay đổi từng tham số một (kích thước block, bước nhảy bộ nhớ, kích thước tile) và quan sát độ trễ hoặc băng thông thay đổi như thế nào trước khi viết mã thực tế.

{% include interactive-frame.html path="interactives/chapter06/warp_divergence.html" title="Mô phỏng tương tác: CUDA Warp Divergence" height="400px" %}
