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

## MapReduce: Di chuyển tính toán tới nơi dữ liệu nằm (Data Locality)

Khi dữ liệu nhật ký web đạt mức Petabyte trên hàng nghìn máy chủ giá rẻ (commodity hardware), việc kéo dữ liệu về một máy chủ tính toán là bất khả thi và máy chủ có thể hỏng bất cứ lúc nào. **MapReduce** (Google, 2004 / Apache Hadoop) giải quyết đồng thời cả hai thách thức bằng một mô hình hàm cực giản dị nhưng chịu lỗi (Fault-Tolerant) tuyệt đối:

1. **Map**: Mỗi nút tự đọc khối dữ liệu cục bộ (HDFS block 128 MB) và phát ra các cặp `(key, value)`.
2. **Combiner (Tối ưu hóa cục bộ)**: Rút gọn cục bộ ngay trên máy Map trước khi đẩy qua mạng (giảm 10–100× lưu lượng Shuffle!).
3. **Shuffle & Sort**: Gom mọi giá trị có cùng `key` về cùng một máy Reduce qua mạng.
4. **Reduce**: Tổng hợp danh sách giá trị của mỗi `key` và ghi kết quả ra hệ thống file phân tán.

![Quy trình MapReduce: Map -> Shuffle -> Reduce]({{ site.baseurl }}/public/images/diagrams/svg/10_01_mapreduce_shuffle.svg)

## Nút cổ chai của MapReduce cổ điển

- **Ghi đĩa liên tục (Disk I/O)**: Sau mỗi vòng MapReduce, kết quả trung gian bị ghi xuống ổ cứng HDFS — khiến các thuật toán lặp (như K-Means, PageRank, Gradient Descent) chạy cực chậm.
- **Lệch khóa (Data Skew / Straggler)**: Nếu một khóa phổ biến (ví dụ từ `"the"` hoặc tài khoản bot) chiếm 40% dữ liệu, đúng 1 máy Reduce bị quá tải kéo chậm cả cụm!

## Bài tập

1. **Khi nào được phép dùng Combiner giống hệt Reducer?**: Phép tính `Sum` và `Max` có dùng Combiner được không? Còn phép tính trung bình cộng `Average` thì sao?
   <details><summary>Lời giải gợi ý</summary>
   Combiner yêu cầu phép toán **kết hợp và giao hoán**: `Sum` và `Max` dùng trực tiếp được. `Average` thì **KHÔNG** vì $\text{avg}(\text{avg}(1,3), 10) = 6 \neq \text{avg}(1,3,10) = 4.67$; phải đổi giá trị sang cặp `(sum, count)` mới dùng Combiner được!
   </details>
