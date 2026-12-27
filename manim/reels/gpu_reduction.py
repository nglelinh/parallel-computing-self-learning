from manim import *
from common import *

class GpuReduction(Scene):
    def construct(self):
        c = cap("Cây rút gọn song song trên GPU", 35, GOLD)
        self.play(FadeIn(c), run_time=1.71)
        sub = para("Sequential Addressing: 0 divergence, 0 bank conflict", 24, DIM, y=5.3)
        self.play(FadeIn(sub), run_time=1.43)

        vals = [3, 1, 7, 0, 4, 1, 6, 3]
        row0 = VGroup()
        for i, v in enumerate(vals):
            sq = Square(side_length=0.86, fill_color=CELL, fill_opacity=1, stroke_color=BLUE, stroke_width=2.2)
            sq.move_to([-3.45 + i*0.985, 3.5, 0])
            t = Text(str(v), font=FONT, font_size=26, color=WHITE).move_to(sq.get_center())
            row0.add(VGroup(sq, t))
        self.play(FadeIn(row0), run_time=2.00)

        # Step 1: stride=4
        s1_vals = [7, 2, 13, 3]
        row1 = VGroup()
        arrows1 = VGroup()
        for i, v in enumerate(s1_vals):
            x = -3.45 + i*0.985
            sq = Square(side_length=0.86, fill_color="#112a38", fill_opacity=1, stroke_color=BLUE, stroke_width=2.5).move_to([x, 1.2, 0])
            t = Text(str(v), font=FONT, font_size=26, color=BLUE).move_to(sq.get_center())
            row1.add(VGroup(sq, t))
            arrows1.add(Arrow(row0[i].get_bottom(), sq.get_top(), color=BLUE, stroke_width=2.5, buff=0.08))
            arrows1.add(Arrow(row0[i+4].get_bottom(), sq.get_top(), color=GOLD, stroke_width=2.0, buff=0.08))
        st1 = para("Bước 1 (stride=4)\nT0..T3 cộng song song", 22, BLUE, y=1.2, x=2.0, w=3.6)
        self.play(FadeIn(st1), *[GrowArrow(a) for a in arrows1], FadeIn(row1), run_time=3.14)
        self.wait(1.71)

        # Step 2: stride=2
        s2_vals = [20, 5]
        row2 = VGroup()
        arrows2 = VGroup()
        for i, v in enumerate(s2_vals):
            x = -3.45 + i*0.985
            sq = Square(side_length=0.86, fill_color="#1f1738", fill_opacity=1, stroke_color="#a78bfa", stroke_width=2.6).move_to([x, -1.1, 0])
            t = Text(str(v), font=FONT, font_size=26, color="#a78bfa").move_to(sq.get_center())
            row2.add(VGroup(sq, t))
            arrows2.add(Arrow(row1[i].get_bottom(), sq.get_top(), color="#a78bfa", stroke_width=2.5, buff=0.08))
            arrows2.add(Arrow(row1[i+2].get_bottom(), sq.get_top(), color=GOLD, stroke_width=2.0, buff=0.08))
        st2 = para("Bước 2 (stride=2)\nT0..T1 cộng song song", 22, "#a78bfa", y=-1.1, x=1.2, w=4.4)
        self.play(FadeIn(st2), *[GrowArrow(a) for a in arrows2], FadeIn(row2), run_time=2.86)

        # Step 3: stride=1 -> 25
        sq3 = Square(side_length=1.05, fill_color="#103320", fill_opacity=1, stroke_color=GREEN, stroke_width=3.2).move_to([-3.45, -3.4, 0])
        t3 = Text("25", font=FONT, font_size=32, color=GREEN).move_to(sq3.get_center())
        a3a = Arrow(row2[0].get_bottom(), sq3.get_top(), color=GREEN, stroke_width=3, buff=0.08)
        a3b = Arrow(row2[1].get_bottom(), sq3.get_top(), color=GOLD, stroke_width=2.5, buff=0.08)
        fin = para("Chỉ cần log2(N) = 3 bước!\nDùng __shfl_down_sync trong warp cuối.", 27, GREEN, y=-5.1)
        self.play(GrowArrow(a3a), GrowArrow(a3b), FadeIn(sq3), FadeIn(t3), FadeIn(fin), run_time=3.14)
        self.wait(6.28)
