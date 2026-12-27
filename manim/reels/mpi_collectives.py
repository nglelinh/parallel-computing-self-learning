from manim import *
from common import *

class MpiCollectives(Scene):
    def construct(self):
        c = cap("MPI_Bcast: Cây nhị phân O(log P)", 35, GOLD)
        self.play(FadeIn(c), run_time=1.21)
        sub = para("Thay vòng lặp gửi tuần tự 7 bước bằng chỉ 3 bước!", 25, DIM, y=5.3)
        self.play(FadeIn(sub), run_time=1.01)

        nodes = VGroup()
        coords = []
        for i in range(8):
            r, col = i // 4, i % 4
            pos = [-3.0 + col*2.0, 2.6 - r*2.8, 0]
            coords.append(pos)
            circ = Circle(radius=0.58, fill_color=GOLD if i==0 else CELL, fill_opacity=1, stroke_color=GOLD if i==0 else DIM, stroke_width=2.8).move_to(pos)
            t = Text(f"R{i}", font=FONT, font_size=24, color="#0e0e10" if i==0 else WHITE).move_to(pos)
            nodes.add(VGroup(circ, t))
        self.play(FadeIn(nodes), run_time=1.41)

        # Binomial tree steps for 8 ranks: Step 1: 0->4; Step 2: 0->2, 4->6; Step 3: 0->1, 2->3, 4->5, 6->7
        stages = [
            ("Bước 1: R0 -> R4 (2 máy có dữ liệu)", [(0, 4)], BLUE),
            ("Bước 2: R0->R2, R4->R6 (4 máy có dữ liệu)", [(0, 2), (4, 6)], "#a78bfa"),
            ("Bước 3: 4 cặp gửi song song -> Đủ 8/8 máy!", [(0, 1), (2, 3), (4, 5), (6, 7)], GREEN),
        ]
        lbl = None
        for title, pairs, col in stages:
            new_l = para(title, 26, col, y=-2.8)
            anims = [FadeIn(new_l) if lbl is None else ReplacementTransform(lbl, new_l)]
            for u, v in pairs:
                a = Arrow(coords[u], coords[v], color=col, stroke_width=3.5, buff=0.62)
                anims.append(GrowArrow(a))
                anims.append(nodes[v][0].animate.set_fill(col, opacity=0.9).set_stroke(WHITE))
                anims.append(nodes[v][1].animate.set_color("#0e0e10"))
            self.play(*anims, run_time=2.32)
            lbl = new_l
            self.wait(1.21)

        fin = para("Với P = 1024 máy: chỉ mất log2(1024) = 10 bước!", 27, GOLD, y=-4.6)
        self.play(FadeIn(fin), run_time=1.82)
        self.wait(4.44)
