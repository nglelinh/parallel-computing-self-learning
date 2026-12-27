---
layout: post
title: "Minh họa tương tác — Chương 07"
chapter: '07'
order: 5
lang: vi
categories: [chapter07]
lesson_type: optional
excerpt: "Tổng hợp trực quan và mô phỏng tương tác cho Chương 07."
---

Trang này tổng hợp các minh họa trực quan giúp bạn kiểm chứng ngay bằng mắt các cơ chế phần cứng và thuật toán cốt lõi của Chương 07:

- **Cây rút gọn & Blelloch Scan**: trực quan hóa hai pha Up-Sweep / Down-Sweep và đếm tổng số phép cộng.
- **Privatization & Halo Tiling**: so sánh lượng lưu lượng DRAM trước và sau khi đưa qua Shared Memory.

Khi tự thực hành, hãy thay đổi từng tham số một (kích thước block, bước nhảy bộ nhớ, kích thước tile) và quan sát độ trễ hoặc băng thông thay đổi như thế nào trước khi viết mã thực tế.

{% include interactive-frame.html path="interactives/chapter07/prefix_scan_tree.html" title="Mô phỏng tương tác: Cây Blelloch Exclusive Scan" height="400px" %}
