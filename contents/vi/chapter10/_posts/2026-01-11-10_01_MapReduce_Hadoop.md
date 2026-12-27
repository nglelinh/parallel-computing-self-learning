---
layout: post
title: "MapReduce và Hadoop: Xử lý dữ liệu lớn chịu lỗi tự động"
chapter: '10'
order: 1
lang: vi
categories: [chapter10]
lesson_type: required
excerpt: "Vì sao MPI dễ sập khi một máy trong cụm 5000 máy phổ thông bị hỏng, và ý tưởng di chuyển mã nguồn tới dữ liệu kèm cơ chế Map–Shuffle–Reduce của MapReduce."
---

## Bài toán: Trên cụm 5000 máy chủ giá rẻ, hỏng phần cứng xảy ra *hằng ngày*

Với MPI truyền thống, chỉ cần **1 node bị sập** giữa chừng là toàn bộ chương trình dừng lại (trừ khi tự viết cơ chế checkpoint phức tạp). Ngoài ra, khi tập nhật ký web nặng hàng petabyte, việc kéo dữ liệu qua mạng về một cụm tính toán riêng làm nghẽn băng thông mạng ngay lập tức.

## Ý tưởng cốt lõi: Di chuyển tính toán tới nơi lưu dữ liệu + hàm thuần túy Map & Reduce

Google giới thiệu **MapReduce (2004)** (và cộng đồng mã nguồn mở xây dựng **Hadoop/HDFS**) với hai ý tưởng mang tính cách mạng:
1. **Data Locality**: Lưu dữ liệu phân mảnh thành từng block (128 MB) nhân bản 3 bản trên hệ thống tệp phân tán (GFS/HDFS), rồi **đưa hàm xử lý đến chạy ngay trên máy đang giữ block đó**.
2. **Chịu lỗi tự động bằng hàm thuần túy**: Mọi tác vụ chỉ gói gọn trong hai hàm không trạng thái: `Map(k1, v1) -> list(k2, v2)` và `Reduce(k2, list(v2)) -> list(v3)`, nối với nhau bằng pha **Shuffle & Sort** (gom cùng khóa về một reducer). Nếu một worker chết, bộ điều phối chỉ việc chạy lại đúng mảnh đó trên máy khác!

![Quy trình MapReduce: Map -> Shuffle -> Reduce]({{ site.baseurl }}/public/images/diagrams/svg/10_01_mapreduce_shuffle.svg)

## Hạn chế lớn nhất của MapReduce

Giữa pha Map và Reduce (và giữa hai job MapReduce liên tiếp), dữ liệu bắt buộc phải ghi xuống **ổ đĩa cứng (disk)** để đảm bảo chịu lỗi. Do đó, với các thuật toán lặp như K-Means hay huấn luyện Machine Learning cần duyệt dữ liệu 50 vòng, MapReduce bị chậm khủng khiếp bởi I/O đĩa.

## Tự kiểm tra

1. Trong bài toán đếm tần suất từ (WordCount), kỹ thuật **Combiner** (chạy tổng cục bộ ngay tại máy Map trước pha Shuffle) giúp giảm chi phí nào?
2. Tại sao MapReduce phù hợp cho xử lý log 1 lượt (ETL), nhưng lại rất kém cho huấn luyện mạng nơ-ron nhiều epoch?
