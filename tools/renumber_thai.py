"""Renumbers tools/thai/XX.tsv after English texts were added or removed.

Each Thai line is matched to its English text by the check code (not by the number), then written
again with the new number. English texts that still have no Thai are listed (number, code, English).
Run:  python3 tools/renumber_thai.py 07
"""
import os
import subprocess
import sys

ROOT = os.path.join(os.path.dirname(__file__), "..")
u = sys.argv[1]
listing = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "build_thai.py"), u, "list"],
                         capture_output=True, text=True, check=True).stdout.splitlines()
path = os.path.join(ROOT, "tools", "thai", f"{u}.tsv")
head, by_code = [], {}
for line in open(path, encoding="utf-8"):
    line = line.rstrip("\n")
    if line.startswith("#") or not line.strip():
        head.append(line)
        continue
    n, c, t = line.split("\t", 2)
    by_code[c] = t
out, missing = list(head), []
for row in listing:
    n, c, en = row.split("\t", 2)
    if c in by_code:
        out.append(f"{n}\t{c}\t{by_code[c]}")
    else:
        missing.append(row)
open(path, "w", encoding="utf-8").write("\n".join(out) + "\n")
print(f"Renumbered {len(out) - len(head)} Thai lines. {len(missing)} English texts have no Thai yet:")
for m in missing:
    print(m)
