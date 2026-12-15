"""Unit 9 word problems and challenge: step-by-step Learn examples (15 Dec 2026). Safe to run again.
Run: python3 tools/steps_unit09_more.py ; python3 tools/renumber_thai.py 09 ; python3 tools/build_thai.py 09"""
from learnsteps import GLOW, DONE, apply, check, fig, glow, ln, pl, poly, ra, seg, step, txt

H = "½"
cards = []

# ---- 9-3 Lily's triangular wood (p.89) ----
check(32 * 26, 832); check(832 // 2, 416)
P = {"A": [40, 190], "B": [280, 190], "T": [176, 40], "_H": [176, 190]}
base = fig(P, [poly("ABT", "#BBDEFB"), seg("T", "_H", dash=True), ra("_H", "T", "B"),
               txt(160, 216, "32 cm"), txt(222, 118, "26 cm")], 320, 230)
base["items"][0]["p"] = ["A", "B", "T"]
cards.append(dict(sec="9-3", title="Lily's triangular wood", fig=base,
    html="<p>Lily paints a triangular piece of wood. The base is 32 cm and the height is 26 cm. What area does she paint?</p>",
    steps=[
        ("Lily paints the whole triangle, so we need its <b>area</b>.<br>Find the <b>base</b>: the bottom side, <b>32 cm</b>.",
         step(base, hl=[glow("A", "B")], box=["Base = 32 cm", "ฐาน = 32 cm"])),
        ("Find the <b>height</b>: the dashed line from the top corner straight down to the base. It meets the base at a right angle.<br>Height = <b>26 cm</b>",
         step(base, hl=[dict(glow("T", "_H"), keep=True)], box=["Height = 26 cm", "ความสูง = 26 cm"])),
        (f"Area = {H} × base × height = {H} × 32 × 26<br>32 × 26 = 832, and 832 ÷ 2 = <b>416 cm²</b>",
         step(base, fill={0: GLOW}, box=[f"{H} × 32 × 26 = 416 cm²", f"พื้นที่ = {H} × ฐาน × สูง"])),
        (f"<b>Answer</b><br>Area = {H} × 32 × 26 = {H} × 832 = <b>416 cm²</b><br>Lily paints <b>416 cm²</b>.", None),
    ]))

# ---- 9-3 A missing side (p.89) ----
check(16 + 12, 28); check(48 - 28, 20)
P = {"L": [40, 180], "R": [280, 180], "T": [126, 65]}
base = fig(P, [poly(["L", "R", "T"], "#FFF1CD"), txt(66, 118, "12 cm"), txt(232, 116, "16 cm"), txt(160, 204, "?", 20, "#c62828")], 320, 225)
cards.append(dict(sec="9-3", title="A missing side", fig=base,
    html="<p>A triangular tile has a perimeter of 48 cm. Two sides are 16 cm and 12 cm. How long is the third side?</p>",
    steps=[
        ("The perimeter is all 3 sides added together: <b>48 cm</b>.<br>We know 2 sides: <b>16 cm</b> and <b>12 cm</b>.",
         step(base, hl=[glow("L", "T"), glow("T", "R")], box=["We know 16 cm and 12 cm", "รู้ 2 ด้าน: 16 cm และ 12 cm"])),
        ("Add the 2 sides we know: 16 + 12 = <b>28 cm</b>",
         step(base, hl=[glow("L", "T"), glow("T", "R")], box=["16 + 12 = 28 cm", "บวก 2 ด้านที่รู้"])),
        ("Take this away from the perimeter.<br>Third side = 48 - 28 = <b>20 cm</b>",
         step(base, hl=[glow("L", "R")], drop=[3], add=[txt(160, 204, "20 cm")], box=["48 - 28 = 20 cm", "ลบออกจากความยาวรอบรูป"])),
        ("Check: 16 + 12 + 20 = 48 ✓",
         step(base, hl=[glow("L", "T"), glow("T", "R"), glow("L", "R")], drop=[3], add=[txt(160, 204, "20 cm")], box=["16 + 12 + 20 = 48 ✓", "ตรวจคำตอบ"])),
        ("<b>Answer</b><br>Third side = 48 - (16 + 12) = 48 - 28 = <b>20 cm</b>", None),
    ]))

# ---- 9-3 Tom's triangular scarf (p.91) ----
check(round(1.2 + 0.8 + 0.8, 6), 2.8); check(round(2.8 * 100), 280)
P = {"L": [40, 180], "R": [280, 180], "T": [160, 74]}
base = fig(P, [poly(["L", "R", "T"], "#BBDEFB"), {"t": "tick", "p": ["L", "T"], "n": 1}, {"t": "tick", "p": ["T", "R"], "n": 1},
               txt(160, 204, "1.2 m"), txt(74, 118, "0.8 m"), txt(246, 118, "0.8 m")], 320, 225)
cards.append(dict(sec="9-3", title="Tom's triangular scarf", fig=base,
    html="<p>Tom's triangular scarf has sides 1.2 m, 0.8 m and 0.8 m. What is its perimeter in centimetres?</p>",
    steps=[
        ("The bottom side is <b>1.2 m</b>.", step(base, hl=[glow("L", "R")], box=["Bottom side = 1.2 m", "ด้านล่าง = 1.2 m"])),
        ("The other 2 sides have the same tick mark, so they are equal: <b>0.8 m</b> each.",
         step(base, hl=[glow("L", "T"), glow("T", "R")], box=["2 equal sides: 0.8 m each", "ขีดเหมือนกัน = ยาวเท่ากัน"])),
        ("Perimeter = add all 3 sides<br>= 1.2 + 0.8 + 0.8 = <b>2.8 m</b>",
         step(base, hl=[glow("L", "R"), glow("L", "T"), glow("T", "R")], box=["1.2 + 0.8 + 0.8 = 2.8 m", "บวกทั้ง 3 ด้าน"])),
        ("The question asks for <b>centimetres</b>. 1 m = 100 cm.<br>2.8 m = 2.8 × 100 = <b>280 cm</b>",
         step(base, hl=[glow("L", "R"), glow("L", "T"), glow("T", "R")], box=["2.8 m × 100 = 280 cm", "1 m = 100 cm"])),
        ("<b>Answer</b><br>Perimeter = 1.2 + 0.8 + 0.8 = 2.8 m<br>2.8 × 100 = <b>280 cm</b>", None),
    ]))

# ---- 9-3 Area of the field PTRS (p.92) ----
check(6 * 6, 36); check(10 - 6, 4); check(4 * 6 // 2, 12); check(36 + 12, 48); check(10 * 6, 60); check(60 - 12, 48)
P = {"P": [40, 40], "T": [160, 40], "Q": [240, 40], "R": [240, 160], "S": [40, 160], "_F": [160, 160]}
base = fig(P, [poly(["P", "T", "R", "S"], "#C8E6C9"), poly(["T", "Q", "R"], "#ffffff"), seg("T", "_F", dash=True),
               ln("S", "R", "10 m", 16), ln("S", "P", "6 m", 16), ln("P", "T", "6 m", -14),
               pl("P", [-14.5, 0.3]), pl("T", [5.1, -8.2]), pl("Q", [14.3, -0.2]), pl("R", [12.8, 16.6]), pl("S", [-13.2, 16.1])], 320, 230)
SQ, TR = poly(["P", "T", "_F", "S"], GLOW), poly(["T", "R", "_F"], GLOW)
FOUR = txt(200, 148, "4 m", 15)
cards.append(dict(sec="9-3", title="Area of the field PTRS", fig=base,
    html="<p>PQRS is a rectangle, 10 m long and 6 m wide. PT = 6 m. Find the area of the green field PTRS.</p>",
    steps=[
        ("<b>Way 1:</b> draw a dashed line straight down from T. It cuts the field into a <b>square</b> and a <b>triangle</b>.",
         step(base, hl=[dict(glow("T", "_F"), keep=True)], box=["Cut the field into 2 shapes", "แบ่งเป็น 2 รูป"])),
        ("The square is 6 m by 6 m.<br>Area of the square = 6 × 6 = <b>36 m²</b>",
         step(base, hl=[SQ], box=["Square: 6 × 6 = 36 m²", "สี่เหลี่ยมจัตุรัส 6 × 6"])),
        (f"The triangle: base = 10 - 6 = <b>4 m</b>, height = <b>6 m</b>.<br>Area of the triangle = {H} × 4 × 6 = <b>12 m²</b>",
         step(base, hl=[TR], add=[FOUR], box=[f"Triangle: {H} × 4 × 6 = 12 m²", "ฐาน 10 - 6 = 4 m"])),
        ("Add the 2 parts: 36 + 12 = <b>48 m²</b>",
         step(base, hl=[SQ, TR], add=[FOUR], box=["36 + 12 = 48 m²", "บวก 2 ส่วน"])),
        (f"<b>Way 2:</b> the whole rectangle PQRS = 10 × 6 = <b>60 m²</b>.<br>Take away the white triangle TQR = {H} × 4 × 6 = 12 m².<br>60 - 12 = <b>48 m²</b>",
         step(base, hl=[glow("P", "Q"), glow("Q", "R"), glow("R", "S"), glow("S", "P")], box=["60 - 12 = 48 m²", "สี่เหลี่ยมผืนผ้าทั้งรูป ลบ สามเหลี่ยมสีขาว"])),
        ("<b>Answer</b><br>Way 1: 36 + 12 = 48 m²<br>Way 2: 60 - 12 = 48 m²<br>Area of the field PTRS = <b>48 m²</b>", None),
    ]))

# ---- 9-ch Math in Real Life (p.104): a 3, 4, 5 right triangle ----
check(3 * 3 + 4 * 4, 5 * 5); check(3 + 4 + 5, 12); check(4 * 3 // 2, 6)
P = {"A": [76, 56], "B": [76, 164], "C": [220, 164]}
base = fig(P, [{"t": "grid", "x": 40, "y": 20, "cols": 6, "rows": 5, "size": 36}, poly(["A", "B", "C"], "#FFE0B2"), ra("B", "A", "C"),
               txt(50, 114, "3 cm", 15), txt(148, 186, "4 cm", 15), txt(166, 96, "5 cm", 15),
               pl("A", [-12, -6]), pl("B", [-14, 14]), pl("C", [14, 12])], 300, 215)
cards.append(dict(sec="9-ch", title="Math in Real Life (p.104)", fig=base,
    html="<p>A right triangle has sides of 3 cm and 4 cm at the right angle. The long side is 5 cm. Find its perimeter and its area.</p>",
    steps=[
        ("Count the squares. The 2 sides at the right angle are AB = <b>3 cm</b> and BC = <b>4 cm</b>.",
         step(base, hl=[glow("A", "B"), glow("B", "C")], box=["AB = 3 cm, BC = 4 cm", "นับช่อง"])),
        ("The long side AC is <b>5 cm</b>. A check: 3 × 3 + 4 × 4 = 9 + 16 = 25, and 5 × 5 = 25.",
         step(base, hl=[glow("A", "C")], box=["9 + 16 = 25 = 5 × 5", "ด้านยาว AC = 5 cm"])),
        ("Perimeter = add all 3 sides<br>= 3 + 4 + 5 = <b>12 cm</b>",
         step(base, hl=[glow("A", "B"), glow("B", "C"), glow("A", "C")], box=["3 + 4 + 5 = 12 cm", "บวกทั้ง 3 ด้าน"])),
        (f"Area: the base BC = 4 cm and the height AB = 3 cm meet at the right angle.<br>Area = {H} × 4 × 3 = <b>6 cm²</b>",
         step(base, fill={1: GLOW}, box=[f"{H} × 4 × 3 = 6 cm²", f"พื้นที่ = {H} × ฐาน × สูง"])),
        (f"<b>Answer</b><br>Perimeter = 3 + 4 + 5 = <b>12 cm</b><br>Area = {H} × 4 × 3 = <b>6 cm²</b>", None),
    ]))

apply("09", cards)
