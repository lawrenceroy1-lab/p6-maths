# Wire Draw it into a site: unit page button + home page section. Idempotent.
# usage: python3 wire.py <site> <repo> <V> <sample_img_or_empty>
import sys, re, json, os
site, repo, V, pic = sys.argv[1], sys.argv[2], sys.argv[3], (sys.argv[4] if len(sys.argv) > 4 else "")
def rd(p): return open(os.path.join(repo, p), encoding="utf-8").read()
def wr(p, s): open(os.path.join(repo, p), "w", encoding="utf-8").write(s)
n = sum(len(u["tasks"]) for u in json.load(open(os.path.join(repo, "content/drawit.json")))["units"].values())

# 1) unit.js: add the button
js = rd("js/unit.js")
DL = '${window.drawitLink ? drawitLink(UNIT_ID%s) : ""}'
if "drawitLink" not in js:
    if site in ("maths", "health"):
        js = js.replace('</a>${thaiSwitch()}`;', '</a>' + DL % "" + '${thaiSwitch()}`;', 1)
    elif site == "english":
        js = js.replace('document.getElementById("unitBar").innerHTML = thaiSwitch();',
                        'document.getElementById("unitBar").innerHTML = (window.drawitLink ? drawitLink(UNIT_ID) : "") + thaiSwitch();', 1)
    elif site == "arts":
        js = js.replace('document.getElementById("topBtns").innerHTML = `\n',
                        'document.getElementById("topBtns").innerHTML = `\n    ' + DL % ', "tbtn"' + '\n', 1)
    assert "drawitLink" in js, "unit.js patch failed"
    wr("js/unit.js", js)

# 2) unit.html: load drawit.js before unit.js, bump unit.js
h = rd("unit.html")
h = re.sub(r'<script src="js/drawit\.js\?v=[^"]*"></script>\n', "", h)
h = re.sub(r'(<script src="js/unit\.js\?v=)[^"]*(">)', r'\g<1>' + V + r'\2', h)
h = h.replace('<script src="js/unit.js', f'<script src="js/drawit.js?v={V}"></script>\n<script src="js/unit.js', 1)
wr("unit.html", h)

# 3) index.html: home section (only when tasks are live)
h = rd("index.html")
h = re.sub(r'\n?  <!--DRAWIT-HOME-->.*?<!--/DRAWIT-HOME-->', "", h, flags=re.S)
if n:
    picdiv = f'<div class="r-pic"><img src="{pic}" alt="" width="300" height="200" decoding="async"></div>' if pic else '<div class="r-icon" aria-hidden="true">🎨</div>'
    block = f'''
  <!--DRAWIT-HOME-->
  <div class="r-sec"><h2 id="draw-it">Draw it<span class="th" lang="th">วาดภาพ</span></h2></div>
  <div class="r-grid">
    <a class="r-card" style="--c:#8b5cf6" href="drawit.html">
      {picdiv}
      <p class="r-num">{n} drawing tasks</p>
      <h2>Look at the sample, then draw<span class="th" lang="th">ดูตัวอย่าง แล้ววาดตาม</span></h2>
      <div class="r-ctas"><span class="r-pill">Start drawing<span class="th" lang="th">เริ่มวาด</span></span></div>
    </a>
    <a class="r-card" style="--c:#ec4899" href="drawit.html?my=1">
      <div class="r-icon" aria-hidden="true">🖼️</div>
      <p class="r-num">Saved on this device</p>
      <h2>My drawings<span class="th" lang="th">ภาพวาดของฉัน</span></h2>
      <div class="r-ctas"><span class="r-pill ghost">Open my drawings<span class="th" lang="th">เปิดภาพวาดของฉัน</span></span></div>
    </a>
  </div>
  <!--/DRAWIT-HOME-->'''
    m = re.search(r'<div class="r-grid" id="units"[^>]*></div>', h)
    assert m, "units grid not found"
    h = h[:m.end()] + block + h[m.end():]
wr("index.html", h)
print(site, "wired, tasks:", n)
