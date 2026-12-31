"""Make wordrain.html (Word Rain, the falling-word game) on one or more sites from the site's own hero.html.

Works for the school sites and the tutoring student folders: the page keeps the site's head, top bar, login and look.
Run:  python3 tools/build_wordrain_pages.py <site name>=<site folder> ...
Site names: maths, english, health, arts (words in games/words/<name>.json) or daisy, lyra, issie (words in study-hub site/data/<name>/words.json).
After changing games/wordrain.js, wordrain.css or lang.js, bump V and run it for all 7 sites.
"""
import re
import sys
from pathlib import Path

V = "20261231rain4"
G = "/p6-maths/games/"
TUTORING = {"daisy", "lyra", "issie"}


def build(site, folder):
    s = (Path(folder) / "hero.html").read_text()
    tutor = site in TUTORING
    lang, name = ("zh", "单词雨") if tutor else ("th", "ฝนคำศัพท์")
    s = s.replace("Draw Your Hero", "Word Rain").replace("🦸 ", "🌧️ ")
    s, n1 = re.subn(r'(<h1>🌧️ Word Rain<span class="th" lang="\w+"[^>]*>)[^<]*', r"\g<1>" + name, s)
    s, n2 = re.subn(r"(<p class=\"footer\">[^·<]*· )[^<]*", r"\g<1>" + ("The words come from your own modules. Points are saved for Roy." if tutor else "The words come from your own units. Points are saved for your teacher."), s)
    s, n3 = re.subn(r'<script src="/p6-maths/games/hero\.js[^"]*"></script>', f'<script src="{G}wordrain.js?v={V}"></script>', s)
    s = re.sub(r'(/p6-maths/games/lang\.js)\?v=[^"]*', rf"\1?v={V}", s)
    s, n4 = re.subn(r'(<link rel="stylesheet" href="/p6-maths/games/games\.css[^>]*>)', rf'\1\n<link rel="stylesheet" href="{G}wordrain.css?v={V}">', s)
    words = f"../data/{site}/words.json" if tutor else f"{G}words/{site}.json"
    start = f'WordRain.start({{ site: "{site}", words: "{words}?v={V}" }});'
    s, n5 = re.subn(r"GamesSite\.ready\.then\(site => Hero\.start\(site\)\);|Hero\.start\(window\.ARCADE_SITE\);", start, s)
    assert (n1, n2, n3, n4, n5) == (1, 1, 1, 1, 1), (folder, n1, n2, n3, n4, n5)
    (Path(folder) / "wordrain.html").write_text(s)
    print("built", site, folder)


if __name__ == "__main__":
    for a in sys.argv[1:]:
        build(*a.split("=", 1))
