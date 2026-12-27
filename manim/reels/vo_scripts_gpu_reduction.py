"""Lời dẫn tiếng Việt cho reel gpu_reduction.py (bản đầu không tiếng, dùng để ghép TTS sau)."""
BEATS = [
    (0.40, "tree",
     "Để cộng hàng triệu số trên GPU mà không kẹt ở một biến tổng, ta ghép cặp cộng song song theo cây nhị phân."),
    (3.00, "seq",
     "Dùng chỉ số liên tiếp với bước nhảy giảm dần một nửa giúp các luồng hoạt động nằm gọn đầu block, không phân kỳ và không xung đột bank."),
    (7.50, "done",
     "Mảng tám phần tử chỉ mất ba bước, và ở warp cuối cùng ta dùng lệnh thanh ghi shuffle để đạt tốc độ tối đa."),
]
