"""Lời dẫn tiếng Việt cho reel warp_divergence.py (bản đầu không tiếng, dùng để ghép TTS sau)."""
BEATS = [
    (0.40, "simt",
     "Trên GPU, ba mươi hai luồng gom thành một warp chạy cùng một lệnh đồng thời theo mô hình SIMT."),
    (3.20, "diverge",
     "Nếu rẽ nhánh theo chỉ số chẵn lẻ, phần cứng buộc phải chạy hai lượt nối tiếp nhau: mỗi lượt một nửa số luồng ngồi chơi."),
    (7.50, "fix",
     "Khi gom nhánh theo từng khối ba mươi hai luồng, cả warp đi cùng một đường và đạt trọn một trăm phần trăm thông lượng."),
]
