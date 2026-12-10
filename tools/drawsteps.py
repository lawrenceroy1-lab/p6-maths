"""Step-by-step drawing pictures for "Draw a triangle..." questions.

Each step is one short instruction plus a picture of ONLY the work done so far:
the new line is orange and the tool used (ruler, protractor, compass, set square) is drawn on it.
The finished triangle is never shown until the last step (and behind "Show the answer").

Every finished drawing is measured again here (sides in cm, angles in degrees) and
compared with the question and the answer key. Any difference goes to PROBLEMS and stops the build.
"""
import math

from geo import PROBLEMS

NEW = "#e65100"     # colour of the line drawn in this step
DONE = "#1f2a44"    # colour of lines from earlier steps


def dist(a, b):
    return math.hypot(b[0] - a[0], b[1] - a[1])


def angle(v, a, b):
    """Angle at v between rays v->a and v->b, in degrees."""
    t1 = math.atan2(a[1] - v[1], a[0] - v[0])
    t2 = math.atan2(b[1] - v[1], b[0] - v[0])
    d = abs(math.degrees(t1 - t2)) % 360
    return 360 - d if d > 180 else d


def towards(v, p, length):
    """Point at `length` pixels from v in the direction of p."""
    d = dist(v, p) or 1
    return [round(v[0] + (p[0] - v[0]) * length / d, 1), round(v[1] + (p[1] - v[1]) * length / d, 1)]


def screen_deg(v, p):
    """Direction from v to p, clockwise from 3 o'clock (the SVG way)."""
    return math.degrees(math.atan2(p[1] - v[1], p[0] - v[0]))


def circles_meet(P, Q, rP, rQ, up=True):
    """Point that is rP from P and rQ from Q (the upper one on screen when up=True)."""
    d = dist(P, Q)
    a = (rP * rP - rQ * rQ + d * d) / (2 * d)
    h = math.sqrt(max(rP * rP - a * a, 0))
    mx, my = P[0] + a * (Q[0] - P[0]) / d, P[1] + a * (Q[1] - P[1]) / d
    ox, oy = -(Q[1] - P[1]) / d * h, (Q[0] - P[0]) / d * h
    c1, c2 = [mx + ox, my + oy], [mx - ox, my - oy]
    best = min(c1, c2, key=lambda c: c[1]) if up else max(c1, c2, key=lambda c: c[1])
    return [round(best[0], 1), round(best[1], 1)]


class Drawing:
    """Builds the step pictures for one triangle. pts = all corners (pixels), cm = pixels per cm."""

    def __init__(self, pts, cm, w=340, h=250):
        self.pts, self.cm, self.w, self.h = dict(pts), cm, w, h
        self.done = []          # items kept from earlier steps
        self.steps, self.figs = [], []
        self.named = set()
        self.corners = list(pts)   # the 3 corners (ray ends added later are not corners)

    # ---- pieces -------------------------------------------------------------------------------
    def label(self, n):
        """Point name, pushed away from the middle of the triangle."""
        ps = [self.pts[k] for k in self.corners]
        cx = sum(p[0] for p in ps) / len(ps)
        cy = sum(p[1] for p in ps) / len(ps)
        p = self.pts[n]
        dx, dy = p[0] - cx, p[1] - cy
        L_ = math.hypot(dx, dy) or 1
        self.named.add(n)
        return {"t": "pl", "p": n, "d": [round(dx / L_ * 18, 1), round(dy / L_ * 18 + 7, 1)]}

    def fig(self, items):
        pts = {k: v for k, v in self.pts.items()}
        return {"w": self.w, "h": self.h, "pts": pts, "items": items}

    def step(self, text, new=(), tools=(), keep=None):
        """Add one step. `new` = items drawn in this step (shown orange), `tools` = tool pictures for this step only.
        `keep` = what stays for later steps (default: `new`, recoloured dark)."""
        hl = []
        for it in new:
            it = dict(it)
            if it["t"] in ("seg", "sector"):
                it["color"] = NEW
                it["width"] = 4
            if it["t"] == "circle":
                it["color"] = NEW
            hl.append(it)
        self.steps.append(text)
        self.figs.append(self.fig(list(tools) + self.done + hl))
        for it in (new if keep is None else keep):
            it = dict(it)
            if it["t"] in ("seg", "sector"):
                it.pop("color", None)
                it.pop("width", None)
                if it["t"] == "sector":
                    it["color"] = "#90a4ae"
            self.done.append(it)

    # ---- the 4 kinds of step ------------------------------------------------------------------
    def ruler_line(self, a, b, text, show_len=None, name=(), side=1, len_pos=None):
        """Draw the straight line a-b with a ruler (both a and b are named points)."""
        new = [{"t": "seg", "p": [a, b]}] + [self.label(n) for n in name]
        if show_len:
            new.append({"t": "len", "p": [a, b], "s": show_len, **({"pos": len_pos} if len_pos is not None else {})})
        # put the ruler body on the inside (towards the middle), so it never covers the length label outside
        A, B = self.pts[a], self.pts[b]
        ps = [self.pts[k] for k in self.corners]
        cx, cy = sum(p[0] for p in ps) / len(ps), sum(p[1] for p in ps) / len(ps)
        t = math.atan2(B[1] - A[1], B[0] - A[0])
        side = 1 if (-math.sin(t)) * (cx - A[0]) + math.cos(t) * (cy - A[1]) > 0 else -1
        tool = [{"t": "ruler", "p": [a, b], "cm": self.cm, "side": side}]
        self.step(text, new, tool)

    def protractor_mark(self, v, base_to, target, deg, text):
        """Put the protractor on v (0° along v->base_to) and mark `deg` on the side where `target` lies."""
        side = self._side(v, base_to, target, deg)
        tool = [{"t": "protractor", "v": v, "a": base_to, "mark": deg, "side": side, "r": 62}]
        self.step(text, [], tool, keep=[])

    def ray(self, v, target, text, extra=1.25):
        """Ruler from v through the mark: a long line in the direction of target (past it)."""
        end = f"{v}_{target}_ray"
        self.pts[end] = towards(self.pts[v], self.pts[target], dist(self.pts[v], self.pts[target]) * extra)
        new = [{"t": "seg", "p": [v, end]}]
        tool = [{"t": "ruler", "p": [v, end], "cm": self.cm, "side": -1 if self.pts[target][0] < self.pts[v][0] else 1}]
        self.step(text, new, tool)

    def compass_arc(self, centre, target, r_cm, text, spread=22):
        """Compass needle on centre, opened to r_cm, draw an arc through where target will be."""
        r = r_cm * self.cm
        d = screen_deg(self.pts[centre], self.pts[target])
        arc = {"t": "sector", "c": centre, "r": round(r, 1), "a0": round(d - spread, 1), "a1": round(d + spread, 1), "open": True}
        tool = [{"t": "compass", "c": centre, "r": round(r, 1), "deg": round(d + spread * 0.6, 1)}]
        self.step(text, [arc], tool)

    def set_square(self, v, base_to, target, text):
        side = 1 if self.pts[target][1] < self.pts[v][1] else -1
        end = f"{v}_{target}_ray"
        self.pts[end] = towards(self.pts[v], self.pts[target], dist(self.pts[v], self.pts[target]) * 1.2)
        tool = [{"t": "setsq", "v": v, "a": base_to, "side": side, "size": min(90, dist(self.pts[v], self.pts[target]) * 0.8)}]
        self.step(text, [{"t": "seg", "p": [v, end]}, {"t": "ra", "v": v, "a": base_to, "b": target}], tool)

    def mark_point(self, n, text, along=None, length_cm=None):
        """Find and name a corner (where 2 lines or 2 arcs cross, or measured along a line with the ruler)."""
        new = [{"t": "dot", "p": n, "color": NEW, "r": 5}, self.label(n)]
        tools = []
        if along and length_cm:
            tools = [{"t": "ruler", "p": [along, n], "cm": self.cm, "side": -1 if self.pts[n][0] < self.pts[along][0] else 1}]
        self.step(text, new, tools, keep=[self.label(n)])

    def join(self, a, b, text):
        self.ruler_line(a, b, text)

    def _side(self, v, base_to, target, deg):
        V, B, T = self.pts[v], self.pts[base_to], self.pts[target]
        base = math.atan2(B[1] - V[1], B[0] - V[0])
        best, side = None, 1
        for sd in (1, -1):
            t = base - sd * math.radians(deg)
            p = [V[0] + math.cos(t), V[1] + math.sin(t)]
            d = angle(V, p, T)
            if best is None or d < best:
                best, side = d, sd
        return side

    # ---- circles -------------------------------------------------------------------------------
    def centre(self, n, text):
        """Make a dot for the center and name it."""
        self.named.add(n)
        lab = {"t": "pl", "p": n, "d": [0, 24]}
        self.step(text, [{"t": "dot", "p": n, "color": NEW, "r": 5}, lab], keep=[{"t": "dot", "p": n}, lab])

    def set_compass(self, r_cm, text, at=None):
        """Open the compass to r_cm on a ruler (needle on 0 cm). Only the tools are shown."""
        x, y = at or (20, 18)
        self.pts["_r0"] = [x, y]
        self.pts["_r1"] = [x + (math.ceil(r_cm) + 1) * self.cm, y]
        tools = [{"t": "ruler", "p": ["_r0", "_r1"], "cm": self.cm, "side": 1},
                 {"t": "compass", "c": "_r0", "r": round(r_cm * self.cm, 1), "deg": 0}]
        self.step(text, [], tools, keep=[])

    def draw_circle(self, n, r_cm, text, deg=-40):
        r = round(r_cm * self.cm, 1)
        new = [{"t": "circle", "c": n, "r": r, "color": NEW}]
        keep = [{"t": "circle", "c": n, "r": r}]
        self.step(text, new, [{"t": "compass", "c": n, "r": r, "deg": deg}], keep=keep)

    def measure(self, a, b, text):
        """Measure a given line a-b with the ruler (nothing new is drawn)."""
        self.step(text, [], [{"t": "ruler", "p": [a, b], "cm": self.cm, "side": 1}], keep=[])

    def words(self, text):
        """A thinking step (a small sum), drawn on the same picture as before."""
        self.step(text, [], [], keep=[])

    # ---- the finished picture (only behind "Show the answer") ---------------------------------
    def answer_fig(self, corners, fill, angles=(), sides=(), rights=()):
        pts = {n: self.pts[n] for n in corners}
        items = [{"t": "poly", "p": list(corners), "fill": fill}]
        for v, s in angles:
            o = [n for n in corners if n != v]
            items.append({"t": "ang", "v": v, "a": o[0], "b": o[1], "s": s, "r": 24})
        for v in rights:
            o = [n for n in corners if n != v]
            items.append({"t": "ra", "v": v, "a": o[0], "b": o[1]})
        for a, b, s in sides:
            items.append({"t": "len", "p": [a, b], "s": s})
        items += [self.label(n) for n in corners]
        return {"w": self.w, "h": self.h, "pts": pts, "items": items}

    # ---- checks -------------------------------------------------------------------------------
    def check_side(self, a, b, cm, where):
        got = dist(self.pts[a], self.pts[b]) / self.cm
        if abs(got - cm) > 0.05:
            PROBLEMS.append(f"{where}: side {a}{b} is {got:.2f} cm in the drawing, should be {cm} cm")

    def check_angle(self, v, a, b, deg, where, tol=0.6):
        got = angle(self.pts[v], self.pts[a], self.pts[b])
        if abs(got - deg) > tol:
            PROBLEMS.append(f"{where}: angle at {v} is {got:.1f}° in the drawing, should be {deg}°")

    def check_sum(self, corners, where):
        a, b, c = corners
        s = angle(self.pts[a], self.pts[b], self.pts[c]) + angle(self.pts[b], self.pts[a], self.pts[c]) + angle(self.pts[c], self.pts[a], self.pts[b])
        if abs(s - 180) > 0.01:
            PROBLEMS.append(f"{where}: angles add up to {s:.2f}°")

    def out(self):
        return self.steps, self.figs
