---
layout: post
title: "Mô hình truyền thông điệp, mạng kết nối và cụm máy tính"
chapter: '09'
order: 1
lang: vi
categories: [chapter09]
lesson_type: required
excerpt: "Vì sao bộ nhớ dùng chung không thể mở rộng lên hàng nghìn máy và mô hình Alpha–Beta đo chi phí truyền thông điệp qua mạng."
---

## Bài toán: Một máy chủ đơn lẻ không đủ RAM và số nhân cho bài toán cấp hành tinh

Khi mô phỏng khí hậu toàn cầu hay huấn luyện mô hình ngôn ngữ nghìn tỷ tham số, dữ liệu cần hàng trăm terabyte RAM — vượt xa mọi máy chủ bộ nhớ dùng chung (SMP/NUMA). Hơn nữa, phần cứng giữ nhất quán cache (MESI) sẽ bùng nổ chi phí nếu cố nối hàng nghìn CPU vào chung một không gian địa chỉ.

## Ý tưởng cốt lõi: Bộ nhớ phân tán + Truyền thông điệp tường minh (MPI)

Thay vì ép phần cứng giả lập một vùng nhớ chung khổng lồ, ta nối hàng nghìn máy độc lập (**node**) qua mạng tốc độ cao (InfiniBand, Fat-Tree, Torus/Hypercube). Mỗi tiến trình (**rank**) sở hữu hoàn toàn RAM riêng; muốn dùng dữ liệu của rank khác, chúng bắt buộc phải gửi và nhận **thông điệp (message)** tường minh theo chuẩn **MPI (Message Passing Interface)**.

![Cụm bộ nhớ phân tán và truyền thông điệp MPI]({{ site.baseurl }}/public/images/diagrams/svg/09_01_distributed_cluster_mpi.svg)

## Mô hình thời gian truyền thông $\alpha$–$\beta$ (Hockney)

Chi phí gửi một gói tin $n$ byte giữa hai node được xấp xỉ chính xác bởi:

$$T_{\text{comm}}(n) = \alpha + n \cdot \beta$$

- $\alpha$ (*latency*): thời gian khởi tạo gói tin (khoảng $1$–$5\,\mu\text{s}$ trên InfiniBand).
- $\beta = 1/B$: thời gian truyền 1 byte (nghịch đảo băng thông $B$).

Hệ quả thực tiễn cực kỳ quan trọng: gửi **1000 gói tin nhỏ 8 byte** tốn $1000\alpha$ (chậm kinh khủng), trong khi **gom lại thành 1 gói tin 8 KB** chỉ tốn đúng $1\alpha + 8000\beta$!

## Tự kiểm tra

1. Với mạng có độ trễ $\alpha = 2\,\mu\text{s}$ và băng thông $B = 25\text{ GB/s}$, gửi một thông điệp 1 MB mất tổng cộng bao nhiêu micro-giây? Độ trễ hay băng thông chiếm ưu thế?
2. Nếu thay bằng 1000 thông điệp rời rạc kích thước 1 KB mỗi gói, tổng thời gian truyền tăng lên bao nhiêu lần?
