"""Unit 13 Learn examples (patterns): step-by-step slides with the part of the picture lit up (15 Dec 2026).
Bar models and number strips added where the card had no picture. Safe to run again.
Run from tools/: python3 steps_unit13_learn.py ; then from the repo root: python3 tools/renumber_thai.py 13 ; python3 tools/build_thai.py 13"""
import json, os
from learnsteps import GLOW, DONE, ROOT, apply, check, fig, glow, ln, poly, seg, step, txt

D = json.load(open(os.path.join(ROOT, "content", "unit13.json"), encoding="utf-8"))
OLD = {(s["id"], c["title"]): c for s in D["sections"] for c in s["learn"]}
cards = []
INK = "#0D2B6B"


def K(g):
    g = dict(g); g["keep"] = True; g["width"] = 13
    return g


def rect(x, y, w, h, f):
    return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f)


def bar(x0, y, h, parts, scale):
    """parts: [(value, label)]. Returns items and the x edges."""
    its, xs, x = [], [x0], x0
    for v, lab in parts:
        w = v * scale
        its.append(rect(x, y, w, h, "#E3F2FD"))
        x += w
        xs.append(x)
    for i, (v, lab) in enumerate(parts):
        its.append(txt((xs[i] + xs[i + 1]) / 2, y + h / 2 + 5, lab, 12 if len(lab) < 4 else 13, INK, True))
    return its, xs


# ---------------- How many circles? ----------------
T = "How many circles?"
base = OLD[("13-1", T)]["fig"]
check(65 * 65, 4225); check(65 * 60 + 65 * 5, 4225)
F2, F3 = {2: GLOW, 3: GLOW, 4: GLOW, 5: GLOW}, {k: GLOW for k in range(7, 16)}
cards.append(dict(sec="13-1", title=T,
    html="<p>Ravi's class saw this pattern on the board. How many circles are there in Figure 65?</p>",
    steps=[
        ("Count the circles in each figure. Figure 1 has <b>1</b> circle.", step(base, fill={0: GLOW}, box=["Figure 1: 1 = 1 × 1", "รูปที่ 1"])),
        ("Figure 2 has <b>4</b> circles: 1 on top and 3 below.", step(base, fill=F2, box=["Figure 2: 4 = 2 × 2", "รูปที่ 2"])),
        ("Figure 3 has <b>9</b> circles: 1 + 3 + 5.", step(base, fill=F3, box=["Figure 3: 9 = 3 × 3", "รูปที่ 3"])),
        ("1, 4, 9 are <b>square numbers</b>. Each figure has its own number times itself: Figure 3 has 3 × 3.", step(base, fill={0: GLOW, **F2, **F3}, box=["Figure number × Figure number", "จำนวนกำลังสอง"])),
        ("So Figure 65 has 65 × 65 circles.<br>65 × 60 = 3,900 and 65 × 5 = 325.<br>3,900 + 325 = <b>4,225</b>", step(base, box=["65 × 65 = 4,225", "รูปที่ 65"])),
        ("<b>Answer</b><br>Figure 1: 1 = 1 × 1<br>Figure 2: 4 = 2 × 2<br>Figure 3: 9 = 3 × 3<br>Figure 65: 65 × 65 = <b>4,225 circles</b>", None),
    ]))

# ---------------- 4, 10, 16, 22, 28, … term 38 ----------------
T = "4, 10, 16, 22, 28, … term 38"
check(10 - 4, 6); check(4 + 4 * 6, 28); check(38 - 1, 37); check(37 * 6, 222); check(4 + 222, 226)
xs = [20, 84, 148, 212, 276]
items = []
for i, (x, n) in enumerate(zip(xs, [4, 10, 16, 22, 28])):
    items.append(rect(x, 60, 46, 40, "#E3F2FD"))
for i, (x, n) in enumerate(zip(xs, [4, 10, 16, 22, 28])):
    items += [txt(x + 23, 87, str(n), 18, INK), txt(x + 23, 122, f"Term {i + 1}", 12, "#37474f", False)]
JUMPS = [txt(x + 55, 48, "+6", 15, "#c2185b") for x in xs[:-1]]
base = fig({}, items + JUMPS, 340, 135)
cards.append(dict(sec="13-1", title=T, fig=base,
    html="<p>Look at the pattern 4, 10, 16, 22, 28, … What is term 38?</p>",
    steps=[
        ("Find the jump: 10 - 4 = 6 and 16 - 10 = 6. Each term is <b>6 more</b> than the one before.", step(base, hl=[glow([66, 40], [84, 40]), glow([130, 40], [148, 40]), glow([194, 40], [212, 40]), glow([258, 40], [276, 40])], box=["Jump = 6", "เพิ่มทีละ 6"])),
        ("Start at term 1 = 4. Term 2 is one jump: 4 + (1 × 6) = 10. Term 5 is four jumps: 4 + (4 × 6) = <b>28</b>.", step(base, fill={4: GLOW}, box=["Term 5 = 4 + (4 × 6) = 28", "พจน์ที่ 5"])),
        ("The number of jumps is <b>1 less</b> than the term number. Term 38 has 38 - 1 = <b>37</b> jumps.", step(base, box=["38 - 1 = 37 jumps", "พจน์ที่ 38"])),
        ("37 jumps of 6: 37 × 6 = <b>222</b>", step(base, box=["37 × 6 = 222", "จำนวนที่เพิ่มขึ้น"])),
        ("Add the start: 4 + 222 = <b>226</b>", step(base, box=["4 + 222 = 226", "พจน์ที่ 38 = 226"])),
        ("<b>Answer</b><br>Term 38 = 4 + (37 × 6)<br>= 4 + 222<br>= <b>226</b>", None),
    ]))

# ---------------- All even numbers smaller than 100 ----------------
T = "All even numbers smaller than 100"
check(sum(range(2, 100, 2)), 2450); check(len(range(2, 100, 2)), 49); check(24 * 98, 2352); check(2352 + 98, 2450)
C, Y = 165, 150
pos = {"2": 25, "4": 53, "…L": 81, "46": 109, "48": 137, "50": 193, "52": 221, "…R": 249, "94": 277, "96": 305}
items = [rect(325, Y - 22, 34, 30, "#E3F2FD")]
for k, x in pos.items():
    items.append(txt(x, Y, k.replace("L", "").replace("R", ""), 15, INK))
items.append(txt(342, Y, "98", 15, INK))
def arcp(a, b, col=None, w=None):
    xa, xb = pos[a], pos[b]
    d = {"t": "sector", "c": [(xa + xb) / 2, Y - 20], "r": (xb - xa) / 2, "a0": 180, "a1": 360, "open": True}
    if col:
        d["color"] = col
    if w:
        d["width"] = w
    return d
ARCS = [arcp("2", "96"), arcp("4", "94"), arcp("46", "52"), arcp("48", "50")]
ARCG = [arcp("2", "96", GLOW, 8), arcp("4", "94", GLOW, 8), arcp("46", "52", GLOW, 8), arcp("48", "50", GLOW, 8)]
SUMS = [txt(C, Y - 20 - 140 - 4, "2 + 96 = 98", 12, "#c2185b"), txt(C, Y - 20 - 28 - 4, "48 + 50 = 98", 12, "#c2185b")]
base = fig({}, items, 370, 175)
cards.append(dict(sec="13-1", title=T, fig=base,
    html="<p>Find the sum of all even numbers smaller than 100.</p>",
    steps=[
        ("Write the numbers: 2 + 4 + 6 + … + 96 + 98. Stop at 98, because 100 is not smaller than 100.", step(base, box=["2 + 4 + 6 + … + 96 + 98", "ไม่นับ 100"])),
        ("Count them. From 1 to 100, 100 ÷ 2 = 50 numbers are even. Take away 100: 50 - 1 = <b>49</b> even numbers.", step(base, box=["50 - 1 = 49 numbers", "มีจำนวนคู่ 49 จำนวน"])),
        ("Pair the outside numbers: 2 + 96 = 98, 4 + 94 = 98, … 46 + 52 = 98, 48 + 50 = 98. Every pair makes <b>98</b>.", step(base, add=ARCG + ARCS + SUMS, box=["Each pair = 98", "ทุกคู่รวมได้ 98"])),
        ("98 has no partner, so it is left over. The other 48 numbers make 48 ÷ 2 = <b>24 pairs</b>.", step(base, fill={0: GLOW}, add=ARCS, box=["48 ÷ 2 = 24 pairs", "98 เหลืออยู่"])),
        ("24 pairs of 98: 24 × 98 = <b>2,352</b>.<br>(Quick way: 24 × 100 - 24 × 2 = 2,400 - 48 = 2,352)", step(base, add=ARCG + ARCS, box=["24 × 98 = 2,352", "ผลรวมของทุกคู่"])),
        ("Add the 98 that was left over: 2,352 + 98 = <b>2,450</b>", step(base, fill={0: GLOW}, add=ARCS, box=["2,352 + 98 = 2,450", "บวก 98 ที่เหลือ"])),
        ("<b>Answer</b><br>49 even numbers: 24 pairs of 98, and 98 left over<br>24 × 98 = 2,352<br>2,352 + 98 = <b>2,450</b>", step(base, add=ARCS)),
    ]))

# ---------------- Peter's toothpick squares ----------------
T = "Peter's toothpick squares"
base = OLD[("13-1", T)]["fig"]; it = base["items"]
def G(k):
    return K(glow(it[k]["p"][0], it[k]["p"][1]))
check(1 + 3, 4); check(1 + 3 + 3, 7); check(1 + 3 + 3 + 3, 10)
cards.append(dict(sec="13-1", title=T,
    html="<p>Peter started with 1 toothpick and added more to make squares. How many more toothpicks does each new square need?</p>",
    steps=[
        ("Figure 1 is just <b>1</b> toothpick.", step(base, hl=[G(0)], box=["Figure 1: 1", "รูปที่ 1"])),
        ("Figure 2: Peter adds <b>3</b> toothpicks to the first one to make a square: 1 + 3 = <b>4</b>.", step(base, hl=[G(2), G(4), G(5)], box=["Figure 2: 1 + 3 = 4", "เพิ่ม 3 ก้าน"])),
        ("Figure 3: he adds <b>3</b> more for the next square: 1 + 3 + 3 = <b>7</b>.", step(base, hl=[G(10), G(12), G(13)], box=["Figure 3: 1 + 3 + 3 = 7", "เพิ่มอีก 3 ก้าน"])),
        ("Figure 4: <b>3</b> more again: 1 + 3 + 3 + 3 = <b>10</b>.", step(base, hl=[G(21), G(23), G(24)], box=["Figure 4: 1 + 3 + 3 + 3 = 10", "เพิ่มอีก 3 ก้าน"])),
        ("The pattern is 1, 4, 7, 10, … Each new square shares one side, so it needs only <b>3</b> new toothpicks.", step(base, box=["1, 4, 7, 10, …", "เพิ่มทีละ 3"])),
        ("<b>Answer</b><br>Figure 1: 1<br>Figure 2: 1 + 3 = 4<br>Figure 3: 1 + 3 + 3 = 7<br>Figure 4: 1 + 3 + 3 + 3 = 10<br>Each new square needs <b>3 more</b> toothpicks.", None),
    ]))

# ---------------- Peter: Figures 5 and 10 ----------------
T = "Peter: Figures 5 and 10"
base = OLD[("13-1", T)]["fig"]; it = base["items"]
check(1 + 4 * 3, 13); check(10 - 1, 9); check(1 + 9 * 3, 28)
groups = [[0, 2, 3], [5, 6, 8], [9, 10, 11], [12, 13, 14]]  # wait: rebuilt below from x positions
segs = [k for k, x in enumerate(it) if x["t"] == "seg"]
first = [k for k in segs if it[k]["p"][0] == [100.0, 70] and it[k]["p"][1] == [100.0, 40]][0]
rest = [k for k in segs if k != first]
cols = [GLOW, "#FFD54F", GLOW, "#FFD54F"]
grp = []
for j in range(4):
    x0 = 100 + 30 * j
    ks = [k for k in rest if min(it[k]["p"][0][0], it[k]["p"][1][0]) >= x0 and max(it[k]["p"][0][0], it[k]["p"][1][0]) <= x0 + 30 and not (it[k]["p"][0][0] == it[k]["p"][1][0] == x0)]
    assert len(ks) == 3, (j, ks)
    grp.append([K(glow(it[k]["p"][0], it[k]["p"][1], cols[j])) for k in ks])
cards.append(dict(sec="13-1", title=T,
    html="<p>Use Peter's toothpick pattern. How many toothpicks are in Figure 5? How many are in Figure 10?</p>",
    steps=[
        ("Figure 5 starts with <b>1</b> toothpick on the left.", step(base, hl=[K(glow([100, 70], [100, 40]))], box=["Start: 1", "เริ่มที่ 1 ก้าน"])),
        ("Then come groups of <b>3</b>. Count the groups: there are <b>4</b>, which is 1 less than the Figure number.", step(base, hl=sum(grp, []), box=["Figure 5: 4 groups of 3", "4 กลุ่ม กลุ่มละ 3 ก้าน"])),
        ("Figure 5 = 1 + (4 × 3) = 1 + 12 = <b>13 toothpicks</b>", step(base, hl=[K(glow([100, 70], [100, 40]))] + sum(grp, []), box=["1 + (4 × 3) = 13", "รูปที่ 5 = 13 ก้าน"])),
        ("Figure 10 has 10 - 1 = <b>9</b> groups of 3.<br>Figure 10 = 1 + (9 × 3) = 1 + 27 = <b>28 toothpicks</b>", step(base, box=["1 + (9 × 3) = 28", "รูปที่ 10 = 28 ก้าน"])),
        ("<b>Answer</b><br>Figure 5 = 1 + (4 × 3) = 1 + 12 = <b>13 toothpicks</b><br>Figure 10 = 1 + (9 × 3) = 1 + 27 = <b>28 toothpicks</b>", None),
    ]))

# ---------------- Draw a model to check (bar model) ----------------
T = "Draw a model to check"
check(420 - 100, 320); check(320 // 40, 8); check(100 + 8 * 40, 420)
its, xb = bar(10, 70, 40, [(100, "100")] + [(40, "40")] * 8, 300 / 420)
base = fig({}, its + [ln([10, 70], [310, 70], "420 baht", -16), txt(160, 140, "Groups of 40 baht", 12, "#37474f", False)], 320, 155)
cards.append(dict(sec="13-ch", title=T, fig=base,
    html="<p>John has 100 baht, then adds groups of 40 baht until he has 420 baht. How many groups of 40 baht are there? Draw a model to check.</p>",
    steps=[
        ("John starts with <b>100 baht</b>: the first box.", step(base, fill={0: GLOW}, box=["Start: 100 baht", "เริ่มที่ 100 บาท"])),
        ("The whole bar is what he ends with: <b>420 baht</b>.", step(base, hl=[glow([10, 54], [310, 54])], box=["Whole bar = 420 baht", "ทั้งหมด 420 บาท"])),
        ("Take away the first 100 baht: 420 - 100 = <b>320 baht</b>. This part is all groups of 40.", step(base, fill={k: DONE for k in range(1, 9)}, box=["420 - 100 = 320", "ส่วนที่เหลือ 320 บาท"])),
        ("320 ÷ 40 = <b>8</b>. Count the 40 boxes in the model: there are 8 ✓", step(base, fill={k: GLOW for k in range(1, 9)}, box=["320 ÷ 40 = 8", "8 กลุ่ม"])),
        ("<b>Answer</b><br>420 - 100 = 320<br>320 ÷ 40 = <b>8 groups</b> of 40 baht", None),
    ]))

# ---------------- Math in Real Life (Dean) ----------------
T = "Math in Real Life"
check(50 + 30, 80); check(50 + 60, 110); check(10 - 1, 9); check(9 * 30, 270); check(50 + 270, 320)
its, xb = bar(10, 70, 40, [(50, "50")] + [(30, "30")] * 9, 300 / 320)
base = fig({}, its + [ln([10, 70], [310, 70], "Day 10", -16), txt(160, 140, "Day 1 money, then 30 baht each day", 12, "#37474f", False)], 320, 155)
cards.append(dict(sec="13-ch", title=T, fig=base,
    html="<p>Dean has 50 baht at first. He then saves 30 baht from the next day onward. How much will he have after 10 days?</p>",
    steps=[
        ("Day 1: Dean has <b>50 baht</b>.", step(base, fill={0: GLOW}, box=["Day 1: 50", "วันที่ 1"])),
        ("From Day 2 he adds 30 baht each day.<br>Day 2: 50 + 30 = 80<br>Day 3: 50 + 30 + 30 = 110", step(base, fill={0: DONE, 1: GLOW, 2: GLOW}, box=["Day 3: 50 + 30 + 30 = 110", "วันละ 30 บาท"])),
        ("The number of 30s is 1 less than the day. Day 10 has 10 - 1 = <b>9</b> groups of 30.", step(base, fill={k: GLOW for k in range(1, 10)}, box=["Day 10: 9 groups of 30", "9 กลุ่ม"])),
        ("9 × 30 = <b>270</b>", step(base, fill={k: GLOW for k in range(1, 10)}, box=["9 × 30 = 270", "เงินที่เก็บเพิ่ม"])),
        ("Add the 50 baht from Day 1: 50 + 270 = <b>320 baht</b>", step(base, fill={k: GLOW for k in range(0, 10)}, box=["50 + 270 = 320 baht", "วันที่ 10"])),
        ("<b>Answer</b><br>Day 10 = 50 + (9 × 30)<br>= 50 + 270<br>= <b>320 baht</b>", None),
    ]))

apply("13", cards)
