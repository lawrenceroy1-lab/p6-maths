"""Thai for steps that were joined with <br> (thinkbox.merge_sums).

The Thai of each part already exists in content/thXX.json (keyed by the English), so the joined
step gets the parts' Thai joined with <br>.  Run BEFORE build_thai.py, after the unit was rebuilt:
    python3 tools/thai_merge.py 10
Lines it cannot make are listed for writing by hand.
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.join(os.path.dirname(__file__), "..")
u = sys.argv[1]
old = json.load(open(os.path.join(ROOT, "content", f"th{u}.json"), encoding="utf-8"))
r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "renumber_thai.py"), u], capture_output=True, text=True, check=True).stdout
missing = [l for l in r.splitlines()[1:] if l.strip()]
path = os.path.join(ROOT, "tools", "thai", f"{u}.tsv")
add, left = [], []
for row in missing:
    n, c, en = row.split("\t", 2)
    parts = en.split("<br>")
    tr = lambda p: old.get(p, p if not re.search(r"[A-Za-z]{3,}", re.sub(r"<[^>]+>", "", p)) else None)
    if len(parts) > 1 and all(tr(p) is not None for p in parts):
        add.append(f"{n}\t{c}\t" + "<br>".join(tr(p) for p in parts))
    else:
        left.append(row)
lines = open(path, encoding="utf-8").read().rstrip("\n").split("\n") + add
head = [l for l in lines if l.startswith("#") or not l.strip()]
body = sorted((l for l in lines if l.strip() and not l.startswith("#")), key=lambda l: int(l.split("\t")[0]))
open(path, "w", encoding="utf-8").write("\n".join(head + body) + "\n")
print(f"Joined Thai made for {len(add)} steps. Still missing {len(left)}:")
for l in left:
    print(l)
