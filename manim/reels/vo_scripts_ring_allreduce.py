"""Lời dẫn tiếng Việt cho reel ring_allreduce.py (bản đầu không tiếng, dùng để ghép TTS sau)."""
BEATS = [
    (0.40, "intro",
     "Khi huấn luyện mô hình ngôn ngữ lớn trên hàng nghìn GPU, đồng bộ gradient là nút thắt sống còn."),
    (2.80, "rs",
     "Ring-AllReduce xếp các GPU thành vòng tròn. Pha một Reduce-Scatter cộng dồn từng lát dữ liệu đi quanh vòng."),
    (6.50, "ag",
     "Pha hai AllGather chuyền các lát hoàn chỉnh về đủ mọi GPU. Lưu lượng mỗi GPU gửi luôn nhỏ hơn hai lần kích thước mô hình, không phụ thuộc số GPU."),
]
