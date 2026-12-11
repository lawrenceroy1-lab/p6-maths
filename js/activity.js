// Activity log: only T. Roy can open it. Student logins, staff logins, staff time and use, staff quiz scores.
// Rows come from T. Roy's Google Sheet (the same Scores tab), after the password is checked.
const av = () => document.getElementById("aView");
function lockPage(msg) {
  av().innerHTML = `<div class="panel"><p>🔒 ${msg}</p><div class="btnrow"><button class="bigbtn dark" id="aLogin">👩‍🏫 Teacher login</button></div></div>`;
  document.getElementById("aLogin").onclick = () => askName(true);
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
  const rows = all.map(r => Object.assign({}, r, { d: parseDT(r.datetime) })).sort((a, b) => b.d - a.d);
  const subj = r => /^Arts/.test(r.section) ? "Arts" : "Maths";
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
  av().innerHTML = `
    <div class="panel"><h2>👩‍🎓 Students who have logged in</h2>
      <div class="statrow"><div class="stat"><b>${people.size}</b><br><span class="small">students (all classes)</span></div>${perClass}</div>
      ${neverHtml}
      <h3>Every login (newest first)</h3>
      ${tbl(["Date", "Time", "Name", "Class", "Site"], studentLogins.slice(0, 300).map(r => `<tr><td>${fmtDay(r.d)}</td><td>${fmtTm(r.d)}</td><td>${esc(r.name)}</td><td>${esc(r.cls)}</td><td>${subj(r)}</td></tr>`))}
    </div>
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
