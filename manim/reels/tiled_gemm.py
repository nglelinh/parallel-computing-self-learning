from manim import *
from common import *

class TiledGemm(Scene):
    def construct(self):
        c = cap("Tiled GEMM trên Shared Memory", 35, GOLD)
        self.play(FadeIn(c), run_time=1.46)
        sub = para("Bài toán: GEMM ngây thơ đọc DRAM lại N lần!", 25, RED, y=5.3)
        self.play(FadeIn(sub), run_time=1.46)

        A = Square(side_length=2.4, fill_color=CELL, fill_opacity=1, stroke_color=BLUE, stroke_width=2.5).move_to([-2.5, 2.5, 0])
        B = Square(side_length=2.4, fill_color=CELL, fill_opacity=1, stroke_color=GREEN, stroke_width=2.5).move_to([0.3, 2.5, 0])
        C = Square(side_length=2.4, fill_color=CELL, fill_opacity=1, stroke_color=GOLD, stroke_width=2.5).move_to([3.0, 2.5, 0])
        tA = Text("A", font=FONT, font_size=28, color=BLUE).next_to(A, UP, buff=0.15)
        tB = Text("B", font=FONT, font_size=28, color=GREEN).next_to(B, UP, buff=0.15)
        tC = Text("C", font=FONT, font_size=28, color=GOLD).next_to(C, UP, buff=0.15)
        self.play(FadeIn(A, B, C, tA, tB, tC), run_time=1.70)

        # Shared Memory SRAM stage
        sram = RoundedRectangle(width=7.8, height=2.2, corner_radius=0.18, fill_color="#112233", fill_opacity=1, stroke_color=GOLD, stroke_width=2.8).move_to([0, -1.2, 0])
        slbl = fitw(Text("Shared Memory (SRAM trên chip): Nạp tile B×B 1 lần", font=FONT, font_size=23, color=GOLD), 7.1).move_to([0, -0.55, 0])
        tileA = Square(side_length=0.6, fill_color=BLUE, fill_opacity=0.85, stroke_color=WHITE).move_to([-3.3, 2.5, 0])
        tileB = Square(side_length=0.6, fill_color=GREEN, fill_opacity=0.85, stroke_color=WHITE).move_to([0.3, 3.3, 0])
        tileC = Square(side_length=0.6, fill_color=GOLD, fill_opacity=0.85, stroke_color=WHITE).move_to([3.0, 2.5, 0])
        self.play(FadeIn(sram, slbl, tileA, tileB, tileC), run_time=1.95)

        for k in range(3):
            step_t = Text(f"Pha {k+1}/3: Tái sử dụng B lần trên SRAM!", font=FONT, font_size=24, color=WHITE).move_to([0, -1.65, 0])
            self.play(
                tileA.animate.move_to([-3.3 + k*0.8, 2.5, 0]),
                tileB.animate.move_to([0.3, 3.3 - k*0.8, 0]),
                FadeIn(step_t),
                run_time=2.07
            )
            self.play(FadeOut(step_t), run_time=0.61)

        fin = para("Với B = 32: lưu lượng Global DRAM giảm 32 lần!\nĐẩy GEMM tiến thẳng lên Compute Roofline.", 26, GREEN, y=-4.3)
        self.play(FadeIn(fin), run_time=2.43)
        self.wait(5.35)
