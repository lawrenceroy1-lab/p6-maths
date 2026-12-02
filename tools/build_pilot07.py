"""Builds content/pilot07.json: the Unit 7 guided lesson pilot "Triangle Detectives" (section 7-1).

Path: Start -> Teach -> Worked example -> Try it -> Play -> Exit check -> Review or Next.
Every triangle is drawn from its 3 angles, turned (rotated), then MEASURED again here:
its type by sides and by angles is worked out from the drawing, never typed by hand.
Tick marks go on equal sides, a square goes on a right angle, and every clue sentence is
made from the measured triangle. Thai sits next to the English ([English, Thai]) and keeps
the same numbers. Any problem stops the build.
Run:  python3 tools/build_pilot07.py
"""
import json
import math
import os
import random
import re
import sys

ROOT = os.path.join(os.path.dirname(__file__), "..")
PROBLEMS = []
SIDES = [["Equilateral", "ด้านเท่า"], ["Isosceles", "หน้าจั่ว"], ["Scalene", "ด้านไม่เท่า"]]
ANGLES = [["Acute", "มุมแหลม"], ["Right", "มุมฉาก"], ["Obtuse", "มุมป้าน"]]
TURNED = ["It is turned, so it is a new kind of triangle.", "รูปถูกหมุน จึงเป็นรูปสามเหลี่ยมชนิดใหม่"]
COLORS = ["#FFF59D", "#C8E6C9", "#BBDEFB", "#F8BBD0", "#FFE0B2"]


def tri(names, angs, rot, fill, label_angles=None, w=300, h=230):
    """Triangle names[0..2] with angles angs (at each name), turned by rot degrees, fitted in a w x h box."""
    A_, B_, C_ = angs
    if abs(sum(angs) - 180) > 1e-9:
        PROBLEMS.append(f"{names}: angles add up to {sum(angs)}")
    # law of sines: side opposite each corner
    a, b, c = (math.sin(math.radians(x)) for x in angs)
    P1 = [0.0, 0.0]                       # names[1]
    P2 = [a, 0.0]                         # names[2], side a is opposite names[0]
    P0 = [c * math.cos(math.radians(B_)), -c * math.sin(math.radians(B_))]
    pts = [P0, P1, P2]
    cx, cy = sum(p[0] for p in pts) / 3, sum(p[1] for p in pts) / 3
    t = math.radians(rot)
    pts = [[(x - cx) * math.cos(t) - (y - cy) * math.sin(t), (x - cx) * math.sin(t) + (y - cy) * math.cos(t)] for x, y in pts]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    s = min((w - 90) / (max(xs) - min(xs)), (h - 80) / (max(ys) - min(ys)))
    ox, oy = (w - s * (max(xs) - min(xs))) / 2 - s * min(xs), (h - s * (max(ys) - min(ys))) / 2 - s * min(ys)
    P = {n: [round(ox + s * x, 1), round(oy + s * y, 1)] for n, (x, y) in zip(names, pts)}
    return measure(names, P, fill, label_angles, w, h)


def dist(p, q):
    return math.hypot(q[0] - p[0], q[1] - p[1])


def ang(v, p, q):
    a1 = math.atan2(p[1] - v[1], p[0] - v[0])
    a2 = math.atan2(q[1] - v[1], q[0] - v[0])
    d = abs(math.degrees(a1 - a2)) % 360
    return 360 - d if d > 180 else d


def measure(names, P, fill, label_angles, w, h):
    n0, n1, n2 = names
    sides = {(n0, n1): dist(P[n0], P[n1]), (n1, n2): dist(P[n1], P[n2]), (n2, n0): dist(P[n2], P[n0])}
    angles = {n0: ang(P[n0], P[n1], P[n2]), n1: ang(P[n1], P[n0], P[n2]), n2: ang(P[n2], P[n0], P[n1])}
    rounded = {k: round(v) for k, v in angles.items()}
    if sum(rounded.values()) != 180:
        PROBLEMS.append(f"{names}: rounded angles add up to {sum(rounded.values())}")
    L = list(sides.values())
    eq = lambda x, y: abs(x - y) / max(x, y) < 0.01
    pairs = [(k1, k2) for i, k1 in enumerate(sides) for k2 in list(sides)[i + 1:] if eq(sides[k1], sides[k2])]
    side_type = 0 if len(pairs) == 3 else 1 if len(pairs) == 1 else 2
    if len(pairs) == 2:
        PROBLEMS.append(f"{names}: impossible side check")
    big = max(rounded, key=rounded.get)
    ang_type = 1 if rounded[big] == 90 else 2 if rounded[big] > 90 else 0
    items = [{"t": "poly", "p": list(names), "fill": fill}]
    # tick marks: equal sides share a tick count; a scalene triangle shows 1, 2 and 3 ticks (all different)
    if side_type == 0:
        items += [{"t": "tick", "p": list(k), "n": 1} for k in sides]
    elif side_type == 1:
        items += [{"t": "tick", "p": list(k), "n": 1} for k in pairs[0]]
    else:
        items += [{"t": "tick", "p": list(k), "n": i + 1} for i, k in enumerate(sides)]
    # angle marks
    for v in names:
        o = [x for x in names if x != v]
        if rounded[v] == 90:
            items.append({"t": "ra", "v": v, "a": o[0], "b": o[1], "size": 14})
        elif ang_type == 0 or rounded[v] > 90 or (label_angles and v in label_angles):
            items.append({"t": "ang", "v": v, "a": o[0], "b": o[1], "s": f"{rounded[v]}°", "r": 22})
    c = [sum(P[n][0] for n in names) / 3, sum(P[n][1] for n in names) / 3]
    for n in names:
        dx, dy = P[n][0] - c[0], P[n][1] - c[1]
        L_ = math.hypot(dx, dy) or 1
        items.append({"t": "pl", "p": n, "d": [round(dx / L_ * 18, 1), round(dy / L_ * 18 + 6, 1)]})
    desc = f"A turned triangle {''.join(names)}. " + (
        "All 3 sides have the same tick mark. " if side_type == 0 else
        f"Sides {pairs[0][0][0]}{pairs[0][0][1]} and {pairs[0][1][0]}{pairs[0][1][1]} have the same tick mark. " if side_type == 1 else
        "Each side has a different number of tick marks. ") + (
        f"Angle {big} has a square corner." if ang_type == 1 else
        f"Angle {big} is {rounded[big]} degrees." if ang_type == 2 else
        "All angles are less than 90 degrees: " + ", ".join(f"{rounded[n]}" for n in names) + ".")
    fig = {"w": w, "h": h, "pts": P, "items": items, "alt": desc}
    return {"fig": fig, "side": side_type, "angle": ang_type, "pairs": pairs, "rounded": rounded, "big": big, "names": names}


def side_clue(T):
    n = T["names"]
    if T["side"] == 0:
        return [f"All 3 sides have the same tick mark: {n[0]}{n[1]} = {n[1]}{n[2]} = {n[2]}{n[0]}.", f"ทั้ง 3 ด้านมีขีดเหมือนกัน: {n[0]}{n[1]} = {n[1]}{n[2]} = {n[2]}{n[0]}"]
    if T["side"] == 1:
        (a, b), (c, d) = T["pairs"][0]
        return [f"2 sides have the same tick mark: {a}{b} = {c}{d}.", f"2 ด้านมีขีดเหมือนกัน: {a}{b} = {c}{d}"]
    return ["Each side has a different number of tick marks, so no 2 sides are equal.", "แต่ละด้านมีจำนวนขีดไม่เท่ากัน จึงไม่มี 2 ด้านใดยาวเท่ากัน"]


def angle_clue(T):
    r, big, n = T["rounded"], T["big"], T["names"]
    if T["angle"] == 1:
        return [f"Angle {big} has a square corner: it is 90°.", f"มุม {big} มีเครื่องหมายมุมฉาก: มุมนี้คือ 90°"]
    if T["angle"] == 2:
        return [f"Angle {big} is {r[big]}°, more than 90°.", f"มุม {big} คือ {r[big]}° มากกว่า 90°"]
    a, b, c = (r[x] for x in n)
    return [f"All 3 angles are less than 90°: {a}°, {b}° and {c}°.", f"ทั้ง 3 มุมน้อยกว่า 90°: {a}°, {b}° และ {c}°"]


def classify(title, q, T, why_side, why_angle, seed):
    """A 'name it + show the clue' item. Clue choices: the true clue, the clue for the OTHER part, and the 'turned' trap."""
    rnd = random.Random(seed)
    s_opts = [side_clue(T), angle_clue(T), TURNED]
    a_opts = [angle_clue(T), side_clue(T), TURNED]
    rnd.shuffle(s_opts)
    rnd.shuffle(a_opts)
    return {"type": "classify", "title": title, "q": q, "fig": T["fig"],
            "side": T["side"], "angle": T["angle"],
            "sideClues": s_opts, "sideClue": s_opts.index(side_clue(T)),
            "angleClues": a_opts, "angleClue": a_opts.index(angle_clue(T)),
            "whySide": why_side, "whyAngle": why_angle}


WHY_SIDES = [["Look at the tick marks. Same tick mark = same length. All 3 the same: equilateral.", "ดูขีดบนด้าน ขีดเหมือนกัน = ยาวเท่ากัน ถ้าเหมือนกันทั้ง 3 ด้าน: ด้านเท่า"],
             ["Look at the tick marks. 2 sides have the same mark, so 2 sides are equal: isosceles.", "ดูขีดบนด้าน 2 ด้านมีขีดเหมือนกัน จึงยาวเท่ากัน 2 ด้าน: หน้าจั่ว"],
             ["Look at the tick marks. Every side has a different mark, so no sides are equal: scalene.", "ดูขีดบนด้าน แต่ละด้านมีขีดต่างกัน จึงไม่มีด้านใดยาวเท่ากัน: ด้านไม่เท่า"]]
WHY_ANGLES = [["Look at the biggest angle. It is less than 90°, so all 3 angles are acute: acute triangle.", "ดูมุมที่ใหญ่ที่สุด มุมนั้นน้อยกว่า 90° ทั้ง 3 มุมจึงเป็นมุมแหลม: รูปสามเหลี่ยมมุมแหลม"],
              ["Look for the little square. It means 90°, a right angle: right triangle.", "มองหาสี่เหลี่ยมเล็ก ๆ ที่มุม หมายถึง 90° เป็นมุมฉาก: รูปสามเหลี่ยมมุมฉาก"],
              ["Look at the biggest angle. It is more than 90°: obtuse triangle.", "ดูมุมที่ใหญ่ที่สุด มุมนั้นมากกว่า 90°: รูปสามเหลี่ยมมุมป้าน"]]


def C(title, q, T, seed):
    return classify(title, q, T, WHY_SIDES[T["side"]], WHY_ANGLES[T["angle"]], seed)


# ---------------- the triangles (angles at names[0], names[1], names[2]) ----------------
vote = tri("PQR", (40, 70, 70), 25, COLORS[0])
worked = tri("XYZ", (90, 45, 45), 30, COLORS[1])
try1 = tri("DEF", (60, 60, 60), 15, COLORS[2])
try2 = tri("KLM", (115, 40, 25), -35, COLORS[3])
games = [tri("ABC", (90, 35, 55), 200, COLORS[0]), tri("GHJ", (120, 30, 30), 60, COLORS[1]), tri("STU", (50, 60, 70), -20, COLORS[2]),
         tri("MNO", (60, 60, 60), 40, COLORS[3]), tri("RST", (45, 90, 45), 120, COLORS[4])]
exit1 = tri("JKL", (45, 45, 90), 75, COLORS[2])
exit2 = tri("UVW", (110, 45, 25), 160, COLORS[4])
fresh_sides = tri("BCD", (80, 50, 50), 10, COLORS[1])
fresh_angles = tri("EFG", (100, 40, 40), 230, COLORS[3])

# expected answers, checked against the measured drawings
EXPECT = [(vote, 1, 0), (worked, 1, 1), (try1, 0, 0), (try2, 2, 2), (games[0], 2, 1), (games[1], 1, 2), (games[2], 2, 0),
          (games[3], 0, 0), (games[4], 1, 1), (exit1, 1, 1), (exit2, 2, 2), (fresh_sides, 1, 0), (fresh_angles, 1, 2)]
for T, s, a in EXPECT:
    if (T["side"], T["angle"]) != (s, a):
        PROBLEMS.append(f"{T['names']}: measured {SIDES[T['side']][0]} {ANGLES[T['angle']][0]}, expected {SIDES[s][0]} {ANGLES[a][0]}")

# "any side can be the base": a turned triangle, its base on a sloping side, with the height at 90° to that base
bt = tri("ABC", (75, 60, 45), 35, COLORS[2])
B_, C_, A_ = bt["fig"]["pts"]["B"], bt["fig"]["pts"]["C"], bt["fig"]["pts"]["A"]
ux, uy = C_[0] - B_[0], C_[1] - B_[1]
k = ((A_[0] - B_[0]) * ux + (A_[1] - B_[1]) * uy) / (ux * ux + uy * uy)
D_ = [round(B_[0] + k * ux, 1), round(B_[1] + k * uy, 1)]
if abs(ang(D_, A_, C_) - 90) > 0.5:
    PROBLEMS.append("base picture: height is not at 90°")
base_fig = {"w": 300, "h": 230, "pts": {"A": A_, "B": B_, "C": C_, "D": D_},
            "items": [{"t": "poly", "p": ["A", "B", "C"], "fill": COLORS[2]},
                      {"t": "seg", "p": ["B", "C"], "color": "#e65100", "width": 5},
                      {"t": "seg", "p": ["A", "D"], "dash": True, "color": "#1565c0", "width": 2.5},
                      {"t": "ra", "v": "D", "a": "A", "b": "C", "size": 12},
                      {"t": "pl", "p": "A", "d": [0, -12]}, {"t": "pl", "p": "B", "d": [-14, 8]}, {"t": "pl", "p": "C", "d": [14, 8]},
                      {"t": "txt", "at": [150, 222], "s": "base BC · height AD", "size": 15, "color": "#e65100", "bold": True}],
            "alt": "A turned triangle ABC. Its base BC is a sloping side, drawn in orange. A dashed height AD meets BC at a square corner."}


def row(kinds, cap, alt):
    """3 small triangles side by side with captions (for the two 'sort it' cards)."""
    items, pts = [], {}
    for i, (T, lab) in enumerate(zip(kinds, cap)):
        f = T["fig"]
        for n, p in f["pts"].items():
            pts[f"{n}{i}"] = [round(i * 110 + p[0] * 0.34, 1), round(p[1] * 0.34 + 10, 1)]
        for it in f["items"]:
            it = json.loads(json.dumps(it))
            for key in ("p", "v", "a", "b"):
                if key in it and isinstance(it[key], list):
                    it[key] = [f"{x}{i}" for x in it[key]]
                elif key in it:
                    it[key] = f"{it[key]}{i}"
            if it["t"] == "pl":
                continue
            if it["t"] == "ang":
                it["size"], it["r"] = 11, 12
            items.append(it)
        items.append({"t": "txt", "at": [i * 110 + 50, 100], "s": lab, "size": 13, "bold": True})
    return {"w": 330, "h": 110, "pts": pts, "items": items, "alt": alt}


sort_sides = row([tri("ABC", (60, 60, 60), 0, COLORS[0]), tri("DEF", (40, 70, 70), 0, COLORS[1]), tri("GHJ", (30, 60, 90), 0, COLORS[2], ["G", "H"])],
                 ["equilateral", "isosceles", "scalene"], "3 triangles: equilateral with 3 matching ticks, isosceles with 2, scalene with 1, 2 and 3 ticks.")
sort_angles = row([tri("ABC", (50, 60, 70), 0, COLORS[0]), tri("DEF", (30, 90, 60), 0, COLORS[3]), tri("GHJ", (120, 30, 30), 0, COLORS[4])],
                  ["acute", "right", "obtuse"], "3 triangles: acute with angles 50, 60 and 70 degrees, right with a square corner, obtuse with a 120 degree angle.")

L = lambda en, th: [en, th]
steps = [
    {"type": "predict", "title": L("Detective warm-up", "อุ่นเครื่องนักสืบ"),
     "q": L("Vote first! This triangle is turned. What kind of triangle is it, by its sides?", "โหวตก่อน! รูปสามเหลี่ยมนี้ถูกหมุน ถ้าดูจากด้าน เป็นรูปสามเหลี่ยมชนิดใด"),
     "fig": vote["fig"], "options": SIDES, "answer": vote["side"],
     "why": L("2 sides have the same tick mark, so it is isosceles. Turning a triangle does not change its sides.", "2 ด้านมีขีดเหมือนกัน จึงเป็นรูปสามเหลี่ยมหน้าจั่ว การหมุนรูปไม่ได้เปลี่ยนความยาวด้าน")},
    {"type": "teach", "title": L("Clue 1: the sides", "เบาะแสที่ 1: ด้าน"), "fig": sort_sides,
     "text": [L("Tick marks show equal sides. The same mark means the same length.", "ขีดบนด้านบอกว่าด้านไหนยาวเท่ากัน ขีดเหมือนกันแปลว่ายาวเท่ากัน"),
              L("3 equal sides: equilateral. 2 equal sides: isosceles. No equal sides: scalene.", "เท่ากัน 3 ด้าน: ด้านเท่า เท่ากัน 2 ด้าน: หน้าจั่ว ไม่มีด้านเท่ากัน: ด้านไม่เท่า")]},
    {"type": "teach", "title": L("Clue 2: the angles", "เบาะแสที่ 2: มุม"), "fig": sort_angles,
     "text": [L("Look at the biggest angle. A little square means 90°.", "ดูมุมที่ใหญ่ที่สุด สี่เหลี่ยมเล็ก ๆ ที่มุมหมายถึง 90°"),
              L("Less than 90°: acute. Exactly 90°: right. More than 90°: obtuse.", "น้อยกว่า 90°: มุมแหลม เท่ากับ 90°: มุมฉาก มากกว่า 90°: มุมป้าน")]},
    {"type": "teach", "title": L("Any side can be the base", "ด้านใดก็เป็นฐานได้"), "fig": base_fig,
     "text": [L("The base does not have to be at the bottom. Any side can be the base.", "ฐานไม่จำเป็นต้องอยู่ข้างล่าง ด้านใดก็เป็นฐานได้"),
              L("The height always meets the base at 90°. Look for the little square.", "ความสูงตั้งฉากกับฐานเสมอ (90°) มองหาสี่เหลี่ยมเล็ก ๆ")]},
    dict(C(L("Worked example", "ตัวอย่าง"), L("Watch how a detective names this triangle twice: by sides and by angles.", "ดูวิธีที่นักสืบตั้งชื่อรูปสามเหลี่ยมนี้สองแบบ: ตามด้านและตามมุม"), worked, 1), worked=True),
    C(L("Try it 1", "ลองทำ 1"), L("Name this triangle by its sides and by its angles. Then pick the clue.", "ตั้งชื่อรูปสามเหลี่ยมนี้ตามด้านและตามมุม แล้วเลือกเบาะแส"), try1, 2),
    C(L("Try it 2", "ลองทำ 2"), L("Name this triangle by its sides and by its angles. Then pick the clue.", "ตั้งชื่อรูปสามเหลี่ยมนี้ตามด้านและตามมุม แล้วเลือกเบาะแส"), try2, 3),
    {"type": "game", "title": L("Play: Triangle Detectives", "เล่นเกม: นักสืบรูปสามเหลี่ยม"),
     "q": L("Name it and show your clue. 1 point for the sides (name + clue), 1 point for the angles (name + clue).", "ตั้งชื่อและบอกเบาะแส ได้ 1 คะแนนสำหรับด้าน (ชื่อ + เบาะแส) และ 1 คะแนนสำหรับมุม (ชื่อ + เบาะแส)"),
     "rounds": [C(L(f"Case {i + 1}", f"คดีที่ {i + 1}"), L("Name it by sides and by angles, with a clue for each.", "ตั้งชื่อตามด้านและตามมุม พร้อมเบาะแสของแต่ละข้อ"), T, 10 + i) for i, T in enumerate(games)]},
    {"type": "exit", "title": L("Exit check", "ตรวจความเข้าใจก่อนจบ"),
     "q": L("2 questions on your own. No hints!", "ทำเอง 2 ข้อ ไม่มีคำใบ้!"),
     "items": [C(L("Exit 1", "ข้อ 1"), L("Classify this turned triangle by sides and by angles. Pick the clue for each.", "จำแนกรูปสามเหลี่ยมที่ถูกหมุนนี้ตามด้านและตามมุม เลือกเบาะแสของแต่ละข้อ"), exit1, 20),
               C(L("Exit 2", "ข้อ 2"), L("Classify this turned triangle by sides and by angles. Pick the clue for each.", "จำแนกรูปสามเหลี่ยมที่ถูกหมุนนี้ตามด้านและตามมุม เลือกเบาะแสของแต่ละข้อ"), exit2, 21)]},
]
fresh = {"sides": C(L("Review: sides", "ทบทวน: ด้าน"), L("A fresh one. Name it by its sides (and its angles) with a clue.", "ข้อใหม่ ตั้งชื่อตามด้าน (และตามมุม) พร้อมเบาะแส"), fresh_sides, 30),
         "angles": C(L("Review: angles", "ทบทวน: มุม"), L("A fresh one. Name it by its angles (and its sides) with a clue.", "ข้อใหม่ ตั้งชื่อตามมุม (และตามด้าน) พร้อมเบาะแส"), fresh_angles, 31)}
out = {"unit": "07", "section": "7-1", "title": L("Triangle Detectives", "นักสืบรูปสามเหลี่ยม"),
       "intro": L("Find out what kind of triangle it is, from the clues in the picture.", "หาว่าเป็นรูปสามเหลี่ยมชนิดใด จากเบาะแสในรูป"),
       "sideNames": SIDES, "angleNames": ANGLES, "steps": steps, "fresh": fresh}

# ---- checks on every English / Thai pair: same numbers, no em dash ----
nums = lambda s: sorted(re.findall(r"\d+(?:\.\d+)?", s))


def walk(x, path="$"):
    if isinstance(x, list) and len(x) == 2 and all(isinstance(v, str) for v in x) and re.search(r"[฀-๿]", x[1]):
        if nums(x[0]) != nums(x[1]):
            PROBLEMS.append(f"{path}: numbers differ EN {nums(x[0])} TH {nums(x[1])}")
        if "—" in x[0] + x[1]:
            PROBLEMS.append(f"{path}: em dash")
        return
    if isinstance(x, dict):
        for k, v in x.items():
            walk(v, f"{path}.{k}")
    elif isinstance(x, list):
        for i, v in enumerate(x):
            walk(v, f"{path}[{i}]")


walk(out)
if PROBLEMS:
    print("PILOT CHECK FAILED:")
    for p in PROBLEMS:
        print("  -", p)
    sys.exit(1)
json.dump(out, open(os.path.join(ROOT, "content", "pilot07.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(f"OK: content/pilot07.json, {len(steps)} steps, {len(EXPECT)} triangles measured and classified from the drawing.")
