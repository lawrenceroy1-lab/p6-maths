"""Helpers for step-by-step Learn examples (added 15 Dec 2026).

A worked example card gets:
  html      the question only (plus "Press Show Step 1"),
  steps     one idea per step, the last step is the answer written the way the book writes it,
  stepFigs  one picture per step: the card's picture with the part the step talks about glowing orange
            and a short box under it. The answer step shows the plain picture.
Use apply(unit, cards) from a unit's script. It edits content/unitXX.json in place and is safe to run again.
"""
import copy
import json
import os

ROOT = os.path.join(os.path.dirname(__file__), "..")
GLOW, DONE, BLUE, RED = "#FFB74D", "#FFE0B2", "#1565c0", "#c62828"
PRESS = "<p>Press <b>Show Step 1</b> to see how.</p>"
FILLS = {"grid", "poly", "circle", "sector", "ell", "rect"}


def glow(a, b, color=GLOW, width=10):
    return {"t": "seg", "p": [a, b], "color": color, "width": width}


def seg(a, b, dash=False, color=None, width=None):
    d = {"t": "seg", "p": [a, b]}
    if dash:
        d["dash"] = True
    if color:
        d["color"] = color
    if width:
        d["width"] = width
    return d


def poly(pts, fill):
    return {"t": "poly", "p": list(pts), "fill": fill}


def pl(p, d):
    return {"t": "pl", "p": p, "d": d}


def ln(a, b, s, off=None):
    d = {"t": "len", "p": [a, b], "s": s}
    if off is not None:
        d["off"] = off
    return d


def txt(x, y, s, size=17, color=BLUE, bold=True):
    return {"t": "txt", "at": [x, y], "s": s, "size": size, "color": color, "bold": bold, "halo": True}


def ra(v, a, b):
    return {"t": "ra", "v": v, "a": a, "b": b}


def fig(pts, items, w=320, h=230):
    return {"w": w, "h": h, "pts": pts, "items": items}


def step(base, hl=(), add=(), box=None, fill=None, drop=()):
    """The card picture for one step.
    hl   glow items, drawn under the black lines (after the fills)
    add  items drawn on top
    box  lines for the box under the picture (English first, Thai last)
    fill {poly index: new colour} to light up a region
    drop item indexes to leave out (e.g. the "?" once a side is found)"""
    f = copy.deepcopy(base)
    its = [it for k, it in enumerate(f["items"]) if k not in drop]
    if fill:
        for k, col in fill.items():
            its[k] = dict(its[k], fill=col)
    k = 0
    while k < len(its) and its[k]["t"] in FILLS:
        k += 1
    # glowing sides are drawn again in black on top of the glow, so the line stays sharp
    redraw = [seg(g["p"][0], g["p"][1]) for g in hl if g.get("t") == "seg" and g.get("color") in (GLOW, DONE) and not g.get("keep")]
    f["items"] = its[:k] + list(hl) + redraw + its[k:] + list(add)
    if box:
        y0 = base["h"] + 6
        f["items"].append({"t": "box", "at": [base["w"] / 2, y0], "lines": list(box)})
        f["h"] = y0 + len(box) * 22 + 26
    return f


def check(a, b):
    assert abs(a - b) < 1e-9 if isinstance(a, float) or isinstance(b, float) else a == b, (a, b)


def apply(unit, cards):
    """cards: list of dicts {sec, title, html, steps: [(text, stepfig or None)], fig (optional), keep_art (default True)}"""
    path = os.path.join(ROOT, "content", f"unit{unit}.json")
    d = json.load(open(path, encoding="utf-8"))
    todo = {(c["sec"], c["title"]): c for c in cards}
    hit = 0
    for s in d["sections"]:
        for card in s.get("learn", []):
            c = todo.get((s["id"], card["title"]))
            if not c:
                continue
            hit += 1
            if c.get("fig") is not None:
                card["fig"] = c["fig"]
            if c.get("new_title"):
                card["title"] = c["new_title"]
            card["html"] = c["html"] + PRESS
            card["steps"] = [t for t, _ in c["steps"]]
            base = card.get("fig")
            if base:
                card["stepFigs"] = [f if f is not None else base for _, f in c["steps"]]
            else:
                card.pop("stepFigs", None)
            if c.get("keep_art") is False:
                card.pop("lessonArt", None)
    missing = [k for k in todo if k not in {(s["id"], c["title"]) for s in d["sections"] for c in s.get("learn", [])} and not todo[k].get("new_title")]
    raw = json.dumps(d, ensure_ascii=False)
    assert "—" not in raw and "–" not in raw, "dash found"
    json.dump(d, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f"OK: Unit {unit}: {hit} of {len(cards)} Learn examples now have step-by-step slides." + (f" Not found: {missing}" if missing else ""))


def angglow(P, v, a, b, r=30):
    """An orange slice that lights up the angle at corner v between v-a and v-b (P = the picture's points)."""
    import math
    pv, pa, pb = P[v] if isinstance(v, str) else v, P[a] if isinstance(a, str) else a, P[b] if isinstance(b, str) else b
    t1 = math.degrees(math.atan2(pa[1] - pv[1], pa[0] - pv[0])) % 360
    t2 = math.degrees(math.atan2(pb[1] - pv[1], pb[0] - pv[0])) % 360
    if (t2 - t1) % 360 > 180:
        t1, t2 = t2, t1
    if t2 < t1:
        t2 += 360
    return {"t": "sector", "c": list(pv), "r": r, "a0": round(t1, 2), "a1": round(t2, 2), "fill": GLOW, "color": GLOW}
