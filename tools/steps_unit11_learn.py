"""Unit 11 Learn examples (circles): step-by-step slides with the part of the picture lit up (15 Dec 2026). Safe to run again.
Run from tools/: python3 steps_unit11_learn.py ; then python3 renumber_thai.py 11 ; python3 build_thai.py 11"""
import json, os
from learnsteps import GLOW, DONE, ROOT, apply, check, fig, glow, ln, pl, poly, seg, step, txt

H, Q, PI = "½", "¼", "22/7"
D = json.load(open(os.path.join(ROOT, "content", "unit11.json"), encoding="utf-8"))
OLD = {(s["id"], c["title"]): c for s in D["sections"] for c in s["learn"]}
cards = []


def circ(c, r, fill="none"):
    return {"t": "circle", "c": list(c), "r": r, "fill": fill}


def cglow(c, r):
    return [{"t": "circle", "c": list(c), "r": r, "fill": "none", "color": GLOW, "width": 10}, circ(c, r)]


def arc(c, r, a0, a1, fill=None, open_=False, color=None, width=None):
    d = {"t": "sector", "c": list(c), "r": r, "a0": a0, "a1": a1}
    if open_:
        d["open"] = True
    if fill:
        d["fill"] = fill
    if color:
        d["color"] = color
    if width:
        d["width"] = width
    return d


def aglow(c, r, a0, a1):
    return [arc(c, r, a0, a1, open_=True, color=GLOW, width=10), arc(c, r, a0, a1, open_=True)]


def dot(p):
    return {"t": "dot", "p": list(p)}

O = [160, 120]

# ---- 11-1 Radius 7 m (p.150) ----
check(22 / 7 * 7, 22); check(2 * 22, 44)
base = OLD[("11-1", "Radius 7 m (π ≈ 22/7)")]["fig"]
RAD = dict(glow(O, [250, 120]), keep=True)
cards.append(dict(sec="11-1", title="Radius 7 m (π ≈ 22/7)",
    html=f"<p>A circle has a radius of 7 m. Find its circumference. (π ≈ {PI})</p>",
    steps=[
        ("The <b>radius</b> goes from the centre O to the edge: <b>7 m</b>.", step(base, hl=[RAD], box=["Radius = 7 m", "รัศมี = 7 m"])),
        (f"The <b>circumference</b> is the distance around the circle.<br>Circumference = 2 × π × radius = 2 × {PI} × 7",
         step(base, hl=cglow(O, 90), box=["Circumference = 2 × π × r", "เส้นรอบวง = 2 × π × r"])),
        (f"Work out {PI} × 7 first. 7 goes into 7 once, so {PI} × 7 = <b>22</b>.", step(base, hl=cglow(O, 90), box=[f"{PI} × 7 = 22", "ตัด 7 ออก"])),
        ("2 × 22 = <b>44 m</b>", step(base, hl=cglow(O, 90), box=["2 × 22 = 44 m", "เส้นรอบวง = 44 m"])),
        (f"<b>Answer</b><br>Circumference = 2 × {PI} × 7 = 2 × 22 = <b>44 m</b>", None),
    ]))

# ---- 11-1 Diameter 21 cm (p.151) ----
check(21 / 7, 3); check(22 * 3, 66)
base = OLD[("11-1", "Diameter 21 cm (π ≈ 22/7)")]["fig"]
DIA = dict(glow([70, 120], [250, 120]), keep=True)
cards.append(dict(sec="11-1", title="Diameter 21 cm (π ≈ 22/7)",
    html=f"<p>A circle has a diameter of 21 cm. Find its circumference. (π ≈ {PI})</p>",
    steps=[
        ("The <b>diameter</b> goes right across the circle through the centre: <b>21 cm</b>.", step(base, hl=[DIA], box=["Diameter = 21 cm", "เส้นผ่านศูนย์กลาง = 21 cm"])),
        (f"Circumference = π × diameter = {PI} × 21", step(base, hl=cglow(O, 90), box=["Circumference = π × d", "เส้นรอบวง = π × d"])),
        ("Divide 21 by 7 first: 21 ÷ 7 = <b>3</b>.", step(base, hl=cglow(O, 90), box=["21 ÷ 7 = 3", "หาร 21 ด้วย 7 ก่อน"])),
        ("Then 22 × 3 = <b>66 cm</b>", step(base, hl=cglow(O, 90), box=["22 × 3 = 66 cm", "เส้นรอบวง = 66 cm"])),
        (f"<b>Answer</b><br>Circumference = {PI} × 21 = 22 × 3 = <b>66 cm</b>", None),
    ]))

# ---- 11-1 Semicircle, diameter 10 cm (p.151) ----
check(round(0.5 * 3.14 * 10, 6), 15.7); check(round(15.7 + 10, 6), 25.7)
base = OLD[("11-1", "Semicircle, diameter 10 cm (π ≈ 3.14)")]["fig"]
C = [160, 160]
ARC = aglow(C, 100, 180, 360)
EDGE = glow([60, 160], [260, 160])
cards.append(dict(sec="11-1", title="Semicircle, diameter 10 cm (π ≈ 3.14)",
    html="<p>Find the perimeter of a semicircle with a diameter of 10 cm. (π ≈ 3.14)</p>",
    steps=[
        ("The perimeter of a semicircle has <b>2 parts</b>: the curved arc and the straight edge.", step(base, hl=ARC + [EDGE], box=["Curved arc + straight edge", "เส้นโค้ง + ด้านตรง"])),
        (f"The arc is <b>half</b> of a whole circle's circumference.<br>Arc = {H} × 3.14 × 10 = <b>15.7 cm</b>", step(base, hl=ARC, box=[f"{H} × 3.14 × 10 = 15.7 cm", "ครึ่งหนึ่งของเส้นรอบวง"])),
        ("The straight edge is the diameter: <b>10 cm</b>.", step(base, hl=[EDGE], box=["Straight edge = 10 cm", "ด้านตรง = เส้นผ่านศูนย์กลาง"])),
        ("Add the 2 parts: 15.7 + 10 = <b>25.7 cm</b>", step(base, hl=ARC + [EDGE], box=["15.7 + 10 = 25.7 cm", "อย่าลืมด้านตรง"])),
        (f"<b>Answer</b><br>Arc = {H} × 3.14 × 10 = 15.7 cm<br>Perimeter = 15.7 + 10 = <b>25.7 cm</b>", None),
    ]))

# ---- 11-1 Quarter circle, radius 5 cm (p.152) ----
check(2 * 5, 10); check(round(0.25 * 3.14 * 10, 6), 7.85); check(round(7.85 + 5 + 5, 6), 17.85)
base = OLD[("11-1", "Quarter circle, radius 5 cm (π ≈ 3.14)")]["fig"]
C = [80, 190]
QARC = aglow(C, 150, 270, 360)
R1, R2 = glow(C, [230, 190]), glow(C, [80, 40])
cards.append(dict(sec="11-1", title="Quarter circle, radius 5 cm (π ≈ 3.14)",
    html="<p>Find the perimeter of a quarter circle with a radius of 5 cm. (π ≈ 3.14)</p>",
    steps=[
        ("The perimeter of a quarter circle has <b>3 parts</b>: the curved arc and 2 straight radii.", step(base, hl=QARC + [R1, R2], box=["Arc + 2 radii", "เส้นโค้ง + รัศมี 2 เส้น"])),
        ("The whole circle has a diameter of 2 × 5 = <b>10 cm</b>.", step(base, hl=[R1, R2], box=["Diameter = 2 × 5 = 10 cm", "เส้นผ่านศูนย์กลาง = 10 cm"])),
        (f"The arc is <b>a quarter</b> of the whole circumference.<br>Arc = {Q} × 3.14 × 10 = <b>7.85 cm</b>", step(base, hl=QARC, box=[f"{Q} × 3.14 × 10 = 7.85 cm", "หนึ่งในสี่ของเส้นรอบวง"])),
        ("Add the arc and the 2 radii: 7.85 + 5 + 5 = <b>17.85 cm</b>", step(base, hl=QARC + [R1, R2], box=["7.85 + 5 + 5 = 17.85 cm", "บวกทั้ง 3 ส่วน"])),
        (f"<b>Answer</b><br>Arc = {Q} × 3.14 × 10 = 7.85 cm<br>Perimeter = 7.85 + 5 + 5 = <b>17.85 cm</b>", None),
    ]))

# ---- 11-2 Radius 7 cm area (p.160) ----
check(7 * 7, 49); check(22 / 7 * 49, 154)
base = OLD[("11-2", "Radius 7 cm")]["fig"]
FILLC = {0: GLOW}
cards.append(dict(sec="11-2", title="Radius 7 cm",
    html=f"<p>A circle has a radius of 7 cm. Find its area in terms of π, then with π ≈ {PI}.</p>",
    steps=[
        ("The radius is <b>7 cm</b>.", step(base, hl=[dict(glow(O, [250, 120]), keep=True)], box=["Radius = 7 cm", "รัศมี = 7 cm"])),
        ("Area of a circle = π × radius × radius = π × 7 × 7", step(base, fill=FILLC, box=["Area = π × r × r", "พื้นที่ = π × r × r"])),
        ("7 × 7 = 49, so the area is <b>49π cm²</b> (in terms of π).", step(base, fill=FILLC, box=["π × 7 × 7 = 49π cm²", "ตอบในรูป π"])),
        (f"Now use π ≈ {PI}: {PI} × 49<br>49 ÷ 7 = 7, and 22 × 7 = <b>154 cm²</b>", step(base, fill=FILLC, box=[f"{PI} × 49 = 22 × 7 = 154", "พื้นที่ = 154 cm²"])),
        (f"<b>Answer</b><br>Area = π × 7 × 7 = <b>49π cm²</b><br>With π ≈ {PI}: {PI} × 49 = 22 × 7 = <b>154 cm²</b>", None),
    ]))

# ---- 11-2 A circle on a 10 cm square (p.160) ----
check(10 / 2, 5); check(round(3.14 * 25, 6), 78.5)
P = {"A": [60, 20], "B": [260, 20], "C": [260, 220], "D": [60, 220], "_o": [160, 120], "_r": [260, 120]}
base = fig(P, [poly(["A", "B", "C", "D"], "#FFF8E1"), circ([160, 120], 100, "#BBDEFB"), dot([160, 120]), seg("_o", "_r"),
               ln("D", "C", "10 cm", 16), ln("_o", "_r", "5 cm", -14)], 320, 250)
cards.append(dict(sec="11-2", title="A circle on a 10 cm square", fig=base,
    html="<p>A circle fits exactly inside a square with 10 cm sides. Find the area of the circle. (π ≈ 3.14)</p>",
    steps=[
        ("The circle touches all 4 sides of the square, so the circle is as wide as the square.<br>Diameter = <b>10 cm</b>",
         step(base, hl=[dict(glow([60, 120], [260, 120]), keep=True), glow("D", "C")], box=["Diameter = side = 10 cm", "เส้นผ่านศูนย์กลาง = ด้านของจัตุรัส"])),
        ("Radius = half of the diameter = 10 ÷ 2 = <b>5 cm</b>", step(base, hl=[dict(glow("_o", "_r"), keep=True)], box=["Radius = 10 ÷ 2 = 5 cm", "รัศมี = 5 cm"])),
        ("Area = 3.14 × 5 × 5 = 3.14 × 25 = <b>78.5 cm²</b>", step(base, fill={1: GLOW}, box=["3.14 × 5 × 5 = 78.5 cm²", "พื้นที่วงกลม"])),
        ("<b>Answer</b><br>Area ≈ 3.14 × 5 × 5 = 3.14 × 25 = <b>78.5 cm²</b>", None),
    ]))

# ---- 11-2 Shaded ring (p.160): the 15 cm label now spans the whole big radius ----
check(round(3.14 * 15 * 15, 6), 706.5); check(round(3.14 * 8 * 8, 6), 200.96); check(round(706.5 - 200.96, 6), 505.54)
base = fig({"_c": [160, 120]}, [circ([160, 120], 100, "#FFE0B2"), circ([160, 120], 53, "#ffffff"), seg([160, 120], [260, 120]),
           ln([160, 120], [260, 120], "15 cm", -14), seg([160, 120], [160, 67]), ln([160, 120], [160, 67], "8 cm", 18)], 320, 230)
cards.append(dict(sec="11-2", title="Shaded ring", fig=base,
    html="<p>Two circles have the same centre. The big radius is 15 cm and the small radius is 8 cm. Find the area of the shaded ring. (π ≈ 3.14)</p>",
    steps=[
        ("The shaded ring = the <b>big circle</b> take away the <b>small circle</b>.", step(base, fill={0: GLOW}, box=["Ring = big - small", "วงแหวน = วงใหญ่ - วงเล็ก"])),
        ("Big circle: radius <b>15 cm</b>.<br>3.14 × 15 × 15 = <b>706.5 cm²</b>",
         step(base, fill={0: GLOW, 1: GLOW}, hl=[dict(glow([160, 120], [260, 120]), keep=True)], box=["3.14 × 15 × 15 = 706.5", "วงกลมใหญ่ รัศมี 15 cm"])),
        ("Small circle: radius <b>8 cm</b>.<br>3.14 × 8 × 8 = <b>200.96 cm²</b>",
         step(base, fill={1: GLOW}, hl=[dict(glow([160, 120], [160, 67]), keep=True)], box=["3.14 × 8 × 8 = 200.96", "วงกลมเล็ก รัศมี 8 cm"])),
        ("Shaded ring = 706.5 - 200.96 = <b>505.54 cm²</b>", step(base, fill={0: GLOW}, box=["706.5 - 200.96 = 505.54 cm²", "พื้นที่ส่วนที่แรเงา"])),
        ("<b>Answer</b><br>Big circle: 3.14 × 15 × 15 = 706.5 cm²<br>Small circle: 3.14 × 8 × 8 = 200.96 cm²<br>Shaded part = 706.5 - 200.96 = <b>505.54 cm²</b>", None),
    ]))

# ---- 11-2 Semicircle and quarter circle (p.161) ----
check(42 / 2, 21); check(22 / 7 * 21 * 21, 1386); check(1386 / 2, 693); check(round(3.14 * 16, 6), 50.24); check(round(50.24 / 4, 6), 12.56)
SC, QC = [90, 160], [200, 200]
base = fig({}, [arc(SC, 70, 180, 360, "#F8BBD0"), arc(QC, 100, 270, 360, "#C8E6C9"),
               ln([20, 160], [160, 160], "42 cm", 16), ln(QC, [300, 200], "4 cm", 16),
               txt(90, 40, "Semicircle", 14), txt(250, 70, "Quarter circle", 14)], 320, 240)
cards.append(dict(sec="11-2", title="Semicircle and quarter circle", fig=base,
    html=f"<p>Find the area of each shape.<br>A semicircle with a diameter of 42 cm (π ≈ {PI}).<br>A quarter circle with a radius of 4 cm (π ≈ 3.14).</p>",
    steps=[
        ("Semicircle: the diameter is <b>42 cm</b>, so the radius is 42 ÷ 2 = <b>21 cm</b>.", step(base, hl=[glow([20, 160], [160, 160])], box=["Radius = 42 ÷ 2 = 21 cm", "รัศมี = 21 cm"])),
        (f"A semicircle is <b>half</b> a circle.<br>Area = {H} × π × r × r = {H} × {PI} × 21 × 21", step(base, fill={0: GLOW}, box=[f"{H} × {PI} × 21 × 21", "ครึ่งวงกลม"])),
        (f"{PI} × 21 × 21 = 22 × 3 × 21 = 1,386<br>Half of 1,386 = <b>693 cm²</b>", step(base, fill={0: GLOW}, box=[f"{H} × 1,386 = 693 cm²", "พื้นที่ครึ่งวงกลม"])),
        (f"Quarter circle: radius <b>4 cm</b>. It is <b>a quarter</b> of a circle.<br>Area = {Q} × 3.14 × 4 × 4 = {Q} × 50.24 = <b>12.56 cm²</b>",
         step(base, fill={1: GLOW}, hl=[glow(QC, [300, 200])], box=[f"{Q} × 3.14 × 4 × 4 = 12.56", "หนึ่งในสี่ของวงกลม"])),
        (f"<b>Answer</b><br>Semicircle: {H} × {PI} × 21 × 21 = <b>693 cm²</b><br>Quarter circle: {Q} × 3.14 × 4 × 4 = <b>12.56 cm²</b>", None),
    ]))

# ---- 11-3 Emma's paper circle (p.166) ----
check(14 / 2, 7); check(round(3.14 * 49, 6), 153.86)
base = fig({}, [circ(O, 95, "#FFF9C4"), dot(O), seg([65, 120], [255, 120]), ln([65, 120], [255, 120], "14 cm", -14)], 320, 240)
cards.append(dict(sec="11-3", title="Emma's paper circle", fig=base,
    html="<p>Emma cuts out a paper circle with a diameter of 14 cm. What is its area? (π ≈ 3.14)</p>",
    steps=[
        ("The diameter is <b>14 cm</b>.", step(base, hl=[dict(glow([65, 120], [255, 120]), keep=True)], box=["Diameter = 14 cm", "เส้นผ่านศูนย์กลาง = 14 cm"])),
        ("Area needs the <b>radius</b>: half the diameter.<br>14 ÷ 2 = <b>7 cm</b>", step(base, hl=[dict(glow(O, [255, 120]), keep=True)], box=["Radius = 14 ÷ 2 = 7 cm", "รัศมี = 7 cm"])),
        ("Area = 3.14 × 7 × 7 = 3.14 × 49 = <b>153.86 cm²</b>", step(base, fill={0: GLOW}, box=["3.14 × 7 × 7 = 153.86", "พื้นที่ = π × r × r"])),
        ("<b>Answer</b><br>Radius = 14 ÷ 2 = 7 cm<br>Area ≈ 3.14 × 7 × 7 = <b>153.86 cm²</b>", None),
    ]))

# ---- 11-3 A circular field (p.166) ----
check(round(3.14 * 12.5, 6), 39.25)
base = fig({}, [circ(O, 95, "#C8E6C9"), dot(O), seg([65, 120], [255, 120]), ln([65, 120], [255, 120], "12.5 m", -14)], 320, 240)
cards.append(dict(sec="11-3", title="A circular field", fig=base,
    html="<p>A circular field has a diameter of 12.5 m. How far is it all the way around the field? (π ≈ 3.14)</p>",
    steps=[
        ("\"All the way around\" means the <b>circumference</b>.", step(base, hl=cglow(O, 95), box=["Find the circumference", "หาเส้นรอบวง"])),
        ("The diameter is <b>12.5 m</b>.", step(base, hl=[dict(glow([65, 120], [255, 120]), keep=True)], box=["Diameter = 12.5 m", "เส้นผ่านศูนย์กลาง = 12.5 m"])),
        ("Circumference = π × diameter = 3.14 × 12.5 = <b>39.25 m</b>", step(base, hl=cglow(O, 95), box=["3.14 × 12.5 = 39.25 m", "เส้นรอบวง = π × d"])),
        ("<b>Answer</b><br>Circumference ≈ 3.14 × 12.5 = <b>39.25 m</b>", None),
    ]))

# ---- 11-3 Track 2 m wide (p.168) ----
check(48 / 2, 24); check(24 + 2, 26); check(round(3.14 * 26 * 26, 6), 2122.64); check(round(3.14 * 24 * 24, 6), 1808.64)
check(round(2122.64 - 1808.64, 6), 314); check(2 * 100 * 2, 400); check(314 + 400, 714)
base = OLD[("11-3", "Track 2 m wide")]["fig"]
STRIPS = [poly([[80, 40], [240, 40], [240, 50], [80, 50]], GLOW), poly([[80, 190], [240, 190], [240, 200], [80, 200]], GLOW)]
ENDS = [arc([80, 120], 80, 90, 270, GLOW), arc([240, 120], 80, 270, 450, GLOW)]
INNER = [arc([80, 120], 70, 90, 270, "#C8E6C9"), arc([240, 120], 70, 270, 450, "#C8E6C9"), poly([[80, 50], [240, 50], [240, 190], [80, 190]], "#C8E6C9")]
cards.append(dict(sec="11-3", title="Track 2 m wide",
    html="<p>A running track goes around a field. The field has 2 straight sides of 100 m and round ends 48 m across. The track is 2 m wide. Find the area of the track. (π ≈ 3.14)</p>",
    steps=[
        ("The track is the band around the green field. It is <b>2 m</b> wide.", step(base, fill={0: GLOW, 1: GLOW, 2: GLOW}, box=["Track = the band, 2 m wide", "ลู่วิ่งกว้าง 2 m"])),
        ("The round ends of the field are 48 m across, so the small radius is 48 ÷ 2 = <b>24 m</b>.<br>Add the track: big radius = 24 + 2 = <b>26 m</b>.",
         step(base, box=["Small r = 24 m, big r = 26 m", "รัศมีเล็ก 24 m รัศมีใหญ่ 26 m"])),
        ("The 2 curved ends of the track make one full ring.<br>Ring = big circle - small circle<br>= 3.14 × 26 × 26 - 3.14 × 24 × 24 = 2,122.64 - 1,808.64 = <b>314 m²</b>",
         dict(step(base, box=["2,122.64 - 1,808.64 = 314 m²", "ส่วนโค้ง 2 ข้าง"]), items=None)),
        ("The 2 straight parts are strips 100 m long and 2 m wide.<br>2 × 100 × 2 = <b>400 m²</b>", None),
        ("Add the parts: 314 + 400 = <b>714 m²</b>", step(base, fill={0: GLOW, 1: GLOW, 2: GLOW}, box=["314 + 400 = 714 m²", "พื้นที่ลู่วิ่ง"])),
        ("<b>Answer</b><br>Curved parts ≈ 3.14 × 26 × 26 - 3.14 × 24 × 24 = 314 m²<br>Straight parts = 2 × 100 × 2 = 400 m²<br>Track ≈ 314 + 400 = <b>714 m²</b>", None),
    ]))

# ---- 11-ch Pizza puzzle (p.176) ----
check(16 / 2, 8); check(round(3.14 * 64, 6), 200.96); check(8 / 2, 4); check(round(3.14 * 16, 6), 50.24); check(round(200.96 / 50.24, 6), 4)
BIG, SMALL = [105, 115], [255, 155]
base = fig({}, [circ(BIG, 85, "#FFE0B2"), circ(SMALL, 42.5, "#FFE0B2"), seg([20, 115], [190, 115]), seg([212.5, 155], [297.5, 155]),
               ln([20, 115], [190, 115], "16 cm", -14), ln([212.5, 155], [297.5, 155], "8 cm", -14)], 320, 230)
cards.append(dict(sec="11-ch", title="Pizza puzzle (p.176)", fig=base,
    html="<p>A large pizza has a diameter of 16 cm. A small pizza has a diameter of 8 cm. How many times bigger is the area of the large pizza? (π ≈ 3.14)</p>",
    steps=[
        ("Large pizza: diameter <b>16 cm</b>, so the radius is 16 ÷ 2 = <b>8 cm</b>.", step(base, hl=[dict(glow([20, 115], [190, 115]), keep=True)], box=["Radius = 16 ÷ 2 = 8 cm", "รัศมีพิซซ่าใหญ่ 8 cm"])),
        ("Area ≈ 3.14 × 8 × 8 = 3.14 × 64 = <b>200.96 cm²</b>", step(base, fill={0: GLOW}, box=["3.14 × 64 = 200.96 cm²", "พื้นที่พิซซ่าใหญ่"])),
        ("Small pizza: diameter <b>8 cm</b>, so the radius is <b>4 cm</b>.<br>Area ≈ 3.14 × 4 × 4 = 3.14 × 16 = <b>50.24 cm²</b>",
         step(base, fill={1: GLOW}, box=["3.14 × 16 = 50.24 cm²", "พื้นที่พิซซ่าเล็ก"])),
        ("Compare: 200.96 ÷ 50.24 = <b>4</b>.<br>Double the diameter gives <b>4 times</b> the area!", step(base, fill={0: GLOW, 1: GLOW}, box=["200.96 ÷ 50.24 = 4", "ใหญ่กว่า 4 เท่า"])),
        ("<b>Answer</b><br>Large: 3.14 × 8 × 8 = 200.96 cm²<br>Small: 3.14 × 4 × 4 = 50.24 cm²<br>200.96 ÷ 50.24 = <b>4 times</b>", None),
    ]))

# Track: light up only the curved ends (step 3) and only the straight strips (step 4)
tr = cards[-2]
base_t = OLD[("11-3", "Track 2 m wide")]["fig"]
s3 = step(base_t, box=["2,122.64 - 1,808.64 = 314 m²", "ส่วนโค้ง 2 ข้าง"])
s3["items"] = [base_t["items"][2]] + ENDS + INNER + s3["items"][6:]
s4 = step(base_t, box=["2 × 100 × 2 = 400 m²", "ส่วนตรง 2 แถบ"])
s4["items"] = base_t["items"][0:3] + STRIPS + INNER + s4["items"][6:]
tr["steps"][2] = (tr["steps"][2][0], s3)
tr["steps"][3] = (tr["steps"][3][0], s4)

apply("11", cards)
