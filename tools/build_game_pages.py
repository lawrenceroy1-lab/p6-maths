"""Make the game pages on one school site from its arcade.html (T. Roy, Dec 2026).

Every site gets the same five pages, all running the shared games in /p6-maths/games/:
  arcade.html   the Game Arcade: "Play with your teacher" and "Play on your own", then the six point games
  team.html     the class games (Buzzer Battle, Spin the Wheel, Memory Match, Drawing Contest)
  hero.html     Draw Your Hero
  thailand.html Thailand Map Game
  xray.html     X-ray Camera
The site keeps its own head, top bar and adapter scripts (config, login, Thai, arcade-data).
Run:  python3 tools/build_game_pages.py <site folder> [<site folder> ...]
"""
import re
import sys
from pathlib import Path

V = "20261220g4"
G = "/p6-maths/games/"
SHARED_CSS = f'<link rel="stylesheet" href="{G}games.css?v={V}">'


def sc(name):
    return f'<script src="{G}{name}?v={V}"></script>'


def parts(src):
    head = src.split("</head>")[0]
    head = re.sub(r'\s*<link rel="stylesheet" href="(?:css/arcade|css/hero|/p6-maths/games/games)\.css[^"]*">', "", head)
    head = re.sub(r'<style>\s*\.geometry[\s\S]*?</style>\s*', "", head)
    header = re.search(r'<header class="topbar">[\s\S]*?</header>', src).group(0)
    scripts = re.findall(r'<script src="([^"]+)"></script>', src.split("<main")[1])
    adapters = [s for s in scripts if not re.search(r'(answer-check|arcade|hero|thmap|skeleton|lang|menu|team)(-data)?\.js|games/', s) or "arcade-data" in s]
    return head, header, adapters


def page(head, header, adapters, title, main, page_scripts, init):
    head = re.sub(r"<title>[^<]*\|", f"<title>{title} |", head)
    pre = [s for s in adapters if "arcade-data" not in s]
    data = [s for s in adapters if "arcade-data" in s]
    lines = [f'<script src="{s}"></script>' for s in pre] + [sc("lang.js"), sc("answer-check.js")] + \
            [f'<script src="{s}"></script>' for s in data] + [sc(p) for p in page_scripts]
    return f"""{head}{SHARED_CSS}
</head>
<body>
{header}
{main}
{chr(10).join(lines)}
<script>
document.addEventListener("DOMContentLoaded", () => {{
  if (typeof renderStudentBar === "function") renderStudentBar();
  {init}
}});
</script>
</body>
</html>
"""


BACK = '<div class="backbar no-print"><a class="backbtn" href="arcade.html">⬅ <span>Back to the Arcade</span></a> <a class="backbtn" href="index.html">⬅ <span>Back to all units</span></a></div>'


def head_block(emoji, en, th):
    return f'<div class="ar-head"><h1>{emoji} {en}<span class="th" lang="th" data-en="{en}">{th}</span></h1><button class="ar-th" id="arTh" type="button">🇹🇭 ไทย</button></div>'


LOGIN = 'if (typeof getStudent === "function" && !getStudent() && typeof askName === "function") askName();'


def build(root):
    root = Path(root)
    src = (root / "arcade.html").read_text()
    head, header, adapters = parts(src)
    w = lambda name, html: (root / name).write_text(html)
    w("arcade.html", page(head, header, adapters, "Game Arcade", f"""<main class="ar-page">
  <div class="backbar no-print"><a class="backbtn" href="index.html">⬅ <span>Back to all units</span></a></div>
  {head_block("🎮", "Game Arcade", "เกมสะสมคะแนน")}
  <div id="gmMenu"></div>
  <nav class="ar-units" id="arUnits" aria-label="Units"></nav>
  <section id="view"></section>
  <p class="footer">Made by T. Roy · Games use the questions from your book. Points are saved for your teacher.</p>
</main>""", ["arcade.js", "menu.js"], LOGIN + "\n  Arcade.start(window.ARCADE_SITE);"))
    w("team.html", page(head, header, adapters, "Play with your teacher", f"""<main class="ar-page">
  {BACK}
  <div class="ar-head"><h1 id="tgTitle">👩‍🏫</h1><button class="ar-th" id="arTh" type="button">🇹🇭 ไทย</button></div>
  <nav class="tm-bars" id="tgGames" aria-label="Class games"></nav>
  <div id="tgCup"></div>
  <nav class="ar-units" id="tgUnits" aria-label="Units"></nav>
  <section id="tgView"></section>
  <p class="footer">Made by T. Roy · Class games for the big screen. Team scores stay on this device.</p>
</main>""", ["arcade.js", "team.js"], "TeamGames.start(window.ARCADE_SITE);"))
    w("hero.html", page(head, header, adapters, "Draw Your Hero", f"""<main class="ar-page">
  {BACK}
  {head_block("🦸", "Draw Your Hero", "วาดฮีโร่ของฉัน")}
  <section id="view"></section>
  <p class="footer">Made by T. Roy · Your drawings stay on this device. Points are saved for your teacher.</p>
</main>""", ["arcade.js", "hero.js"], LOGIN + "\n  Hero.start(window.ARCADE_SITE);"))
    w("thailand.html", page(head, header, adapters, "Thailand Map Game", f"""<main class="ar-page">
  {BACK}
  {head_block("🗺️", "Thailand Map Game", "เกมแผนที่ประเทศไทย")}
  <div class="tm-bars" id="tmModes"></div>
  <div class="tm-bars" id="tmRegions"></div>
  <div class="ar-hud" id="tmHud"></div>
  <div class="tm-wrap"><div class="tm-map" id="tmMap"></div><div class="tm-side ar-box" id="tmPanel" aria-live="polite"></div></div>
  <p class="footer">Made by T. Roy · 77 provinces, a fact for each one. Points are saved for your teacher.</p>
</main>""", ["arcade.js", "thmap-data.js", "thmap-zh.js", "thmap.js"], LOGIN))
    w("xray.html", page(head, header, adapters, "X-ray Camera", XRAY_MAIN, ["skeleton.js"], ""))
    print("built", root)


def t(en, th, tag="span"):
    return f'<{tag} class="th" lang="th" data-en="{en}">{th}</{tag}>'


XRAY_MAIN = f"""<main class="xr-page">
  {BACK}
  <div class="ar-head"><h1>💀 X-ray Camera{t("X-ray Camera", "กล้องเอกซเรย์ดูกระดูก")}</h1><button class="ar-th" id="thSw" type="button">🇹🇭 ไทย</button></div>
  <div class="xr-safe">🔒 Safe and private: the camera picture stays on this device. Nothing is uploaded, recorded or saved.
    {t("Safe and private: the camera picture stays on this device. Nothing is uploaded, recorded or saved.", "ปลอดภัย ภาพจากกล้องอยู่ในเครื่องนี้เท่านั้น ไม่มีการอัปโหลด อัดวิดีโอ หรือบันทึกภาพ")}</div>
  <div class="xr-stage" id="stage">
    <video id="cam" playsinline muted autoplay></video>
    <canvas id="ov"></canvas>
    <div class="xr-cover" id="cover">
      <div style="font-size:64px" aria-hidden="true">🩻</div>
      <p>Stand back so the camera sees your head, arms and hands.
        {t("Stand back so the camera sees your head, arms and hands.", "ถอยออกมาให้กล้องเห็นศีรษะ แขน และมือ")}</p>
      <button class="xr-btn go" id="startBtn" type="button">📷 Start the X-ray{t("Start the X-ray", "เริ่มเอกซเรย์")}</button>
      <button class="xr-btn" id="demoBtn" type="button">🦴 No camera? Watch a demo{t("No camera? Watch a demo", "ไม่มีกล้อง ดูตัวอย่าง")}</button>
    </div>
  </div>
  <p class="xr-msg" id="msg" aria-live="polite"></p>
  <div class="xr-btns">
    <button class="xr-btn on" id="labBtn" type="button">🏷️ Bone names{t("Bone names", "ชื่อกระดูก")}</button>
    <button class="xr-btn" id="flipBtn" type="button">🔄 Switch camera{t("Switch camera", "สลับกล้อง")}</button>
    <button class="xr-btn" id="stopBtn" type="button">⏹️ Stop{t("Stop", "หยุด")}</button>
  </div>
  <div class="r-sec"><h2>Bones you can see{t("Bones you can see", "กระดูกที่เห็นในกล้อง")}</h2></div>
  <div class="xr-bones" id="boneList"></div>
  <p class="footer">Made by T. Roy · Move your arms, wave your hands and open your mouth to watch your bones move.</p>
</main>"""

if __name__ == "__main__":
    for r in sys.argv[1:]:
        build(r)
