"""Lời dẫn tiếng Việt cho reel false_sharing.py (bản đầu không tiếng, dùng để ghép TTS sau)."""
BEATS = [
    (0.40, "problem",
     "Bốn nhân CPU cập nhật bốn biến đếm hoàn toàn khác nhau, tại sao chương trình vẫn chậm đi thảm hại?"),
    (3.50, "pingpong",
     "Vì cả bốn biến nằm chung trong một dòng cache sáu mươi bốn byte. Mỗi khi một nhân ghi, giao thức MESI hủy bản sao của ba nhân còn lại."),
    (7.50, "fix",
     "Chỉ cần thêm alignas sáu mươi bốn để tách mỗi biến ra một dòng cache riêng, hiện tượng bóng bàn biến mất hoàn toàn."),
]
