"""Lời dẫn tiếng Việt cho reel tiled_gemm.py (bản đầu không tiếng, dùng để ghép TTS sau)."""
BEATS = [
    (0.40, "problem",
     "Nhân ma trận ngây thơ đọc đi đọc lại cùng một phần tử từ DRAM hàng nghìn lần, khiến GPU bị đói dữ liệu."),
    (3.20, "tiling",
     "Ý tưởng Tiled GEMM là nạp từng khối vuông vào bộ nhớ đệm Shared Memory ngay trên chip rồi tái sử dụng nhiều lần."),
    (7.20, "result",
     "Với kích thước khối ba mươi hai, lưu lượng đọc DRAM giảm ba mươi hai lần, đẩy hiệu năng lên sát trần tính toán."),
]
