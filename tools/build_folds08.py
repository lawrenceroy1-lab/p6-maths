"""Unit 8 Explore tab: every net from the Nets of Solids pages, ready to fold in 3D.
Writes content/extra08.json -> "8-2" -> "nets". Run from the project root:  python3 tools/build_folds08.py

Each face is [points, parent, fold angle in degrees, colour index, soft]. The site folds every face about the
edge it shares with its parent (js/explore.js). Before writing, this script folds every net the same way in 3D
and checks it: a good net must close up (every edge meets exactly one other edge), a wrong net must not.
"""
import json, math, runpy
D = runpy.run_path('tools/build_unit08.py')
ACOS = lambda x: math.degrees(math.acos(x))

def pts(items):
    return [it['p'] for it in items if it.get('t') == 'poly']

def ccw(p):
    return p if sum(a[0] * b[1] - a[1] * b[0] for a, b in zip(p, p[1:] + p[:1])) > 0 else p[::-1]

def norm(polys, size=4.2):
    """Scale and round so the flat net is about 4 units across (the site draws 74 px per unit)."""
    xs = [q[0] for p in polys for q in p]; ys = [q[1] for p in polys for q in p]
    k = size / max(max(xs) - min(xs), max(ys) - min(ys))
    return [[[round(q[0] * k, 4), round(q[1] * k, 4)] for q in p] for p in polys]

def same(a, b): return abs(a[0] - b[0]) < 1e-6 and abs(a[1] - b[1]) < 1e-6

def shared(A, B): return [a for a in A if any(same(a, b) for b in B)]

def dist_line(p, a, b):
    return abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / math.hypot(b[0] - a[0], b[1] - a[1])

def angle(P, C, mode):
    """Fold angle (degrees) for child face C hinged on parent face P = angle between their outward normals."""
    if mode == 'box': return 90
    if mode == 'prism': return 120 if len(P) == len(C) == 4 else 90
    if mode == 'tetra': return ACOS(-1 / 3)
    if mode == 'sqpyr': return 180 - ACOS(1 / math.sqrt(3)) if 4 in (len(P), len(C)) else ACOS(1 / 3)
    if mode == 'pyr':   # triangles on a regular base: tilt so the apex sits over the middle of the base
        a, b = shared(C, P)[:2]
        cen = [sum(q[0] for q in P) / len(P), sum(q[1] for q in P) / len(P)]
        apex = [q for q in C if not same(q, a) and not same(q, b)][0]
        return 180 - ACOS(dist_line(cen, a, b) / dist_line(apex, a, b))
    raise ValueError(mode)

def tree(polys, mode, root=0):
    """Breadth-first: each face hangs from a face it shares a whole edge with."""
    faces = {root: [polys[root], -1, 0]}; order = [root]; todo = [root]
    while todo:
        i = todo.pop(0)
        for j, p in enumerate(polys):
            if j in faces or len(shared(p, polys[i])) != 2: continue
            faces[j] = [p, i, angle(polys[i], p, mode)]; order.append(j); todo.append(j)
    assert len(faces) == len(polys), 'net is not joined up'
    idx = {old: new for new, old in enumerate(order)}
    return [[faces[o][0], idx[faces[o][1]] if faces[o][1] >= 0 else -1, round(faces[o][2], 4)] for o in order]

# ---- 3D fold, the same way js/explore.js does it ----
def sub(a, b): return [a[i] - b[i] for i in range(3)]
def rot(p, a, u, t):
    v = sub(p, a); c, s = math.cos(t), math.sin(t); d = sum(u[i] * v[i] for i in range(3))
    cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    return [a[i] + v[i] * c + cr[i] * s + u[i] * d * (1 - c) for i in range(3)]

def fold3d(F, t=1.0):
    base = [[[q[0], 0, q[1]] for q in f[0]] for f in F]
    out = []
    for i in range(len(F)):
        P = base[i]; j = i
        while F[j][1] >= 0:
            h = [[q[0], 0, q[1]] for q in shared(F[j][0], F[F[j][1]][0])]
            u = sub(h[1], h[0]); L = math.sqrt(sum(x * x for x in u)); u = [x / L for x in u]
            c = [sum(q[k] for q in base[j]) / len(base[j]) for k in range(3)]
            sign = 1 if rot(c, h[0], u, 0.1)[1] > 0 else -1
            P = [rot(q, h[0], u, sign * math.radians(F[j][2]) * t) for q in P]
            j = F[j][1]
        out.append(P)
    return out

def closes(F, tol=0.02):
    """Every folded edge must meet exactly one other edge (no gaps, no overlaps)."""
    E = [(p[k], p[(k + 1) % len(p)]) for p in fold3d(F) for k in range(len(p))]
    near = lambda a, b: max(abs(a[i] - b[i]) for i in range(3)) < tol
    for n, (a, b) in enumerate(E):
        m = sum(1 for k, (c, d) in enumerate(E) if k != n and ((near(a, c) and near(b, d)) or (near(a, d) and near(b, c))))
        if m != 1: return False
    return True

# ---- curved nets, made of thin strips so they can roll ----
N = 24
def ngon_on_edge(a, b, c, r):
    """Regular N-gon with centre c and radius r whose first two corners are a then b."""
    st = math.atan2(a[1] - c[1], a[0] - c[0]); step = 2 * math.pi / N
    for sg in (1, -1):
        q = [c[0] + r * math.cos(st + sg * step), c[1] + r * math.sin(st + sg * step)]
        if math.hypot(q[0] - b[0], q[1] - b[1]) < 1e-6 * max(1, r): break
    return [[c[0] + r * math.cos(st + sg * s * step), c[1] + r * math.sin(st + sg * s * step)] for s in range(N)]

def cylinder_net():
    # book p.58: rectangle 176 x 90 (176 = 2 x 22/7 x 28) with a circle on the top and bottom edge
    W, H = 176, 90; w = W / N; r = w / (2 * math.sin(math.pi / N))
    strips = [[[77 + k * w, 70], [77 + (k + 1) * w, 70], [77 + (k + 1) * w, 160], [77 + k * w, 160]] for k in range(N)]
    m = N // 2
    def cap(a, b, out):   # regular N-gon standing on edge a-b, on the side "out" (+1 below, -1 above)
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        return ngon_on_edge(a, b, [mx, my + out * r * math.cos(math.pi / N)], r)
    top = cap(strips[m][0], strips[m][1], -1); bot = cap(strips[m][3], strips[m][2], 1)
    polys = norm(strips + [top, bot]); top, bot = polys[N], polys[N + 1]
    # snap cap hinge points onto the strip corners so the hinge is exact
    S = polys[m]; top[0], top[1] = S[0], S[1]; bot[0], bot[1] = S[3], S[2]
    F = []
    order = [m] + [k for d in range(1, N) for k in (m - d, m + d) if 0 <= k < N]
    pos = {k: n for n, k in enumerate(order)}
    for k in order:
        par = -1 if k == m else pos[k + 1 if k < m else k - 1]
        F.append([polys[k], par, 0 if k == m else 360 / N, 0, 1])
    F.append([top, 0, 90, 1, 1]); F.append([bot, 0, 90, 1, 1])
    return F

def cone_net():
    # book p.58: fan of radius 130 and angle 360 x 36 / 130, base circle radius 36
    L, R = D['CONE_L'], D['CONE_R']; phi = math.radians(D['CONE_ANG']) / N
    O = [150, 200]; a0 = math.radians(90) - phi * N
    rim = [[O[0] + L * math.cos(a0 + k * phi), O[1] - L * math.sin(a0 + k * phi)] for k in range(N + 1)]
    tris = [[O, rim[k], rim[k + 1]] for k in range(N)]
    c = 2 * L * math.sin(phi / 2); rb = c / (2 * math.sin(math.pi / N)); Hh = math.sqrt(L * L - rb * rb)
    # target pyramid: outward normals of two neighbouring faces and of the base
    def face_n(k):
        p1 = [rb * math.cos(2 * math.pi * k / N), rb * math.sin(2 * math.pi * k / N), 0]
        p2 = [rb * math.cos(2 * math.pi * (k + 1) / N), rb * math.sin(2 * math.pi * (k + 1) / N), 0]
        ap = [0, 0, Hh]; u = sub(p2, p1); v = sub(ap, p1)
        n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; l = math.sqrt(sum(x * x for x in n))
        return [x / l for x in n]
    n0, n1 = face_n(0), face_n(1)
    tt = math.degrees(math.acos(sum(n0[i] * n1[i] for i in range(3))))   # face to face
    tb = math.degrees(math.acos(-n0[2]))                                   # face to base (base normal points down)
    m = N // 2
    a, b = rim[m + 1], rim[m]                     # base polygon stands on the outside of this rim edge
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; dx, dy = mx - O[0], my - O[1]; l = math.hypot(dx, dy)
    cen = [mx + dx / l * rb * math.cos(math.pi / N), my + dy / l * rb * math.cos(math.pi / N)]
    base = ngon_on_edge(b, a, cen, rb)
    polys = norm(tris + [base]); base = polys[N]
    for k in range(N - 1): polys[k + 1][1] = polys[k][2]     # neighbours share rim points exactly
    base[0], base[1] = polys[m][1], polys[m][2]
    order = [m] + [k for d in range(1, N) for k in (m - d, m + d) if 0 <= k < N]
    pos = {k: n for n, k in enumerate(order)}
    F = [[polys[k], -1 if k == m else pos[k + 1 if k < m else k - 1], 0 if k == m else tt, 0, 1] for k in order]
    F.append([base, 0, tb, 1, 1])
    return F

# ---- the nets, in book page order ----
def cells(c, g=1): return [[[x * g, y * g], [(x + 1) * g, y * g], [(x + 1) * g, (y + 1) * g], [x * g, (y + 1) * g]] for x, y in c]
def rects(rs): return [[[x, y], [x + w, y], [x + w, y + h], [x, y + h]] for x, y, w, h in rs]
def big_tetra():
    s, h = 50, 50 * math.sqrt(3) / 2; A, B, C = [230, 20], [330, 20], [280, 20 + 2 * h]
    ab, bc, ca = [280, 20], [305, 20 + h], [255, 20 + h]
    return [[ab, bc, ca], [A, ab, ca], [ab, B, bc], [ca, bc, C]]

SOLID = {'cube': ("cube", "ลูกบาศก์"), 'cuboid': ("cuboid", "ทรงสี่เหลี่ยมมุมฉาก"), 'prism': ("triangular prism", "ปริซึมสามเหลี่ยม"),
         'sqpyr': ("square pyramid", "พีระมิดฐานสี่เหลี่ยมจัตุรัส"), 'hexpyr': ("hexagonal pyramid", "พีระมิดฐานหกเหลี่ยม"),
         'tetra': ("triangular pyramid", "พีระมิดฐานสามเหลี่ยม"), 'cyl': ("cylinder", "ทรงกระบอก"), 'cone': ("cone", "กรวย")}
def ex2_net(place):
    """p.64 Exercise 2: the book's prism net (2 rectangles, 2 triangles) with the 3rd rectangle at place a, b or c.
    Drawn with equal-sided triangles so the folded prism is exact."""
    import math
    h = 40 * math.sqrt(3) / 2
    r1, r2 = [[110, 80], [220, 80], [220, 120], [110, 120]], [[110, 120], [220, 120], [220, 160], [110, 160]]
    tl, tr = [[110, 80], [110, 120], [110 - h, 100]], [[220, 120], [220, 160], [220 + h, 140]]
    if place == "a":   # on the slanted top edge of the left triangle, away from the triangle
        A, B = [110 - h, 100], [110, 80]
        ex, ey = B[0] - A[0], B[1] - A[1]
        nx, ny = ey / 40 * 110, -ex / 40 * 110          # outward (up and to the left)
        new = [A, B, [B[0] + nx, B[1] + ny], [A[0] + nx, A[1] + ny]]
    elif place == "b":  # on the short end of the top rectangle
        new = [[220, 80], [330, 80], [330, 120], [220, 120]]
    else:               # below the bottom rectangle
        new = [[110, 160], [220, 160], [220, 200], [110, 200]]
    return [r1, r2, tl, tr, new]


GROUPS = [
    ("Learn", "บทเรียน", [
        ("Cube", "ลูกบาศก์", 'cube', True, cells(D['cross']), 'box', 0),
        ("Cube 2", "ลูกบาศก์ 2", 'cube', True, cells(D['other_cube_nets'][0]), 'box', 0),
        ("Cube 3", "ลูกบาศก์ 3", 'cube', True, cells(D['other_cube_nets'][1]), 'box', 0),
        ("Cuboid", "ทรงสี่เหลี่ยมมุมฉาก", 'cuboid', True, pts(D['cuboid_net'](60, 10, 6, 2, 1, '')), 'box', 0),
        ("Prism", "ปริซึม", 'prism', True, pts(D['prism_net']), 'prism', 1),
        ("Square pyramid", "พีระมิดฐานสี่เหลี่ยม", 'sqpyr', True, pts(D['sq_pyr_net']), 'pyr', 0),
        ("Hexagonal pyramid", "พีระมิดฐานหกเหลี่ยม", 'hexpyr', True, pts(D['hex_pyr_net']), 'pyr', 6),
        ("Cylinder", "ทรงกระบอก", 'cyl', True, 'cyl', None, None),
        ("Cone", "กรวย", 'cone', True, 'cone', None, None)]),
    ("📖 p.60 Do and Learn 1", "📖 หน้า 60 ทำและเรียนรู้ 1", [(k, k, 'cuboid', ok, pts(D['f' + k]), 'box', 1) for k, ok in zip("EFGH", (True, False, False, False))]),
    ("📖 p.60 Do and Learn 2", "📖 หน้า 60 ทำและเรียนรู้ 2", [(k, k, 'prism', ok, pts(D['net' + k]), 'prism', 0) for k, ok in zip("PQRS", (True, True, False, False))]),
    ("📖 p.60 Do and Learn 3", "📖 หน้า 60 ทำและเรียนรู้ 3", [
        ("(a)", "(a)", 'sqpyr', True, pts(D['sqpyr_dl3a']), 'sqpyr', 0), ("(b)", "(b)", 'cone', True, 'cone', None, None),
        ("(c)", "(c)", 'cyl', True, 'cyl', None, None), ("(d)", "(d)", 'prism', True, pts(D['netDL3d']), 'prism', 0)]),
    ("📖 p.61 Exercise 1 (a)", "📖 หน้า 61 แบบฝึกหัด 1 (a)", [(str(k + 1), str(k + 1), 'cube', ok, cells(c), 'box', 0) for k, (c, ok) in enumerate(zip(D['cube_choices'], D['key_ticks']))]),
    ("📖 p.62 Exercise 1 (b)", "📖 หน้า 62 แบบฝึกหัด 1 (b)", [
        ("1", "1", 'tetra', True, pts(D['strip4']), 'tetra', 0), ("2", "2", 'tetra', True, big_tetra(), 'tetra', 0),
        ("3", "3", 'sqpyr', True, pts(D['sqnet']), 'pyr', 0), ("4", "4", 'tetra', False, pts(D['four_fan']), 'tetra', 0)]),
    ("📖 p.63 Exercise 1 (c)", "📖 หน้า 63 แบบฝึกหัด 1 (c)", [("Net", "รูปคลี่", 'cuboid', True, pts(D['net_c']), 'box', 1)]),
    ("📖 p.64 Exercise 2", "📖 หน้า 64 แบบฝึกหัด 2", [(k, k, 'prism', ok, ex2_net(k), 'prism', 0) for k, ok in (("a", True), ("b", False), ("c", True))]),
    ("📖 p.64 Exercise 3", "📖 หน้า 64 แบบฝึกหัด 3", [(p, p, 'cube', True, cells(D['blue'] + extra), 'box', 1) for p, extra in D['ex3']]),
    ("📖 p.66 Performance Task", "📖 หน้า 66 งานปฏิบัติ", [
        ("Given net", "รูปคลี่ที่ให้มา", 'cuboid', True, rects(D['PERF_GIVEN']), 'box', 1),
        ("Answer net", "รูปคลี่คำตอบ", 'cuboid', True, rects(D['PERF_ANSWER']), 'box', 0)]),
]
NOTE = {("📖 p.62 Exercise 1 (b)", "3"): ("It folds into a square pyramid, so it is NOT a triangular pyramid net.",
                                         "พับได้เป็นพีระมิดฐานสี่เหลี่ยม จึงไม่ใช่รูปคลี่ของพีระมิดฐานสามเหลี่ยม")}

out, seen = [], 0
for g_en, g_th, items in GROUPS:
    nets = []
    for en, th, solid, ok, polys, mode, root in items:
        if polys == 'cyl': F = cylinder_net()
        elif polys == 'cone': F = cone_net()
        else:
            F = [f + [i % 8, 0] for i, f in enumerate(tree(norm([ccw(p) for p in polys]), mode, root))]
        tol = 0.06 if (g_en, en) == ("Learn", "Prism") else 0.02   # book drawing: triangle sides 39.4, 39.4, 40
        assert closes(F, tol) == ok, (g_en, en, 'fold check failed')
        net = {"n": [en, th], "s": list(SOLID[solid]), "ok": ok, "faces": F}
        if (g_en, en) in NOTE: net["note"] = list(NOTE[(g_en, en)])
        nets.append(net); seen += 1
    out.append({"g": [g_en, g_th], "nets": nets})

# keep the hand-made file as it is: the nets go on one line right after "explore": "net"
import re
txt = open('content/extra08.json').read()
txt = re.sub(r'\n    "nets": .*', '', txt)
line = '    "nets": ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ','
txt = txt.replace('"explore": "net",', '"explore": "net",\n' + line, 1)
json.loads(txt)
open('content/extra08.json', 'w').write(txt)
print(f'PASS: {seen} nets written; each good net closes up in 3D and each wrong net does not.')
