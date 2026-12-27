from manim import *
from common import *

class AmdahlSpeedup(Scene):
    def construct(self):
        c = cap("Định luật Amdahl: Trần tăng tốc", 36, GOLD)
        self.play(FadeIn(c), run_time=1.66)
        sub = para("20% tuần tự (đỏ) + 80% song song (xanh)", 26, DIM, y=5.4)
        self.play(FadeIn(sub), run_time=1.38)

        configs = [(1, 1.0), (2, 1.67), (4, 2.50), (8, 3.33), (16, 4.00)]
        bars = VGroup()
        max_w = 5.2
        y0 = 3.6
        for idx, (P, S) in enumerate(configs):
            y = y0 - idx * 1.55
            lbl = Text(f"P={P:<2d}", font=FONT, font_size=26, color=WHITE).move_to([-3.65, y, 0])
            w_ser = max_w * 0.20
            w_par = max_w * (0.80 / P)
            r_ser = Rectangle(width=w_ser, height=0.72, fill_color=RED, fill_opacity=0.88, stroke_color=WHITE, stroke_width=1.5)
            r_ser.move_to([-2.9 + w_ser/2, y, 0])
            r_par = Rectangle(width=w_par, height=0.72, fill_color=BLUE, fill_opacity=0.88, stroke_color=WHITE, stroke_width=1.5)
            r_par.next_to(r_ser, RIGHT, buff=0)
            sp = Text(f"S = {S:.2f}x", font=FONT, font_size=26, color=GOLD).next_to(r_par, RIGHT, buff=0.25)
            row = VGroup(lbl, r_ser, r_par, sp)
            self.play(FadeIn(lbl), GrowFromEdge(r_ser, LEFT), GrowFromEdge(r_par, LEFT), FadeIn(sp), run_time=2.76)
            bars.add(row)

        ceil_line = DashedLine([-2.9 + max_w*0.20, 4.2, 0], [-2.9 + max_w*0.20, -3.2, 0], color=RED, stroke_width=3)
        note = para("Dù P -> vô cực, phần đỏ 20% không co lại!\nTrần tăng tốc tối đa: 1 / 0.20 = 5.0x", 28, GOLD, y=-4.6)
        self.play(Create(ceil_line), FadeIn(note), run_time=3.04)
        self.wait(6.07)
