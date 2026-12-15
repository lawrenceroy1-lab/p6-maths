"""Step-by-step slides for the Unit 9 Learn examples (added 15 Dec 2026).

Each Example card gets: a short question in "html", numbered "steps", and one picture per step
("stepFigs") where the part the step talks about glows orange. The last step is the answer, written
the way the book writes it. Edits content/unit09.json in place (safe to run again).
Run:  python3 tools/steps_unit09_learn.py   then   python3 tools/renumber_thai.py 09 ; python3 tools/build_thai.py 09
"""
import copy
import json
import os
from fractions import Fraction

ROOT = os.path.join(os.path.dirname(__file__), "..")
PATH = os.path.join(ROOT, "content", "unit09.json")
GLOW, DONE, BLUE = "#FFB74D", "#FFE0B2", "#1565c0"
PRESS = "<p>Press <b>Show Step 1</b> to see how.</p>"


def glow(a, b, color=GLOW, width=10):
    return {"t": "seg", "p": [a, b], "color": color, "width": width}


def line(a, b, dash=False):
    d = {"t": "seg", "p": [a, b]}
    if dash:
        d["dash"] = True
    return d


def pl(p, d):
    return {"t": "pl", "p": p, "d": d}


def box(x, y, lines):
    return {"t": "box", "at": [x, y], "lines": lines}


def fig(pts, items, w, h):
    return {"w": w, "h": h, "pts": pts, "items": items}


def slide(base_pts, w, y0, fills, glows=(), top=(), labels=(), lines=None, pts=None):
    """fills, then orange glows, then the glowing sides drawn again in black, then top items, labels, box."""
    P = dict(pts or base_pts)
    its = list(fills)
    its += [glow(a, b) if not isinstance(a, dict) else a for a, b in glows] if glows and not isinstance(glows[0], dict) else list(glows)
    for g in glows:
        if isinstance(g, tuple):
            its.append(line(*g))
    its += list(top) + list(labels)
    h = y0 + 20
    if lines:
        its.append(box(w / 2, y0, lines))
        h = y0 + len(lines) * 22 + 24
    return fig(P, its, w, h)


def check(a, b):
    assert a == b, (a, b)


# ---------------- 9-2: ABCD is a rectangle (p.81) ----------------
check(12 * 8, 96); check(Fraction(1, 2) * 12 * 8, 48); check(96 - 48, 48)
AB = {"A": [50, 70], "B": [290, 70], "C": [290, 230], "D": [50, 230], "E": [110, 70], "_F": [110, 230]}
ABL = [pl("A", [-14, -4]), pl("B", [14, -4]), pl("C", [14, 20]), pl("D", [-14, 20]), pl("E", [0, -10])]
SPAN = [  # 12 cm spans the WHOLE top side, A to B (a double arrow above it)
    {"t": "seg", "p": [[50, 30], [290, 30]], "color": BLUE, "width": 2},
    {"t": "seg", "p": [[50, 22], [50, 38]], "color": BLUE, "width": 2},
    {"t": "seg", "p": [[290, 22], [290, 38]], "color": BLUE, "width": 2},
    {"t": "seg", "p": [[50, 30], [60, 25]], "color": BLUE, "width": 2},
    {"t": "seg", "p": [[50, 30], [60, 35]], "color": BLUE, "width": 2},
    {"t": "seg", "p": [[290, 30], [280, 25]], "color": BLUE, "width": 2},
    {"t": "seg", "p": [[290, 30], [280, 35]], "color": BLUE, "width": 2},
    {"t": "txt", "at": [170, 22], "s": "12 cm", "size": 17, "color": BLUE, "bold": True, "halo": True},
]
BC8 = {"t": "len", "p": ["B", "C"], "s": "8 cm"}
RECT = {"t": "poly", "p": ["A", "B", "C", "D"], "fill": "#FFE0B2"}
WHITE = {"t": "poly", "p": ["D", "E", "C"], "fill": "#ffffff"}
HEIGHT = [line("E", "_F", True), {"t": "ra", "v": "_F", "a": "E", "b": "C"}]
W, Y = 340, 262
abcd_fig = fig(AB, [RECT, WHITE, BC8] + SPAN + ABL, W, 250)
abcd = {
    "html": "<p>ABCD is a rectangle. AB = 12 cm and BC = 8 cm. E is a point on AB.</p><p>Find the area of the shaded part.</p>" + PRESS,
    "steps": [
        "Look at the whole rectangle ABCD. It is <b>12 cm</b> long and <b>8 cm</b> tall.<br>Area of rectangle = length × width = 12 × 8 = <b>96 cm²</b>",
        "Now look at the white triangle DEC. Its base is <b>DC</b>, the bottom side.<br>In a rectangle, opposite sides are equal. So DC = AB = <b>12 cm</b>.",
        "The <b>height</b> of triangle DEC is the dashed line from E straight down to DC. It meets DC at a right angle.<br>It is as tall as the rectangle, so the height = BC = <b>8 cm</b>.",
        "Area of triangle DEC = ½ × base × height = ½ × 12 × 8<br>12 × 8 = 96, and 96 ÷ 2 = <b>48 cm²</b><br>The white triangle is exactly half of the rectangle.",
        "The shaded part is the 2 orange triangles, AED and EBC.<br>Shaded part = whole rectangle - white triangle<br>= 96 - 48 = <b>48 cm²</b>",
        "<b>Big idea:</b> E can be anywhere on AB. The base is still 12 cm and the height is still 8 cm.<br>So the white triangle is always half of the rectangle: 96 ÷ 2 = 48 cm².",
        "<b>Answer</b><br>Area of rectangle ABCD = 12 × 8 = 96 cm²<br>Area of triangle DEC = ½ × 12 × 8 = 48 cm²<br>Area of the shaded part = 96 - 48 = <b>48 cm²</b>",
    ],
    "stepFigs": [
        slide(AB, W, Y, [RECT, WHITE], [("A", "B"), ("B", "C"), ("C", "D"), ("D", "A")], [BC8] + SPAN, ABL, ["Whole rectangle", "12 × 8 = 96 cm²", "สี่เหลี่ยมผืนผ้าทั้งรูป"]),
        slide(AB, W, Y + 14, [RECT, WHITE], [("D", "C")], [BC8, {"t": "len", "p": ["D", "C"], "s": "12 cm"}] + SPAN, ABL, ["Base DC = AB = 12 cm", "ฐาน DC = AB = 12 cm"]),
        slide(AB, W, Y, [RECT, WHITE], [("E", "_F"), ("B", "C")], HEIGHT + [BC8, {"t": "len", "p": ["_F", "E"], "s": "8 cm"}] + SPAN, ABL, ["Height = BC = 8 cm", "ความสูง = BC = 8 cm"]),
        slide(AB, W, Y, [RECT, WHITE], [("D", "E"), ("E", "C"), ("C", "D")], HEIGHT + [BC8] + SPAN, ABL, ["½ × 12 × 8 = 48 cm²", "พื้นที่ = ½ × ฐาน × สูง"]),
        slide(AB, W, Y, [{"t": "poly", "p": ["A", "B", "C", "D"], "fill": "#FFB74D"}, WHITE], [("A", "E"), ("E", "D"), ("D", "A"), ("E", "B"), ("B", "C"), ("C", "E")],
              [BC8] + SPAN, ABL, ["Shaded = 96 - 48 = 48 cm²", "ส่วนที่แรเงา = 96 - 48"]),
        slide(AB, W, Y, [RECT, WHITE], [("D", "E"), ("E", "C")], HEIGHT + [BC8] + SPAN, ABL, ["Move E: still 48 cm²", "ย้าย E ก็ยังเป็นครึ่งหนึ่ง"],
              pts=dict(AB, E=[220, 70], _F=[220, 230])),
        abcd_fig,
    ],
}

# ---------------- 9-2: Triangle ABC (p.80) ----------------
check(Fraction(1, 2) * 4 * 3, 6)
T = {"A": [60, 40], "B": [60, 190], "C": [260, 190]}
TL = [pl("A", [-8.9, -6.3]), pl("B", [-12.8, 16.6]), pl("C", [15.0, 12.6])]
TG = {"t": "poly", "p": ["A", "B", "C"], "fill": "#C8E6C9"}
TT = [{"t": "ra", "v": "B", "a": "A", "b": "C"}, {"t": "len", "p": ["A", "B"], "s": "3 cm"}, {"t": "len", "p": ["B", "C"], "s": "4 cm"}]
tri = {
    "html": "<p>Find the area of triangle ABC.</p>" + PRESS,
    "steps": [
        "Find the <b>base</b>. The base is BC, the side along the bottom.<br>Base = <b>4 cm</b>",
        "Find the <b>height</b>. It must meet the base at a right angle. Look for the small square at B: AB meets BC at a right angle.<br>Height = <b>3 cm</b>",
        "Area of triangle = ½ × base × height = ½ × 4 × 3<br>4 × 3 = 12, and 12 ÷ 2 = <b>6 cm²</b>",
        "<b>Answer</b><br>Area of triangle ABC = ½ × 4 × 3 = ½ × 12 = <b>6 cm²</b>",
    ],
}
tri["stepFigs"] = [
    slide(T, 320, 222, [TG], [("B", "C")], TT, TL, ["Base BC = 4 cm", "ฐาน BC = 4 cm"]),
    slide(T, 320, 222, [TG], [("A", "B")], TT, TL, ["Height AB = 3 cm", "ความสูง AB = 3 cm"]),
    slide(T, 320, 222, [{"t": "poly", "p": ["A", "B", "C"], "fill": "#81C784"}], [("A", "B"), ("B", "C")], TT, TL, ["½ × 4 × 3 = 6 cm²", "พื้นที่ = ½ × ฐาน × สูง"]),
    None,  # filled below with the card's own picture
]

# ---------------- 9-2: Height outside the triangle (p.81) ----------------
check(Fraction(1, 2) * 7 * 16, 56)
J = {"J": [250, 30], "K": [40, 190], "L": [150, 190], "_F": [250, 190]}
JL = [pl("J", [8.7, -6.4]), pl("K", [-15.3, 11.6]), pl("L", [-7.8, 20.9])]
JP = {"t": "poly", "p": ["J", "K", "L"], "fill": "#F8BBD0"}
JT = [line("L", "_F", True), line("J", "_F", True), {"t": "ra", "v": "_F", "a": "J", "b": "L"},
      {"t": "len", "p": ["K", "L"], "s": "7 cm", "off": 16}, {"t": "len", "p": ["_F", "J"], "s": "16 cm", "off": 16}]
jkl = {
    "html": "<p>Find the area of triangle JKL. Base KL = 7 cm.</p>" + PRESS,
    "steps": [
        "Find the <b>base</b>. The base is KL.<br>Base = <b>7 cm</b>",
        "Find the <b>height</b>. Make the base line longer (the dashed line from L). Then draw a line from J straight down to it. They meet at a right angle.<br>Height = <b>16 cm</b>. It is outside the triangle, and that is OK.",
        "Area of triangle = ½ × base × height = ½ × 7 × 16<br>7 × 16 = 112, and 112 ÷ 2 = <b>56 cm²</b>",
        "<b>Answer</b><br>Area of triangle JKL = ½ × 7 × 16 = ½ × 112 = <b>56 cm²</b>",
    ],
}
jkl["stepFigs"] = [
    slide(J, 320, 230, [JP], [("K", "L")], JT, JL, ["Base KL = 7 cm", "ฐาน KL = 7 cm"]),
    slide(J, 320, 230, [JP], [("J", "_F")], JT, JL, ["Height = 16 cm (outside)", "ความสูง = 16 cm (อยู่นอกรูป)"]),
    slide(J, 320, 230, [{"t": "poly", "p": ["J", "K", "L"], "fill": "#F06292"}], [("K", "L"), ("J", "_F")], JT, JL, ["½ × 7 × 16 = 56 cm²", "พื้นที่ = ½ × ฐาน × สูง"]),
    None,
]

# ---------------- 9-2: Rectangle 6 cm by 4 cm (p.78) ----------------
check(6 * 4, 24); check(Fraction(1, 2) * 24, 12); check(12 + 12, 24)
R = {"A": [20, 20], "B": [176, 20], "C": [176, 124], "D": [20, 124]}
RL = [pl("A", [-13.3, -1.9]), pl("B", [13.3, -1.9]), pl("C", [13.3, 15.9]), pl("D", [-13.3, 15.9])]
GRID = {"t": "grid", "x": 20, "y": 20, "cols": 6, "rows": 4, "size": 26}


def rfig(acd="#FFE0B2", abc="none"):
    return [GRID, {"t": "poly", "p": ["A", "C", "D"], "fill": acd}, {"t": "poly", "p": ["A", "B", "C"], "fill": abc}, GRID]


RT = [{"t": "poly", "p": ["A", "B", "C", "D"], "fill": "none"}, line("A", "C"),
      {"t": "len", "p": ["D", "C"], "s": "6 cm"}, {"t": "len", "p": ["A", "D"], "s": "4 cm"}]
rect = {
    "html": "<p>ABCD is a rectangle on 1 cm squares. Find the area of triangle ACD.</p>" + PRESS,
    "steps": [
        "Count the squares. Each square is 1 cm long. The rectangle is <b>6</b> squares long and <b>4</b> squares tall.<br>Area of rectangle = 6 × 4 = <b>24 cm²</b>",
        "The line AC cuts the rectangle into 2 triangles of the same size: ACD and ABC.<br>So triangle ACD is <b>half</b> of the rectangle.",
        "Area of triangle ACD = ½ × 24 = 24 ÷ 2 = <b>12 cm²</b>",
        "Check: triangle ABC is the same size, also 12 cm². 12 + 12 = 24 ✓",
        "<b>Answer</b><br>Area of rectangle ABCD = 6 × 4 = 24 cm²<br>Area of triangle ACD = ½ × 24 = <b>12 cm²</b>",
    ],
}
rect["stepFigs"] = [
    slide(R, 220, 170, rfig(), [("A", "B"), ("B", "C"), ("C", "D"), ("D", "A")], RT, RL, ["6 × 4 = 24 cm²", "6 × 4 = 24 ช่อง"]),
    slide(R, 220, 170, rfig(), [("A", "C")], RT, RL, ["2 equal triangles", "รูปสามเหลี่ยม 2 รูปเท่ากัน"]),
    slide(R, 220, 170, rfig("#FFB74D"), [("A", "C"), ("C", "D"), ("D", "A")], RT, RL, ["ACD = 24 ÷ 2 = 12 cm²", "ครึ่งหนึ่งของ 24"]),
    slide(R, 220, 170, rfig("#FFE0B2", "#BBDEFB"), [("A", "B"), ("B", "C"), ("C", "A")], RT, RL, ["12 + 12 = 24 ✓", "ตรวจคำตอบ"]),
    None,
]

# ---------------- 9-1: perimeter examples (p.72 and 73) ----------------
check(15 * 3, 45); check(12 + 26 + 19, 57); check(69 - (25 + 21), 23)
EQ = {"A": [160, 30], "B": [260, 200], "C": [60, 200]}
EQL = [pl("A", [0.0, -9.0]), pl("B", [13.9, 14.9]), pl("C", [-13.9, 14.9])]
EQP = {"t": "poly", "p": ["A", "B", "C"], "fill": "#BBDEFB"}
EQT = [{"t": "len", "p": ["A", "B"], "s": "15 cm"}, {"t": "len", "p": ["B", "C"], "s": "15 cm"}, {"t": "len", "p": ["C", "A"], "s": "15 cm"},
       {"t": "tick", "p": ["A", "B"], "n": 1}, {"t": "tick", "p": ["B", "C"], "n": 1}, {"t": "tick", "p": ["C", "A"], "n": 1}]
ALL3 = [("A", "B"), ("B", "C"), ("C", "A")]
equi = {
    "html": "<p>Triangle ABC is equilateral. Find its perimeter.</p>" + PRESS,
    "steps": [
        "Look at the tick marks. Every side has the same mark, so all 3 sides are equal.<br>Each side = <b>15 cm</b>",
        "Perimeter = add all 3 sides<br>= 15 + 15 + 15 = <b>45 cm</b><br>Quick way: 3 × 15 = 45",
        "<b>Answer</b><br>Perimeter of triangle ABC = 15 + 15 + 15 = <b>45 cm</b>",
    ],
}
equi["stepFigs"] = [
    slide(EQ, 320, 232, [EQP], [], EQT, EQL, ["Same tick mark = same length", "ขีดเหมือนกัน = ยาวเท่ากัน"]),
    slide(EQ, 320, 232, [EQP], ALL3, EQT, EQL, ["15 + 15 + 15 = 45 cm", "บวกทั้ง 3 ด้าน"]),
    None,
]
# the tick marks glow on step 1
equi["stepFigs"][0]["items"] = [EQP] + [glow([p[0] - 1, p[1]], [p[0] + 1, p[1]], GLOW, 26) for p in
                                        [[(EQ[a][0] + EQ[b][0]) / 2, (EQ[a][1] + EQ[b][1]) / 2] for a, b in ALL3]] + EQT + EQL + [box(160, 232, ["Same tick mark = same length", "ขีดเหมือนกัน = ยาวเท่ากัน"])]

S = {"S": [90, 40], "T": [290, 190], "U": [40, 190]}
SL = [pl("S", [-7.2, -7.3]), pl("T", [15.2, 12.1]), pl("U", [-14.3, 14.2])]
SP = {"t": "poly", "p": ["S", "T", "U"], "fill": "#F8BBD0"}
STT = [{"t": "len", "p": ["S", "T"], "s": "26 cm"}, {"t": "len", "p": ["T", "U"], "s": "19 cm"}, {"t": "len", "p": ["U", "S"], "s": "12 cm"}]


def done(a, b):
    return glow(a, b, DONE, 8)


stu = {
    "html": "<p>Find the perimeter of triangle STU.</p>" + PRESS,
    "steps": [
        "Start with side US.<br>US = <b>12 cm</b>",
        "Next, side ST.<br>ST = <b>26 cm</b><br>12 + 26 = 38",
        "Last, side TU.<br>TU = <b>19 cm</b><br>38 + 19 = 57",
        "<b>Answer</b><br>Perimeter of triangle STU = 12 + 26 + 19 = <b>57 cm</b>",
    ],
}
stu["stepFigs"] = [
    slide(S, 330, 222, [SP], [("U", "S")], STT, SL, ["US = 12 cm", "ด้าน US = 12 cm"]),
    slide(S, 330, 222, [SP, done("U", "S")], [("S", "T")], STT, SL, ["12 + 26 = 38 cm", "บวกด้าน ST"]),
    slide(S, 330, 222, [SP, done("U", "S"), done("S", "T")], [("T", "U")], STT, SL, ["38 + 19 = 57 cm", "บวกด้าน TU"]),
    None,
]

G = {"E": [150, 30], "F": [270, 190], "G": [40, 190]}
GL = [pl("E", [-0.5, -9.0]), pl("F", [14.6, 13.7]), pl("G", [-14.5, 13.8])]
GP = {"t": "poly", "p": ["E", "F", "G"], "fill": "#C8E6C9"}
# the side we are finding is GE, so the "?" sits on GE (it was on FG before, which did not match the question)
GT = [{"t": "len", "p": ["E", "F"], "s": "25 cm"}, {"t": "len", "p": ["F", "G"], "s": "21 cm"}, {"t": "len", "p": ["G", "E"], "s": "?"}]
ge_fig = fig(G, [GP] + GT + GL, 320, 230)
ge = {
    "html": "<p>The perimeter of triangle EFG is 69 cm. Find side GE.</p>" + PRESS,
    "steps": [
        "The perimeter is all 3 sides added together: <b>69 cm</b>.<br>We know 2 sides: EF = 25 cm and FG = 21 cm.",
        "Add the 2 sides we know: 25 + 21 = <b>46 cm</b>",
        "Take this away from the perimeter.<br>GE = 69 - 46 = <b>23 cm</b>",
        "Check: 25 + 21 + 23 = 69 ✓",
        "<b>Answer</b><br>GE = 69 - (25 + 21) = 69 - 46 = <b>23 cm</b>",
    ],
}
GT23 = [{"t": "len", "p": ["E", "F"], "s": "25 cm"}, {"t": "len", "p": ["F", "G"], "s": "21 cm"}, {"t": "len", "p": ["G", "E"], "s": "23 cm"}]
ge["stepFigs"] = [
    slide(G, 320, 222, [GP], [("E", "F"), ("F", "G")], GT, GL, ["We know 25 cm and 21 cm", "รู้ 2 ด้าน: 25 cm และ 21 cm"]),
    slide(G, 320, 222, [GP], [("E", "F"), ("F", "G")], GT, GL, ["25 + 21 = 46 cm", "บวก 2 ด้านที่รู้"]),
    slide(G, 320, 222, [GP], [("G", "E")], GT23, GL, ["GE = 69 - 46 = 23 cm", "ลบออกจากความยาวรอบรูป"]),
    slide(G, 320, 222, [GP], [("E", "F"), ("F", "G"), ("G", "E")], GT23, GL, ["25 + 21 + 23 = 69 ✓", "ตรวจคำตอบ"]),
    None,
]

CARDS = {
    ("9-1", "Equilateral triangle ABC"): equi,
    ("9-1", "Triangle STU"): stu,
    ("9-1", "Find side GE. Perimeter = 69 cm"): dict(ge, fig=ge_fig),
    ("9-2", "Rectangle 6 cm by 4 cm"): rect,
    ("9-2", "Triangle ABC"): tri,
    ("9-2", "Height outside the triangle"): jkl,
    ("9-2", "ABCD is a rectangle"): dict(abcd, fig=abcd_fig, dropArt=True),
}

d = json.load(open(PATH, encoding="utf-8"))
hit = 0
for s in d["sections"]:
    for c in s["learn"]:
        new = CARDS.get((s["id"], c["title"]))
        if not new:
            continue
        hit += 1
        new = copy.deepcopy(new)
        if new.pop("dropArt", False):
            c.pop("lessonArt", None)       # it was the same drawing again, so the gallery showed a copy
        c.update({k: v for k, v in new.items()})
        last = c["fig"]
        c["stepFigs"] = [f if f is not None else copy.deepcopy(last) for f in c["stepFigs"]]
        assert len(c["steps"]) == len(c["stepFigs"])
check(hit, len(CARDS))
raw = json.dumps(d, ensure_ascii=False)
assert "—" not in raw
json.dump(d, open(PATH, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(f"OK: {hit} Learn examples now have step-by-step slides.")
