"""Unit 7 Learn examples (triangles, angles, circles): step-by-step slides with the part of the picture lit up (15 Dec 2026).
Pictures whose corners were off the page or whose angles did not match the numbers are redrawn here to scale. Safe to run again.
Run from tools/: python3 steps_unit07_learn.py ; then from the repo root: python3 tools/renumber_thai.py 07 ; python3 tools/build_thai.py 07"""
import copy, json, math, os
from learnsteps import GLOW, DONE, ROOT, angglow, apply, check, fig, glow, ln, pl, poly, seg, step, txt

D = json.load(open(os.path.join(ROOT, "content", "unit07.json"), encoding="utf-8"))
OLD = {(s["id"], c["title"]): c for s in D["sections"] for c in s["learn"]}
cards = []


def r1(p):
    return [round(p[0], 1), round(p[1], 1)]


def apex(L, R, aL, aR):
    """Top corner of a triangle on base L-R (same y) with angle aL at L and aR at R (degrees)."""
    b = R[0] - L[0]
    s = b * math.sin(math.radians(aL)) / math.sin(math.radians(180 - aL - aR))  # side from R
    return r1([R[0] - s * math.cos(math.radians(aR)), R[1] - s * math.sin(math.radians(aR))])


def ang_at(P, v, a, b):
    import math as m
    pv, pa, pb = P[v], P[a], P[b]
    t1 = m.atan2(pa[1] - pv[1], pa[0] - pv[0]); t2 = m.atan2(pb[1] - pv[1], pb[0] - pv[0])
    d = abs(m.degrees(t1 - t2)) % 360
    return min(d, 360 - d)


def ang(v, a, b, s=None, r=26, **kw):
    d = {"t": "ang", "v": v, "a": a, "b": b, "r": r}
    if s:
        d["s"] = s
    d.update(kw)
    return d


def G(P, a, b, keep=False):
    g = glow(P[a], P[b])
    if keep:
        g["keep"] = True
    return g


def A(P, v, a, b, r=30):
    return angglow(P, v, a, b, r)


def lab(p, d):
    return pl(p, d)


# ---------------- 7-1 Name the parts of triangle ABC ----------------
T = "Name the parts of triangle ABC"
base = OLD[("7-1", T)]["fig"]; P = base["pts"]
cards.append(dict(sec="7-1", title=T,
    html="<p>Name the parts of triangle ABC: the base, the vertex angle, the base angles, the sides next to the vertex angle and the height.</p>",
    steps=[
        ("The <b>base</b> is the side at the bottom: <b>BC</b>.", step(base, hl=[G(P, "B", "C")], box=["Base = BC", "ฐาน = BC"])),
        ("The <b>vertex angle</b> is at the top corner A, opposite the base: <b>∠BAC</b>.", step(base, hl=[A(P, "A", "B", "C")], box=["Vertex angle = ∠BAC", "มุมยอด = ∠BAC"])),
        ("The <b>base angles</b> are at the 2 ends of the base: <b>∠ABC</b> and <b>∠BCA</b>.", step(base, hl=[A(P, "B", "A", "C"), A(P, "C", "A", "B")], box=["Base angles = ∠ABC and ∠BCA", "มุมที่ฐาน = ∠ABC และ ∠BCA"])),
        ("The <b>sides next to the vertex angle</b> meet at A: <b>BA</b> and <b>CA</b>.", step(base, hl=[G(P, "A", "B"), G(P, "A", "C")], box=["Sides next to ∠BAC = BA and CA", "ด้านประกอบมุมยอด = BA และ CA"])),
        ("The <b>height</b> goes straight down from A and meets BC at a right angle: <b>AD</b>.", step(base, hl=[G(P, "A", "D", keep=True)], box=["Height = AD", "ส่วนสูง = AD"])),
        ("<b>Answer</b><br>Base: <b>BC</b><br>Vertex angle: <b>∠BAC</b><br>Base angles: <b>∠ABC</b> and <b>∠BCA</b><br>Sides next to the vertex angle: <b>BA</b> and <b>CA</b><br>Height: <b>AD</b>", None),
    ]))

# ---------------- 7-1 Is this triangle equilateral? ----------------
T = "Is this triangle equilateral?"
base = OLD[("7-1", T)]["fig"]; P = base["pts"]
check(60 + 60 + 60, 180)
for a, b, c in (("A", "B", "C"), ("B", "C", "A"), ("C", "A", "B")):
    assert abs(ang_at(P, a, b, c) - 60) < 0.5
cards.append(dict(sec="7-1", title=T,
    html="<p>Triangle ABC has sides of 3.5 cm, 3.5 cm and 3.5 cm. Is it an equilateral triangle?</p>",
    steps=[
        ("Side <b>AB</b> = 3.5 cm.", step(base, hl=[G(P, "A", "B")], box=["AB = 3.5 cm", "ด้าน AB"])),
        ("Side <b>BC</b> = 3.5 cm and side <b>AC</b> = 3.5 cm.", step(base, hl=[G(P, "B", "C"), G(P, "A", "C")], box=["BC = 3.5 cm, AC = 3.5 cm", "ด้าน BC และ AC"])),
        ("All 3 sides are the same length: <b>AB = BC = AC</b>. The little marks show the equal sides.", step(base, hl=[G(P, "A", "B"), G(P, "B", "C"), G(P, "A", "C")], box=["AB = BC = AC", "ด้านยาวเท่ากันทุกด้าน"])),
        ("An equilateral triangle also has 3 equal angles. Each one is <b>60°</b>: 60° + 60° + 60° = 180°.", step(base, hl=[A(P, "A", "B", "C"), A(P, "B", "A", "C"), A(P, "C", "A", "B")], box=["60° + 60° + 60° = 180°", "มุมละ 60°"])),
        ("<b>Answer</b><br>AB = BC = AC = 3.5 cm<br><b>Yes</b>, it is an equilateral triangle. Every angle is 60°.", None),
    ]))

# ---------------- 7-1 Find the equal angles ----------------
T = "Find the equal angles"
base = OLD[("7-1", T)]["fig"]; P = base["pts"]
cards.append(dict(sec="7-1", title=T,
    html="<p>In triangle PQR, PQ = PR = 3.5 cm and QR = 2.5 cm. Which 2 angles are equal?</p>",
    steps=[
        ("Find the 2 equal sides: <b>PQ</b> and <b>PR</b> are both 3.5 cm (the double marks).", step(base, hl=[G(P, "P", "Q"), G(P, "P", "R")], box=["PQ = PR = 3.5 cm", "ด้านที่ยาวเท่ากัน"])),
        ("Each equal side has an angle <b>opposite</b> it. Opposite PQ is <b>∠PRQ</b>, at corner R.", step(base, hl=[G(P, "P", "Q"), A(P, "R", "Q", "P")], box=["Opposite PQ: ∠PRQ", "มุมตรงข้าม PQ"])),
        ("Opposite PR is <b>∠PQR</b>, at corner Q.", step(base, hl=[G(P, "P", "R"), A(P, "Q", "P", "R")], box=["Opposite PR: ∠PQR", "มุมตรงข้าม PR"])),
        ("Equal sides have equal opposite angles, so <b>∠PQR = ∠PRQ</b>.", step(base, hl=[A(P, "Q", "P", "R"), A(P, "R", "Q", "P")], box=["∠PQR = ∠PRQ", "มุมที่ฐานเท่ากัน"])),
        ("<b>Answer</b><br>PQ = PR, so <b>∠PQR = ∠PRQ</b> (the green arcs).<br>PQR is an isosceles triangle.", None),
    ]))

# ---------------- 7-1 Is this triangle scalene? (redrawn to scale 2 : 3 : 4) ----------------
T = "Is this triangle scalene?"
Q, R = [40, 180], [280, 180]
x = (120 ** 2 - 180 ** 2 + 240 ** 2) / 480
P = {"P": r1([Q[0] + x, Q[1] - math.sqrt(120 ** 2 - x ** 2)]), "Q": Q, "R": R}
check(round(math.dist(P["P"], Q) / 60, 1), 2.0); check(round(math.dist(P["P"], R) / 60, 1), 3.0)
base = fig(P, [poly(["P", "Q", "R"], "#C8E6C9"), ln("Q", "P", "2 cm"), ln("P", "R", "3 cm"), ln("R", "Q", "4 cm"),
               lab("P", [0, -11]), lab("Q", [-14, 14]), lab("R", [14, 14])])
cards.append(dict(sec="7-1", title=T, fig=base,
    html="<p>A triangle has sides of 2 cm, 3 cm and 4 cm. Is it a scalene triangle?</p>",
    steps=[
        ("Read each side: QP = <b>2 cm</b>, PR = <b>3 cm</b>, RQ = <b>4 cm</b>.", step(base, hl=[G(P, "Q", "P"), G(P, "P", "R"), G(P, "R", "Q")], box=["2 cm, 3 cm, 4 cm", "ความยาวแต่ละด้าน"])),
        ("Compare them: 2, 3 and 4 are all different. <b>No two sides</b> are the same.", step(base, box=["2 cm ≠ 3 cm ≠ 4 cm", "ไม่มีด้านใดยาวเท่ากัน"])),
        ("A triangle with 3 different sides is a <b>scalene triangle</b>.", step(base, fill={0: GLOW}, box=["All sides different = scalene", "สามเหลี่ยมด้านไม่เท่า"])),
        ("<b>Answer</b><br>2 cm, 3 cm and 4 cm are all different.<br><b>Yes</b>, it is a scalene triangle.", None),
    ]))

# ---------------- 7-1 The other 2 angles (redrawn: X was off the page) ----------------
T = "The other 2 angles"
Y, Z = [90, 205], [210, 205]
P = {"X": r1([90, 205 - 120 * math.tan(math.radians(55))]), "Y": Y, "Z": Z}
assert abs(ang_at(P, "X", "Y", "Z") - 35) < 0.3 and abs(ang_at(P, "Z", "X", "Y") - 55) < 0.3
check(35 + 55, 90); check(90 + 35 + 55, 180)
base = fig(P, [poly(["X", "Y", "Z"], "#FFF59D"), {"t": "ra", "v": "Y", "a": "X", "b": "Z"},
               ang("X", "Y", "Z", "35°", 30), ang("Z", "X", "Y", "55°", 30, lr=22),
               lab("X", [0, -11]), lab("Y", [-14, 14]), lab("Z", [14, 14])])
cards.append(dict(sec="7-1", title=T, fig=base,
    html="<p>Triangle XYZ has a right angle at Y. ∠X = 35° and ∠Z = 55°. What do the other 2 angles add up to?</p>",
    steps=[
        ("∠XYZ is the <b>right angle</b>: <b>90°</b>.", step(base, hl=[A(P, "Y", "X", "Z")], box=["∠XYZ = 90°", "มุมฉาก"])),
        ("The other 2 angles are ∠X = <b>35°</b> and ∠Z = <b>55°</b>.", step(base, hl=[A(P, "X", "Y", "Z", 34), A(P, "Z", "X", "Y", 34)], box=["∠X = 35°, ∠Z = 55°", "อีกสองมุม"])),
        ("Add them: 35° + 55° = <b>90°</b>.", step(base, hl=[A(P, "X", "Y", "Z", 34), A(P, "Z", "X", "Y", 34)], box=["35° + 55° = 90°", "บวกกัน"])),
        ("Check: 90° + 35° + 55° = <b>180°</b>. The 3 angles of a triangle always add up to 180°.", step(base, hl=[A(P, "Y", "X", "Z"), A(P, "X", "Y", "Z", 34), A(P, "Z", "X", "Y", 34)], box=["90° + 35° + 55° = 180°", "ตรวจคำตอบ"])),
        ("<b>Answer</b><br>35° + 55° = <b>90°</b><br>In a right triangle, the other 2 angles always add up to 90°.", None),
    ]))

# ---------------- 7-1 Is this an acute triangle? (redrawn so A is not at the top edge) ----------------
T = "Is this an acute triangle?"
B, C = [60, 200], [260, 200]
P = {"A": apex(B, C, 70, 50), "B": B, "C": C}
assert abs(ang_at(P, "A", "B", "C") - 60) < 0.3
check(60 + 70 + 50, 180)
base = fig(P, [poly(["A", "B", "C"], "#C8E6C9"), ang("A", "B", "C", "60°", 24), ang("B", "A", "C", "70°", 24), ang("C", "A", "B", "50°", 24),
               lab("A", [0, -11]), lab("B", [-14, 14]), lab("C", [14, 14])])
ALL = [A(P, "A", "B", "C"), A(P, "B", "A", "C"), A(P, "C", "A", "B")]
cards.append(dict(sec="7-1", title=T, fig=base,
    html="<p>A triangle has angles of 60°, 70° and 50°. Is it an acute triangle?</p>",
    steps=[
        ("Look at each angle: ∠A = <b>60°</b>, ∠B = <b>70°</b>, ∠C = <b>50°</b>.", step(base, hl=ALL, box=["60°, 70°, 50°", "มุมทั้งสาม"])),
        ("Compare each one with a right angle (90°): 60° < 90°, 70° < 90°, 50° < 90°.", step(base, hl=ALL, box=["All less than 90°", "ทุกมุมเล็กกว่า 90°"])),
        ("All 3 angles are less than 90°, so it is an <b>acute triangle</b>.", step(base, fill={0: GLOW}, box=["Acute triangle", "สามเหลี่ยมมุมแหลม"])),
        ("<b>Answer</b><br>60° + 70° + 50° = 180° ✓<br>Every angle is less than 90°, so <b>yes</b>, it is an acute triangle.", None),
    ]))

# ---------------- 7-1 Is this an obtuse triangle? ----------------
T = "Is this an obtuse triangle?"
base = OLD[("7-1", T)]["fig"]; P = base["pts"]
assert abs(ang_at(P, "D", "E", "F") - 120) < 0.5
check(120 + 30 + 30, 180)
cards.append(dict(sec="7-1", title=T,
    html="<p>A triangle has angles of 120°, 30° and 30°. Is it an obtuse triangle?</p>",
    steps=[
        ("Find the biggest angle: ∠D = <b>120°</b>.", step(base, hl=[A(P, "D", "E", "F")], box=["∠D = 120°", "มุมที่ใหญ่ที่สุด"])),
        ("120° is more than 90°, so ∠D is an <b>obtuse angle</b>. A triangle with an obtuse angle is an <b>obtuse triangle</b>.", step(base, hl=[A(P, "D", "E", "F")], box=["120° > 90°", "มุมป้าน"])),
        ("The other 2 angles are both <b>30°</b>. 2 equal angles means 2 equal sides (DE = DF), so it is <b>isosceles</b> too.", step(base, hl=[A(P, "E", "D", "F"), A(P, "F", "D", "E"), G(P, "D", "E"), G(P, "D", "F")], box=["∠E = ∠F = 30°", "สามเหลี่ยมหน้าจั่ว"])),
        ("<b>Answer</b><br>120° + 30° + 30° = 180° ✓<br><b>Yes</b>, it is an obtuse triangle. It is also isosceles.", None),
    ]))

# ---------------- 7-1 A right isosceles triangle ----------------
T = "A right isosceles triangle"
base = OLD[("7-1", T)]["fig"]; P = base["pts"]
assert abs(ang_at(P, "J", "K", "L") - 90) < 0.5
check(90 + 45 + 45, 180)
cards.append(dict(sec="7-1", title=T,
    html="<p>A triangle has angles of 90°, 45° and 45°. What type of triangle is it?</p>",
    steps=[
        ("∠J = <b>90°</b>. A right angle makes it a <b>right triangle</b>.", step(base, hl=[A(P, "J", "K", "L")], box=["∠J = 90°", "สามเหลี่ยมมุมฉาก"])),
        ("∠K = ∠L = <b>45°</b>. 2 equal angles make it an <b>isosceles triangle</b>, so JK = JL.", step(base, hl=[A(P, "K", "J", "L"), A(P, "L", "J", "K"), G(P, "J", "K"), G(P, "J", "L")], box=["∠K = ∠L = 45°", "สามเหลี่ยมหน้าจั่ว"])),
        ("Check: 90° + 45° + 45° = <b>180°</b> ✓", step(base, hl=[A(P, "J", "K", "L"), A(P, "K", "J", "L"), A(P, "L", "J", "K")], box=["90° + 45° + 45° = 180°", "ตรวจคำตอบ"])),
        ("<b>Answer</b><br>90° + 45° + 45° = 180° ✓<br>It is a <b>right isosceles triangle</b>: a right triangle and an isosceles triangle.", None),
    ]))

# ---------------- 7-2 Try it with numbers (redrawn: X was off the page) ----------------
T = "Try it with numbers"
Y, Z = [100, 195], [200, 195]
P = {"X": r1([100, 195 - 100 * math.tan(math.radians(60))]), "Y": Y, "Z": Z}
assert abs(ang_at(P, "X", "Y", "Z") - 30) < 0.3
check(90 + 30 + 60, 180)
base = fig(P, [poly(["X", "Y", "Z"], "#FFF59D"), {"t": "ra", "v": "Y", "a": "X", "b": "Z"},
               ang("X", "Y", "Z", "30°", 30), ang("Z", "X", "Y", "60°", 28, lr=20),
               lab("X", [0, -11]), lab("Y", [-14, 14]), lab("Z", [14, 14])])
cards.append(dict(sec="7-2", title=T, fig=base,
    html="<p>Check that the angles of a triangle add up to 180°. Try an equilateral triangle, then a right triangle with angles of 90°, 30° and 60°.</p>",
    steps=[
        ("An equilateral triangle has 3 angles of <b>60°</b>.<br>60° + 60° + 60° = <b>180°</b> ✓", step(base, box=["60° + 60° + 60° = 180°", "สามเหลี่ยมด้านเท่า"])),
        ("Now the right triangle XYZ. ∠Y is the right angle: <b>90°</b>.", step(base, hl=[A(P, "Y", "X", "Z")], box=["∠Y = 90°", "มุมฉาก"])),
        ("The other angles are ∠X = <b>30°</b> and ∠Z = <b>60°</b>.", step(base, hl=[A(P, "X", "Y", "Z", 34), A(P, "Z", "X", "Y", 34)], box=["∠X = 30°, ∠Z = 60°", "มุมที่เหลือ"])),
        ("Add all 3: 90° + 30° + 60° = <b>180°</b> ✓", step(base, hl=[A(P, "Y", "X", "Z"), A(P, "X", "Y", "Z", 34), A(P, "Z", "X", "Y", 34)], box=["90° + 30° + 60° = 180°", "รวมกันได้ 180°"])),
        ("<b>Answer</b><br>Equilateral: 60° + 60° + 60° = <b>180°</b> ✓<br>Right triangle: 90° + 30° + 60° = <b>180°</b> ✓", None),
    ]))

# ---------------- angle-sum examples ----------------
def angle_sum(sec, T, base, P, known, find, html, gone, first, second, ans_lines, new_label):
    """known: [(v,a,b,deg)], find: (v,a,b,name). gone = index of the '?' item to swap for the answer."""
    k1, k2 = known
    tot1 = 180 - k1[3]; tot2 = tot1 - k2[3]
    fv, fa, fb, name = find
    solved = step(base, hl=[A(P, fv, fa, fb)], drop=[gone], add=[ang(fv, fa, fb, f"{tot2}°", 26)], box=[f"{name} = {tot2}°", f"{name} = {tot2}°"])
    solved_plain = step(base, drop=[gone], add=[ang(fv, fa, fb, f"{tot2}°", 26)])
    return dict(sec=sec, title=T, html=html, steps=[
        ("The 3 angles of a triangle add up to <b>180°</b>.", step(base, hl=[A(P, *k1[:3]), A(P, *k2[:3]), A(P, fv, fa, fb)], box=["The 3 angles add up to 180°", "มุมภายในรวมกัน 180°"])),
        (f"The known angles are <b>{k1[3]}°</b> and <b>{k2[3]}°</b>.", step(base, hl=[A(P, *k1[:3]), A(P, *k2[:3])], box=[f"{k1[3]}° and {k2[3]}°", "มุมที่รู้แล้ว"])),
        (f"Take the first one away from 180°: 180° - {k1[3]}° = <b>{tot1}°</b>.", step(base, hl=[A(P, *k1[:3])], box=[f"180° - {k1[3]}° = {tot1}°", "ลบมุมแรก"])),
        (f"Then take the second one away: {tot1}° - {k2[3]}° = <b>{tot2}°</b>. That is {name}.", solved),
        ("<b>Answer</b><br>" + "<br>".join(ans_lines), solved_plain),
    ])


# Find ∠XZY (redrawn: X was off the page)
T = "Find ∠XZY"
Z, Y = [130, 205], [250, 205]
P = {"X": apex(Z, Y, 100, 50), "Z": Z, "Y": Y}
assert abs(ang_at(P, "X", "Z", "Y") - 30) < 0.3
check(180 - 30 - 50, 100)
base = fig(P, [poly(["X", "Z", "Y"], "#C8E6C9"), ang("X", "Z", "Y", "30°", 30), ang("Z", "X", "Y", "?", 24), ang("Y", "X", "Z", "50°", 26),
               lab("X", [-4, -11]), lab("Z", [-12, 16]), lab("Y", [14, 14])])
cards.append(angle_sum("7-2", T, base, P, [("X", "Z", "Y", 30), ("Y", "X", "Z", 50)], ("Z", "X", "Y", "∠XZY"),
    "<p>In triangle XYZ, ∠X = 30° and ∠Y = 50°. Find ∠XZY.</p>", 2, None, None,
    ["∠XZY = 180° - 30° - 50°", "= 150° - 50°", "= <b>100°</b>"], None))
cards[-1]["fig"] = base

# Find ∠FEG
T = "Find ∠FEG"
base = OLD[("7-2", T)]["fig"]; P = base["pts"]
assert abs(ang_at(P, "F", "E", "G") - 120) < 0.5 and abs(ang_at(P, "G", "F", "E") - 35) < 0.5
check(180 - 120 - 35, 25)
cards.append(angle_sum("7-2", T, base, P, [("F", "E", "G", 120), ("G", "F", "E", 35)], ("E", "F", "G", "∠FEG"),
    "<p>In triangle EFG, ∠F = 120° and ∠G = 35°. Find ∠FEG.</p>", 2, None, None,
    ["∠FEG = 180° - 120° - 35°", "= 60° - 35°", "= <b>25°</b>"], None))

# ABC is isosceles. Find ∠ACB.
T = "ABC is isosceles. Find ∠ACB."
base = OLD[("7-2", T)]["fig"]; P = base["pts"]
assert abs(ang_at(P, "A", "C", "B") - 68) < 0.5
check(180 - 68, 112); check(112 // 2, 56); check(68 + 56 + 56, 180)
solved = step(base, hl=[A(P, "C", "A", "B"), A(P, "B", "A", "C")], drop=[2], add=[ang("C", "A", "B", "56°", 26), ang("B", "A", "C", "56°", 26)], box=["112° ÷ 2 = 56°", "∠ACB = 56°"])
cards.append(dict(sec="7-2", title=T,
    html="<p>ABC is an isosceles triangle with AB = AC and ∠BAC = 68°. Find ∠ACB.</p>",
    steps=[
        ("AB = AC (the marks). The angles opposite equal sides are equal, so <b>∠ACB = ∠ABC</b>.", step(base, hl=[G(P, "A", "B"), G(P, "A", "C"), A(P, "C", "A", "B"), A(P, "B", "A", "C")], box=["∠ACB = ∠ABC", "มุมที่ฐานเท่ากัน"])),
        ("The 3 angles add up to 180°. Take away ∠BAC: 180° - 68° = <b>112°</b>. That is ∠ACB + ∠ABC together.", step(base, hl=[A(P, "A", "C", "B")], box=["180° - 68° = 112°", "มุมที่ฐานสองมุมรวมกัน"])),
        ("The 2 base angles are equal, so share 112° into 2 equal parts: 112° ÷ 2 = <b>56°</b>.", solved),
        ("Check: 68° + 56° + 56° = <b>180°</b> ✓", step(base, drop=[2], add=[ang("C", "A", "B", "56°", 26), ang("B", "A", "C", "56°", 26)], box=["68° + 56° + 56° = 180°", "ตรวจคำตอบ"])),
        ("<b>Answer</b><br>∠ACB + ∠ABC = 180° - 68° = 112°<br>∠ACB = 112° ÷ 2 = <b>56°</b>", step(base, drop=[2], add=[ang("C", "A", "B", "56°", 26)])),
    ]))

# Find ∠a and ∠b (redrawn: F was off the page)
T = "Find ∠a and ∠b"
E, H = [40, 40], [40, 160]
F = r1([40 + 120 * math.tan(math.radians(66)), 40])
u = ((F[0] - H[0]) / math.dist(F, H), (F[1] - H[1]) / math.dist(F, H))
P = {"E": E, "F": F, "G": r1([H[0] + 120 * u[0], H[1] + 120 * u[1]]), "H": H}
assert abs(ang_at(P, "H", "E", "F") - 66) < 0.3 and abs(ang_at(P, "F", "E", "H") - 24) < 0.3
assert abs(ang_at(P, "E", "H", "G") - 57) < 0.5 and abs(ang_at(P, "E", "G", "F") - 33) < 0.5
check(180 - 90 - 66, 24); check(180 - 66, 114); check(114 // 2, 57); check(90 - 57, 33)
base = fig(P, [poly(["E", "F", "H"], "#F8BBD0"), seg(P["E"], P["G"]), {"t": "ra", "v": "E", "a": "H", "b": "F"},
               {"t": "tick", "p": ["E", "H"]}, {"t": "tick", "p": ["H", "G"]},
               ang("H", "E", "G", "66°", 26), ang("E", "G", "F", "a", 40), ang("F", "E", "H", "b", 44, lr=14),
               lab("E", [-12, -4]), lab("F", [12, -4]), lab("G", [4, 20]), lab("H", [-12, 14])], 340, 200)
cards.append(dict(sec="7-2", title=T, fig=base,
    html="<p>EFH is a right triangle with the right angle at E. G is on HF, EH = GH and ∠EHG = 66°. Find ∠a and ∠b.</p>",
    steps=[
        ("Start with the big triangle <b>EFH</b>. Its angles are 90° at E, 66° at H and ∠b at F.", step(base, hl=[A(P, "E", "H", "F", 26), A(P, "H", "E", "F"), A(P, "F", "E", "H", 48)], box=["90° + 66° + ∠b = 180°", "สามเหลี่ยม EFH"])),
        ("∠b = 180° - 90° - 66° = <b>24°</b>", step(base, hl=[A(P, "F", "E", "H", 48)], box=["∠b = 24°", "∠b = 24°"])),
        ("Now look at triangle <b>EGH</b>. EH = GH (the marks), so it is isosceles and <b>∠GEH = ∠EGH</b>.", step(base, hl=[G(P, "E", "H"), G(P, "H", "G"), A(P, "E", "H", "G", 22), A(P, "G", "E", "H", 22)], box=["∠GEH = ∠EGH", "สามเหลี่ยมหน้าจั่ว EGH"])),
        ("∠GEH + ∠EGH = 180° - 66° = 114°. So ∠GEH = 114° ÷ 2 = <b>57°</b>.", step(base, hl=[A(P, "E", "H", "G", 22)], box=["114° ÷ 2 = 57°", "∠GEH = 57°"])),
        ("The right angle at E is split into ∠GEH and ∠a. So ∠a = 90° - 57° = <b>33°</b>.", step(base, hl=[A(P, "E", "G", "F", 44)], box=["90° - 57° = 33°", "∠a = 33°"])),
        ("<b>Answer</b><br>∠b = 180° - 90° - 66° = <b>24°</b><br>∠GEH = (180° - 66°) ÷ 2 = 114° ÷ 2 = 57°<br>∠a = 90° - 57° = <b>33°</b>", None),
    ]))

# BCD is a straight line. Find ∠x.
T = "BCD is a straight line. Find ∠x."
base = OLD[("7-2", T)]["fig"]; P = base["pts"]
assert abs(ang_at(P, "D", "A", "C") - 48) < 0.5 and abs(ang_at(P, "A", "D", "C") - 72) < 0.5 and abs(ang_at(P, "C", "A", "B") - 120) < 0.5
check(180 - 48 - 72, 60); check(180 - 60, 120); check(120 + 26 + 34, 180)
cards.append(dict(sec="7-2", title=T,
    html="<p>BCD is a straight line. ∠DAC = 72° and ∠ADC = 48°. Find ∠x.</p>",
    steps=[
        ("Look at triangle <b>ACD</b>. It has ∠ADC = <b>48°</b> and ∠DAC = <b>72°</b>.", step(base, hl=[G(P, "A", "D"), G(P, "D", "C"), G(P, "C", "A"), A(P, "D", "A", "C"), A(P, "A", "D", "C")], box=["Triangle ACD: 48° and 72°", "สามเหลี่ยม ACD"])),
        ("The 3 angles of triangle ACD add up to 180°.<br>∠ACD = 180° - 48° - 72° = <b>60°</b>", step(base, hl=[A(P, "C", "A", "D")], add=[ang("C", "A", "D", "60°", 22)], box=["∠ACD = 60°", "∠ACD = 60°"])),
        ("BCD is a straight line, so the 2 angles at C add up to <b>180°</b>: ∠ACD + ∠x = 180°.", step(base, hl=[G(P, "D", "B"), A(P, "C", "A", "D", 24), A(P, "C", "A", "B", 24)], add=[ang("C", "A", "D", "60°", 22)], box=["∠ACD + ∠x = 180°", "มุมบนเส้นตรง"])),
        ("∠x = 180° - 60° = <b>120°</b>", step(base, hl=[A(P, "C", "A", "B", 24)], add=[ang("C", "A", "D", "60°", 22)], box=["∠x = 120°", "∠x = 120°"])),
        ("<b>Answer</b><br>∠ACD = 180° - 48° - 72° = 60°<br>∠x = 180° - 60° = <b>120°</b>", None),
    ]))

# ---------------- 7-3 grid ----------------
T = "Right triangle and isosceles triangle on a grid"
base = OLD[("7-3", T)]["fig"]; P = dict(base["pts"]); M = [240, 160]
check((160 - 40) // 20, 6); check((160 - 40) // 20, 6); check((240 - 200) // 20, 2); check((280 - 240) // 20, 2)
DM = [seg(P["D"], M, dash=True), {"t": "ra", "v": M, "a": P["D"], "b": P["F"]}, txt(M[0], M[1] + 30, "M", 15)]
cards.append(dict(sec="7-3", title=T,
    html="<p>Look at the 2 triangles on the grid. Which one is a right triangle? Which one is isosceles?</p>",
    steps=[
        ("Triangle ABC: <b>AC</b> goes straight down <b>6 squares</b>.", step(base, hl=[G(P, "A", "C")], box=["AC = 6 squares", "AC ยาว 6 ช่อง"])),
        ("<b>CB</b> goes straight across <b>6 squares</b>. So AC = BC.", step(base, hl=[G(P, "A", "C"), G(P, "C", "B")], box=["CB = 6 squares, AC = BC", "CB ยาว 6 ช่อง"])),
        ("Down and across meet square on, so <b>∠ACB</b> is a right angle (90°). ABC is a <b>right triangle</b>.", step(base, hl=[A(P, "C", "A", "B")], box=["∠ACB = 90°", "สามเหลี่ยมมุมฉาก"])),
        ("Triangle DEF: draw a line straight down from D. It meets EF at the middle, M. EM = MF = <b>2 squares</b>.", step(base, hl=[glow(P["E"], M), glow(M, P["F"])], add=DM, box=["EM = MF = 2 squares", "M อยู่กึ่งกลาง EF"])),
        ("D is right above the middle of EF, so <b>DE = DF</b>. DEF is an <b>isosceles triangle</b>.", step(base, hl=[G(P, "D", "E"), G(P, "D", "F")], add=DM, box=["DE = DF", "สามเหลี่ยมหน้าจั่ว"])),
        ("<b>Answer</b><br>ABC: AC = BC = 6 squares and ∠ACB = 90°, so it is a <b>right triangle</b> (and isosceles too).<br>DEF: DE = DF, so it is an <b>isosceles triangle</b>.", None),
    ]))

# ---------------- 7-4 Is CD a diameter? (chord relabelled CD, radius OE) ----------------
T = "Is CD a diameter?"
old = OLD[("7-4", T)]["fig"]
P = {"O": [160, 120], "A": [75.4, 89.2], "B": [244.6, 150.8], "E": [217.9, 51.1], "C": [115.0, 197.9], "D": [205.0, 197.9]}
check(round(math.dist(P["A"], P["B"])), 180); check(round(math.dist(P["O"], P["E"])), 90)
base = fig(P, [{"t": "circle", "c": "O", "r": 90, "fill": "#BBDEFB"}, seg(P["A"], P["B"]), seg(P["O"], P["E"]), seg(P["C"], P["D"]), {"t": "dot", "p": "O"},
               lab("O", [-2, -10]), lab("A", [-14, 0]), lab("B", [14, 10]), lab("E", [12, -4]), lab("C", [-10, 18]), lab("D", [12, 18]),
               txt(62, 28, "circumference", 14, bold=False)], 320, 240)
cards.append(dict(sec="7-4", title=T, fig=base,
    html="<p>Look at the circle with centre O. Is CD a diameter?</p>",
    steps=[
        ("Find the centre <b>O</b>. A diameter must go through O.", step(base, add=[{"t": "circle", "c": "O", "r": 9, "fill": GLOW, "color": GLOW}, {"t": "dot", "p": "O"}], box=["Centre = O", "จุดศูนย์กลาง O"])),
        ("<b>AB</b> goes from edge to edge through O. AB is a <b>diameter</b>.", step(base, hl=[G(P, "A", "B")], box=["AB = diameter", "AB เป็นเส้นผ่านศูนย์กลาง"])),
        ("<b>OE</b> goes from O to the edge. OE is a <b>radius</b>. One radius, two <b>radii</b>.", step(base, hl=[G(P, "O", "E")], box=["OE = radius", "OE เป็นรัศมี"])),
        ("<b>CD</b> joins 2 points on the edge, but it does <b>not</b> go through O. CD is a <b>chord</b>.", step(base, hl=[G(P, "C", "D")], box=["CD = chord", "CD เป็นคอร์ด"])),
        ("The diameter is the <b>longest chord</b> of a circle. CD is shorter than AB.", step(base, hl=[G(P, "A", "B"), G(P, "C", "D")], box=["AB is longer than CD", "AB ยาวกว่า CD"])),
        ("<b>Answer</b><br><b>No.</b> CD does not pass through the centre O, so it is only a <b>chord</b>.<br>AB is a diameter and OE is a radius.", None),
    ]))

# ---------------- 7-4 Radius 4 cm ----------------
T = "Radius 4 cm. Find the diameter."
base = OLD[("7-4", T)]["fig"]; O, Pp, Qq = [160, 120], [250.0, 120.0], [70.0, 120.0]
check(2 * 4, 8)
LEFT = [seg(Qq, O), ln(Qq, O, "4 cm", -14)]
cards.append(dict(sec="7-4", title=T,
    html="<p>A circle has a radius of 4 cm. Find its diameter.</p>",
    steps=[
        ("The <b>radius</b> goes from the centre O to the edge: <b>4 cm</b>.", step(base, hl=[glow(O, Pp)], box=["Radius = 4 cm", "รัศมี = 4 cm"])),
        ("The diameter goes all the way across, through O. It is made of <b>2 radii</b>: one on each side of O.", step(base, hl=[glow(Qq, O, DONE), glow(O, Pp)], add=LEFT, box=["Diameter = 2 radii", "เส้นผ่านศูนย์กลาง = รัศมี 2 เส้น"])),
        ("Diameter = 2 × 4 = <b>8 cm</b>", step(base, hl=[glow(Qq, Pp)], add=LEFT, box=["2 × 4 = 8 cm", "เส้นผ่านศูนย์กลาง = 8 cm"])),
        ("<b>Answer</b><br>Diameter = 2 × radius<br>= 2 × 4 = <b>8 cm</b>", None),
    ]))

# ---------------- 7-4 Diameter 15 m ----------------
T = "Diameter 15 m. Find the radius."
old = OLD[("7-4", T)]["fig"]
base = copy.deepcopy(old)
base["items"] += [pl("L", [-14, 4]), pl("R", [14, 4]), pl("O", [-12, -10])]
L, R, O = [70, 115], [250, 115], [160, 115]
check(15 / 2, 7.5)
cards.append(dict(sec="7-4", title=T, fig=base,
    html="<p>A circle has a diameter of 15 m. Find its radius.</p>",
    steps=[
        ("The <b>diameter</b> LR goes across the circle through the centre O: <b>15 m</b>.", step(base, hl=[glow(L, R)], drop=[4], box=["Diameter = 15 m", "เส้นผ่านศูนย์กลาง = 15 m"])),
        ("O cuts the diameter into 2 equal halves. Each half is a <b>radius</b>.<br>Radius = Diameter ÷ 2", step(base, hl=[glow(L, O, DONE), glow(O, R)], drop=[4], add=[txt(205, 105, "?", 16)], box=["Radius = Diameter ÷ 2", "รัศมี = เส้นผ่านศูนย์กลาง ÷ 2"])),
        ("Radius = 15 ÷ 2 = <b>7.5 m</b>. You can also write ½ × 15 = 7.5.", step(base, hl=[glow(O, R)], box=["15 ÷ 2 = 7.5 m", "รัศมี = 7.5 m"])),
        ("<b>Answer</b><br>Radius = Diameter ÷ 2<br>= 15 ÷ 2 = <b>7.5 m</b>", None),
    ]))

# ---------------- 7-ch Problem solving plan ----------------
T = "Problem solving plan"
base = OLD[("7-ch", T)]["fig"]
cards.append(dict(sec="7-ch", title=T,
    html="<p>Use these 4 steps to solve any triangle problem.</p>",
    steps=[
        ("<b>Understand:</b> What is given? What must I find? Read the question and mark the numbers on the picture.", step(base, fill={0: GLOW})),
        ("<b>Plan:</b> Which facts can I use? For example: the 3 angles of a triangle add up to 180°, and equal sides have equal opposite angles.", step(base, fill={2: GLOW})),
        ("<b>Solve:</b> Work step by step. Write each step on its own line.", step(base, fill={4: GLOW})),
        ("<b>Check:</b> Do the angles add up to 180°? Does the answer make sense?", step(base, fill={6: GLOW})),
        ("<b>Answer</b><br><b>Understand:</b> What is given? What must I find?<br><b>Plan:</b> Which facts can I use?<br><b>Solve:</b> Work step by step.<br><b>Check:</b> Do the angles add up to 180°?", None),
    ]))

apply("07", cards)
