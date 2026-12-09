"""Show-the-thinking pictures for Guided Answers slides.

Every step gets its own picture: the lengths the step uses glow orange and a box on the picture
says the rule we use (English + Thai) and the sum.  Stored small, as an overlay on q["fig"]:
    q["slideFigs"][k] = {"hl": [items drawn under the lines], "add": [items drawn on top]}
js/unit.js (slideOverlay) merges the overlay into the question's picture.

Use:  import thinkbox;  thinkbox.apply(data, RULES)   at the end of a build_unitXX.py
RULES: list of (regex on the step's English, English rule line, Thai rule line).  First match wins.
"""
import re

ORANGE = "#FFB74D"
NUM = re.compile(r"\d[\d,]*(?:\.\d+)?")


def plain(s):
    t = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s or "")).strip()
    return re.sub(r" ([.,:;)])", r"\1", t)


def pt(fig, p):
    return p if isinstance(p, (list, tuple)) else fig["pts"].get(p)


def bottom(fig):
    """Lowest y used by the drawing (points, polygons, circles, text)."""
    ys = [p[1] for p in fig.get("pts", {}).values()]
    for it in fig["items"]:
        for p in it.get("p", []) if isinstance(it.get("p"), list) else []:
            q = pt(fig, p)
            if isinstance(q, (list, tuple)) and len(q) == 2 and all(isinstance(v, (int, float)) for v in q):
                ys.append(q[1])
        if it["t"] == "sector":
            import math
            c, r = pt(fig, it["c"]), it["r"]
            a0, a1 = it["a0"], it["a1"]
            if a1 < a0:
                a1 += 360
            ys.append(c[1])
            ys += [c[1] + r * math.sin(math.radians(a0 + (a1 - a0) * k / 24)) for k in range(25)]
        elif it["t"] in ("circle", "ell"):
            c = pt(fig, it.get("c") or it.get("at"))
            if c:
                ys.append(c[1] + (it.get("r") or it.get("ry") or 0))
        if it["t"] == "grid":
            ys.append(it["y"] + it["rows"] * it["size"])
        if it["t"] in ("txt", "box") and it.get("at"):
            ys.append(it["at"][1])
    return max(ys) if ys else fig.get("h", 200)


def numbers(s):
    return {n.replace(",", "") for n in NUM.findall(s)}


def lab_value(s):
    m = NUM.search(str(s))
    return m.group(0).replace(",", "") if m else None


NOT_USED = re.compile(r"\([^)]*\bnot\b[^)]*\)|[^.]*\b(?:not needed|not used|is not the|not part)\b[^.]*\.?", re.I)


def hl_for(fig, step_en, extra=(), nums=None):
    """Orange glow under every labelled length whose number is used in this step
    (lengths the step says are NOT needed stay plain)."""
    nums = nums if nums is not None else numbers(NOT_USED.sub(" ", step_en))
    out = []
    for it in fig["items"]:
        if it["t"] == "len" and lab_value(it["s"]) in nums:
            a, b = (pt(fig, p) for p in it["p"])
            if a and b:
                out.append({"t": "seg", "p": [list(a), list(b)], "color": ORANGE, "width": 10})
    # sides with the same tick marks as a glowing side are equal, so they glow too
    ticks = [it for it in fig["items"] if it["t"] == "tick"]
    if ticks and out:
        lit = [tuple(map(tuple, (pt(fig, p) for p in it["p"]))) for it in fig["items"] if it["t"] == "len" and lab_value(it["s"]) in nums]
        for tk in ticks:
            seg_ = tuple(map(tuple, (pt(fig, p) for p in tk["p"])))
            if any(set(seg_) == set(l) for l in lit):
                for tk2 in ticks:
                    s2 = tuple(map(tuple, (pt(fig, p) for p in tk2["p"])))
                    if tk2.get("n", 1) == tk.get("n", 1) and not any(set(s2) == set(l) for l in lit):
                        out.append({"t": "seg", "p": [list(s2[0]), list(s2[1])], "color": ORANGE, "width": 10})
                        lit.append(s2)
    # named parts: "triangle ABF" glows all round, "side AC" / "BF = 14 cm" glows along that side
    pts = fig.get("pts", {})
    used = set()
    clean = NOT_USED.sub(" ", step_en)
    for m in re.finditer(r"\b([A-Z]{3,5})\b", clean):
        ns = list(m.group(1))
        if all(n in pts for n in ns) and len(set(ns)) == len(ns) and m.group(1) not in used:
            used.add(m.group(1))
            for i in range(len(ns)):
                a, b = ns[i], ns[(i + 1) % len(ns)]
                out.append({"t": "seg", "p": [list(pts[a]), list(pts[b])], "color": ORANGE, "width": 8})
    if not used:
        for m in re.finditer(r"\b([A-Z])([A-Z])\b", clean):
            a, b = m.groups()
            if a in pts and b in pts and a != b and (a + b) not in used:
                used.add(a + b)
                out.append({"t": "seg", "p": [list(pts[a]), list(pts[b])], "color": ORANGE, "width": 10})
    for a, b in extra:
        out.append({"t": "seg", "p": [list(pt(fig, a)), list(pt(fig, b))], "color": ORANGE, "width": 10})
    return out


def maths_line(step_en, limit=34):
    """The sum in a step, short enough for the picture.  None if there is no sum."""
    s = step_en.replace("✓", "").strip().rstrip(".")
    s = s.replace("≈", "=")
    if "=" not in s and "×" not in s and "÷" not in s:
        return None
    parts = [p.strip() for p in re.split(r"[:;]\s|\.\s|, so ", s) if re.search(r"\d", p) and re.search(r"[×÷+]|\S\s-\s\d", p)]
    for cand in parts[::-1] + [s]:
        c = cand
        # drop the words before the first "=" when they are a name ("Area of rectangle ACDE = 5 × 4 = 20 cm²")
        if "=" in c and re.search(r"[A-Za-z]{3}", c.split("=")[0]) and not re.search(r"\d", c.split("=")[0]) and re.search(r"[×÷+]|\S\s-\s\d", c.split("=", 1)[1]):
            c = c.split("=", 1)[1].strip()
        c = re.sub(r"^(so|and|then)\s+", "", c, flags=re.I)
        if re.search(r"[A-Za-z]{4,}", re.sub(r"\b(cm|m|km|mm|ml|cm²|m²|cm³|m³)\b", "", c)):
            continue
        if len(c) <= limit and re.search(r"[×÷+]|\S\s-\s\d", c):
            return c
    return None


def reason(step_en, rules):
    for rx, en, th in rules:
        if re.search(rx, step_en, re.I):
            return en, th
    return None


def wrap(line, most):
    """Split a long line at spaces so the box is never much wider than the picture."""
    words, out, cur = line.split(" "), [], ""
    for w in words:
        if cur and len(cur) + 1 + len(w) > most:
            out.append(cur)
            cur = w
        else:
            cur = (cur + " " + w).strip()
    return out + ([cur] if cur else [])


def box_item(fig, lines):
    w = max(fig.get("w", 300), 240)
    most = int(w / 8.7)                      # about 15px bold text per character
    th_most = int(w / 7.5)
    out = []
    for ln in lines:
        out += wrap(ln, th_most if re.search(r"[\u0E00-\u0E7F]", ln) else most)
    return {"t": "box", "at": [fig["w"] / 2, round(bottom(fig) + 34)], "lines": out}


def glow_txt(fig, step_en, nums=None):
    """Number labels written as plain text (cuboid edges, pie slices): redrawn on an orange card."""
    nums = nums if nums is not None else numbers(NOT_USED.sub(" ", step_en))
    out = []
    for it in fig["items"]:
        if it["t"] == "txt" and lab_value(it["s"]) in nums and re.search(r"\d", str(it["s"])):
            size = it.get("size", 18)
            if any(x["t"] == "sector" for x in fig["items"]):
                if not re.match(r"^[\d.,/%]+$", str(it["s"]).strip()):
                    continue   # a name like "Primary 6" is not a number to highlight
                # pie labels are stacked (name above value): a tight badge that does not cover the name
                out.append({"t": "box", "at": [it["at"][0] if it.get("anchor", "middle") == "middle" else
                                               it["at"][0] + (1 if it.get("anchor") == "start" else -1) * len(str(it["s"])) * size * 0.31,
                                               it["at"][1] - size - 1], "lines": [str(it["s"])], "size": size,
                            "fill": ORANGE, "color": "#FB8C00", "tight": True})
                continue
            out.append({"t": "box", "at": [it["at"][0], it["at"][1] - size - 7], "lines": [str(it["s"])], "size": size,
                        "fill": ORANGE, "color": "#FB8C00"})
    return out


def slide(fig, step_html, rules, extra_hl=(), lines=None, nums=None):
    en = plain(step_html)
    hl = hl_for(fig, en, extra_hl, nums)
    glow = glow_txt(fig, en, nums)
    if lines is None:
        r = reason(en, rules)
        parts = [plain(p) for p in step_html.split("<br>")]
        ms = []
        for p in ([parts[0], parts[-1]] if len(parts) > 1 else parts):
            m = maths_line(p)
            if m and m not in ms and (not r or m not in r[0]):
                ms.append(m)
        if not ms and len(parts) > 1:
            m = maths_line(en)
            ms = [m] if m else []
        lines = ([r[0]] if r else []) + ms + ([r[1]] if r else [])
        if not r and not (hl or glow):
            lines = []
    o = {}
    if hl:
        o["hl"] = hl
    if glow or lines:
        o["add"] = glow + ([box_item(fig, lines)] if lines else [])
    return o or None


def apply(data, rules, skip=lambda q: False):
    """Give every Guided Answers step of every question with a drawn picture its own thinking picture."""
    n = 0
    for s in data["sections"]:
        for q in s["questions"]:
            f = q.get("fig")
            if not f or f.get("img") or "items" not in f or q.get("slideFigs") or q.get("stepFigs") or skip(q):
                continue
            sf = [slide(f, st, rules) for st in q["steps"]]
            if any(sf):
                q["slideFigs"] = sf
                n += sum(1 for x in sf if x)
    return n


KEEP_WORDS = re.compile(r"\b(half of|so|then|and|of|cm|m|km|mm|ml|cm²|m²|cm³|m³|litres?|kg|g)\b", re.I)


def is_sum_only(st):
    """A step that is only a calculation carrying on from the step before ("8 × 6 = 48")."""
    t = plain(st)
    return bool(re.search(r"\d", t)) and not re.search(r"[A-Za-z]{2,}", KEEP_WORDS.sub(" ", t))


def merge_sums(data, most=3, skip=lambda q: False):
    """Put a calculation-only step on the same slide as the step before it (joined with <br>),
    so a slide never shows just "8 × 6 = 48" on its own.  At most `most` lines on one slide."""
    n = 0
    for s in data["sections"]:
        for q in s["questions"]:
            if q.get("stepFigs") or q.get("slideFigs") or q.get("stepAnswers") or skip(q):
                continue
            out = []
            for st in q["steps"]:
                if out and is_sum_only(st) and out[-1].count("<br>") < most - 1:
                    out[-1] = out[-1] + "<br>" + st
                    n += 1
                else:
                    out.append(st)
            q["steps"] = out
    return n


# Rules used by every unit: (regex on the step, English rule, Thai rule).  First match wins, so the
# special cases come first.  (?-i:...) = must match the capital letters exactly.
COMMON = [
    # angles (Unit 10)
    (r"trapezium.*(½|parallel sides)", "Trapezium = ½ × height × (top + bottom)", "สี่เหลี่ยมคางหมู = ½ × สูง × ผลบวกด้านคู่ขนาน"),
    (r"(parallel(?!ogram)|∥).*°", "Between parallel lines: the 2 angles add up to 180°", "มุมภายในระหว่างเส้นขนานรวมกันได้ 180°"),
    (r"straight line", "Angles on a straight line add up to 180°", "มุมบนเส้นตรงรวมกันได้ 180°"),
    (r"at (a|the) point|round a point|angles at point|360°", "Angles round a point add up to 360°", "มุมรอบจุดรวมกันได้ 360°"),
    (r"opposite angle|is opposite", "Opposite angles are equal", "มุมตรงข้ามมีขนาดเท่ากัน"),
    (r"isosceles|[A-Z]{2} = [A-Z]{2}, so", "2 equal sides, so 2 equal angles", "ด้านเท่ากัน 2 ด้าน มุมจึงเท่ากัน 2 มุม"),
    (r"equilateral", "Equilateral: every angle is 60°", "สามเหลี่ยมด้านเท่า: ทุกมุม 60°"),
    (r"pentagon|540°", "The angles of a pentagon add up to 540°", "มุมภายในรูปห้าเหลี่ยมรวมกันได้ 540°"),
    (r"hexagon.*120°|720°", "The angles of a hexagon add up to 720°", "มุมภายในรูปหกเหลี่ยมรวมกันได้ 720°"),
    (r"octagon.*135°|1,080°", "The angles of an octagon add up to 1,080°", "มุมภายในรูปแปดเหลี่ยมรวมกันได้ 1,080°"),
    (r"corner of the rectangle|right angle.*90°", "A rectangle corner is 90°", "มุมของสี่เหลี่ยมผืนผ้าเท่ากับ 90°"),
    (r"triangle.*180°|\bin (the )?(big )?triangle", "Angles in a triangle add up to 180°", "มุมในสามเหลี่ยมรวมกันได้ 180°"),
    # sides and lengths
    (r"same (tick )?mark", "Same marks = equal sides", "ขีดเหมือนกัน = ด้านยาวเท่ากัน"),
    (r"in cm:|× 100 =", "1 m = 100 cm", "1 ม. = 100 ซม."),
    (r"in met(er|re)s|÷ 100 =", "100 cm = 1 m", "100 ซม. = 1 ม."),
    # circles (Unit 11)
    (r"radius = .*÷ 2|half of the diameter", "Radius = half of the diameter", "รัศมี = ครึ่งหนึ่งของเส้นผ่านศูนย์กลาง"),
    (r"diameter\)|diameter = .*× 2|2 × radius", "Diameter = 2 × radius", "เส้นผ่านศูนย์กลาง = 2 × รัศมี"),
    (r"from O to the edge|radius is \d", "Radius: from the centre to the edge", "รัศมี: จากจุดศูนย์กลางถึงขอบวงกลม"),
    (r"right across through O|diameter is \d", "Diameter: right across through the centre", "เส้นผ่านศูนย์กลาง: ลากผ่านจุดศูนย์กลาง"),
    (r"turns?\b", "Distance = number of turns × circumference", "ระยะทาง = จำนวนรอบ × เส้นรอบวง"),
    (r"semicircle.*(area|π × r)|area of semicircle", "Semicircle = ½ of a circle", "ครึ่งวงกลม = ½ ของวงกลม"),
    (r"quarter|¼ ×", "Quarter circle = ¼ of a circle", "เสี้ยววงกลม = ¼ ของวงกลม"),
    (r"area of (the )?circle|π × r × r|× r × r|whole circle ≈", "Circle area = π × radius × radius", "พื้นที่วงกลม = π × รัศมี × รัศมี"),
    (r"circumference|distance round the circle|curved edge", "Circumference = π × diameter", "เส้นรอบวง = π × เส้นผ่านศูนย์กลาง"),
    # volume (Unit 12)
    (r"edge × edge × edge", "Cube volume = edge × edge × edge", "ปริมาตรลูกบาศก์ = ด้าน × ด้าน × ด้าน"),
    (r"volume ÷|÷ \(\d+ × \d+\)|÷ .*base area", "Height = volume ÷ base area", "ความสูง = ปริมาตร ÷ พื้นที่ฐาน"),
    (r"split .* into cuboids", "Split into cuboids, then add them", "แบ่งเป็นทรงสี่เหลี่ยมมุมฉาก แล้วนำมาบวกกัน"),
    (r"ℓ|litre|(?-i:\bml\b)", "1 ℓ = 1,000 cm³", "1 ลิตร = 1,000 ลบ.ซม."),
    (r"unit cube|cubic unit|cubes deep", "Volume = count the unit cubes", "ปริมาตร = นับลูกบาศก์หน่วย"),
    (r"⅔|⅓|¾|of \d[\d,]*:", "Fraction of an amount: ÷ bottom, × top", "เศษส่วนของจำนวน: ÷ ตัวส่วน แล้ว × ตัวเศษ"),
    (r"\d × [\d.]+ × [\d.]+.*(cm³|m³)|(tank|box|cuboid|container|aquarium|pool|capacity).*\d × [\d.]+ × \d", "Volume = length × width × height", "ปริมาตร = กว้าง × ยาว × สูง"),
    (r"(volume|part|middle|slab|tank|water).*\d+(\.\d+)? × \d+(\.\d+)? × \d", "Volume = length × width × height", "ปริมาตร = กว้าง × ยาว × สูง"),
    # areas
    (r"½ × base × height|triangle.*½ ×|^area = ½ × \d", "Triangle area = ½ × base × height", "พื้นที่สามเหลี่ยม = ½ × ฐาน × สูง"),
    (r"trapezium.*(½|parallel sides)", "Trapezium = ½ × height × (top + bottom)", "สี่เหลี่ยมคางหมู = ½ × สูง × ผลบวกด้านคู่ขนาน"),
    (r"parallelogram.*×", "Parallelogram area = base × height", "พื้นที่สี่เหลี่ยมด้านขนาน = ฐาน × สูง"),
    (r"(rhombus|kite).*½|diagonal", "Area = ½ × diagonal × diagonal", "พื้นที่ = ½ × เส้นทแยงมุม × เส้นทแยงมุม"),
    (r"1 × 1, 2 × 2", "Square numbers: 1 × 1, 2 × 2, 3 × 3, ...", "จำนวนกำลังสอง: 1 × 1, 2 × 2, 3 × 3, ..."),
    (r"\bsquares?\b.*\d+(\.\d+)? × \d", "Square area = side × side", "พื้นที่สี่เหลี่ยมจัตุรัส = ด้าน × ด้าน"),
    (r"\brectangle\b.*\d+(\.\d+)? × \d", "Rectangle area = length × width", "พื้นที่สี่เหลี่ยมผืนผ้า = กว้าง × ยาว"),
    (r"perimeter", "Perimeter = add all the sides", "ความยาวรอบรูป = ผลบวกความยาวทุกด้าน"),
    (r"shaded.*-|green = .*-|take away|subtract|left over", "Shaded part = whole - white part", "ส่วนที่แรเงา = ทั้งหมด - ส่วนสีขาว"),
    # data (Unit 14) and patterns (Unit 13)
    (r"÷ 360|of 360|360° ×|× 360", "A whole pie is 360°", "วงกลมทั้งวง = 360°"),
    (r"%|percent", "Percent = part ÷ total × 100", "ร้อยละ = ส่วน ÷ ทั้งหมด × 100"),
    (r"\brule\b", "Find the rule, then use it", "หากฎก่อน แล้วนำกฎไปใช้"),
    (r"each time|goes up by|goes down by|more each|the difference between", "Look at how it changes each time", "ดูว่าเปลี่ยนไปเท่าไรในแต่ละครั้ง"),
    (r"^difference|more needed|need .* more", "Difference = bigger - smaller", "ผลต่าง = จำนวนมาก - จำนวนน้อย"),
    (r"^total|^area = \d[\d,.]* \+|add the parts|capacity = .*\+|= \d[\d,.]* \+ \d[\d,.]* \+", "Total = add all the parts", "ทั้งหมด = นำทุกส่วนมาบวกกัน"),
    (r"= \d[\d,]* - \d", "Missing part = total - the parts we know", "ส่วนที่หายไป = ทั้งหมด - ส่วนที่รู้แล้ว"),
]

# Pie charts (Unit 14) come before the common rules.
PIE = [
    (r"%", "The whole pie = 100%", "วงกลมทั้งวง = 100%"),
    (r"right[- ]angle|quarter|¼|1/4", "A right-angle slice = ¼ of the pie", "ส่วนที่เป็นมุมฉาก = ¼ ของวงกลม"),
    (r"straight line|half|halves|½|1/2", "A straight line through the middle = ½ of the pie", "เส้นตรงผ่านจุดศูนย์กลาง = ½ ของวงกลม"),
    (r"/12", "The whole pie = 12/12 = 1", "วงกลมทั้งวง = 12/12 = 1"),
]
