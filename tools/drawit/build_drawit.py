#!/usr/bin/env python3
"""Build content/drawit.json for one class site and fill the unit list in js/drawit.js.

Usage: python3 build_drawit.py <site> <repo_dir> [<tasks_dir>]
  site: maths | english | health | arts
Only tasks whose sample picture exists in the repo are published (T. Roy's rule: sample first).
Arts tasks come from the "guides" already in content/unit0X.json (real photos and pencil steps).
"""
import json, os, re, sys, importlib.util

site, repo = sys.argv[1], sys.argv[2]
tasks_dir = sys.argv[3] if len(sys.argv) > 3 else os.path.dirname(os.path.abspath(__file__))
IMG = "img/drawit"


def load_tasks(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(tasks_dir, name + ".py"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


def unit_pages(u):
    p = os.path.join(repo, "content", f"unit{u}.json")
    if os.path.exists(p):
        d = json.load(open(p, encoding="utf-8"))
        return d.get("pages"), d.get("title")
    return None, None


units, skipped = {}, []
NUMS = {x["id"]: x["num"] for x in load_tasks("prompts").numbered(site)}


def find_sample(tid):
    """The sample for a task: img/drawit/<site>-<id>.jpg, or the picture T. Roy made
    from prompt number N (img/drawit/M05.jpg, .png or .webp)."""
    c = [f"{IMG}/{site}-{tid}.jpg"]
    if tid in NUMS:
        c += [f"{IMG}/{NUMS[tid]}.{e}" for e in ("jpg", "jpeg", "png", "webp")]
    for x in c:
        if os.path.exists(os.path.join(repo, x)):
            return x
    return None

if site == "arts":
    TH = {"03": ["Drawing and Colour", "การวาดและการลงสี"]}
    for u in ["03", "04", "05", "06"]:
        p = os.path.join(repo, "content", f"unit{u}.json")
        if not os.path.exists(p):
            continue
        d = json.load(open(p, encoding="utf-8"))
        title = d.get("title")
        if isinstance(title, str):
            title = [title, ""]
        clay = u == "04"
        for g in d.get("guides", []):
            imgs = g.get("imgs") or []
            goal = (g.get("goal") or {}).get("img") or (imgs[-1] if imgs else None)
            # self-made SVG drawings are never used as samples (T. Roy)
            made = find_sample(g["id"])
            if made:
                goal = made
            if not goal or goal.endswith(".svg") or not os.path.exists(os.path.join(repo, goal)):
                skipped.append(f"{NUMS.get(g['id'], '')} U{u} {g['id']}".strip())
                continue
            steps = [s if isinstance(s, list) else [s, ""] for s in g.get("steps", [])]
            simgs = [i if not i.endswith(".svg") else "" for i in imgs] if len(imgs) == len(steps) else []
            t = {
                "id": g["id"], "page": f"Book p.{g['page']}" if g.get("page") else "",
                "sec": ["Clay step by step", "ปั้นดินทีละขั้น"] if clay else ["Draw step by step", "วาดทีละขั้น"],
                "title": g["title"],
                "prompt": ([f"Make the {g['title'][0].lower()} with clay. Follow the steps, then take a photo of your model.",
                            f"ปั้น{g['title'][1]}ด้วยดิน ทำตามขั้นตอน แล้วถ่ายรูปผลงาน"] if clay else
                           [f"Draw the {g['title'][0].split(' (')[0].lower()}. Look at the sample, then follow the steps.",
                            f"วาด{g['title'][1].split(' (')[0]} ดูตัวอย่างก่อน แล้วทำตามขั้นตอน"]),
                "labels": [], "sample": goal, "steps": steps, "grid": False,
                "mode": "photo" if clay else "draw",
            }
            if simgs and any(simgs):
                t["stepImgs"] = simgs
            units.setdefault(u, {"title": title, "tasks": []})["tasks"].append(t)
else:
    m = load_tasks({"maths": "tasks_maths", "english": "tasks_english", "health": "tasks_health"}[site])
    for t in m.T:
        u = t["u"]
        sample = find_sample(t["id"])
        if not sample:
            skipped.append(f"{NUMS[t['id']]} U{u} {t['id']}")
            continue
        page = t.get("page", "")
        if site in ("english", "health"):
            up, _ = unit_pages(u)
            page = up or page
        units.setdefault(u, {"title": m.UNIT_TITLES[u], "tasks": []})["tasks"].append({
            "id": t["id"], "sec": t["sec"], "page": page, "title": t["title"], "prompt": t["prompt"],
            "labels": t.get("labels", []), "sample": sample, "steps": t["steps"],
            "grid": bool(t.get("grid")), "mode": t.get("mode", "draw")})

units = dict(sorted(units.items()))
out = {"subject": site, "units": units}
os.makedirs(os.path.join(repo, "content"), exist_ok=True)
json.dump(out, open(os.path.join(repo, "content", "drawit.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

js = os.path.join(repo, "js", "drawit.js")
s = open(js, encoding="utf-8").read()
s = re.sub(r"/\*DRAWIT_UNITS\*/.*?/\*END\*/", "/*DRAWIT_UNITS*/" + json.dumps(list(units.keys())) + "/*END*/", s)
open(js, "w", encoding="utf-8").write(s)

n = sum(len(v["tasks"]) for v in units.values())
print(f"{site}: {n} tasks live in {len(units)} units: " + ", ".join(f"U{int(k) if k.isdigit() else k}={len(v['tasks'])}" for k, v in units.items()))
print(f"  waiting for a sample picture: {len(skipped)}" + (f" ({', '.join(skipped)})" if skipped else ""))
