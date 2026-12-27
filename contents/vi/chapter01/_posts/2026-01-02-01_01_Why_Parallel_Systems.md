---
layout: post
title: "Vì sao dùng hệ song song: tốc độ, bộ nhớ, xử lý phân tán"
chapter: '01'
order: 1
lang: vi
categories:
- chapter01
lesson_type: required
excerpt: "Bức tường công suất (Power Wall) năm 2004 và 3 động lực buộc ngành CNTT chuyển sang song song."
---

Suốt gần ba thập kỷ trước năm 2004, giới lập trình được hưởng một "bữa trưa miễn phí" kéo dài: cứ mỗi 18–24 tháng, các hãng chip lại thu nhỏ bóng bán dẫn theo định luật Moore và đẩy xung nhịp CPU lên cao hơn (từ vài MHz lên 1 GHz, 2 GHz, rồi 3,8 GHz). Chương trình viết tuần tự không cần sửa một dòng code nào vẫn tự động chạy nhanh gấp đôi sau mỗi thế hệ phần cứng.

Thế nhưng kỷ nguyên đó đột ngột khép lại vào giữa thập niên 2000. Dù số lượng bóng bán dẫn trên mỗi con chip vẫn tiếp tục tăng, xung nhịp đơn nhân lại **chững lại quanh ngưỡng 3–5 GHz** suốt hơn hai mươi năm nay. Điều gì đã chặn đứng cuộc đua tần số?

## Bức tường Công suất (Power Wall) và bài toán nhiệt

Mỗi khi một bóng bán dẫn CMOS chuyển trạng thái từ `0` sang `1` hoặc ngược lại, nó phải nạp và xả một điện dung ký sinh $C$ ở điện áp nguồn $V$. Tổng công suất tiêu thụ động của toàn bộ chip khi chạy ở tần số $f$ được mô tả bởi công thức nền tảng của thiết kế vi mạch:

<div class="textbook-statement" markdown="1">
**Công thức công suất động CMOS.**
$$
P_{\text{dyn}} = \alpha \, C \, V^2 \, f
$$
trong đó $\alpha \in (0, 1]$ là hệ số hoạt động (tỷ lệ cổng logic chuyển mạch trong mỗi chu kỳ), $C$ là tổng điện dung tải, $V$ là điện áp nguồn, và $f$ là tần số xung nhịp.
</div>

Vấn đề cốt tử nằm ở chỗ: muốn tăng tần số $f$ lên cao hơn, ta thường phải **tăng đồng thời điện áp $V$** để bóng bán dẫn đóng ngắt đủ nhanh (xấp xỉ $V \propto f$). Khi thay vào công thức trên, công suất tỏa nhiệt tăng theo **lập phương của xung nhịp**:

$$
P_{\text{dyn}} \propto f^3.
$$

Điều đó tạo ra một cái bẫy vật lý khốc liệt: nếu bạn chỉ cố ép xung một nhân CPU tăng thêm **25%** tần số ($1{,}25f$), lượng nhiệt cần tản ra sẽ vọt lên $1{,}25^3 \approx 1{,}95$ lần — gần **gấp đôi**! Ở mật độ hàng tỷ bóng bán dẫn trên một miếng silicon nhỏ bằng móng tay, mật độ nhiệt sớm vượt quá khả năng làm mát bằng quạt khí thông thường và tiệm cận bề mặt bếp điện. Đồng thời, khi điện áp $V$ hạ xuống dưới ~0,8–1,0 V, dòng rò tĩnh (*leakage current*) lại tăng vọt khiến chip tiêu tốn năng lượng ngay cả lúc đứng yên.

## Bước ngoặt sang Đa nhân: dùng hình học đánh bại vật lý

Nếu không thể làm **một** nhân chạy nhanh hơn nữa trong cùng ngân sách nhiệt (TDP — *Thermal Design Power*), các kiến trúc sư phần cứng tìm ra một hướng đi thông minh hơn nhiều: **nhân bản số nhân và hạ nhẹ xung nhịp mỗi nhân**.

Hãy kiểm chứng bằng một phép tính cụ thể. Giả sử bạn có một nhân đơn chạy ở tần số $f_0$, điện áp $V_0$, tiêu thụ đúng trần nhiệt $P_0 = 100\text{ W}$ và đạt thông lượng chuẩn hóa $1{,}0\times$. Bây giờ, thay vì giữ 1 nhân nóng rực, ta đặt **2 nhân** lên cùng đế silicon và giảm cả tần số lẫn điện áp của mỗi nhân xuống còn $0{,}8$ lần ($0{,}8 f_0$ và $0{,}8 V_0$):

| Cấu hình phần cứng | Số nhân | Tần số / Điện áp | Công suất mỗi nhân | Tổng công suất | Thông lượng lý thuyết |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Đơn nhân ép xung** | 1 | $1{,}2 f_0,\; 1{,}2 V_0$ | $1{,}2^3 P_0 = 173\text{ W}$ | **173 W** (Quá nhiệt!) | $1{,}20\times$ |
| **Đơn nhân chuẩn** | 1 | $1{,}0 f_0,\; 1{,}0 V_0$ | $100\text{ W}$ | **100 W** | $1{,}00\times$ |
| **Đa nhân (2 nhân)** | 2 | $0{,}8 f_0,\; 0{,}8 V_0$ | $0{,}8^3 P_0 = 51{,}2\text{ W}$ | **102,4 W** | **$1{,}60\times$** |
| **Đa nhân (4 nhân)** | 4 | $0{,}63 f_0,\; 0{,}63 V_0$ | $0{,}63^3 P_0 = 25{,}0\text{ W}$ | **100,0 W** | **$2{,}52\times$** |

Nhờ quy luật lập phương ($0{,}8^3 = 0{,}512$ và $0{,}63^3 \approx 0{,}25$), ta có thể đóng gói **4 nhân trong đúng cùng ngân sách nhiệt 100 W** và đạt tổng thông lượng cao gấp **2,5 lần**! Đây chính là lý do từ laptop, điện thoại cho tới máy chủ trung tâm dữ liệu ngày nay đều là máy đa nhân, và GPU còn đẩy ý tưởng này tới cực hạn: hàng nghìn nhân đơn giản chạy ở xung nhịp vừa phải (~1,5–2,5 GHz).

![Xung nhịp đơn nhân chạm trần công suất (~2004) mở ra kỷ nguyên đa nhân và GPU]({{ site.baseurl }}/public/images/diagrams/svg/01_01_power_wall_multicore.svg)
*Xung nhịp đơn nhân chạm trần công suất (~2004) mở ra kỷ nguyên đa nhân và GPU*

## Không chỉ vì tốc độ: 3 động lực bắt buộc phải tính toán song song

Nhiều sinh viên mới học thường nghĩ song song chỉ để "chạy nhanh hơn". Thực tế trong kỹ thuật hệ thống và AI hiện đại, có tới **3 động lực độc lập** buộc ta phải dùng hệ song song:

1. **Tốc độ và Thông lượng (Time-to-Solution & Throughput):**
   Một phép mô phỏng khí động học, huấn luyện mạng nơ-ron hay dựng phim 3D có thể cần $10^{18}$ phép tính dấu phẩy động (1 ExaFLOP). Trên một nhân CPU đơn đạt ~50 GFLOP/s, bài toán đó sẽ chạy mất hơn **630 năm**; trên một cụm GPU song song, nó hoàn tất trong vài giờ.
2. **Bức tường Dung lượng Bộ nhớ (Memory Capacity Wall):**
   Ngay cả khi bạn sẵn sàng chờ lâu, **một máy đơn đơn giản là không đủ RAM hoặc VRAM để chứa bài toán**.
   - Ví dụ thực tế với mô hình ngôn ngữ lớn (LLM) 70 tỷ tham số ở độ chính xác FP16 (2 byte/tham số): chỉ riêng trọng số đã chiếm $70 \times 10^9 \times 2\text{ B} = 140\text{ GB}$. Khi huấn luyện bằng thuật toán AdamW (cần lưu thêm gradient FP16, bản sao trọng số FP32 và 2 trạng thái moment FP32 — tổng cộng khoảng 16 byte/tham số), tổng bộ nhớ lên tới **$1{,}12\text{ TB}$** chưa kể activation! Không một chiếc GPU 80 GB đơn lẻ nào có thể chứa nổi — ta bắt buộc phải chia mô hình ra hàng chục GPU song song.
3. **Bản chất phân tán địa lý và độ tin cậy (Distributed Data & Fault Tolerance):**
   Dữ liệu của các hệ thống tìm kiếm, mạng xã hội, ngân hàng hay cảm biến IoT vốn được sinh ra ở hàng triệu điểm khác nhau và lưu phân tán trên hàng nghìn máy chủ (ví dụ HDFS, Cassandra, hệ thống log phân tán). Việc kéo toàn bộ petabyte dữ liệu về một máy duy nhất là bất khả thi về băng thông mạng — thay vào đó, ta **đưa tính toán tới nơi dữ liệu đang nằm** (*move compute to data*).

## Một hiểu lầm kinh điển cần tránh sớm

> *"Máy mình mới nâng cấp từ 4 nhân lên 16 nhân, vậy chương trình C++/Python cũ chắc chắn sẽ tự chạy nhanh gấp 4 lần?"*

**Không!** Nếu chương trình của bạn viết hoàn toàn tuần tự (1 luồng duy nhất), hệ điều hành chỉ có thể đặt luồng đó lên **1 trong 16 nhân** tại mỗi thời điểm; 15 nhân còn lại nằm nhàn rỗi gần như 100%. Ngược lại, phần cứng đa nhân thậm chí có thể khiến một nhân đơn chạy ở xung nhịp thấp hơn nhẹ khi toàn chip đang tải. Kỷ nguyên "bữa trưa miễn phí" đã chấm dứt — từ nay, **lập trình viên phải chủ động thiết kế thuật toán song song** để khai thác phần cứng.

## Bài tập tự kiểm tra

1. *(Tính toán công suất)* Giả sử một thiết kế CPU giảm cả điện áp $V$ và tần số $f$ xuống còn $70\%$ so với bản gốc ($0{,}7 V_0, 0{,}7 f_0$). Công suất động của mỗi nhân giảm còn bao nhiêu phần trăm? Trong cùng giới hạn nhiệt $P_0$, tối đa có thể đặt bao nhiêu nhân như vậy, và tổng thông lượng lý thuyết tăng bao nhiêu lần?
2. *(Ước lượng bộ nhớ AI)* Một mô hình 405 tỷ tham số cần suy luận (inference) ở định dạng BF16 (2 byte/tham số), chưa tính KV-cache. Cần tối thiểu bao nhiêu GPU có 80 GB VRAM chỉ để nạp đủ trọng số mô hình?
3. *(Tư duy hệ thống)* Kể tên **2 bài toán thực tế** mà ta bắt buộc phải dùng hệ thống song song chủ yếu vì **dung lượng bộ nhớ** hoặc **tính phân tán dữ liệu**, ngay cả khi yêu cầu tốc độ không quá khắt khe.
4. *(Phản biện)* Vì sao việc tăng gấp đôi số bóng bán dẫn trên chip không còn tự động giúp chương trình tuần tự nhanh gấp đôi như thập niên 1990?

<details markdown="1">
<summary><strong>Gợi ý hướng giải chi tiết</strong></summary>

1. Công suất mỗi nhân còn $0{,}7^3 = 0{,}343$ (tức **$34{,}3\%$** công suất cũ, tiết kiệm $65{,}7\%$). Với cùng trần nhiệt $P_0$, ta có thể đặt $\lfloor 1 / 0{,}343 \rfloor = 2$ nhân (hoặc 3 nhân nếu chấp nhận vượt nhẹ $1{,}029 P_0$). Với 2 nhân, tổng thông lượng lý thuyết đạt $2 \times 0{,}7 = 1{,}4\times$; với 3 nhân đạt $3 \times 0{,}7 = 2{,}1\times$.
2. Dung lượng trọng số: $405 \times 10^9 \times 2\text{ B} = 810\text{ GB}$. Với GPU 80 GB VRAM (thực dụng ~75 GB sau overhead hệ thống), cần tối thiểu $\lceil 810 / 80 \rceil = 11$ GPU (trong thực tế thường chia đều trên **16 GPU**, tức 2 nút 8×GPU, để chừa chỗ cho KV-cache và giữ kích thước tensor chia hết cho lũy thừa của 2).
3. Ví dụ: (a) Huấn luyện/suy luận LLM hàng trăm tỷ tham số vượt quá VRAM 1 GPU; (b) Mô phỏng dự báo thời tiết toàn cầu với lưới 3D hàng tỷ ô vượt quá RAM 1 máy chủ; (c) Phân tích nhật ký (log) hàng petabyte lưu phân tán trên cụm Spark/Hadoop.
4. Vì hai nút cổ chai đồng thời: (a) **Power Wall** chặn tăng xung nhịp đơn nhân; (b) **ILP Wall** — các kỹ thuật khai thác song song mức lệnh ẩn trong phần cứng (pipelining, superscalar, out-of-order execution) đã chạm trần bão hòa với mã tuần tự nhiều nhánh rẽ và phụ thuộc dữ liệu. Do đó, bóng bán dẫn thừa ra phải dùng để xây nhiều nhân độc lập, buộc phần mềm phải chủ động chia luồng.

</details>
