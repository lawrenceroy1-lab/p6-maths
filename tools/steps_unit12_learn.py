"""Unit 12 Learn examples: step-by-step slides with the part of the picture lit up (15 Dec 2026). Safe to run again.
Run from tools/: python3 steps_unit12_learn.py ; then python3 renumber_thai.py 12 ; python3 build_thai.py 12"""
import json, os
from learnsteps import GLOW, ROOT, apply, check, fig, glow, ln, poly, seg, step, txt

D = json.load(open(os.path.join(ROOT, "content", "unit12.json"), encoding="utf-8"))
WATER, WTOP, WSIDE, SOLID, STOP, SSIDE = "#90CAF9", "#BBDEFB", "#64B5F6", "#FFE0B2", "#FFF3E0", "#FFCC80"
cards = []


def add(p, d, k=1):
    return [round(p[0] + d[0] * k, 1), round(p[1] + d[1] * k, 1)]


def cub(x, y, w, h, d, fills=(SOLID, STOP, SSIDE), color=None):
    """A cuboid seen from the front, a little from above and the right.
    (x, y) = front bottom left corner. Returns (items, corners)."""
    A, B, C, E = [x, y], [x + w, y], [x + w, y - h], [x, y - h]
    A2, B2, C2, E2 = add(A, d), add(B, d), add(C, d), add(E, d)
    def pg(pts, f):
        q = {"t": "poly", "p": pts, "fill": f}
        if color:
            q["color"] = color
        return q
    items = [pg([E, C, C2, E2], fills[1]), pg([B, B2, C2, C], fills[2]), pg([A, B, C, E], fills[0])]
    return items, dict(A=A, B=B, C=C, E=E, A2=A2, B2=B2, C2=C2, E2=E2)


def hidden(K):
    return [seg(K["A"], K["A2"], dash=True, width=1.5), seg(K["A2"], K["B2"], dash=True, width=1.5), seg(K["A2"], K["E2"], dash=True, width=1.5)]


def face(pts, f=GLOW):
    """A lit-up face drawn on top, with no outline of its own."""
    return {"t": "poly", "p": pts, "fill": f, "color": f}


def label(x, y, s, size=15):
    return txt(x, y, s, size)


# ---- 12-1 Find the height (p.187) ----
check(840 / 70, 12); check(70 * 12, 840)
d = [60, -34]
its, K = cub(80, 200, 150, 120, d)
BASE = [K["A"], K["B"], K["B2"], K["A2"]]
base = fig({}, its + hidden(K) + [ln(K["A"], K["E"], "?", -16), label(155, 222, "Base area 70 cm²"), label(185, 24, "Volume 840 cm³")], w=340, h=240)
base_lit = [face(BASE), seg(K["A"], K["B"]), seg(K["B"], K["B2"]), seg(K["B"], K["C"])] + hidden(K)
tall = [glow(K["A"], K["E"])]
cards.append(dict(sec="12-1", title="Find the height",
    html="<p>A cuboid has a base area of 70 cm² and a volume of 840 cm³. How high is it?</p>",
    fig=base,
    steps=[
        ("Volume = <b>base area × height</b>.", step(base, box=["Volume = base area × height", "ปริมาตร = พื้นที่ฐาน × ความสูง"])),
        ("The <b>base</b> is the bottom face. Its area is <b>70 cm²</b>.", step(base, add=base_lit, box=["Base area = 70 cm²", "พื้นที่ฐาน = 70 cm²"])),
        ("We want the <b>height</b>, the side marked ?.<br>70 × ? = 840", step(base, hl=tall, box=["70 × ? = 840", "70 × ? = 840"])),
        ("To undo × 70, divide by 70.<br>Height = 840 ÷ 70 = <b>12 cm</b>", step(base, hl=tall, box=["840 ÷ 70 = 12 cm", "ความสูง = 12 cm"])),
        ("Check: 70 × 12 = 840 ✓", step(base, hl=tall, add=base_lit, box=["70 × 12 = 840 ✓", "ตรวจคำตอบ 70 × 12 = 840 ✓"])),
        ("<b>Answer</b><br>Height = 840 ÷ 70 = <b>12 cm</b>", None),
    ]))

# ---- 12-1 Split it into 2 parts (p.189): an L-shaped solid, 16 cm long, 1.5 cm deep ----
# 15 px for 1 cm across and up. Part 1: 12 × 1.5 × 4.5. Part 2: 4 × 1.5 × 9.5.
check(12 * 1.5 * 4.5, 81); check(4 * 1.5 * 9.5, 57); check(81 + 57, 138); check(16 - 12, 4)
d = [24, -13.5]
A, B, C, E, F, G = [40, 200], [280, 200], [280, 57.5], [220, 57.5], [220, 132.5], [40, 132.5]
M = [220, 200]
A2, B2, C2, E2, F2, G2 = (add(p, d) for p in (A, B, C, E, F, G))
SLAB_TOP, TALL_TOP, RIGHT = [G, F, F2, G2], [E, C, C2, E2], [B, B2, C2, C]
L_items = [poly(SLAB_TOP, STOP), poly(RIGHT, SSIDE), poly(TALL_TOP, STOP), poly([A, B, C, E, F, G], SOLID),
           seg(add(A, d), [B2[0], B2[1]], dash=True, width=1.5), seg(A, A2, dash=True, width=1.5), seg(A2, G2, dash=True, width=1.5)]
L_labels = [ln(A, B, "16 cm", 18), ln(G, F, "12 cm", -24), ln(A, G, "4.5 cm", -22), ln(B2, C2, "9.5 cm", 22), ln(B, B2, "1.5 cm", 18)]
lbase = fig({}, L_items + L_labels, w=370, h=240)
LAB = range(len(L_items), len(L_items) + len(L_labels))
CUT = dict(seg(F, M, color="#c62828", width=3), dash=True)
P1 = [face([A, M, F, G]), face([G, F, [220, 119.0], G2]), seg(A, M), seg(F, G), seg(G, A), seg(G, G2), seg(G2, F2)]
P2 = [face([M, B, C, E]), face(TALL_TOP), face(RIGHT), seg(M, B), seg(B, C), seg(C, E), seg(E, F), seg(B, B2), seg(B2, C2), seg(C2, E2), seg(E2, E), seg(C, C2)]
W4 = [glow(M, B), ln(M, B, "4 cm", -16)]
cards.append(dict(sec="12-1", title="Split it into 2 parts",
    html="<p>Find the volume of this solid. It is 1.5 cm deep.</p>",
    fig=lbase,
    steps=[
        ("This solid is not one cuboid. Cut it into <b>2 cuboids</b> along the red line.",
         step(lbase, add=[CUT, label(120, 172, "Part 1"), label(250, 130, "Part 2")], box=["Cut it into 2 cuboids", "ตัดแบ่งเป็นทรงสี่เหลี่ยมมุมฉาก 2 ชิ้น"])),
        ("<b>Part 1</b> is 12 cm long, 1.5 cm deep and 4.5 cm high.<br>Part 1 = 12 × 1.5 × 4.5 = <b>81 cm³</b>",
         step(lbase, add=P1 + L_labels, drop=LAB, box=["Part 1 = 12 × 1.5 × 4.5 = 81 cm³", "ชิ้นที่ 1 = 81 cm³"])),
        ("<b>Part 2</b> is the tall part. How long is it?<br>16 - 12 = <b>4 cm</b>",
         step(lbase, add=W4 + [CUT], box=["16 - 12 = 4 cm", "ชิ้นที่ 2 ยาว 4 cm"])),
        ("Part 2 is 4 cm long, 1.5 cm deep and 9.5 cm high.<br>Part 2 = 4 × 1.5 × 9.5 = <b>57 cm³</b>",
         step(lbase, add=P2 + L_labels + [ln(M, B, "4 cm", -16)], drop=LAB, box=["Part 2 = 4 × 1.5 × 9.5 = 57 cm³", "ชิ้นที่ 2 = 57 cm³"])),
        ("Add the 2 parts.<br>81 + 57 = <b>138 cm³</b>",
         step(lbase, add=P1 + P2 + L_labels, drop=LAB, box=["81 + 57 = 138 cm³", "นำปริมาตรสองชิ้นมาบวกกัน"])),
        ("<b>Answer</b><br>Part 1 = 12 × 1.5 × 4.5 = 81 cm³<br>Part 2 = 4 × 1.5 × 9.5 = 57 cm³<br>Volume = 81 + 57 = <b>138 cm³</b>", None),
    ]))


# ---- tanks: water drawn first, then the glass outline with no fill ----
def tank(x, y, w, h, d, level, extra=()):
    """level = water height in px. extra = (from_px, to_px, colour) layers of water drawn on top."""
    wi, WK = cub(x, y, w, level, d, fills=(WATER, WTOP, WSIDE), color=WSIDE)
    layers = []
    for lo, hi, col in extra:
        li, _ = cub(x, y - lo, w, hi - lo, d, fills=(col, "#FFE0B2", "#FFA726"), color="#EF6C00")
        layers += li
    gi, GK = cub(x, y, w, h, d, fills=("none", "none", "none"))
    rim = [seg(GK["E"], GK["E2"]), seg(GK["E2"], GK["C2"])]
    return wi + layers + hidden(GK) + gi + rim, WK, GK


# ---- 12-2 Emma pours water away (p.198) ----
check(38 * 24, 912); check(5472 / 912, 6); check(15 - 6, 9)
d, x0, y0, W, H, ppc = [60, -34], 50, 225, 190, 140, 7
items, WK, GK = tank(x0, y0, W, H, d, 15 * ppc)
T_labels = [ln(GK["A"], GK["B"], "38 cm", 18), ln(GK["B"], GK["B2"], "24 cm", 18), ln(WK["A"], WK["E"], "15 cm", -22)]
ebase = fig({}, items + T_labels, w=340, h=255)
BASEG = [face([GK["A"], GK["B"], GK["B2"], GK["A2"]], "#FFB74D"), seg(GK["A"], GK["B"]), seg(GK["B"], GK["B2"]), seg(GK["B"], GK["C"])]
it6, _, _ = tank(x0, y0, W, H, d, 15 * ppc, extra=[(9 * ppc, 15 * ppc, GLOW)])
it9, _, _ = tank(x0, y0, W, H, d, 15 * ppc, extra=[(0, 9 * ppc, GLOW)])
top_layer = fig({}, it6 + [ln(GK["A"], GK["B"], "38 cm", 18), ln(GK["B"], GK["B2"], "24 cm", 18), ln([x0, y0 - 9 * ppc], [x0, y0 - 15 * ppc], "6 cm", -20)], w=340, h=255)
left9 = fig({}, it9 + [ln(GK["A"], GK["B"], "38 cm", 18), ln(GK["B"], GK["B2"], "24 cm", 18), ln([x0, y0], [x0, y0 - 9 * ppc], "9 cm", -20)], w=340, h=255)
cards.append(dict(sec="12-2", title="Emma pours water away",
    html="<p>A tank is 38 cm long and 24 cm wide. The water is 15 cm high. Emma pours away 5,472 cm³ of water. How high is the water now?</p>",
    fig=ebase,
    steps=[
        ("First find the <b>base area</b> of the tank.<br>38 × 24 = <b>912 cm²</b>", step(ebase, add=BASEG, box=["Base area = 38 × 24 = 912 cm²", "พื้นที่ฐาน = 912 cm²"])),
        ("The water Emma pours away comes off the <b>top</b>. It is a thin cuboid with the same base, 912 cm².",
         step(top_layer, box=["The top layer is poured away", "น้ำชั้นบนถูกเทออก"])),
        ("Height of that layer = volume ÷ base area<br>5,472 ÷ 912 = <b>6 cm</b>. The water goes down 6 cm.",
         step(top_layer, box=["5,472 ÷ 912 = 6 cm", "ระดับน้ำลดลง 6 cm"])),
        ("Water left = 15 - 6 = <b>9 cm</b> high", step(left9, box=["15 - 6 = 9 cm", "น้ำเหลือสูง 9 cm"])),
        ("<b>Answer</b><br>Base area = 38 × 24 = 912 cm²<br>The water goes down 5,472 ÷ 912 = 6 cm<br>Water left = 15 - 6 = <b>9 cm</b> high", None),
    ]))

# ---- 12-2 Draining a tank (p.199) ----
check(16 * 24, 384); check(384 * 1000, 384000); check(100 * 75, 7500); check(384000 / 7500, 51.2)
d, x0, y0, W, H, ppc = [66, -38], 40, 235, 200, 170, 2
lvl = 75 * ppc
items, WK, GK = tank(x0, y0, W, H, d, lvl)
PIPE = [{"t": "poly", "p": [[x0 + W, y0 - 14], [x0 + W + 26, y0 - 14], [x0 + W + 26, y0 - 4], [x0 + W, y0 - 4]], "fill": "#B0BEC5"}]
D_labels = [ln(GK["A"], GK["B"], "100 cm", 18), ln(GK["B"], GK["B2"], "75 cm", 20)]
dbase = fig({}, items + PIPE + D_labels + [label(x0 + W + 40, y0 + 4, "16 ℓ a minute", 13)], w=370, h=265)
drop = round(51.2 * ppc, 1)
itd, _, _ = tank(x0, y0, W, H, d, lvl, extra=[(lvl - drop, lvl, GLOW)])
dlayer = fig({}, itd + PIPE + D_labels + [ln([x0, y0 - lvl + drop], [x0, y0 - lvl], "?", -18)], w=370, h=265)
BASED = [face([GK["A"], GK["B"], GK["B2"], GK["A2"]], "#FFB74D"), seg(GK["A"], GK["B"]), seg(GK["B"], GK["B2"]), seg(GK["B"], GK["C"])]
cards.append(dict(sec="12-2", title="Draining a tank",
    html="<p>Water drains out of a tank at 16 ℓ a minute for 24 minutes. The tank is 100 cm long and 75 cm wide. How far does the water level go down?</p>",
    fig=dbase,
    steps=[
        ("Water out = 16 ℓ each minute × 24 minutes<br>16 × 24 = <b>384 ℓ</b>", step(dlayer, box=["16 × 24 = 384 ℓ", "น้ำไหลออก 384 ℓ"])),
        ("Change litres to cm³. 1 ℓ = 1,000 cm³<br>384 × 1,000 = <b>384,000 cm³</b>", step(dlayer, box=["384 ℓ = 384,000 cm³", "1 ℓ = 1,000 cm³"])),
        ("Base area of the tank = 100 × 75 = <b>7,500 cm²</b>", step(dbase, add=BASED, box=["100 × 75 = 7,500 cm²", "พื้นที่ฐาน = 7,500 cm²"])),
        ("The water that drains is a cuboid with this base.<br>Drop = volume ÷ base area<br>384,000 ÷ 7,500 = <b>51.2 cm</b>",
         step(dlayer, box=["384,000 ÷ 7,500 = 51.2 cm", "ระดับน้ำลดลง 51.2 cm"])),
        ("<b>Answer</b><br>16 × 24 = 384 ℓ = 384,000 cm³<br>Base area = 100 × 75 = 7,500 cm²<br>The water level goes down 384,000 ÷ 7,500 = <b>51.2 cm</b>", None),
    ]))

# ---- 12-ch Pouring between tanks (p.211) ----
check(480 * 1, 480); check(480 / 640, 0.75)
dA, dB = [44, -26], [52, -30]
xa, xb, yb, ppc = 30, 200, 215, 26
iA, AK, AG = tank(xa, yb, 100, 120, dA, 3 * ppc)
iB, BK, BG = tank(xb, yb, 120, 120, dB, 2 * ppc)
ARROW = [{"t": "seg", "p": [[140, 95], [205, 95]], "color": "#c62828", "width": 3}, {"t": "poly", "p": [[205, 88], [218, 95], [205, 102]], "fill": "#c62828", "color": "#c62828"}]
P_labels = [label(80, 240, "Base 480 cm²", 14), label(260, 240, "Base 640 cm²", 14), label(80, 20, "Tank A", 15), label(260, 20, "Tank B", 15)]
pbase = fig({}, iA + iB + P_labels, w=370, h=255)
iA1, _, _ = tank(xa, yb, 100, 120, dA, 3 * ppc, extra=[(2 * ppc, 3 * ppc, GLOW)])
iB1, _, _ = tank(xb, yb, 120, 120, dB, 2 * ppc + round(0.75 * ppc), extra=[(2 * ppc, 2 * ppc + round(0.75 * ppc), GLOW)])
one = ln([xa, yb - 2 * ppc], [xa, yb - 3 * ppc], "1 cm", -18)
rise = ln([xb, yb - 2 * ppc], [xb, yb - 2 * ppc - round(0.75 * ppc)], "?", -16)
s1 = fig({}, iA1 + iB + P_labels + [one], w=370, h=255)
s2 = fig({}, iA1 + iB1 + P_labels + [one] + ARROW, w=370, h=255)
s3 = fig({}, iA1 + iB1 + P_labels + [one, rise] + ARROW, w=370, h=255)
cards.append(dict(sec="12-ch", title="Pouring between tanks",
    html="<p>Water is poured from Tank A into Tank B. The water in Tank A goes down 1 cm. Tank A has a base of 480 cm². Tank B has a base of 640 cm². How much does the water in Tank B go up?</p>",
    fig=pbase,
    steps=[
        ("Find how much water left Tank A.<br>It is a layer 1 cm high on a base of 480 cm².<br>480 × 1 = <b>480 cm³</b>", step(s1, box=["480 × 1 = 480 cm³", "น้ำออกจากถัง A 480 cm³"])),
        ("Water keeps its volume when it is poured. So <b>480 cm³</b> goes into Tank B.", step(s2, box=["480 cm³ goes into Tank B", "ปริมาตรน้ำเท่าเดิม"])),
        ("In Tank B, the new water is a layer on a base of 640 cm².<br>Rise = volume ÷ base area<br>480 ÷ 640 = 3/4 cm",
         step(s3, box=["480 ÷ 640 = 3/4 cm", "น้ำในถัง B สูงขึ้น"])),
        ("<b>Answer</b><br>480 × 1 = 480 cm³<br>The water in Tank B goes up 480 ÷ 640 = <b>3/4 cm</b>", None),
    ]))

apply("12", cards)

# The Idea card shows the same L-shaped solid: give it the fixed drawing too.
D = json.load(open(os.path.join(ROOT, "content", "unit12.json"), encoding="utf-8"))
for s in D["sections"]:
    for c in s["learn"]:
        if c["title"] == "Solids made of cuboids":
            c["fig"] = lbase
json.dump(D, open(os.path.join(ROOT, "content", "unit12.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("Idea card fixed")
