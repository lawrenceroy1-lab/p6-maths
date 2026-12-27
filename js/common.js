// Shared helpers: student name, safe storage, score sending.

const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked */ }
  }
};

function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Student name ----------
// Students pick their nickname from their class list (kept in T. Roy's Google Sheet, "Students" tab).
// Typing "teacher" or "Lawrence" opens the teacher login, which needs the PIN (checked by Google).
const TEACHER_WORDS = ["teacher", "lawrence", "t. roy", "t.roy", "troy"];

function getStudent() {
  const s = store.get("student", null);
  return s && s.v === 2 ? s : null;      // names typed before the class lists existed must be picked again
}
function isTeacher() { const s = getStudent(); return !!(s && s.teacher); }
function teacherPin() { try { return sessionStorage.getItem("tpin") || ""; } catch (e) { return ""; } }
function teacherWho() { try { return sessionStorage.getItem("twho") || ""; } catch (e) { return ""; } }
// Staff (Jaa, Aor, Paew, Kong, Lookpat, Yo) use the Teacher login button: their name + the staff password.
// The password is checked by Google (Code.gs v7), never stored in this file.

async function loadClassLists() {
  const cached = store.get("classLists", null);
  if (!SHEET_URL) return cached;
  try {
    const r = await fetch(`${SHEET_URL}?action=students`, { cache: "no-cache" });
    const d = await r.json();
    if (d && d.students) { store.set("classLists", d.students); return d.students; }
  } catch (e) { /* offline: use the saved copy */ }
  return cached;
}

async function teacherLogin(pin, who) {
  if (who === undefined) who = teacherWho();
  try {
    const r = await fetch(SHEET_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "teacher", pin, who }) });
    return await r.json();
  } catch (e) { return { ok: false, error: "No internet. Try again." }; }
}

function renderStudentBar() {
  const bar = document.getElementById("studentBar");
  if (!bar) return;
  const s = getStudent();
  document.documentElement.classList.toggle("is-staff", !!(s && s.teacher));
  if (s && s.teacher) {
    bar.innerHTML = `👩‍🏫 <b>${esc(s.name || "T. Roy")}</b> (Teacher${teacherPin() ? "" : " · sign-in needed"}) <a class="linkbtn" href="teacher.html">Teacher page</a> ${s.name === "T. Roy" ? `<a class="linkbtn" href="activity.html">Activity log</a> ` : ""}<button class="linkbtn" id="changeName">Log out</button>`;
  } else {
    bar.innerHTML = s ? `👋 Hi <b>${esc(s.name)}</b> (${esc(s.cls)}) <button class="linkbtn" id="changeName">Not you? Change name</button>` : "";
  }
  logStudentLogin();
  const btn = document.getElementById("changeName");
  if (btn) btn.onclick = () => {
    if (s && s.teacher) { flushStaffVisit(); try { sessionStorage.removeItem("tpin"); sessionStorage.removeItem("twho"); } catch (e) { } store.set("student", null); location.href = "index.html"; return; }
    askName(true);
  };
}

// How alike two names are (0 = same). Used for "Did you mean…?"
function nameDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
const normName = s => String(s).toLowerCase().replace(/\(no\.\s*\d+\)/, "").replace(/[^a-z0-9]/g, "");
// the "sound" of a name: no vowels, no double letters (Artym, Artem, Atom → rtm, rtm, tm)
const skelName = s => normName(s).replace(/[aeiouy]/g, "").replace(/(.)\1+/g, "$1");
const collName = s => normName(s).replace(/(.)\1+/g, "$1");      // I/IOON, Ioon → ion
// How a Thai nickname sounds when written in English letters. Children often mix up these spellings:
// ph/p/f, th/t, kh/k/g, ch/j/sh, r/l, v/w, ee/i, oo/u, ai/ay, ae/e, and silent h.
function soundName(s) {
  let x = normName(s);
  [[/ph/g, "p"], [/f/g, "p"], [/th/g, "t"], [/kh/g, "k"], [/g/g, "k"], [/q/g, "k"], [/c(?!h)/g, "k"],
   [/sh/g, "c"], [/ch/g, "c"], [/j/g, "c"], [/r/g, "l"], [/v/g, "w"], [/z/g, "s"], [/x/g, "s"],
   [/ee|ea|ie|ey|y/g, "i"], [/oo|ou|uu/g, "u"], [/ay|ai|ei/g, "ai"], [/ae/g, "e"], [/aw|ao/g, "ao"],
   [/h/g, ""], [/(.)\1+/g, "$1"]].forEach(([a, b]) => { x = x.replace(a, b); });
  return x;
}

// A class list item is "Atom" or {name: "Atom", aka: ["Artem", "Artom"]}
const itemName = it => typeof it === "string" ? it : it.name;
const itemSpellings = it => [itemName(it)].concat(typeof it === "string" ? [] : (it.aka || []));

function matchScore(typed, spelling) {
  const t = normName(typed), n = normName(spelling);
  if (!t || !n) return 99;
  if (t === n) return 0;
  if (collName(typed) === collName(spelling)) return 0.1;
  if (soundName(typed) === soundName(spelling)) return 0.2;
  if (n.startsWith(t) || t.startsWith(n)) return 0.4 + Math.abs(n.length - t.length) * 0.05;
  const lev = nameDistance(t, n) / Math.max(t.length, n.length);
  const st = skelName(typed), ss = skelName(spelling);
  const sk = st.length >= 2 && ss.length >= 2 ? nameDistance(st, ss) / Math.max(st.length, ss.length) + 0.1 : 9;
  const a = soundName(typed), b = soundName(spelling);
  const snd = nameDistance(a, b) / Math.max(a.length, b.length, 1) + 0.05;
  return 1 + Math.min(lev, sk, snd);
}

// Best guesses for what a student typed: always the closest few names in the class.
function suggestNames(typed, list) {
  if (!normName(typed)) return [];
  return list.map(it => ({ n: itemName(it), s: Math.min(...itemSpellings(it).map(sp => matchScore(typed, sp))) }))
    .sort((a, b) => a.s - b.s).slice(0, 4).map(x => x.n);
}
// Names that match what was typed exactly (ignoring case, spaces, slashes, dashes and double letters).
function exactNames(typed, list) {
  const t = collName(typed);
  return list.filter(it => itemSpellings(it).some(sp => collName(sp) === t)).map(itemName);
}

function askName(force, teacherOnly = false) {
  if (!force && getStudent()) { renderStudentBar(); return; }
  if (document.getElementById("nameModal")) return;
  const wrap = document.createElement("div");
  wrap.className = "modal";
  wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-modal", "true"); wrap.setAttribute("aria-label", "Log in");
  wrap.id = "nameModal";
  document.body.appendChild(wrap);
  let lists = store.get("classLists", null);
  let cls = "", screen = "";
  loadClassLists().then(l => { if (l) { lists = l; if (screen === "pick") drawPick(); } });

  function drawClass() {
    screen = "class";
    wrap.innerHTML = `<div class="modal-box">
      <h2>Welcome! 👋<span class="th" lang="th">ยินดีต้อนรับ!</span></h2><p><b>Step 1:</b> Pick your class.<span class="th" lang="th">ขั้นที่ 1: เลือกห้องของเธอ</span></p>
      <div class="cls-row">${CLASSES.map(c => `<button class="clsbtn big" data-c="${c}">${c}</button>`).join("")}</div>
      <p class="small" style="margin-top:14px">Are you the teacher? <button class="linkbtn dark" id="tBtn">Teacher login</button></p></div>`;
    wrap.querySelectorAll(".clsbtn").forEach(b => b.onclick = () => { cls = b.dataset.c; drawPick(); });
    wrap.querySelector("#tBtn").onclick = () => drawTeacher();
  }

  function drawPick() {
    const list = (lists && lists[cls]) || [];
    screen = "pick";
    wrap.innerHTML = `<div class="modal-box">
      <h2>Class ${esc(cls)} 👋</h2><p><b>Step 2:</b> Type your <b>nickname</b>.<span class="th" lang="th">ขั้นที่ 2: พิมพ์ชื่อเล่นของเธอ</span></p>
      <input id="nmInput" maxlength="20" placeholder="Nickname" autocomplete="off">
      <div id="nmSug" class="sug"></div>
      ${list.length ? `<button class="linkbtn dark" id="nmAll">I can't find my name: show the whole class</button>` : `<p class="small">Class list not loaded (no internet?). Type your nickname and press Go.</p>`}
      <div id="nmAllBox"></div>
      ${list.length ? "" : `<button class="bigbtn green" id="nmGo">Let's go! 🚀</button>`}
      <p class="err" id="nmErr"></p>
      <button class="linkbtn" id="nmBack">⬅ Change class</button></div>`;
    const input = wrap.querySelector("#nmInput");
    const sug = wrap.querySelector("#nmSug");
    input.focus();
    const pickBtns = names => names.map(n => `<button class="namebtn" data-n="${esc(n)}">${esc(n)}</button>`).join("");
    const wire = box => box.querySelectorAll(".namebtn").forEach(b => b.onclick = () => drawConfirm(b.dataset.n));
    input.oninput = () => {
      const v = input.value.trim();
      if (TEACHER_WORDS.includes(v.toLowerCase())) { drawTeacher(); return; }
      if (!list.length || !v) { sug.innerHTML = ""; return; }
      const exact = exactNames(v, list);
      const s = exact.length ? exact : suggestNames(v, list);
      sug.innerHTML = `<p class="small">${exact.length ? "Is this you? Tap your name:" : "Did you mean… Tap your name:"}</p>${pickBtns(s)}`;
      wire(sug);
    };
    const all = wrap.querySelector("#nmAll");
    if (all) all.onclick = () => { const box = wrap.querySelector("#nmAllBox"); box.innerHTML = `<div class="sug">${pickBtns(list.map(itemName))}</div>`; wire(box); };
    const go = wrap.querySelector("#nmGo");
    if (go) go.onclick = () => {
      const v = input.value.trim().split(/\s+/)[0] || "";
      if (!v) { wrap.querySelector("#nmErr").textContent = "Please type your nickname."; return; }
      drawConfirm(v.charAt(0).toUpperCase() + v.slice(1));
    };
    wrap.querySelector("#nmBack").onclick = drawClass;
  }

  function drawConfirm(name) {
    screen = "confirm";
    wrap.innerHTML = `<div class="modal-box">
      <h2>Is this you? 🤔<span class="th" lang="th">ใช่เธอไหม?</span></h2>
      <p style="font-size:1.4em;font-weight:900;color:var(--title)">${esc(name)}<br><span class="small">Class ${esc(cls)}</span></p>
      <div class="btnrow"><button class="bigbtn green" id="cYes">✅ Yes, that's me<span class="th" lang="th">ใช่ นี่คือฉัน</span></button><button class="bigbtn grey" id="cNo">❌ No<span class="th" lang="th">ไม่ใช่</span></button></div></div>`;
    wrap.querySelector("#cYes").onclick = () => { store.set("student", { name, cls, v: 2 }); wrap.remove(); renderStudentBar(); if (typeof onStudentLogin === "function") onStudentLogin(); };
    wrap.querySelector("#cNo").onclick = drawPick;
  }

  function drawTeacher() {
    screen = "teacher";
    wrap.innerHTML = `<div class="modal-box">
      <h2>👩‍🏫 Teacher login</h2><p>Type your name and password.</p>
      <input id="tWho" maxlength="20" placeholder="Your name (Paew, Kong, Lookpat, Yo…)" autocomplete="off" autocapitalize="words">
      <input id="tPin" type="password" maxlength="20" placeholder="Password" autocomplete="off">
      <div class="btnrow"><button class="bigbtn dark" id="tGo">Log in</button></div>
      <p class="err" id="tErr"></p>
      <button class="linkbtn" id="tBack">⬅ I'm a student</button></div>`;
    const pin = wrap.querySelector("#tPin");
    const who = wrap.querySelector("#tWho");
    const prior = getStudent();
    if (teacherOnly && prior && prior.teacher) who.value = teacherWho() || prior.name || "";
    if (who.value) pin.focus(); else who.focus();
    who.onkeydown = e => { if (e.key === "Enter") pin.focus(); };
    let checking = false;
    const go = async () => {
      if (checking) return;
      const err = wrap.querySelector("#tErr");
      if (!SHEET_URL) { err.textContent = "The Google Sheet is not connected."; return; }
      checking = true;
      const loginButton = wrap.querySelector("#tGo"); loginButton.disabled = true;
      err.textContent = "Checking…";
      const w = who.value.trim();
      const r = await teacherLogin(pin.value.trim(), w);
      if (screen !== "teacher" || !wrap.isConnected || !loginButton.isConnected) return;
      if (!r || !r.ok) { checking = false; loginButton.disabled = false; err.textContent = r?.error || "Wrong password."; return; }
      try { sessionStorage.setItem("tpin", pin.value.trim()); sessionStorage.setItem("twho", w); } catch (e) { }
      store.set("student", { name: r.name || "T. Roy", cls: "Teacher", teacher: true, v: 2 });
      activeMs = 0; useSet.length = 0; visibleSince = document.visibilityState === "visible" ? Date.now() : 0;
      if ((r.name || "T. Roy") !== "T. Roy") enqueueVisit({ name: r.name, cls: "Staff", activity: "Staff Login", section: SITE_LABEL });
      wrap.remove(); renderStudentBar();
      if (typeof onTeacherLogin === "function") onTeacherLogin(r);
    };
    wrap.querySelector("#tGo").onclick = go;
    pin.onkeydown = e => { if (e.key === "Enter") go(); };
    wrap.querySelector("#tBack").onclick = cls ? drawPick : drawClass;
  }

  if (teacherOnly) drawTeacher(); else drawClass();
}

// ---------- Activity log (only T. Roy can read it, on activity.html) ----------
// Every student login, every staff login, how long staff stay and what they use, and staff quiz scores.
// They are sent to the same Google Sheet as the scores, as rows with their own activity names.
const SITE_LABEL = "Maths";
function isRoy() { const s = getStudent(); return !!(s && s.teacher && s.name === "T. Roy"); }
function isStaffNotRoy() { const s = getStudent(); return !!(s && s.teacher && s.name !== "T. Roy" && teacherPin()); }
function logEvent(row) {
  if (!SHEET_URL) return;
  const full = Object.assign({ datetime: new Date().toLocaleString("en-GB"), unit: "", section: "", score: 0, total: 0, time: 0 }, row);
  const body = JSON.stringify(full);
  try { if (navigator.sendBeacon && navigator.sendBeacon(SHEET_URL, new Blob([body], { type: "text/plain;charset=utf-8" }))) return; } catch (e) { }
  try { fetch(SHEET_URL, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body }); } catch (e) { }
}
// Separate subject, pupil and visit; navigation within 30 minutes does not create a duplicate.
const visitQueueKey = "visitQueue_maths_v2";
let visitFlushing = false;
function thaiVisitStamp(n) {
  return new Date(n).toLocaleString("en-GB", { timeZone: "Asia/Bangkok", hour12: false });
}
async function flushVisitQueue() {
  if (!SHEET_URL || visitFlushing) return;
  visitFlushing = true;
  try {
    for (let i = 0; i < 100; i++) {
      const queue = store.get(visitQueueKey, []); if (!queue.length) break;
      const row = queue[0];
      try {
        // The receiver acknowledges successful writes with "ok". Failed visits stay queued.
        const r = await fetch(SHEET_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(row), keepalive: true });
        if (!r.ok || (await r.text()).trim().toLowerCase() !== "ok") break;
      } catch (e) { break; }
      const latest = store.get(visitQueueKey, []);
      const at = latest.findIndex(x => JSON.stringify(x) === JSON.stringify(row));
      if (at < 0) break;
      latest.splice(at, 1); store.set(visitQueueKey, latest);
      if (JSON.stringify(store.get(visitQueueKey, [])[0]) === JSON.stringify(row)) break;
    }
  } finally { visitFlushing = false; }
}
function enqueueVisit(row) {
  if (!SHEET_URL) return;
  const full = Object.assign({ datetime: thaiVisitStamp(Date.now()), unit: "", section: "", score: 0, total: 0, time: 0 }, row);
  const queue = store.get(visitQueueKey, []);
  queue.push(full);
  store.set(visitQueueKey, queue);
  // Storage may be unavailable (for example in a restricted/private browser).
  // If it could not retain the row, try once without pretending it is queued.
  if (!store.get(visitQueueKey, []).some(r => JSON.stringify(r) === JSON.stringify(full))) {
    try { fetch(SHEET_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(full), keepalive: true }).catch(() => {}); } catch(e) {}
  }
  flushVisitQueue();
}
function logStudentLogin() {
  const s = getStudent(); if (!s || s.teacher || !SHEET_URL || /^test/i.test(String(s.name || ""))) return;
  const now = Date.now(), day = thaiVisitStamp(now).split(",")[0];
  const marker = "visit_maths_v2:" + String(s.cls) + "|" + String(s.name).trim().toLowerCase();
  let prior = null;
  try { prior = JSON.parse(sessionStorage.getItem(marker) || "null"); } catch(e) {}
  if (!prior || prior.day !== day || now - prior.at >= 30 * 60 * 1000) {
    enqueueVisit({ datetime: thaiVisitStamp(now), name: s.name, cls: s.cls, activity: "Login", section: SITE_LABEL });
  }
  try { sessionStorage.setItem(marker, JSON.stringify({ day, at: now })); } catch(e) {}
  flushVisitQueue();
}
window.addEventListener("online", flushVisitQueue);
document.addEventListener("DOMContentLoaded", flushVisitQueue);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") logStudentLogin(); });
setInterval(flushVisitQueue, 60000);
const useSet = [];
let visibleSince = document.visibilityState === "visible" ? Date.now() : 0, activeMs = 0;
function trackUse(label) { if (isStaffNotRoy() && label && !useSet.includes(label)) useSet.push(label); }
function flushStaffVisit() {
  if (!isStaffNotRoy()) return;
  if (visibleSince) { activeMs += Date.now() - visibleSince; visibleSince = 0; }
  const secs = Math.round(activeMs / 1000);
  if (secs < 3 && !useSet.length) return;
  const s = getStudent();
  enqueueVisit({ name: s.name, cls: "Staff", activity: "Staff Visit", section: (SITE_LABEL + ": " + useSet.join(", ")).slice(0, 60), time: secs });
  activeMs = 0; useSet.length = 0;
  if (document.visibilityState === "visible") visibleSince = Date.now();
}
setInterval(() => { if (document.visibilityState === "visible") flushStaffVisit(); }, 60000);   // so nothing is lost if a tab is closed suddenly
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushStaffVisit(); else if (!visibleSince) visibleSince = Date.now(); });
window.addEventListener("pagehide", flushStaffVisit);
document.addEventListener("DOMContentLoaded", () => {
  const page = (location.pathname.split("/").pop() || "index.html").replace(".html", "");
  const names = { index: "Home", leaderboard: "Leaderboard", teacher: "Teacher page", unit: "", lesson: "Lesson", lesson7: "Lesson", lesson8: "Lesson", activity: "" };
  if (names[page]) trackUse(names[page]);
});

// ---------- Back buttons ----------
// "Back to main page" on every page; "Back to unit" where a unit is known. Unit pages build their own (unit.js).
function backT(en, th) { return (typeof thaiOn === "function" && !thaiOn()) ? en : `${en}<span class="th" lang="th">${th}</span>`; }
function backBarHtml(unitHref, bottom) {
  return `<div class="backbar no-print${bottom ? " bottom" : ""}"><a class="backbtn" href="index.html">⬅ ${backT("All units", "ทุกหน่วย")}</a>${unitHref ? `<a class="backbtn unit" href="${unitHref}">⬅ ${backT("Back to unit", "กลับหน้าบทเรียน")}</a>` : ""}</div>`;
}
document.addEventListener("DOMContentLoaded", () => {
  const page = (location.pathname.split("/").pop() || "index.html").replace(".html", "");
  if (!["leaderboard", "teacher", "activity", "lesson", "lesson7", "lesson8"].includes(page)) return;
  if (document.getElementById("backTop")) return;   // js/back.js already drew the back buttons
  const u = page === "lesson7" ? "07" : page === "lesson8" ? "08" : (new URLSearchParams(location.search).get("u") || "");
  const href = /^(\d\d|review)$/.test(u) ? `unit.html?u=${u}` : "";
  const head = document.querySelector(".unit-head"), wrap = document.querySelector("main.wrap");
  if (head) head.insertAdjacentHTML("beforebegin", backBarHtml(href, false));
  const foot = document.querySelector(".footer");
  if (wrap && foot) foot.insertAdjacentHTML("beforebegin", backBarHtml(href, true));
});

// ---------- Scores ----------
// Every result is saved in the browser first, then sent to the Google Sheet.
// If sending fails, it stays in the queue and is tried again next time.
function saveScore(r) {
  const s = getStudent() || { name: "Guest", cls: "-" };
  if (s.teacher && s.name === "T. Roy") return;   // T. Roy's own practice is not recorded
  if (s.teacher) {                                 // staff results go in the activity log, never on the leaderboard
    logEvent({ name: s.name, cls: "Staff", unit: r.unit, section: r.section, activity: ("Staff: " + r.activity).slice(0, 30), score: r.score, total: r.total, time: r.time });
    return;
  }
  const row = {
    datetime: new Date().toLocaleString("en-GB"),
    name: s.name, cls: s.cls,
    unit: r.unit, section: r.section, activity: r.activity,
    score: r.score, total: r.total, time: r.time
  };
  // My points history (25 Dec 2026): kept per pupil, so a shared device never shows another pupil's points,
  // and without game rows, so learning rows are not pushed out. Long lists keep each item's best try (FairPoints.keep).
  if (!/^Game: /.test(String(r.activity || ""))) {
    const hk = "scoreHistory_" + String(s.name).toLowerCase() + "|" + s.cls;
    const mine = store.get(hk, []).concat([row]);
    store.set(hk, (typeof FairPoints !== "undefined" && FairPoints.keep) ? FairPoints.keep(mine) : mine.slice(-2000));
  }
  const queue = store.get("scoreQueue", []);
  queue.push(row);
  store.set("scoreQueue", queue);
  flushScores();
}

let flushing = false;
// Sends the scores waiting on this device (20 Dec 2026 fix). Each row comes off the waiting list just
// BEFORE it is sent, so it can never be sent twice (before, a page closing mid-send sent old scores
// again later, and scores saved during a send could be lost). No internet: the row goes back for next time.
async function flushScores() {
  if (!SHEET_URL || flushing) return;
  flushing = true;
  try {
    for (let guard = 0; guard < 500; guard++) {
      const queue = store.get("scoreQueue", []);
      if (!queue.length) break;
      const row0 = queue[0];
      const row = row0;
      try {
        await fetch(SHEET_URL, {
          method: "POST", mode: "no-cors", keepalive: true,
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(row)
        });
      } catch (e) { break; }        // no internet: the row stays first in the queue and is tried again later
      // Sent: only now take it off the waiting list (25 Dec 2026). If the page closed mid-send, the row is sent
      // again next time; the leaderboards and reports count an exact duplicate row once, so nothing is lost or doubled.
      const left = store.get("scoreQueue", []), key = JSON.stringify(row0), at = left.findIndex(x => JSON.stringify(x) === key);
      if (at >= 0) { left.splice(at, 1); store.set("scoreQueue", left); }
      if (at < 0 || JSON.stringify(store.get("scoreQueue", [])[0]) === key) break;   // storage full or blocked: stop, try later
    }
  } finally { flushing = false; }
}
setInterval(() => { if (store.get("scoreQueue", []).length) flushScores(); }, 60000);   // keep trying while the page is open
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") flushScores(); });

window.addEventListener("online", flushScores);
document.addEventListener("DOMContentLoaded", () => { flushScores(); });

// Format only rendered mathematics, not the source answers/keys, controls for
// name selection, score strings, links, or image metadata. Authored fractions
// use unspaced "22/7"; status strings intentionally use "2 / 10".
function stackMathFractions(root) {
  const vulgar = {
    "½": ["1", "2"], "⅓": ["1", "3"], "⅔": ["2", "3"], "¼": ["1", "4"], "¾": ["3", "4"],
    "⅕": ["1", "5"], "⅖": ["2", "5"], "⅗": ["3", "5"], "⅘": ["4", "5"],
    "⅙": ["1", "6"], "⅚": ["5", "6"], "⅐": ["1", "7"], "⅛": ["1", "8"], "⅜": ["3", "8"],
    "⅝": ["5", "8"], "⅞": ["7", "8"], "⅑": ["1", "9"], "⅒": ["1", "10"],
  };
  const pattern = /(?:(\d+)\s+)?(\d+)\/([1-9]\d*)(?![\w/]|\.\d)|(?:(\d+)\s*)?([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒])/g;
  const skip = "a, input, textarea, select, script, style, svg, [contenteditable], .math-fraction, .math-mixed, .scoreboard, .winner";
  const scan = node => {
    if (node.nodeType === Node.ELEMENT_NODE && node.closest(skip)) return;
    if (node.nodeType !== Node.TEXT_NODE && node.nodeType !== Node.ELEMENT_NODE) return;
    const format = text => {
      if (!text.parentElement || text.parentElement.closest(skip)) return;
      const value = text.data;
      const matches = [...value.matchAll(pattern)].filter(m => {
        // A preceding slash/dot/word character can mark a URL, date or decimal.
        // Do this check in JS (not regex lookbehind) for older school iPads.
        return m.index === 0 || !/[\w./:]/.test(value[m.index - 1]);
      });
      if (!matches.length) return;
      const fragment = document.createDocumentFragment();
      let end = 0;
      for (const m of matches) {
        // "(22/7)": keep the brackets on the same line as the fraction
        const inBrackets = !(m[1] || m[4]) && value[m.index - 1] === "(" && value[m.index + m[0].length] === ")" && m.index - 1 >= end;
        fragment.append(value.slice(end, m.index - (inBrackets ? 1 : 0)));
        const [numerator, denominator] = m[5] ? vulgar[m[5]] : [m[2], m[3]];
        const frac = document.createElement("span");
        frac.className = "math-fraction";
        const spoken = document.createElement("span");
        spoken.className = "math-sr";
        spoken.textContent = numerator + " over " + denominator;
        frac.append(spoken);
        for (const [className, n] of [["math-numerator", numerator], ["math-denominator", denominator]]) {
          const part = document.createElement("span");
          part.className = className;
          part.setAttribute("aria-hidden", "true");
          part.textContent = n;
          frac.append(part);
        }
        const whole = m[1] || m[4];
        if (whole) {
          const mixed = document.createElement("span");
          mixed.className = "math-mixed";
          mixed.append(whole + " ", frac);
          fragment.append(mixed);
        } else if (inBrackets) {
          const keep = document.createElement("span");
          keep.className = "math-mixed";
          keep.append("(", frac, ")");
          fragment.append(keep);
        } else fragment.append(frac);
        end = m.index + m[0].length + (inBrackets ? 1 : 0);
      }
      fragment.append(value.slice(end));
      text.replaceWith(fragment);
    };
    if (node.nodeType === Node.TEXT_NODE) return format(node);
    const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const nodes = [];
    for (let item = walk.nextNode(); item; item = walk.nextNode()) nodes.push(item);
    nodes.forEach(format);
  };
  scan(root);
  // Activity cards and quiz answers are drawn again after each click. The
  // observer formats newly inserted text without replacing interactive nodes.
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === "characterData") scan(record.target);
      for (const node of record.addedNodes) scan(node);
    }
  }).observe(root, { childList: true, characterData: true, subtree: true });
}
const mathView = document.getElementById("view");
if (mathView) stackMathFractions(mathView);
