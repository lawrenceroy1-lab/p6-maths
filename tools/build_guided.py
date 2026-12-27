"""Builds content/guidedXX.json: every book question of a unit (Do and Learn, Exercise, Review, end pages)
as small guided steps for Practice, plus a test version of each question for the Unit Test pool.

How it works (Lawrence, 25 Dec 2026: "each step earns them a point", hints cost a little):
- The steps come from the Guided Answers in content/unitXX.json (already checked against the answer key).
- A step whose result is in bold (or ends "= number") becomes a question: the result is hidden and the
  pupil types it (or picks from 4 choices). Other steps are read and the pupil presses Next.
- The final result becomes the Unit Test version, asked against the book's own answer line.

Run:  python3 tools/build_guided.py 09        (or "all")
"""
import json
import math
import random
import re
import sys

VOCAB = [
    ["compass", "ruler", "protractor", "set square"],
    ["equilateral", "isosceles", "scalene"],
    ["acute", "obtuse", "right"],
    ["acute-angled", "obtuse-angled", "right-angled"],
    ["cube", "cuboid", "cone", "cylinder", "sphere", "pyramid", "prism", "triangular prism", "square pyramid", "triangular pyramid"],
    ["centre", "center", "radius", "diameter", "chord", "circumference", "arc"],
    ["perimeter", "area", "volume", "capacity"],
    ["yes", "no"],
    ["can", "cannot"],
    ["larger", "smaller", "the same"],
    ["more", "less", "the same"],
]
NUM = re.compile(r"^(?P<pre>[^\d]*?)(?P<num>\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)(?P<suf>\s*(?:cm²|m²|km²|mm²|cm³|m³|cm|mm|km|m|°|baht|ml|l|kg|g|%|litres|toothpicks|sticks|squares|tiles|pupils|students|people|cubes)?)$")


def plain(h):
    h = re.sub(r'<span class="th"[^>]*>[\s\S]*?</span>', " ", h)
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h)).strip()


def fmt(v, dec, commas):
    if abs(v - round(v)) < 1e-9:
        dec = 0                                      # 464, not 464.0
    return f"{v:,.{dec}f}" if v >= 1000 else f"{v:.{dec}f}"   # book style: 1,720


def numeric_wrongs(a0, step_plain, rnd):
    m = NUM.match(a0)
    if not m:
        return None
    pre, num, suf = m.group("pre"), m.group("num"), m.group("suf")
    if re.search(r"[A-Za-z]{2,}", pre) and not pre.strip().endswith("="):
        return None
    n = float(num.replace(",", ""))
    dec = len(num.split(".")[1]) if "." in num else 0
    commas = "," in num or n >= 10000
    if n == 0:
        return None
    mag = 10 ** max(0, math.floor(math.log10(n)) - 1) if n >= 1 else 10 ** -dec
    if dec and mag < 1:
        mag = max(mag, 10 ** -dec)
    c = []
    if suf.strip() == "°":
        c += [180 - n, 360 - n, 90 - n, n + 10, n - 10, n * 2, n / 2]
    else:
        c += [n * 2, n / 2, n + mag, n - mag, n + 2 * mag, n * 10, n / 10] + ([n + 1, n - 1] if n < 100 else [])
    ops = [float(x.replace(",", "")) for x in re.findall(r"\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?", step_plain)]
    ops = [o for o in ops if o != n and o > 0]
    if len(ops) >= 2:
        c += [ops[0] + ops[1], abs(ops[0] - ops[1]), ops[0] * ops[1]]
    out, seen = [], {fmt(n, dec, commas)}
    for v in c:
        if v <= 0 or (suf.strip() == "°" and v > 360):
            continue
        if abs(round(v, dec) - v) > 1e-9:          # keep the same number of decimal places as the book answer
            continue
        s = fmt(round(v, dec), dec, commas)
        if s in seen:
            continue
        seen.add(s)
        out.append(pre + s + suf)
    rnd.shuffle(out)
    return out[:3] if len(out) >= 3 else None


def word_wrongs(a0, rnd):
    low = a0.lower().strip()
    for g in VOCAB:
        if low in g:
            others = [w for w in g if w != low and not (low in ("centre", "center") and w in ("centre", "center"))]
            rnd.shuffle(others)
            if len(others) < 3:
                return others[:3] if others else None
            return others[:3]
    return None


def pick(step_html):
    """Returns (a0, how) for the result that the step asks for, or None for a read-only step."""
    en = step_html.split('<span class="th"')[0]
    if re.match(r"\s*<b>\s*Answer\s*</b>", en):
        return None                                    # the summary slide: shown at the end, like the book
    bs = re.findall(r"<b>(.*?)</b>", en)
    if bs:
        a = plain(bs[-1])
        if a and len(a) <= 24 and not re.search(r"[×+÷=]|\d\s*-\s*\d|\?", a):
            return a, "b"
        return None
    m = re.search(r"[×+÷-][^=,:]*=\s*(\d[\d,]*(?:\.\d+)?\s*(?:cm²|m²|cm³|m³|cm|m|°)?)\s*\.?\s*$", plain(en))
    if m:                                              # "3.14 × 81 = 254.34 cm²": a worked sum, not a given length
        return m.group(1).strip(), "eq"
    return None


def key(label, page):
    return re.sub(r"[^a-z0-9()]", "", label.lower().replace("review q", "review ")) + "|" + str(page)


def build(uid):
    u = json.load(open(f"content/unit{uid}.json", encoding="utf-8"))
    bank = json.load(open(f"content/bank{uid}.json", encoding="utf-8"))["questions"]
    in_bank, page_ans = set(), set()
    for b in bank:                                     # "Exercise 1(a), p.115" is already in the Unit Test bank
        m = re.match(r"(?:Unit \d+:\s*)?(.*?),?\s*p\.(\d+)$", b.get("src", ""))
        if m:
            in_bank.add(key(m.group(1), m.group(2)))
            page_ans.add(m.group(2) + "|" + plain(b["options"][0]).lower())   # same page, same answer: the same question
    out = []
    asks = reads = finals = 0
    for s in u["sections"]:
        for qi, q in enumerate(s["questions"]):
            score_qi = q.get("scoreQi", qi)  # preserve identity for corrections to printed question order
            rnd = random.Random(f"{uid}|{s['id']}|{score_qi}")
            steps = []
            for st in q["steps"]:
                p = pick(st)
                info = None
                if p:
                    a0, how = p
                    wr = numeric_wrongs(a0, plain(st), rnd) if re.search(r"\d", a0) else word_wrongs(a0, rnd)
                    if wr is not None:
                        info = {"a0": a0, "wr": wr, "at": how}
                steps.append(info)
                asks += info is not None
                reads += info is None
            last = next((x for x in reversed(steps) if x), None)
            final = None
            ans = plain(q.get("answer", ""))
            if last and len(last["wr"]) == 3 and last["a0"] in ans and ans.count(last["a0"]) == 1:
                final = {"a0": last["a0"], "wr": last["wr"], "line": ans.replace(last["a0"], "?")}
                if key(q["label"], q["page"]) in in_bank or f"{q['page']}|{last['a0'].lower()}" in page_ans:
                    final["dup"] = True                # the bank already has this question: the test uses the bank's one
                else:
                    finals += 1
            entry = {"sec": s["id"], "qi": qi, "label": q["label"], "page": q["page"], "steps": steps, "final": final}
            if score_qi != qi: entry["scoreQi"] = score_qi
            out.append(entry)
    json.dump({"unit": u["unit"], "questions": out}, open(f"content/guided{uid}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(f"Unit {uid}: {len(out)} book questions, {asks} steps to answer, {reads} steps to read, {finals} new in the Unit Test")
    return out


if __name__ == "__main__":
    arg = sys.argv[1] if len(sys.argv) > 1 else "all"
    ids = ["07", "08", "09", "10", "11", "12", "13", "14", "review"] if arg == "all" else [arg]
    for i in ids:
        build(i)
