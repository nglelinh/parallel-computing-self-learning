from manim import *
from common import *
import math

class RingAllReduce(Scene):
    def construct(self):
        c = cap("Ring-AllReduce: Lõi huấn luyện LLM", 34, GOLD)
        self.play(FadeIn(c), run_time=1.32)
        sub = para("Tối ưu băng thông: mỗi GPU chỉ gửi < 2M dù P = 1000!", 24, DIM, y=5.3)
        self.play(FadeIn(sub), run_time=1.10)

        R = 2.65
        cy = 1.2
        ring = Circle(radius=R, stroke_color=DIM, stroke_width=2.5).move_to([0, cy, 0])
        self.play(Create(ring), run_time=1.10)

        pts = []
        gpus = VGroup()
        for i in range(4):
            ang = math.pi/2 - i * math.pi/2
            p = [R*math.cos(ang), cy + R*math.sin(ang), 0]
            pts.append(p)
            g = Circle(radius=0.72, fill_color=CELL, fill_opacity=1, stroke_color=BLUE, stroke_width=3).move_to(p)
            t = Text(f"GPU {i}", font=FONT, font_size=24, color=WHITE).move_to(p)
            gpus.add(VGroup(g, t))
        self.play(FadeIn(gpus), run_time=1.32)

        p1 = para("Pha 1: Reduce-Scatter (P-1 = 3 bước)\nMỗi GPU nhận & cộng dồn 1 lát gradient M/4", 25, BLUE, y=-3.0)
        self.play(FadeIn(p1), run_time=1.32)
        for s in range(3):
            pkts = VGroup(*[Dot(pts[i], radius=0.16, color=BLUE) for i in range(4)])
            self.play(*[pkts[i].animate.move_to(pts[(i+1)%4]) for i in range(4)], run_time=1.65)
            self.play(FadeOut(pkts), run_time=0.33)

        p2 = para("Pha 2: AllGather (P-1 = 3 bước)\nChuyền các lát đã cộng xong đi vòng quanh!", 25, GREEN, y=-3.0)
        self.play(ReplacementTransform(p1, p2), *[gpus[i][0].animate.set_stroke(GREEN) for i in range(4)], run_time=1.32)
        for s in range(3):
            pkts = VGroup(*[Dot(pts[i], radius=0.16, color=GREEN) for i in range(4)])
            self.play(*[pkts[i].animate.move_to(pts[(i+1)%4]) for i in range(4)], run_time=1.65)
            self.play(FadeOut(pkts), run_time=0.33)

        fin = para("Tổng lưu lượng/GPU = 2(P-1)/P * M < 2M\nKhông nghẽn cổ chai như Parameter Server!", 26, GOLD, y=-4.9)
        self.play(*[gpus[i][0].animate.set_fill("#0f291e", opacity=1) for i in range(4)], FadeIn(fin), run_time=1.98)
        self.wait(4.84)
