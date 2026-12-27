from manim import *
from common import *

class PrefixScan(Scene):
    def construct(self):
        c = cap("Blelloch Exclusive Scan (O(N))", 35, GOLD)
        self.play(FadeIn(c), run_time=1.99)

        def make_row(arr, y, col=BLUE):
            g = VGroup()
            for i, v in enumerate(arr):
                sq = Square(side_length=1.35, fill_color=CELL, fill_opacity=1, stroke_color=col, stroke_width=2.6)
                sq.move_to([-2.7 + i*1.8, y, 0])
                t = Text(str(v), font=FONT, font_size=34, color=WHITE).move_to(sq.get_center())
                g.add(VGroup(sq, t))
            return g

        r0 = make_row([3, 1, 7, 0], 3.8, BLUE)
        lbl0 = para("Mảng đầu vào: [3, 1, 7, 0]", 26, DIM, y=5.1)
        self.play(FadeIn(lbl0), FadeIn(r0), run_time=2.32)

        # Up-Sweep
        l1 = para("Pha 1 (Up-Sweep): Cộng dồn lên gốc", 27, BLUE, y=2.2)
        r1 = make_row([3, 4, 7, 7], 1.1, BLUE)
        r2 = make_row([3, 4, 7, 11], -0.9, GOLD)
        self.play(FadeIn(l1), FadeIn(r1), run_time=3.31)
        self.play(FadeIn(r2), run_time=3.31)
        self.wait(1.99)

        # Zero root + Down-sweep
        l2 = para("Đặt gốc = 0 -> Pha 2 (Down-Sweep)", 27, GREEN, y=-2.5)
        r3 = make_row([0, 3, 4, 11], -3.8, GREEN)
        fin = para("Kết quả Exclusive Scan: [0, 3, 4, 11]\nTổng công O(N) — dùng cho lọc mảng & Radix Sort!", 25, GREEN, y=-5.5)
        self.play(FadeIn(l2), FadeIn(r3), FadeIn(fin), run_time=3.97)
        self.wait(7.94)
