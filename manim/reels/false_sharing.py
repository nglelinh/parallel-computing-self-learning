from manim import *
from common import *

class FalseSharing(Scene):
    def construct(self):
        c = cap("False Sharing trên Cache Line 64B", 34, RED)
        self.play(FadeIn(c), run_time=1.72)

        cores = VGroup()
        for i in range(4):
            bx = RoundedRectangle(width=1.8, height=1.2, corner_radius=0.15, fill_color=CELL, fill_opacity=1, stroke_color=BLUE, stroke_width=2.5)
            bx.move_to([-2.95 + i*1.97, 3.3, 0])
            t = Text(f"Core {i}", font=FONT, font_size=24, color=WHITE).move_to(bx.get_center())
            cores.add(VGroup(bx, t))
        self.play(FadeIn(cores), run_time=1.72)

        # Problem: 1 shared cache line
        cl_box = RoundedRectangle(width=7.6, height=1.5, corner_radius=0.16, fill_color="#2a1215", fill_opacity=1, stroke_color=RED, stroke_width=3)
        cl_box.move_to([0, -0.3, 0])
        cl_lbl = Text("1 Cache Line 64B: [ c0 | c1 | c2 | c3 ]", font=FONT, font_size=25, color=RED).move_to(cl_box.get_center())
        prob = para("Core 0 ghi c0 -> hủy luôn bản sao của Core 1,2,3!\nHiệu ứng bóng bàn MESI (chậm 5x–10x)", 26, RED, y=-3.2)
        self.play(FadeIn(cl_box), FadeIn(cl_lbl), FadeIn(prob), run_time=2.29)

        for k in range(4):
            arr = Arrow(cores[k].get_bottom(), [cl_box.get_left()[0] + 1.0 + k*1.85, cl_box.get_top()[1], 0], color=RED, stroke_width=4, buff=0.1)
            flash = cl_box.copy().set_stroke(GOLD, width=6)
            self.play(GrowArrow(arr), ShowPassingFlash(flash, time_width=0.4), run_time=1.57)
            self.play(FadeOut(arr), run_time=0.57)

        # Fix: alignas(64)
        c2 = cap("Giải pháp: alignas(64) tách 4 dòng", 34, GREEN)
        self.play(ReplacementTransform(c, c2), FadeOut(cl_box), FadeOut(cl_lbl), FadeOut(prob), run_time=1.72)

        sep = VGroup()
        arrows = VGroup()
        for i in range(4):
            x = -2.95 + i*1.97
            b = RoundedRectangle(width=1.75, height=1.35, corner_radius=0.14, fill_color="#0f291e", fill_opacity=1, stroke_color=GREEN, stroke_width=2.8)
            b.move_to([x, -0.3, 0])
            t = Text(f"Line {i}\nc[{i}]", font=FONT, font_size=22, color=GREEN).move_to(b.get_center())
            a = Arrow(cores[i].get_bottom(), b.get_top(), color=GREEN, stroke_width=3.5, buff=0.12)
            sep.add(VGroup(b, t))
            arrows.add(a)
        fix_txt = para("Mỗi nhân giữ riêng 1 dòng 64B (trạng thái M)\n0 lần hủy cache -> tăng tốc tuyến tính!", 27, GREEN, y=-3.4)
        self.play(FadeIn(sep), *[GrowArrow(a) for a in arrows], FadeIn(fix_txt), run_time=2.86)
        self.wait(6.29)
