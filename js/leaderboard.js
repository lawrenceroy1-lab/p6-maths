// Two leaderboards, never added together (Lawrence, 20 Dec 2026):
//   📚 Academic: Unit Test results only (best try per unit, same marks for everyone, retakes never add).
//   🎮 Games: Game Arcade points from all 7 sites (teacher only, from the teacher login rows).

const lbParams = new URLSearchParams(location.search);
let lbTab = lbParams.get("u") || "all";      // "all" or a unit id like "07"
let lbClass = "all";
let ROWS = [];
let lbBoard = lbParams.get("board") === "games" ? "games" : "academic";
let GAME_ROWS = null;                        // loaded once, when the Games board is opened
let LIVE = false;

const keyOf = r => `${String(r.name).trim().toLowerCase()}|${r.cls}`;
const unitKey = u => String(u).padStart(2, "0");

async function loadRows() {
  if (SHEET_URL) {
    try {
      const r = await fetch(`${SHEET_URL}?action=leaderboard`, { cache: "no-cache" });
      const data = await r.json();
      LIVE = true;
      // the "Scores" tab also holds English and Health tests: keep only Maths units
      const ids = UNITS.map(u => unitKey(u.id));
      return (data.rows || []).filter(r => ids.includes(unitKey(r.unit)) || String(r.unit).toLowerCase() === "review");
    } catch (e) { /* fall back to this device */ }
  }
  LIVE = false;
  return store.get("scoreHistory", []).filter(r => r.activity === "Unit Test");
}

// best test per student per unit: highest score, then fastest time
function bestPerUnit(rows) {
  const best = {};
  for (const r of rows) {
    const k = keyOf(r) + "|" + unitKey(r.unit);
    const b = best[k];
    const sc = Number(r.score), tm = Number(r.time);
    if (!b || sc > b.score || (sc === b.score && tm < b.time)) {
      best[k] = { name: r.name, cls: r.cls, unit: unitKey(r.unit), score: sc, total: Number(r.total), time: tm };
    }
  }
  return Object.values(best);
}

function overall(rows) {
  const people = {};
  for (const b of bestPerUnit(rows)) {
    const k = keyOf(b);
    const p = people[k] || (people[k] = { name: b.name, cls: b.cls, points: 0, units: 0, tests: 0, time: 0 });
    p.points += Math.round(b.score / (b.total || 20) * 20) * 10;   // same marks for everyone: up to 200 a unit, best try only
    p.units += 1;
    p.time += b.time;
  }
  for (const r of rows) { const p = people[keyOf(r)]; if (p) p.tests += 1; }
  return Object.values(people).sort((a, b) => b.points - a.points || a.time - b.time);   // retakes never add points or rank you higher
}

function forUnit(rows, u) {
  return bestPerUnit(rows).filter(b => b.unit === u).sort((a, b) => b.score - a.score || a.time - b.time);
}

function medal(i) { return ["🥇", "🥈", "🥉"][i] || i + 1; }
function isMe(r) { const s = getStudent(); return s && keyOf(r) === keyOf({ name: s.name, cls: s.cls }); }

function podium(list, label) {
  const top = list.slice(0, 3);
  if (!top.length) return "";
  const order = [top[1], top[0], top[2]];
  const cls = ["p2", "p1", "p3"];
  const med = ["🥈", "🥇", "🥉"];
  return `<div class="podium">${order.map((p, k) => p ? `<div class="${cls[k]}"><div class="medal">${med[k]}</div><div class="nm">${esc(p.name)}</div><div class="sc">${esc(p.cls)}<br>${label(p)}</div></div>` : "<div></div>").join("")}</div>`;
}

function boardBar() {
  let bar = document.getElementById("lbBoard");
  if (!bar) { bar = document.createElement("div"); bar.id = "lbBoard"; bar.className = "lb-tabs"; const u = document.getElementById("lbUnits"); u.parentNode.insertBefore(bar, u); }
  bar.innerHTML = `<button data-b="academic" class="${lbBoard === "academic" ? "on" : ""}">📚 Academic (Unit Tests)</button><button data-b="games" class="${lbBoard === "games" ? "on" : ""}">🎮 Games (Arcade)</button>`;
  bar.querySelectorAll("button").forEach(b => b.onclick = () => { lbBoard = b.dataset.b; history.replaceState(null, "", lbBoard === "games" ? "?board=games" : "?"); render(); });
  const h = document.querySelector(".unit-head h1"); if (h) h.textContent = lbBoard === "games" ? "🎮 Games leaderboard" : "📚 Academic leaderboard";
  const f = document.querySelector("p.footer");
  if (f) f.textContent = lbBoard === "games"
    ? "Game points come from the Game Arcade on all the class sites. About 100 for a question the first time it is right, about 10 when it comes again. They are never added to Unit Test points."
    : "Points = 10 for each right answer in your best Unit Test for each unit (up to 200 a unit). Retakes never add points. Ties: the faster time goes first. Game points are not counted here.";
}

async function renderGames() {
  document.getElementById("lbUnits").innerHTML = "";
  const view = document.getElementById("lbView");
  if (GAME_ROWS === null) {
    view.innerHTML = "<p>Loading…</p>";
    const r = (typeof teacherPin === "function" && teacherPin()) ? await teacherLogin(teacherPin()) : { ok: false };
    if (!r.ok) { view.innerHTML = `<p>🔒 Please log in as the teacher again to see the Games leaderboard.</p>`; GAME_ROWS = null; return; }
    const seen = new Set();
    GAME_ROWS = (r.rows || []).filter(x => /^Game: /.test(x.activity) && x.cls !== "Staff")
      .filter(x => { const k = [x.datetime, x.name, x.cls, x.unit, x.section, x.activity, x.score, x.total, x.time].join("|"); if (seen.has(k)) return false; seen.add(k); return true; });
  }
  const subj = x => /^English/.test(x.section) ? "English" : /^Health/.test(x.section) ? "Health" : /^Arts/.test(x.section) ? "Arts" : "Maths";
  const people = {};
  GAME_ROWS.filter(x => lbClass === "all" || x.cls === lbClass).forEach(x => {
    const k = keyOf(x); const p = people[k] || (people[k] = { name: x.name, cls: x.cls, points: 0, answers: 0, by: {} });
    const pts = Math.min(Number(x.score) || 0, 300 * (Number(x.total) || 0) + 500);
    p.points += pts; p.answers += Number(x.total) || 0; p.by[subj(x)] = (p.by[subj(x)] || 0) + pts;
  });
  const list = Object.values(people).sort((a, b) => b.points - a.points || b.answers - a.answers);
  const nf = n => Number(n || 0).toLocaleString("en-US");
  view.innerHTML = `<h2>🎮 Games (all sites)</h2>` + (list.length ? podium(list, p => `${nf(p.points)} pts`) +
    `<table class="lb"><tr><th>#</th><th>Name</th><th>Class</th><th>Game points</th><th>Answers</th><th>Where</th></tr>
    ${list.map((p, i) => `<tr><td class="medal">${medal(i)}</td><td>${esc(p.name)}</td><td>${esc(p.cls)}</td><td>${nf(p.points)}</td><td>${nf(p.answers)}</td><td class="small">${Object.keys(p.by).map(k => `${k} ${nf(p.by[k])}`).join(", ")}</td></tr>`).join("")}</table>`
    : `<p>No game points yet.</p>`);
}

function render() {
  boardBar();
  if (lbBoard === "games") {
    document.getElementById("lbClass").innerHTML = ["all", ...CLASSES].map(c => `<button data-c="${c}" class="${lbClass === c ? "on" : ""}">${c === "all" ? "All classes" : c}</button>`).join("");
    document.querySelectorAll("#lbClass button").forEach(b => b.onclick = () => { lbClass = b.dataset.c; render(); });
    renderGames(); return;
  }
  const units = UNITS.filter(u => u.ready && u.id !== "review");
  document.getElementById("lbUnits").innerHTML =
    `<button data-u="all" class="${lbTab === "all" ? "on" : ""}">🌟 Overall</button>` +
    units.map(u => `<button data-u="${u.id}" class="${lbTab === u.id ? "on" : ""}">Unit ${Number(u.id)}</button>`).join("");
  document.getElementById("lbClass").innerHTML = ["all", ...CLASSES].map(c =>
    `<button data-c="${c}" class="${lbClass === c ? "on" : ""}">${c === "all" ? "All classes" : c}</button>`).join("");
  document.querySelectorAll("#lbUnits button").forEach(b => b.onclick = () => { lbTab = b.dataset.u; render(); });
  document.querySelectorAll("#lbClass button").forEach(b => b.onclick = () => { lbClass = b.dataset.c; render(); });

  const rows = ROWS.filter(r => lbClass === "all" || r.cls === lbClass);
  const note = LIVE ? "" : `<p class="pill">📱 Showing results from <b>this device only</b>. The whole-class leaderboard switches on when T. Roy connects the Google Sheet.</p>`;
  let html = note;
  if (lbTab === "all") {
    const list = overall(rows);
    html += `<h2>🌟 Overall: Unit Tests</h2>` + (list.length ? podium(list, p => `${p.points} pts`) +
      `<table class="lb"><tr><th>#</th><th>Name</th><th>Class</th><th>Test points</th><th>Tries</th></tr>
      ${list.map((p, i) => `<tr class="${isMe(p) ? "me" : ""}"><td class="medal">${medal(i)}</td><td>${esc(p.name)}</td><td>${esc(p.cls)}</td><td>${p.points}</td><td>${p.tests}</td></tr>`).join("")}</table>`
      : `<p>No Unit Tests yet. Be the first! 🚀</p>`);
  } else {
    const u = UNITS.find(x => x.id === lbTab);
    const list = forUnit(rows, lbTab);
    html += `<h2>Unit ${Number(lbTab)}: ${esc(u ? u.title : "")}</h2>` + (list.length ? podium(list, p => `${p.score}/${p.total} · ${fmtT(p.time)}`) +
      `<table class="lb"><tr><th>#</th><th>Name</th><th>Class</th><th>Best score</th><th>Time</th></tr>
      ${list.map((p, i) => `<tr class="${isMe(p) ? "me" : ""}"><td class="medal">${medal(i)}</td><td>${esc(p.name)}</td><td>${esc(p.cls)}</td><td>${p.score} / ${p.total}</td><td>${fmtT(p.time)}</td></tr>`).join("")}</table>`
      : `<p>No one has taken this Unit Test yet. <a href="unit.html?u=${lbTab}#m=test">Be the first! 🚀</a></p>`);
  }
  document.getElementById("lbView").innerHTML = html;
}

function fmtT(sec) { const m = Math.floor(sec / 60), s = sec % 60; return `${m}:${String(s).padStart(2, "0")}`; }

askName(false);
if (isTeacher()) loadRows().then(r => { const seen = new Set(); ROWS = r.filter(x => { const k = [x.datetime, x.name, x.cls, x.unit, x.section, x.score, x.total, x.time].join("|"); if (seen.has(k)) return false; seen.add(k); return true; }); render(); });
else {
  // Students never see each other's scores: only teachers and staff can open the leaderboard.
  document.getElementById("lbUnits").innerHTML = ""; document.getElementById("lbClass").innerHTML = "";
  document.getElementById("lbView").innerHTML = `<p>🔒 The leaderboard is for teachers only.<span class="th" lang="th">กระดานคะแนนสำหรับคุณครูเท่านั้น</span></p><div class="btnrow"><a class="bigbtn green" href="index.html">⬅ Back to the units</a> <button class="bigbtn dark" id="lbLogin">👩‍🏫 Teacher login</button></div>`;
  document.getElementById("lbLogin").onclick = () => askName(true);
}
function onTeacherLogin() { location.reload(); }
