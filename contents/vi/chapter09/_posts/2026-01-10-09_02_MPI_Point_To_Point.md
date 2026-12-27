---
layout: post
title: "Truyền thông điểm–điểm trong MPI và tránh Deadlock"
chapter: '09'
order: 2
lang: vi
categories: [chapter09]
lesson_type: required
excerpt: "Cơ chế MPI_Send / MPI_Recv, sự khác biệt giữa giao thức Eager và Rendezvous giải thích vì sao mã chạy đúng với mảng nhỏ nhưng treo cứng với mảng lớn."
---

## Bài toán: Tại sao chương trình MPI chạy ngon lành với $N = 100$ nhưng treo vĩnh viễn khi $N = 100000$?

Giả sử Rank 0 và Rank 1 cần trao đổi mảng biên cho nhau. Lập trình viên mới thường viết giống hệt nhau ở cả hai rank: gọi `MPI_Send(...)` trước rồi mới gọi `MPI_Recv(...)`. Với mảng nhỏ vài trăm byte, hệ thống MPI chép tạm vào bộ đệm nội bộ (**Eager protocol**) nên `MPI_Send` trả về ngay — chương trình chạy trót lọt. Nhưng khi mảng vượt ngưỡng (vài KB), MPI chuyển sang **Rendezvous protocol**: `MPI_Send` dừng lại chờ phía bên kia gọi `MPI_Recv` trước. Cả hai rank cùng đứng đợi nhau $\to$ **Deadlock**!

## Ý tưởng cốt lõi: Phá vòng tròn chờ bằng `MPI_Sendrecv` hoặc phân cặp Chẵn–Lẻ

Để mã an toàn tuyệt đối với mọi kích thước thông điệp:
- **Cách 1 (Khuyên dùng)**: Dùng lệnh nguyên tử **`MPI_Sendrecv`**, cho phép thư viện MPI tự sắp xếp thứ tự gửi/nhận tối ưu không bao giờ kẹt.
- **Cách 2**: Phân vai theo tính chẵn lẻ: rank chẵn `Send` rồi `Recv`, rank lẻ `Recv` rồi `Send`.

![Deadlock điểm-điểm trong MPI và cách khắc phục]({{ site.baseurl }}/public/images/diagrams/svg/09_02_mpi_point_to_point_deadlock.svg)

## Mã nguồn tối giản

```c
#include <mpi.h>
#include <stdio.h>

int main(int argc, char** argv) {
    MPI_Init(&argc, &argv);
    int rank, size;
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    MPI_Comm_size(MPI_COMM_WORLD, &size);

    int send_val = rank * 10, recv_val = -1;
    int partner = (rank ^ 1); // Ghép cặp (0,1), (2,3)...
    if (partner < size) {
        MPI_Sendrecv(&send_val, 1, MPI_INT, partner, 0,
                     &recv_val, 1, MPI_INT, partner, 0,
                     MPI_COMM_WORLD, MPI_STATUS_IGNORE);
        printf("Rank %d received %d from Rank %d\n", rank, recv_val, partner);
    }
    MPI_Finalize();
    return 0;
}
```

## Tự kiểm tra

1. Giải thích vì sao một lỗi deadlock trong `MPI_Send` đôi khi không hề xuất hiện trong lúc test với dữ liệu nhỏ nhưng lại nổ ra khi chạy thật trên dữ liệu lớn.
2. Trong vòng tròn $P$ tiến trình (rank $r$ gửi cho $(r+1)\%P$ và nhận từ $(r-1+P)\%P$), làm sao dùng `MPI_Sendrecv` để trao đổi toàn bộ vòng chỉ trong 1 lời gọi?
