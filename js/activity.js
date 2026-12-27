// Activity log: only T. Roy can open it. Student logins, staff logins, staff time and use, staff quiz scores.
// Rows come from T. Roy's Google Sheet (the same Scores tab), after the password is checked.
const av = () => document.getElementById("aView");
function lockPage(msg) {
  av().innerHTML = `<div class="panel"><p>🔒 ${msg}</p><div class="btnrow"><button class="bigbtn dark" id="aLogin">👩‍🏫 Teacher login</button></div></div>`;
  document.getElementById("aLogin").onclick = () => askName(true, true);
}
function parseDT(s) {
  const m = String(s).match(/(\d+)\/(\d+)\/(\d+),?\s*(\d+):(\d+)(?::(\d+))?/);
  return m ? new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +(m[6] || 0)) : new Date(0);
}
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = n => String(n).padStart(2, "0");
const fmtDay = d => `${d.getDate()} ${MON[d.getMonth()]}`;
const fmtTm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const fmtDur = s => s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min` : s >= 60 ? `${Math.round(s / 60)} min` : `${s} sec`;

function onTeacherLogin(r) {
  if (r.name !== "T. Roy") { lockPage("This page is for T. Roy only."); return; }
  draw(r.rows || [], r.students || {});
}
async function start() {
  renderStudentBar();
  if (!isRoy() || !teacherPin()) { lockPage("This page is for T. Roy only. Please log in as the teacher."); return; }
  av().innerHTML = `<div class="panel"><p>Loading…</p></div>`;
  const r = await teacherLogin(teacherPin());
  if (!r.ok) { lockPage(r.error || "Please log in again."); return; }
  onTeacherLogin(r);
}

function draw(all, lists) {
  // The same row sent twice (same time, pupil, game and score) counts once. Fixed at the source on 20 Dec 2026.
  const seen = new Set();
  const rows = all.filter(r => { const k = [r.datetime, r.name, r.cls, r.unit, r.section, r.activity, r.score, r.total, r.time].join("|"); if (seen.has(k)) return false; seen.add(k); return true; })
    .map(r => Object.assign({}, r, { d: parseDT(r.datetime) })).sort((a, b) => b.d - a.d);
  const subj = r => /^English/i.test(r.section) ? "English" : /^Health/i.test(r.section) ? "Health" : /^Arts/i.test(r.section) ? "Arts" : "Maths";
  const studentLogins = rows.filter(r => r.activity === "Login" && r.cls !== "Staff");
  const people = new Map(); studentLogins.forEach(r => { const k = r.cls + "|" + r.name; if (!people.has(k)) people.set(k, { name: r.name, cls: r.cls, n: 0, last: r.d, subs: new Set() }); const p = people.get(k); p.n++; p.subs.add(subj(r)); });
  const classes = ["6/1", "6/2", "6/3"];
  const listed = c => (lists[c] || []).map(x => typeof x === "string" ? x : x.name);
  const perClass = classes.map(c => {
    const n = [...people.values()].filter(p => p.cls === c).length, tot = listed(c).length;
    const never = listed(c).filter(nm => !people.has(c + "|" + nm));
    return `<div class="stat"><b>${n}</b>${tot ? ` / ${tot}` : ""}<br><span class="small">Class ${c}</span></div>`;
  }).join("");
  const neverHtml = classes.map(c => { const never = listed(c).filter(nm => !people.has(c + "|" + nm)); return never.length ? `<p class="small"><b>${c} not yet logged in (${never.length}):</b> ${never.map(esc).join(", ")}</p>` : ""; }).join("");

  const staffLogins = rows.filter(r => r.activity === "Staff Login");
  const visits = rows.filter(r => r.activity === "Staff Visit");
  const byDay = new Map();
  visits.forEach(r => { const k = r.name + "|" + fmtDay(r.d); const x = byDay.get(k) || { name: r.name, day: fmtDay(r.d), first: r.d, last: r.d, secs: 0, parts: [] };
    x.secs += r.time; if (r.d < x.first) x.first = r.d; if (r.d > x.last) x.last = r.d;
    String(r.section).replace(/^(Maths|Arts):\s*/, m => { x.site = (x.site ? x.site + "+" : "") + m.replace(/:\s*$/, ""); return ""; }).split(", ").filter(Boolean).forEach(p => { const tag = /^Arts/.test(r.section) ? "Arts " : ""; const v = tag + p; if (!x.parts.includes(v)) x.parts.push(v); });
    byDay.set(k, x); });
  const staffScores = rows.filter(r => /^Staff: /.test(r.activity));

  const tbl = (head, body) => body.length ? `<div class="card-table"><table class="lb"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${body.join("")}</table></div>` : `<p class="small">Nothing yet.</p>`;
  // Game Arcade points (all four sites write to this sheet): class totals, top pupils, most played games
  const subjOf = r => /^English/.test(r.section) ? "English" : /^Health/.test(r.section) ? "Health" : /^Arts/.test(r.section) ? "Arts" : "Maths";
  // Game points only (never Unit Tests). Each saved row is capped like the games: 300 an answer + 500 bonus.
  const games = rows.filter(r => /^Game: /.test(r.activity) && r.cls !== "Staff")
    .map(r => Object.assign({}, r, { score: Math.min(Number(r.score) || 0, 300 * (Number(r.total) || 0) + 500) }));
  const SUBJ = ["Maths", "English", "Health", "Arts"];
  const gClass = classes.map(c => { const g = games.filter(r => r.cls === c); const by = {}; SUBJ.forEach(x => by[x] = 0); g.forEach(r => by[subjOf(r)] += r.score || 0);
    return { c, total: g.reduce((a, r) => a + (r.score || 0), 0), answers: g.reduce((a, r) => a + (r.total || 0), 0), players: new Set(g.map(r => r.name)).size, by }; });
  const gPeople = new Map(); games.forEach(r => { const k = r.cls + "|" + r.name; const p = gPeople.get(k) || { name: r.name, cls: r.cls, pts: 0, ans: 0, last: r.d }; p.pts += r.score || 0; p.ans += r.total || 0; if (r.d > p.last) p.last = r.d; gPeople.set(k, p); });
  // Fair counting (21 Dec 2026): the same rules as the leaderboard (1,000 a day in full, then 1 a right answer).
  if (typeof FairPoints !== "undefined") {
    const fair = FairPoints.games(rows);
    gPeople.forEach(p => { const f = fair[`${String(p.name).trim().toLowerCase()}|${p.cls}`]; if (f) p.pts = f.all; });
    gClass.forEach(x => {
      x.total = Object.values(fair).filter(f => f.cls === x.c).reduce((a, f) => a + f.all, 0);
      SUBJ.forEach(sj => { x.by[sj] = Object.values(FairPoints.games(rows, { subject: sj })).filter(f => f.cls === x.c).reduce((a, f) => a + f.all, 0); });
    });
  }
  const gTop = [...gPeople.values()].sort((a, b) => b.pts - a.pts).slice(0, 15);
  const gModes = new Map(); games.forEach(r => { const k = subjOf(r) + " · " + r.activity.replace(/^Game: /, ""); const m = gModes.get(k) || { k, n: 0, ans: 0 }; m.n++; m.ans += r.total || 0; gModes.set(k, m); });
  const nf = n => Number(n || 0).toLocaleString("en-US");
  const gameHtml = `<div class="panel" style="margin-top:14px"><h2>🎮 Games leaderboard (all sites)</h2>
      <p class="small">Points pupils earned in the Game Arcade on the Maths, English, Health and Arts sites. Typed answers earn the most. About 100 points the first time a question is right, about 10 when it comes again, and only 1,000 a day count in full (then 1 a right answer). All time here; the 🏅 Leaderboards page has This month. Game points are kept apart from the 📚 Academic leaderboard.</p>
      <div class="statrow">${gClass.map(x => `<div class="stat"><b>${nf(x.total)}</b><br><span class="small">Class ${x.c} · ${x.players} players · ${nf(x.answers)} answers</span></div>`).join("")}</div>
      ${tbl(["Class", ...SUBJ], gClass.map(x => `<tr><td>${x.c}</td>${SUBJ.map(s => `<td>${nf(x.by[s])}</td>`).join("")}</tr>`))}
      <h3>Top players (games)</h3>
      ${tbl(["#", "Name", "Class", "Points", "Answers", "Last played"], gTop.map((p, i) => `<tr><td>${["🥇", "🥈", "🥉"][i] || i + 1}</td><td>${esc(p.name)}</td><td>${esc(p.cls)}</td><td>${nf(p.pts)}</td><td>${nf(p.ans)}</td><td>${fmtDay(p.last)}</td></tr>`))}
      <h3>Most played games</h3>
      ${tbl(["Game", "Times saved", "Answers"], [...gModes.values()].sort((a, b) => b.ans - a.ans).slice(0, 12).map(m => `<tr><td>${esc(m.k)}</td><td>${m.n}</td><td>${nf(m.ans)}</td></tr>`))}
    </div>`;
  av().innerHTML = `
    <div class="panel"><h2>👩‍🎓 Students who have logged in</h2>
      <div class="statrow"><div class="stat"><b>${people.size}</b><br><span class="small">students (all classes)</span></div>${perClass}</div>
      ${neverHtml}
      <p class="small">Last recorded pupil visit: <b>${studentLogins.length ? fmtDay(studentLogins[0].d) + " " + fmtTm(studentLogins[0].d) : "None yet"}</b> · Bangkok time. A visit is recorded when a pupil returns after a break; it is not a count of every page click.</p>
      <button class="linkbtn" id="refreshActivity" onclick="location.reload()">↻ Refresh activity log</button>
      <h3>Recorded pupil visits (newest first)</h3>
      ${tbl(["Date", "Time", "Name", "Class", "Site"], studentLogins.slice(0, 300).map(r => `<tr><td>${fmtDay(r.d)}</td><td>${fmtTm(r.d)}</td><td>${esc(r.name)}</td><td>${esc(r.cls)}</td><td>${subj(r)}</td></tr>`))}
    </div>
    ${gameHtml}
    <div class="panel" style="margin-top:14px"><h2>👩‍🏫 Staff: time on the site and what they used</h2>
      ${tbl(["Day", "Name", "First seen", "Last seen", "Time on site", "Used"], [...byDay.values()].sort((a, b) => b.last - a.last).map(x => `<tr><td>${x.day}</td><td>${esc(x.name)}</td><td>${fmtTm(x.first)}</td><td>${fmtTm(x.last)}</td><td>${fmtDur(x.secs)}</td><td>${esc(x.parts.join(", "))}</td></tr>`))}
      <h3>Staff logins</h3>
      ${tbl(["Date", "Time", "Name", "Site"], staffLogins.slice(0, 200).map(r => `<tr><td>${fmtDay(r.d)}</td><td>${fmtTm(r.d)}</td><td>${esc(r.name)}</td><td>${subj(r)}</td></tr>`))}
    </div>
    <div class="panel" style="margin-top:14px"><h2>📝 Staff quiz and test scores</h2>
      ${tbl(["Date", "Name", "Unit", "Activity", "Score"], staffScores.slice(0, 200).map(r => `<tr><td>${fmtDay(r.d)} ${fmtTm(r.d)}</td><td>${esc(r.name)}</td><td>${esc(r.unit)}</td><td>${esc(r.activity.replace(/^Staff: /, ""))}</td><td>${r.score}/${r.total}</td></tr>`))}
    </div>
    <p class="small" style="margin-top:10px">Times are the time on the device that sent them. "Time on site" counts only the time the page was open and on screen.</p>`;
}
start();
