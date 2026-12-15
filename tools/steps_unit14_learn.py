"""Unit 14 Learn examples (pie charts): step-by-step slides with the slice being talked about lit up (15 Dec 2026). Safe to run again.
Run from tools/: python3 steps_unit14_learn.py ; then from the repo root: python3 tools/renumber_thai.py 14 ; python3 tools/build_thai.py 14"""
import copy, json, math, os
from fractions import Fraction as Fr
from learnsteps import GLOW, DONE, ROOT, apply, check, fig, glow, step, txt

D = json.load(open(os.path.join(ROOT, "content", "unit14.json"), encoding="utf-8"))
OLD = {(s["id"], c["title"]): c for s in D["sections"] for c in s["learn"]}
cards = []


def roomy(f):
    """Make the picture tall enough for labels below the circle, so the box under it never covers them."""
    f = copy.deepcopy(f)
    low = max([it["at"][1] for it in f["items"] if it["t"] == "txt"] + [0])
    f["h"] = max(f["h"], int(low + 10))
    return f


def deg(f, k):
    it = f["items"][k]
    return it["a1"] - it["a0"]


def ALL(n, col=GLOW):
    return {k: col for k in range(n)}


# ---------------- The same pets in a pie chart ----------------
T = "The same pets in a pie chart"
base = roomy(OLD[("14-1", T)]["fig"])
check(round(deg(base, 3) / deg(base, 2), 6), 4.0)
cards.append(dict(sec="14-1", title=T, fig=base,
    html="<p>Here is the same pet data as a pie chart. Which pet has the biggest slice? Which has the smallest?</p>",
    steps=[
        ("The whole circle is <b>all</b> the students in the survey. Each slice is one pet.", step(base, fill=ALL(4), box=["Whole circle = all students", "วงกลมทั้งวง = นักเรียนทั้งหมด"])),
        ("Dog has the <b>biggest slice</b>: 40 students.", step(base, fill={3: GLOW}, box=["Biggest: Dog (40)", "ส่วนที่ใหญ่ที่สุด"])),
        ("Hamster has the <b>smallest slice</b>: 10 students.", step(base, fill={2: GLOW}, box=["Smallest: Hamster (10)", "ส่วนที่เล็กที่สุด"])),
        ("More students make a bigger slice. 40 ÷ 10 = 4, so the Dog slice is <b>4 times</b> as big as the Hamster slice.", step(base, fill={2: GLOW, 3: GLOW}, box=["40 ÷ 10 = 4", "ใหญ่กว่า 4 เท่า"])),
        ("<b>Answer</b><br>Biggest slice: <b>Dog</b> (40)<br>Smallest slice: <b>Hamster</b> (10)<br>More students = a bigger slice.", None),
    ]))

# ---------------- Class 6F T-shirts ----------------
T = "Class 6F T-shirts"
base = roomy(OLD[("14-1", T)]["fig"])
check(15 + 15 + 10, 40); check(Fr(10, 40), Fr(1, 4)); check(deg(base, 2), 90.0); check(deg(base, 0), deg(base, 1))
TABLE = '<table class="t"><tr><th>Color of T-shirt</th><th>Yellow</th><th>Green</th><th>Blue</th></tr><tr><td>Number of students</td><td>15</td><td>15</td><td>10</td></tr></table>'
cards.append(dict(sec="14-1", title=T, fig=base,
    html=TABLE + "<p>Class 6F made a pie chart of their T-shirt colors. Which slices are the same size? Which slice is smaller?</p>",
    steps=[
        ("Add all the students: 15 + 15 + 10 = <b>40</b>. The whole circle is 40 students.", step(base, fill=ALL(3), box=["15 + 15 + 10 = 40", "นักเรียนทั้งหมด"])),
        ("Yellow and Green both have <b>15</b>, so their slices are the <b>same size</b>.", step(base, fill={0: GLOW, 1: GLOW}, box=["Yellow = Green = 15", "ขนาดเท่ากัน"])),
        ("Blue has only <b>10</b>, so its slice is <b>smaller</b>. 10 out of 40 is 1/4: a quarter of the circle.", step(base, fill={2: GLOW}, box=["10 out of 40 = 1/4", "สีน้ำเงินเล็กกว่า"])),
        ("<b>Answer</b><br>Yellow and Green: <b>same size</b> (15 each)<br>Blue: <b>smaller</b> (10), a quarter of the circle", None),
    ]))

# ---------------- Tarts ----------------
T = "Tarts: pie charts with fractions"
base = roomy(OLD[("14-1", T)]["fig"])
check(Fr(1, 4) + Fr(1, 4) + Fr(1, 2), 1); check(deg(base, 0), 90.0); check(deg(base, 2), 180.0)
cards.append(dict(sec="14-1", title=T, fig=base,
    html="<p>The pie chart shows the tarts at a party. What fraction is each kind? Check that they make 1 whole.</p>",
    steps=[
        ("The whole circle is <b>1 whole</b>: all the tarts.", step(base, fill=ALL(3), box=["Whole circle = 1", "วงกลมทั้งวง = 1"])),
        ("Strawberry tarts are <b>1/4</b>. The little square means a quarter of the circle.", step(base, fill={0: GLOW}, box=["Strawberry = 1/4", "สตรอว์เบอร์รี"])),
        ("Chocolate tarts also have a little square: <b>1/4</b>.", step(base, fill={1: GLOW}, box=["Chocolate = 1/4", "ช็อกโกแลต"])),
        ("Pineapple tarts fill half the circle: <b>1/2</b>.", step(base, fill={2: GLOW}, box=["Pineapple = 1/2", "สับปะรด"])),
        ("Add them: 1/4 + 1/4 = 1/2, and 1/2 + 1/2 = <b>1</b> whole ✓", step(base, fill=ALL(3), box=["1/4 + 1/4 + 1/2 = 1", "รวมได้ 1"])),
        ("<b>Answer</b><br>Strawberry 1/4, chocolate 1/4, pineapple 1/2<br><b>1/4 + 1/4 + 1/2 = 1</b>", None),
    ]))

# ---------------- Janice ----------------
T = "Janice: pie charts with percentages"
base = roomy(OLD[("14-1", T)]["fig"])
check(100 - 40 - 20, 40); check(deg(base, 0), 144.0); check(deg(base, 1), 72.0); check(deg(base, 2), 144.0)
cards.append(dict(sec="14-1", title=T, fig=base,
    html="<p>Janice spent 40% of her pocket money on food and drinks and 20% on transport. She saved the rest. What percent did she save?</p>",
    steps=[
        ("The whole circle is <b>100%</b> of her pocket money.", step(base, fill=ALL(3), box=["Whole circle = 100%", "วงกลมทั้งวง = 100%"])),
        ("Food and drinks: <b>40%</b>.", step(base, fill={0: GLOW}, box=["Food and drinks = 40%", "อาหารและเครื่องดื่ม"])),
        ("Transport: <b>20%</b>.", step(base, fill={1: GLOW}, box=["Transport = 20%", "ค่าเดินทาง"])),
        ("Savings is the rest of the circle: 100% - 40% - 20% = <b>40%</b>.", step(base, fill={2: GLOW}, box=["100% - 40% - 20% = 40%", "เงินเก็บ"])),
        ("<b>Answer</b><br>Savings = 100% - 40% - 20% = <b>40%</b>", None),
    ]))

# ---------------- Burgers (a) and (b) ----------------
T = "Burgers (a) and (b)"
bb = roomy(OLD[("14-1", T)]["fig"])
check(deg(bb, 3), 90.0); check(deg(bb, 2), 90.0); check(750 * 4, 3000)
cards.append(dict(sec="14-1", title=T, fig=bb,
    html="<p>The pie chart shows the money made from selling burgers. Beef burgers made 750 baht.<br>(a) How much did cheese burgers make?<br>(b) How much was made in total?</p>",
    steps=[
        ("Beef burgers has the little square, so it is a <b>quarter</b> (1/4) of the circle. A quarter = <b>750 baht</b>.", step(bb, fill={3: GLOW}, box=["Beef = 1/4 = 750 baht", "เบอร์เกอร์เนื้อ"])),
        ("Cheese burgers also has a little square: another quarter. So cheese burgers made <b>750 baht</b>.", step(bb, fill={2: GLOW}, box=["Cheese = 1/4 = 750 baht", "เบอร์เกอร์ชีส"])),
        ("The whole circle is 4 quarters: 750 × 4 = <b>3,000 baht</b>.", step(bb, fill=ALL(4), box=["750 × 4 = 3,000 baht", "เงินทั้งหมด"])),
        ("<b>Answer</b><br>(a) Cheese burgers: <b>750 baht</b><br>(b) Total: 750 × 4 = <b>3,000 baht</b>", None),
    ]))

# ---------------- Burgers (c) and (d) (same pie chart) ----------------
T = "Burgers (c) and (d)"
check(Fr(1) - Fr(1, 4) - Fr(1, 4), Fr(1, 2)); check(750 * 2, 1500); check(1500 // 3, 500); check(500 * 2, 1000)
check(round(deg(bb, 0) / deg(bb, 1), 6), 2.0)
cards.append(dict(sec="14-1", title=T, fig=bb,
    html="<p>Use the same burger pie chart. Chicken burgers made twice as much as fish burgers.<br>(c) How much did chicken and fish burgers make together?<br>(d) How much did each one make?</p>",
    steps=[
        ("Beef and cheese are 2 quarters. Chicken + fish is the rest: 1 - 1/4 - 1/4 = <b>1/2</b> of the circle.", step(bb, fill={0: GLOW, 1: GLOW}, box=["1 - 1/4 - 1/4 = 1/2", "ไก่ + ปลา"])),
        ("1/2 is 2 quarters: 750 × 2 = <b>1,500 baht</b>.", step(bb, fill={0: GLOW, 1: GLOW}, box=["750 × 2 = 1,500 baht", "ไก่ + ปลา"])),
        ("Chicken is twice fish. Fish = 1 unit and chicken = 2 units, so <b>3 units</b> = 1,500 baht.", step(bb, fill={0: GLOW, 1: GLOW}, box=["3 units = 1,500 baht", "แบ่งเป็นหน่วย"])),
        ("1 unit = 1,500 ÷ 3 = <b>500 baht</b>. That is fish.", step(bb, fill={1: GLOW}, box=["Fish = 1,500 ÷ 3 = 500 baht", "เบอร์เกอร์ปลา"])),
        ("Chicken = 2 units = 500 × 2 = <b>1,000 baht</b>.", step(bb, fill={0: GLOW}, box=["Chicken = 500 × 2 = 1,000 baht", "เบอร์เกอร์ไก่"])),
        ("<b>Answer</b><br>(c) Chicken + fish = 750 × 2 = <b>1,500 baht</b><br>(d) Fish: 1,500 ÷ 3 = <b>500 baht</b><br>Chicken: 500 × 2 = <b>1,000 baht</b>", None),
    ]))

# ---------------- Units in a pie chart (Mary) ----------------
T = "Units in a pie chart"
base = roomy(OLD[("14-ch", T)]["fig"])
check(Fr(1, 3), Fr(4, 12)); check(Fr(4, 12) + Fr(2, 12) + Fr(1, 12), Fr(7, 12)); check(1 - Fr(7, 12), Fr(5, 12)); check(5 * 60, 300)
check(deg(base, 3), 150.0)
cards.append(dict(sec="14-ch", title=T, fig=base,
    html="<p>The pie chart shows how Mary spent her pocket money. She spent 60 baht on food. What fraction did she spend on clothes? How much money was that?</p>",
    steps=[
        ("Books is 1/3. Make it twelfths like the others: 1/3 = <b>4/12</b>.", step(base, fill={0: GLOW}, box=["Books: 1/3 = 4/12", "หนังสือ"])),
        ("Transport is <b>2/12</b> and food is <b>1/12</b>.", step(base, fill={1: GLOW, 2: GLOW}, box=["Transport 2/12, Food 1/12", "ค่าเดินทางและอาหาร"])),
        ("Add the 3 slices: 4/12 + 2/12 + 1/12 = <b>7/12</b>.", step(base, fill={0: GLOW, 1: GLOW, 2: GLOW}, box=["4/12 + 2/12 + 1/12 = 7/12", "รวมสามส่วน"])),
        ("Clothes is the rest of the circle: 12/12 - 7/12 = <b>5/12</b>.", step(base, fill={3: GLOW}, box=["12/12 - 7/12 = 5/12", "เสื้อผ้า"])),
        ("Food is 1/12 = 1 unit = 60 baht. Clothes is 5 units: 5 × 60 = <b>300 baht</b>.", step(base, fill={2: GLOW, 3: GLOW}, box=["5 × 60 = 300 baht", "เงินค่าเสื้อผ้า"])),
        ("<b>Answer</b><br>Books 1/3 = 4/12<br>Clothes = 12/12 - 7/12 = <b>5/12</b><br>Clothes = 5 × 60 = <b>300 baht</b>", None),
    ]))

# ---------------- Vertically opposite slices ----------------
T = "Vertically opposite slices"
base = roomy(OLD[("14-ch", T)]["fig"])
C, R = [130, 118], 100
def rim(a):
    return [round(C[0] + R * math.cos(math.radians(a)), 1), round(C[1] + R * math.sin(math.radians(a)), 1)]
L1, L2 = glow(rim(62), rim(242)), glow(rim(99.5), rim(279.5))
for k in (L1, L2):
    k["keep"] = True
sizes = [deg(base, k) for k in range(6)]  # Pineapples, Oranges, Apples, Pears, Mangoes, Papayas
check(sizes[0], sizes[2]); check(sizes[4], 90.0)
check(50 + 40 + 30, 120); check(120 * 3, 360); check(360 - 50 - 50 - 30 - 40, 190)
check(round(sizes[1] / sizes[0] * 50, 6), 190.0); check(round(sizes[3] / sizes[0] * 50, 6), 40.0); check(round(sizes[5] / sizes[0] * 50, 6), 30.0)
cards.append(dict(sec="14-ch", title=T, fig=base,
    html="<p>The pie chart shows numbers of fruits. Pineapples = 50, Pears = 40 and Papayas = 30. Mangoes has a little square. Find Apples and Oranges.</p>",
    steps=[
        ("Two straight lines cross at the centre. Each one goes right through the middle of the circle.", step(base, add=[L1, L2], box=["2 straight lines cross", "เส้นตรง 2 เส้นตัดกัน"])),
        ("Apples and Pineapples are <b>opposite</b> each other, between the same 2 lines. Opposite angles are equal, so the slices are equal.", step(base, fill={0: GLOW, 2: GLOW}, box=["Apples = Pineapples", "มุมตรงข้ามเท่ากัน"])),
        ("Pineapples = 50, so Apples = <b>50</b>.", step(base, fill={2: GLOW}, box=["Apples = 50", "แอปเปิล = 50"])),
        ("Mangoes has the little square, so it is a <b>quarter</b>. The orange line cuts the circle in half: Apples, Pears, Mangoes and Papayas are on one side. So Apples + Pears + Papayas make the other quarter: 50 + 40 + 30 = <b>120</b>.", step(base, add=[L1], fill={2: GLOW, 3: GLOW, 5: GLOW}, box=["1 quarter = 50 + 40 + 30 = 120", "หนึ่งในสี่ = 120"])),
        ("Everything except Mangoes is 3 quarters: 120 × 3 = <b>360</b>.<br>Oranges = 360 - 50 - 50 - 30 - 40 = <b>190</b>", step(base, fill={1: GLOW}, box=["360 - 50 - 50 - 30 - 40 = 190", "ส้ม = 190"])),
        ("<b>Answer</b><br>Apples = Pineapples = <b>50</b> (opposite slices)<br>3 quarters = 120 × 3 = 360<br>Oranges = 360 - 50 - 50 - 30 - 40 = <b>190</b>", None),
    ]))

# ---------------- Math in Real Life: food waste (picture added) ----------------
T = "Math in Real Life: food waste"
check(100 - 90, 10)
PC = [122, 110]
base = fig({}, [
    {"t": "sector", "c": PC, "r": 92, "a0": -90, "a1": 234, "fill": "#FFE0B2"},
    {"t": "sector", "c": PC, "r": 92, "a0": 234, "a1": 270, "fill": "#BBDEFB"},
    txt(130, 120, "Waste of", 14, "#1f2a44"), txt(130, 138, "money 90%", 14, "#1f2a44"),
    txt(52, 16, "Other 10%", 13, "#1f2a44")], 244, 214)
cards.append(dict(sec="14-ch", title=T, fig=base,
    html="<p>A survey asked 1,016 people about food waste. 90% feel it is a waste of money to throw food away. Show this in a pie chart. Then make your own.</p>",
    steps=[
        ("All 1,016 people who answered make the whole circle: <b>100%</b>.", step(base, fill={0: GLOW, 1: GLOW}, box=["Whole circle = 100%", "ทุกคนที่ตอบ"])),
        ("<b>90%</b> feel throwing food away is a waste of money. That is almost the whole circle.", step(base, fill={0: GLOW}, box=["Waste of money = 90%", "เสียเงินเปล่า"])),
        ("The rest gave a different answer: 100% - 90% = <b>10%</b>, a thin slice.", step(base, fill={1: GLOW}, box=["100% - 90% = 10%", "คำตอบอื่น"])),
        ("Your turn: work in groups. Ask your class a question about food waste, count the answers and draw a slice for each answer. Bigger answers get bigger slices.", step(base, box=["Ask, count, draw", "ถาม นับ วาด"])),
        ("<b>Answer</b><br>Waste of money: <b>90%</b><br>Other answers: 100% - 90% = <b>10%</b>", None),
    ]))

apply("14", cards)
