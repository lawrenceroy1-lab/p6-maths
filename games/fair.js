// Fair points for all 7 sites (T. Roy, 21 Dec 2026).
// One set of rules, used by every class site and every tutoring page, for two leaderboards that are never added together:
//   📚 Academic (learning points): every answer place in lessons, modules, exercises, quizzes and Unit Tests.
//   🎮 Games (game points): the shared Game Arcade.
// The ideas come from the best-known school point systems:
//   - Quizlet / Duolingo: a question pays the FIRST time you get it right (mastery), so replaying can't farm points.
//   - Kahoot / Blooket: about 100 for a right answer in a game, much less for one you have already answered.
//   - Duolingo leagues: the leaderboard starts again at 0 every Monday, so a late starter can win this week.
//   - Prodigy / Blooket daily limits: only 1,000 game points a day count in full, then 1 point a right answer.
//   - Steam / Khan Academy: all-time points are still kept (teacher view and "My points"), they just don't decide the week.
// Everything is worked out from the raw rows, so old rows are recounted fairly with the same rules (no data is changed).
const FairPoints = (() => {
  const RULES = { ITEM: 10, TEST_MAX: 200, GROUP_MAX: 300, DAY_FULL: 1000, AFTER_CAP: 1 };

  // ---------- dates: everything in Thai time, weeks start on Monday ----------
  const pad = n => (n < 10 ? "0" : "") + n;
  function parts(v) {
    if (v instanceof Date) v = v.toISOString();
    const s = String(v == null ? "" : v).trim();
    let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s*(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(s);         // 21/12/2026, 13:05:53 (en-GB)
    if (m) return { y: +m[3], m: +m[2], d: +m[1], H: +m[4], M: +m[5], S: +(m[6] || 0) };
    m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?/.exec(s);
    if (m) {
      if (m[8]) {                                   // a real moment (ISO with a zone): show it in Thai time
        const t = new Date(s); if (isNaN(t)) return null;
        const b = new Date(t.getTime() + 7 * 3600000);
        return { y: b.getUTCFullYear(), m: b.getUTCMonth() + 1, d: b.getUTCDate(), H: b.getUTCHours(), M: b.getUTCMinutes(), S: b.getUTCSeconds() };
      }
      return { y: +m[1], m: +m[2], d: +m[3], H: +m[4], M: +m[5], S: +(m[6] || 0) };
    }
    m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (m) return { y: +m[1], m: +m[2], d: +m[3], H: 0, M: 0, S: 0 };
    return null;
  }
  const dayOf = p => p ? `${p.y}-${pad(p.m)}-${pad(p.d)}` : "";
  const sortKey = p => p ? `${dayOf(p)} ${pad(p.H)}:${pad(p.M)}:${pad(p.S)}` : "";
  function nowParts() {                             // today's date in Thai time, whatever the device clock zone
    const b = new Date(Date.now() + 7 * 3600000);
    return { y: b.getUTCFullYear(), m: b.getUTCMonth() + 1, d: b.getUTCDate(), H: b.getUTCHours(), M: b.getUTCMinutes(), S: b.getUTCSeconds() };
  }
  const today = () => dayOf(nowParts());
  function weekOf(day) {                            // the Monday of that day's week, "2026-12-21"
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day || ""); if (!m) return "";
    const t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7));
    return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
  }
  function addDays(day, n) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day); const t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + n)); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; }
  const thisWeek = () => weekOf(today());
  const lastWeek = () => addDays(thisWeek(), -7);

  // ---------- which rows count where ----------
  const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
  const keyOf = r => `${String(r.name || "").trim().toLowerCase()}|${String(r.cls || "").trim()}`;
  const isGame = r => /^Game: /.test(String(r.activity || ""));
  const NOT_ANSWERS = /^(Login|Staff|Did you understand|Understood|⏱|Time on|Teacher said yes|School homework done|Words sheet|Wrong ones again)/i;
  function isStaff(r) { return String(r.cls || "") === "Staff" || /^Staff/.test(String(r.activity || "")) || /^(T\. Roy|Roy|LAWRENCE)/i.test(String(r.name || "")); }
  function isAcademic(r) {
    const a = String(r.activity || "");
    if (!a || isGame(r) || isStaff(r) || NOT_ANSWERS.test(a)) return false;
    return num(r.total) > 0;
  }
  function subjectOf(r) {
    const s = String(r.section || ""), u = String(r.unit || "");
    if (/^English/i.test(s) || /^Eng /i.test(u)) return "English";
    if (/^Health/i.test(s)) return "Health";
    if (/^Arts/i.test(s)) return "Arts";
    if (/^tutoring/i.test(String(r.cls || ""))) return "Tutoring";
    return "Maths";
  }
  // points one academic row is worth (only the best row of each item counts, see academic())
  function academicPoints(r) {
    const t = num(r.total), s = Math.max(0, Math.min(num(r.score), t));
    if (!t) return 0;
    if (r.activity === "Unit Test") return Math.round(s / t * 20) * 10;                         // up to 200 a unit, same for everyone
    if (/\(mastery\)$/.test(String(r.section || ""))) return Math.min(s, t);                     // already points, capped by the question bank
    return Math.min(s * RULES.ITEM, RULES.GROUP_MAX);                                            // 10 a right answer, best try only
  }
  // one "item" = one thing that can only pay once: a Unit Test, a quiz, a game in a lesson, a practice bank, a quick question
  function itemOf(r) {
    const a = String(r.activity || "");
    if (a === "Unit Test") return `${subjectOf(r)}|${r.unit}|Unit Test`;
    if (a === "Practice") return `${subjectOf(r)}|${r.unit}|Practice`;
    return `${subjectOf(r)}|${r.unit}|${r.section}|${a}${r.item ? "|" + r.item : ""}`;
  }

  // Three boards, never added together (Lawrence, 25 Dec 2026): 📝 Unit Tests (strict, same for everyone),
  // ✏️ Practice (everything else you learn with: practice, quizzes, lesson activities) and 🎮 Games.
  const isTest = r => String(r.activity || "") === "Unit Test";
  // ---------- Academic: best try per item; this week = what you improved this week ----------
  function academic(rows, opts) {
    opts = opts || {};
    const wk = opts.week || thisWeek(), nextWk = addDays(wk, 7);
    const list = rows.filter(isAcademic).filter(r => !opts.kind || (opts.kind === "test") === isTest(r)).filter(r => !opts.subject || opts.subject === "all" || subjectOf(r) === opts.subject)
      .map(r => ({ r, p: parts(r.datetime || r.time) || (opts.undated ? { y: 2000, m: 1, d: 1, H: 0, M: 0, S: 0 } : null) })).filter(x => x.p).sort((a, b) => sortKey(a.p) < sortKey(b.p) ? -1 : 1);
    const people = {}, best = {};
    for (const { r, p } of list) {
      const day = dayOf(p); if (day >= nextWk) continue;                 // looking back at an older week: ignore later rows
      const k = keyOf(r), item = k + "#" + itemOf(r), pts = academicPoints(r);
      const P = people[k] || (people[k] = { name: String(r.name).trim(), cls: r.cls, all: 0, week: 0, items: 0, tries: 0, weekTries: 0, by: {} });
      const b = best[item] || (best[item] = { now: 0, before: 0 });
      P.tries++; if (day >= wk) P.weekTries++;
      if (pts > b.now) {
        const gain = pts - b.now;
        if (!b.now) P.items++;
        P.all += gain; b.now = pts;
        if (day >= wk) P.week += gain;                                    // only the part you improved this week
        const sj = subjectOf(r); P.by[sj] = (P.by[sj] || 0) + gain;
      }
    }
    return people;
  }

  // ---------- Games: 1,000 a day in full, then 1 a right answer; weeks start again on Monday ----------
  function countDay(rowsOfDay) {          // rows of one pupil on one day, in time order
    let run = 0, counted = 0, answers = 0;
    for (const r of rowsOfDay) {
      const ans = Math.max(0, num(r.total));
      const raw = Math.max(0, Math.min(num(r.score), 300 * ans + 500));
      const room = Math.max(0, RULES.DAY_FULL - run);
      const c = raw <= room ? raw : room + Math.min(raw - room, ans * RULES.AFTER_CAP);
      run += c; counted += c; answers += ans;
    }
    return { counted, answers };
  }
  function games(rows, opts) {
    opts = opts || {};
    const wk = opts.week || thisWeek(), nextWk = addDays(wk, 7);
    const byPD = {};
    rows.filter(r => isGame(r) && !isStaff(r)).filter(r => !opts.subject || opts.subject === "all" || subjectOf(r) === opts.subject).forEach(r => {
      const p = parts(r.datetime || r.time); if (!p) return;
      const day = dayOf(p); if (day >= nextWk) return;
      const k = keyOf(r) + "#" + day;
      (byPD[k] || (byPD[k] = { r, day, rows: [] })).rows.push({ ...r, _s: sortKey(p) });
    });
    const people = {};
    Object.values(byPD).forEach(g => {
      g.rows.sort((a, b) => a._s < b._s ? -1 : 1);
      const k = keyOf(g.r), c = countDay(g.rows);
      const P = people[k] || (people[k] = { name: String(g.r.name).trim(), cls: g.r.cls, all: 0, week: 0, answers: 0, weekAnswers: 0, days: 0, weekDays: 0, raw: 0 });
      P.all += c.counted; P.answers += c.answers; P.days++;
      g.rows.forEach(x => P.raw += Math.max(0, num(x.score)));
      if (g.day >= wk) { P.week += c.counted; P.weekAnswers += c.answers; P.weekDays++; }
    });
    return people;
  }

  // ---------- on the pupil's device ----------
  const ls = { get: (k, f) => { try { const v = localStorage.getItem(k); return v === null ? f : JSON.parse(v); } catch (e) { return f; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const st = () => (typeof store !== "undefined" && store && store.get) ? store : ls;
  let ME = null;
  function setMe(k) { ME = k; }
  function me() { if (ME) return ME; const s = (typeof getStudent === "function") ? getStudent() : null; return s ? `${String(s.name).toLowerCase()}|${s.cls}` : "guest"; }
  // Games call this for every award. It returns the points that really count (daily limit) and remembers today's total.
  function gameAward(n, answers) {
    n = Math.max(0, Math.round(n) || 0);
    const key = "fairGame_" + me(), L = st().get(key, null) || { d: {}, a: {} };
    L.d = L.d || {}; L.a = L.a || {};
    const d = today(), used = L.d[d] || 0, room = Math.max(0, RULES.DAY_FULL - used);
    let give = n <= room ? n : room + (answers ? Math.min(n - room, answers * RULES.AFTER_CAP) : 0);
    L.d[d] = used + give; L.a[d] = (L.a[d] || 0) + (answers || 0);
    // only the last 70 days are kept day by day; older days are folded into L.old, so All time never drops (25 Dec 2026)
    const days = Object.keys(L.d).sort(); while (days.length > 70) { const x = days.shift(); L.old = (L.old || 0) + (L.d[x] || 0); delete L.d[x]; delete L.a[x]; }
    st().set(key, L);
    return give;
  }
  // A pupil's learning-row history on this device: their own list, plus their rows from the old shared list.
  const histKey = () => "scoreHistory_" + me();
  const sameMe = r => keyOf(r) === me().replace(/^\s+|\s+(?=\|)/g, "");
  function myHistory() {
    const own = st().get(histKey(), []) || [], old = (st().get("scoreHistory", []) || []).filter(r => sameMe(r) && !isGame(r));
    return old.concat(own);
  }
  // Long histories: keep every row that raised an item's best (all that the points need) plus the newest 500 rows.
  function keep(rows) {
    if (rows.length <= 2000) return rows;
    const run = {}, want = new Set();   // every row that raised an item's best, so "this week" stays right too
    rows.forEach((r, n) => { if (!isAcademic(r)) return; const k = keyOf(r) + "#" + itemOf(r), p = academicPoints(r); if (p > (run[k] || 0)) { run[k] = p; want.add(n); } });
    return rows.filter((r, n) => want.has(n) || n >= rows.length - 500);
  }
  function myGames() {
    const L = st().get("fairGame_" + me(), null) || { d: {} };
    const wk = thisWeek(), t = today(); let week = 0, all = L.old || 0;
    Object.keys(L.d || {}).forEach(d => { all += L.d[d]; if (d >= wk) week += L.d[d]; });
    return { today: (L.d || {})[t] || 0, week, all, left: Math.max(0, RULES.DAY_FULL - ((L.d || {})[t] || 0)) };
  }
  // Practice banks: the best points this pupil ever got on each question (typed 10, hint 7, choices 5, shown 0).
  function mastery(site, unit, id, pts) {
    const key = "fairBest_" + me(), B = st().get(key, {}) || {}, k = `${site}|${unit}|${id}`;
    if ((pts || 0) > (B[k] || 0)) { B[k] = pts; st().set(key, B); }
  }
  function masteryRow(site, unit, ids, extra) {
    const B = st().get("fairBest_" + me(), {}) || {};
    const score = ids.reduce((a, id) => a + Math.min(RULES.ITEM, B[`${site}|${unit}|${id}`] || 0), 0);
    return Object.assign({ unit, section: "Whole unit (mastery)", activity: "Practice", score, total: ids.length * RULES.ITEM, time: 0 }, extra || {});
  }

  // ---------- words (English with Thai or Chinese underneath) ----------
  let LANG_SET = null, ON_SET = null;               // a page without the games (a tutoring home page) can set these
  function setLang(code, onFn) { LANG_SET = code; ON_SET = onFn || null; }
  const LANG = () => LANG_SET || (window.GAME_LANG === "zh" ? "zh" : "th");
  const langOn = () => ON_SET ? ON_SET() : (typeof GameLang !== "undefined") ? GameLang.on() : (typeof thaiOn === "function" ? thaiOn() : true);
  const e_ = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function W(en, th, zh) { const o = LANG() === "zh" ? zh : th; return langOn() && o ? `${en}<span class="fp-2" lang="${LANG()}">${o}</span>` : en; }
  const fmt = n => Math.round(n || 0).toLocaleString("en-US");

  function css() {
    if (document.getElementById("fpCss")) return;
    const s = document.createElement("style"); s.id = "fpCss";
    s.textContent = `.fp-card{background:#fff;border:1px solid #e3e8ef;border-radius:16px;padding:14px 16px;margin:12px 0;color:#1d2939}
.fp-card h2,.fp-card h3{margin:.2em 0 .5em}.fp-2{display:block;font-size:.9em;color:#475467;font-weight:600}
.fp-rules{margin:.3em 0 .8em 1.2em;padding:0}.fp-rules li{margin:.35em 0}
.fp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:8px 0}
.fp-box{background:#f5f8ff;border-radius:12px;padding:10px 12px}.fp-box b{display:block;font-size:1.6em;color:#1d4ed8}.fp-box small{color:#475467;font-weight:700}
.fp-bar{height:10px;background:#e3e8ef;border-radius:6px;overflow:hidden;margin-top:6px}.fp-bar i{display:block;height:100%;background:#16a34a}
.fp-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.fp-tabs button{border:1px solid #cfd8e3;background:#fff;border-radius:999px;padding:7px 14px;font:inherit;font-weight:700;cursor:pointer;color:#1d2939}
.fp-tabs button.on{background:#1d4ed8;color:#fff;border-color:#1d4ed8}.fp-note{color:#475467;font-size:.95em}
details.fp-how{margin:10px 0}details.fp-how summary{cursor:pointer;font-weight:800}`;
    document.head.appendChild(s);
  }

  // "How points work", short enough for a Grade 6 pupil. solo = a tutoring page (no class leaderboard).
  function explain(solo) {
    css();
    return `<div class="fp-card fp-how-card"><h3>⭐ ${W("How points work", "คะแนนคิดอย่างไร", "分数怎么算")}</h3>
      <h4>📚 ${W("Learning points", "คะแนนการเรียน", "学习分")}</h4>
      <ol class="fp-rules">
        <li>${W("Each question gives 10 points the first time you get it right.", "แต่ละข้อได้ 10 คะแนน ในครั้งแรกที่ตอบถูก", "每道题第一次答对得 10 分。")}</li>
        <li>${W("Doing the same question again is great practice, but it adds no more points.", "ทำข้อเดิมซ้ำเป็นการฝึกที่ดี แต่ไม่ได้คะแนนเพิ่ม", "再做同一道题是很好的练习，但不会再加分。")}</li>
        <li>${W("Quizzes and tests: only your best try counts. A better try raises your score. It never adds on top.", "แบบทดสอบและการสอบ: นับเฉพาะครั้งที่ดีที่สุด ทำได้ดีขึ้นคะแนนก็ขึ้น แต่ไม่บวกซ้ำ", "小测和测试：只算你最好的一次。考得更好分数会提高，但不会叠加。")}</li>
        <li>${W("Type the answer yourself for full points. A hint or the choices give fewer. After Show answer: 0.", "พิมพ์คำตอบเองได้คะแนนเต็ม ใช้คำใบ้หรือดูตัวเลือกได้น้อยลง ดูคำตอบแล้วได้ 0", "自己打字回答得满分。用提示或看选项得分少一些。看了答案得 0 分。")}</li>
      </ol>
      <h4>🎮 ${W("Game points", "คะแนนเกม", "游戏分")}</h4>
      <ol class="fp-rules">
        <li>${W("About 100 points for a right answer the first time. About 10 when the same question comes again.", "ตอบถูกครั้งแรกได้ประมาณ 100 คะแนน ถ้าเจอข้อเดิมอีกได้ประมาณ 10", "第一次答对约得 100 分。同一道题再答对约得 10 分。")}</li>
        <li>${W("Up to 1,000 game points a day count in full. After that, each right answer gives 1 point. Keep playing for fun!", "แต่ละวันนับคะแนนเกมเต็มได้ถึง 1,000 คะแนน หลังจากนั้นตอบถูกได้ข้อละ 1 คะแนน เล่นต่อเพื่อความสนุกได้เลย!", "每天最多 1,000 游戏分按全额计算。之后每答对一题得 1 分。继续开心玩吧！")}</li>
        <li>${W("Unit Test points, Practice points and Game points each have their own leaderboard. They are never added together.", "คะแนนสอบท้ายบท คะแนนฝึกทำ และคะแนนเกม มีกระดานคะแนนแยกกัน ไม่นำมารวมกัน", "单元测试分、练习分和游戏分各有自己的排行榜，永远不加在一起。")}</li>
      </ol>
      <h4>🤝 ${W("Fair for everyone", "ยุติธรรมกับทุกคน", "对每个人都公平")}</h4>
      <ol class="fp-rules">
        ${solo
          ? `<li>${W("Every Monday your weekly points start again at 0. Try to beat last week!", "ทุกวันจันทร์ คะแนนประจำสัปดาห์เริ่มใหม่ที่ 0 ลองทำให้ดีกว่าสัปดาห์ที่แล้ว!", "每个星期一，你的本周分数从 0 重新开始。试着超过上周的自己！")}</li>`
          : `<li>${W("Every Monday the leaderboards start again at 0, so anyone can win this week.", "ทุกวันจันทร์ กระดานคะแนนเริ่มใหม่ที่ 0 ใครก็ชนะสัปดาห์นี้ได้", "每个星期一排行榜从 0 重新开始，所以这周谁都可以赢。")}</li>`}
        <li>${W("Your all-time points are kept too. Everyone has the same questions, so everyone can reach the top.", "คะแนนสะสมทั้งหมดยังเก็บไว้ ทุกคนมีคำถามชุดเดียวกัน ทุกคนจึงไปถึงจุดสูงสุดได้", "你的总分也会保存。大家的题目都一样，所以每个人都能拿到最高分。")}</li>
      </ol></div>`;
  }

  // "My points" for the pupil on this device: this week and all time, both boards.
  function myCard(acRows) {
    css();
    const g = myGames();
    const mk = me().replace(/^\s+|\s+(?=\|)/g, "");
    const mineRows = acRows ? acRows.filter(sameMe) : null;   // this pupil only, never someone else on a shared device
    const T = mineRows ? (academic(mineRows, { kind: "test" })[mk] || { week: 0, all: 0 }) : null;
    const A = mineRows ? (academic(mineRows, { kind: "practice" })[mk] || { week: 0, all: 0 }) : null;
    const pct = Math.min(100, Math.round(g.today / RULES.DAY_FULL * 100));
    return `<div class="fp-card"><h3>🙋 ${W("My points", "คะแนนของฉัน", "我的分数")}</h3><div class="fp-grid">
      ${T ? `<div class="fp-box"><small>📝 ${W("Unit Test points this week", "คะแนนสอบท้ายบทสัปดาห์นี้", "本周单元测试分")}</small><b>${fmt(T.week)}</b><small>${W("All time", "ทั้งหมด", "总共")}: ${fmt(T.all)}</small></div>` : ""}
      ${A ? `<div class="fp-box"><small>✏️ ${W("Practice points this week", "คะแนนฝึกทำสัปดาห์นี้", "本周练习分")}</small><b>${fmt(A.week)}</b><small>${W("All time", "ทั้งหมด", "总共")}: ${fmt(A.all)}</small></div>` : ""}
      <div class="fp-box"><small>🎮 ${W("Game points this week", "คะแนนเกมสัปดาห์นี้", "本周游戏分")}</small><b>${fmt(g.week)}</b><small>${W("All time", "ทั้งหมด", "总共")}: ${fmt(g.all)}</small></div>
      <div class="fp-box"><small>📅 ${W("Today's full game points", "คะแนนเกมเต็มวันนี้", "今天的全额游戏分")}</small><b>${fmt(Math.min(g.today, RULES.DAY_FULL))} / 1,000</b><div class="fp-bar"><i style="width:${pct}%"></i></div></div>
    </div><p class="fp-note">${W("Saved on this device only, so another phone or computer shows its own points. The class leaderboard comes from the shared score sheet. A new week starts every Monday.", "เก็บไว้ในเครื่องนี้เท่านั้น เครื่องอื่นจะแสดงคะแนนของเครื่องนั้นเอง กระดานคะแนนของห้องคิดจากตารางคะแนนรวมของครู สัปดาห์ใหม่เริ่มทุกวันจันทร์", "只保存在这台设备上，别的手机或电脑会显示它自己的分数。班级排行榜来自老师的共享成绩表。每个星期一开始新的一周。")}</p></div>`;
  }

  // ---------- the teacher's leaderboard (school sites) ----------
  function board(el, rows, opts) {
    css();
    opts = opts || {};
    const S = { b: opts.board === "games" ? "games" : opts.board === "practice" ? "practice" : "tests", per: "week", cls: "all", subj: opts.subject || "all" };
    const NAME = { tests: "📝 Unit Tests", practice: "✏️ Practice", games: "🎮 Games" };
    const pupil = !!opts.pupil, mine = me();
    const undated = rows.length && rows.every(r => !parts(r.datetime || r.time));   // the public list has no dates: all time only
    if (undated) S.per = "all";
    const classes = opts.classes || ["6/1", "6/2", "6/3"];
    const seen = new Set();
    rows = rows.filter(x => { const k = [x.datetime, x.name, x.cls, x.unit, x.section, x.activity, x.score, x.total, x.time].join("|"); if (seen.has(k)) return false; seen.add(k); return true; });
    const subjects = ["all", "Maths", "Arts", "English", "Health"];
    const tabs = (id, list, cur, label) => `<div class="fp-tabs" id="${id}">${list.map(v => `<button data-v="${v}" class="${v === cur ? "on" : ""}">${label(v)}</button>`).join("")}</div>`;
    const medal = i => ["🥇", "🥈", "🥉"][i] || i + 1;
    const wkName = w => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(w); const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]; return m ? `${+m[3]} ${M[+m[2] - 1]}` : w; };
    function render() {
      const wk = S.per === "last" ? lastWeek() : thisWeek();
      const o = { week: wk, subject: S.subj, undated };
      const ppl = S.b === "games" ? games(rows, o) : academic(rows, Object.assign({ kind: S.b === "tests" ? "test" : "practice" }, o));
      const field = S.per === "all" ? "all" : "week";
      let list = Object.values(ppl).filter(p => (S.cls === "all" || p.cls === S.cls) && classes.includes(p.cls));
      list = list.filter(p => p[field] > 0).sort((a, b) => b[field] - a[field] || (S.b === "games" ? a.weekAnswers - b.weekAnswers : a.tries - b.tries) || a.name.localeCompare(b.name));
      const perLabel = S.per === "all" ? "All time" : S.per === "last" ? `Last week (from Mon ${wkName(wk)})` : `This week (from Mon ${wkName(wk)})`;
      const head = S.b === "games"
        ? `<tr><th>#</th><th>Name</th><th>Class</th><th>Game points</th><th>Right answers</th><th>Days played</th></tr>`
        : S.b === "tests" ? `<tr><th>#</th><th>Name</th><th>Class</th><th>Unit Test points</th><th>Units tested</th><th>Tries</th></tr>`
        : `<tr><th>#</th><th>Name</th><th>Class</th><th>Practice points</th><th>Things done</th><th>Tries</th></tr>`;
      const row = (p, i) => S.b === "games"
        ? `<tr><td class="medal">${medal(i)}</td><td>${e_(p.name)}</td><td>${e_(p.cls)}</td><td><b>${fmt(p[field])}</b></td><td>${fmt(S.per === "all" ? p.answers : p.weekAnswers)}</td><td>${S.per === "all" ? p.days : p.weekDays}</td></tr>`
        : `<tr class="${keyOf(p) === mine ? "me" : ""}"><td class="medal">${medal(i)}</td><td>${e_(p.name)}</td><td>${e_(p.cls)}</td><td><b>${fmt(p[field])}</b></td><td>${p.items}</td><td>${S.per === "all" ? p.tries : p.weekTries}</td></tr>`;
      const top = list.slice(0, 3), order = [top[1], top[0], top[2]];
      const podium = top.length ? `<div class="podium">${order.map((p, k) => p ? `<div class="${["p2", "p1", "p3"][k]}"><div class="medal">${["🥈", "🥇", "🥉"][k]}</div><div class="nm">${e_(p.name)}</div><div class="sc">${e_(p.cls)}<br>${fmt(p[field])} pts</div></div>` : "<div></div>").join("")}</div>` : "";
      el.innerHTML =
        (pupil ? "" : tabs("fpB", ["tests", "practice", "games"], S.b, v => NAME[v])) +
        (undated ? "" : tabs("fpP", ["week", "last", "all"], S.per, v => v === "week" ? "📅 This week" : v === "last" ? "⏮ Last week" : "♾️ All time")) +
        tabs("fpC", ["all", ...classes], S.cls, v => v === "all" ? "All classes" : v) +
        (pupil ? "" : tabs("fpS", subjects, S.subj, v => v === "all" ? "All subjects" : v)) +
        `<h2>${NAME[S.b]}: ${e_(undated ? "best try each" : perLabel)}</h2>` +
        (list.length ? podium + `<table class="lb">${head}${list.map(row).join("")}</table>`
          : `<p>${S.per === "week" ? "A fresh week: everyone starts at 0. The first right answer puts you on the board! 🚀" : "No points here yet."}</p>`) +
        `<p class="fp-note">${S.b === "games"
          ? "Game points: about 100 for a new right answer, about 10 for a repeat. Only 1,000 a day count in full, then 1 a right answer. Never added to learning points."
          : S.b === "tests" ? "Unit Test points: strict, the same for everyone. Score out of 20 x 10, up to 200 a unit, best try only. Never mixed with Practice or Games."
          : "Practice points: 10 for each question the first time it is right (a book question's 10 are split across its steps), best try only. Repeats never add. Tries show how hard someone is working. Never mixed with Unit Tests or Games."}
          ${S.per === "all" ? "" : " Every Monday the week starts again at 0."} Worked out from the shared score sheet, so it counts every device.</p>` +
        (pupil ? "" : `<details class="fp-how"><summary>⭐ How points work (show the class)</summary>${explain(false)}</details>`);
      el.querySelectorAll("#fpB button").forEach(b => b.onclick = () => { S.b = b.dataset.v; render(); });
      el.querySelectorAll("#fpP button").forEach(b => b.onclick = () => { S.per = b.dataset.v; render(); });
      el.querySelectorAll("#fpC button").forEach(b => b.onclick = () => { S.cls = b.dataset.v; render(); });
      el.querySelectorAll("#fpS button").forEach(b => b.onclick = () => { S.subj = b.dataset.v; render(); });
    }
    render();
    return { render };
  }

  // ---------- the leaderboard page on a school site (Maths, English, Health) ----------
  // Teacher: both boards, every subject, every class (rows from the teacher login).
  // Pupils: their own points and the rules; where the site allows it (opts.pupilRows), this week's Academic board too.
  async function page(o) {
    css(); o = o || {};
    const view = document.getElementById("lbView"); if (!view) return;
    ["lbUnits", "lbClass", "lbBoard"].forEach(id => { const x = document.getElementById(id); if (x) x.innerHTML = ""; });
    const h = document.querySelector(".unit-head h1"); if (h) h.textContent = "🏅 Leaderboards";
    const f = document.querySelector("p.footer");
    if (f) f.textContent = "Three leaderboards, never added together: 📝 Unit Tests, ✏️ Practice and 🎮 Games. All start again at 0 every Monday, so anyone can win this week.";
    if (typeof isTeacher === "function" && isTeacher()) {
      view.innerHTML = "<p>Loading…</p>";
      const pin = (typeof teacherPin === "function") ? teacherPin() : "";
      let r = { ok: false };
      try { if (pin && typeof teacherLogin === "function") r = await teacherLogin(pin); } catch (e) { }
      if (r && r.ok) { board(view, r.rows || [], { subject: o.subject || "all", board: new URLSearchParams(location.search).get("board") || "tests" }); return; }
      view.innerHTML = `<p>🔒 ${W("Please log in as the teacher again to see the leaderboards.", "กรุณาเข้าสู่ระบบครูอีกครั้งเพื่อดูกระดานคะแนน", "")}</p>`;
      return;
    }
    const hist = myHistory();
    view.innerHTML = myCard(hist) + `<div id="fpPupilBoard"></div>` + explain(false) +
      `<div class="btnrow"><a class="bigbtn green" href="index.html">⬅ ${W("Back to the units", "กลับไปที่หน่วยการเรียน", "")}</a> <button class="bigbtn dark" id="lbLogin">👩‍🏫 Teacher login</button></div>`;
    const lb = document.getElementById("lbLogin"); if (lb && typeof askName === "function") lb.onclick = () => askName(true);
    if (o.pupilRows) {
      try { const rows = await o.pupilRows(); const box = document.getElementById("fpPupilBoard"); if (box && rows && rows.length) board(box, rows, { subject: "all", pupil: true, board: "tests" }); } catch (e) { }
    }
  }

  return { page, RULES, parts, dayOf, today, weekOf, thisWeek, lastWeek, isGame, isAcademic, subjectOf, academicPoints, itemOf,
    academic, isTest, games, countDay, gameAward, myGames, myHistory, keep, histKey, mastery, masteryRow, explain, myCard, board, me, setMe, setLang };
})();
if (typeof module !== "undefined") module.exports = FairPoints;
