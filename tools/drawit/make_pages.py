# Writes drawit.html into each repo, copying the head/topbar/scripts of the site's own unit.html.
import re, sys
V = sys.argv[1]
SITES = {
 "maths":   ("/home/claude/p6-maths", ["config.js", "common.js", "thai.js"]),
 "english": ("/home/claude/p6-english", ["config.js", "common.js", "thai.js"]),
 "health":  ("/home/claude/p6-english/health", ["config.js", "common.js", "thai.js"]),
 "arts":    ("/home/claude/p6-arts", ["people.js"]),
}
for site, (repo, keep) in SITES.items():
    u = open(f"{repo}/unit.html", encoding="utf-8").read()
    head = u.split("<main", 1)[0]
    head = re.sub(r"<title>.*?</title>", lambda m: m.group(0).replace("Unit |", "Draw it |"), head)
    head = head.replace('<html lang="en"', f'<html lang="en" data-dwv="{V}"', 1)
    head = head.replace("</head>", f'<link rel="stylesheet" href="css/drawit.css?v={V}">\n</head>')
    foot = re.search(r'<p class="footer">.*?</p>', u, re.S).group(0)
    scripts = [s for s in re.findall(r'<script src="js/([^"?]+)\?v=([^"]+)"></script>', u) if s[0] in keep]
    sc = "\n".join(f'<script src="js/{f}?v={v}"></script>' for f, v in scripts)
    page = f'''{head}<main class="wrap unit-wrap" id="dwPage">
  <aside class="unit-side">
  <div id="backTop"></div>
  <div class="unit-head" id="unitTitle">Loading…</div>
  <div id="sideTools"></div>
  <nav class="tabs dw-tabs" id="tabs" aria-label="Drawings"></nav>
  </aside>
  <div class="unit-main">
    <section id="view"></section>
  </div>
  <div id="backBottom"></div>
  {foot}
</main>
{sc}
<script src="js/drawit.js?v={V}"></script>
<script src="js/icons.js?v=3"></script>
</body>
</html>
'''
    if "icons.js" not in u: page = page.replace('<script src="js/icons.js?v=3"></script>\n', "")
    open(f"{repo}/drawit.html", "w", encoding="utf-8").write(page)
    print(site, "ok", [s[0] for s in scripts])
