"""Builds content/unit08.json for Unit 8: 3D Shapes (book pages 47 to 70).

Checks: every cube net is tested by "rolling" a cube over it, face counts of
nets are compared with the solid, F + V - E and the volume are calculated.
Run:  python3 tools/build_unit08.py
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from geo import check, PROBLEMS  # noqa: E402

ORANGE, YELLOW, GREEN, BLUE, PINK, PURPLE = "#FFE0B2", "#FFF59D", "#C8E6C9", "#BBDEFB", "#F8BBD0", "#D1C4E9"
LINE = "#1f2a44"


def Q(label, page, q, hint, steps, answer, why, fig=None):
    return {"label": label, "page": page, "q": q, "fig": fig, "hint": hint, "steps": steps, "answer": answer, "why": why}


def L(tag, title, html, fig=None, page=None):
    return {"tag": tag, "title": title, "html": html, "fig": fig, "page": page}


def F(items, w=320, h=230):
    return {"w": w, "h": h, "pts": {}, "items": items}


def txt(x, y, s, size=16, bold=True, color=None):
    d = {"t": "txt", "at": [x, y], "s": s, "size": size, "bold": bold}
    if color:
        d["color"] = color
    return d


def seg(a, b, dash=False, width=None):
    d = {"t": "seg", "p": [a, b]}
    if dash:
        d["dash"] = True
    if width:
        d["width"] = width
    return d


def poly(pts, fill):
    return {"t": "poly", "p": [list(p) for p in pts], "fill": fill}


# ------------------------------------------------------------------
# Solid drawings (oblique view)
# ------------------------------------------------------------------
def cuboid(x, y, w, h, d, fill, hidden=True):
    """Front face top-left (x, y), width w, height h, depth offset d."""
    dx, dy = d * 0.7, -d * 0.6
    A, B, C, D = [x, y], [x + w, y], [x + w, y + h], [x, y + h]
    items = [poly([A, B, C, D], fill),
             poly([A, [A[0] + dx, A[1] + dy], [B[0] + dx, B[1] + dy], B], fill),
             poly([B, [B[0] + dx, B[1] + dy], [C[0] + dx, C[1] + dy], C], fill)]
    if hidden:
        H = [D[0] + dx, D[1] + dy]
        items += [seg(H, [A[0] + dx, A[1] + dy], True, 1.5), seg(H, [C[0] + dx, C[1] + dy], True, 1.5), seg(H, D, True, 1.5)]
    return items


def cylinder(cx, top, rx, ry, h, fill):
    # The side is filled with no outline, then only its 2 straight sides are drawn:
    # a cylinder has no straight line across its round bottom.
    side = dict(poly([[cx - rx, top], [cx + rx, top], [cx + rx, top + h], [cx - rx, top + h]], fill), color="none")
    return [{"t": "ell", "c": [cx, top + h], "rx": rx, "ry": ry, "fill": fill}, side,
            {"t": "seg", "p": [[cx - rx, top], [cx - rx, top + h]]}, {"t": "seg", "p": [[cx + rx, top], [cx + rx, top + h]]},
            {"t": "ell", "c": [cx, top + h], "rx": rx, "ry": ry, "half": "front"},
            {"t": "ell", "c": [cx, top + h], "rx": rx, "ry": ry, "half": "back", "dash": True},
            {"t": "ell", "c": [cx, top], "rx": rx, "ry": ry, "fill": fill}]


def cone(cx, apex_y, base_y, rx, ry, fill, flip=False):
    if flip:  # point down (ice cream)
        return [poly([[cx - rx, base_y], [cx + rx, base_y], [cx, apex_y]], fill),
                {"t": "ell", "c": [cx, base_y], "rx": rx, "ry": ry, "fill": fill}]
    # Filled with no outline, then the 2 slant sides: no straight line across the round base.
    return [dict(poly([[cx - rx, base_y], [cx, apex_y], [cx + rx, base_y]], fill), color="none"),
            {"t": "ell", "c": [cx, base_y], "rx": rx, "ry": ry, "half": "front", "fill": fill},
            {"t": "seg", "p": [[cx - rx, base_y], [cx, apex_y]]}, {"t": "seg", "p": [[cx + rx, base_y], [cx, apex_y]]},
            {"t": "ell", "c": [cx, base_y], "rx": rx, "ry": ry, "half": "back", "dash": True}]


def sphere(cx, cy, r, fill, equator=True):
    items = [{"t": "circle", "c": [cx, cy], "r": r, "fill": fill}]
    if equator:
        items += [{"t": "ell", "c": [cx, cy], "rx": r, "ry": r * 0.3, "half": "front"},
                  {"t": "ell", "c": [cx, cy], "rx": r, "ry": r * 0.3, "half": "back", "dash": True}]
    return items


def pyramid(base, apex, fill, hidden_idx=()):
    """base: list of points (front ones first); hidden_idx: base corners hidden at the back."""
    items = []
    n = len(base)
    vis = [i for i in range(n) if i not in hidden_idx]
    # visible side faces
    for i in range(n):
        j = (i + 1) % n
        if i in vis and j in vis:
            items.append(poly([base[i], base[j], apex], fill))
    for i in range(n):
        j = (i + 1) % n
        if i in hidden_idx or j in hidden_idx:
            items.append(seg(base[i], base[j], True, 1.5))
    for i in hidden_idx:
        items.append(seg(base[i], apex, True, 1.5))
    for i in vis:
        items.append(seg(base[i], apex))
    return items


def prism(front, d, fill, hidden_idx=()):
    """front: polygon of the front end; d: depth offset (the back end is drawn up and to the right).
    Which side faces you can see is worked out from the shape: a side face shows if it faces up or right
    (towards the back end). Hidden edges are dashed, edges you can see are solid. (hidden_idx is no longer needed.)"""
    dx, dy = d * 0.8, -d * 0.45
    back = [[p[0] + dx, p[1] + dy] for p in front]
    n = len(front)
    cx = sum(p[0] for p in front) / n
    cy = sum(p[1] for p in front) / n
    seen = []
    for i in range(n):
        j = (i + 1) % n
        ex, ey = front[j][0] - front[i][0], front[j][1] - front[i][1]
        nx, ny = ey, -ex                                   # a normal of the edge
        mx, my = (front[i][0] + front[j][0]) / 2 - cx, (front[i][1] + front[j][1]) / 2 - cy
        if nx * mx + ny * my < 0:                          # make it point outwards
            nx, ny = -nx, -ny
        seen.append(nx * dx + ny * dy > 1e-9)
    items = [poly([front[i], front[(i + 1) % n], back[(i + 1) % n], back[i]], fill) for i in range(n) if seen[i]]
    items.append(poly(front, fill))
    for i in range(n):
        j = (i + 1) % n
        if not seen[i]:
            items.append(seg(back[i], back[j], True, 1.5))           # back edge behind the solid
        if not seen[i] and not seen[i - 1]:
            items.append(seg(front[i], back[i], True, 1.5))          # edge going back from a hidden corner
    return items


def square_pyramid(cx, by, w, h, fill):
    base = [[cx - w / 2, by], [cx + w / 2 - 20, by], [cx + w / 2 + 20, by - 35], [cx - w / 2 + 40, by - 35]]
    return pyramid(base, [cx + 5, by - h], fill, hidden_idx=(3,))


def tri_pyramid(cx, by, w, h, fill):
    base = [[cx - w / 2, by], [cx + w / 2, by], [cx + 10, by - 30]]
    return pyramid(base, [cx, by - h], fill, hidden_idx=(2,))


def hex_pyramid(cx, by, r, h, fill):
    import math
    base = [[cx + r * math.cos(math.radians(a)), by + r * 0.35 * math.sin(math.radians(a))] for a in (180, 120, 60, 0, -60, -120)]
    # angles 120 and 60 are toward the front (positive y)
    return pyramid(base, [cx, by - h], fill, hidden_idx=(4, 5))


def pent_prism(fill):
    import math
    front = [[90 + 55 * math.cos(math.radians(a)), 150 + 55 * math.sin(math.radians(a))] for a in (-90, -18, 54, 126, 198)]
    return prism(front, 150, fill, hidden_idx=(4,))


def tri_prism(x, y, w, h, d, fill):
    front = [[x, y + h], [x + w, y + h], [x + w / 2, y]]
    return prism(front, d, fill, hidden_idx=(0,))


# ------------------------------------------------------------------
# Net tools
# ------------------------------------------------------------------
def roll(state, direction):
    D, U, N, S, E, W = state
    if direction == "E":
        return (E, W, N, S, U, D)
    if direction == "W":
        return (W, E, N, S, D, U)
    if direction == "N":
        return (N, S, U, D, E, W)
    return (S, N, D, U, E, W)  # "S"


def is_cube_net(cells):
    """Roll a cube over the cells. A net works if every square gets a different face."""
    cells = set(cells)
    if len(cells) != 6:
        return False
    start = sorted(cells)[0]
    seen = {start: (0, 1, 2, 3, 4, 5)}
    todo = [start]
    while todo:
        c = todo.pop()
        x, y = c
        for nb, dr in (((x + 1, y), "E"), ((x - 1, y), "W"), ((x, y - 1), "N"), ((x, y + 1), "S")):
            if nb in cells and nb not in seen:
                seen[nb] = roll(seen[c], dr)
                todo.append(nb)
    if len(seen) != 6:
        return False
    return len({s[0] for s in seen.values()}) == 6


def cells_fig(cells, fill, size=34, x0=20, y0=20, highlight=None, grid=None):
    items = []
    if grid:
        cols, rows = grid
        items.append({"t": "grid", "x": x0, "y": y0, "cols": cols, "rows": rows, "size": size})
    for (cx, cy) in cells:
        x, y = x0 + cx * size, y0 + cy * size
        f = fill
        if highlight and (cx, cy) in highlight:
            f = "#F48FB1"
        items.append(poly([[x, y], [x + size, y], [x + size, y + size], [x, y + size]], f))
    return items


def rect(x, y, w, h, fill):
    return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill)


def eq_tri(x, y, s, up=True):
    import math
    h = s * math.sqrt(3) / 2
    return [[x, y + h], [x + s, y + h], [x + s / 2, y]] if up else [[x, y], [x + s, y], [x + s / 2, y + h]]


sections = []

# ==================================================================
# 8.1 CONES, CYLINDERS, SPHERES AND PYRAMIDS (p.48 to 53)
# ==================================================================
f_cube = F(cuboid(110, 80, 100, 100, 70, BLUE))
f_cuboid = F(cuboid(60, 100, 180, 70, 60, GREEN))
f_cone = F(cone(160, 30, 180, 70, 20, ORANGE))
f_cyl = F(cylinder(160, 45, 65, 18, 140, PURPLE))
f_sph = F(sphere(160, 115, 85, YELLOW) + [{"t": "dot", "p": [160, 115]}, seg([160, 115], [245, 115], True),
                                           txt(205, 108, "radius", 14, color="#1565c0"), txt(150, 132, "center", 14)])
f_pyr = F(square_pyramid(160, 200, 180, 170, PINK) + [txt(250, 215, "base", 15), txt(160, 20, "vertex", 15)])
f_prism = F(tri_prism(50, 70, 110, 100, 150, GREEN))

def PHOTO(name, label):
    """A picture of real objects made in Canva: img/unit08/objects-<name>.jpg"""
    return {"img": f"img/unit08/objects-{name}.jpg", "alt": label, "label": label}


learn81 = [
    L("Idea", "Cubes (Let's Recall)", "<p>A <b>cube</b> has <b>6 square faces</b>. All the faces are the same size.</p>", f_cube, 48),
    L("Example", "Objects that are cubes", "<p>A dice 🎲 and a square wooden crate are cubes.</p><p>Every face is a square of the same size.</p>", PHOTO("cubes", "a dice and a wooden crate"), 48),
    L("Idea", "Cuboids (Let's Recall)", "<p>A <b>cuboid</b> can have <b>6 rectangular faces</b>.</p><p>It can also have <b>4 rectangular faces and 2 square faces</b>.</p>", f_cuboid, 48),
    L("Example", "Objects that are cuboids", "<p>A sponge and a juice carton are cuboids.</p><p>Their faces are rectangles.</p>", PHOTO("cuboids", "a sponge and a juice carton"), 48),
    L("Idea", "Cone", "<p>A solid <b>cone</b> has <b>1 flat face</b> (a circle) and <b>1 curved face</b>.</p><p>It has 1 vertex (the point).</p>", f_cone, 49),
    L("Example", "Objects that are cones", "<p>An ice cream cone 🍦 and a party hat 🎉 are cones.</p>", PHOTO("cones", "an ice cream cone and a party hat"), 49),
    L("Idea", "Cylinder", "<p>A solid <b>cylinder</b> has <b>2 flat faces</b> (circles) and <b>1 curved face</b>.</p>", f_cyl, 49),
    L("Example", "Objects that are cylinders", "<p>A can of drink 🥫, a chalk pastel and an oil drum are cylinders.</p>", PHOTO("cylinders", "a can, a chalk pastel and an oil drum"), 49),
    L("Idea", "Sphere", "<p>A <b>sphere</b> is perfectly round. It has <b>no flat face</b>.</p><p>Every point on it is the same distance (the radius) from the center. Half a sphere is a <b>hemisphere</b>.</p>", f_sph, 50),
    L("Example", "Objects that are spheres", "<p>A basketball 🏀 and a soccer ball ⚽ are spheres.</p>", PHOTO("spheres", "a basketball and a soccer ball"), 50),
    L("Idea", "Pyramid", "<p>A <b>pyramid</b> has a flat <b>base</b>. Its other faces are <b>triangles</b> that meet at one point, the <b>vertex</b>.</p>"
      "<p>The base can be any shape with straight edges: a triangle, a square, a trapezium, a hexagon…</p>", f_pyr, 50),
    L("Example", "Naming pyramids", "<p>The base gives the name.</p><p>Square base → <b>square pyramid</b> (4 triangle faces).<br>Triangle base → <b>triangular pyramid</b> (3 other triangle faces).</p>", f_pyr, 50),
    L("Idea", "Prism", "<p>A <b>prism</b> has 2 faces of the <b>same shape and size</b> at opposite ends.</p><p>The other faces are rectangles.</p>", f_prism, 50),
    L("Example", "A triangular prism", "<p>The 2 end faces are triangles. The 3 other faces are rectangles.</p><p>A Toblerone box is a triangular prism.</p>", f_prism, 50),
]


def obj_fig(items, label, photo=None):
    """A real object. With photo, the website shows the picture img/unit08/<photo>.jpg (made in Canva) instead of the drawing."""
    if photo:
        return {"img": f"img/unit08/{photo}.jpg", "alt": label, "label": label}
    return F(items + [txt(160, 228, label, 17)], 320, 240)


def puzzle_pyramid():
    """A triangle puzzle toy (triangular pyramid) turned so 2 faces show. The hidden back edge is dashed.
    Each face is cut into 9 small triangles, like the toy."""
    A, B, C, T = [55, 185], [185, 205], [265, 160], [150, 25]
    L_ = lambda p, q, t: [round(p[0] + (q[0] - p[0]) * t, 1), round(p[1] + (q[1] - p[1]) * t, 1)]
    items = [{"t": "seg", "p": [A, C], "dash": True},
             {"t": "poly", "p": [T, A, B], "fill": "#64B5F6"}, {"t": "poly", "p": [T, B, C], "fill": "#FFF176"}]
    for P, Q, R in ((A, B, T), (B, C, T)):          # base corners P, Q and the top R of each front face
        for t in (1 / 3, 2 / 3):
            items.append({"t": "seg", "p": [L_(R, P, t), L_(R, Q, t)], "width": 1.6})   # parallel to the base
            items.append({"t": "seg", "p": [L_(P, Q, t), L_(P, R, t)], "width": 1.6})   # parallel to side QR
            items.append({"t": "seg", "p": [L_(Q, P, t), L_(Q, R, t)], "width": 1.6})   # parallel to side PR
    return items


q81 = []
dl = [
    ("Do and Learn (a)", obj_fig(puzzle_pyramid(), "a puzzle toy (a triangle puzzle)"), "Triangular pyramid",
     ["Look at the base: it is a <b>triangle</b>.", "All the other faces are triangles that meet at one point (a vertex).",
      "A pyramid with a triangle base is a <b>triangular pyramid</b>."], "Its base is a triangle and its triangle faces meet at a vertex."),
    ("Do and Learn (b)", obj_fig(cylinder(160, 50, 55, 15, 140, "#FFCC80"), "a glass of juice", "glass-of-juice"), "Cylinder",
     ["The top and the bottom are flat circles: <b>2 flat faces</b>.", "The side is curved: <b>1 curved face</b>.",
      "2 flat circle faces and 1 curved face make a <b>cylinder</b>."], "A cylinder has 2 flat faces and 1 curved face."),
    ("Do and Learn (c)", obj_fig(sphere(160, 115, 85, "#E6EE9C", False) + [{"t": "ell", "c": [160, 115], "rx": 85, "ry": 40, "half": "front"}], "a tennis ball", "tennis-ball"), "Sphere",
     ["The ball is round all over.", "It has <b>no flat face</b>.", "A round solid with no flat face is a <b>sphere</b>."], "A sphere is perfectly round with no flat face."),
]
for lab, fg, ans, steps, why in dl:
    q81.append(Q(lab, 51, "Name the type of solid figure of the object below.", "Count the flat faces. Are any faces curved?", steps, ans, why, fg))

ex1 = [
    ("(a)", "sandwich", "prism", obj_fig(tri_prism(70, 80, 120, 100, 120, "#FFE082"), "sandwich", "sandwich"),
     ["The 2 ends are triangles of the same shape and size.", "The other faces are rectangles.", "So it is a <b>prism</b> (a triangular prism)."],
     "A prism has the same shape at opposite ends."),
    ("(b)", "snooker ball", "sphere", obj_fig(sphere(160, 115, 85, "#424242", False) + [{"t": "circle", "c": [160, 105], "r": 28, "fill": "#fff"}, txt(160, 116, "8", 30)], "snooker ball", "snooker-ball"),
     ["The ball is round all over.", "It has no flat face.", "So it is a <b>sphere</b>."], "A sphere has no flat faces."),
    ("(c)", "ice cream", "cone", obj_fig(cone(160, 215, 50, 60, 18, "#FFCC80", flip=True) + [{"t": "circle", "c": [160, 38], "r": 45, "fill": "#FFF8E1"}], "ice cream", "ice-cream"),
     ["The wafer has 1 circle face at the top.", "It has 1 curved face that comes to a point.", "So it is a <b>cone</b>."], "A cone has 1 flat circle face, 1 curved face and 1 vertex."),
    ("(d)", "oil drum", "cylinder", obj_fig(cylinder(160, 45, 60, 16, 145, "#7B1FA2") + [txt(160, 130, "OIL", 26, color="#fff")], "oil drum", "oil-drum"),
     ["The top and bottom are flat circles: 2 flat faces.", "The side is curved: 1 curved face.", "So it is a <b>cylinder</b>."], "2 circle faces and 1 curved face make a cylinder."),
    ("(e)", "milk tin", "cylinder", obj_fig(cylinder(160, 55, 55, 15, 130, "#CFD8DC"), "milk tin", "milk-tin"),
     ["The top and bottom are flat circles: 2 flat faces.", "The side is curved: 1 curved face.", "So it is a <b>cylinder</b>."], "2 circle faces and 1 curved face make a cylinder."),
    ("(f)", "gift box", "pyramid", obj_fig(tri_pyramid(160, 195, 220, 170, "#4FC3F7"), "gift box", "gift-box"),
     ["The box has a flat base.", "The other faces are triangles that meet at one point at the top.", "So it is a <b>pyramid</b>."], "A pyramid's triangle faces meet at a vertex."),
]
for part, obj, ans, fg, steps, why in ex1:
    q81.append(Q(f"Exercise 1 {part}", 52, f"Fill in the blank with prism, cone, cylinder, sphere or pyramid.<br>{obj}: ___",
                 "Look for flat faces, curved faces and points (vertices).", steps, ans, why, fg))

ex2 = [
    ("(a)", "Round and no face", "a sphere", F(sphere(160, 115, 80, YELLOW)), "Round with no flat face is a sphere."),
    ("(b)", "1 circular base and 1 vertex", "a cone", F(cone(160, 30, 180, 70, 20, YELLOW)), "A circle base and one point is a cone."),
    ("(c)", "1 quadrilateral base, 1 vertex and triangle faces", "a pyramid with a 4-sided base", F(square_pyramid(160, 200, 180, 170, YELLOW)),
     "A 4-sided base with triangle faces meeting at a vertex is a pyramid."),
    ("(d)", "2 circular faces and 1 curved face", "a cylinder", F(cylinder(160, 45, 65, 18, 140, YELLOW)), "2 circles and 1 curved face is a cylinder."),
    ("(e)", "2 pentagonal bases and quadrilateral faces", "a pentagonal prism", F(pent_prism(YELLOW)), "2 pentagon ends with 4-sided faces between them is a pentagonal prism."),
    ("(f)", "1 hexagonal base, 1 vertex and triangle faces", "a hexagonal pyramid", F(hex_pyramid(160, 190, 80, 170, YELLOW)), "A hexagon base with triangle faces meeting at a vertex is a hexagonal pyramid."),
]
# ---- p.53 "Read and draw": the easy way, one line at a time (front shape, back shape, join the corners) ----
import math as _m


def _hull(pts):
    """Outline around all the points (so the finished solid can be lightly coloured with no overlaps)."""
    P = sorted(set((round(x, 1), round(y, 1)) for x, y in pts))
    cross = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for p_ in P:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p_) <= 0:
            lo.pop()
        lo.append(p_)
    for p_ in reversed(P):
        while len(up) >= 2 and cross(up[-2], up[-1], p_) <= 0:
            up.pop()
        up.append(p_)
    return [list(p_) for p_ in lo[:-1] + up[:-1]]


def E(a, b, dash=False):
    return seg(a, b, dash, 1.6 if dash else None)


def oval(c, rx, ry, half=None, dash=False):
    it = {"t": "ell", "c": c, "rx": rx, "ry": ry}
    if half:
        it["half"] = half
    if dash:
        it["dash"] = True
    return it


def finished(lines, pts, fill=YELLOW):
    """Light colour behind the whole solid (no outline), then the lines on top."""
    return F([dict(poly(_hull(pts), fill), color="none")] + lines)


def easy_prism(front, dx, dy):
    """Front shape, the same shape moved by (dx, dy), then join the corners. Returns the pictures for steps 2 to 5.
    A back corner is hidden when both side faces next to it face away from us."""
    n = len(front)
    back = [[p[0] + dx, p[1] + dy] for p in front]
    cx, cy = sum(p[0] for p in front) / n, sum(p[1] for p in front) / n
    face_seen = []
    for i in range(n):
        a_, b_ = front[i], front[(i + 1) % n]
        nx, ny = b_[1] - a_[1], -(b_[0] - a_[0])
        if nx * ((a_[0] + b_[0]) / 2 - cx) + ny * ((a_[1] + b_[1]) / 2 - cy) < 0:
            nx, ny = -nx, -ny
        face_seen.append(nx * dx + ny * dy > 0)
    hidden = {i for i in range(n) if not face_seen[i] and not face_seen[i - 1]}
    fr = [E(front[i], front[(i + 1) % n]) for i in range(n)]
    bk = [E(back[i], back[(i + 1) % n]) for i in range(n)]
    jn = [E(front[i], back[i]) for i in range(n)]
    bk_d = [E(back[i], back[(i + 1) % n], i in hidden or (i + 1) % n in hidden) for i in range(n)]
    jn_d = [E(front[i], back[i], i in hidden) for i in range(n)]
    return [F(fr), F(fr + bk), F(fr + bk + jn), finished(fr + bk_d + jn_d, front + back)]


def _inside(p_, poly_):
    """Is point p_ strictly inside the outline poly_?"""
    h = _hull(poly_)
    sgn = None
    for i in range(len(h)):
        a_, b_ = h[i], h[(i + 1) % len(h)]
        c_ = (b_[0] - a_[0]) * (p_[1] - a_[1]) - (b_[1] - a_[1]) * (p_[0] - a_[0])
        if abs(c_) < 1e-6:
            return False
        if sgn is None:
            sgn = c_ > 0
        elif (c_ > 0) != sgn:
            return False
    return True


def easy_pyramid(base, top):
    """Flat base, a dot above the middle, join the corners. A base corner is hidden when it is inside the outline."""
    n = len(base)
    hidden = {i for i in range(n) if _inside(base[i], [base[k] for k in range(n) if k != i] + [top])}
    bs = [E(base[i], base[(i + 1) % n]) for i in range(n)]
    dot = [{"t": "dot", "p": top, "r": 5}]
    jn = [E(base[i], top) for i in range(n)]
    bs_d = [E(base[i], base[(i + 1) % n], i in hidden or (i + 1) % n in hidden) for i in range(n)]
    jn_d = [E(base[i], top, i in hidden) for i in range(n)]
    return [F(bs), F(bs + dot), F(bs + dot + jn), finished(bs_d + jn_d, base + [top])]


def flat_ngon(cx, cy, r, n, start):
    """A flat (squashed) base: a regular n-gon seen from the side, front corners lower down."""
    return [[round(cx + r * _m.cos(_m.radians(start + k * 360 / n)), 1), round(cy + r * 0.38 * _m.sin(_m.radians(start + k * 360 / n)), 1)] for k in range(n)]


# sphere
sph = [F([{"t": "circle", "c": [160, 115], "r": 80}]),
       F([{"t": "circle", "c": [160, 115], "r": 80}, oval([160, 115], 80, 24)]),
       None,
       finished([{"t": "circle", "c": [160, 115], "r": 80}, oval([160, 115], 80, 24, "front"), oval([160, 115], 80, 24, "back", True)],
                [[80, 115], [240, 115], [160, 35], [160, 195]])]
sph[-1]["items"][0] = {"t": "circle", "c": [160, 115], "r": 80, "fill": YELLOW}
# cone
cb, ct = [160, 190], [160, 30]
cone_s = [F([oval(cb, 75, 22)]), F([oval(cb, 75, 22), {"t": "dot", "p": ct, "r": 5}]),
          F([oval(cb, 75, 22), E([85, 190], ct), E([235, 190], ct)]),
          finished([oval(cb, 75, 22, "front"), oval(cb, 75, 22, "back", True), E([85, 190], ct), E([235, 190], ct)],
                   [[85, 190], [235, 190], ct, [160, 212]])]
# square pyramid, hexagonal pyramid
sq = flat_ngon(160, 185, 95, 4, 30)
sqp = easy_pyramid(sq, [160, 30])
hx = flat_ngon(160, 190, 90, 6, 0)
hxp = easy_pyramid(hx, [160, 30])
# cylinder
ct_, cb_ = [160, 50], [160, 190]
cyl = [F([oval(ct_, 65, 20)]), F([oval(ct_, 65, 20), oval(cb_, 65, 20)]),
       F([oval(ct_, 65, 20), oval(cb_, 65, 20), E([95, 50], [95, 190]), E([225, 50], [225, 190])]),
       finished([oval(ct_, 65, 20), oval(cb_, 65, 20, "front"), oval(cb_, 65, 20, "back", True), E([95, 50], [95, 190]), E([225, 50], [225, 190])],
                [[95, 50], [225, 50], [95, 190], [225, 190], [160, 30], [160, 210]])]
# pentagonal prism: front pentagon, the same pentagon up and to the right, join the corners
pent = [[round(100 + 50 * _m.cos(_m.radians(a_)), 1), round(160 + 50 * _m.sin(_m.radians(a_)), 1)] for a_ in (-90, -18, 54, 126, 198)]
pp = easy_prism(pent, 105, -60)

EASY = {
    "(a)": (sph, ["Draw a circle (a <b>compass</b> helps).", "Draw an oval across the middle of the circle, like the middle of a ball.",
                  None, "Make the back half of the oval dashed (- - -). The drawing is finished."]),
    "(b)": (cone_s, ["Draw a flat circle (an oval) for the base.", "Make a dot above the middle of the oval. This is the vertex.",
                     "Use the <b>ruler</b>. Join the dot to the left end and the right end of the oval.",
                     "Make the back half of the oval dashed (- - -). The drawing is finished."]),
    "(c)": (sqp, ["Use the <b>ruler</b>. Draw a flat 4-sided shape for the base.", "Make a dot above the middle of the base. This is the vertex.",
                  "Use the <b>ruler</b>. Join each corner of the base to the dot (4 lines).",
                  "Make the lines at the back that you cannot see dashed (- - -). The drawing is finished."]),
    "(d)": (cyl, ["Draw an oval for the top.", "Draw the same oval lower down for the bottom.",
                  "Use the <b>ruler</b>. Join the left ends and the right ends of the 2 ovals.",
                  "Make the back half of the bottom oval dashed (- - -). The drawing is finished."]),
    "(e)": (pp, ["Use the <b>ruler</b>. Draw a pentagon (5 sides). This is the front.",
                 "Draw the same pentagon a little up and to the right. This is the back.",
                 "Use the <b>ruler</b>. Join each corner of the front to the same corner at the back (5 lines).",
                 "Make the lines at the back that you cannot see dashed (- - -). The drawing is finished."]),
    "(f)": (hxp, ["Use the <b>ruler</b>. Draw a flat hexagon (6 sides) for the base.", "Make a dot above the middle of the base. This is the vertex.",
                  "Use the <b>ruler</b>. Join each corner of the base to the dot (6 lines).",
                  "Make the lines at the back that you cannot see dashed (- - -). The drawing is finished."]),
}
for part, clue, ans, fg, why in ex2:
    figs, texts = EASY[part]
    steps = [f"Read the clue: <b>{clue}</b>. This is <b>{ans}</b>."] + [t for t in texts if t]
    sfigs = [None] + [f_ for f_, t in zip(figs, texts) if t]
    x = Q(f"Exercise 2 {part}", 53, f"Read and draw the correct figure.<br>{clue}",
          "First name the solid from the clue. Then draw it one line at a time.", steps, f"Draw {ans} (see the picture)", why)
    x["stepFigs"], x["answerFig"] = sfigs, sfigs[-1]
    q81.append(x)

flash81 = [
    {"front": "Cube", "back": "6 square faces, all the same size"},
    {"front": "Cuboid", "back": "6 rectangular faces (or 4 rectangles and 2 squares)"},
    {"front": "Cone", "back": "1 flat circle face, 1 curved face, 1 vertex"},
    {"front": "Cylinder", "back": "2 flat circle faces and 1 curved face"},
    {"front": "Sphere", "back": "Perfectly round, no flat face"},
    {"front": "Pyramid", "back": "A flat base and triangle faces that meet at a vertex"},
    {"front": "Prism", "back": "2 same faces at opposite ends; other faces are rectangles"},
    {"front": "Hemisphere", "back": "Half of a sphere"},
    {"front": "Vertex", "back": "A point where edges meet"},
    {"front": "Triangular pyramid", "back": "A pyramid with a triangle base"},
]
match81 = [["Cone", "Ice cream cone"], ["Cylinder", "Oil drum"], ["Sphere", "Soccer ball"], ["Cube", "Dice"],
           ["Cuboid", "Juice carton"], ["Pyramid", "Triangle faces meet at a vertex"], ["Prism", "Same shape at both ends"],
           ["Hemisphere", "Half a sphere"]]
quiz81 = [
    {"q": "Which solid has 2 flat circle faces and 1 curved face?", "options": ["Cylinder", "Cone", "Sphere", "Prism"]},
    {"q": "Which solid has 1 flat circle face and 1 vertex?", "options": ["Cone", "Cylinder", "Pyramid", "Sphere"]},
    {"q": "Which solid has no flat face?", "options": ["Sphere", "Cone", "Cylinder", "Cube"]},
    {"q": "A soccer ball is a…", "options": ["Sphere", "Cylinder", "Cone", "Hemisphere"]},
    {"q": "A party hat is a…", "options": ["Cone", "Pyramid", "Cylinder", "Prism"]},
    {"q": "A drink can is a…", "options": ["Cylinder", "Cone", "Cuboid", "Prism"]},
    {"q": "A pyramid with a square base has how many triangle faces?", "options": ["4", "3", "5", "6"]},
    {"q": "A pyramid with a triangle base has how many faces in total?", "options": ["4", "3", "5", "6"]},
    {"q": "A prism has the same shape at…", "options": ["Both opposite ends", "Only the top", "Every face", "No faces"]},
    {"q": "A triangular prism has how many rectangle faces?", "options": ["3", "2", "5", "6"]},
    {"q": "How many faces does a cube have?", "options": ["6", "4", "8", "12"]},
    {"q": "Half a sphere is called a…", "options": ["Hemisphere", "Semicircle", "Cone", "Half cube"]},
]
check(4 + 1, 5, "square pyramid faces")  # 4 triangles + base
check(3 + 1, 4, "triangular pyramid faces")
check(3, 3, "triangular prism rectangles")
sections.append({"id": "8-1", "title": "Cones, Cylinders, Spheres and Pyramids", "short": "1. Cones, Cylinders, Spheres, Pyramids",
                 "pages": "p.48 to 53", "learn": learn81, "questions": q81, "flash": flash81, "match": match81, "quiz": quiz81})

# ==================================================================
# 8.2 NETS OF SOLIDS (p.54 to 64)
# ==================================================================
cross = [(1, 0), (0, 1), (1, 1), (2, 1), (3, 1), (1, 2)]
check(is_cube_net(cross), True, "cross cube net")
cube_net_fig = F(cells_fig(cross, BLUE, 40, 40, 30))
other_cube_nets = [[(0, 0), (0, 1), (1, 1), (2, 1), (3, 1), (3, 2)], [(0, 0), (1, 0), (1, 1), (2, 1), (2, 2), (3, 2)]]
for n in other_cube_nets:
    check(is_cube_net(n), True, "learn cube net")
cube_nets2 = F(cells_fig(other_cube_nets[0], ORANGE, 26, 10, 30) + cells_fig(other_cube_nets[1], GREEN, 26, 170, 30), 320, 140)

# cuboid net 4 x 2 x 1 (length 4, width 2, height 1) drawn at 30 px per unit
u = 30


def cuboid_net(x, y, L_, W, H, fill):
    """Standard cross net: strip H, W, H, W (around the length) with the 2 end faces on the strip."""
    items = [rect(x, y + H * u, L_ * u, W * u, fill), rect(x, y, L_ * u, H * u, fill), rect(x, y + (H + W) * u, L_ * u, H * u, fill),
             rect(x, y + (2 * H + W) * u, L_ * u, W * u, fill), rect(x - H * u, y + H * u, H * u, W * u, fill),
             rect(x + L_ * u, y + H * u, H * u, W * u, fill)]
    return items


cuboid_net_fig = F(cuboid_net(60, 10, 6, 2, 1, YELLOW), 320, 210)
prism_net = [poly([[60, 60], [180, 60], [180, 100], [60, 100]], GREEN), poly([[60, 100], [180, 100], [180, 140], [60, 140]], GREEN),
             poly([[60, 140], [180, 140], [180, 180], [60, 180]], GREEN), poly([[60, 100], [60, 140], [26, 120]], GREEN),
             poly([[180, 100], [180, 140], [214, 120]], GREEN)]
prism_net_fig = F(prism_net, 260, 220)
sq_pyr_net = [rect(110, 80, 70, 70, PINK), poly([[110, 80], [180, 80], [145, 20]], PINK), poly([[180, 80], [180, 150], [240, 115]], PINK),
              poly([[110, 150], [180, 150], [145, 210]], PINK), poly([[110, 80], [110, 150], [50, 115]], PINK)]
sq_pyr_net_fig = F(sq_pyr_net, 300, 230)
cyl_net_fig = F([rect(77, 70, 176, 90, PURPLE),  # 176 = 2 x 22/7 x 28: the rectangle wraps exactly once round the circle
                  {"t": "circle", "c": [165, 42], "r": 28, "fill": PURPLE}, {"t": "circle", "c": [165, 188], "r": 28, "fill": PURPLE}], 320, 230)
# cone net: the arc of the curved face must be exactly as long as the edge of the base circle
import math  # noqa: E402
CONE_R, CONE_L = 36, 130                     # base radius, slant length
CONE_ANG = 360 * CONE_R / CONE_L             # about 99.7 degrees
check(round(CONE_L * math.radians(CONE_ANG), 6), round(2 * math.pi * CONE_R, 6), "cone net arc = base circumference")
_a0 = 90 - CONE_ANG
sector = [[150, 200]] + [[round(150 + CONE_L * math.cos(math.radians(_a0 + CONE_ANG * k / 24)), 1), round(200 - CONE_L * math.sin(math.radians(_a0 + CONE_ANG * k / 24)), 1)] for k in range(25)]
cone_net_fig = F([poly(sector, ORANGE), {"t": "circle", "c": [88, 66], "r": CONE_R, "fill": ORANGE},
                  txt(205, 125, "curved face", 14), txt(88, 72, "base", 14)], 320, 240)
hex_pyr_net = []
for k in range(6):
    a1, a2 = math.radians(60 * k), math.radians(60 * (k + 1))
    p1 = [160 + 50 * math.cos(a1), 120 + 50 * math.sin(a1)]
    p2 = [160 + 50 * math.cos(a2), 120 + 50 * math.sin(a2)]
    mid = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2]
    out_ = [160 + 105 * math.cos((a1 + a2) / 2), 120 + 105 * math.sin((a1 + a2) / 2)]
    hex_pyr_net.append(poly([p1, p2, out_], BLUE))
hex_pyr_net.append(poly([[160 + 50 * math.cos(math.radians(60 * k)), 120 + 50 * math.sin(math.radians(60 * k))] for k in range(6)], BLUE))
hex_pyr_net_fig = F(hex_pyr_net, 320, 240)

learn82 = [
    L("Idea", "What is a net?", "<p>Cut along some edges of a box and open it out flat. The flat shape is a <b>net</b>.</p>"
      "<p>A <b>net</b> of a solid is a flat figure that can be folded to make the solid.</p>", cube_net_fig, 54),
    L("Example", "A net of a cube", "<p>This cross shape has <b>6 squares</b>. Fold up the sides and it makes a cube.</p>"
      "<p>Each square becomes one face of the cube.</p>", cube_net_fig, 54),
    L("Idea", "A cube has more than one net", "<p>There are 11 different nets of a cube. They all have 6 squares joined edge to edge.</p>"
      "<p>But not every shape of 6 squares works! Two squares must never land on the same face.</p>", cube_nets2, 54),
    L("Example", "Is it a cube net? Try it!", "<p>Imagine folding. Pick one square as the bottom. Fold the squares around it up.</p>"
      "<p>If 2 squares want to be the same face, it is <b>not</b> a net of a cube. A row of 4 squares with 2 squares on the <b>same side</b> never works.</p>", cube_nets2, 54),
    L("Idea", "Nets of cuboids", "<p>A cuboid net has <b>6 rectangles</b>: 3 pairs of the same size.</p><p>A cuboid also has more than one net.</p>", cuboid_net_fig, 55),
    L("Example", "Check the pairs", "<p>This net has: 2 long wide rectangles (top and bottom), 2 long thin ones (front and back), 2 small ones (the ends).</p>"
      "<p>3 matching pairs ✓. It folds into a cuboid.</p>", cuboid_net_fig, 55),
    L("Idea", "Nets of prisms", "<p>A triangular prism net has <b>2 triangles</b> and <b>3 rectangles</b>.</p>"
      "<p>The triangles go on <b>opposite sides</b> so they become the 2 ends.</p>", prism_net_fig, 55),
    L("Example", "A net of a triangular prism", "<p>3 rectangles in a strip, with 1 triangle on the left and 1 triangle on the right.</p><p>Fold the strip into a tube and close the ends.</p>", prism_net_fig, 55),
    L("Idea", "Nets of pyramids", "<p>A pyramid net has the <b>base</b> in the middle with a <b>triangle on each edge</b>.</p>"
      "<p>Fold the triangles up and they meet at the vertex.</p>", sq_pyr_net_fig, 56),
    L("Example", "A hexagonal pyramid", "<p>The base is a hexagon (6 sides), so there are <b>6 triangles</b>.</p><p>This net makes a hexagonal pyramid.</p>", hex_pyr_net_fig, 57),
    L("Idea", "Nets of cylinders and cones", "<p><b>Cylinder</b>: a rectangle (the curved face rolled flat) and 2 circles.</p>"
      "<p><b>Cone</b>: a fan shape (the curved face) and 1 circle.</p>", cyl_net_fig, 57),
    L("Example", "A net of a cone", "<p>Roll the fan shape into a party hat. Put the circle on the bottom. It is a cone!</p>", cone_net_fig, 57),
]

q82 = []


def G(items, g):
    """Mark which figure each part belongs to, so the zoomed slide shows that figure only."""
    return [dict(it, grp=g) for it in items]


def per_figure(label, page, q, hint, intro, ask, parts, outro, answer, why, fig):
    """One slide per figure: the slide asks about that figure only, and its own Show-the-answer explains that figure only.
    parts = [(figure label, works?, the reason for THAT figure)]."""
    steps, answers = [intro], [None]
    for lab, ok, reason in parts:
        steps.append(ask.format(lab=f"<b>{lab}</b>"))
        answers.append({"answer": f"<b>{lab}</b>: " + ("✓ Yes, it works." if ok else "✗ No, it does not work."), "why": reason, "ok": ok})
    steps.append(outro)
    answers.append(None)
    x = Q(label, page, q, hint, steps, answer, why, fig)
    x["stepAnswers"] = answers
    return x


PART_VERDICTS = {}   # checked against 3D folding by tools/check_nets.py
# Book p.60: preserve the actual face arrangement of each choice.
u = 20
fE = [rect(10,70,20,10,YELLOW), rect(30,70,60,10,YELLOW), rect(90,70,20,10,YELLOW), rect(110,70,60,10,YELLOW), rect(110,50,60,20,YELLOW), rect(110,80,60,20,YELLOW)]
fF = [rect(30,10,20,10,YELLOW), rect(50,10,60,10,YELLOW), rect(30,20,20,10,YELLOW), rect(50,20,60,10,YELLOW), rect(10,30,20,60,YELLOW), rect(30,30,20,60,YELLOW)]
fG = [rect(30,20,60,20,YELLOW), rect(30,40,60,10,YELLOW), rect(30,50,60,10,YELLOW), rect(30,60,60,20,YELLOW), rect(10,40,20,10,YELLOW), rect(90,50,20,10,YELLOW)]
fH = [rect(30,40,60,20,YELLOW), rect(30,30,60,10,YELLOW), rect(30,60,60,10,YELLOW), rect(20,40,10,20,YELLOW), rect(90,40,10,20,YELLOW)]


def shift(items, dx, dy):
    out = []
    for it in items:
        it2 = dict(it)
        it2["p"] = [[p[0] + dx, p[1] + dy] for p in it["p"]]
        out.append(it2)
    return out


def book_shades(items, s=1.0, dx=0, dy=0):
    """Bigger copy of a book net, coloured like the book: big faces pale, long faces yellow, small end faces gold."""
    out = []
    for it in items:
        ps = [[p[0] * s + dx, p[1] * s + dy] for p in it["p"]]
        xs, ys = [p[0] for p in it["p"]], [p[1] for p in it["p"]]
        dims = sorted([max(xs) - min(xs), max(ys) - min(ys)])
        fill = "#FFF59D" if dims == [20, 60] else "#FFD54F" if dims == [10, 60] else "#FFB300"
        out.append(dict(it, p=ps, fill=fill))
    return out


_cub = cuboid(205, 50, 96, 24, 40, YELLOW)
for _it, _c in zip(_cub, ("#FFD54F", "#FFF59D", "#FFB300")):
    _it["fill"] = _c
fig60a = F(G(book_shades(fE, 1.5, -5, 60), "E") + [txt(130, 122, "E", 22)]
           + G(book_shades(fF, 1.5, 310, 110), "F") + [txt(400, 112, "F", 22)]
           + G(book_shades(fG, 1.5, 40, 230), "G") + [txt(130, 250, "G", 22)]
           + G(book_shades(fH, 1.5, 310, 230), "H") + [txt(400, 262, "H", 22)]
           + G(_cub + [txt(253, 100, "cuboid", 16)], "ref"), 500, 360)
DL1 = [("E", True, "E has all 6 faces: 2 big faces, 2 long faces and 2 small end faces. The row of 4 (end, long, end, long) folds into a ring for the 4 sides, and the 2 big faces fold over to close the top and the bottom. Every face lands in its own place: no gaps and no overlaps."),
       ("F", False, "F has the right 6 faces, but in the wrong places. The 2 small end faces are joined to each other, and so are the 2 long faces and the 2 big faces. Matching faces must be opposite each other on a cuboid, so they can never be joined side by side. When you fold F, faces land on top of each other and some sides stay open."),
       ("G", False, "G has 6 faces, but the 2 long faces are joined to each other in the middle of the strip. On a cuboid the 2 long faces are opposite each other, so they can never touch. When you fold G, the box comes out the wrong shape and the end faces do not fit."),
       ("H", False, "H has only 5 faces: 1 big face, 2 long faces and 2 small ends. A cuboid needs 6 faces. The second big face (the top) is missing, so the box stays open.")]
PART_VERDICTS["p.60 Q1"] = {"fE": True, "fF": False, "fG": False, "fH": False}
q82.append(per_figure("Do and Learn 1", 60, "Which of the following are the nets of a cuboid?",
           "Match the faces in pairs: 2 big, 2 long, 2 small ends. The 2 faces of a pair must be opposite each other.",
           "A cuboid has <b>6 faces in 3 matching pairs</b>: 2 big faces (top and bottom), 2 long faces (front and back) and 2 small end faces. <b>Rule:</b> the 2 faces of a pair are opposite each other, so in a net they are never joined side by side.",
           "Look at net {lab}. Count its faces and check where each face goes. Can it fold into this cuboid?",
           DL1, "So only net <b>E</b> is a net of this cuboid.", "E", "Only E has all 6 faces of the cuboid, each in the right place.", fig60a))

# Do and Learn 2: nets of a prism P, Q, R, S
def tri_l(x, y):
    return poly([[x, y], [x, y + 40], [x - 20 * math.sqrt(3), y + 20]], BLUE)


def tri_r(x, y):
    return poly([[x, y], [x, y + 40], [x + 20 * math.sqrt(3), y + 20]], BLUE)


def strip(x, y, n):
    return [rect(x, y + 40 * i, 80, 40, BLUE) for i in range(n)]


# Triangles are equilateral; build the sloping rectangular flaps on their edges.
import math
htri = 20 * math.sqrt(3)
def flap(a, b, direction):
    dx, dy = direction
    return poly([a, b, [b[0]+dx,b[1]+dy], [a[0]+dx,a[1]+dy]], BLUE)
netP = strip(40,90,1) + [tri_l(40,90), tri_r(120,90),
    flap([120,90],[120+htri,110],[40,-2*htri]),
    flap([120+htri,110],[120,130],[40,2*htri])]
netQ = strip(40,30,3) + [tri_l(40,70), tri_r(120,110)]
netR = strip(40,30,2) + [tri_l(40,30), tri_l(40,70),
    flap([40-htri,90],[40,110],[-40,2*htri])]
netS = strip(40,30,2) + [tri_l(40,70), tri_r(120,30),
    flap([120+htri,50],[120,70],[40,2*htri])]
fig60b = F(G(shift(netP, 0, 30), "P") + [txt(80, 20, "P", 20)] + G(shift(netQ, 190, 30), "Q") + [txt(270, 20, "Q", 20)]
           + G(shift(netR, 0, 260), "R") + [txt(80, 250, "R", 20)] + G(shift(netS, 190, 260), "S") + [txt(270, 250, "S", 20)]
           + G(tri_prism(390, 120, 70, 60, 90, BLUE) + [txt(440, 210, "prism", 15)], "ref"), 500, 460)
DL2 = [("P", True, "P has 3 rectangles and 2 triangles. The middle rectangle has a triangle at each end. The other 2 rectangles hang from the right triangle and fold round the triangles to make the tube. Every edge meets exactly one other edge: no gaps and no overlaps."),
       ("Q", True, "Q has a strip of 3 rectangles that rolls into a tube. One triangle is on the left of the middle rectangle and the other is on the right of the bottom rectangle, so they close the 2 opposite ends."),
       ("R", False, "R has both triangles on the left side of the net. When you fold it, both triangles go to the same end of the tube. They lie on top of each other there, and the other end stays open."),
       ("S", False, "In S the third rectangle hangs from the right triangle in the wrong place. When you fold it, it lands on top of a rectangle that is already there, so 2 faces overlap and one side of the tube stays open.")]
PART_VERDICTS["p.60 Q2"] = {"netP": True, "netQ": True, "netR": False, "netS": False}
q82.append(per_figure("Do and Learn 2", 60, "Which of the following are the nets of a prism?",
           "A triangular prism needs 3 rectangles and 2 triangles, with the triangles at opposite ends.",
           "This triangular prism has <b>5 faces</b>: <b>3 rectangles</b> that make a tube, and <b>2 triangles</b>, one at each end. <b>Rule:</b> the 2 triangles must close opposite ends of the tube.",
           "Look at net {lab}. Find the 3 rectangles and the 2 triangles. Can it fold into this prism?",
           DL2, "So the nets of the prism are <b>P and Q</b>.", "P and Q", "P and Q have 3 rectangles that make a tube and a triangle at each end.", fig60b))

# Do and Learn 3 nets drawn like the book (p.60): (a) square with a triangle on top and a strip of 3 triangles to the left,
# (b) fan touching its circle, (d) 2 rectangles, a triangle at each end, the 3rd rectangle hanging from the right triangle.
_s, _h = 50, 25 * math.sqrt(3)
_A, _B, _C, _D = [100, 60], [150, 60], [150, 110], [100, 110]
_ap = [100 - _h, 85]
sqpyr_dl3a = [rect(100, 60, 50, 50, PINK), poly([_A, _B, [125, 60 - _h]], PINK), poly([_A, _ap, _D], PINK),
              poly([_ap, [_ap[0], 135], _D], PINK), poly([_ap, [_ap[0] - _h, 110], [_ap[0], 135]], PINK)]
netDL3d = strip(40, 30, 2) + [tri_l(40, 30), tri_r(120, 70), flap([120 + htri, 90], [120, 110], [40, 2 * htri])]
_t = math.radians(80)
dl3b = shift([poly(sector, ORANGE)], 0, 30) + [{"t": "circle", "c": [round(150 + (CONE_L + CONE_R) * math.cos(_t), 1), round(230 - (CONE_L + CONE_R) * math.sin(_t), 1)], "r": CONE_R, "fill": ORANGE}]
dl3 = [
    ("(a)", F(shift(sqpyr_dl3a, 70, 30), 320, 230), "Pyramid",
     ["The net has a flat base with triangles joined to it.", "When you fold up the triangles, they meet at one point.", "So it makes a <b>pyramid</b>."]),
    ("(b)", F(dl3b, 320, 260), "Cone",
     ["The net has a fan shape and a circle.", "The fan rolls into a curved face and the circle is the base.", "So it makes a <b>cone</b>."]),
    ("(c)", cyl_net_fig, "Cylinder",
     ["The net has a rectangle and 2 circles.", "The rectangle rolls into a tube. The circles close the top and bottom.", "So it makes a <b>cylinder</b>."]),
    ("(d)", F(shift(netDL3d, 60, 10), 320, 200), "Prism",
     ["The net has 3 rectangles and 2 triangles.", "The rectangles make the sides and the triangles make the 2 ends.", "So it makes a <b>prism</b>."]),
]
for part, fg, ans, steps in dl3:
    q82.append(Q(f"Do and Learn 3 {part}", 60, "Fill in the type of solid based on the given net.",
                 "Look at the shapes in the net: circles, triangles, rectangles or a fan?", steps, ans,
                 "The faces in the net are the faces of the solid.", fg))

# Exercise 1 (a): cube nets
cube_choices = [
    [(0, 0), (1, 0), (1, 1), (2, 1), (3, 1), (3, 2)],
    [(2, 0), (1, 1), (2, 1), (3, 1), (0, 2), (1, 2)],
    [(0, 0), (1, 0), (2, 0), (3, 0), (1, 1), (2, 1)],
    [(2, 0), (0, 1), (1, 1), (2, 1), (3, 1), (1, 2)],
    [(0, 0), (0, 1), (0, 2), (1, 2), (1, 3), (1, 4)],
    [(0, 0), (0, 1), (1, 1), (2, 1), (1, 2), (1, 3)],
]
key_ticks = [True, True, False, True, True, True]
cols = [ORANGE, PURPLE, BLUE, GREEN, "#9FA8DA", "#FFAB91"]
items = []
for k, cells in enumerate(cube_choices):
    check(is_cube_net(cells), key_ticks[k], f"p.61 Q1(a) net {k + 1}")
    x0 = 20 + (k % 2) * 200
    y0 = 30 + (k // 2) * 200
    items += G(cells_fig(cells, cols[k], 28, x0, y0), str(k + 1)) + [txt(x0 - 6, y0 - 8, str(k + 1), 18)]
fig61 = F(items, 400, 600)
CUBE_PARTS = [
    ("1", True, "Net 1 has 2 squares on top, 3 in the middle and 1 at the bottom right. Folded, the squares become the bottom, right, front, top, back and left: 6 different faces. No gaps, no overlaps."),
    ("2", True, "Net 2 has 1 square on top, 3 in the middle and 2 at the bottom left. Folded, the squares become the bottom, right, back, top, front and left: 6 different faces. No gaps, no overlaps."),
    ("3", False, "Net 3 is a row of 4 with 2 squares underneath, under the 2nd and 3rd squares. The square under the 3rd square folds onto the same face as the 3rd square (both become the top). So 2 squares cover one face, and one face (the back) stays open."),
    ("4", True, "Net 4 is a row of 4 with 1 square above and 1 square below, on different squares. The row folds into a ring of 4 sides, and the 2 extra squares close the 2 open ends: 6 different faces."),
    ("5", True, "Net 5 is 3 squares going down, then 3 more squares going down next to them, like a staircase. Folded, the squares become the bottom, front, top, right, back and left: 6 different faces."),
    ("6", True, "Net 6 is a row of 3 with 1 square above the first square and 2 squares below the middle square. Folded, they become the bottom, front, right, back, top and left: 6 different faces.")]
for k, (lab, ok, _) in enumerate(CUBE_PARTS):
    check(is_cube_net(cube_choices[k]), ok, f"p.61 Q1(a) net {lab} reason")
q82.append(per_figure("Exercise 1 (a)", 61, "Tick (✓) all the nets that form the given solid.<br>(a) Cube",
           "Imagine folding each net. If 2 squares land on the same face, it is not a cube net.",
           "A cube has <b>6 faces</b>. Fold each net in your mind: every square must land on a <b>different face</b> (bottom, top, front, back, left, right). If 2 squares land on the same face, one face stays open.",
           "Look at net {lab}. Fold it in your mind. Does every square land on a different face?",
           CUBE_PARTS, "So tick nets <b>1, 2, 4, 5 and 6</b>.", "Nets 1, 2, 4, 5 and 6 (not net 3)", "Net 3 has two squares that fold onto the same face, so the cube cannot close.", fig61))

# Exercise 1 (b): triangular pyramid nets
s = 50
tri_h = s * math.sqrt(3) / 2
strip4 = [poly(eq_tri(30, 20, s), ORANGE), poly([[30 + s / 2, 20], [30 + 1.5 * s, 20], [30 + s, 20 + tri_h]], ORANGE),
          poly(eq_tri(30 + s, 20, s), ORANGE), poly([[30 + 1.5 * s, 20], [30 + 2.5 * s, 20], [30 + 2 * s, 20 + tri_h]], ORANGE)]
big = [poly([[230, 20], [330, 20], [280, 20 + 2 * tri_h]], "#FFAB91"), seg([255, 20 + tri_h], [305, 20 + tri_h]),
       seg([255, 20 + tri_h], [280, 20]), seg([305, 20 + tri_h], [280, 20])]
sqnet = shift(sq_pyr_net, -60, 170)
# Book p.62 choice 4: FOUR triangles meet at one vertex. A tetrahedron
# has only THREE faces at each vertex, so face-count alone is insufficient.
four_fan = [poly(t, BLUE) for t in [
    [[230,200],[230,250],[273.3,225]],
    [[230,250],[273.3,275],[273.3,225]],
    [[273.3,275],[316.6,250],[273.3,225]],
    [[316.6,250],[316.6,200],[273.3,225]]]]
fig62 = F(G(strip4, "1") + [txt(20, 15, "1", 18)] + G(big, "2") + [txt(220, 15, "2", 18)] + G(sqnet, "3") + [txt(20, 185, "3", 18)] + G(four_fan, "4") + [txt(220, 190, "4", 18)]
          + G(shift(tri_pyramid(160, 0, 140, 110, GREEN), 300, 130), "ref"), 560, 400)
TRI_PARTS = [
    ("1", True, "Net 1 is a strip of 4 triangles, pointing up and down in turn. When you fold it, the first and the last triangles meet and close the pyramid: 4 faces, and 3 faces meet at every corner."),
    ("2", True, "Net 2 is a big triangle cut into 4 small triangles. The middle one is the base. The 3 corner triangles fold up and meet at the top point."),
    ("3", False, "Net 3 has a square in the middle with 4 triangles around it. That folds into a square pyramid (5 faces), not this triangular pyramid (4 faces)."),
    ("4", False, "In net 4 all 4 triangles meet at one point. On this pyramid only 3 faces meet at a corner, so the 4th triangle has nowhere to go: faces overlap and a gap stays open.")]
PART_VERDICTS["p.62 Q1(b)"] = {"strip4": True, "four_fan": False}
q82.append(per_figure("Exercise 1 (b)", 62, "Tick (✓) all the nets that form the given solid.<br>(b) Pyramid (a triangular pyramid)",
           "This pyramid has 4 faces, and all 4 are triangles.",
           "This triangular pyramid has <b>4 faces, all triangles</b>: a triangle base and 3 triangle sides. At every corner exactly <b>3 faces</b> meet.",
           "Look at net {lab}. Count the triangles and check how they meet. Can it fold into this pyramid?",
           TRI_PARTS, "So tick nets <b>1 and 2</b>.", "Nets 1 and 2", "Nets 1 and 2 fold into the pyramid without overlapping faces.", fig62))

# Exercise 1 (c): cuboid with square ends, length 4
u = 22
net_c = [rect(50, 10, u, u, ORANGE), rect(50 + u, 10, 4 * u, u, ORANGE), rect(50 + u, 10 + u, 4 * u, u, ORANGE), rect(50 + 5 * u, 10 + u, u, u, ORANGE),
         rect(50 + 5 * u, 10 + 2 * u, u, 4 * u, ORANGE), rect(50 + 6 * u, 10 + 2 * u, u, 4 * u, ORANGE)]
net_faces = sorted([(1, 1), (1, 1), (4, 1), (4, 1), (4, 1), (4, 1)])


def faces_of(a, b, c):
    return sorted([tuple(sorted(x, reverse=True)) for x in [(a, b), (a, b), (b, c), (b, c), (a, c), (a, c)]])


choices = [("1", (1, 1, 1)), ("2", (4, 3, 1)), ("3", (1, 1, 4)), ("4", (3, 1, 4))]
for k, dims in choices:
    check(faces_of(*dims) == sorted(tuple(sorted(x, reverse=True)) for x in net_faces), k == "3", f"p.63 cuboid {k}")
fig63 = F(G(net_c, "ref") + G(cuboid(20, 260, 30, 30, 20, PURPLE), "1") + [txt(40, 330, "1", 18)] + G(cuboid(90, 270, 110, 25, 70, ORANGE), "2") + [txt(140, 330, "2", 18)]
          + G(cuboid(240, 190, 30, 110, 20, BLUE), "3") + [txt(255, 330, "3", 18)] + G(cuboid(320, 200, 30, 100, 70, GREEN), "4") + [txt(345, 330, "4", 18)], 420, 340)
SOLID_PARTS = [
    ("1", False, "Solid 1 is a cube: all 6 faces are squares. The net has 4 long rectangles, so it cannot make a cube."),
    ("2", False, "Solid 2 is wide and flat. Its faces are big rectangles and it has no square ends, but the net has 2 square ends."),
    ("3", True, "Solid 3 is long and thin with 2 square ends. Its 6 faces are 2 small squares and 4 long rectangles, exactly like the net."),
    ("4", False, "Solid 4 is tall, but its ends are rectangles, not squares. The net has 2 square ends, so it does not match.")]
for lab, ok, _ in SOLID_PARTS:
    check(faces_of(*dict(choices)[lab]) == sorted(tuple(sorted(x, reverse=True)) for x in net_faces), ok, f"p.63 solid {lab} reason")
q82.append(per_figure("Exercise 1 (c)", 63, "Tick (✓) the solid that the given net forms.<br>(c) Cuboid",
           "Look at the faces in the net: 2 small squares and 4 long rectangles.",
           "Look at the net first. It has <b>2 small squares</b> (the ends) and <b>4 long rectangles</b> (the sides). So the cuboid is <b>long and thin with square ends</b>.",
           "Look at solid {lab}. Does it have 2 square ends and 4 long rectangle sides?",
           SOLID_PARTS, "So tick solid <b>3</b>.", "Solid 3 (the tall, thin cuboid)", "Its faces match the net: 2 squares and 4 long rectangles.", fig63))

# Exercise 2: prism net positions a, b, c
fig64 = F([rect(110, 80, 110, 40, BLUE), rect(110, 120, 110, 40, BLUE), poly([[110, 80], [110, 120], [70, 100]], BLUE),
           poly([[220, 120], [220, 160], [260, 140]], BLUE),
           {"t": "poly", "p": [[70, 100], [110, 80], [70, 0], [30, 20]], "fill": "none"}, txt(65, 50, "a", 18),
           {"t": "poly", "p": [[220, 80], [330, 80], [330, 120], [220, 120]], "fill": "none"}, txt(280, 106, "b", 18),
           {"t": "poly", "p": [[110, 160], [220, 160], [220, 200], [110, 200]], "fill": "none"}, txt(165, 186, "c", 18)], 360, 220)
for it in fig64["items"]:
    if it.get("fill") == "none":
        it["fill"] = "#ffffff"
POS_PARTS = [
    ("a", True, "Place a is on the slanted side of the left triangle. That edge has no face yet. The new rectangle folds round and becomes the third side of the tube, so the tube closes."),
    ("b", False, "Place b is joined to the short end of the top rectangle. When you fold it, it lands on the end of the tube where the right triangle already is. They overlap, and one long side of the tube stays open."),
    ("c", True, "Place c is below the bottom rectangle. The 3 rectangles make a strip that rolls into a tube, and the 2 triangles close the 2 ends.")]
q82.append(per_figure("Exercise 2", 64, "Janice wants to make a prism from a net. What are the possible positions, a, b or c, that she should place the rectangular face to complete the net of the prism?",
           "The net needs 3 rectangles in a ring. The new rectangle must join on to make the third side of the tube.",
           "The net has <b>2 rectangles</b> and <b>2 triangles</b>. A triangular prism needs <b>3 rectangles</b>, so one more is needed. It must join on so the 3 rectangles go round the triangles and make a closed tube.",
           "Look at place {lab}. If the rectangle goes there, does the net fold into the prism?",
           POS_PARTS, "So Janice can use place <b>a or c</b>.", "a or c", "Positions a and c both make the 3 rectangles join edge to edge around the triangles.", fig64))

# Exercise 3: complete cube nets on a 7 x 7 grid
blue = [(3, 1), (3, 2), (3, 3), (3, 4)]
ex3 = [("(a)", [(2, 1), (4, 1)]), ("(b)", [(2, 1), (4, 2)]), ("(c)", [(2, 1), (4, 3)]), ("(d)", [(2, 1), (4, 4)])]
for part, pink in ex3:
    check(is_cube_net(blue + pink), True, f"p.64 Q3 {part}")
    fg = F([{"t": "grid", "x": 20, "y": 20, "cols": 7, "rows": 7, "size": 26}] + cells_fig(blue, BLUE, 26, 20, 20) + cells_fig(pink, "#F48FB1", 26, 20, 20), 230, 230)
    solution = fg
    fg = F([{ "t": "grid", "x": 20, "y": 20, "cols": 7, "rows": 7, "size": 26}] + cells_fig(blue, BLUE, 26, 20, 20), 230, 230)
    q82.append(Q(f"Exercise 3 {part}", 64, "Six incomplete nets of a cube are shown below. Color 2 more squares in each grid to complete 6 different nets of a cube. (The blue squares are given.)",
                 "A column of 4 squares makes the 4 sides around the cube. You need a top and a bottom.",
                 ["The 4 blue squares in a column fold round into a ring: front, top, back, bottom.",
                  "You still need the 2 side faces: <b>one square on the left</b> of the column and <b>one on the right</b>.",
                  "They can be next to any of the 4 blue squares, one on each side.",
                  "The pink squares show the answer in the key. Fold it in your mind: all 6 faces are different ✓"],
                 "See the pink squares in the picture", "One square on each side of the column of 4 always makes a cube net.", fg))
    q82[-1]["answerFig"] = solution

flash82 = [
    {"front": "Net", "back": "A flat figure that folds to make a solid"},
    {"front": "Net of a cube", "back": "6 squares joined edge to edge"},
    {"front": "How many different nets does a cube have?", "back": "11"},
    {"front": "Net of a cuboid", "back": "6 rectangles in 3 matching pairs"},
    {"front": "Net of a triangular prism", "back": "3 rectangles and 2 triangles"},
    {"front": "Net of a square pyramid", "back": "1 square and 4 triangles"},
    {"front": "Net of a triangular pyramid", "back": "4 triangles"},
    {"front": "Net of a cylinder", "back": "1 rectangle and 2 circles"},
    {"front": "Net of a cone", "back": "1 fan shape (sector) and 1 circle"},
    {"front": "Net of a hexagonal pyramid", "back": "1 hexagon and 6 triangles"},
]
match82 = [["Cube", "6 squares"], ["Cylinder", "Rectangle + 2 circles"], ["Cone", "Fan shape + circle"],
           ["Square pyramid", "Square + 4 triangles"], ["Triangular prism", "3 rectangles + 2 triangles"],
           ["Triangular pyramid", "4 triangles"], ["Cuboid", "3 pairs of rectangles"], ["Hexagonal pyramid", "Hexagon + 6 triangles"]]
quiz82 = [
    {"q": "A net with 1 rectangle and 2 circles makes a…", "options": ["Cylinder", "Cone", "Prism", "Sphere"]},
    {"q": "A net with a fan shape and 1 circle makes a…", "options": ["Cone", "Cylinder", "Pyramid", "Sphere"]},
    {"q": "A net with 1 square and 4 triangles makes a…", "options": ["Square pyramid", "Cube", "Triangular prism", "Cone"]},
    {"q": "A net with 3 rectangles and 2 triangles makes a…", "options": ["Triangular prism", "Triangular pyramid", "Cuboid", "Square pyramid"]},
    {"q": "How many squares are in a net of a cube?", "options": ["6", "4", "8", "12"]},
    {"q": "How many triangles are in a net of a triangular pyramid?", "options": ["4", "3", "5", "6"]},
    {"q": "A row of 4 squares with 2 squares on the same side. Is it a cube net?", "options": ["No, 2 squares land on the same face", "Yes", "Only if they are big", "Yes, any 6 squares work"]},
    {"q": "A net of a hexagonal pyramid has how many triangles?", "options": ["6", "5", "7", "12"]},
    {"q": "How many different nets does a cube have?", "options": ["11", "6", "1", "24"]},
    {"q": "A cuboid net has 6 rectangles in…", "options": ["3 matching pairs", "2 matching groups of 3", "6 different sizes", "1 size only"]},
    {"q": "Which shape can NOT be part of a cylinder's net?", "options": ["Triangle", "Rectangle", "Circle", "None of these"]},
]
sections.append({"id": "8-2", "title": "Nets of Solids", "short": "2. Nets of Solids", "pages": "p.54 to 64",
                 "learn": learn82, "questions": q82, "flash": flash82, "match": match82, "quiz": quiz82})

# ==================================================================
# UNIT 8 CHALLENGE (p.65 to 70)
# ==================================================================
def prism_fve(n):
    return n + 2, 2 * n, 3 * n


def pyramid_fve(n):
    return n + 1, n + 1, 2 * n


rows = [("cube", (6, 8, 12), prism_fve(4)), ("cuboid", (6, 8, 12), prism_fve(4)), ("prism", (5, 6, 9), prism_fve(3)), ("pyramid", (5, 5, 8), pyramid_fve(4))]
for name, key, calc in rows:
    check(calc == key, True, f"p.65 {name} F, V, E")
    check(key[0] + key[1] - key[2], 2, f"p.65 {name} F + V - E")
check((26 - 10 - 10) / 2, 3, "p.68 shortest side")
check(12 * 10 * 3, 360, "p.68 volume")
check(360 / 3 / 10, 12, "p.68 check")

fig65 = F(cuboid(20, 70, 70, 70, 40, BLUE) + cuboid(130, 90, 100, 50, 40, GREEN) + tri_prism(270, 70, 70, 70, 60, ORANGE)
          + shift(square_pyramid(0, 0, 100, 110, PINK), 440, 150), 520, 180)
pts_ps = []
s10, s3, s12 = 10 * 8, 3 * 8, 12 * 8
x0, y0 = 44, 40
fig67 = F([rect(x0, y0 + s3, s10, s12, BLUE), rect(x0, y0, s10, s3, BLUE), rect(x0 + s10, y0 + s3, s3, s12, BLUE),
           rect(x0 + s10 + s3, y0 + s3, s10, s12, BLUE), rect(x0 + 2 * s10 + s3, y0 + s3, s3, s12, BLUE),
           rect(x0 + s10 + s3, y0 + s3 + s12, s10, s3, BLUE),
           txt(x0 + s10 / 2, y0 - 8, "10 cm", 15, color="#1565c0"), txt(x0 - 26, y0 + s3 + s12 / 2 + 5, "12 cm", 15, color="#1565c0"),
           seg([x0, y0 + s3 + s12 + s3 + 18], [x0 + 2 * s10 + 2 * s3, y0 + s3 + s12 + s3 + 18], width=1.5),
           txt(x0 + s10 + s3, y0 + s3 + s12 + s3 + 38, "26 cm", 15, color="#1565c0")], 300, 240)
fig69 = F(square_pyramid(110, 200, 160, 180, PINK) + [seg([62, 120], [150, 120], True, 1.5), seg([62, 120], [101, 103], True, 1.5),
                                                     seg([101, 103], [145, 104])], 320, 230)
# p.66 Performance Task: the book's cuboid (8 x 4 x 3 units) and its net; the answer shows another net (answers vary).
def _cells(rs, g, x0, y0, fill):
    return [rect(x0 + x * g, y0 + y * g, w * g, h * g, fill) for x, y, w, h in rs]
PERF_GIVEN = [(0, 3, 3, 4), (3, 3, 8, 4), (11, 3, 3, 4), (14, 3, 8, 4), (3, 0, 8, 3), (3, 7, 8, 3)]
PERF_ANSWER = [(3, 0, 4, 3), (3, 3, 4, 8), (3, 11, 4, 3), (3, 14, 4, 8), (0, 3, 3, 8), (7, 3, 3, 8)]
for _net in (PERF_GIVEN, PERF_ANSWER):
    assert sorted(tuple(sorted((w, h))) for _, _, w, h in _net) == sorted([(4, 8), (4, 8), (3, 8), (3, 8), (3, 4), (3, 4)]), "p.66 net faces"
    check(sum(w * h for _, _, w, h in _net), 2 * (8 * 4 + 8 * 3 + 4 * 3), "p.66 net area")
perf_given = _cells(PERF_GIVEN, 1, 0, 0, ORANGE)       # unit squares, folded by tools/check_nets.py
perf_answer = _cells(PERF_ANSWER, 1, 0, 0, PINK)
fig66 = F(_cells(PERF_GIVEN, 12, 24, 34, ORANGE) + [txt(90, 26, "8 units", 14), txt(12, 82, "3 units", 13), txt(90, 166, "4 units", 13)], 320, 180)
fig66["alt"] = "A net of the cuboid: a row of 4 faces with 1 face above and 1 face below. Sizes 8 units, 4 units and 3 units."
fig66_ans = F(_cells(PERF_ANSWER, 10, 110, 10, PINK) + [txt(60, 130, "3 units", 13), txt(150, 250, "4 units", 13), txt(260, 130, "8 units", 13)], 320, 260)
fig66_ans["alt"] = "Another net of the same cuboid: a column of 4 faces with 1 face on each side."
perf = Q("Performance Task", 66,
      "Activity: Draw a net to make a cuboid. A cuboid and one of its nets are shown below. "
      "Draw another net of the cuboid in the square grid based on the dimensions given. Shade the faces.",
      "List the sizes of the 6 faces first. A cuboid has 3 pairs of faces that are the same size.",
      ["The cuboid is <b>8 units</b> long, <b>4 units</b> wide and <b>3 units</b> high.",
       "It has <b>6 faces</b> in 3 pairs: 2 faces of 8 × 4, 2 faces of 8 × 3 and 2 faces of 4 × 3.",
       "Draw a column, one face under the other: 4 × 3, then 4 × 8, then 4 × 3, then 4 × 8. Each face is 4 units wide.",
       "Next to the first 4 × 8 face, draw a 3 × 8 face on the left and a 3 × 8 face on the right.",
       "Check: 6 faces, each pair the same size, and the 2 faces of a pair never touch side by side. Then <b>shade the faces</b>."],
      "Answers vary. One possible net is shown.",
      "Any net works if it has the 6 faces (2 of 8 × 4, 2 of 8 × 3, 2 of 4 × 3) and folds into the cuboid with no gaps and no overlaps.", fig66)
perf["answerFig"] = fig66_ans
qch = [
    Q("Let's Think Along", 65,
      "Find the number of faces (F), vertices (V) and edges (E) of a cube, a cuboid, a prism and a pyramid. "
      "Then find F + V - E for each one. What do you notice?",
      "Count carefully. Mark each face, vertex or edge as you count it.",
      ["<b>Cube</b>: F = 6, V = 8, E = 12. 6 + 8 - 12 = <b>2</b>",
       "<b>Cuboid</b>: F = 6, V = 8, E = 12. 6 + 8 - 12 = <b>2</b>",
       "<b>Triangular prism</b>: F = 5 (2 triangles + 3 rectangles), V = 6, E = 9. 5 + 6 - 9 = <b>2</b>",
       "<b>Square pyramid</b>: F = 5 (1 square + 4 triangles), V = 5, E = 8. 5 + 5 - 8 = <b>2</b>",
       "Every answer is 2!"],
      "F + V - E = 2 for all of them", "For these solids, faces + vertices - edges always equals 2.", fig65),
    perf,
    Q("Problem Solving", 67, "The figure shows a net of a cuboid. Find the volume of the cuboid.",
      "The 26 cm is made of 4 sides: 10 cm, the short side, 10 cm, the short side.",
      ["<b>Understand:</b> The net is a cuboid. We know 10 cm, 12 cm and 26 cm. We must find the volume.",
       "Along the 26 cm there are 4 faces: 10 cm + short + 10 cm + short.",
       "Short side + short side = 26 - 10 - 10 = 6 cm",
       "Short side = 6 ÷ 2 = <b>3 cm</b>",
       "Volume of cuboid = Length × Width × Height = 12 × 10 × 3",
       "12 × 10 = 120, 120 × 3 = <b>360 cm³</b>",
       "<b>Check:</b> work backward. 360 ÷ 3 = 120 and 120 ÷ 10 = 12 ✓"],
      "360 cm³", "The cuboid is 12 cm by 10 cm by 3 cm, and 12 × 10 × 3 = 360.", fig67),
    Q("Math Journal", 69,
      "If Su Ling were to cut a pyramid into 2 pieces as shown below, would she get a pyramid and a prism? Give your reasons.",
      "A prism has 2 end faces that are the same shape AND size. Look at the bottom piece.",
      ["The top piece has a flat base and triangle faces that meet at a vertex. It <b>is a pyramid</b>.",
       "The bottom piece has a small square on top and a big square at the bottom. They are <b>not the same size</b>.",
       "Its side faces are not rectangles or parallelograms (they are trapeziums).",
       "So the bottom piece is <b>not a prism</b>."],
      "She would get a pyramid, but not a prism.",
      "A prism needs identical faces at opposite ends and rectangle (or parallelogram) sides. The bottom piece has neither.", fig69),
]
sections.append({"id": "8-ch", "title": "Unit 8 Challenge", "short": "⭐ Challenge", "pages": "p.65 to 70",
                 "learn": [
                     L("Idea", "Unit 8 big ideas", "<p><b>Cone</b>: 1 circle + 1 curved face. <b>Cylinder</b>: 2 circles + 1 curved face. "
                       "<b>Sphere</b>: no flat face.</p><p><b>Pyramid</b>: base + triangles meeting at a vertex. <b>Prism</b>: same shape at both ends.</p>", None, 70),
                     L("Idea", "Faces, vertices and edges", "<p><b>Face</b>: a flat surface. <b>Edge</b>: where 2 faces meet. <b>Vertex</b>: a corner point.</p>"
                       "<p>For these solids: <b>F + V - E = 2</b>.</p>", fig65, 65),
                     L("Example", "Volume of a cuboid (from Unit 12 ideas)", "<p>Volume = Length × Width × Height.</p><p>A 2 cm by 3 cm by 4 cm box: 2 × 3 × 4 = <b>24 cm³</b>.</p>", None, 68),
                 ],
                 "questions": qch, "flash": flash81[:6] + flash82[:6],
                 "match": [["Cube F + V - E", "6 + 8 - 12 = 2"], ["Square pyramid faces", "5"], ["Prism edges (triangle ends)", "9"],
                           ["Cuboid vertices", "8"], ["Net of a cone", "Fan + circle"], ["Net of a cylinder", "Rectangle + 2 circles"],
                           ["Pyramid", "Triangles meet at a vertex"], ["Prism", "Same ends"]],
                 "quiz": quiz81[:5] + quiz82[:5] + [
                     {"q": "A cube has 6 faces and 8 vertices. How many edges?", "options": ["12", "14", "8", "6"]},
                     {"q": "A cuboid is 12 cm by 10 cm by 3 cm. What is its volume?", "options": ["360 cm³", "25 cm³", "120 cm³", "36 cm³"]}]})
check(2 * 3 * 4, 24, "challenge example")
check(6 + 8 - 2, 12, "quiz edges")

unit = {"unit": "08", "title": "3D Shapes", "pages": "p.47 to 70", "sections": sections,
        "expectedPages": {"8-1": [51, 52, 53], "8-2": [60, 61, 62, 63, 64], "8-ch": [65, 66, 67, 69]}}

if PROBLEMS:
    print("MATHS CHECK FAILED. Nothing was written. Add these to content/CHECK-ME.md:")
    for p in PROBLEMS:
        print("  -", p)
    sys.exit(1)
# Guided Answers: the slide about a net gets the 3D folder for that net (keys = group-net in extra08.json "nets",
# made by tools/build_folds08.py: 1 = p.60 DL1, 2 = DL2, 3 = DL3, 4 = p.61, 5 = p.62, 6 = p.63, 7 = p.64 Ex 2, 8 = p.64 Ex 3, 9 = p.66)
N = None
STEP_NETS = {
    (60, "Do and Learn 1"): [N, "1-0", "1-1", "1-2", "1-3", N],
    (60, "Do and Learn 2"): [N, "2-0", "2-1", "2-2", "2-3", N],
    (60, "Do and Learn 3 (a)"): ["3-0"] * 3, (60, "Do and Learn 3 (b)"): ["3-1"] * 3,
    (60, "Do and Learn 3 (c)"): ["3-2"] * 3, (60, "Do and Learn 3 (d)"): ["3-3"] * 3,
    (61, "Exercise 1 (a)"): [N] + [f"4-{i}" for i in range(6)] + [N],
    (62, "Exercise 1 (b)"): [N] + [f"5-{i}" for i in range(4)] + [N],
    (63, "Exercise 1 (c)"): ["6-0"] * 6,
    (64, "Exercise 2"): [N, "7-0", "7-1", "7-2", N],
    (64, "Exercise 3 (a)"): [N, N, N, "8-0"], (64, "Exercise 3 (b)"): [N, N, N, "8-1"],
    (64, "Exercise 3 (c)"): [N, N, N, "8-2"], (64, "Exercise 3 (d)"): [N, N, N, "8-3"],
    (66, "Performance Task"): ["9-0", "9-0", "9-1", "9-1", "9-1"],
}
_used = set()
for _s in sections:
    for _q in _s["questions"]:
        _k = (_q["page"], _q["label"])
        if _k in STEP_NETS:
            assert len(STEP_NETS[_k]) == len(_q["steps"]), (_k, len(_q["steps"]))
            _q["stepNets"] = list(STEP_NETS[_k])
            _used.add(_k)
            _sa = _q.get("stepAnswers")
            if _sa:
                # the summary slide: the whole picture (no zoom), a big tick or cross beside every figure,
                # and the 3D folder for each net that works
                _last = len(_q["steps"]) - 1
                _ok = [(a["answer"].split("</b>")[0].replace("<b>", ""), a["ok"], STEP_NETS[_k][j]) for j, a in enumerate(_sa) if a]
                _good = []
                for _lab, _okv, _key in _ok:
                    if _okv and _key and _key not in _good:
                        _good.append(_key)
                _q["stepNets"][_last] = _good or None
                _q["stepNoFocus"] = [False] * _last + [True]
                _marks = []
                for _lab, _okv, _key in _ok:
                    _t = next((it for it in _q["fig"]["items"] if it["t"] == "txt" and str(it["s"]) == _lab), None)
                    assert _t, (_k, _lab, "no label on the picture")
                    _marks.append({"t": "txt", "at": [_t["at"][0] + 24, _t["at"][1] + 2], "s": "✓" if _okv else "✗", "size": 28,
                                   "bold": True, "color": "#2e7d32" if _okv else "#c62828"})
                _sf = _q.get("slideFigs") or [None] * len(_q["steps"])
                _sf[_last] = {"add": _marks}
                _q["slideFigs"] = _sf
assert _used == set(STEP_NETS), set(STEP_NETS) - _used
out = os.path.join(os.path.dirname(__file__), "..", "content", "unit08.json")
with open(out, "w", encoding="utf-8") as fh:
    json.dump(unit, fh, ensure_ascii=False, separators=(",", ":"))
n = sum(len(s["questions"]) for s in sections)
print(f"OK: all checks passed. Wrote content/unit08.json ({n} guided questions, {len(sections)} sections).")
