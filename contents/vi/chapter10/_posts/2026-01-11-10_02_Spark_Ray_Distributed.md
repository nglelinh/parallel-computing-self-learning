---
layout: post
title: "Apache Spark và Ray: Từ xử lý trong RAM đến tính toán AI linh hoạt"
chapter: '10'
order: 2
lang: vi
categories: [chapter10]
lesson_type: required
excerpt: "Cách Spark tăng tốc gấp 10–100 lần Hadoop bằng đồ thị DAG trong RAM (RDD/Lineage) và cách Ray mở rộng sang các tác vụ bất đồng bộ, có trạng thái cho AI hiện đại."
---

## Bài toán: Vượt qua nút thắt I/O đĩa của Hadoop và mô hình cứng nhắc của xử lý theo lô

MapReduce ghi mọi bước trung gian xuống đĩa, khiến các thuật toán lặp (ML, đồ thị) chậm hàng chục lần. Thậm chí sau khi có hệ thống xử lý bảng trong RAM, các bài toán AI hiện đại như học tăng cường (RL), tinh chỉnh siêu tham số hay phục vụ LLM (serving) lại cần những luồng tính toán **động, bất đồng bộ và giữ trạng thái (stateful)** trên GPU — điều mà mô hình xử lý lô (batch) truyền thống không đáp ứng được.

## Ý tưởng cốt lõi: Đồ thị DAG trong RAM (Spark) & Tác vụ/Actor động (Ray)

1. **Apache Spark**: Thay vì ghi đĩa để chịu lỗi, Spark giữ dữ liệu trong **RAM** dưới dạng **RDD / DataFrame** và chỉ lưu lại **lịch sử biến đổi (Lineage DAG)**. Nếu một phân vùng bị mất, Spark tự tính lại đúng phân vùng đó từ DAG. Các phép *narrow* (`map`, `filter`) được nối ống (pipelined) trong 1 lượt duyệt không cần Shuffle!
2. **Ray**: Cung cấp hai khái niệm tối giản trong Python: **`@ray.remote` Task** (hàm không trạng thái chạy phân tán) và **Actor** (đối tượng giữ trạng thái lâu dài, ví dụ một bản sao mô hình AI nằm sẵn trên GPU), kết hợp bộ nhớ chia sẻ zero-copy cho dữ liệu lớn.

![So sánh Apache Spark DAG và Ray Tasks/Actors]({{ site.baseurl }}/public/images/diagrams/svg/10_02_spark_vs_ray.svg)

## Tự kiểm tra

1. Phân biệt phép biến đổi **Narrow** (`filter`, `map`) và **Wide** (`groupByKey`, `join`) trong Spark. Phép nào kích hoạt Shuffle qua mạng?
2. Khi xây dựng hệ thống phục vụ (serving) một mô hình LLM nặng 40 GB trên cụm 8 GPU, tại sao **Ray Actor** phù hợp hơn hàm MapReduce không trạng thái?
