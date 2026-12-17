// Unit page: loads content/unitXX.json and runs the 6 activities for each section.

const params = new URLSearchParams(location.search);
const UNIT_ID = (u => /^\d$/.test(u) ? "0" + u : u)(params.get("u") || "07");   // "?u=7" works like "?u=07"
let DATA = null, RAW = null, EXTRA = {};   // EXTRA = content/extraXX.json (explorers, key facts, mistakes, words)     // RAW = the English data; DATA = with Thai lines added
let secIdx = 0;
let act = "learn";
let cleanup = null;          // stops timers when leaving an activity

const ACTS = [
  { id: "learn",   e: "📘", name: "Learn", th: "เรียนรู้" },
  { id: "explore", e: "🔬", name: "Explore", th: "สำรวจ" },
  { id: "guided",  e: "🧭", name: "Guided Answers", th: "เฉลยทีละขั้น" },
  { id: "flash",   e: "🃏", name: "Flashcards", th: "บัตรคำ" },
  { id: "match",   e: "🧩", name: "Match Game", th: "เกมจับคู่" },
  { id: "quiz",    e: "⚡", name: "Speed Quiz", th: "ตอบเร็ว" },
  { id: "battle",  e: "🏆", name: "Class Battle", th: "แข่งขันในห้อง" }
];

const fig = (spec, cls) => spec ? Diagram.render(spec).replace('class="diagram"', `class="diagram ${cls || ""}"`) : "";
const view = () => document.getElementById("view");

// ---------- Load ----------
fetch(`content/unit${UNIT_ID}.json`, { cache: "no-cache" })
  .then(r => { if (!r.ok) throw new Error(); return r.json(); })
  .then(async d => {
    await loadThai(UNIT_ID);
    EXTRA = await fetch(`content/extra${UNIT_ID}.json`, { cache: "no-cache" }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
    RAW = d;
    DATA = thaiUnit(RAW);
    const head = isNaN(Number(d.unit)) ? `⭐ ${d.title} (Units 7 to 14)` : `Unit ${Number(d.unit)}: ${d.title}`;
    document.title = `${head} | T. Roy`;
    document.getElementById("unitTitle").textContent = head;
    readHash();
    renderTabs();
    go();
  })
  .catch(() => {
    document.getElementById("unitTitle").textContent = "Could not load this unit. Please check your internet and refresh the page 🙂";
  });
askName(false);

let mode = "";               // "" = a section, "practice" or "test" = whole-unit modes

function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  const s = parseInt(h.get("s"), 10);
  if (!isNaN(s) && DATA.sections[s]) secIdx = s;
  if (ACTS.some(a => a.id === h.get("a"))) act = h.get("a");
  if (["practice", "test", "lesson"].includes(h.get("m"))) mode = h.get("m");
}
function writeHash() { history.replaceState(null, "", mode ? `#m=${mode}` : `#s=${secIdx}&a=${act}`); }

function renderTabs() {
  document.getElementById("unitBar").innerHTML = `
    <button class="ubtn practice ${mode === "practice" ? "on" : ""}" data-m="practice">✏️ ${U("Practice", "ฝึกทำ")}</button>
    <button class="ubtn test ${mode === "test" ? "on" : ""}" data-m="test">📝 ${U("Unit Test", "ทดสอบท้ายบท")}</button>
    <a class="ubtn board staff-only" href="leaderboard.html?u=${UNIT_ID}">🏅 ${U("Leaderboard", "อันดับคะแนน")}</a><a class="ubtn arcade" href="arcade.html?u=${UNIT_ID}">🎮 ${U("Games", "เกม")}</a>${window.drawitLink ? drawitLink(UNIT_ID) : ""}${thaiSwitch()}`;
  document.getElementById("thSw").onclick = () => {
    if (window.TEST_RUNNING) return alert("Please finish the Unit Test first.");
    store.set("thai", !thaiOn()); DATA = thaiUnit(RAW); if (typeof BANK !== "undefined") BANK = null; renderTabs(); go();
  };
  const leaveOk = () => !window.TEST_RUNNING || confirm("Leave the Unit Test? Your answers will be lost.");
  document.querySelectorAll(".ubtn[data-m]").forEach(b => b.onclick = () => { if (!leaveOk()) return; mode = b.dataset.m; renderTabs(); go(); });
  document.getElementById("tabs").innerHTML = DATA.sections.map((s, i) =>
    `<button class="tab ${!mode && i === secIdx ? "on" : ""}" data-i="${i}">${esc(s.short || s.title)}${s.thTitle ? `<span class="th" lang="th">${s.thTitle}</span>` : ""}</button>`).join("");
  document.querySelectorAll(".tab").forEach(b => b.onclick = () => { if (!leaveOk()) return; mode = ""; secIdx = +b.dataset.i; renderTabs(); go(); });
  const acts = document.getElementById("acts");
  acts.style.display = mode ? "none" : "";
  if (act === "battle" && !isTeacher()) act = "learn";       // Class Battle is for the teacher's smart board
  const secId = DATA.sections[secIdx].id, hasEx = !!EXTRA[secId];
  if (act === "explore" && !hasEx) act = "learn";
  const seen = new Set(store.get(`seen_${UNIT_ID}`, []));
  acts.innerHTML = ACTS.filter(a => (a.id !== "battle" || isTeacher()) && (a.id !== "explore" || hasEx)).map(a =>
    `<button class="act ${a.id === act ? "on" : ""} ${seen.has(secId + ":" + a.id) ? "seen" : ""}" data-a="${a.id}"><span class="e">${a.e}</span>${U(a.name, a.th)}</button>`).join("");
  document.querySelectorAll(".act").forEach(b => b.onclick = () => { act = b.dataset.a; renderTabs(); go(); });
  if (typeof renderPilotBar === "function") renderPilotBar();
  renderBackBars();
}
// Back to main page (always) and Back to unit (when inside Practice, Unit Test, a lesson or an activity other than Learn)
function renderBackBars() {
  const inside = !!mode || act !== "learn";
  const canRetry = mode === "practice" || (!mode && ["guided", "flash", "match", "quiz"].includes(act));   // not the Unit Test, that is one go
  const bar = bottom => `<div class="backbar no-print${bottom ? " bottom" : ""}"><a class="backbtn" href="index.html#all-units" data-main>⬅ ${U("Back to all units", "กลับไปทุกหน่วย")}</a>${inside ? `<button class="backbtn unit" data-unit>⬅ ${U("Back to unit", "กลับหน้าบทเรียน")}</button>` : ""}${canRetry ? `<button class="backbtn try" data-try>🔁 ${U("Try again", "ลองอีกครั้ง")}</button>` : ""}</div>`;
  document.getElementById("backTop").innerHTML = bar(false);
  document.getElementById("backBottom").innerHTML = bar(true);
  document.querySelectorAll("[data-main]").forEach(a => a.onclick = e => { if (window.TEST_RUNNING && !confirm("Leave the Unit Test? Your answers will be lost.")) e.preventDefault(); });
  document.querySelectorAll("[data-try]").forEach(b => b.onclick = () => go());   // starts this activity again from the beginning
  document.querySelectorAll("[data-unit]").forEach(b => b.onclick = () => { if (window.TEST_RUNNING && !confirm("Leave the Unit Test? Your answers will be lost.")) return; mode = ""; act = "learn"; renderTabs(); go(); });
}

function go() {
  if (cleanup) { cleanup(); cleanup = null; }
  writeHash();
  { const a = ACTS.find(x => x.id === act); trackUse(`U${Number(UNIT_ID) || "R"} ` + (mode === "practice" ? "Practice" : mode === "test" ? "Unit Test" : mode === "lesson" ? "Lesson" : (a ? a.name : act))); }
  if (mode === "practice") Practice();
  else if (mode === "test") UnitTest();
  else if (mode === "lesson") PilotLesson();
  else {
    const sec = DATA.sections[secIdx];
    const seen = new Set(store.get(`seen_${UNIT_ID}`, [])); seen.add(sec.id + ":" + act); store.set(`seen_${UNIT_ID}`, [...seen]);
    ({ learn: Learn, explore: ExploreTab, guided: Guided, flash: Flash, match: Match, quiz: Quiz, battle: Battle })[act](sec);
  }
  window.scrollTo({ top: document.getElementById("unitBar").offsetTop - 10, behavior: "smooth" });
}

function header(sec, title, extra) {
  return `<div class="panel-title"><h2>${title}</h2>${extra || ""}</div>
          <p class="small" style="margin-top:-6px">${esc(sec.title)}${sec.thTitle ? " · " + sec.thTitle : ""} · 📖 ${esc(sec.pages)}</p>`;
}

// A numbered list of every card / question, on the right (below on phones). Tap one to jump to it.
const plain = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const short = (h, n = 46) => { const t = plain(h); return t.length > n ? t.slice(0, n - 1) + "…" : t; };
function sideList(title, names, cur, marks) {
  return `<nav class="sidelist no-print" aria-label="${esc(title)}"><h3>${title}</h3>${names.map((nm, k) =>
    `<button class="${k === cur ? "on" : ""}" data-j="${k}"><span class="n">${k + 1}</span><span>${esc(nm)}${marks && marks[k] ? " " + marks[k] : ""}</span></button>`).join("")}</nav>`;
}
// Two versions of one picture (the original and ChatGPT's): one big hero + a tile to swap.
// heroPick "art" puts ChatGPT's picture first; otherwise the original is the hero.
function picks(orig, art, heroPick) {
  const list = [fig(orig), fig(art)];
  return typeof Gallery === "undefined" ? list.join("") : Gallery.html(heroPick === "art" ? list.reverse() : list);
}
// The unit's real photo joins the first card's gallery as the big picture; the card's own pictures become tiles.
function cardGallery(c, photo) {
  const own = c.origFig && c.fig ? [fig(c.origFig), fig(c.fig)] : c.lessonArt && c.fig ? [fig(c.fig), fig(c.lessonArt)] : [fig(c.lessonArt || c.fig)];
  if (c.heroPick === "art") own.reverse();
  const list = [photo, ...own].filter(Boolean);
  return typeof Gallery === "undefined" ? list.join("") : Gallery.html(list);
}
function withSide(main, side) { return `<div class="with-side"><div class="side-main">${main}</div>${side}</div>`; }
function onJump(f) {
  view().querySelectorAll(".sidelist button").forEach(b => b.onclick = () => { f(+b.dataset.j); window.scrollTo({ top: 0, behavior: "smooth" }); });
  const on = view().querySelector(".sidelist button.on");
  const box = on && on.parentElement;      // keep the list's title and the current item in view (offsetTop is measured from the page, not the list)
  if (box && box.scrollHeight > box.clientHeight) box.scrollTop = Math.max(0, on.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 80);
}

// =============== 1. LEARN ===============
// A small moving picture on every Learn card, picked from words in the card title (no files to download).
const STICKERS = [["compass", "🧭"], ["protractor", "📐"], ["ruler", "📏"], ["tool", "🧰"], ["grid", "🟩"], ["right", "📐"], ["circle", "⭕"], ["radius", "⭕"],
  ["diameter", "⭕"], ["chord", "⭕"], ["string", "🧵"], ["equilateral", "🔺"], ["isosceles", "🔺"], ["scalene", "🔺"], ["angle", "📐"], ["triangle", "🔺"],
  ["cube", "🎲"], ["cuboid", "📦"], ["box", "📦"], ["cone", "🍦"], ["cylinder", "🥫"], ["sphere", "⚽"], ["ball", "⚽"], ["pyramid", "🔺"], ["prism", "🍫"],
  ["net", "✂️"], ["fold", "✂️"], ["face", "🧊"], ["edge", "🧊"], ["vertex", "📍"], ["draw", "✏️"], ["example", "✏️"]];
const MOVES = ["wobble", "bounce", "spin", "float"];
function sticker(c, i) {
  const t = plain(c.title).toLowerCase(), hit = STICKERS.find(([w]) => t.includes(w));
  return `<span class="sticker ${MOVES[i % MOVES.length]}" aria-hidden="true">${hit ? hit[1] : "⭐"}</span>`;
}

// Tips (content/funXX.json, English + Thai), shown on the last Learn card. Missing file = no box.
let FUN = null;
function loadFun() {
  if (FUN) return Promise.resolve(FUN);
  return fetch(`content/fun${DATA.unit}.json`, { cache: "no-cache" }).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(d => (FUN = d));
}
function funBox(sec) {
  const f = FUN && FUN[sec.id];
  if (!f) return "";
  const t = x => U(x[0], x[1]);
  return `<div class="tipbox"><b>💡 ${U("Tip", "เคล็ดลับ")}</b><div>${t(f.tip)}</div></div>`;
}

// Learn shows only diagrams explicitly paired with the lesson; never borrow a nearby illustration.
function Learn(sec) {
  let i = 0, ls = 0;
  loadFun().then(() => {
    if (!mode && act === "learn" && DATA.sections[secIdx].id === sec.id && i === sec.learn.length - 1) {
      const tips = view().querySelector("[data-learn-tip]");
      if (tips) tips.innerHTML = funBox(sec);  // do not reset a worked example just to render a delayed tip
    }
  });
  const cards = sec.learn;
  const unitPhoto = secIdx === 0 && RAW.unitPhoto;
  function draw() {
    if (!view().isConnected || act !== "learn" || mode || DATA.sections[secIdx].id !== sec.id) return;
    const c = cards[i], example = !c.steps && typeof Worked !== "undefined" && Worked.entry(sec.id, plain(RAW.sections[secIdx].learn[i].title));
    // a worked example: its own picture for each step (stepFigs), or the card's picture with the step's numbers lit up (slideFigs + auto focus)
    const lsFigs = c.steps ? (c.stepFigs || (c.fig ? autoStepFigs(c) : c.steps.map(() => c.lessonArt || null))) : null;
    view().innerHTML = `<div class="panel">${header(sec, U("📘 Learn", "เรียนรู้"))}${withSide(`
      <div class="learn-card">
        <span class="tag ${c.tag === "Example" ? "ex" : ""}">${c.tag === "Example" ? "✏️ Example" : "💡 " + esc(c.tag || "Idea")}</span>
        ${c.page ? `<span class="badge" style="float:right;color:var(--teach)">📖 p.${c.page}</span>` : ""}
        <h3>${sticker(c, i)}${c.title}</h3>
        ${unitPhoto && i === 0 ? cardGallery(c, fig(unitPhoto)) : c.origFig && c.fig ? picks(c.origFig, c.fig, c.heroPick) : c.lessonArt && c.fig ? picks(c.fig, c.lessonArt, c.heroPick) : c.lessonArt ? `<div class="geometry-lesson-art">${fig(c.lessonArt)}${/^img\/unit(?:10|11|12)\/[a-z0-9/_-]+\.svg$/i.test(c.lessonArt.img || "") ? `<a class="geometry-full no-print" href="${esc(c.lessonArt.img)}" target="_blank" rel="noopener">${U("Open full-size diagram (new tab)", "เปิดภาพขนาดเต็ม (แท็บใหม่)")}</a>` : ""}</div>` : fig(c.fig)}
        <div>${c.html}</div>
        ${example ? '<div data-worked></div>' : ""}
        ${lsFigs ? `${stepView(c.steps, lsFigs, ls)}<div class="btnrow">${ls > 0 ? `<button class="bigbtn grey" id="lsb">${U("⬅ Step back", "ย้อนขั้น")}</button>` : ""}${ls < c.steps.length ? `<button class="bigbtn" id="lsn">${ls === 0 ? U("Show Step 1", "ดูขั้นที่ 1") : U("Next step ➡", "ขั้นต่อไป")}</button>` : ""}</div>` : ""}
      </div>
      ${i === cards.length - 1 ? `<div data-learn-tip>${funBox(sec)}</div>` : ""}
      <div class="btnrow">
        <button class="bigbtn grey" id="lp" ${i === 0 ? "disabled" : ""}>${U("⬅ Back", "ย้อนกลับ")}</button>
        <button class="bigbtn" id="ln">${i === cards.length - 1 ? U("Done ✅", "เสร็จแล้ว") : U("Next ➡", "ถัดไป")}</button>
      </div>
      <div class="dots">${U(`Card ${i + 1} of ${cards.length}`, `บัตรที่ ${i + 1} จาก ${cards.length}`)}</div>`, sideList(thaiOn() ? "📘 All cards · ทุกบัตร" : "📘 All cards", cards.map(c => plain(c.title)), i))}</div>`;
    if (example) Worked.mount(view().querySelector("[data-worked]"), example);
    onJump(k => { i = k; ls = 0; draw(); });
    const b1 = document.getElementById("lsn"), b2 = document.getElementById("lsb");
    if (b1) b1.onclick = () => { ls++; draw(); };
    if (b2) b2.onclick = () => { ls--; draw(); };
    wireStepIndex(k => { ls = k; draw(); });
    document.getElementById("lp").onclick = () => { i--; ls = 0; draw(); };
    document.getElementById("ln").onclick = () => {
      if (i < cards.length - 1) { i++; ls = 0; draw(); }
      else { act = "guided"; renderTabs(); go(); }
    };
  }
  draw();
}

// =============== EXPLORE: interactive picture + key facts + common mistakes + word bank ===============
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
async function ExploreTab(sec) {
  const x = EXTRA[sec.id];
  const th = (en, t) => (thaiOn() && t ? `${en}<span class="th" lang="th">${t}</span>` : en);
  view().innerHTML = `<div class="panel">${header(sec, U("🔬 Explore", "สำรวจ"), `<button class="bigbtn dark no-print" id="exPrint">${U("🖨️ Print key facts", "พิมพ์สรุป")}</button>`)}
    <div id="exBox" class="ex-box"><p>Loading…</p></div>
    <div class="ex-cards">
      <div class="ex-card facts"><h3>📌 ${U("Key facts", "สรุปสาระสำคัญ")}</h3><ul>${x.facts.map(f => `<li>${th(f[0], f[1])}</li>`).join("")}</ul></div>
      <div class="ex-card warn"><h3>⚠️ ${U("Watch out! Common mistakes", "ระวัง! ข้อผิดพลาดที่พบบ่อย")}</h3><ul>${x.mistakes.map(f => `<li>${th(f[0], f[1])}</li>`).join("")}</ul></div>
      <div class="ex-card words"><h3>🗣️ ${U("Word bank", "คลังคำศัพท์")}</h3>
        <div class="card-table" role="region" tabindex="0" aria-label="Word bank"><table class="t wordbank"><tr><th>English</th><th>ไทย</th><th>${U("Meaning", "ความหมาย")}</th></tr>
        ${x.words.map(w => `<tr><td><b>${w[0]}</b></td><td><b>${w[1]}</b></td><td>${th(w[2], w[3])}</td></tr>`).join("")}</table></div></div>
    </div></div>`;
  document.getElementById("exPrint").onclick = () => window.print();
  try {
    if (typeof Explore === "undefined") await loadScript("js/explore.js?v=57");
    const box = document.getElementById("exBox");
    if (!box) return;
    ({ triangle: () => Explore.triangle(box), sum: () => Explore.triangle(box, "sum"), circle: () => Explore.circle(box), compass: () => Explore.compass(box), solid: () => Explore.solid(box), net: () => Explore.net(box, x.nets), perim: () => Explore.triangle(box, "perim"), tarea: () => Explore.tarea(box), angles: () => Explore.polygon(box), pperim: () => Explore.polygon(box, "perim"), split: () => Explore.split(box), circum: () => Explore.circum(box), carea: () => Explore.carea(box), volume: () => Explore.volume(box), tank: () => Explore.tank(box), pattern: () => Explore.pattern(box), pie: () => Explore.pie(box), pieparts: () => Explore.pieparts(box) })[x.explore]();
  } catch (e) { document.getElementById("exBox").innerHTML = "<p>Could not load the explorer. Please check the internet and reload.</p>"; }
}

// One drawing step at a time: earlier steps stay as short text, the current step shows its picture.
// Used when a question or Learn card has "stepFigs" (one picture per step). The finished picture is never shown here.
const TOOLS = [["ruler", "📏 Ruler", "ไม้บรรทัด"], ["protractor", "📐 Protractor", "ไม้โปรแทรกเตอร์"], ["compass", "🧭 Compass", "วงเวียน"], ["set square", "🔺 Set square", "ไม้ฉาก"]];
function toolOf(s) { const t = TOOLS.find(([w]) => s.toLowerCase().includes(`<b>${w}</b>`)); return t ? `<span class="toolchip">${U(t[1], t[2])}</span>` : ""; }
// Numbered buttons to jump to any step (step 0 = nothing drawn yet).
function stepIndex(n, shown) {
  return `<div class="stepidx no-print"><span>${U("Go to step:", "ไปที่ขั้น:")}</span>${Array.from({ length: n }, (_, j) => `<button class="${j + 1 === shown ? "on" : ""}" data-k="${j + 1}">${j + 1}</button>`).join("")}</div>`;
}
function wireStepIndex(go) { document.querySelectorAll(".stepidx button").forEach(b => b.onclick = () => go(+b.dataset.k)); }
function stepView(steps, figs, shown) {
  if (!shown) return stepIndex(steps.length, 0);
  const k = shown - 1;
  // a slide deck: only the current step shows; the numbered buttons go back to any earlier step
  return `${stepIndex(steps.length, shown)}<div class="step new slide"><b class="n">${U(`Step ${k + 1} of ${steps.length}:`, `ขั้นที่ ${k + 1} จาก ${steps.length}:`)}</b> ${toolOf(steps[k])} ${steps[k]}</div><div class="step-fig">${fig(figs[k])}</div>`;
}

// Picture for the BACK of a flashcard (seen only after flipping): the Learn card of the same section with the same name.
const enOnly = h => plain(String(h || "").split('<span class="th" lang="th">')[0]).toLowerCase();
const STOPW = new Set(["the", "what", "with", "your", "from", "that", "this", "find", "does", "have", "when", "which"]);
function backFig(sec, front) {
  const f = enOnly(front).replace(/[?.]+$/, "");
  if (f.length < 3) return null;
  const words = (f.match(/[a-z]{4,}/g) || []).filter(w => !STOPW.has(w)).slice(0, 2);
  // a Learn card whose title matches wins; only then fall back to matching words (so "Net of a cone"
  // gets the cone picture, not the "cylinders and cones" card)
  const ok = l => l.fig && !l.fig.img;
  const c = sec.learn.find(l => { if (!ok(l)) return false; const t = enOnly(l.title); return t.includes(f) || f.includes(t); })
    || sec.learn.find(l => { if (!ok(l)) return false; const all = enOnly(l.title) + " " + enOnly(l.html); return words.length && words.every(w => all.includes(w)); });
  return c ? c.fig : null;
}
// Picture for the "why" box after answering a Practice / Test question: a Learn card from the same book page.
function whyFig(src) {
  const m = String(src || "").match(/p\.(\d+)/);
  if (!m || typeof DATA === "undefined" || !DATA) return "";
  for (const s of DATA.sections) for (const l of s.learn) if (l.page === +m[1] && l.fig && !l.fig.img) return `<div class="whyfig">📘 ${l.title}${fig(l.fig, "small")}</div>`;
  return "";
}

// Every Guided Answers question is a slide deck: one step per slide, each slide with a picture.
// A question drawn step by step has its own pictures (stepFigs). Otherwise each slide shows the question picture,
// with the part the step talks about in a spotlight (net E, net 3, option c) and its numbers highlighted (10 cm, 70°).
function stepFocus(stepHtml, spec) {
  if (!spec || spec.img || !spec.items) return null;
  const en = plain(String(stepHtml).split('<span class="th" lang="th">')[0]);
  const panels = new Set(spec.items.filter(it => it.t === "txt" && /^[A-Za-z0-9]$/.test(String(it.s))).map(it => String(it.s)));
  const found = new Set();
  if (panels.size >= 2) {
    const head = en.indexOf(":") > 0 && en.indexOf(":") < 30 ? en.slice(0, en.indexOf(":")) : "";
    (head.match(/[A-Za-z0-9]+/g) || []).forEach(t => { if (panels.has(t)) found.add(t); });
    const nets = en.match(/\b(?:nets?|solids?|options?|places?)\s+([0-9A-Za-z](?![0-9A-Za-z])(?:\s*(?:,|and|or)\s*[0-9A-Za-z](?![0-9A-Za-z]))*)/i);
    if (nets) (nets[1].replace(/\b(?:and|or)\b/g, " ").match(/[0-9A-Za-z]/g) || []).forEach(t => { if (panels.has(t)) found.add(t); });
    for (const m of en.matchAll(/(?:^|[.!?]\s+)([0-9A-Z])\s+is\b/g)) if (panels.has(m[1])) found.add(m[1]);
  }
  const marks = spec.items.filter(it => ["txt", "len", "ang"].includes(it.t) && it.s && String(it.s).length > 1 && /\d/.test(it.s) && en.includes(String(it.s))).map(it => String(it.s));
  if (!found.size && !marks.length) return null;
  const badge = found.size === 1 ? (en.includes("✓") ? "✓" : en.includes("✗") ? "✗" : "") : "";
  return { panels: [...found], marks, badge };
}
// A slide picture can be a whole picture, or a small overlay {hl, add} on the question's picture:
// hl = orange glow drawn under the lines (after the fills), add = reason box drawn on top.
function slideOverlay(fig, o) {
  if (!o || o.items) return o || null;
  const its = fig.items.slice();
  let k = 0;
  while (k < its.length && ["grid", "poly", "circle", "sector", "ell"].includes(its[k].t)) k++;
  return Object.assign({}, fig, { items: its.slice(0, k).concat(o.hl || [], its.slice(k), o.add || []) });
}
function autoStepFigs(q) {
  if (!q.fig) return q.steps.map(() => null);
  if (q.fig.img) return q.steps.map(() => q.fig);
  // slideFigs: a step can bring its own marked-up picture (equal sides highlighted, a reason box)
  return q.steps.map((st, k) => { const sf = slideOverlay(q.fig, q.slideFigs && q.slideFigs[k]), base = sf || q.fig, fc = q.stepNoFocus && q.stepNoFocus[k] ? null : stepFocus(st, base); return fc ? Object.assign({}, base, { focus: fc }) : base; });
}

// =============== 2. GUIDED ANSWERS ===============
function Guided(sec) {
  const qs = sec.questions;
  let i = 0, shown = 0, hint = false, ans = false;
  // The answer is never shown by itself: the last step hides its final result as "?" until "Show answer" is pressed.
  const maskLast = h => h.split('<span class="th" lang="th">').map(part => {
    const k = part.lastIndexOf("<b>");
    if (k < 0) return part;
    const e = part.indexOf("</b>", k);
    return e < 0 ? part : part.slice(0, k) + '<b class="mask">?</b>' + part.slice(e + 4);
  }).join('<span class="th" lang="th">');
  function draw() {
    const q = qs[i];
    const stepped = true;                                  // every question: one step per slide
    const drawn = !!q.stepFigs;                            // drawn step by step (its own picture for each step)
    const figs = (q.stepFigs || autoStepFigs(q)).slice();
    // a slide about ONE figure has its own answer (stepAnswers): Show the answer explains that figure only
    const cur = q.stepAnswers && shown > 0 ? q.stepAnswers[shown - 1] : null;
    if (cur && !ans && figs[shown - 1] && figs[shown - 1].focus) figs[shown - 1] = Object.assign({}, figs[shown - 1], { focus: Object.assign({}, figs[shown - 1].focus, { badge: "" }) });
    if (cur && ans && figs[shown - 1] && figs[shown - 1].focus) figs[shown - 1] = Object.assign({}, figs[shown - 1], { focus: Object.assign({}, figs[shown - 1].focus, { badge: cur.ok ? "✓" : "✗" }) });
    // nets: the slide gets the 3D folder for its net (q.stepNets[k] = key in EXTRA.nets)
    // the summary slide keeps its ticks, crosses and folders hidden until "Show the answer"
    const hideSummary = q.stepNoFocus && q.stepNoFocus[shown - 1] && !ans;
    if (hideSummary) figs[shown - 1] = q.fig;
    const NETS3D = (Object.values(EXTRA).find(v => v && v.nets) || {}).nets, foldKey = q.stepNets && shown > 0 && NETS3D && !hideSummary ? q.stepNets[shown - 1] : null;
    const texts = q.steps.map((s, k) => (k === q.steps.length - 1 && !ans && !drawn ? maskLast(s) : s));
    const steps = stepView(texts, figs, shown);
    const done = shown >= q.steps.length;
    let btns = "";
    if (!hint) btns += `<button class="bigbtn yellow" id="gh">${U("💡 Hint", "คำใบ้")}</button>`;
    if (stepped && shown > 0) btns += `<button class="bigbtn grey" id="gb">${U("⬅ Step back", "ย้อนขั้น")}</button>`;
    if (!done) btns += `<button class="bigbtn" id="gs">${shown === 0 ? U("Show Step 1", "ดูขั้นที่ 1") : U("Next step ➡", "ขั้นต่อไป")}</button>`;
    view().innerHTML = `<div class="panel">${header(sec, U("🧭 Guided Answers", "เฉลยทีละขั้น"),
        `<button class="bigbtn dark no-print" id="gprint">🖨️ Print / Save as PDF</button>`)}
      ${withSide(`<div class="q-card">
        <div class="q-head"><span>${q.label}</span><span class="badge">📖 p.${q.page}</span></div>
        <div class="q-body">
          <div class="q-text">${q.q}</div>
          ${shown === 0 && q.origFig && q.fig ? picks(q.origFig, q.fig, q.heroPick) : shown === 0 && q.contextArt && q.fig ? picks(q.fig, q.contextArt, q.heroPick) : `${shown === 0 && q.contextArt ? fig(q.contextArt) : ""}${drawn || shown === 0 || !figs[shown - 1] ? fig(q.fig) : ""}`}
          ${hint ? `<div class="hint-box">💡 ${q.hint}</div>` : ""}
          ${steps}
          ${foldKey ? [].concat(foldKey).map((k, j) => `<div class="fold-box no-print" id="gfold${j}"></div>`).join("") : ""}
          ${ans && cur ? `<div class="answer-box"><div>${U("Answer for this one:", "คำตอบของรูปนี้")} <span class="final">${cur.answer}</span></div><div class="why">✅ WHY${thaiOn() ? " (เพราะอะไร)" : ""}: ${cur.why}</div></div>`
            : ans ? `<div class="answer-box"><div>${U("Answer:", "คำตอบ")} <span class="final">${q.answer}</span></div>${q.answerHtml || ""}${q.answerFig ? fig(q.answerFig) : ""}<div class="why">✅ WHY${thaiOn() ? " (เพราะอะไร)" : ""}: ${q.why}</div></div>` : ""}
          <div class="btnrow gbtns">${btns}<button class="bigbtn ansbtn ${ans ? "grey" : "green"}" id="ga">${ans ? U("🙈 Hide the answer", "ซ่อนคำตอบ") : cur ? U("👀 Show the answer for this one", "ดูคำตอบของรูปนี้") : U("👀 Show the answer", "ดูคำตอบ")}</button></div>
          <div class="workspace no-print">✏️ ${U("Working space", "พื้นที่ทดเลข")}</div>
        </div>
      </div>
      <div class="btnrow">
        <button class="bigbtn grey" id="gp" ${i === 0 ? "disabled" : ""}>${U("⬅ Previous question", "ข้อก่อนหน้า")}</button>
        <button class="bigbtn orange" id="gn" ${i === qs.length - 1 ? "disabled" : ""}>${U("Next question ➡", "ข้อถัดไป")}</button>
      </div>
      <div class="dots">${U(`Question ${i + 1} of ${qs.length}`, `ข้อ ${i + 1} จาก ${qs.length}`)}</div>
      ${i === qs.length - 1 ? understoodBox(sec) : ""}`, sideList(thaiOn() ? "🧭 All questions · ทุกข้อ" : "🧭 All questions", qs.map(x => `${plain(x.label)} (p.${x.page})`), i))}</div>`;
    if (foldKey) (async () => {
      if (typeof Explore === "undefined") await loadScript("js/explore.js?v=57");
      [].concat(foldKey).forEach((k, j) => { const box = document.getElementById("gfold" + j); if (box) Explore.net(box, NETS3D, k); });
    })();
    const on = (id, f) => { const el = document.getElementById(id); if (el) el.onclick = f; };
    on("gh", () => { hint = true; draw(); });
    const hideEach = () => { if (q.stepAnswers) ans = false; };   // a new figure: think first, then show its answer
    on("gs", () => { shown++; hideEach(); draw(); });
    on("gb", () => { shown--; hideEach(); draw(); });
    wireStepIndex(k => { shown = k; hideEach(); draw(); });
    on("ga", () => { ans = !ans; draw(); });
    on("gp", () => { i--; reset(); });
    on("gn", () => { i++; reset(); });
    on("gprint", () => printGuided(sec));
    on("uYes", () => understood(sec, 1, draw));
    on("uNo", () => understood(sec, 0, draw));
    onJump(k => { i = k; reset(); });
  }
  function reset() { shown = 0; hint = false; ans = false; if (window.DrawPad) DrawPad.clear(); draw(); }
  draw();
}

// "Did you understand?" (from the tutoring site): one tap at the end of Guided Answers. Goes to the score sheet.
function understoodBox(sec) {
  const key = `understood:${DATA.unit}:${sec.id}`, got = store.get(key, null);
  if (got === 1) return `<div class="understood ok">👍 ${U("Great! You said you understood this part.", "เยี่ยม! เธอบอกว่าเข้าใจส่วนนี้แล้ว")}</div>`;
  if (got === 0) return `<div class="understood">🤔 ${U("That's OK! Go back to Learn, try the steps again, or ask T. Roy in class.", "ไม่เป็นไร! กลับไปที่เรียนรู้ ลองทำทีละขั้นอีกครั้ง หรือถามครูรอยในห้องเรียน")}
    <button class="linkbtn" id="uYes">${U("Now I understand 👍", "ตอนนี้เข้าใจแล้ว 👍")}</button></div>`;
  return `<div class="understood"><b>${U("Did you understand this part?", "เธอเข้าใจส่วนนี้ไหม?")}</b>
    <div class="btnrow"><button class="bigbtn green" id="uYes">👍 ${U("Yes", "เข้าใจ")}</button><button class="bigbtn yellow" id="uNo">🤔 ${U("Not yet", "ยังไม่เข้าใจ")}</button></div></div>`;
}
function understood(sec, v, redraw) {
  store.set(`understood:${DATA.unit}:${sec.id}`, v);
  saveScore({ unit: (isNaN(Number(DATA.unit)) ? "Review" : Number(DATA.unit)), section: sec.title, activity: "Did you understand?", score: v, total: 1, time: 0 });
  redraw();
}

function printGuided(sec) {
  view().innerHTML = `<div class="panel">
    <div class="no-print btnrow"><button class="bigbtn" onclick="window.print()">🖨️ Print / Save as PDF</button>
      <button class="bigbtn grey" id="backG">⬅ Back</button></div>
    <h1>Unit ${Number(DATA.unit)}: ${esc(DATA.title)}</h1>
    <h2>${esc(sec.title)} · Guided Answers</h2>
    <p class="small">T. Roy · 📖 ${esc(sec.pages)}</p>
    ${sec.questions.map(q => `
      <div class="q-card" style="margin-bottom:14px">
        <div class="q-head"><span>${esc(q.label)}</span><span class="badge">📖 p.${q.page}</span></div>
        <div class="q-body">
          <div class="q-text">${q.q}</div>${fig(q.answerFig || q.fig, "small")}
          <div class="hint-box">💡 ${q.hint}</div>
          ${q.steps.map((s, k) => `<div class="step"><b class="n">Step ${k + 1}:</b> ${s}</div>`).join("")}
          <div class="answer-box"><div>Answer: <span class="final">${q.answer}</span></div>${q.answerHtml || ""}<div class="why">✅ WHY: ${q.why}</div></div>
        </div></div>`).join("")}
  </div>`;
  document.getElementById("backG").onclick = () => go();
  setTimeout(() => window.print(), 300);
}

// =============== 3. FLASHCARDS ===============
// Always in the same order. Back and Next, plus a numbered list to jump to any card.
function Flash(sec) {
  const cards = sec.flash;
  let order = cards.map((_, k) => k);    // which cards are in this round (all, or only "Still learning")
  let pos = 0, flipped = false;
  const mark = {};                       // card number -> "know" or "learn"
  const icon = k => mark[k] === "know" ? "✅" : mark[k] === "learn" ? "🔁" : "";
  const count = m => Object.values(mark).filter(v => v === m).length;
  function draw() {
    if (pos >= order.length) {
      const learning = cards.map((_, k) => k).filter(k => mark[k] === "learn");
      view().innerHTML = `<div class="panel">${header(sec, "🃏 Flashcards")}
        <div class="bigscore">🎉</div>
        <p style="text-align:center"><b class="pile-know">I know it: ${count("know")}</b> · <b class="pile-learn">Still learning: ${count("learn")}</b></p>
        <div class="btnrow">
          <button class="bigbtn grey" id="fb">⬅ Back to the last card</button>
          ${learning.length ? `<button class="bigbtn orange" id="fl">Practise "Still learning" again (${learning.length})</button>` : ""}
          <button class="bigbtn" id="fa">Start again with all cards</button></div></div>`;
      document.getElementById("fb").onclick = () => { pos = order.length - 1; draw(); };
      const fl = document.getElementById("fl");
      if (fl) fl.onclick = () => { order = learning; pos = 0; draw(); };
      document.getElementById("fa").onclick = () => { order = cards.map((_, k) => k); Object.keys(mark).forEach(k => delete mark[k]); pos = 0; draw(); };
      return;
    }
    const k = order[pos], c = cards[k];
    const names = order.map(j => short(cards[j].front, 40) + (icon(j) ? " " + icon(j) : ""));
    view().innerHTML = `<div class="panel">${header(sec, "🃏 Flashcards")}${withSide(`
      <div class="piles"><span>Card ${pos + 1} of ${order.length}</span><span class="pile-know">✅ I know it: ${count("know")}</span><span class="pile-learn">🔁 Still learning: ${count("learn")}</span></div>
      <div class="flash-area"><div class="flash ${flipped ? "flipped" : ""}" id="card">
        <div class="face front">${fig(c.fig)}<div>${c.front}</div></div>
        <div class="face back"><div>${c.back}</div>${c.fig ? "" : fig(backFig(sec, c.front), "small")}</div>
      </div></div>
      <p class="tapnote">${U("Tap the card to flip it", "แตะบัตรเพื่อพลิก")}</p>
      <div class="btnrow">
        <button class="bigbtn orange" id="fn">${U("🔁 Still learning", "ยังต้องฝึก")}</button>
        <button class="bigbtn green" id="fk">${U("✅ I know it", "รู้แล้ว")}</button>
      </div>
      <div class="btnrow">
        <button class="bigbtn grey" id="fp" ${pos === 0 ? "disabled" : ""}>${U("⬅ Back", "ย้อนกลับ")}</button>
        <button class="bigbtn" id="fx">${pos === order.length - 1 ? U("Finish 🏁", "จบ") : U("Next ➡", "ถัดไป")}</button>
      </div>`, sideList(order.length < cards.length ? "🔁 Still learning cards" : "🃏 All cards", names, pos))}</div>`;
    document.getElementById("card").onclick = () => { flipped = !flipped; document.getElementById("card").classList.toggle("flipped", flipped); };
    const move = p => { pos = p; flipped = false; draw(); };
    document.getElementById("fk").onclick = () => { mark[k] = "know"; move(pos + 1); };
    document.getElementById("fn").onclick = () => { mark[k] = "learn"; move(pos + 1); };
    document.getElementById("fp").onclick = () => move(pos - 1);
    document.getElementById("fx").onclick = () => move(pos + 1);
    onJump(move);
  }
  draw();
}

// =============== 4. MATCH GAME ===============
// Long words (Parallelogram, Circumference) get a soft hyphen in the middle, so a narrow phone tile breaks them neatly with "-".
const softBreak = h => String(h).split(/(<[^>]+>)/).map(p => p.startsWith("<") ? p : p.replace(/[A-Za-z]{12,}/g, w => w.slice(0, Math.ceil(w.length / 2)) + "\u00AD" + w.slice(Math.ceil(w.length / 2)))).join("");
function Match(sec) {
  const key = `best_${DATA.unit}_${sec.id}`;
  let timer = null;
  cleanup = () => clearInterval(timer);
  function start() {
    const pairs = shuffle(sec.match).slice(0, 6);
    const tiles = shuffle(pairs.flatMap((p, k) => [{ k, s: p[0] }, { k, s: p[1] }]));
    let sel = null, left = pairs.length, t0 = Date.now(), penalty = 0;
    view().innerHTML = `<div class="panel">${header(sec, "🧩 Match Game")}
      <div class="timer" id="mt">0.0 s</div>
      <p class="tapnote">Tap two cards that go together. A wrong match adds 1 second.</p>
      <div class="match-grid">${tiles.map((t, i) => `<button class="tile" data-i="${i}"><span class="tile-in">${softBreak(t.s)}</span></button>`).join("")}</div></div>`;
    const mt = document.getElementById("mt");
    timer = setInterval(() => { mt.textContent = (((Date.now() - t0) / 1000) + penalty).toFixed(1) + " s"; }, 100);
    view().querySelectorAll(".tile").forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      if (b.classList.contains("gone")) return;
      if (sel === null) { sel = i; b.classList.add("sel"); return; }
      if (sel === i) { b.classList.remove("sel"); sel = null; return; }
      const a = view().querySelector(`.tile[data-i="${sel}"]`);
      if (tiles[sel].k === tiles[i].k) {
        a.classList.add("gone"); b.classList.add("gone"); left--;
        if (!left) finish(((Date.now() - t0) / 1000) + penalty, pairs.length);
      } else {
        penalty += 1;
        a.classList.add("bad"); b.classList.add("bad");
        setTimeout(() => { a.classList.remove("bad", "sel"); b.classList.remove("bad"); }, 400);
      }
      a.classList.remove("sel"); sel = null;
    });
  }
  function finish(sec2, n) {
    clearInterval(timer);
    const time = Math.round(sec2 * 10) / 10;
    const best = store.get(key, null);
    const isBest = best === null || time < best;
    if (isBest) store.set(key, time);
    saveScore({ unit: (isNaN(Number(DATA.unit)) ? "Review" : Number(DATA.unit)), section: sec.title, activity: "Match Game", score: n, total: n, time });
    view().innerHTML = `<div class="panel">${header(sec, "🧩 Match Game")}
      <div class="bigscore">⏱️ ${time} s</div>
      <p style="text-align:center;font-weight:800">${isBest ? "🎉 New best time!" : `Your best time: ${best} s`}</p>
      <div class="btnrow"><button class="bigbtn green" id="ma">Play again</button></div></div>`;
    document.getElementById("ma").onclick = start;
  }
  const best = store.get(key, null);
  view().innerHTML = `<div class="panel">${header(sec, "🧩 Match Game")}
    <p style="text-align:center">Match each pair as fast as you can!</p>
    ${best !== null ? `<p style="text-align:center;font-weight:800">🏅 Your best time: ${best} s</p>` : ""}
    <div class="btnrow"><button class="bigbtn green" id="ms">${U("Start ▶", "เริ่ม")}</button></div></div>`;
  document.getElementById("ms").onclick = start;
}

// =============== 5. SPEED QUIZ ===============
function Quiz(sec) {
  const SHAPES = ["▲", "◆", "●", "■"];
  const LIMIT = 20;
  let timer = null;
  cleanup = () => clearInterval(timer);
  let qs, i, points, correct, streak, t0Quiz;

  function start() {
    qs = shuffle(sec.quiz).slice(0, 10).map(q => {
      const opts = shuffle(q.options.map((o, k) => ({ o, ok: k === 0 })));
      return { ...q, opts };
    });
    i = 0; points = 0; correct = 0; streak = 0; t0Quiz = Date.now();
    ask();
  }
  function ask() {
    const q = qs[i];
    const t0 = Date.now();
    let answered = false;
    view().innerHTML = `<div class="panel">
      <div class="quiz-top"><span>Question ${i + 1} / ${qs.length}</span><span>⭐ ${points}</span><span id="qt">${LIMIT}</span></div>
      <div class="timebar"><div id="tb" style="width:100%"></div></div>
      <div class="quiz-q">${q.q}${fig(q.fig)}</div>
      <div class="opts">${q.opts.map((o, k) => `<button class="opt c${k}" data-k="${k}"><span class="shape">${SHAPES[k]}</span><span>${o.o}</span></button>`).join("")}</div>
      <div id="fb"></div></div>`;
    const tb = document.getElementById("tb"), qt = document.getElementById("qt");
    timer = setInterval(() => {
      const el = (Date.now() - t0) / 1000;
      tb.style.width = Math.max(0, 100 - el / LIMIT * 100) + "%";
      qt.textContent = Math.max(0, Math.ceil(LIMIT - el));
      if (el >= LIMIT && !answered) answer(-1);
    }, 100);
    view().querySelectorAll(".opt").forEach(b => b.onclick = () => { if (!answered) answer(+b.dataset.k); });

    function answer(k) {
      answered = true;
      clearInterval(timer);
      const el = (Date.now() - t0) / 1000;
      const ok = k >= 0 && q.opts[k].ok;
      let gained = 0;
      if (ok) {
        streak++; correct++;
        gained = Math.round(500 + 500 * Math.max(0, (LIMIT - el) / LIMIT));
        const bonus = streak >= 2 ? Math.min(500, (streak - 1) * 100) : 0;
        gained += bonus;
        points += gained;
      } else streak = 0;
      view().querySelectorAll(".opt").forEach((b, j) => {
        b.classList.add(q.opts[j].ok ? "right" : "dim");
        b.disabled = true;
      });
      const right = q.opts.find(o => o.ok).o;
      document.getElementById("fb").innerHTML = `
        <div class="feedback ${ok ? "good" : "bad"}">${ok ? `✅ Correct! +${gained}${streak >= 2 ? ` 🔥 Streak ${streak}` : ""}` : (k < 0 ? "⏰ Time's up!" : "❌ Not quite.")}</div>
        ${ok ? "" : `<p style="text-align:center">The answer is <b>${right}</b>.</p>`}
        <div class="btnrow"><button class="bigbtn" id="qn">${i < qs.length - 1 ? U("Next ➡", "ถัดไป") : U("See my score 🏁", "ดูคะแนน")}</button></div>`;
      document.getElementById("qn").onclick = () => { i++; i < qs.length ? ask() : end(); };
    }
  }
  function end() {
    const time = Math.round((Date.now() - t0Quiz) / 1000);
    saveScore({ unit: (isNaN(Number(DATA.unit)) ? "Review" : Number(DATA.unit)), section: sec.title, activity: "Speed Quiz", score: correct, total: qs.length, time });
    const msg = correct === qs.length ? "Perfect! 🌟" : correct >= 7 ? "Great job! 🎉" : correct >= 4 ? "Good try! Keep practising 💪" : "Try Learn and Guided Answers, then play again 💪";
    view().innerHTML = `<div class="panel">${header(sec, "⚡ Speed Quiz")}
      <div class="bigscore">${correct} / ${qs.length}</div>
      <p style="text-align:center;font-weight:900;font-size:1.3em">⭐ ${points} points</p>
      <p style="text-align:center">${msg}</p>
      <div class="btnrow"><button class="bigbtn green" id="qa">Play again</button></div></div>`;
    document.getElementById("qa").onclick = start;
  }
  view().innerHTML = `<div class="panel">${header(sec, "⚡ Speed Quiz")}
    <p style="text-align:center">10 questions · 20 seconds each<br>Answer fast for more points. Get them right in a row for a 🔥 streak bonus!</p>
    <div class="btnrow"><button class="bigbtn green" id="qs">${U("Start ▶", "เริ่ม")}</button></div></div>`;
  document.getElementById("qs").onclick = start;
}

// =============== 6. CLASS BATTLE (teacher, smart board) ===============
function Battle(sec) {
  const pool = (sec.battle && sec.battle.length ? sec.battle : sec.quiz.map(q => ({ q: q.q, a: q.options[0], fig: q.fig })));
  const DEFAULT = ["Red Team", "Blue Team", "Yellow Team", "Green Team"];
  let n = 2, names = DEFAULT.slice(), scores, qs, i, revealed;

  function setup() {
    view().innerHTML = `<div class="panel team-setup">${header(sec, "🏆 Class Battle")}
      <p>For the smart board. Teams answer, then the teacher clicks the team that got it right.</p>
      <p><b>How many teams?</b></p>
      <div class="cls-row">${[2, 3, 4].map(k => `<button class="clsbtn ${k === n ? "on" : ""}" data-n="${k}">${k}</button>`).join("")}</div>
      <div>${names.slice(0, n).map((nm, k) => `<div><input data-k="${k}" value="${esc(nm)}" maxlength="18"></div>`).join("")}</div>
      <div class="btnrow"><button class="bigbtn green" id="bs">Start battle ▶</button></div></div>`;
    view().querySelectorAll(".clsbtn").forEach(b => b.onclick = () => { n = +b.dataset.n; setup(); });
    view().querySelectorAll("input").forEach(inp => inp.oninput = () => { names[+inp.dataset.k] = inp.value || DEFAULT[+inp.dataset.k]; });
    document.getElementById("bs").onclick = () => {
      scores = new Array(n).fill(0);
      qs = shuffle(pool).slice(0, 10);
      i = 0; revealed = false; draw();
    };
  }
  function board(clickable) {
    return `<div class="scoreboard">${scores.map((s, k) => `
      <div class="team t${k}"><div>${esc(names[k])}</div><div class="pts">${s}</div>
      ${clickable ? `<button data-k="${k}">+1 point</button>` : ""}</div>`).join("")}</div>`;
  }
  function draw() {
    const q = qs[i];
    view().innerHTML = `<div class="panel">
      <div class="quiz-top"><span>🏆 Question ${i + 1} / ${qs.length}</span></div>
      <div class="battle-q">${q.q}${fig(q.fig)}</div>
      ${revealed ? `<div class="battle-a">✅ ${q.a}</div>` : ""}
      ${board(true)}
      <div class="btnrow">
        ${revealed ? `<button class="bigbtn grey" id="bnone">Nobody got it ➡</button>` : `<button class="bigbtn orange" id="brev">Show answer 👀</button>`}
        <button class="bigbtn dark" id="bend">End battle 🏁</button>
      </div></div>`;
    const next = () => { i++; revealed = false; i < qs.length ? draw() : end(); };
    const on = (id, f) => { const el = document.getElementById(id); if (el) el.onclick = f; };
    on("brev", () => { revealed = true; draw(); });
    on("bnone", next);
    on("bend", end);
    view().querySelectorAll(".team").forEach((t, k) => t.onclick = () => { scores[k]++; next(); });   // tap anywhere on a team panel = +1 point
  }
  function end() {
    const top = Math.max(...scores);
    const winners = names.slice(0, n).filter((_, k) => scores[k] === top);
    view().innerHTML = `<div class="panel">
      <div class="winner">🎉🏆🎉<br>${winners.length > 1 ? "It's a tie!<br>" + winners.map(esc).join(" & ") : esc(winners[0]) + " wins!"}</div>
      ${board(false)}
      <div class="btnrow"><button class="bigbtn green" id="bagain">New battle</button></div></div>`;
    document.getElementById("bagain").onclick = setup;
  }
  setup();
}
