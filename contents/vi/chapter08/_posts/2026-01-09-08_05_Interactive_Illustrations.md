---
layout: post
title: "Minh họa tương tác — Chương 08"
chapter: '08'
order: 5
lang: vi
categories: [chapter08]
lesson_type: optional
excerpt: "Tổng hợp trực quan và mô phỏng tương tác cho Chương 08."
---

Trang này tổng hợp các minh họa trực quan giúp bạn kiểm chứng ngay bằng mắt các cơ chế phần cứng và thuật toán cốt lõi của Chương 08:

- **Tiled GEMM & Roofline**: theo dõi cường độ tính toán tăng theo kích thước khối $B$.
- **Kernel Fusion**: so sánh lưu lượng DRAM khi hợp nhất phép toán bằng Thrust Fancy Iterators và Triton.

Khi tự thực hành, hãy thay đổi từng tham số một (kích thước block, bước nhảy bộ nhớ, kích thước tile) và quan sát độ trễ hoặc băng thông thay đổi như thế nào trước khi viết mã thực tế.
