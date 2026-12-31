// The Game Arcade menu (T. Roy, Dec 2026). One list of games for all 7 sites, so every class and every
// tutoring student gets exactly the same games. Add a game here and it shows on every site's Arcade.
// Each site has the same page names: arcade.html, team.html, hero.html, thailand.html, wordrain.html.
const GameMenu = (() => {
  const T = (en, th) => GameLang.T(en, th);
  const WITH_TEACHER = [
    { href: "team.html?g=buzz", e: "🔔", en: "Buzzer Battle", th: "แข่งกดกริ่ง", about: ["Two teams race to buzz first, then answer a question from the unit.", "สองทีมแข่งกดกริ่ง แล้วตอบคำถามจากหน่วย"] },
    { href: "team.html?g=wheel", e: "🎡", en: "Spin the Wheel", th: "หมุนวงล้อ", about: ["Spin for a challenge. Some slices are questions, some are fun tasks.", "หมุนวงล้อรับภารกิจ มีทั้งคำถามและกิจกรรมสนุก ๆ"] },
    { href: "team.html?g=memory", e: "🃏", en: "Memory Match", th: "จับคู่ความจำ", about: ["Teams take turns to flip two cards. Find a pair to score and go again.", "แต่ละทีมผลัดกันเปิดไพ่ 2 ใบ จับคู่ได้ได้คะแนนและเล่นต่อ"] },
    { href: "team.html?g=draw", e: "🎨", en: "Drawing Contest", th: "ประกวดวาดภาพ", about: ["Get a picture idea and a twist, draw against the clock, then the class votes.", "รับหัวข้อและกติกาพิเศษ วาดแข่งกับเวลา แล้วทั้งห้องโหวต"] }
  ];
  const ON_YOUR_OWN = [
    { href: "hero.html", e: "🦸", en: "Draw Your Hero", th: "วาดฮีโร่ของฉัน", about: ["Draw a hero and a villain, then fly with them.", "วาดฮีโร่และตัวร้าย แล้วบินไปกับพวกเขา"] },
    { href: "thailand.html", e: "🗺️", en: "Thailand Map Game", th: "เกมแผนที่ประเทศไทย", about: ["Find all 77 provinces and learn a fact about each.", "หาให้ครบ 77 จังหวัด และเรียนรู้เรื่องเด่นของแต่ละจังหวัด"] },
    { href: "wordrain.html", e: "🌧️", en: "Word Rain", th: "ฝนคำศัพท์", about: ["Hit the right word or times table before it lands. It speeds up!", "เลือกคำหรือผลคูณที่ถูกก่อนถึงพื้น ยิ่งเล่นยิ่งเร็ว!"] }
  ];
  // Small coloured button (icon + name) with a short line about the game under it (25 Dec 2026, Lawrence)
  const COL = { "team.html?g=buzz": "#a8650f", "team.html?g=wheel": "#4a55d6", "team.html?g=memory": "#9a2d60", "team.html?g=draw": "#0c6f60", "hero.html": "#9a2d60", "thailand.html": "#0c6f60", "wordrain.html": "#4a55d6" };
  const tile = g => `<div class="gm-item" style="--g:${COL[g.href] || "#1d3270"}"><div class="gm-top"><span class="gm-ic" aria-hidden="true">${g.e}</span><b>${T(g.en, g.th)}</b></div><p class="gm-about">${T(g.about[0], g.about[1])}</p><a class="gm-btn" href="${g.href}">▶ ${T("Play", "เล่น")}</a></div>`;
  function render() {
    const el = document.getElementById("gmMenu"); if (!el) return;
    el.innerHTML = `<section class="gm-group teach"><h2>👩‍🏫 ${T("Play with your teacher", "เล่นกับครู")}</h2>
        <p class="ar-small">${T("Class games on one screen. Your teacher runs them, teams take turns.", "เกมทั้งห้องบนจอเดียว ครูเป็นคนคุม แต่ละทีมผลัดกันเล่น")}</p>
        <div class="gm-tiles">${WITH_TEACHER.map(tile).join("")}</div></section>
      <section class="gm-group solo"><h2>🙋 ${T("Play on your own", "เล่นคนเดียว")}</h2>
        <p class="ar-small">${T("Points games you play by yourself. Type answers for full points.", "เกมสะสมคะแนนเล่นคนเดียว พิมพ์คำตอบเพื่อได้คะแนนเต็ม")}</p>
        <div class="gm-tiles">${ON_YOUR_OWN.map(tile).join("")}</div>
        <p class="gm-more">⬇️ ${T("The seven point games are below. Pick a unit, then a game.", "เกมสะสมคะแนนอีก 7 เกมอยู่ด้านล่าง เลือกหน่วยแล้วเลือกเกม")}</p></section>` +
      (typeof FairPoints !== "undefined" ? `<section class="gm-group fair">${FairPoints.myCard()}<details class="fp-how"><summary>⭐ ${T("How points work", "คะแนนคิดอย่างไร")}</summary>${FairPoints.explain(!!window.STUDENT_ID)}</details></section>` : "");
  }
  document.addEventListener("DOMContentLoaded", render);
  document.addEventListener("gamelang", render);
  return { render, WITH_TEACHER, ON_YOUR_OWN };
})();
