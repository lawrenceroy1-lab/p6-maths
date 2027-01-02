// Unit page: loads content/unitXX.json and runs the 6 activities for each section.

const params = new URLSearchParams(location.search);
const UNIT_ID = (u => /^\d$/.test(u) ? "0" + u : u)(params.get("u") || "07");   // "?u=7" works like "?u=07"
let DATA = null, RAW = null, EXTRA = {};   // EXTRA = content/extraXX.json (explorers, key facts, mistakes, words)     // RAW = the English data; DATA = with Thai lines added
let secIdx = 0;
let act = "learn";
let cardIdx = 0;              // zero-based internally; public #c is one-based
let viewEpoch = 0;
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

const fig = (spec, cls) => spec ? UnitPictures.markup(Diagram.render(spec).replace('class="diagram"', `class="diagram ${cls || ""}"`)) : "";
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
    window.addEventListener("hashchange", () => {
      if (window.TEST_RUNNING && !confirm("Leave the Unit Test? Your answers will be lost.")) { writeHash(); return; }
      readHash(); renderTabs(); go();
    });
  })
  .catch(() => {
    document.getElementById("unitTitle").textContent = "Could not load this unit. Please check your internet and refresh the page 🙂";
  });
askName(false);

let mode = "";               // "" = a section, "practice" or "test" = whole-unit modes
const manuallyOpenTopics = new Set(), manuallyOpenGroups = new Set();

// Simple, monochrome line icons used only in the unit's contents menu.
function menuIcon(name) {
  const shapes = {
    module: '<path d="M4 5h6l2 2h8v12H4z"/>',
    learn: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v13"/>',
    ex: '<path d="M4 20l4-1 12-12-3-3L5 16l-1 4Zm11-14 3 3"/>',
    play: '<path d="M7 8h10c2 0 3 1 3 3l1 5c0 2-2 3-3 2l-3-3H9l-3 3c-1 1-3 0-3-2l1-5c0-2 1-3 3-3Zm1 2v5m-2.5-2.5h5m5.5-1.5h.01m2 3h.01"/>',
    explore: '<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5"/>',
    flash: '<rect x="6" y="5" width="14" height="12" rx="2"/><path d="M4 9v9a2 2 0 0 0 2 2h10"/>',
    match: '<rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><rect x="3" y="15" width="7" height="5" rx="1"/><rect x="14" y="15" width="7" height="5" rx="1"/>',
    quiz: '<path d="m12 2-7 12h7l-1 8 8-12h-7l1-8Z"/>',
    battle: '<path d="M7 4h10v5c0 4-2 6-5 6s-5-2-5-6V4Zm0 1H4v3c0 2 1 4 3 4m10-7h3v3c0 2-1 4-3 4m-5 3v4m-4 0h8"/>',
    practice: '<path d="M4 20l4-1 12-12-3-3L5 16l-1 4Zm11-14 3 3"/>',
    test: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    board: '<rect x="3" y="12" width="5" height="8" rx="1"/><rect x="9.5" y="5" width="5" height="15" rx="1"/><rect x="16" y="9" width="5" height="11" rx="1"/>',
    draw: '<path d="M4 20l4-1 12-12-3-3L5 16l-1 4Zm11-14 3 3M3 21h18"/>',
    contents: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'
  };
  return `<svg class="menu-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${shapes[name] || shapes.module}</svg>`;
}
const menuName = s => String(s.short || s.title).replace(/^⭐\s*/, "");
function firstBookCard(sec) { return bookSteps(sec)[0] || { a: "learn", i: 0 }; }
function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  const s = parseInt(h.get("s"), 10);
  const c = h.get("c");
  cardIdx = c && /^[1-9]\d*$/.test(c) ? Number(c) - 1 : 0;
  secIdx = !isNaN(s) && DATA.sections[s] ? s : 0;
  const explicit = ACTS.some(a => a.id === h.get("a"));
  const first = firstBookCard(DATA.sections[secIdx]);
  act = explicit ? h.get("a") : first.a;
  if (!explicit) cardIdx = first.i;
  mode = ["practice", "test", "lesson"].includes(h.get("m")) ? h.get("m") : "";
}
function writeHash() {
  const item = !mode && ["learn", "guided", "flash"].includes(act) && cardIdx > 0 ? `&c=${cardIdx + 1}` : "";
  const target = mode ? `#m=${mode}` : `#s=${secIdx}&a=${act}${item}`;
  if (location.hash !== target) history.replaceState(null, "", target);
}
function initialCard(count) { return Number.isSafeInteger(cardIdx) && cardIdx >= 0 && cardIdx < count ? cardIdx : 0; }
function rememberCard(i) { cardIdx = i; writeHash(); markBook(); }

function renderTabs() {
  document.getElementById("unitBar").innerHTML = thaiSwitch();
  document.getElementById("thSw").setAttribute("aria-pressed", String(thaiOn()));
  document.getElementById("thSw").onclick = () => {
    if (window.TEST_RUNNING) return alert("Please finish the Unit Test first.");
    store.set("thai", !thaiOn()); DATA = thaiUnit(RAW);
    if (typeof BANK !== "undefined") BANK = null;
    if (typeof FORMB !== "undefined") FORMB = null;
    if (typeof BOOK !== "undefined") BOOK = null;
    renderTabs(); go();
  };
  const leaveOk = () => !window.TEST_RUNNING || confirm("Your Unit Test is still open. Your answers are kept, but the clock keeps running. Go anyway?");
  // Each topic is an independent disclosure. A click expands it; only a book page changes the lesson.
  const tabs = document.getElementById("tabs"), acts = document.getElementById("acts");
  const openTopics = new Set(manuallyOpenTopics);
  const openGroups = new Set(manuallyOpenGroups);
  const playOpen = !!acts.querySelector('[data-g="play"][open]');
  openTopics.add(secIdx);
  if (act === "battle" && !isTeacher()) act = "learn";       // Class Battle is for the teacher's smart board
  const secId = DATA.sections[secIdx].id, hasEx = !!EXTRA[secId];
  if (act === "explore" && !hasEx) act = "learn";
  const seen = new Set(store.get(`seen_${UNIT_ID}`, []));
  tabs.innerHTML = DATA.sections.map((topic, i) => {
    const current = !mode && i === secIdx;
    return `<details class="topic-group" data-s="${i}"${openTopics.has(i) ? " open" : ""}>
      <summary class="tab topic-heading ${current ? "on" : ""}"${current ? ' aria-current="true"' : ""}>${menuIcon("module")}<span class="menu-label">${esc(menuName(topic))}${topic.thTitle ? `<span class="th" lang="th">${topic.thTitle}</span>` : ""}</span><span class="menu-chevron" aria-hidden="true"></span></summary>
      <div class="topic-body">${topicPath(topic, i, openGroups)}</div>
    </details>`;
  }).join("");
  tabs.onclick = ev => {
    const heading = ev.target.closest && ev.target.closest("summary");
    if (!heading || !tabs.contains(heading)) return;
    const folder = heading.parentElement;
    if (folder.classList.contains("topic-group")) {
      const key = +folder.dataset.s;
      if (folder.open) manuallyOpenTopics.delete(key); else manuallyOpenTopics.add(key);
    } else if (folder.classList.contains("bp-group")) {
      const key = folder.dataset.s + ":" + folder.dataset.g;
      if (folder.open) manuallyOpenGroups.delete(key); else manuallyOpenGroups.add(key);
    }
  };
  acts.style.display = "";
  acts.innerHTML = playPath(secId, seen, playOpen);
  const contentsToggle = document.getElementById("contentsToggle");
  contentsToggle.innerHTML = `${menuIcon("contents")}<span class="menu-label">${U("Contents", "สารบัญ")}</span><span class="contents-current">${esc(menuName(DATA.sections[secIdx]))}</span><span class="menu-chevron" aria-hidden="true"></span>`;
  contentsToggle.onclick = () => setContentsOpen(contentsToggle.getAttribute("aria-expanded") !== "true", true);
  document.getElementById("closeContents").onclick = () => setContentsOpen(false, true);
  document.getElementById("contentsScrim").onclick = () => setContentsOpen(false, true);
  acts.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { if (!leaveOk()) return; mode = b.dataset.m; cardIdx = 0; setContentsOpen(false); renderTabs(); go(); });
  const annotation = document.getElementById("openAnnotation");
  if (annotation) annotation.onclick = () => { setContentsOpen(false); if (window.DrawPad && DrawPad.open) DrawPad.open(); };
  tabs.querySelectorAll("[data-bp]").forEach(b => b.onclick = () => { if (!leaveOk()) return; mode = ""; secIdx = +b.dataset.s; act = b.dataset.bp; cardIdx = +b.dataset.c; setContentsOpen(false); renderTabs(); go(); });
  acts.querySelectorAll(".act[data-a]").forEach(b => b.onclick = () => { if (!leaveOk()) return; mode = ""; act = b.dataset.a; cardIdx = 0; setContentsOpen(false); renderTabs(); go(); });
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
  document.querySelectorAll("[data-try]").forEach(b => b.onclick = () => { cardIdx = 0; go(); });   // starts this activity again from the beginning
  document.querySelectorAll("[data-unit]").forEach(b => b.onclick = () => { if (window.TEST_RUNNING && !confirm("Leave the Unit Test? Your answers will be lost.")) return; mode = ""; act = "learn"; cardIdx = 0; renderTabs(); go(); });
}

let quickOpenedContents = false;
function setContentsOpen(open, focus = false, fromQuick = false) {
  const t = document.getElementById("contentsToggle");
  const q = document.getElementById("learnQuickContents");
  if (open) quickOpenedContents = fromQuick;
  t.setAttribute("aria-expanded", String(open));
  if (q) q.setAttribute("aria-expanded", String(open));
  t.closest(".unit-side").classList.toggle("contents-open", open);
  if (window.matchMedia("(max-width: 899px)").matches) {
    if (open && focus) document.getElementById("closeContents").focus();
    else if (!open && (focus || quickOpenedContents)) {
      const trigger = quickOpenedContents && q && !q.closest("[hidden]") ? q : t;
      trigger.focus({ preventScroll: true });
    }
  }
  if (!open) quickOpenedContents = false;
}
document.addEventListener("keydown", e => {
  const t = document.getElementById("contentsToggle");
  if (e.key === "Escape" && t && t.getAttribute("aria-expanded") === "true" && window.matchMedia("(max-width: 899px)").matches) setContentsOpen(false, true);
});
const syncTopHeight = () => {
  const top = document.querySelector(".topbar");
  if (top) document.documentElement.style.setProperty("--unit-top-height", top.offsetHeight + "px");
};
syncTopHeight();
if (typeof ResizeObserver !== "undefined") {
  const top = document.querySelector(".topbar");
  if (top) new ResizeObserver(syncTopHeight).observe(top);
}

function go(keepMenu = false) {
  viewEpoch++;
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
  if (go.done && !(keepMenu && window.matchMedia("(max-width: 899px)").matches)) { const v = document.getElementById("bookBar") || view(); window.scrollTo({ top: Math.max(0, v.getBoundingClientRect().top + window.scrollY - (document.querySelector(".topbar")?.offsetHeight || 58) - 10), behavior: "auto" }); }
  go.done = true;
  renderBookBar();
  if (!mode && (act === "learn" || act === "guided")) UnitPictures.queueReveal();
}

// ---------- Book path (25 Dec 2026, Lawrence: "go one by one, the way the book goes") ----------
// The left menu groups Learn and Exercises, each in printed page order, then practise and play.
// Back and Next follow the merged printed page order; original array indices keep old deep links intact.
const bpEn = h => plain(String(h || "").split('<span class="th"')[0]);   // the English part (Thai lines are added in a span)
const qChip = (l, k) => { const m = bpEn(l).match(/\(([^)]+)\)\s*$/); return m ? m[1] : String(k + 1); };
const qBase = l => bpEn(l).replace(/\s*\([^)]*\)\s*$/, "");
function bookSteps(sec) {
  const page = x => Number.isFinite(Number(x.p)) && Number(x.p) > 0 ? Number(x.p) : Infinity;
  return [...(sec.learn || []).map((c, i) => ({ a: "learn", i, p: c.page })), ...(sec.questions || []).map((q, i) => ({ a: "guided", i, p: q.page }))]
    .sort((a, b) => page(a) === page(b) ? (a.a === b.a ? a.i - b.i : a.a === "learn" ? -1 : 1) : page(a) - page(b));
}
function bookNeighbor(offset) {
  let s = secIdx;
  const steps = bookSteps(DATA.sections[s]);
  const k = steps.findIndex(x => x.a === act && x.i === cardIdx);
  if (k < 0) return null;
  if (steps[k + offset]) return { ...steps[k + offset], s };
  while (DATA.sections[s += offset]) {
    const adjacent = bookSteps(DATA.sections[s]);
    if (adjacent.length) return { ...(offset > 0 ? adjacent[0] : adjacent[adjacent.length - 1]), s };
  }
  return null;
}
function jumpBook(offset) {
  const step = bookNeighbor(offset);
  if (!step) return;
  secIdx = step.s; act = step.a; cardIdx = step.i; mode = ""; renderTabs(); go();
}
function bookGroup(key, title, sub, body, open, sIndex = "") {
  return `<details class="bp-group" data-g="${key}" data-s="${sIndex}"${open ? " open" : ""}><summary class="bp-h">${menuIcon(key)}<span class="menu-label">${title}${sub ? `<small>${sub}</small>` : ""}</span></summary><div class="bp-body">${body}</div></details>`;
}
// Restore prominent 3D tools to the actual learning topics, rather than burying them among games.
function conceptExplorer(sec) {
  if (!EXTRA[sec.id]) return null;
  if (sec.id === "8-1") return { title: "Rotate 3D solids", th: "หมุนรูปทรงสามมิติ", kind: "solid" };
  if (sec.id === "8-2") return { title: "Fold and spin nets", th: "พับและหมุนรูปคลี่", kind: "net" };
  if (/^12-/.test(sec.id)) return EXTRA[sec.id].explore === "volume"
    ? {title:"3D volume model",th:"แบบจำลองปริมาตรสามมิติ",kind:"volume"}
    : {title:"Interactive water tank",th:"ถังน้ำแบบโต้ตอบ",kind:"tank"};
  return null;
}
// 3D shapes page (solids.html): the book's own solids to turn and fill with cubes. A card or question about one of them opens that solid.
const SOLID_PAGE = { "Let's Recall 1 (a)":"r1a", "Let's Recall 1 (b)":"r1b", "Let's Recall 1 (c)":"r1c", "Let's Recall 2":"r2", "Let's Recall 3":"r3", "Exercise 4 (a)":"e4a", "Exercise 4 (b)":"e4b", "Exercise 4 (c)":"e4c",
  "Volume":"r1a", "Volume of a cube and a cuboid":"r2", "Build the same volume":"b24", "Cube edges and volumes":"r2", "Staircase volume":"stair", "Pair and share: C-shaped solid":"cshape", "Pair and share: T-shaped solid":"tshape" };
function solidsHref(sec) {
  const c = act === "learn" ? (sec.learn || [])[cardIdx] : act === "guided" ? (sec.questions || [])[cardIdx] : null;
  const id = c && (SOLID_PAGE[c.label] || SOLID_PAGE[c.title] || SOLID_PAGE[plain(bpEn(c.label || c.title))]);
  return `solids.html?s=${id || "c432"}${c ? `&b=${act}.${cardIdx + 1}` : ""}`;
}
function explorerLink(sec) {
  const v=conceptExplorer(sec); if (!v || mode) return "";
  const cubes = sec.id === "12-1" ? `<a class="bigbtn green" href="${solidsHref(sec)}">🧊 ${U("Fill the shape with cubes","เติมรูปทรงด้วยลูกบาศก์")}</a>` : "";
  if (act === "explore") return cubes ? `<div class="btnrow no-print">${cubes}</div>` : "";
  return `<div class="btnrow no-print">${cubes}<a class="bigbtn ${cubes ? "grey" : "green"}" href="#s=${secIdx}&a=explore" data-concept-explorer>${U(v.title,v.th)}</a></div>`;
}
function topicPath(sec, sIndex, openGroups) {
  const L = sec.learn || [], Q = sec.questions || [];
  const range = arr => { const ps = arr.map(x => x.page).filter(Boolean); if (!ps.length) return ""; const a = Math.min(...ps), b = Math.max(...ps); return a === b ? `p.${a}` : `p.${a} to ${b}`; };
  const on = (a, i) => !mode && secIdx === sIndex && act === a && cardIdx === i ? " on" : "";
  const learn = bookSteps(sec).filter(x => x.a === "learn").map(({ i }) => {
    const c = L[i];
    return `<button class="bp-item${on("learn", i)}" data-s="${sIndex}" data-bp="learn" data-c="${i}"${on("learn", i) ? ' aria-current="page"' : ""}><span class="bp-n">${i + 1}</span><span class="bp-t">${esc(bpEn(c.title))}</span><span class="bp-p">${c.page ? "p." + c.page : U("Extra", "เพิ่มเติม")}</span></button>`;
  }).join("");
  const rows = [];
  bookSteps(sec).filter(x => x.a === "guided").forEach(({ i }) => { const q = Q[i]; const key = (q.page || "") + "|" + qBase(q.label); let r = rows.find(x => x.key === key); if (!r) { r = { key, page: q.page, name: qBase(q.label) || "Exercise", items: [] }; rows.push(r); } r.items.push(i); });
  const ex = rows.map(r => `<div class="bp-ex${r.items.some(i => on("guided", i)) ? " on" : ""}"><button class="bp-item" data-s="${sIndex}" data-bp="guided" data-c="${r.items[0]}"><span class="bp-t">${esc(r.name)}</span>${r.page ? `<span class="bp-p">p.${r.page}</span>` : ""}</button>${r.items.length > 1 ? `<div class="bp-chips">${r.items.map((i, k) => `<button class="bp-chip${on("guided", i)}" data-s="${sIndex}" data-bp="guided" data-c="${i}" aria-label="${esc(bpEn(Q[i].label))}">${esc(qChip(Q[i].label, k))}</button>`).join("")}</div>` : ""}</div>`).join("");
  const groupIsOpen = (key, a) => openGroups.has(sIndex + ":" + key) || (!mode && secIdx === sIndex && act === a);
  return `<div class="bpath topic-path">
    ${L.length ? bookGroup("learn", U("Learn", "เรียนรู้"), range(L), learn, groupIsOpen("learn", "learn"), sIndex) : ""}
    ${conceptExplorer(sec) ? `<button class="bp-item${on("explore",0)}" data-s="${sIndex}" data-bp="explore" data-c="0"><span class="bp-n">3D</span><span class="bp-t">${U(conceptExplorer(sec).title,conceptExplorer(sec).th)}</span><span class="bp-p">${U("Explore","สำรวจ")}</span></button>` : ""}
    ${sec.id === "12-1" ? `<a class="bp-item" style="text-decoration:none" href="solids.html"><span class="bp-n">🧊</span><span class="bp-t">${U("Fill the shape with cubes","เติมรูปทรงด้วยลูกบาศก์")}</span><span class="bp-p">p.182 to 194</span></a>` : ""}
    ${Q.length ? bookGroup("ex", U("Exercises / Guided answers", "แบบฝึกหัดทีละขั้น"), range(Q), ex, groupIsOpen("ex", "guided"), sIndex) : ""}
  </div>`;
}
function playPath(secId, seen, opened) {
  const games = ACTS.filter(a => !["learn", "guided"].includes(a.id) && (a.id !== "battle" || isTeacher()) && (a.id !== "explore" || (!!EXTRA[secId] && !conceptExplorer(DATA.sections[secIdx])))).map(a =>
    `<button class="act ${!mode && a.id === act ? "on" : ""} ${seen.has(secId + ":" + a.id) ? "seen" : ""}" data-a="${a.id}">${menuIcon(a.id)}<span class="menu-label">${U(a.name, a.th)}</span></button>`).join("");
  const tool = (id, label, th, href = "") => href
    ? `<a class="act menu-tool ${""}" href="${href}">${menuIcon(id)}<span class="menu-label">${U(label, th)}</span></a>`
    : `<button class="act menu-tool ${mode === id ? "on" : ""}" data-m="${id}"${mode === id ? ' aria-current="page"' : ""}>${menuIcon(id)}<span class="menu-label">${U(label, th)}</span></button>`;
  const tools = tool("practice", "Practice", "ฝึกทำ") + tool("test", "Unit Test", "ทดสอบท้ายบท")
    + tool("board", "Leaderboard", "อันดับคะแนน", `leaderboard.html?u=${UNIT_ID}`)
    + tool("play", "Game Arcade", "เกม", `arcade.html?u=${UNIT_ID}`)
    + (window.drawitLink && drawitLink(UNIT_ID) ? tool("draw", "Draw it", "วาดภาพ", `drawit.html?u=${UNIT_ID}`) : "")
    + `<button class="act menu-tool" id="openAnnotation">${menuIcon("draw")}<span class="menu-label">${U("Draw on this page", "วาดบนหน้า")}</span></button>`;
  const playOpen = opened || !!mode || (!["learn", "guided"].includes(act) && !(act === "explore" && conceptExplorer(DATA.sections[secIdx])));
  return `<div class="bpath">${bookGroup("play", U("Practise and play", "ฝึกและเล่น"), "", `<div class="bp-games">${tools}<div class="menu-divider" aria-hidden="true"></div>${games}</div>`, playOpen)}</div>`;
}
function markBook() {
  document.querySelectorAll("#tabs [data-bp]").forEach(b => {
    const selected = !mode && +b.dataset.s === secIdx && b.dataset.bp === act && +b.dataset.c === cardIdx;
    b.classList.toggle("on", selected);
    // The first part has both an exercise heading and a chip. Mark only the chip as the current page.
    if (selected && !b.parentElement.querySelector(".bp-chips")) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  document.querySelectorAll("#tabs .bp-ex").forEach(r => r.classList.toggle("on", !!r.querySelector(".bp-chip.on, .bp-item.on")));
  renderBookBar();
}
// Learn cards can automatically scroll to make a large teaching picture visible.
// Keep the same book navigation available in the existing header, only in Learn.
function renderLearnQuickNav() {
  const top = document.querySelector(".topbar");
  if (!top) return;
  let nav = document.getElementById("learnQuickNav");
  if (!nav) {
    nav = document.createElement("nav");
    nav.id = "learnQuickNav"; nav.className = "learn-quick-nav no-print";
    nav.setAttribute("aria-label", "Book navigation / หน้าบทเรียน");
    nav.innerHTML = '<button type="button" id="learnQuickBack"><span aria-hidden="true">←</span></button><button type="button" id="learnQuickContents" aria-controls="contentsDrawer" aria-expanded="false"><span aria-hidden="true">☰</span></button><button type="button" id="learnQuickNext"><span aria-hidden="true">→</span></button>';
    top.insertBefore(nav, document.getElementById("studentBar"));
    nav.querySelector("#learnQuickBack").onclick = () => jumpBook(-1);
    nav.querySelector("#learnQuickNext").onclick = () => jumpBook(1);
    nav.querySelector("#learnQuickContents").onclick = () => {
      const open = document.getElementById("contentsToggle").getAttribute("aria-expanded") === "true";
      setContentsOpen(!open, true, true);
    };
  }
  nav.hidden = !!mode || act !== "learn";
  // On Learn only. Preserve original book order, disabled boundaries and existing scores.
  if (nav.hidden) return;
  const labels = [
    ["learnQuickBack", "Previous in book / หน้าก่อน", !bookNeighbor(-1)],
    ["learnQuickContents", "Contents / สารบัญ", false],
    ["learnQuickNext", "Next in book / หน้าถัดไป", !bookNeighbor(1)]
  ];
  for (const [id, label, disabled] of labels) {
    const b = document.getElementById(id); b.setAttribute("aria-label", label); b.title = label; b.disabled = disabled;
  }
  document.getElementById("learnQuickContents").setAttribute("aria-expanded", document.getElementById("contentsToggle").getAttribute("aria-expanded") || "false");
}
function renderBookBar() {
  renderLearnQuickNav();
  let bar = document.getElementById("bookBar");
  if (!bar) { bar = document.createElement("div"); bar.id = "bookBar"; bar.className = "no-print"; view().parentNode.insertBefore(bar, view()); }
  const sec = DATA && DATA.sections[secIdx];
  const steps = sec ? bookSteps(sec) : [];
  const k = steps.findIndex(x => x.a === act && x.i === cardIdx);
  if (mode || k < 0) { bar.innerHTML = ""; return; }
  const st = steps[k], next = bookNeighbor(1), prev = bookNeighbor(-1);
  const nextLbl = next ? U(next.s === secIdx ? "Next" : "Next lesson", next.s === secIdx ? "ถัดไป" : "บทถัดไป") + " ➡" : "";
  const backLbl = prev ? "⬅ " + U(prev.s === secIdx ? "Back" : "Last lesson", prev.s === secIdx ? "ย้อนกลับ" : "บทก่อน") : "";
  bar.innerHTML = `<div class="bookbar"><button class="bb-btn" id="bbBack" ${backLbl ? "" : "disabled"}>${backLbl || "⬅"}</button>
    <div class="bb-mid"><b>📖 ${st.p ? "p." + st.p : U("Extra", "เพิ่มเติม")}</b> · ${U(`Step ${k + 1} of ${steps.length}`, `ขั้นที่ ${k + 1} จาก ${steps.length}`)}<span class="bb-track"><i style="width:${Math.round((k + 1) / steps.length * 100)}%"></i></span></div>
    <button class="bb-btn next" id="bbNext" ${nextLbl ? "" : "disabled"}>${nextLbl || "➡"}</button></div>`;
  document.getElementById("bbNext").onclick = () => jumpBook(1);
  document.getElementById("bbBack").onclick = () => jumpBook(-1);
}

function header(sec, title, extra) {
  return `<div class="panel-title"><h2>${title}</h2>${extra || ""}</div>
          <p class="small" style="margin-top:-6px">${esc(sec.title)}${sec.thTitle ? " · " + sec.thTitle : ""} · 📖 ${esc(sec.pages)}</p>${explorerLink(sec)}`;
}

// A numbered list of every card / question, on the right (below on phones). Tap one to jump to it.
const plain = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const short = (h, n = 46) => { const t = plain(h); return t.length > n ? t.slice(0, n - 1) + "…" : t; };
function sideList(title, names, cur, marks) {
  return `<details class="sidelist no-print book-index" aria-label="${esc(title)}"${window.matchMedia("(min-width: 1024px)").matches ? " open" : ""}><summary>${title}</summary><div class="book-index-items">${names.map((nm, k) =>
    `<button class="${k === cur ? "on" : ""}" data-j="${k}"><span class="n">${k + 1}</span><span>${esc(nm)}${marks && marks[k] ? " " + marks[k] : ""}</span></button>`).join("")}</div></details>`;
}
// Two versions of one picture (the original and ChatGPT's): one big hero + a tile to swap.
// heroPick "art" puts ChatGPT's picture first; otherwise the original is the hero.
function picks(orig, art, heroPick) {
  const list = [fig(orig), fig(art)];
  return typeof Gallery === "undefined" ? list.join("") : Gallery.html(heroPick === "art" ? list.reverse() : list, UnitPictures);
}
// The unit's real photo joins the first card's gallery as the big picture; the card's own pictures become tiles.
function cardGallery(c, photo) {
  const own = c.origFig && c.fig ? [fig(c.origFig), fig(c.fig)] : c.lessonArt && c.fig ? [fig(c.fig), fig(c.lessonArt)] : [fig(c.lessonArt || c.fig)];
  if (c.heroPick === "art") own.reverse();
  const list = [photo, ...own].filter(Boolean);
  return typeof Gallery === "undefined" ? list.join("") : Gallery.html(list, UnitPictures);
}
function withSide(main, side) { return `<div class="with-side"><div class="side-main">${main}</div>${side}</div>`; }
function onJump(f) {
  view().querySelectorAll(".sidelist button").forEach(b => b.onclick = () => { f(+b.dataset.j); window.scrollTo({ top: 0, behavior: "auto" }); if (!mode && (act === "learn" || act === "guided")) UnitPictures.queueReveal(); });
  const on = view().querySelector(".sidelist button.on");
  const box = on && on.closest(".sidelist");      // keep the list's title and the current item in view (offsetTop is measured from the page, not the list)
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
  let i = initialCard(sec.learn.length), ls = 0;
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
    rememberCard(i);
    const c = cards[i], example = !c.steps && typeof Worked !== "undefined" && Worked.entry(sec.id, plain(RAW.sections[secIdx].learn[i].title));
    // a worked example: its own picture for each step (stepFigs), or the card's picture with the step's numbers lit up (slideFigs + auto focus)
    const overviewFig = c.fig || c.lessonArt || c.origFig || null;
    const stepPics = c.steps ? (c.stepFigs || (c.fig ? autoStepFigs(c) : [])) : null;
    const lsFigs = stepPics ? c.steps.map((_, k) => stepPics[k] || overviewFig) : null;
    view().innerHTML = `<div class="panel">${header(sec, U("📘 Learn", "เรียนรู้"))}${withSide(`
      <div class="learn-card">
        <span class="tag ${c.tag === "Example" ? "ex" : ""}">${c.tag === "Example" ? "✏️ Example" : "💡 " + esc(c.tag || "Idea")}</span>
        ${c.page ? `<span class="badge" style="float:right;color:var(--teach)">📖 p.${c.page}</span>` : ""}
        <h3>${sticker(c, i)}${c.title}</h3>
        ${!ls ? (c.stepFigureInPlace ? fig(overviewFig) : unitPhoto && i === 0 ? cardGallery(c, fig(unitPhoto)) : c.origFig && c.fig ? picks(c.origFig, c.fig, c.heroPick) : c.lessonArt && c.fig ? picks(c.fig, c.lessonArt, c.heroPick) : c.lessonArt ? `<div class="geometry-lesson-art">${fig(c.lessonArt)}${/^img\/unit(?:10|11|12)\/[a-z0-9/_-]+\.svg$/i.test(c.lessonArt.img || "") ? `<a class="geometry-full no-print" href="${esc(c.lessonArt.img)}" target="_blank" rel="noopener">${U("Open full-size diagram (new tab)", "เปิดภาพขนาดเต็ม (แท็บใหม่)")}</a>` : ""}</div>` : fig(c.fig)) : ""}
        ${!lsFigs || !ls ? `<div>${c.html}</div>` : ""}
        ${example ? '<div data-worked></div>' : ""}
        ${lsFigs ? `${stepView(c.steps, lsFigs, ls)}${ls ? `<details class="picture-context" open><summary>${U("Lesson context", "เนื้อหาบทเรียน")}</summary><div>${c.html}</div></details>` : ""}<div class="btnrow">${ls > 0 ? `<button class="bigbtn grey" id="lsb">${U("⬅ Step back", "ย้อนขั้น")}</button>` : ""}${ls < c.steps.length ? `<button class="bigbtn" id="lsn">${ls === 0 ? U("Show Step 1", "ดูขั้นที่ 1") : U("Next step ➡", "ขั้นต่อไป")}</button>` : ""}</div>` : ""}
      </div>
      ${i === cards.length - 1 ? `<div data-learn-tip>${funBox(sec)}</div>` : ""}
      <div class="btnrow">
        <button class="bigbtn grey" id="lp" ${bookNeighbor(-1) ? "" : "disabled"}>${U("⬅ Back", "ย้อนกลับ")}</button>
        <button class="bigbtn" id="ln" ${bookNeighbor(1) ? "" : "disabled"}>${U("Next in book ➡", "หน้าถัดไปในหนังสือ")}</button>
      </div>
      <div class="dots">${U(`Card ${i + 1} of ${cards.length}`, `บัตรที่ ${i + 1} จาก ${cards.length}`)}</div>`, sideList(thaiOn() ? "📘 All cards · ทุกบัตร" : "📘 All cards", cards.map(c => plain(c.title)), i))}</div>`;
    if (example) Worked.mount(view().querySelector("[data-worked]"), example);
    onJump(k => { i = k; ls = 0; draw(); });
    const b1 = document.getElementById("lsn"), b2 = document.getElementById("lsb");
    if (b1) b1.onclick = () => { ls++; draw(); keepStepPictureVisible(); };
    if (b2) b2.onclick = () => { ls--; draw(); keepStepPictureVisible(); };
    wireStepIndex(k => { ls = k; draw(); });
    document.getElementById("lp").onclick = () => jumpBook(-1);
    document.getElementById("ln").onclick = () => jumpBook(1);
  }
  draw();
}

// =============== EXPLORE: interactive picture + key facts + common mistakes + word bank ===============
// Rapid step navigation can ask for the same optional net explorer before it loads.
const pendingScripts = new Map();
function loadScript(src) {
  if (pendingScripts.has(src)) return pendingScripts.get(src);
  const task = new Promise((ok, no) => {
    const s = document.createElement("script"); s.src = src; s.onload = ok;
    s.onerror = () => { pendingScripts.delete(src); s.remove(); no(new Error("Could not load " + src)); };
    document.head.appendChild(s);
  });
  pendingScripts.set(src, task); return task;
}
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
  const box = document.getElementById("exBox");
  try {
    if (typeof Explore === "undefined") await loadScript("js/explore.js?v=20261227models1");
    if (!box || !box.isConnected) return;
    ({ triangle: () => Explore.triangle(box), sum: () => Explore.triangle(box, "sum"), circle: () => Explore.circle(box), compass: () => Explore.compass(box), solid: () => Explore.solid(box), net: () => Explore.net(box, x.nets), perim: () => Explore.triangle(box, "perim"), tarea: () => Explore.tarea(box), angles: () => Explore.polygon(box), pperim: () => Explore.polygon(box, "perim"), split: () => Explore.split(box), circum: () => Explore.circum(box), carea: () => Explore.carea(box), volume: () => Explore.volume(box), tank: () => Explore.tank(box), pattern: () => Explore.pattern(box), pie: () => Explore.pie(box), pieparts: () => Explore.pieparts(box) })[x.explore]();
  } catch (e) { if (box && box.isConnected) box.innerHTML = "<p>Could not load the explorer. Please check the internet and reload.</p>"; }
}

// One drawing step at a time: earlier steps stay as short text, the current step shows its picture.
// Used when a question or Learn card has "stepFigs" (one picture per step). The finished picture is never shown here.
const TOOLS = [["ruler", "📏 Ruler", "ไม้บรรทัด"], ["protractor", "📐 Protractor", "ไม้โปรแทรกเตอร์"], ["compass", "🧭 Compass", "วงเวียน"], ["set square", "🔺 Set square", "ไม้ฉาก"]];
function toolOf(s) { const t = TOOLS.find(([w]) => s.toLowerCase().includes(`<b>${w}</b>`)); return t ? `<span class="toolchip">${U(t[1], t[2])}</span>` : ""; }
// Numbered buttons to jump to any step (step 0 = nothing drawn yet).
function stepIndex(n, shown) {
  return `<div class="stepidx no-print"><span>${U("Go to step:", "ไปที่ขั้น:")}</span>${Array.from({ length: n }, (_, j) => `<button class="${j + 1 === shown ? "on" : ""}" data-k="${j + 1}">${j + 1}</button>`).join("")}</div>`;
}
function keepStepPictureVisible(reveal = false) {
  const step = view().querySelector(".step.new.slide"), pictureBox = view().querySelector(".step-fig");
  const picture = pictureBox?.querySelector("svg.diagram, img[data-unit-picture]") || pictureBox;
  if (!step || !picture || !pictureBox.children.length) { UnitPictures.revealOverview(); return; }
  const align = () => {
    if (!picture.isConnected) return;
    const bar = document.querySelector(".topbar"), book = document.querySelector(".bookbar");
    const top = Math.max(bar?.getBoundingClientRect().bottom || 0, book?.getBoundingClientRect().bottom || 0) + 10;
    const bottom = innerHeight - 12, r = picture.getBoundingClientRect(), a = step.getBoundingClientRect();
    const answer = reveal ? view().querySelector(".answer-box") : null;
    const end = answer?.getBoundingClientRect().bottom || r.bottom;
    // Prefer explanation and diagram, then diagram and answer, then complete diagram.
    const start = !reveal && r.bottom - a.top <= bottom - top ? Math.min(a.top,r.top) : r.top;
    const last = reveal && end - start <= bottom - top ? end : r.bottom;
    let shift = last > bottom ? last - bottom : start < top ? start - top : 0;
    if (start - shift < top) shift = start - top;
    if (Math.abs(shift) > 1) window.scrollBy({top:shift,behavior:"auto"});
  };
  align();
  requestAnimationFrame(align);
  // These long bilingual source diagrams can settle after the first alignment
  // on a short laptop. Realign once after layout, only if the reader has not
  // touched or navigated the page. Keep all diagram labels at their normal size.
  const stepNumber = Number(view().querySelector(".stepidx button.on")?.dataset.k);
  const needsLateAlignment = !reveal && act === "guided" && innerHeight <= 820 &&
    ((innerWidth >= 600 && ((UNIT_ID === "13" && secIdx === 1 && cardIdx === 4) ||
      (UNIT_ID === "14" && secIdx === 0 && [0,1,2].includes(cardIdx) && stepNumber >= 1))) ||
     (innerWidth < 600 && UNIT_ID === "review" && ((secIdx === 0 && cardIdx === 16) ||
      (secIdx === 1 && cardIdx === 6)) && stepNumber >= 2));
  if (needsLateAlignment) {
    let readerMoved = false;
    const signal = () => { readerMoved = true; };
    const events = ["wheel", "touchstart", "pointerdown", "keydown"];
    events.forEach(name => window.addEventListener(name, signal, {passive:true, once:true}));
    setTimeout(() => requestAnimationFrame(() => {
      events.forEach(name => window.removeEventListener(name, signal));
      if (!readerMoved && picture.isConnected && view().querySelector(".step-fig") === pictureBox)
        align();
    }), 160);
  }
}
// Once the pupil asks for an answer, bring that existing gated answer into view.
// Preserve the normal step/picture alignment when hiding the answer.
function revealGuidedAnswer() {
  const answer = view().querySelector(".answer-box");
  if (!answer) return;
  const align = () => {
    if (!answer.isConnected) return;
    const header = document.querySelector(".topbar"), book = document.querySelector(".bookbar");
    const top = Math.max(header?.getBoundingClientRect().bottom || 0, book?.getBoundingClientRect().bottom || 0) + 10;
    const r = answer.getBoundingClientRect(), bottom = innerHeight;
    if (r.top >= top && r.bottom <= bottom) return;
    // A long table cannot fit on a phone: start at the answer heading, not its last row.
    const shift = r.top - top;
    if (Math.abs(shift) > 1) window.scrollBy({top:shift,behavior:"auto"});
  };
  requestAnimationFrame(() => requestAnimationFrame(align));
}
function wireStepIndex(go) { document.querySelectorAll(".stepidx button").forEach(b => b.onclick = () => { go(+b.dataset.k); keepStepPictureVisible(); }); }
function stepView(steps, figs, shown, hideFigure = false) {
  if (!shown) return stepIndex(steps.length, 0);
  const k = shown - 1;
  // a slide deck: only the current step shows; the numbered buttons go back to any earlier step
  return `${stepIndex(steps.length, shown)}<div class="step new slide"><b class="n">${U(`Step ${k + 1} of ${steps.length}:`, `ขั้นที่ ${k + 1} จาก ${steps.length}:`)}</b> ${toolOf(steps[k])} ${steps[k]}</div>${hideFigure ? "" : `<div class="step-fig">${fig(figs[k])}</div>`}`;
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
  const en = plain(String(stepHtml).split('<span class="th" lang="th">')[0]
    .replace(/<sup\s*>\s*([23])\s*<\/sup>/gi, (_, n) => n === "2" ? "²" : "³"));
  const panels = new Set(spec.items.filter(it => it.t === "txt" && /^[A-Za-z0-9]$/.test(String(it.s))).map(it => String(it.s)));
  const found = new Set();
  if (panels.size >= 2) {
    const head = en.indexOf(":") > 0 && en.indexOf(":") < 30 ? en.slice(0, en.indexOf(":")) : "";
    (head.match(/[A-Za-z0-9]+/g) || []).forEach(t => { if (panels.has(t)) found.add(t); });
    const nets = en.match(/\b(?:nets?|solids?|options?|places?)\s+([0-9A-Za-z](?![0-9A-Za-z])(?:\s*(?:,|and|or)\s*[0-9A-Za-z](?![0-9A-Za-z]))*)/i);
    if (nets) (nets[1].replace(/\b(?:and|or)\b/g, " ").match(/[0-9A-Za-z]/g) || []).forEach(t => { if (panels.has(t)) found.add(t); });
    for (const m of en.matchAll(/(?:^|[.!?]\s+)([0-9A-Z])\s+is\b/g)) if (panels.has(m[1])) found.add(m[1]);
  }
  // A label must be a complete numeric token (not 60 inside 160, nor 5 cm inside 12.5 cm or 5 cm²).
  const matchesMark = value => {
    const label = String(value).trim().replace(/\s+/g, " ");
    const pattern = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+");
    return new RegExp("(?:^|[^\\p{L}\\p{N}.,/])" + pattern + "(?![\\p{L}\\p{N}²³^]|[.,/]\\d)", "u").test(en);
  };
  const marks = spec.items.filter(it => ["txt", "len", "ang"].includes(it.t) && it.s && String(it.s).length > 1 && /\d/.test(it.s) && matchesMark(it.s)).map(it => String(it.s));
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
  return q.steps.map((st, k) => { const sf = slideOverlay(q.fig, q.slideFigs && q.slideFigs[k]), base = sf || q.fig, fc = (q.stepNoFocus && q.stepNoFocus[k]) || (q.stepSuppressAuto && q.stepSuppressAuto[k]) ? null : stepFocus(st, base); return fc ? Object.assign({}, base, { focus: fc }) : base; });
}

// One new, unscored check after the final Guided Answer. No scoreboard entry.
const GUIDED_CHECKS = {
  "9-1": ["A triangle has sides of 7 cm, 10 cm and 12 cm. What is its perimeter in cm?", "รูปสามเหลี่ยมมีด้านยาว 7, 10 และ 12 ซม. ความยาวรอบรูปเป็นกี่เซนติเมตร", 29, "7 + 10 + 12 = 29 cm"],
  "9-2": ["A triangle has a base of 13 cm and a perpendicular height of 4 cm. Find its area in square centimetres.", "รูปสามเหลี่ยมมีฐาน 13 ซม. และความสูงตั้งฉาก 4 ซม. มีพื้นที่กี่ตารางเซนติเมตร", 26, "13 × 4 = 52; 52 ÷ 2 = 26 cm²"],
  "9-3": ["Lily cuts 3 triangles. Each has a base of 9 cm and a perpendicular height of 4 cm. What is their total area in square centimetres?", "ลิลี่ตัดรูปสามเหลี่ยม 3 รูป แต่ละรูปมีฐาน 9 ซม. และความสูงตั้งฉาก 4 ซม. พื้นที่รวมเป็นกี่ตารางเซนติเมตร", 54, "9 × 4 ÷ 2 = 18 cm²; 3 × 18 = 54 cm²"],
  "9-ch": ["A triangle has area 42 cm² and base 14 cm. What is its perpendicular height in cm?", "รูปสามเหลี่ยมมีพื้นที่ 42 ตร.ซม. และฐาน 14 ซม. ความสูงตั้งฉากเป็นกี่เซนติเมตร", 6, "42 × 2 = 84; 84 ÷ 14 = 6 cm"],
  "10-1": ["A hexagon has five angles of 121°, 110°, 105°, 131° and 128°. Find the sixth angle in degrees.", "รูปหกเหลี่ยมมีมุมห้ามุมขนาด 121°, 110°, 105°, 131° และ 128° มุมที่หกมีขนาดกี่องศา", 125, "(6 − 2) × 180 = 720; 720 − (121 + 110 + 105 + 131 + 128) = 125°"],
  "10-2": ["A pentagon has sides of 3, 4, 6, 6 and 8 cm. What is its perimeter in cm?", "รูปห้าเหลี่ยมมีด้านยาว 3, 4, 6, 6 และ 8 ซม. ความยาวรอบรูปเป็นกี่เซนติเมตร", 27, "3 + 4 + 6 + 6 + 8 = 27 cm"],
  "10-3": ["A trapezoid has parallel sides 7 cm and 14 cm long. Its perpendicular height is 6 cm. What is its area in square centimetres?", "รูปสี่เหลี่ยมคางหมูมีด้านคู่ขนานยาว 7 และ 14 ซม. และความสูงตั้งฉาก 6 ซม. มีพื้นที่กี่ตารางเซนติเมตร", 63, "(7 + 14) × 6 = 126; 126 ÷ 2 = 63 cm²"],
  "10-4": ["A poster is a 12 cm by 9 cm rectangle. Tom cuts a 3 cm by 4 cm rectangle from it. What area remains in square centimetres?", "โปสเตอร์รูปสี่เหลี่ยมผืนผ้าขนาด 12 × 9 ซม. ทอมตัดส่วนขนาด 3 × 4 ซม. ออก เหลือพื้นที่กี่ตารางเซนติเมตร", 96, "12 × 9 = 108; 3 × 4 = 12; 108 − 12 = 96 cm²"],
  "10-ch": ["A regular polygon has an inside angle of 150° at each corner. How many sides does it have?", "รูปหลายเหลี่ยมด้านเท่ามุมเท่ามีมุมภายในมุมละ 150° รูปนี้มีกี่ด้าน", 12, "180 − 150 = 30; 360 ÷ 30 = 12"],
  "11-1": ["A circle has a diameter of 25 cm. Use π = 3.14. Find its circumference in cm.", "วงกลมมีเส้นผ่านศูนย์กลาง 25 ซม. ใช้ π = 3.14 เส้นรอบวงยาวกี่เซนติเมตร", 78.5, "3.14 × 25 = 78.5 cm"],
  "11-2": ["A circle has radius 9 cm. Use π = 3.14. Find its area in square centimetres.", "วงกลมมีรัศมี 9 ซม. ใช้ π = 3.14 มีพื้นที่กี่ตารางเซนติเมตร", 254.34, "9 × 9 = 81; 3.14 × 81 = 254.34 cm²"],
  "11-3": ["A wheel with a diameter of 40 cm turns exactly 5 times without slipping. Use π = 3.14. How far does it roll in cm?", "ล้อมีเส้นผ่านศูนย์กลาง 40 ซม. หมุนครบ 5 รอบโดยไม่ลื่นไถล ใช้ π = 3.14 ล้อเคลื่อนที่กี่เซนติเมตร", 628, "3.14 × 40 = 125.6; 125.6 × 5 = 628 cm"],
  "11-ch": ["A round coaster has a radius of 10 cm. A round hole of radius 4 cm is cut out. Use π = 3.14. How many square centimetres remain?", "แผ่นรองแก้วกลมมีรัศมี 10 ซม. เจาะรูวงกลมรัศมี 4 ซม. ออก ใช้ π = 3.14 เหลือพื้นที่กี่ตารางเซนติเมตร", 263.76, "(10 × 10) − (4 × 4) = 84; 3.14 × 84 = 263.76 cm²"],
  "12-1": ["A cuboid is 11 cm long, 4 cm wide and 3 cm high. Find its volume in cubic centimetres.", "ทรงสี่เหลี่ยมมุมฉากยาว 11 ซม. กว้าง 4 ซม. และสูง 3 ซม. มีปริมาตรกี่ลูกบาศก์เซนติเมตร", 132, "11 × 4 = 44; 44 × 3 = 132 cm³"],
  "12-2": ["A tank has a rectangular base 25 cm by 16 cm. Its water is 6 cm deep. How much water is in it in millilitres?", "ถังมีฐานสี่เหลี่ยมผืนผ้า 25 × 16 ซม. น้ำลึก 6 ซม. มีน้ำกี่มิลลิลิตร", 2400, "25 × 16 × 6 = 2,400 cm³ = 2,400 mL"],
  "12-ch": ["Two full cuboids are joined without overlapping. One is 6 cm by 3 cm by 2 cm; the other is 4 cm by 3 cm by 2 cm. Find the combined volume in cubic centimetres.", "นำทรงสี่เหลี่ยมมุมฉากตันสองชิ้นมาต่อกันโดยไม่ซ้อนทับ ขนาด 6 × 3 × 2 ซม. และ 4 × 3 × 2 ซม. ปริมาตรรวมกี่ลูกบาศก์เซนติเมตร", 60, "6 × 3 × 2 = 36; 4 × 3 × 2 = 24; 36 + 24 = 60 cm³"],
  "13-1": ["Figure 1 uses 3 tiles, Figure 2 uses 6, and Figure 3 uses 9. The pattern adds 3 tiles each time. How many tiles does Figure 17 use?", "รูปที่ 1 ใช้กระเบื้อง 3 ชิ้น รูปที่ 2 ใช้ 6 ชิ้น รูปที่ 3 ใช้ 9 ชิ้น เพิ่มครั้งละ 3 ชิ้น รูปที่ 17 ใช้กี่ชิ้น", 51, "17 × 3 = 51"],
  "13-ch": ["The first term is 4. Every new term is 5 greater than the one before it. What is the 12th term?", "พจน์แรกคือ 4 พจน์ถัดไปเพิ่มขึ้นครั้งละ 5 พจน์ที่ 12 คือเท่าไร", 59, "(12 − 1) × 5 = 55; 4 + 55 = 59"],
  "14-1": ["A pie chart represents 120 pupils. The football slice is a right angle (90°). How many pupils does that slice represent?", "แผนภูมิรูปวงกลมแทนนักเรียน 120 คน ส่วนของฟุตบอลเป็นมุมฉาก 90° ส่วนนี้แทนนักเรียนกี่คน", 30, "360 ÷ 90 = 4; 120 ÷ 4 = 30"],
  "14-ch": ["In a pie chart for 240 books, the science slice is 75°. How many science books are there?", "แผนภูมิรูปวงกลมแทนหนังสือ 240 เล่ม ส่วนของหนังสือวิทยาศาสตร์มีมุม 75° มีหนังสือวิทยาศาสตร์กี่เล่ม", 50, "240 × 75 = 18,000; 18,000 ÷ 360 = 50"]
};
function guidedCheckHTML(sec) {
  const check = GUIDED_CHECKS[sec.id];
  if (!check) return "";
  return `<form id="guided-check" class="q-card no-print" style="margin-top:16px">
    <div class="q-head">${U("Try one on your own", "ลองทำด้วยตัวเอง")}</div>
    <div class="q-body">
      <p>${U(check[0], check[1])}</p>
      <label for="guided-check-answer">${U("Your answer (number only)", "คำตอบของเธอ (ตัวเลขเท่านั้น)")}</label>
      <div class="btnrow">
        <input id="guided-check-answer" type="text" inputmode="decimal" autocomplete="off" style="width:min(100%,180px);font:inherit;padding:8px;min-height:42px">
        <button class="bigbtn green" type="submit">${U("Check", "ตรวจคำตอบ")}</button>
      </div>
      <p id="guided-check-result" role="status" aria-live="polite"></p>
      <details><summary>${U("Show answer", "ดูคำตอบ")}</summary><p>${esc(check[3])}</p></details>
    </div></form>`;
}
function wireGuidedCheck(sec) {
  const form = document.getElementById("guided-check");
  if (!form) return;
  form.onsubmit = e => {
    e.preventDefault();
    const box = document.getElementById("guided-check-answer");
    const val = box.value.trim().replace(/^(\d{1,3}(?:,\d{3})+)(?=\.|$)/, m => m.replace(/,/g, ""));
    const result = document.getElementById("guided-check-result");
    result.innerHTML = !/^\+?(?:\d+(?:\.\d*)?|\.\d+)$/.test(val)
      ? U("Enter a number.", "ใส่คำตอบเป็นตัวเลข")
      : Number(val) === GUIDED_CHECKS[sec.id][2]
        ? U("Correct!", "ถูกต้อง")
        : U("Not quite. Check your working and try again.", "ยังไม่ถูก ลองตรวจวิธีทำแล้วตอบอีกครั้ง");
  };
}

// In an unscored guided exercise, offer the relevant 3D object without giving the answer away.
function answerSolidKey(q) {
  const a=plain(q.answer).toLowerCase();
  if (a.includes("hexagonal") && a.includes("pyramid")) return "hpyr";
  if (a.includes("triangular pyramid")) return "tpyr";
  if (a.includes("pentagonal prism")) return "pprism";
  if (a.includes("pyramid")) return "spyr";
  if (a.includes("sphere")) return "sphere";
  if (a.includes("cylinder")) return "cyl";
  if (a.includes("cone")) return "cone";
  if (a.includes("cuboid")) return "cuboid";
  if (a.includes("cube")) return "cube";
  if (a.includes("prism")) return "tprism";
  return null;
}
function guidedModelSpec(sec,q,shown,ans,foldKey) {
  if (sec.id === "8-1") return {kind:"solid",initial:ans ? answerSolidKey(q) : null,open:ans,title:ans ? "Rotate the solution's solid" : "Compare 3D shapes",th:ans ? "หมุนรูปทรงของคำตอบ" : "เปรียบเทียบรูปทรงสามมิติ"};
  if (sec.id === "8-2") {
    if (foldKey) return null; // Existing exact step-by-step net is automatically embedded.
    const label=plain(q.label);
    if (q.stepNets && (!/^Exercise 3/i.test(label) || ans)) {
      const keys=[...new Set(q.stepNets.flat(Infinity).filter(Boolean))];
      if (/Performance Task/i.test(label) && ans && !keys.includes("9-1")) keys.push("9-1");
      if (keys.length) return {kind:"net",keys,open:ans,title:"Fold these question nets",th:"พับรูปคลี่ในข้อนี้"};
    }
    if (q.stepNets && /^Exercise 3/i.test(label) && !ans) return {kind:"notice",title:"The completed net can be folded in the solution.",th:"พับรูปคลี่ที่เสร็จแล้วได้ในเฉลย"};
    return {kind:"solid",initial:/volume|cuboid/i.test(plain(q.q))?"cuboid":/pyramid/i.test(plain(q.q))?"spyr":null,open:ans,title:"Rotate a comparable solid",th:"หมุนรูปทรงตัวอย่าง"};
  }
  if (/^12-/.test(sec.id)) {
    const wording=plain(q.q);
    const kind=/tank|water|capacity|container|litre|vase|pool|pit/i.test(wording)?"tank":"volume";
    return {kind,open:ans,title:kind==="tank"?"Explore a water tank model":"Build and rotate a volume model",th:kind==="tank"?"สำรวจแบบจำลองถังน้ำ":"สร้างและหมุนแบบจำลองปริมาตร"};
  }
  return null;
}
function guidedModelHTML(spec) {
  if (!spec) return "";
  if (spec.kind==="notice") return `<p class="ex-tip no-print">${U(spec.title,spec.th)}</p>`;
  const note=spec.kind==="volume"||spec.kind==="tank"||spec.kind==="solid"
    ? U("An interactive companion: adjust or compare the model. Use the question's own figures and measurements for the exact answer.","แบบจำลองเสริมเพื่อทดลองและเปรียบเทียบ ใช้รูปและข้อมูลในโจทย์สำหรับคำตอบที่ถูกต้อง")
    : U("Try folding the exact net(s) from this question to check your reasoning.","ลองพับรูปคลี่ของข้อนี้เพื่อตรวจสอบวิธีคิด");
  return `<details class="fold-box no-print" id="guidedModel"${spec.open?" open":""}><summary style="cursor:pointer;font-weight:800">🔬 ${U(spec.title,spec.th)}</summary><p class="ex-tip">${note}</p><div id="guidedModelView"></div></details>`;
}
function mountGuidedModel(spec,nets) {
  if (!spec || spec.kind==="notice") return;
  const holder=document.getElementById("guidedModel"),box=document.getElementById("guidedModelView"); if(!holder||!box)return;
  let mounted=false;
  const open=async()=>{if(!holder.open||mounted)return;mounted=true;box.innerHTML="<p>Loading model…</p>";
    try{
      if(typeof Explore==="undefined") await loadScript("js/explore.js?v=20261227models1");
      if(!box.isConnected)return;
      if(spec.kind==="solid") Explore.solid(box,spec.initial||"cube");
      else if(spec.kind==="volume") Explore.volume(box);
      else if(spec.kind==="tank") Explore.tank(box);
      else if(spec.kind==="net") {
        const selected=spec.keys.map(k=>{const [a,b]=String(k).split("-").map(Number);return nets?.[a]?.nets?.[b];}).filter(Boolean);
        if(!selected.length)throw Error("No matching question nets");
        if(selected.length===1)Explore.net(box,[{g:["Question net","รูปคลี่ของโจทย์"],nets:selected}],"0-0");
        else Explore.net(box,[{g:["Question nets","รูปคลี่ของโจทย์"],nets:selected}]);
      }
    }catch(e){if(box.isConnected)box.innerHTML="<p>Could not load the interactive model. Please reload.</p>";mounted=false;}
  };
  holder.addEventListener("toggle",open);open();
}
// =============== 2. GUIDED ANSWERS ===============
function Guided(sec) {
  const qs = sec.questions;
  let i = initialCard(qs.length), shown = 0, hint = false, ans = false;
  // The answer is never shown by itself: the last step hides its final result as "?" until "Show answer" is pressed.
  const maskLast = h => h.split('<span class="th" lang="th">').map(part => {
    const k = part.lastIndexOf("<b>");
    if (k < 0) return part;
    const e = part.indexOf("</b>", k);
    return e < 0 ? part : part.slice(0, k) + '<b class="mask">?</b>' + part.slice(e + 4);
  }).join('<span class="th" lang="th">');
  function draw() {
    rememberCard(i);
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
    // Mike's Figure 10 already contains the exact 37 tiles. Complete only its
    // final caption after the existing answer button is explicitly activated.
    if (ans && sec.id === "13-ch" && String(q.page) === "225"
        && shown === q.steps.length) {
      const f = figs[shown - 1];
      if (f?.items?.filter(it => it.t === "poly").length === 37) figs[shown - 1] = Object.assign({}, f, {
        items: f.items.map(it => it.t === "box" && it.lines?.[0] === "1 + (9 × 4) = ? tiles"
          && it.lines[1] === "คำตอบ ? แผ่น"
          ? Object.assign({}, it, { lines: ["1 + (9 × 4) = 37 tiles", "คำตอบ 37 แผ่น"] }) : it)
      });
    }
    const NETS3D = (Object.values(EXTRA).find(v => v && v.nets) || {}).nets, foldKey = q.stepNets && shown > 0 && NETS3D && !hideSummary ? q.stepNets[shown - 1] : null;
    const companion = guidedModelSpec(sec,q,shown,ans,foldKey);
    const texts = q.steps.map((s, k) => (k === q.steps.length - 1 && !ans && !drawn ? maskLast(s) : s));
    if (shown && !figs[shown - 1]) figs[shown - 1] = q.fig || q.origFig || q.contextArt || null;
    const steps = stepView(texts, figs, shown);
    const done = shown >= q.steps.length;
    let btns = "";
    if (!hint) btns += `<button class="bigbtn yellow" id="gh">${U("💡 Hint", "คำใบ้")}</button>`;
    if (stepped && shown > 0) btns += `<button class="bigbtn grey" id="gb">${U("⬅ Step back", "ย้อนขั้น")}</button>`;
    if (!done) btns += `<button class="bigbtn" id="gs">${shown === 0 ? U("Show Step 1", "ดูขั้นที่ 1") : U("Next step ➡", "ขั้นต่อไป")}</button>`;
    const questionText = `<div class="q-text">${q.q}</div>`;
    const overview = shown ? "" : q.origFig && q.fig ? picks(q.origFig, q.fig, q.heroPick) : q.contextArt && q.fig ? picks(q.fig, q.contextArt, q.heroPick) : fig(q.fig || q.origFig || q.contextArt);
    // Keep short questions and all step descriptions above diagrams. When a long
    // repeated prompt would hide the active figure, keep that full text available just below.
    const longPrompt = plain(q.q).length > (window.matchMedia("(max-width: 599px)").matches ? 90 : 220) && !!(shown ? figs[shown - 1] : overview);
    view().innerHTML = `<div class="panel">${header(sec, U("🧭 Guided Answers", "เฉลยทีละขั้น"),
        `<button class="bigbtn dark no-print" id="gprint">🖨️ Print / Save as PDF</button>`)}
      ${withSide(`<div class="q-card">
        <div class="q-head"><span>${q.label}</span><span class="badge">📖 p.${q.page}</span></div>
        <div class="q-body">
          ${!longPrompt ? questionText : ""}
          ${overview}
          ${longPrompt && !shown ? questionText : ""}
          ${hint ? `<div class="hint-box">💡 ${q.hint}</div>` : ""}
          ${steps}
          ${longPrompt && shown ? `<details class="picture-context" ${ans ? "" : "open"}><summary>${U("Read the full question", "อ่านโจทย์ทั้งหมด")}</summary>${questionText}</details>` : ""}
          ${foldKey ? [].concat(foldKey).map((k, j) => `<div class="fold-box no-print" id="gfold${j}"></div>`).join("") : ""}
          ${guidedModelHTML(companion)}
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
      ${i === qs.length - 1 ? guidedCheckHTML(sec) + understoodBox(sec) : ""}`, sideList(thaiOn() ? "🧭 All questions · ทุกข้อ" : "🧭 All questions", qs.map(x => `${plain(x.label)} (p.${x.page})`), i))}</div>`;
    mountGuidedModel(companion,NETS3D);
    if (foldKey) {
      const folds = [].concat(foldKey).map((k, j) => [document.getElementById("gfold" + j), k]);
      (async () => {
        try {
          if (typeof Explore === "undefined") await loadScript("js/explore.js?v=20261227models1");
          folds.forEach(([box, k]) => { if (box && box.isConnected) Explore.net(box, NETS3D, k); });
        } catch (e) {
          folds.forEach(([box]) => { if (box && box.isConnected) box.innerHTML = "<p>Could not load the explorer. Please check the internet and reload.</p>"; });
        }
      })();
    }
    const on = (id, f) => { const el = document.getElementById(id); if (el) el.onclick = f; };
    on("gh", () => { hint = true; draw(); });
    const hideEach = () => { if (q.stepAnswers) ans = false; };   // a new figure: think first, then show its answer
    on("gs", () => { shown++; hideEach(); draw(); keepStepPictureVisible(); });
    on("gb", () => { shown--; hideEach(); draw(); keepStepPictureVisible(); });
    wireStepIndex(k => { shown = k; hideEach(); draw(); });
    on("ga", () => { ans = !ans; draw(); keepStepPictureVisible(ans); if (ans && (q.answerHtml || q.answerFig) && !companion) revealGuidedAnswer(); });
    on("gp", () => { i--; reset(); });
    on("gn", () => { i++; reset(); });
    on("gprint", () => printGuided(sec));
    on("uYes", () => understood(sec, 1, draw));
    on("uNo", () => understood(sec, 0, draw));
    wireGuidedCheck(sec);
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
  let pos = initialCard(cards.length), flipped = false;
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
    rememberCard(k);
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
      <div class="quiz-q${q.fig ? " illustrated-quiz" : ""}">${q.q}${fig(q.fig)}</div>
      <div class="opts">${q.opts.map((o, k) => `<button class="opt c${k}" data-k="${k}"><span class="shape">${SHAPES[k]}</span><span>${o.o}</span></button>`).join("")}</div>
      <div id="fb"></div></div>`;
    if (q.fig) UnitPictures.queueReveal(true);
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
