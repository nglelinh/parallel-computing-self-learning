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

## Apache Spark (In-Memory DAG) và Ray (Tasks & Actors cho AI phân tán)

Để khắc phục nút cổ chai ghi đĩa của Hadoop MapReduce, hai thế hệ khung tính toán phân tán hiện đại đã ra đời phục vụ hai miền bài toán khác nhau:

![So sánh Apache Spark DAG và Ray Tasks/Actors]({{ site.baseurl }}/public/images/diagrams/svg/10_02_spark_vs_ray.svg)

| Tiêu chí | Apache Spark | Ray (Anyscale) |
|---|---|---|
| Trừu tượng cốt lõi | **RDD / DataFrame** bất biến & biểu đồ **DAG** lười (Lazy Evaluation) | **Tasks** phi trạng thái (`@ray.remote`) & **Actors** giữ trạng thái |
| Cơ chế chịu lỗi | Tái tính toán theo nhật ký nguồn gốc (**Lineage**) trong RAM | Tái thực thi Task / Checkpoint trạng thái Actor |
| Thế mạnh vượt trội | ETL, SQL phân tán, xử lý bảng Petabyte (nhanh hơn Hadoop 10–100×) | Học tăng cường (RL), Serving LLM (vLLM), tìm siêu tham số, multi-agent AI |

## Narrow vs Wide Transformations trong Spark

- **Narrow (`map`, `filter`)**: Mỗi phân vùng (partition) đầu ra chỉ phụ thuộc **1 phân vùng** đầu vào → Spark hợp nhất thành **1 Stage duy nhất trong RAM (Pipelining)**, 0 truyền mạng!
- **Wide (`groupByKey`, `join`, `repartition`)**: Bắt buộc **Shuffle** toàn mạng qua các nút → luôn ưu tiên **`reduceByKey`** (rút gọn cục bộ trước khi Shuffle) thay vì `groupByKey`!

## Bài tập

1. **Tại sao `reduceByKey` luôn thắng áp đảo `groupByKey` trong Spark?**
   <details><summary>Lời giải gợi ý</summary>
   `groupByKey` đẩy **toàn bộ** bản ghi thô qua mạng rồi mới gộp (dễ gây tràn RAM OOM và nghẽn mạng); `reduceByKey` tự động cộng gộp cục bộ từng partition trước khi Shuffle, giảm lưu lượng mạng hàng chục đến hàng trăm lần.
   </details>
