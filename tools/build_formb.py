"""Builds content/formbXX.json: Unit Test B for each Maths unit.
Test B uses the unit's own lesson quiz questions that are NOT in the Test A bank (content/bankXX.json),
so pupils get a second, different set of questions from the same book lessons.
Unit 13 has only 11 such questions, so 9 new pattern questions are added (answers computed below).
Run: python3 tools/build_formb.py
"""
import json, re, pathlib
C = pathlib.Path(__file__).resolve().parent.parent / "content"
plain = lambda s: re.sub(r"<[^>]+>", "", str(s)).strip().lower()

def seq(a, d, n): return a + (n - 1) * d
def u13_new():
    out = []
    for name, a, d, n in [("Lily", 4, 6, 15), ("Tom", 9, 5, 21), ("Emma", 2, 8, 12), ("James", 11, 4, 25), ("Sophie", 6, 9, 10)]:
        t = [seq(a, d, k) for k in range(1, 5)]
        ans = seq(a, d, n)
        out.append({"q": f"{name} writes the pattern {', '.join(map(str, t))}, … What is term {n}?",
                     "options": [str(ans), str(ans + d), str(ans - d), str(a + n * d + 1)],
                     "why": f"The rule is add {d}. Term {n} = {a} + ({n} − 1) × {d} = {a} + {(n - 1) * d} = {ans}."})
    for a, d in [(5, 7), (12, 3)]:
        t = [seq(a, d, k) for k in range(1, 5)]
        out.append({"q": f"What is the rule for {', '.join(map(str, t))}, …?",
                     "options": [f"Add {d} each time", f"Add {d + 1} each time", "Multiply by 2", f"Add {a} each time"],
                     "why": f"{t[1]} − {t[0]} = {d}, {t[2]} − {t[1]} = {d}. Each term is {d} more than the one before."})
    out.append({"q": "Square pattern: Figure 1 = 1, Figure 2 = 4, Figure 3 = 9. How many squares in Figure 11?",
                "options": ["121", "22", "33", "100"], "why": "Figure n has n × n squares. 11 × 11 = 121."})
    out.append({"q": "One table seats 4. Two joined tables seat 6, three seat 8 (rule 2 + tables × 2). How many seats for 15 joined tables?",
                "options": ["32", "30", "60", "34"], "why": "2 + 15 × 2 = 2 + 30 = 32."})
    for q in out: q["src"] = "Unit 13: extra practice"
    return out

for u in ["07", "08", "09", "10", "11", "12", "13", "14", "review"]:
    bank = json.loads((C / f"bank{u}.json").read_text())["questions"]
    unit = json.loads((C / f"unit{u}.json").read_text())
    seen = {plain(q["q"]) + "|" + plain(q["options"][0]) for q in bank}
    qs = []
    for s in unit.get("sections", []):
        for q in s.get("quiz") or []:
            o = q.get("options") or []
            if len(o) < 2: continue
            k = plain(q["q"]) + "|" + plain(o[0])
            if k in seen: continue
            seen.add(k)
            title = s.get("title", "")
            x = {"q": q["q"], "options": [str(v) for v in o],
                 "why": q.get("why") or f"The answer is {o[0]}. Look back at the lesson: {title}.",
                 "src": q.get("src") or f"Lesson: {title}"}
            if q.get("fig"): x["fig"] = q["fig"]
            qs.append(x)
    if u == "13": qs += u13_new()
    (C / f"formb{u}.json").write_text(json.dumps({"unit": u, "form": "B", "questions": qs}, ensure_ascii=False, indent=1))
    print(u, len(qs))
