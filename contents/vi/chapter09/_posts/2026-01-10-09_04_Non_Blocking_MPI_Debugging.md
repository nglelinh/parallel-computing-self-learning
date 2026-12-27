---
layout: post
title: "MPI không chặn (Non-Blocking), chồng lấp tính toán và gỡ lỗi"
chapter: '09'
order: 4
lang: vi
categories: [chapter09]
lesson_type: required
excerpt: "Che giấu độ trễ mạng bằng bộ ba MPI_Isend / MPI_Irecv / MPI_Waitall và quy trình chẩn đoán deadlock, lệch tag trong chương trình phân tán."
---

## Bài toán: CPU nằm không trong suốt thời gian chờ gói tin biên (Halo) đi qua mạng

Trong mô phỏng lưới 2D/3D phân tán, ở mỗi bước thời gian mỗi rank cần trao đổi dải biên (halo) với láng giềng. Nếu dùng `MPI_Sendrecv` chặn (blocking), toàn bộ nhân CPU phải dừng tính toán trong suốt thời gian chờ mạng ($T = T_{\text{comm}} + T_{\text{compute}}$).

## Ý tưởng cốt lõi: Chồng lấp truyền thông và tính toán bằng `MPI_Isend` / `MPI_Irecv`

Phần lớn các điểm lưới nằm ở **vùng lõi (interior)** — chúng hoàn toàn *không phụ thuộc* vào dải biên từ máy láng giềng! Vì vậy ta chia mỗi bước thành 3 pha:
1. Khởi phát truyền halo ngay lập tức bằng **`MPI_Isend` / `MPI_Irecv`** (trả về tức thì, card mạng DMA tự truyền ngầm).
2. Trong lúc gói tin đang bay trên mạng, CPU tính toán toàn bộ **vùng lõi**.
3. Gọi **`MPI_Waitall`** để đảm bảo halo đã tới đầy đủ, rồi mới tính toán **vùng biên**.

Nhờ đó, thời gian tổng giảm xuống còn $\approx \max(T_{\text{comm}}, T_{\text{interior}}) + T_{\text{boundary}}$!

![Chồng lấp tính toán và truyền thông MPI không chặn]({{ site.baseurl }}/public/images/diagrams/svg/09_04_mpi_nonblocking_overlap.svg)

## Quy tắc an toàn bộ đệm & Gỡ lỗi MPI

- **Cấm tuyệt đối** ghi đè bộ đệm gửi (`sendbuf`) hoặc đọc bộ đệm nhận (`recvbuf`) trước khi `MPI_Wait` / `MPI_Waitall` hoàn tất.
- Khi gỡ lỗi MPI bị treo: kiểm tra lệch `tag` hoặc sai `communicator`, kiểm tra mọi rank có cùng gọi phép collective (không đặt `MPI_Bcast` bên trong nhánh `if (rank == 0)`!), và đo thời gian từng pha bằng `MPI_Wtime()`.

## Tự kiểm tra

1. Điều gì xảy ra nếu bạn sửa giá trị trong `sendbuf` ngay sau dòng `MPI_Isend` nhưng trước dòng `MPI_Wait`?
2. Nếu $T_{\text{comm}} = 4\text{ ms}$, $T_{\text{interior}} = 6\text{ ms}$ và $T_{\text{boundary}} = 1\text{ ms}$, kỹ thuật non-blocking giúp giảm thời gian mỗi bước từ bao nhiêu ms xuống bao nhiêu ms?
