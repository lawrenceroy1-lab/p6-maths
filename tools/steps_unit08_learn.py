"""Unit 8 Learn examples (3D shapes and nets): step-by-step slides, the face being talked about lights up (15 Dec 2026).
Safe to run again. Run from tools/: python3 steps_unit08_learn.py ; then from the repo root:
python3 tools/renumber_thai.py 08 ; python3 tools/build_thai.py 08 ; python3 tools/check_unit.py 08
The "Objects that are ..." cards are naming cards with no working, so they keep no steps."""
import json, os
from learnsteps import GLOW, DONE, ROOT, apply, check, fig, glow, seg, step, txt

D = json.load(open(os.path.join(ROOT, "content", "unit08.json"), encoding="utf-8"))
OLD = {(s["id"], c["title"]): c for s in D["sections"] for c in s["learn"]}
cards = []
INK = "#1f2a44"


def G(a, b, keep=False):
    g = glow(a, b)
    if keep:
        g["keep"] = True
    return g


def lab(x, y, s, size=11):
    return txt(x, y, s, size, INK)


def ALL(idx, col=GLOW):
    return {k: col for k in idx}


# ---------------- Naming pyramids ----------------
T = "Naming pyramids"
base = OLD[("8-1", T)]["fig"]
SB = [G([70, 200], [230, 200]), G([230, 200], [270, 165]), G([270, 165], [110, 165], True), G([110, 165], [70, 200], True)]
cards.append(dict(sec="8-1", title=T,
    html="<p>How do we name a pyramid? Look at this pyramid. What is its name? What if the base is a triangle?</p>",
    steps=[
        ("Find the <b>base</b>: the face at the bottom. Here it is a <b>square</b> with 4 sides (the back 2 sides are dashed).", step(base, hl=SB, box=["Base = square (4 sides)", "ฐานเป็นสี่เหลี่ยมจัตุรัส"])),
        ("The other faces are <b>triangles</b>. They all meet at the top <b>vertex</b>. One triangle stands on each side of the base, so there are <b>4</b> triangles (2 are at the back).", step(base, fill={0: GLOW, 1: GLOW}, box=["4 sides → 4 triangle faces", "หน้าสามเหลี่ยม 4 หน้า"])),
        ("The base gives the name. A square base makes a <b>square pyramid</b>.", step(base, hl=SB, fill={0: DONE, 1: DONE}, box=["Square base → square pyramid", "พีระมิดฐานสี่เหลี่ยมจัตุรัส"])),
        ("If the base is a <b>triangle</b>, it has 3 sides, so there are <b>3</b> other triangle faces. That is a <b>triangular pyramid</b>.", None),
        ("<b>Answer</b><br>Square base → <b>square pyramid</b> (4 triangle faces)<br>Triangle base → <b>triangular pyramid</b> (3 other triangle faces)", None),
    ]))

# ---------------- A triangular prism ----------------
T = "A triangular prism"
base = OLD[("8-1", T)]["fig"]
BACK = [G([170.0, 102.5], [280.0, 102.5], True), G([225.0, 2.5], [170.0, 102.5], True)]
check(2 + 3, 5)
cards.append(dict(sec="8-1", title=T,
    html="<p>Look at this prism. What shape are its faces? How many faces does it have?</p>",
    steps=[
        ("The <b>2 end faces</b> are triangles: one at the front and one at the back (dashed lines). They are the same size.", step(base, hl=BACK, fill={1: GLOW}, box=["2 triangle end faces", "หน้าปลายเป็นสามเหลี่ยม 2 หน้า"])),
        ("The faces between the ends are <b>rectangles</b>. You can see 1 at the top. 2 more are at the bottom and the back (dashed lines). That is <b>3</b> rectangles.", step(base, hl=[G([50, 170], [170.0, 102.5], True)], fill={0: GLOW}, box=["3 rectangle faces", "หน้าสี่เหลี่ยมผืนผ้า 3 หน้า"])),
        ("Add them: 2 triangles + 3 rectangles = <b>5</b> faces.", step(base, hl=BACK, fill={0: GLOW, 1: GLOW}, box=["2 + 3 = 5 faces", "รวม 5 หน้า"])),
        ("<b>Answer</b><br>2 triangle end faces and 3 rectangle faces: <b>5</b> faces<br>A Toblerone box is a <b>triangular prism</b>.", None),
    ]))

# ---------------- A net of a cube ----------------
T = "A net of a cube"
base = OLD[("8-2", T)]["fig"]
C = {0: (100, 54, "back"), 1: (60, 94, "left"), 2: (100, 94, "bottom"), 3: (140, 94, "right"), 4: (180, 94, "top"), 5: (100, 134, "front")}
def L(ks):
    return [lab(C[k][0], C[k][1], C[k][2], 10) for k in ks]
cards.append(dict(sec="8-2", title=T,
    html="<p>Here is a cross shape made of squares. Can it fold into a cube? Which square becomes which face?</p>",
    steps=[
        ("Count the squares: there are <b>6</b>. A cube has 6 faces, so the count is right.", step(base, fill=ALL(range(6)), box=["6 squares = 6 faces", "สี่เหลี่ยม 6 รูป = 6 หน้า"])),
        ("Pick the middle square as the <b>bottom</b>.", step(base, fill={2: GLOW}, add=L([2]), box=["Bottom", "ฐานด้านล่าง"])),
        ("Fold up the <b>4</b> squares that touch it: they become the back, left, right and front.", step(base, fill={2: DONE, 0: GLOW, 1: GLOW, 3: GLOW, 5: GLOW}, add=L([2, 0, 1, 3, 5]), box=["4 sides fold up", "พับขึ้น 4 ด้าน"])),
        ("The last square is joined to the right side. It folds over the top like a <b>lid</b>.", step(base, fill={2: DONE, 0: DONE, 1: DONE, 3: DONE, 5: DONE, 4: GLOW}, add=L(range(6)), box=["Top (lid)", "ฝาด้านบน"])),
        ("<b>Answer</b><br>6 squares → 6 different faces<br>The cross folds into a <b>cube</b>.", None),
    ]))

# ---------------- Is it a cube net? Try it! ----------------
T = "Is it a cube net? Try it!"
base = OLD[("8-2", T)]["fig"]
S = 52
def big(cells, colour, names, lit, done, box):
    """One net drawn bigger, with the face name on each folded square."""
    xs = [c[0] for c in cells]; ys = [c[1] for c in cells]
    ox = (320 - (max(xs) + 1) * S) / 2; oy = 10
    items = []
    for k, (cx, cy) in enumerate(cells):
        x, y = ox + cx * S, oy + cy * S
        col = GLOW if k in lit else DONE if k in done else colour
        items.append({"t": "poly", "p": [[x, y], [x + S, y], [x + S, y + S], [x, y + S]], "fill": col})
    for k, (cx, cy) in enumerate(cells):
        if k in lit or k in done:
            items.append(lab(ox + cx * S + S / 2, oy + cy * S + S / 2 + 4, names[k], 12))
    return step(fig({}, items, 320, int(oy + (max(ys) + 1) * S + 10)), box=box)
OR = [(0, 0), (0, 1), (1, 1), (2, 1), (3, 1), (3, 2)]
ORN = ["back", "left", "bottom", "right", "top", "front"]
GR = [(0, 0), (1, 0), (1, 1), (2, 1), (2, 2), (3, 2)]
GRN = ["left", "back", "bottom", "right", "front", "top"]
check(len(set(ORN)), 6); check(len(set(GRN)), 6)
cards.append(dict(sec="8-2", title=T,
    html="<p>Look at the orange net and the green net. Is each one a net of a cube? Imagine folding it.</p>",
    steps=[
        ("Orange net. Pick one square as the <b>bottom</b>.", big(OR, "#FFE0B2", ORN, {2}, set(), ["Orange: bottom", "สีส้ม: ฐานด้านล่าง"])),
        ("Fold up the squares around it. They become the left and right sides. The square above the left side becomes the back.", big(OR, "#FFE0B2", ORN, {0, 1, 3}, {2}, ["Left, right, back", "ซ้าย ขวา หลัง"])),
        ("The square next to the right side folds over the <b>top</b>. The last square hangs down from the top and becomes the <b>front</b>.", big(OR, "#FFE0B2", ORN, {4, 5}, {0, 1, 2, 3}, ["Top and front", "บนและหน้า"])),
        ("Every square lands on a <b>different</b> face: 6 faces ✓ The orange shape <b>is</b> a net of a cube.", big(OR, "#FFE0B2", ORN, set(range(6)), set(), ["Orange: yes ✓", "สีส้ม: เป็นรูปคลี่ ✓"])),
        ("Green net. Do the same: bottom, then fold up. Each square again lands on a <b>different</b> face ✓ The green shape <b>is</b> a net of a cube too.", big(GR, "#C8E6C9", GRN, set(range(6)), set(), ["Green: yes ✓", "สีเขียว: เป็นรูปคลี่ ✓"])),
        ("Watch out: a row of 4 squares with 2 squares on the <b>same side</b> never works. 2 squares want to be the same face.", None),
        ("<b>Answer</b><br>Orange: <b>yes</b>, a net of a cube<br>Green: <b>yes</b>, a net of a cube<br>If 2 squares land on the same face, it is <b>not</b> a net.", None),
    ]))

# ---------------- Check the pairs ----------------
T = "Check the pairs"
base = OLD[("8-2", T)]["fig"]
cards.append(dict(sec="8-2", title=T,
    html="<p>Is this a net of a cuboid? Check that the rectangles come in matching pairs.</p>",
    steps=[
        ("Find the 2 <b>long, wide</b> rectangles. They are the same size. They become the <b>top</b> and the <b>bottom</b>.", step(base, fill={0: GLOW, 3: GLOW}, box=["Pair 1: top and bottom", "คู่ที่ 1: บนและล่าง"])),
        ("Find the 2 <b>long, thin</b> rectangles. Same size ✓ They become the <b>front</b> and the <b>back</b>.", step(base, fill={0: DONE, 3: DONE, 1: GLOW, 2: GLOW}, box=["Pair 2: front and back", "คู่ที่ 2: หน้าและหลัง"])),
        ("Find the 2 <b>small</b> rectangles. Same size ✓ They become the 2 <b>ends</b>.", step(base, fill={0: DONE, 3: DONE, 1: DONE, 2: DONE, 4: GLOW, 5: GLOW}, box=["Pair 3: the 2 ends", "คู่ที่ 3: ปลาย 2 ด้าน"])),
        ("<b>3</b> matching pairs = 6 faces, like a cuboid. So the net folds into a <b>cuboid</b>.", step(base, fill=ALL(range(6)), box=["3 pairs ✓ cuboid", "3 คู่ ✓ ทรงสี่เหลี่ยมมุมฉาก"])),
        ("<b>Answer</b><br>3 matching pairs ✓<br>It folds into a <b>cuboid</b>.", None),
    ]))

# ---------------- A net of a triangular prism ----------------
T = "A net of a triangular prism"
base = OLD[("8-2", T)]["fig"]
check(3 + 2, 5)
cards.append(dict(sec="8-2", title=T,
    html="<p>What solid does this net make? Look at the shapes.</p>",
    steps=[
        ("There are <b>3 rectangles</b> in a strip. Fold the strip round into a tube. The hole at each end is a triangle.", step(base, fill={0: GLOW, 1: GLOW, 2: GLOW}, box=["3 rectangles make a tube", "สี่เหลี่ยมผืนผ้า 3 รูป"])),
        ("There is <b>1 triangle</b> on the left and <b>1 triangle</b> on the right. Fold them in to close the 2 ends.", step(base, fill={0: DONE, 1: DONE, 2: DONE, 3: GLOW, 4: GLOW}, box=["2 triangles close the ends", "สามเหลี่ยม 2 รูปปิดปลาย"])),
        ("3 rectangles + 2 triangles = <b>5</b> faces. 2 triangle ends and 3 rectangles: that is a <b>triangular prism</b>.", step(base, fill=ALL(range(5)), box=["3 + 2 = 5 faces", "รวม 5 หน้า"])),
        ("<b>Answer</b><br>3 rectangles + 2 triangles = 5 faces<br>The net makes a <b>triangular prism</b>.", None),
    ]))

# ---------------- A hexagonal pyramid ----------------
T = "A hexagonal pyramid"
base = OLD[("8-2", T)]["fig"]
check(1 + 6, 7)
cards.append(dict(sec="8-2", title=T,
    html="<p>What solid does this net make? How many triangles are there?</p>",
    steps=[
        ("The shape in the middle is the <b>base</b>. It is a <b>hexagon</b>: 6 sides.", step(base, fill={6: GLOW}, box=["Base = hexagon (6 sides)", "ฐานเป็นรูปหกเหลี่ยม"])),
        ("There is <b>1 triangle</b> on each side of the hexagon, so there are <b>6 triangles</b>.", step(base, fill={6: DONE, 0: GLOW, 1: GLOW, 2: GLOW, 3: GLOW, 4: GLOW, 5: GLOW}, box=["6 sides → 6 triangles", "สามเหลี่ยม 6 รูป"])),
        ("Fold the 6 triangles up. Their tips meet at one point at the top: the <b>vertex</b>.", step(base, fill=ALL(range(7)), box=["Tips meet at the top", "ยอดมาพบกันด้านบน"])),
        ("<b>Answer</b><br>1 hexagon base + 6 triangles = 7 faces<br>The net makes a <b>hexagonal pyramid</b>.", None),
    ]))

# ---------------- A net of a cone ----------------
T = "A net of a cone"
base = OLD[("8-2", T)]["fig"]
cards.append(dict(sec="8-2", title=T,
    html="<p>What solid does this net make? What does each part become?</p>",
    steps=[
        ("The <b>fan shape</b> rolls up like a party hat. It becomes the <b>curved face</b>.", step(base, fill={0: GLOW}, box=["Fan shape = curved face", "รูปพัด = ผิวโค้ง"])),
        ("The <b>circle</b> is the <b>base</b>. It closes the bottom.", step(base, fill={0: DONE, 1: GLOW}, box=["Circle = base", "วงกลม = ฐาน"])),
        ("1 curved face + 1 circle base, with a point at the top: that is a <b>cone</b>.", step(base, fill={0: GLOW, 1: GLOW}, box=["Curved face + circle = cone", "กรวย"])),
        ("<b>Answer</b><br>Fan shape = curved face, circle = base<br>The net makes a <b>cone</b>.", None),
    ]))

# ---------------- Volume of a cuboid (picture added) ----------------
T = "Volume of a cuboid (from Unit 12 ideas)"
u = 30
A, B, Cc, Dd = [60, 190], [120, 190], [120, 70], [60, 70]
dx, dy = 54, -36  # 3 cm going back
Bb, Cb, Db, Ab = [B[0] + dx, B[1] + dy], [Cc[0] + dx, Cc[1] + dy], [Dd[0] + dx, Dd[1] + dy], [A[0] + dx, A[1] + dy]
grid = [seg([90, 70], [90, 190], color="#90A4AE", width=1)] + [seg([60, y], [120, y], color="#90A4AE", width=1) for y in (100, 130, 160)]
grid += [seg([120 + dx * t / 3, 190 + dy * t / 3], [120 + dx * t / 3, 70 + dy * t / 3], color="#90A4AE", width=1) for t in (1, 2)]
grid += [seg([120, y], [120 + dx, y + dy], color="#90A4AE", width=1) for y in (100, 130, 160)]
grid += [seg([90, 70], [90 + dx, 70 + dy], color="#90A4AE", width=1)] + [seg([60 + dx * t / 3, 70 + dy * t / 3], [120 + dx * t / 3, 70 + dy * t / 3], color="#90A4AE", width=1) for t in (1, 2)]
base = fig({}, [
    {"t": "poly", "p": [A, B, Cc, Dd], "fill": "#BBDEFB"},
    {"t": "poly", "p": [Dd, Cc, Cb, Db], "fill": "#E3F2FD"},
    {"t": "poly", "p": [B, Bb, Cb, Cc], "fill": "#90CAF9"},
    *grid,
    seg(A, Ab, dash=True, width=1.5), seg(Ab, Bb, dash=True, width=1.5), seg(Ab, Db, dash=True, width=1.5),
    txt(90, 208, "2 cm", 14, INK), txt(26, 134, "4 cm", 14, INK), txt(170, 182, "3 cm", 14, INK)], 230, 214)
check(2 * 3 * 4, 24); check(2 * 3, 6); check(6 * 4, 24)
cards.append(dict(sec="8-2", title=T, fig=base,
    html="<p>Volume = Length × Width × Height. Find the volume of a box 2 cm long, 3 cm wide and 4 cm high.</p>",
    steps=[
        ("<b>Length</b> = 2 cm (along the bottom of the front).", step(base, hl=[G(A, B)], box=["Length = 2 cm", "ความยาว = 2 ซม."])),
        ("<b>Width</b> = 3 cm (going back).", step(base, hl=[G(B, Bb)], box=["Width = 3 cm", "ความกว้าง = 3 ซม."])),
        ("<b>Height</b> = 4 cm (going up).", step(base, hl=[G(B, Cc)], box=["Height = 4 cm", "ความสูง = 4 ซม."])),
        ("Multiply: Volume = 2 × 3 × 4 = <b>24 cm³</b>.", step(base, fill={0: GLOW, 1: GLOW, 2: GLOW}, box=["2 × 3 × 4 = 24 cm³", "ปริมาตร"])),
        ("Check with cubes: the top layer has 2 × 3 = 6 cubes. There are 4 layers: 6 × 4 = 24 ✓", step(base, fill={1: GLOW}, box=["6 × 4 = 24 ✓", "ตรวจด้วยลูกบาศก์"])),
        ("<b>Answer</b><br>Volume = 2 × 3 × 4 = <b>24 cm³</b>", None),
    ]))

apply("08", cards)
