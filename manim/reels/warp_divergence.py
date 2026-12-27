from manim import *
from common import *

class WarpDivergence(Scene):
    def construct(self):
        c = cap("CUDA SIMT: Warp Divergence", 36, GOLD)
        self.play(FadeIn(c), run_time=1.63)
        sub = para("Warp = 32 luồng chạy chung 1 lệnh (SIMT)", 26, DIM, y=5.3)
        self.play(FadeIn(sub), run_time=1.36)

        lanes = VGroup()
        for i in range(16):
            r, col = i // 8, i % 8
            sq = Square(side_length=0.82, fill_color=BLUE, fill_opacity=0.85, stroke_color=WHITE, stroke_width=1.6)
            sq.move_to([-3.35 + col*0.96, 3.2 - r*1.05, 0])
            t = Text(f"T{i}", font=FONT, font_size=20, color=WHITE).move_to(sq.get_center())
            lanes.add(VGroup(sq, t))
        self.play(FadeIn(lanes), run_time=1.91)

        cond = para("if (tid % 2 == 0) A(); else B();", 28, RED, y=0.6)
        self.play(FadeIn(cond), run_time=1.63)

        # Pass 1: even active
        p1 = para("Lượt 1: chỉ luồng chẵn chạy (50% ngồi chơi)", 25, BLUE, y=-0.7)
        self.play(
            FadeIn(p1),
            *[lanes[i][0].animate.set_fill(BLUE if i%2==0 else CELL, opacity=0.9 if i%2==0 else 0.35) for i in range(16)],
            run_time=2.45
        )
        self.wait(2.18)

        # Pass 2: odd active
        p2 = para("Lượt 2: chỉ luồng lẻ chạy -> chậm gấp 2x!", 25, RED, y=-0.7)
        self.play(
            ReplacementTransform(p1, p2),
            *[lanes[i][0].animate.set_fill(RED if i%2==1 else CELL, opacity=0.9 if i%2==1 else 0.35) for i in range(16)],
            run_time=2.45
        )
        self.wait(2.45)

        # Fix: warp-aligned
        c2 = cap("Khắc phục: Rẽ nhánh theo Warp", 34, GREEN)
        fix = para("if ((tid / 32) % 2 == 0) -> Cả 32 luồng chạy 1 lượt!", 26, GREEN, y=-2.8)
        self.play(
            ReplacementTransform(c, c2),
            FadeOut(cond), FadeOut(p2),
            *[lanes[i][0].animate.set_fill(GREEN, opacity=0.9) for i in range(16)],
            FadeIn(fix),
            run_time=2.72
        )
        self.wait(5.99)
