"""Fuller steps for the "find the shaded part" questions in Unit 9, and a book-style Answer step (16 Dec 2026).

What it does (safe to run again):
  9-2 Learn "Shaded parts"  becomes a tip card: how to spot a "whole minus white" question (picture + clues).
  9-2 Exercise 2 (a), (b)   full steps: what it asks, the whole rectangle, each white triangle lit up orange
                            with its base and height, add the white parts, why we subtract, the book-style answer.
  9-3 Exercise 7, 8         a "what does it ask" step first, a "why we subtract" step, and the book-style answer.
  every other 9-2 question  a last step written the way the book writes the answer.
Thai for every new text is written into tools/thai/09.tsv (then run renumber_thai.py 09 and build_thai.py 09).
Run:  python3 tools/steps_unit09_shaded.py ; python3 tools/renumber_thai.py 09 ; python3 tools/build_thai.py 09
"""
import hashlib
import json
import os
from fractions import Fraction as Fr

ROOT = os.path.join(os.path.dirname(__file__), "..")
PATH = os.path.join(ROOT, "content", "unit09.json")
TSV = os.path.join(ROOT, "tools", "thai", "09.tsv")
GLOW, LINE = "#FFB74D", "#263750"
WHITE_HL = "#FFB74D99"      # see-through orange, so the grid still shows under it
TH = {}                     # English -> Thai for every new text


def t(en, th):
    TH[en] = th
    return en


def check(a, b):
    assert a == b, (a, b)


def glow(a, b, width=8):
    return {"t": "seg", "p": [a, b], "color": GLOW, "width": width}


def black(a, b):
    return {"t": "seg", "p": [a, b], "color": LINE}


def edges(ps):
    return [(ps[i], ps[(i + 1) % len(ps)]) for i in range(len(ps))]


def outline(ps):
    """orange glow round a shape (under) and its sides drawn again in black (on top)"""
    return [glow(a, b) for a, b in edges(ps)], [black(a, b) for a, b in edges(ps)]


def lit(ps):
    """a white triangle filled see-through orange, with a glow round it"""
    hl, top = outline(ps)
    return [{"t": "poly", "p": list(ps), "fill": WHITE_HL, "color": GLOW}] + hl, top


def ln(a, b, s, off=None):
    d = {"t": "len", "p": [a, b], "s": s, "size": 15}
    if off is not None:
        d["off"] = off
    return d


def ra(v, a, b):
    return {"t": "ra", "v": v, "a": a, "b": b}


def box(x, y, lines):
    return {"t": "box", "at": [x, y], "lines": lines}


def txt(x, y, s, size=18, color="#1565c0"):
    return {"t": "txt", "at": [x, y], "s": s, "size": size, "color": color, "bold": True, "halo": True}


d = json.load(open(PATH, encoding="utf-8"))
S = {s["id"]: s for s in d["sections"]}
s92, s93 = S["9-2"], S["9-3"]


# ---------------------------------------------------------------- whole minus white, on squared paper
def grid_question(q, rect, shaded, whites, sides, bx, by):
    """rect = (name, [4 corners], length, width); whites = list of (name, [3 pts], right-angle vertex, base pair, base, height pair, height);
    sides = {pair: (cm, off)} for the labels."""
    rname, rpts, L, W = rect
    whole = L * W
    areas = []
    for w in whites:
        areas.append(Fr(1, 2) * w[4] * w[6])
    white = sum(areas)
    shade = whole - white
    fmt = lambda v: (str(int(v)) if v == int(v) else str(float(v)))
    steps, figs = [], []
    sh = "".join(shaded)
    hl, top = outline(shaded)
    steps.append(t(f"<b>What does it ask?</b> Find the area of the <b>shaded</b> triangle {sh}.<br>"
                   f"Its sides go across the squares, so we cannot count its base and height.<br>"
                   f"Plan: find the <b>whole</b> rectangle {rname}, then take away the <b>white</b> triangles around it.",
                   f"<b>โจทย์ถามอะไร?</b> หาพื้นที่ของรูปสามเหลี่ยม{sh} ที่<b>แรเงา</b><br>"
                   f"ด้านของมันลากผ่านช่องตาราง เราจึงนับฐานและความสูงของมันไม่ได้<br>"
                   f"วิธีคิด: หาพื้นที่สี่เหลี่ยมผืนผ้า{rname}<b>ทั้งหมด</b> แล้วลบรูปสามเหลี่ยม<b>สีขาว</b>ที่อยู่รอบ ๆ ออก"))
    figs.append({"hl": hl, "add": top + [box(bx, by, ["Shaded = whole - white", "แรเงา = ทั้งหมด - สีขาว"])]})
    hl, top = outline(rpts)
    a, b, c = rpts[0], rpts[1], rpts[2]
    steps.append(t(f"Each square is <b>1 cm</b>.<br>Rectangle {rname} is {L} squares long and {W} squares tall.<br>"
                   f"Area of rectangle {rname} = {L} × {W} = <b>{whole} cm²</b>",
                   f"แต่ละช่องยาว <b>1 cm</b><br>สี่เหลี่ยมผืนผ้า{rname} ยาว {L} ช่อง และสูง {W} ช่อง<br>"
                   f"พื้นที่สี่เหลี่ยมผืนผ้า{rname} = {L} × {W} = <b>{whole} cm²</b>"))
    figs.append({"hl": hl, "add": top + [ln(a, b, f"{L} cm", sides.get((a, b))), ln(b, c, f"{W} cm", sides.get((b, c))),
                                          box(bx, by, ["Whole rectangle", f"{L} × {W} = {whole} cm²", "สี่เหลี่ยมผืนผ้าทั้งหมด"])]})
    for (wn, ps, v, bp, base, hp, h), ar in zip(whites, areas):
        prod = base * h
        hl, top = lit(ps)
        steps.append(t(f"White triangle {wn}: it has a right angle at {v}.<br>Base {bp[0]}{bp[1]} = <b>{base} cm</b>, height {hp[0]}{hp[1]} = <b>{h} cm</b>.<br>"
                       f"Area = ½ × {base} × {h}: {base} × {h} = {prod}, {prod} ÷ 2 = <b>{fmt(ar)} cm²</b>",
                       f"รูปสามเหลี่ยมสีขาว {wn}: มีมุมฉากที่ {v}<br>ฐาน {bp[0]}{bp[1]} = <b>{base} cm</b> ความสูง {hp[0]}{hp[1]} = <b>{h} cm</b><br>"
                       f"พื้นที่ = ½ × {base} × {h}: {base} × {h} = {prod}, {prod} ÷ 2 = <b>{fmt(ar)} cm²</b>"))
        check(Fr(prod, 2), ar)
        figs.append({"hl": hl, "add": top + [ra(v, ps[(ps.index(v) + 1) % 3], ps[(ps.index(v) + 2) % 3]),
                                              ln(bp[0], bp[1], f"{base} cm", sides.get(tuple(bp))), ln(hp[0], hp[1], f"{h} cm", sides.get(tuple(hp))),
                                              box(bx, by, ["Triangle = ½ × base × height", f"½ × {base} × {h} = {fmt(ar)} cm²", "สามเหลี่ยม = ½ × ฐาน × สูง"])]})
    plus = " + ".join(fmt(x) for x in areas)
    hl, top = [], []
    for w in whites:
        h1, t1 = lit(w[1])
        hl += h1
        top += t1
    steps.append(t(f"Add the 3 white triangles:<br>{plus} = <b>{fmt(white)} cm²</b>",
                   f"รวมรูปสามเหลี่ยมสีขาว 3 รูป:<br>{plus} = <b>{fmt(white)} cm²</b>"))
    figs.append({"hl": hl, "add": top + [box(bx, by, ["White parts", f"{plus} = {fmt(white)} cm²", "ส่วนสีขาว"])]})
    hl, top = outline(shaded)
    steps.append(t(f"<b>Why do we subtract?</b> The rectangle is made of the shaded triangle and the 3 white triangles, with no gaps.<br>"
                   f"So shaded triangle = whole rectangle - white parts.<br>Shaded triangle = {whole} - {fmt(white)} = <b>{fmt(shade)} cm²</b>",
                   f"<b>ทำไมต้องลบ?</b> สี่เหลี่ยมผืนผ้าประกอบด้วยรูปสามเหลี่ยมที่แรเงาและรูปสามเหลี่ยมสีขาว 3 รูป พอดีไม่มีช่องว่าง<br>"
                   f"ดังนั้น รูปสามเหลี่ยมที่แรเงา = สี่เหลี่ยมผืนผ้าทั้งหมด - ส่วนสีขาว<br>รูปสามเหลี่ยมที่แรเงา = {whole} - {fmt(white)} = <b>{fmt(shade)} cm²</b>"))
    figs.append({"hl": hl, "add": top + [box(bx, by, ["Whole = shaded + white", "Shaded = whole - white", f"{whole} - {fmt(white)} = {fmt(shade)} cm²",
                                                      "แรเงา = ทั้งหมด - สีขาว"])]})
    steps.append(t(f"<b>Answer</b><br>Area of rectangle {rname} = {L} × {W} = {whole} cm²<br>Area of the white triangles = {plus} = {fmt(white)} cm²<br>"
                   f"Area of the shaded triangle {sh} = {whole} - {fmt(white)} = <b>{fmt(shade)} cm²</b>",
                   f"<b>คำตอบ</b><br>พื้นที่สี่เหลี่ยมผืนผ้า{rname} = {L} × {W} = {whole} cm²<br>พื้นที่รูปสามเหลี่ยมสีขาว = {plus} = {fmt(white)} cm²<br>"
                   f"พื้นที่รูปสามเหลี่ยม{sh} ที่แรเงา = {whole} - {fmt(white)} = <b>{fmt(shade)} cm²</b>"))
    figs.append(None)
    q["steps"], q["slideFigs"] = steps, figs
    q.pop("stepNoFocus", None)
    return shade


# 9-2 Exercise 2 (a), p.84: grid 5 by 4, A B C along the top, F on the left
q = s92["questions"][5]
assert q["label"] == "Exercise 2 (a)"
P = q["fig"]["pts"]
check([P[k] for k in "ABCDEF"], [[20, 20], [72, 20], [150, 20], [150, 124], [20, 124], [20, 72]])   # 1 square = 26
v = grid_question(q, ("ACDE", ["A", "C", "D", "E"], 5, 4), ["F", "B", "D"],
                  [("ABF", ["A", "B", "F"], "A", ["A", "B"], 2, ["A", "F"], 2),
                   ("BCD", ["B", "C", "D"], "C", ["B", "C"], 3, ["C", "D"], 4),
                   ("DEF", ["D", "E", "F"], "E", ["D", "E"], 5, ["E", "F"], 2)], {}, 85, 166)
check(v, 7)
check(q["answer"], "Area = 7 cm²")

# 9-2 Exercise 2 (b), p.85: grid 4 by 3
q = s92["questions"][6]
assert q["label"] == "Exercise 2 (b)"
P = q["fig"]["pts"]
check([P[k] for k in "UVWXYZ"], [[20, 20], [98, 20], [124, 20], [124, 98], [20, 98], [20, 46]])
v = grid_question(q, ("UWXY", ["U", "W", "X", "Y"], 4, 3), ["Z", "V", "X"],
                  [("UVZ", ["U", "V", "Z"], "U", ["U", "V"], 3, ["U", "Z"], 1),
                   ("VWX", ["V", "W", "X"], "W", ["V", "W"], 1, ["W", "X"], 3),
                   ("XYZ", ["X", "Y", "Z"], "Y", ["X", "Y"], 4, ["Y", "Z"], 2)], {("V", "W"): -30}, 72, 140)
check(v, 5)
check(q["answer"], "Area = 5 cm²")
for k in (5, 6):
    s92["questions"][k]["hint"] = t(
        "This is a \"whole minus white\" question. Find the big rectangle, then take away the 3 white triangles.",
        "ข้อนี้เป็นแบบ \"ทั้งหมดลบสีขาว\" หาพื้นที่สี่เหลี่ยมผืนผ้าใหญ่ แล้วลบรูปสามเหลี่ยมสีขาว 3 รูปออก")

# ---------------------------------------------------------------- 9-2 tip card: how to spot this type
c = s92["learn"][5]
assert c["title"] in ("Shaded parts", "How to spot a \"whole minus white\" question")
c["tag"] = "Tip"
c["title"] = t("How to spot a \"whole minus white\" question", "วิธีดูว่าโจทย์ข้อไหนเป็นแบบ \"ทั้งหมดลบสีขาว\"")
c["html"] = t(
    "<p>Some questions ask for a <b>shaded</b> part that is hard to measure. Look for these clues:</p>"
    "<ol><li>The shaded part sits <b>inside</b> a rectangle or a square.</li>"
    "<li>Its sides go <b>across</b> the squares, so you cannot count its base or height.</li>"
    "<li>The parts around it are <b>white</b> triangles that you <b>can</b> measure.</li>"
    "<li>The question gives the size of the <b>whole</b> shape.</li></ol>"
    "<p>Then use: <b>Shaded area = whole shape - white parts</b></p>"
    "<p>In the picture: whole = 20 cm², white parts 1, 2 and 3 = 13 cm², so shaded = 20 - 13 = 7 cm².</p>",
    "<p>บางข้อถามพื้นที่ส่วนที่<b>แรเงา</b>ซึ่งวัดได้ยาก ให้สังเกตดังนี้</p>"
    "<ol><li>ส่วนที่แรเงาอยู่<b>ข้างใน</b>รูปสี่เหลี่ยมผืนผ้าหรือรูปสี่เหลี่ยมจัตุรัส</li>"
    "<li>ด้านของมันลาก<b>ผ่าน</b>ช่องตาราง จึงนับฐานหรือความสูงไม่ได้</li>"
    "<li>ส่วนที่อยู่รอบ ๆ เป็นรูปสามเหลี่ยม<b>สีขาว</b>ที่เราวัด<b>ได้</b></li>"
    "<li>โจทย์บอกขนาดของรูป<b>ทั้งหมด</b></li></ol>"
    "<p>แล้วใช้: <b>พื้นที่ส่วนที่แรเงา = รูปทั้งหมด - ส่วนสีขาว</b></p>"
    "<p>ในรูป: ทั้งหมด = 20 cm² ส่วนสีขาว 1, 2 และ 3 = 13 cm² ดังนั้นส่วนที่แรเงา = 20 - 13 = 7 cm²</p>")
check(5 * 4, 20); check(2 + 6 + 5, 13); check(20 - 13, 7)
TP = {"A": [20, 20], "B": [72, 20], "C": [150, 20], "D": [150, 124], "E": [20, 124], "F": [20, 72]}
c["fig"] = {"w": 170, "h": 144, "pts": TP, "alt": "A rectangle on squared paper with a shaded triangle inside and 3 white triangles around it, numbered 1, 2 and 3",
            "items": [{"t": "grid", "x": 20, "y": 20, "cols": 5, "rows": 4, "size": 26},
                      {"t": "poly", "p": ["A", "B", "F"], "fill": WHITE_HL, "color": LINE},
                      {"t": "poly", "p": ["B", "C", "D"], "fill": WHITE_HL, "color": LINE},
                      {"t": "poly", "p": ["D", "E", "F"], "fill": WHITE_HL, "color": LINE},
                      {"t": "poly", "p": ["F", "B", "D"], "fill": "#D6EAFC", "color": LINE},
                      txt(38, 42, "1"), txt(126, 60, "2"), txt(62, 112, "3"), txt(81, 78, "?", 22, "#c62828")]}

# ---------------------------------------------------------------- 9-3 Exercise 7 and 8: what it asks, why subtract, answer
q = s93["questions"][8]
assert q["label"] == "Exercise 7"
if not q["steps"][0].startswith("<b>What does it ask?</b>"):
    check(80 // 10, 8); check(8 // 2, 4); check(10 - 4, 6)
    check(Fr(1, 2) * 6 * 8, 24); check(Fr(1, 2) * 4 * 4, 8); check(Fr(1, 2) * 10 * 4, 20); check(80 - 24 - 8 - 20, 28)
    hl, top = outline(["B", "D", "F"])
    first = t("<b>What does it ask?</b> Find the area of the shaded triangle BDF.<br>We do not know its base and height. But we know the whole rectangle is 80 cm², "
              "and the 3 white corners are right-angled triangles.<br>Plan: <b>shaded = whole - white parts</b>",
              "<b>โจทย์ถามอะไร?</b> หาพื้นที่ของรูปสามเหลี่ยม BDF ที่แรเงา<br>เราไม่รู้ฐานและความสูงของมัน แต่รู้ว่าสี่เหลี่ยมผืนผ้าทั้งหมดมีพื้นที่ 80 cm² "
              "และมุมสีขาว 3 มุมเป็นรูปสามเหลี่ยมมุมฉาก<br>วิธีคิด: <b>แรเงา = ทั้งหมด - ส่วนสีขาว</b>")
    why = t("<b>Why do we subtract?</b> Rectangle ACEF is made of triangle BDF and the 3 white triangles.<br>So triangle BDF = whole rectangle - white parts.<br>"
            "White parts: 24 + 8 + 20 = 52 cm²<br>Triangle BDF = 80 - 52 = <b>28 cm²</b>",
            "<b>ทำไมต้องลบ?</b> สี่เหลี่ยมผืนผ้า ACEF ประกอบด้วยรูปสามเหลี่ยม BDF และรูปสามเหลี่ยมสีขาว 3 รูป<br>ดังนั้น รูปสามเหลี่ยม BDF = สี่เหลี่ยมผืนผ้าทั้งหมด - ส่วนสีขาว<br>"
            "ส่วนสีขาว: 24 + 8 + 20 = 52 cm²<br>รูปสามเหลี่ยม BDF = 80 - 52 = <b>28 cm²</b>")
    ans = t("<b>Answer</b><br>Width CE = 80 ÷ 10 = 8 cm, so BC = CD = DE = 4 cm and AB = 10 - 4 = 6 cm<br>"
            "Area of the white triangles = 24 + 8 + 20 = 52 cm²<br>Area of triangle BDF = 80 - 52 = <b>28 cm²</b>",
            "<b>คำตอบ</b><br>ความกว้าง CE = 80 ÷ 10 = 8 cm ดังนั้น BC = CD = DE = 4 cm และ AB = 10 - 4 = 6 cm<br>"
            "พื้นที่รูปสามเหลี่ยมสีขาว = 24 + 8 + 20 = 52 cm²<br>พื้นที่รูปสามเหลี่ยม BDF = 80 - 52 = <b>28 cm²</b>")
    last = q["slideFigs"][6]
    last["add"] = [a for a in last.get("add", []) if a["t"] != "box"] + [box(160, 266, ["Whole = shaded + white", "Shaded = whole - white", "80 - 52 = 28 cm²", "แรเงา = ทั้งหมด - สีขาว"])]
    q["steps"] = [first] + q["steps"][:6] + [why, ans]
    q["slideFigs"] = [{"hl": hl, "add": top + [box(160, 266, ["Shaded = whole - white", "แรเงา = ทั้งหมด - สีขาว"])]}] + q["slideFigs"][:6] + [last, None]

q = s93["questions"][9]
assert q["label"] == "Exercise 8"
q["q"] = t("Janice places 2 tiles next to each other to create a pattern. What is the area of the orange part?",
           None)   # Thai copied from the old line below
if not q["steps"][0].startswith("<b>What does it ask?</b>"):
    check(40 * 40, 1600); check(25 * 25, 625); check(Fr(1, 2) * 40 * 40, 800); check(Fr(1, 2) * 65 * 25, Fr(8125, 10))
    check(Fr(2225) - Fr(16125, 10), Fr(6125, 10))
    M = [200, 101.5]
    orange = [["P", M, "U"], [M, "S", "T"]]
    hl, top = [], []
    for o in orange:
        h1, t1 = outline(o)
        hl += h1
        top += t1
    first = t("<b>What does it ask?</b> Find the area of the orange part.<br>The orange part is not a simple shape. But the 2 squares are easy to find, "
              "and the white parts are right-angled triangles.<br>Plan: <b>orange part = both squares - white parts</b>",
              "<b>โจทย์ถามอะไร?</b> หาพื้นที่ของส่วนสีส้ม<br>ส่วนสีส้มไม่ใช่รูปง่าย ๆ แต่รูปสี่เหลี่ยมจัตุรัส 2 รูปหาพื้นที่ได้ง่าย "
              "และส่วนสีขาวเป็นรูปสามเหลี่ยมมุมฉาก<br>วิธีคิด: <b>ส่วนสีส้ม = สี่เหลี่ยมจัตุรัสทั้งสองรูป - ส่วนสีขาว</b>")
    why = t("<b>Why do we subtract?</b> The 2 squares are made of the orange part and the 2 white triangles.<br>So orange part = both squares - white parts.<br>"
            "Orange part = 2,225 - 1,612.5 = <b>612.5 cm²</b>",
            "<b>ทำไมต้องลบ?</b> สี่เหลี่ยมจัตุรัส 2 รูปประกอบด้วยส่วนสีส้มและรูปสามเหลี่ยมสีขาว 2 รูป<br>ดังนั้น ส่วนสีส้ม = สี่เหลี่ยมจัตุรัสทั้งสองรูป - ส่วนสีขาว<br>"
            "ส่วนสีส้ม = 2,225 - 1,612.5 = <b>612.5 cm²</b>")
    ans = t("<b>Answer</b><br>Area of the 2 squares = 1,600 + 625 = 2,225 cm²<br>Area of the white triangles = 800 + 812.5 = 1,612.5 cm²<br>"
            "Area of the orange part = 2,225 - 1,612.5 = <b>612.5 cm²</b>",
            "<b>คำตอบ</b><br>พื้นที่สี่เหลี่ยมจัตุรัส 2 รูป = 1,600 + 625 = 2,225 cm²<br>พื้นที่รูปสามเหลี่ยมสีขาว = 800 + 812.5 = 1,612.5 cm²<br>"
            "พื้นที่ส่วนสีส้ม = 2,225 - 1,612.5 = <b>612.5 cm²</b>")
    last = q["slideFigs"][6] or {}
    last["add"] = [a for a in last.get("add", []) if a["t"] != "box"] + [box(160, 234, ["Whole = orange + white", "Orange = whole - white", "2,225 - 1,612.5 = 612.5 cm²", "สีส้ม = ทั้งหมด - สีขาว"])]
    q["steps"] = [first] + q["steps"][:6] + [why, ans]
    q["slideFigs"] = [{"hl": hl, "add": top + [box(160, 234, ["Orange = whole - white", "สีส้ม = ทั้งหมด - สีขาว"])]}] + q["slideFigs"][:6] + [last, None]

# ---------------------------------------------------------------- book-style Answer step for every other 9-2 question
ANS = {  # index: (English answer lines, Thai answer lines, final value)
    0: ("Area of triangle ABC = ½ × 8 × 6", "พื้นที่รูปสามเหลี่ยม ABC = ½ × 8 × 6", Fr(1, 2) * 8 * 6, "24 cm²"),
    1: ("Area of the triangle = ½ × 6 × 8", "พื้นที่รูปสามเหลี่ยม = ½ × 6 × 8", Fr(1, 2) * 6 * 8, "24 cm²"),
    2: ("Area of the triangle = ½ × 5 × 12", "พื้นที่รูปสามเหลี่ยม = ½ × 5 × 12", Fr(1, 2) * 5 * 12, "30 cm²"),
    3: ("Area of triangle PQR = ½ × 7 × 6", "พื้นที่รูปสามเหลี่ยม PQR = ½ × 7 × 6", Fr(1, 2) * 7 * 6, "21 cm²"),
    4: ("Area of triangle RST = ½ × 8 × 5", "พื้นที่รูปสามเหลี่ยม RST = ½ × 8 × 5", Fr(1, 2) * 8 * 5, "20 cm²"),
    7: ("Area of the shaded triangle = ½ × 20 × 26", "พื้นที่รูปสามเหลี่ยมที่แรเงา = ½ × 20 × 26", Fr(1, 2) * 20 * 26, "260 cm²"),
    8: ("Area of the shaded triangle = ½ × 18 × 24", "พื้นที่รูปสามเหลี่ยมที่แรเงา = ½ × 18 × 24", Fr(1, 2) * 18 * 24, "216 cm²"),
    9: ("Area of the shaded triangle = ½ × 7 × 24", "พื้นที่รูปสามเหลี่ยมที่แรเงา = ½ × 7 × 24", Fr(1, 2) * 7 * 24, "84 cm²"),
    10: ("Area of the shaded triangle = ½ × 40 × 24", "พื้นที่รูปสามเหลี่ยมที่แรเงา = ½ × 40 × 24", Fr(1, 2) * 40 * 24, "480 cm²"),
    11: ("Area of the shaded triangle = ½ × 8 × 35", "พื้นที่รูปสามเหลี่ยมที่แรเงา = ½ × 8 × 35", Fr(1, 2) * 8 * 35, "140 m²"),
    12: ("Area of the shaded triangle = ½ × 10 × 20", "พื้นที่รูปสามเหลี่ยมที่แรเงา = ½ × 10 × 20", Fr(1, 2) * 10 * 20, "100 m²"),
    13: ("Area of the shaded triangle = ½ × 12 × 12", "พื้นที่รูปสามเหลี่ยมที่แรเงา = ½ × 12 × 12", Fr(1, 2) * 12 * 12, "72 m²"),
    14: ("Area of the shaded triangle = ½ × 30 × 15", "พื้นที่รูปสามเหลี่ยมที่แรเงา = ½ × 30 × 15", Fr(1, 2) * 30 * 15, "225 m²"),
    15: ("EC = 12 ÷ 2 = 6 cm<br>Area of triangle AEC = ½ × 6 × 12", "EC = 12 ÷ 2 = 6 cm<br>พื้นที่รูปสามเหลี่ยม AEC = ½ × 6 × 12", Fr(1, 2) * 6 * 12, "36 cm²"),
    16: ("Area of triangle ABC = ½ × 8 × 14 = 56 cm²<br>Area of triangle DBE = 56 ÷ 2", "พื้นที่รูปสามเหลี่ยม ABC = ½ × 8 × 14 = 56 cm²<br>พื้นที่รูปสามเหลี่ยม DBE = 56 ÷ 2", Fr(56, 2), "28 cm²"),
}
check(Fr(1, 2) * 8 * 14, 56)
for k, (en, th, val, final) in ANS.items():
    q = s92["questions"][k]
    check(f"Area = {final}", q["answer"])
    check(str(int(val)), final.split()[0])
    if q["steps"][-1].startswith("<b>Answer</b>"):
        q["steps"].pop()
        if q.get("slideFigs"):
            q["slideFigs"] = q["slideFigs"][:len(q["steps"])]
    q["steps"].append(t(f"<b>Answer</b><br>{en} = <b>{final}</b>", f"<b>คำตอบ</b><br>{th} = <b>{final}</b>"))
    if q.get("slideFigs") is not None:
        q["slideFigs"] = (q["slideFigs"] + [None] * len(q["steps"]))[:len(q["steps"]) - 1] + [None]

json.dump(d, open(PATH, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

# ---------------------------------------------------------------- Thai lines (new texts get number 0; renumber_thai.py fixes the numbers)
code = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:6]
lines = open(TSV, encoding="utf-8").read().rstrip("\n").split("\n")
have = {ln_.split("\t")[1]: ln_.split("\t", 2)[2] for ln_ in lines if ln_ and not ln_.startswith("#")}
OLD_Q = "Janice place 2 tiles next to each other to create a pattern. What is the area of the orange part?"
if TH.get("Janice places 2 tiles next to each other to create a pattern. What is the area of the orange part?", 1) is None:
    TH["Janice places 2 tiles next to each other to create a pattern. What is the area of the orange part?"] = have.get(code(OLD_Q))
added = 0
for en, th in TH.items():
    if th and code(en) not in have:
        lines.append(f"0\t{code(en)}\t{th}")
        have[code(en)] = th
        added += 1
open(TSV, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print(f"unit09.json updated. Thai lines added: {added}")
