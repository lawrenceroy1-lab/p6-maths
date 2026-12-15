"""Unit 10 Learn examples: step-by-step slides with the part of the picture lit up (15 Dec 2026). Safe to run again.
Run from tools/: python3 steps_unit10_learn.py ; then python3 renumber_thai.py 10 ; python3 build_thai.py 10"""
import json, math, os
from learnsteps import GLOW, DONE, ROOT, angglow, apply, check, fig, glow, ln, pl, poly, ra, seg, step, txt

H = "½"
D = json.load(open(os.path.join(ROOT, "content", "unit10.json"), encoding="utf-8"))
OLD = {(s["id"], c["title"]): c for s in D["sections"] for c in s["learn"]}
cards = []


def ag(P, v, a, b, r=26):
    return [angglow(P, v, a, b, r), seg(v, a), seg(v, b)]


def num(x, y, s, size=22):
    return txt(x, y, s, size, "#1f2a44")

# ---- 10-1 Why a pentagon is 540° (p.108) ----
check(3 * 180, 540)
base = OLD[("10-1", "Why a pentagon is 540°")]["fig"]
P = base["pts"]
T1, T2, T3 = poly(["A", "B", "C"], GLOW), poly(["A", "C", "D"], "#90CAF9"), poly(["A", "D", "E"], "#A5D6A7")
N3 = [num(206, 112, "1"), num(160, 148, "2"), num(114, 112, "3")]
D180 = [txt(206, 128, "180°", 14), txt(160, 168, "180°", 14), txt(114, 128, "180°", 14)]
SIDES = [glow("A", "B"), glow("B", "C"), glow("C", "D"), glow("D", "E"), glow("E", "A")]
cards.append(dict(sec="10-1", title="Why a pentagon is 540°",
    html="<p>The angles inside a pentagon add up to how many degrees? Cut it into triangles to find out.</p>",
    steps=[
        ("A pentagon has <b>5 sides</b> and <b>5 corners</b>.", step(base, hl=SIDES, box=["5 sides, 5 corners", "รูปห้าเหลี่ยมมี 5 ด้าน 5 มุม"])),
        ("Start at corner <b>A</b>. Draw a line from A to C and a line from A to D.",
         step(base, hl=[dict(glow("A", "C"), keep=True), dict(glow("A", "D"), keep=True)], box=["Draw AC and AD", "ลากเส้น AC และ AD"])),
        ("The 2 lines cut the pentagon into <b>3 triangles</b>.", step(base, hl=[T1, T2, T3], add=N3, box=["3 triangles", "ได้รูปสามเหลี่ยม 3 รูป"])),
        ("The 3 angles inside every triangle add up to <b>180°</b>.", step(base, hl=[T1, T2, T3], add=D180, box=["Each triangle = 180°", "มุมภายในสามเหลี่ยมรวมกัน 180°"])),
        ("The pentagon's angles are the angles of all 3 triangles.<br>3 × 180° = <b>540°</b>",
         step(base, hl=[T1, T2, T3], add=D180, box=["3 × 180° = 540°", "3 × 180° = 540°"])),
        ("<b>Answer</b><br>Angles inside a pentagon = 3 × 180° = <b>540°</b>", None),
    ]))

# ---- 10-1 Parallelogram (p.110) ----
check(180 - 140, 40); check(140 + 40 + 140 + 40, 360)
base = OLD[("10-1", "ABCD is a parallelogram, ∠DAB = 140°")]["fig"]
P = base["pts"]
gA, gB, gC, gD = ag(P, "A", "D", "B"), ag(P, "B", "A", "C"), ag(P, "C", "B", "D"), ag(P, "D", "C", "A")
cards.append(dict(sec="10-1", title="ABCD is a parallelogram, ∠DAB = 140°",
    html="<p>ABCD is a parallelogram. ∠DAB = 140°. Find ∠b, ∠c and ∠d.</p>",
    steps=[
        ("In a parallelogram, 2 angles next to each other add up to <b>180°</b>.<br>∠DAB and ∠b are next to each other.",
         step(base, hl=gA + gB, box=["∠DAB + ∠b = 180°", "มุมที่อยู่ติดกันรวมกันได้ 180°"])),
        ("∠b = 180° - 140° = <b>40°</b>", step(base, hl=gB, box=["∠b = 180° - 140° = 40°", "∠b = 40°"])),
        ("Opposite angles in a parallelogram are <b>equal</b>.<br>∠c is opposite ∠DAB, so ∠c = <b>140°</b>.",
         step(base, hl=gA + gC, box=["∠c = ∠DAB = 140°", "มุมตรงข้ามมีขนาดเท่ากัน"])),
        ("∠d is opposite ∠b, so ∠d = ∠b = <b>40°</b>.", step(base, hl=gB + gD, box=["∠d = ∠b = 40°", "มุมตรงข้ามมีขนาดเท่ากัน"])),
        ("Check: 140° + 40° + 140° + 40° = 360° ✓", step(base, hl=gA + gB + gC + gD, box=["140 + 40 + 140 + 40 = 360 ✓", "มุมภายในสี่เหลี่ยมรวม 360°"])),
        ("<b>Answer</b><br>∠b = 180° - 140° = <b>40°</b><br>∠c = ∠DAB = <b>140°</b><br>∠d = ∠b = <b>40°</b>", None),
    ]))

# ---- 10-1 Kite (p.111) ----
check(90 + 120 + 120, 330); check(360 - 330, 30)
base = OLD[("10-1", "ABCD is a kite. Find ∠x.")]["fig"]
P = base["pts"]
kA, kB, kC, kD = ag(P, "A", "B", "D", 20), ag(P, "B", "A", "C"), ag(P, "C", "D", "B", 30), ag(P, "D", "C", "A")
cards.append(dict(sec="10-1", title="ABCD is a kite. Find ∠x.",
    html="<p>ABCD is a kite. ∠A is a right angle, ∠B = 120° and ∠D = 120°. Find ∠x.</p>",
    steps=[
        ("The 4 angles inside any quadrilateral add up to <b>360°</b>.", step(base, hl=kA + kB + kC + kD, box=["4 angles = 360°", "มุมภายในสี่เหลี่ยมรวมกัน 360°"])),
        ("We know 3 angles: ∠A = <b>90°</b> (the square corner), ∠B = <b>120°</b> and ∠D = <b>120°</b>.",
         step(base, hl=kA + kB + kD, box=["90°, 120°, 120°", "รู้ขนาดมุม 3 มุม"])),
        ("Add the 3 angles we know: 90° + 120° + 120° = <b>330°</b>", step(base, hl=kA + kB + kD, box=["90 + 120 + 120 = 330°", "บวกมุมที่รู้"])),
        ("∠x is what is left of 360°.<br>∠x = 360° - 330° = <b>30°</b>", step(base, hl=kC, box=["∠x = 360° - 330° = 30°", "นำ 360° ลบมุมที่รู้"])),
        ("<b>Answer</b><br>∠x = 360° - 90° - 120° - 120° = <b>30°</b>", None),
    ]))

# ---- 10-2 Pentagon ABCDE perimeter (p.118) ----
check(12 + 13.5, 25.5); check(25.5 + 21, 46.5); check(46.5 + 12, 58.5); check(58.5 + 9, 67.5)
base = OLD[("10-2", "Pentagon ABCDE")]["fig"]
AB, BC, CD, DE, EA = glow("A", "B"), glow("B", "C"), glow("C", "D"), glow("D", "E"), glow("E", "A")
cards.append(dict(sec="10-2", title="Pentagon ABCDE",
    html="<p>Find the perimeter of pentagon ABCDE.</p>",
    steps=[
        ("Perimeter is the distance all the way around the shape. Add all <b>5 sides</b>.", step(base, hl=[AB, BC, CD, DE, EA], box=["Add all 5 sides", "บวกความยาวทั้ง 5 ด้าน"])),
        ("Start at A. AB = 12 cm and BC = 13.5 cm.<br>12 + 13.5 = <b>25.5 cm</b>", step(base, hl=[AB, BC], box=["12 + 13.5 = 25.5", "AB + BC"])),
        ("Add CD = 21 cm.<br>25.5 + 21 = <b>46.5 cm</b>", step(base, hl=[AB, BC, CD], box=["25.5 + 21 = 46.5", "+ CD"])),
        ("Add DE = 12 cm.<br>46.5 + 12 = <b>58.5 cm</b>", step(base, hl=[AB, BC, CD, DE], box=["46.5 + 12 = 58.5", "+ DE"])),
        ("Add EA = 9 cm. Now we are back at A.<br>58.5 + 9 = <b>67.5 cm</b>", step(base, hl=[AB, BC, CD, DE, EA], box=["58.5 + 9 = 67.5 cm", "+ EA กลับมาที่ A"])),
        ("<b>Answer</b><br>Perimeter = 9 + 12 + 21 + 13.5 + 12 = <b>67.5 cm</b>", None),
    ]))

# ---- 10-2 Equal sides (p.118), no picture ----
check(10.5 * 6, 63); check(round(11.2 * 2, 6), 22.4); check(round(63 + 22.4 + 33.2, 6), 118.6)
cards.append(dict(sec="10-2", title="Equal sides",
    html="<p>A polygon has 6 sides of 10.5 cm, 2 sides of 11.2 cm and 1 side of 33.2 cm. Find its perimeter.</p>",
    steps=[
        ("Put the sides that are the same length into groups:<br>6 sides of <b>10.5 cm</b>, 2 sides of <b>11.2 cm</b>, 1 side of <b>33.2 cm</b>.", None),
        ("6 sides of 10.5 cm: 10.5 × 6 = <b>63 cm</b>", None),
        ("2 sides of 11.2 cm: 11.2 × 2 = <b>22.4 cm</b>", None),
        ("Add the groups: 63 + 22.4 + 33.2 = <b>118.6 cm</b>", None),
        ("<b>Answer</b><br>(10.5 × 6) + (11.2 × 2) + 33.2 = 63 + 22.4 + 33.2 = <b>118.6 cm</b>", None),
    ]))

# ---- 10-2 Difference between 2 perimeters (p.119), no picture ----
check(round(131.8 - 124.8, 6), 7)
cards.append(dict(sec="10-2", title="Difference between 2 perimeters",
    html="<p>Polygon A has a perimeter of 131.8 m. Polygon B has a perimeter of 124.8 m. How much longer is the perimeter of polygon A?</p>",
    steps=[
        ("Perimeter of A = <b>131.8 m</b><br>Perimeter of B = <b>124.8 m</b>", None),
        ("\"How much longer\" means find the <b>difference</b>: take the smaller from the bigger.<br>131.8 - 124.8 = <b>7 m</b>", None),
        ("<b>Answer</b><br>Difference = 131.8 - 124.8 = <b>7 m</b>", None),
    ]))

# ---- 10-3 Hexagon ABCDEF (p.124): redrawn so the sides match the numbers (23 by 12 on top, 11 by 13 hanging down) ----
check(23 * 12, 276); check(11 * 13, 143); check(276 + 143, 419); check(23 * 25 - 12 * 13, 419)
P = {"A": [70, 30], "B": [231, 30], "C": [231, 205], "D": [154, 205], "E": [154, 114], "F": [70, 114], "_G": [231, 114]}
base = fig(P, [poly(["A", "B", "C", "D", "E", "F"], "#BBDEFB"), seg("E", "_G", dash=True),
               num(150, 80, "①"), num(192, 168, "②"),
               ln("A", "B", "23 cm", -14), ln("F", "A", "12 cm", -18), ln("D", "E", "13 cm", -18), ln("C", "D", "11 cm", -16),
               pl("A", [-12, -4]), pl("B", [13, -4]), pl("C", [13, 16]), pl("D", [-12, 18]), pl("E", [-13, 19]), pl("F", [-12, 18])], 320, 240)
R1, R2 = poly(["A", "B", "_G", "F"], GLOW), poly(["E", "_G", "C", "D"], GLOW)
cards.append(dict(sec="10-3", title="Hexagon ABCDEF", fig=base,
    html="<p>Find the area of hexagon ABCDEF.</p>",
    steps=[
        ("This hexagon is an L shape. The dashed line cuts it into <b>2 rectangles</b>, ① and ②.",
         step(base, hl=[dict(glow("E", "_G"), keep=True)], box=["Cut into 2 rectangles", "แบ่งเป็นสี่เหลี่ยมผืนผ้า 2 รูป"])),
        ("Rectangle ① is <b>23 cm</b> long and <b>12 cm</b> wide.<br>23 × 12 = <b>276 cm²</b>", step(base, hl=[R1], box=["① 23 × 12 = 276 cm²", "กว้าง × ยาว"])),
        ("Rectangle ② is <b>11 cm</b> wide and <b>13 cm</b> long.<br>11 × 13 = <b>143 cm²</b>", step(base, hl=[R2], box=["② 11 × 13 = 143 cm²", "กว้าง × ยาว"])),
        ("Add the 2 parts: 276 + 143 = <b>419 cm²</b>", step(base, hl=[R1, R2], box=["276 + 143 = 419 cm²", "บวกพื้นที่ 2 ส่วน"])),
        ("<b>Answer</b><br>① 23 × 12 = 276 cm²<br>② 11 × 13 = 143 cm²<br>Total = 276 + 143 = <b>419 cm²</b>", None),
    ]))

# ---- regular polygons ----
def regular(n, cx, cy, r, start):
    return {f"_p{k}": [round(cx + r * math.cos(math.radians(start + 360 * k / n)), 1), round(cy + r * math.sin(math.radians(start + 360 * k / n)), 1)] for k in range(n)}

# ---- 10-3 Octagon of 8 triangles (p.125) ----
check(0.5 * 2.2 * 4, 4.4); check(round(4.4 * 8, 6), 35.2)
P = regular(8, 160, 120, 100, 22.5)   # _p1 and _p2 make the bottom side
P["_o"] = [160, 120]
P["_m"] = [160, round((P["_p1"][1] + P["_p2"][1]) / 2, 1)]
O8 = [f"_p{k}" for k in range(8)]
base = fig(P, [poly(O8, "#E1BEE7")] + [seg("_o", p) for p in O8] + [seg("_o", "_m", dash=True), ln("_p1", "_p2", "2.2 m", -16), txt(186, 182, "4 m", 15)], 320, 245)
ONE = poly(["_o", "_p1", "_p2"], GLOW)
ALL8 = [poly(["_o", O8[k], O8[(k + 1) % 8]], GLOW if k == 1 else DONE) for k in range(8)]
cards.append(dict(sec="10-3", title="Octagon: 8 triangles of base 2.2 m, height 4 m",
    fig=base,
    html="<p>A regular octagon is made of 8 equal triangles. Each triangle has a base of 2.2 m and a height of 4 m. Find the area of the octagon.</p>",
    steps=[
        ("Lines from the centre cut the octagon into <b>8 equal triangles</b>.", step(base, hl=[dict(glow("_o", p), keep=True) for p in O8], box=["8 equal triangles", "แบ่งเป็นสามเหลี่ยมเท่ากัน 8 รูป"])),
        ("Look at 1 triangle. Base = <b>2.2 m</b> (one side of the octagon). Height = <b>4 m</b> (the dashed line from the centre to that side).",
         step(base, hl=[ONE, dict(glow("_o", "_m"), keep=True)], box=["Base 2.2 m, height 4 m", "ฐาน 2.2 m สูง 4 m"])),
        (f"Area of 1 triangle = {H} × 2.2 × 4 = <b>4.4 m²</b>", step(base, hl=[ONE], box=[f"{H} × 2.2 × 4 = 4.4 m²", "พื้นที่สามเหลี่ยม 1 รูป"])),
        ("There are 8 triangles.<br>4.4 × 8 = <b>35.2 m²</b>", step(base, hl=ALL8, box=["4.4 × 8 = 35.2 m²", "สามเหลี่ยม 8 รูป"])),
        (f"<b>Answer</b><br>One triangle = {H} × 2.2 × 4 = 4.4 m²<br>Octagon = 4.4 × 8 = <b>35.2 m²</b>", None),
    ]))

# ---- 10-3 Triangle + rectangle + square (p.127) ----
check(0.5 * 5 * 4, 10); check(6 * 5, 30); check(6 * 6, 36); check(10 + 30 + 36, 76)
old = OLD[("10-3", "Triangle + rectangle + square")]["fig"]
P = dict(old["pts"], _h=[80, 90], _x=[120, 210])
base = fig(P, [poly(["a", "T", "b"], "#FFE0B2"), poly(["a", "b", "c", "d", "e"], "#C8E6C9"), seg("b", "_x", dash=True), seg("T", "_h", dash=True),
               num(97, 84, "A", 16), num(80, 160, "B", 18), num(185, 160, "C", 18),
               ln("e", "a", "6 m", -16), ln("e", "_x", "5 m", 16), ln("_x", "d", "6 m", 16), txt(56, 52, "4 m", 15)], 320, 230)
TA, RB, SC = poly(["a", "T", "b"], GLOW), poly(["a", "b", "_x", "e"], GLOW), poly(["b", "c", "d", "_x"], GLOW)
cards.append(dict(sec="10-3", title="Triangle + rectangle + square", fig=base,
    html="<p>The shape is made of triangle A, rectangle B and square C. Find its area.</p>",
    steps=[
        ("The shape has 3 parts: triangle <b>A</b>, rectangle <b>B</b> and square <b>C</b>. Find the area of each part, then add.",
         step(base, hl=[dict(glow("b", "_x"), keep=True)], box=["3 parts: A, B, C", "แบ่งเป็น 3 ส่วน"])),
        (f"Triangle A: base = <b>5 m</b> (the same as the top of B), height = <b>4 m</b>.<br>{H} × 5 × 4 = <b>10 m²</b>",
         step(base, hl=[TA, dict(glow("T", "_h"), keep=True)], box=[f"A: {H} × 5 × 4 = 10 m²", "ฐาน 5 m สูง 4 m"])),
        ("Rectangle B: <b>5 m</b> wide and <b>6 m</b> tall.<br>6 × 5 = <b>30 m²</b>", step(base, hl=[RB], box=["B: 6 × 5 = 30 m²", "กว้าง × ยาว"])),
        ("Square C: <b>6 m</b> on every side.<br>6 × 6 = <b>36 m²</b>", step(base, hl=[SC], box=["C: 6 × 6 = 36 m²", "ด้าน × ด้าน"])),
        ("Add the 3 parts: 10 + 30 + 36 = <b>76 m²</b>", step(base, hl=[TA, RB, SC], box=["10 + 30 + 36 = 76 m²", "บวกพื้นที่ 3 ส่วน"])),
        (f"<b>Answer</b><br>A = {H} × 5 × 4 = 10 m²<br>B = 6 × 5 = 30 m²<br>C = 6 × 6 = 36 m²<br>Total = 10 + 30 + 36 = <b>76 m²</b>", None),
    ]))

# ---- 10-4 A hexagonal tray (p.132) ----
check(144 / 6, 24); check(24 * 6, 144)
P = regular(6, 160, 115, 90, 0)
H6 = [f"_p{k}" for k in range(6)]
ticks6 = [{"t": "tick", "p": [H6[k], H6[(k + 1) % 6]], "n": 1} for k in range(6)]
base = fig(P, [poly(H6, "#FFE0B2")] + ticks6 + [txt(160, 112, "Perimeter", 14), txt(160, 132, "144 cm", 16), txt(160, 225, "?", 20, "#c62828")], 320, 240)
SIX = [glow(H6[k], H6[(k + 1) % 6]) for k in range(6)]
cards.append(dict(sec="10-4", title="A hexagonal tray", fig=base,
    html="<p>The perimeter of a regular hexagonal tray is 144 cm. How long is each side?</p>",
    steps=[
        ("A <b>regular</b> hexagon has <b>6 equal sides</b>. The tick marks show they are equal.", step(base, hl=SIX, box=["6 equal sides", "ด้านยาวเท่ากันทั้ง 6 ด้าน"])),
        ("The 6 sides share the perimeter, 144 cm, equally.<br>144 ÷ 6 = <b>24 cm</b>",
         step(base, hl=[glow(H6[1], H6[2])], drop=[9], add=[txt(160, 225, "24 cm", 16)], box=["144 ÷ 6 = 24 cm", "หารด้วย 6"])),
        ("Check: 24 × 6 = 144 ✓", step(base, hl=SIX, drop=[9], add=[txt(160, 225, "24 cm", 16)], box=["24 × 6 = 144 ✓", "ตรวจคำตอบ"])),
        ("<b>Answer</b><br>Each side = 144 ÷ 6 = <b>24 cm</b>", None),
    ]))

# ---- 10-4 Fencing an octagon (p.132) ----
check(6.25 * 8, 50)
P = regular(8, 160, 115, 95, 22.5)
ticks8 = [{"t": "tick", "p": [O8[k], O8[(k + 1) % 8]], "n": 1} for k in range(8)]
base = fig(P, [poly(O8, "#C8E6C9")] + ticks8 + [ln("_p1", "_p2", "6.25 m", -16)], 320, 240)
EIGHT = [glow(O8[k], O8[(k + 1) % 8]) for k in range(8)]
cards.append(dict(sec="10-4", title="Fencing an octagon", fig=base,
    html="<p>Emma's playground is a regular octagon. Each side is 6.25 m. How long is the fence around it?</p>",
    steps=[
        ("A <b>regular</b> octagon has <b>8 equal sides</b>. Each side is <b>6.25 m</b>.", step(base, hl=EIGHT, box=["8 sides of 6.25 m", "ด้านยาวเท่ากัน 8 ด้าน ด้านละ 6.25 m"])),
        ("The fence goes all the way around, so we need the <b>perimeter</b>.<br>6.25 × 8 = <b>50 m</b>", step(base, hl=EIGHT, box=["6.25 × 8 = 50 m", "ความยาวรอบรูป"])),
        ("<b>Answer</b><br>Fence = 6.25 × 8 = <b>50 m</b>", None),
    ]))

# ---- 10-4 Garden in 3 parts (p.133), no picture ----
check(0.5 * 8 * 9, 36); check(round(7 * 8.2, 6), 57.4); check(round(41 * 11.3, 6), 463.3); check(round(36 + 57.4 + 463.3, 6), 556.7)
cards.append(dict(sec="10-4", title="Garden in 3 parts",
    html="<p>A garden is made of 3 parts: ① a triangle with base 8 m and height 9 m, ② a rectangle 7 m by 8.2 m and ③ a rectangle 41 m by 11.3 m. Find the area of the garden.</p>",
    steps=[
        ("Find the area of each part, then add them.", None),
        (f"① Triangle: {H} × 8 × 9 = <b>36 m²</b>", None),
        ("② Rectangle: 7 × 8.2 = <b>57.4 m²</b>", None),
        ("③ Rectangle: 41 × 11.3 = <b>463.3 m²</b>", None),
        ("Add the 3 parts: 36 + 57.4 + 463.3 = <b>556.7 m²</b>", None),
        (f"<b>Answer</b><br>① {H} × 8 × 9 = 36 m²<br>② 7 × 8.2 = 57.4 m²<br>③ 41 × 11.3 = 463.3 m²<br>Total = <b>556.7 m²</b>", None),
    ]))

# ---- 10-4 6 triangles make a hexagon (p.133) ----
check(12 * 6, 72); check(round(0.5 * 12 * 10.4, 6), 62.4); check(round(62.4 * 6, 6), 374.4)
base = OLD[("10-4", "6 triangles make a hexagon")]["fig"]
P = base["pts"]
S6 = [f"_p{k}" for k in range(6)]
OUT = [glow(S6[k], S6[(k + 1) % 6]) for k in range(6)]
TRI = poly(["_o", "_p4", "_p5"], GLOW)
ALL6 = [poly(["_o", S6[k], S6[(k + 1) % 6]], GLOW if k == 4 else DONE) for k in range(6)]
cards.append(dict(sec="10-4", title="6 triangles make a hexagon",
    html="<p>John has 6 acrylic sheets in the shapes of equilateral triangles. Each side of each triangle is 12 cm long with the height of 10.4 cm. If he made a hexagon out of these triangles, find the perimeter and area of this hexagon.</p><p class=\"small\">The book says 10 cm, but the picture and the working use 10.4 cm.</p>",
    steps=[
        ("The 6 triangles meet at the centre and make the hexagon.", step(base, hl=[dict(glow("_o", p), keep=True) for p in S6], box=["6 equal triangles", "สามเหลี่ยมด้านเท่า 6 รูป"])),
        ("<b>Perimeter:</b> only the <b>outside</b> sides count. There are 6 of them, each 12 cm.<br>12 × 6 = <b>72 cm</b>",
         step(base, hl=OUT, box=["12 × 6 = 72 cm", "นับเฉพาะด้านรอบนอก"])),
        (f"<b>Area of 1 triangle:</b> base = <b>12 cm</b>, height = <b>10.4 cm</b>.<br>{H} × 12 × 10.4 = <b>62.4 cm²</b>",
         step(base, hl=[TRI, dict(glow("_o", "_m"), keep=True)], box=[f"{H} × 12 × 10.4 = 62.4 cm²", "พื้นที่สามเหลี่ยม 1 รูป"])),
        ("There are 6 triangles.<br>62.4 × 6 = <b>374.4 cm²</b>", step(base, hl=ALL6, box=["62.4 × 6 = 374.4 cm²", "สามเหลี่ยม 6 รูป"])),
        (f"<b>Answer</b><br>Perimeter = 12 × 6 = <b>72 cm</b><br>Area = {H} × 12 × 10.4 = 62.4 cm²<br>62.4 × 6 = <b>374.4 cm²</b>", None),
    ]))

apply("10", cards)

# The Idea card "Split it into shapes you know" showed the old hexagon (12 cm side drawn longer than 13 cm): use the fixed one.
path = os.path.join(ROOT, "content", "unit10.json")
d = json.load(open(path, encoding="utf-8"))
hexfig = next(c["fig"] for s in d["sections"] for c in s["learn"] if c["title"] == "Hexagon ABCDEF")
for s in d["sections"]:
    for c in s["learn"]:
        if c["title"] == "Split it into shapes you know":
            c["fig"] = hexfig
json.dump(d, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("OK: Idea card uses the fixed hexagon.")
