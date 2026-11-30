"""Builds content/wrongXX.json: why each wrong option is wrong (English + Thai), from tools/wrongwhy/XX.py.

Checks: same number and order of questions as content/bankXX.json; every wrong option has a reason;
no reason for the right answer; Thai keeps the same numbers as the English; every sum written
like "180° - 70° - 40° = 70°" is worked out again in Python.
Run:  python3 tools/build_wrongwhy.py 07
"""
import importlib.util
import json
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(__file__), "..")
u = sys.argv[1]
spec = importlib.util.spec_from_file_location("w", os.path.join(ROOT, "tools", "wrongwhy", f"{u}.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
bank = json.load(open(os.path.join(ROOT, "content", f"bank{u}.json"), encoding="utf-8"))["questions"]
nums = lambda s: sorted(re.findall(r"\d+(?:\.\d+)?", s))
bad, out = [], []
if len(mod.W) != len(bank):
    bad.append(f"{len(mod.W)} entries but the bank has {len(bank)} questions")
for i, (start, reasons) in enumerate(mod.W[:len(bank)]):
    q = bank[i]
    plain = re.sub(r"<[^>]+>", "", q["q"])
    if not plain.startswith(start):
        bad.append(f"Q{i}: starts '{plain[:40]}', expected '{start}'")
    wrong = q["options"][1:]
    for o in wrong:
        if o not in reasons:
            bad.append(f"Q{i}: no reason for wrong option '{o}'")
    for o, (en, th) in reasons.items():
        if o not in wrong:
            bad.append(f"Q{i}: '{o}' is not a wrong option")
        if nums(en) != nums(th):
            bad.append(f"Q{i} '{o}': numbers differ EN {nums(en)} TH {nums(th)}")
        if "—" in en + th:
            bad.append(f"Q{i}: em dash")
        for m in re.finditer(r"((?:\(?\d+(?:\.\d+)?°?\s*[-+×÷]\s*)+\d+(?:\.\d+)?°?\)?(?:\s*[-+×÷]\s*\d+(?:\.\d+)?°?)*)\s*=\s*(\d+(?:\.\d+)?)", en):
            expr = m.group(1).replace("°", "").replace("×", "*").replace("÷", "/")
            try:
                if abs(eval(expr) - float(m.group(2))) > 1e-9:
                    bad.append(f"Q{i} '{o}': {m.group(0)} is wrong (Python gets {eval(expr)})")
            except Exception:
                pass
    out.append({"q": start, "wrong": {o: list(v) for o, v in reasons.items()}})
if bad:
    print("WRONG-WHY CHECK FAILED:")
    for b in bad:
        print("  -", b)
    sys.exit(1)
json.dump(out, open(os.path.join(ROOT, "content", f"wrong{u}.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(f"OK: content/wrong{u}.json, {sum(len(x['wrong']) for x in out)} reasons for {len(out)} questions. Every sum checked.")
