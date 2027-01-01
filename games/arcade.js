// Game Arcade: nonstop point games for every unit (T. Roy, Dec 2026).
// One engine for every class site. Each site gives it a small adapter (js/arcade-data.js) that turns the
// unit's own questions, match pairs and words into "items". Pupils TYPE answers to earn full points.
// Games never end by themselves: pupils keep playing for more points. Points are saved to the Scores tab
// every 10 answers and when the page closes (Activity "Game: <name>", Score = points, Total = answers).
// Fair points (20 Dec 2026): every game pays about 100 points for a right answer (150 at most, a lucky
// chest 300). Each save sends only the points earned since the last save, and is capped:
// at most 300 points per answer and 500 for one bonus, so one game can never run away again.
// Game points are their own rows ("Game: ..."). They are never added to Unit Test scores.
// Small points for repeats (Lawrence, 20 Dec 2026): full points (about 100) the FIRST time a pupil gets a
// question right, then a tenth (about 10) every time after, so replaying one short unit can't make a huge total.
// Counted on the pupil's device, per site, unit and question. The game keeps going.
// Game ideas follow common classroom quiz-game patterns (timed race, treasure chests, falling words,
// match the pairs, learn until you know it). Names, look and sounds are our own.

const Arcade = (() => {
  // ---------- small helpers (work on every site) ----------
  const st = (typeof store !== "undefined") ? store : { get: (k, f) => { try { const v = localStorage.getItem(k); return v === null ? f : JSON.parse(v); } catch (e) { return f; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const thOn = () => GameLang.on();
  const T = (en, th) => GameLang.T(en, th);
  const PH = (en, th) => { const s = thOn() ? GameLang.two(en, th) : ""; return s ? en + " · " + s : en; };
  const e_ = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const mix = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const fmt = n => Math.round(n).toLocaleString("en-US");
  const $ = id => document.getElementById(id);
  const plainText = h => AnswerCheck.plain(h);

  let SITE = null, ROOT = null, UNIT = null, DATA = null, MODE = null, stopMode = null, loadEpoch = 0;

  // ---------- sounds (made in the browser, no files) ----------
  let ac = null;
  function beep(kind) {
    if (st.get("arcadeSound", true) === false) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { right: [660, 880], wrong: [220, 160], coin: [988, 1319], level: [523, 659, 784, 1047], tick: [1200], whoosh: [300, 600] }[kind] || [440];
      notes.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = kind === "wrong" ? "sawtooth" : "triangle"; o.frequency.value = f;
        const t0 = ac.currentTime + i * 0.09;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
        o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + 0.18);
      });
    } catch (err) { /* no sound on this device */ }
  }
  function confetti(n) {
    const box = document.createElement("div"); box.className = "ar-confetti"; box.setAttribute("aria-hidden", "true");
    const cols = ["#0f9d8a", "#7c4dff", "#f08c00", "#e0457b", "#2f80ed", "#f5c518"];
    for (let i = 0; i < (n || 40); i++) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "%"; p.style.background = cols[i % cols.length];
      p.style.animationDelay = (Math.random() * 0.4) + "s"; p.style.transform = `rotate(${Math.random() * 360}deg)`;
      box.appendChild(p);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 2200);
  }

  // ---------- points: this game, my total, ranks ----------
  const who = () => (typeof getStudent === "function" && getStudent()) || null;
  const meKey = () => { const s = who(); return s ? `${String(s.name).toLowerCase()}|${s.cls}` : "guest"; };
  const RANKS = [[0, "🌱", "Rookie", "มือใหม่"], [100, "🧭", "Explorer", "นักสำรวจ"], [500, "⭐", "Star", "ดาวเด่น"], [1500, "🏅", "Champion", "แชมป์"],
    [4000, "🏆", "Legend", "ตำนาน"], [10000, "💎", "Diamond", "เพชร"], [25000, "👑", "Grand Master", "สุดยอดปรมาจารย์"]];
  // caps (see the note at the top)
  const PER_ANSWER_MAX = 300, BONUS_MAX = 500;
  const saveMax = answers => PER_ANSWER_MAX * Math.max(0, answers) + BONUS_MAX;
  // One time on each device: points saved here before 20 Dec 2026 were on the old 10x scale. Divide them by 10.
  try {
    if (!localStorage.getItem("arcadeScale2")) {
      Object.keys(localStorage).forEach(k => {
        if (!/^arcade(Total|Best|Round)_/.test(k)) return;
        const v = st.get(k, null);
        if (typeof v === "number") st.set(k, Math.round(v / 10));
        else if (v && typeof v === "object") { Object.keys(v).forEach(x => { if (typeof v[x] === "number") v[x] = Math.round(v[x] / 10); }); st.set(k, v); }
      });
      localStorage.setItem("arcadeScale2", "1");
    }
  } catch (e) { /* storage off */ }
  function myTotal() { return st.get("arcadeTotal_" + meKey(), 0); }
  function rankOf(p) { let r = RANKS[0], next = null; for (let i = 0; i < RANKS.length; i++) { if (p >= RANKS[i][0]) { r = RANKS[i]; next = RANKS[i + 1] || null; } } return { r, next }; }
  // ---------- small points for repeats: remembers which questions this pupil already scored, on this device ----------
  const REP_STEPS = [1, 0.1];
  let REP = 1;                                     // the multiplier for the next counted points
  function repeatMult(items) {
    const key = "arcadeSeen_" + meKey();
    let seen = st.get(key, null);
    if (!seen || !seen.n) seen = { n: {} };
    let sum = 0;
    items.forEach(it => {
      const k = (SITE ? SITE.tag : "") + "|" + UNIT + "|" + plainText(Array.isArray(it) ? it[0] + "=" + it[1] : it.q).slice(0, 80) + "|" + plainText(Array.isArray(it) ? "" : it.a).slice(0, 40);
      const c = seen.n[k] || 0;
      sum += REP_STEPS[Math.min(c, REP_STEPS.length - 1)];
      seen.n[k] = c + 1;
    });
    st.set(key, seen);
    REP = items.length ? sum / items.length : 1;
    return REP;
  }
  function repeatNote() {
    const fb = document.querySelector(".ar-fb.good");
    if (fb && !fb.querySelector(".ar-rep")) fb.insertAdjacentHTML("beforeend", ` <span class="ar-streak ar-rep">🔁 ${T("Seen before: small points", "เคยตอบข้อนี้แล้ว: ได้คะแนนน้อย")}</span>`);
  }
  function capNote() {
    const fb = document.querySelector(".ar-fb.good");
    if (fb && !fb.querySelector(".ar-cap")) fb.insertAdjacentHTML("beforeend", ` <span class="ar-streak ar-cap">📅 ${T("Today's 1,000 full points are done: 1 point a right answer now. Keep playing!", "ครบ 1,000 คะแนนเต็มของวันนี้แล้ว ตอนนี้ตอบถูกได้ข้อละ 1 คะแนน เล่นต่อได้เลย!")}</span>`);
  }
  const S = { pts: 0, answered: 0, t0: 0, game: 0, gameAnswered: 0 };   // pts/answered = not yet saved; game = this game so far

  function bank() {
    if ((!S.answered && !S.pts) || !MODE) return;
    const s = who();
    const row = { unit: SITE.unitNo(UNIT), section: SITE.tag, activity: ("Game: " + MODE.name).slice(0, 30), score: Math.min(Math.round(S.pts), saveMax(S.answered)), total: S.answered, time: Math.round((Date.now() - S.t0) / 1000) };
    if (s && typeof saveScore === "function") saveScore(row);
    S.pts = 0; S.answered = 0; S.t0 = Date.now();
  }
  // n points; counted = this was an answer (false for a bonus); answers = how many answers it covers (a Pair Rush board)
  function addPoints(n, counted, answers) {
    const a = counted === false ? 0 : Math.max(1, answers || 1);
    if (a && n > 0 && REP < 1) {                    // a question this pupil already scored
      n = n * REP; repeatNote();
      const shown = document.querySelector(".ar-fb.good b"); if (shown) shown.textContent = "+" + fmt(n);
      const met = document.querySelector("#arMet b"); if (met) met.textContent = "+" + fmt(n);
    }
    if (a) REP = 1;
    n = Math.max(0, Math.min(Math.round(n) || 0, a ? PER_ANSWER_MAX * a : BONUS_MAX));
    if (typeof FairPoints !== "undefined") {        // fair daily limit (21 Dec 2026): 1,000 a day in full, then 1 a right answer
      const g = FairPoints.gameAward(n, a);
      if (g < n && a) {
        capNote();
        const shown = document.querySelector(".ar-fb.good b"); if (shown) shown.textContent = "+" + fmt(g);
        const met = document.querySelector("#arMet b"); if (met) met.textContent = "+" + fmt(g);
      }
      n = g;
    }
    S.pts += n; S.game += n;
    if (a) { S.answered += a; S.gameAnswered += a; }
    st.set("arcadeTotal_" + meKey(), myTotal() + n);
    const best = st.get("arcadeBest_" + meKey(), {});
    if (MODE.id !== "accuracy" && (!best[MODE.id] || S.game > best[MODE.id])) { best[MODE.id] = S.game; st.set("arcadeBest_" + meKey(), best); }
    const before = rankOf(myTotal() - n).r, after = rankOf(myTotal()).r;
    if (after !== before) { beep("level"); confetti(80); toast(`${after[1]} ${T("New rank: " + after[2] + "!", "ระดับใหม่: " + after[3])}`); }
    if (S.answered >= 10) bank();
    hud();
    return n;
  }
  function noAnswer() { REP = 1; S.answered++; S.gameAnswered++; if (S.answered >= 10) bank(); hud(); }
  window.addEventListener("pagehide", bank);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") bank(); });

  function toast(html) {
    const t = document.createElement("div"); t.className = "ar-toast"; t.innerHTML = html; document.body.appendChild(t);
    setTimeout(() => t.classList.add("go"), 1800); setTimeout(() => t.remove(), 2500);
  }

  function hud(extra) {
    const h = $("arHud"); if (!h) return;
    if (MODE && MODE.id === "accuracy") {
      h.innerHTML = `<div class="ar-hud-in">${extra || (MODE.hud ? MODE.hud() : "")}</div>`;
      return;
    }
    const { r, next } = rankOf(myTotal());
    const pct = next ? Math.min(100, (myTotal() - r[0]) / (next[0] - r[0]) * 100) : 100;
    h.innerHTML = `<div class="ar-hud-in">
      <span class="ar-chip big">⭐ <b>${fmt(S.game)}</b> <small>${T("this game", "เกมนี้")}</small></span>
      <span class="ar-chip">${r[1]} ${T(r[2], r[3])} · ${fmt(myTotal())} ${T("total", "รวม")}</span>
      ${extra || (MODE && MODE.hud ? MODE.hud() : "")}
      <span class="ar-rankbar" title="Next rank"><i style="width:${pct}%"></i></span></div>`;
  }

  // ---------- one question card: type it (full points), hint (¾), choices (½), show answer (0) ----------
  // done({ ok, factor, how }) is called once.
  function askCard(box, item, o) {
    o = o || {};
    const typed = item.typeable && !o.choicesOnly;
    let tries = 0, finished = false, usedHint = false;
    const wrongs = item.opts.slice(1);
    const opts = mix(item.opts.map((h, k) => ({ h, ok: k === 0 })));
    const L = ["A", "B", "C", "D"];
    box.innerHTML = `<div class="ar-q">
        ${o.top || ""}
        <div class="ar-qtext">${item.q}</div>${item.fig || ""}
        <div id="arAns">${typed ? `
          <form class="ar-type" id="arForm" autocomplete="off">
            <input id="arIn" class="ar-in" type="text" inputmode="${item.numeric ? "decimal" : "text"}" enterkeyhint="done" autocapitalize="off" spellcheck="false" placeholder="${PH("Type your answer", "พิมพ์คำตอบ")}" aria-label="Type your answer">
            <button class="ar-btn go" type="submit">${T("Check ✔", "ตรวจ")}</button>
          </form>
          <div class="ar-help">
            ${o.noHint ? "" : `<button class="ar-btn soft" id="arHint" type="button">💡 ${T("Hint", "คำใบ้")} <small>¾</small></button>`}
            ${o.noChoices ? "" : `<button class="ar-btn soft" id="arChoices" type="button">🔤 ${T("Show choices", "ดูตัวเลือก")} <small>½</small></button>`}
            <button class="ar-btn soft" id="arShow" type="button">👀 ${T("Show answer", "ดูเฉลย")} <small>0</small></button>
          </div>
          <div id="arHintBox"></div>` : choicesHtml()}
        </div>
        <div id="arFb" aria-live="polite"></div>
      </div>`;
    function choicesHtml() {
      return `<div class="ar-opts">${opts.map((x, k) => `<button class="ar-opt c${k}" data-k="${k}"><b>${L[k]}</b><span>${x.h}</span></button>`).join("")}</div>`;
    }
    function bindChoices(factor, how) {
      box.querySelectorAll(".ar-opt").forEach(b => b.onclick = () => {
        if (finished) return;
        const k = +b.dataset.k, ok = opts[k].ok;
        box.querySelectorAll(".ar-opt").forEach((x, j) => { x.disabled = true; x.classList.add(opts[j].ok ? "right" : j === k ? "wrong" : "dim"); });
        end(ok, ok ? factor : 0, how);
      });
    }
    if (!typed) bindChoices(item.typeable ? 0.5 : 0.6, "choice");
    else {
      const inp = $("arIn");
      setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) { } }, 50);
      $("arForm").onsubmit = ev => {
        ev.preventDefault();
        if (finished) return;
        const v = inp.value.trim();
        if (!v) return;
        const ok = AnswerCheck.match(v, item.a, { alts: item.alts, wrongs, strict: SITE.strict });
        if (ok) return end(true, (usedHint ? 0.75 : 1) * (tries ? 0.75 : 1), "typed");
        tries++;
        beep("wrong");
        inp.classList.add("shake"); setTimeout(() => inp.classList.remove("shake"), 400);
        if (tries >= (o.tries || 2)) return end(false, 0, "typed", v);
        $("arFb").innerHTML = `<div class="ar-fb try">❌ ${T("Not yet. Check your spelling and try once more.", "ยังไม่ถูก ลองตรวจตัวสะกดแล้วลองอีกครั้ง")}</div>`;
        inp.select();
      };
      const hb = $("arHint");
      if (hb) hb.onclick = () => {
        usedHint = true; hb.disabled = true;
        const a = plainText(item.a);
        const shape = a.split("").map((c, i) => i === 0 || /[\s.,:/°%²³π-]/.test(c) ? c : (/\d/.test(c) && /\d/.test(a[0]) ? "#" : "_")).join(" ");
        $("arHintBox").innerHTML = `<p class="ar-hint">💡 ${T("It starts with", "ขึ้นต้นด้วย")} <b>${e_(a[0])}</b> · <span class="mono">${e_(shape)}</span></p>`;
        $("arIn").focus();
      };
      const cb = $("arChoices");
      if (cb) cb.onclick = () => { $("arAns").innerHTML = choicesHtml(); bindChoices(0.5, "choice"); };
      $("arShow").onclick = () => end(false, 0, "shown");
    }
    function end(ok, factor, how, typedWrong) {
      if (finished) return; finished = true;
      if (o.onStop) o.onStop();
      if (ok && !o.practice) repeatMult([o.repTag ? Object.assign({}, item, { q: o.repTag + ":" + item.q }) : item]); else REP = 1;
      box.querySelectorAll("input,button.ar-btn").forEach(x => x.disabled = true);
      beep(ok ? "right" : "wrong");
      const tips = AnswerCheck.howTo(item.a).map(t => `<li>${T(t[0], t[1])}</li>`).join("");
      $("arFb").innerHTML = ok
        ? `<div class="ar-fb good">✅ ${T("Correct!", "ถูกต้อง")} ${o.gain ? `<b>+${fmt(o.gain(factor))}</b>` : ""}</div>`
        : `<div class="ar-fb bad">${how === "shown" ? "👀" : typedWrong === undefined && how === "time" ? "⏰" : "❌"} ${how === "time" ? T("Time's up!", "หมดเวลา") : how === "shown" ? T("Here is the answer:", "นี่คือคำตอบ") : T("The answer is:", "คำตอบคือ")}
            <div class="ar-right">${item.aShow || item.opts[0]}</div>
            ${tips ? `<ul class="ar-tips">${tips}</ul>` : ""}
            ${item.why ? `<div class="ar-why">💡 ${item.why}</div>` : ""}</div>`;
      o.done && o.done({ ok, factor, how });
    }
    return { timeUp: () => end(false, 0, "time") };
  }

  // a Next button that Enter also presses
  function nextBtn(box, label, f, auto) {
    const d = document.createElement("div"); d.className = "ar-row";
    d.innerHTML = `<button class="ar-btn go big" id="arNext">${label}</button>`;
    box.appendChild(d);
    const b = $("arNext");
    let done = false, timer = null;
    // A focused native button already handles Enter; no document handler can outlive this view.
    const go = () => { if (done || !b.isConnected) return; done = true; clearTimeout(timer); f(); };
    b.onclick = go;
    if (auto) timer = setTimeout(go, auto);
    stopMode = () => { done = true; clearTimeout(timer); };
    try { b.focus({ preventScroll: true }); } catch (e) { }
  }

  // endless deck: shuffles again when it runs out, never the same question twice in a row
  function deck(list) {
    let d = [], last = null;
    return () => {
      if (!d.length) { d = mix(list); if (d.length > 1 && d[0] === last) d.push(d.shift()); }
      last = d.shift(); return last;
    };
  }

  // ============ GAME 1: LIGHTNING ROUND (timed race, speed points, streaks) ============
  const Lightning = {
    id: "lightning", name: "Lightning Round", e: "⚡", th: "รอบสายฟ้า",
    about: ["Beat the clock! Type fast for up to 100 points. Get them right in a row for a streak bonus. Rounds of 10 keep coming.", "แข่งกับเวลา พิมพ์เร็วได้ถึง 100 คะแนน ตอบถูกติดกันได้โบนัส มีรอบใหม่มาเรื่อย ๆ"],
    run(box) {
      const next = deck(DATA.items);
      let streak = 0, round = 1, inRound = 0, roundPts = 0, timer = null;
      this.hud = () => `<span class="ar-chip">🔥 ${streak}</span><span class="ar-chip">${T("Round", "รอบ")} ${round}</span>`;
      const ask = () => {
        const it = next();
        const LIMIT = it.typeable ? 30 : 20;
        const t0 = Date.now();
        let gained = 0;
        const card = askCard(box, it, {
          top: `<div class="ar-timebar"><i id="arTb"></i></div><div class="ar-qnum">${T(`Question ${inRound + 1} of 10`, `ข้อ ${inRound + 1} จาก 10`)} · <span id="arSec">${LIMIT}</span>s</div>`,
          gain: f => gained,
          onStop: () => clearInterval(timer),
          done: r => {
            const el = (Date.now() - t0) / 1000;
            if (r.ok) {
              streak++;
              gained = Math.round((50 + 50 * Math.max(0, (LIMIT - el) / LIMIT)) * r.factor + Math.min(50, Math.max(0, streak - 1) * 10));
              const g = box.querySelector(".ar-fb.good b"); if (g) g.textContent = "+" + fmt(gained);
              if (streak > 1) { const fb = box.querySelector(".ar-fb.good"); if (fb) fb.insertAdjacentHTML("beforeend", ` <span class="ar-streak">🔥 ${streak} ${T("in a row", "ติดกัน")}</span>`); }
              if (streak % 5 === 0) confetti(40);
              roundPts += addPoints(gained);
            } else { streak = 0; noAnswer(); }
            inRound++;
            if (inRound >= 10) nextBtn(box, T(`See round ${round} 🏁`, `ดูผลรอบ ${round}`), roundEnd);
            else nextBtn(box, T("Next ➡", "ถัดไป"), ask, r.ok ? 1800 : 0);
          }
        });
        timer = setInterval(() => {
          const el = (Date.now() - t0) / 1000, tb = $("arTb"), sc = $("arSec");
          if (tb) tb.style.width = Math.max(0, 100 - el / LIMIT * 100) + "%";
          if (sc) sc.textContent = Math.max(0, Math.ceil(LIMIT - el));
          if (el >= LIMIT) { clearInterval(timer); card.timeUp(); }
        }, 100);
        stopMode = () => clearInterval(timer);
        hud();
      };
      const roundEnd = () => {
        const best = st.get("arcadeRound_" + meKey(), 0), isBest = roundPts > best;
        if (isBest) { st.set("arcadeRound_" + meKey(), Math.round(roundPts)); confetti(60); beep("level"); }
        box.innerHTML = `<div class="ar-q center"><div class="ar-big">⚡ ${fmt(roundPts)}</div>
          <p>${T(`Round ${round} points`, `คะแนนรอบ ${round}`)}${isBest ? `<br><b>🏅 ${T("Your best round ever!", "รอบที่ดีที่สุดของเธอ")}</b>` : `<br>${T("Best round:", "รอบที่ดีที่สุด:")} ${fmt(best)}`}</p>
          <p class="ar-small">${T("The next round starts by itself…", "รอบต่อไปเริ่มเอง…")}</p></div>`;
        round++; inRound = 0; roundPts = 0;
        nextBtn(box, T(`Round ${round} ▶`, `รอบ ${round}`), ask, 6000);
      };
      ask();
    }
  };

  // ============ GAME 2: TREASURE CHESTS (answer right, then pick a chest) ============
  const Treasure = {
    id: "treasure", name: "Treasure Chests", e: "💰", th: "หีบสมบัติ",
    about: ["Answer right, then open a chest! Gold, double gold, jackpots… and the odd trap. Typing opens 3 chests to pick from.", "ตอบถูกแล้วเลือกเปิดหีบ มีทอง ทองคูณสอง แจ็กพอต และกับดักบ้าง พิมพ์คำตอบได้เลือก 3 หีบ"],
    run(box) {
      const next = deck(DATA.items);
      let gold = 0, chests = 0;
      this.hud = () => `<span class="ar-chip gold">🪙 ${fmt(gold)}</span>`;
      const prize = () => {
        const r = Math.random();
        if (r < 0.03) return { t: "jackpot", v: 300, h: ["🎰 JACKPOT!", "แจ็กพอต"] };
        if (r < 0.13) return { t: "double", v: Math.min(300, Math.max(50, gold)), h: ["✨ Double gold!", "ทองคูณสอง"] };
        if (r < 0.21) return { t: "boost", v: Math.min(150, Math.max(20, Math.round(gold * 0.25))), h: ["🚀 +25% boost!", "เพิ่ม 25%"] };
        if (r < 0.29) return { t: "trap", v: -Math.min(100, Math.round(gold * 0.1)), h: ["🕸️ Trap! Lose 10%", "กับดัก เสีย 10%"] };
        if (r < 0.37) return { t: "nothing", v: 0, h: ["💨 Empty…", "ว่างเปล่า"] };
        const v = [20, 30, 40, 50, 60, 75, 100][Math.floor(Math.random() * 7)];
        return { t: "gold", v, h: [`🪙 +${v} gold`, `ทอง +${v}`] };
      };
      const ask = () => {
        askCard(box, next(), {
          done: r => {
            if (!r.ok) { noAnswer(); return nextBtn(box, T("Next question ➡", "ข้อถัดไป"), ask); }
            const n = r.how === "typed" ? 3 : 2;
            const set = Array.from({ length: n }, prize);
            const d = document.createElement("div");
            d.innerHTML = `<p class="ar-pick">${T("Pick a chest!", "เลือกหีบ 1 ใบ")}</p><div class="ar-chests">${set.map((_, k) => `<button class="ar-chest" data-k="${k}" aria-label="Chest ${k + 1}"><span>🧰</span></button>`).join("")}</div>`;
            box.appendChild(d);
            d.querySelectorAll(".ar-chest").forEach(b => b.onclick = () => {
              const k = +b.dataset.k, p = set[k];
              d.querySelectorAll(".ar-chest").forEach((x, j) => { x.disabled = true; x.innerHTML = `<span>${set[j].h[0].split(" ")[0]}</span><small>${T(set[j].h[0].split(" ").slice(1).join(" "), set[j].h[1])}</small>`; x.classList.add(j === k ? "open" : "dim"); });
              const v = p.v;
              gold = Math.max(0, gold + v); chests++;
              if (v > 0) { addPoints(v); beep("coin"); if (v >= 200) confetti(50); } else { addPoints(0); beep(v < 0 ? "wrong" : "tick"); }
              if (v < 0) { S.game = Math.max(0, S.game + v); hud(); }
              nextBtn(box, T("Next question ➡", "ข้อถัดไป"), ask, 2200);
            });
          }
        });
        hud();
      };
      ask();
    }
  };

  // ============ GAME 3: METEOR TYPING (questions fall, type before they land) ============
  const Meteor = {
    id: "meteor", name: "Meteor Typing", e: "☄️", th: "อุกกาบาตพิมพ์ตอบ",
    about: ["Questions fall from space. Type the answer before they hit the ground! Every 5 hits the meteors get faster and worth more. Shields recharge, so you never lose.", "คำถามตกลงมาจากฟ้า พิมพ์คำตอบก่อนถึงพื้น ทุก 5 ข้อจะเร็วขึ้นและได้คะแนนมากขึ้น โล่ชาร์จใหม่ได้ ไม่มีแพ้"],
    usable: it => it.typeable && !it.fig && plainText(it.q).length <= 110,
    run(box) {
      let pool = DATA.items.filter(this.usable);
      if (pool.length < 4) pool = DATA.items.filter(it => it.typeable);
      if (!pool.length) { box.innerHTML = `<div class="ar-q"><p>${T("This unit has no typing questions for this game. Try another game!", "หน่วยนี้ไม่มีคำถามแบบพิมพ์สำหรับเกมนี้")}</p></div>`; return; }
      const next = deck(pool);
      let level = 1, hits = 0, shields = 3, raf = null, nextTimer = null, cur = null, t0 = 0, dur = 0, copying = false, settling = false;
      this.hud = () => `<span class="ar-chip">${T("Level", "ด่าน")} ${level}</span><span class="ar-chip">${"🛡️".repeat(shields)}${"▫️".repeat(3 - shields)}</span>`;
      box.innerHTML = `<div class="ar-sky" id="arSky"><div class="ar-stars"></div><div class="ar-ground"></div></div>
        <form class="ar-type" id="arMf" autocomplete="off"><input id="arMi" class="ar-in" type="text" enterkeyhint="done" autocapitalize="off" spellcheck="false" placeholder="${PH("Type the answer", "พิมพ์คำตอบ")}" aria-label="Type the answer"><button class="ar-btn go" type="submit">🔥</button></form>
        <div id="arMfb" aria-live="polite"></div>`;
      const sky = $("arSky"), inp = $("arMi");
      const drop = () => {
        cur = next(); copying = false; settling = false;
        inp.disabled = false;
        dur = Math.max(9, 26 - (level - 1) * 2.2) * 1000 * (plainText(cur.q).length > 60 ? 1.25 : 1);
        const m = document.createElement("div"); m.className = "ar-meteor"; m.id = "arMet";
        m.innerHTML = `<div class="ar-mq">${cur.q}${cur.fig || ""}</div>`;
        sky.querySelectorAll(".ar-meteor").forEach(x => x.remove());
        sky.appendChild(m);
        m.style.left = (4 + Math.random() * 16) + "%";
        m.style.maxWidth = "76%";
        t0 = performance.now();
        inp.value = ""; inp.placeholder = PH("Type the answer", "พิมพ์คำตอบ");
        try { inp.focus({ preventScroll: true }); } catch (e) { }
        cancelAnimationFrame(raf); raf = requestAnimationFrame(fall);
        hud();
      };
      const fall = now => {
        const m = $("arMet"); if (!m) return;
        const p = Math.min(1, (now - t0) / dur);
        const H = Math.max(0, sky.clientHeight - m.offsetHeight - 30);
        m.style.top = (p * H) + "px";
        m.classList.toggle("hot", p > 0.75);
        if (p >= 1) return landed();
        raf = requestAnimationFrame(fall);
      };
      const landed = () => {
        beep("wrong"); shields--; noAnswer();
        sky.classList.add("boom"); setTimeout(() => sky.classList.remove("boom"), 500);
        copying = true;
        $("arMfb").innerHTML = `<div class="ar-fb bad">💥 ${T("It landed! The answer is", "ตกถึงพื้นแล้ว คำตอบคือ")} <span class="ar-right">${cur.aShow || cur.opts[0]}</span>${T("Type it to send the next meteor.", "พิมพ์คำตอบนี้เพื่อไปต่อ")}</div>`;
        inp.value = ""; inp.placeholder = PH("Copy the answer", "พิมพ์ตาม");
        if (shields <= 0) { shields = 3; level = Math.max(1, level - 1); toast("🛡️ " + T("Shields recharged! Keep going!", "โล่ชาร์จแล้ว ไปต่อ")); }
        hud();
      };
      $("arMf").onsubmit = ev => {
        ev.preventDefault();
        const v = inp.value.trim(); if (!v || !cur || settling) return;
        const ok = AnswerCheck.match(v, cur.a, { alts: cur.alts, wrongs: cur.opts.slice(1), strict: SITE.strict });
        if (copying) { if (ok) { $("arMfb").innerHTML = ""; drop(); } else { inp.classList.add("shake"); setTimeout(() => inp.classList.remove("shake"), 400); } return; }
        if (!ok) { beep("wrong"); inp.classList.add("shake"); setTimeout(() => inp.classList.remove("shake"), 400); inp.select(); return; }
        settling = true; inp.disabled = true;
        cancelAnimationFrame(raf);
        const left = 1 - Math.min(1, (performance.now() - t0) / dur);
        const g = Math.round(50 + 50 * left + 10 * (Math.min(level, 6) - 1));   // 50 to 150, level adds a little
        repeatMult([cur]); hits++; const got = addPoints(g); beep("right");
        const m = $("arMet"); if (m) { m.classList.add("pop"); m.innerHTML = `<b>+${fmt(got)}</b>`; }
        $("arMfb").innerHTML = "";
        if (hits % 5 === 0) { level++; beep("level"); confetti(40); toast(`🚀 ${T("Level " + level + "!", "ด่าน " + level)}`); }
        nextTimer = setTimeout(drop, 650);
      };
      stopMode = () => { cancelAnimationFrame(raf); clearTimeout(nextTimer); };
      drop();
    }
  };

  // ============ GAME 4: PAIR RUSH (match the pairs, board after board) ============
  const Pairs = {
    id: "pairs", name: "Pair Rush", e: "🧩", th: "จับคู่เร็ว",
    about: ["Tap two cards that go together. Fast boards score more. A new board drops in as soon as you clear one.", "แตะ 2 บัตรที่เข้าคู่กัน ยิ่งเร็วยิ่งได้มาก เคลียร์แล้วมีกระดานใหม่ทันที"],
    run(box) {
      const pairs = DATA.pairs.length >= 3 ? DATA.pairs : DATA.items.filter(i => i.typeable && plainText(i.q).length < 70 && !i.fig).map(i => [i.q, i.aShow || i.opts[0]]);
      if (pairs.length < 3) { box.innerHTML = `<div class="ar-q"><p>${T("Not enough pairs in this unit. Try another game!", "หน่วยนี้มีคู่ไม่พอ")}</p></div>`; return; }
      const key = x => {
        const word = plainText(x).toLowerCase().replace(/\s+/g, " ").trim();
        if (word) return word;
        // Picture-only cards need a stable identity, independent of their (empty) alt text.
        const match = String(x).match(/<img\b[^>]*\ssrc\s*=\s*(['"])([^'"]+)\1/i);
        const src = match && match[2].trim();
        return src && /^(?:\.\/)?(?:img|assets\/img)\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.(?:png|jpe?g|webp|svg|gif)(?:\?v=[a-z0-9_-]+)?$/i.test(src)
          ? "\0image:" + src.replace(/^\.\//, "").split("?")[0] : "";
      };
      let boards = 0, timer = null;
      this.hud = () => `<span class="ar-chip">${T("Boards", "กระดาน")} ${boards}</span>`;
      const board = () => {
        const pick = [], seen = new Set();
        for (const p of mix(pairs)) {
          const a = key(p[0]), b = key(p[1]);
          if (!a || !b || a === b || seen.has(a) || seen.has(b)) continue;
          seen.add(a); seen.add(b); pick.push(p);
          if (pick.length >= 6) break;
        }
        if (pick.length < 3) { box.innerHTML = `<div class="ar-q"><p>${T("Not enough different pairs in this unit. Try another game!", "หน่วยนี้มีคู่ที่แตกต่างกันไม่พอ ลองเกมอื่น!")}</p></div>`; return; }
        const tiles = mix(pick.flatMap((p, k) => [{ k, h: p[0] }, { k, h: p[1] }]));
        const pictureBoard = tiles.some(t => key(t.h).startsWith("\0image:"));
        let sel = null, left = pick.length, miss = 0;
        const t0 = Date.now();
        box.innerHTML = `<div class="ar-q${pictureBoard ? " ar-picture-board" : ""}"><div class="ar-qnum"><span id="arPt">0.0</span> s · ${T("A wrong pair costs 25 points", "จับผิดเสีย 25 คะแนน")}</div>
          <div class="ar-grid">${tiles.map((t, i) => `<button class="ar-tile" data-i="${i}"><span>${t.h}</span></button>`).join("")}</div></div>`;
        timer = setInterval(() => { const e = $("arPt"); if (e) e.textContent = ((Date.now() - t0) / 1000).toFixed(1); }, 100);
        stopMode = () => clearInterval(timer);
        box.querySelectorAll(".ar-tile").forEach(b => b.onclick = () => {
          const i = +b.dataset.i;
          if (b.classList.contains("gone")) return;
          if (sel === null) { sel = i; b.classList.add("sel"); return; }
          if (sel === i) { b.classList.remove("sel"); sel = null; return; }
          const a = box.querySelector(`.ar-tile[data-i="${sel}"]`);
          if (tiles[sel].k === tiles[i].k) {
            a.classList.add("gone"); b.classList.add("gone"); left--; beep("tick");
            if (!left) {
              clearInterval(timer);
              const secs = (Date.now() - t0) / 1000;
              const g = Math.max(60, 300 + Math.max(0, 60 - secs) * 10 - miss * 25);
              boards++;
              repeatMult(pick); const got = addPoints(g, true, pick.length);   // a board counts as its pairs beep("level"); if (secs < 20) confetti(40);
              box.insertAdjacentHTML("beforeend", `<div class="ar-fb good">🧩 ${T("Board cleared in", "เคลียร์ใน")} ${secs.toFixed(1)} s · <b>+${fmt(got)}</b></div>`);
              nextBtn(box, T("Next board ▶", "กระดานต่อไป"), board, 2000);
            }
          } else {
            miss++; beep("wrong");
            a.classList.add("bad"); b.classList.add("bad");
            setTimeout(() => { a.classList.remove("bad", "sel"); b.classList.remove("bad"); }, 400);
          }
          a.classList.remove("sel"); sel = null;
        });
        hud();
        // A picture board starts in view instead of below the long game menu.
        if (pictureBoard && boards === 0) {
          const heading = ROOT.querySelector(matchMedia("(max-width: 640px)").matches ? ".ar-hud" : ".ar-top");
          const nav = document.querySelector(".topbar");
          const margin = nav && /^(sticky|fixed)$/.test(getComputedStyle(nav).position) ? nav.offsetHeight : 0;
          if (heading) window.scrollTo({ top: Math.max(0, window.scrollY + heading.getBoundingClientRect().top - margin - 8), behavior: "instant" });
        }
      };
      board();
    }
  };

  // ============ GAME 5: MASTER IT (learn mode: choose first, then type it, until you know them all) ============
  const Master = {
    id: "master", name: "Master It", e: "🎯", th: "ฝึกจนเก่ง",
    about: ["Learn every question in the unit. First pick the answer, then type it from memory. Mastered questions leave the list. Clear the unit for a big bonus.", "เรียนทุกข้อในหน่วย เลือกคำตอบก่อน แล้วพิมพ์จากความจำ ข้อที่เก่งแล้วจะออกจากรายการ เคลียร์หน่วยได้โบนัสใหญ่"],
    run(box) {
      const key = `arcadeMaster_${meKey()}_${SITE.name}_${UNIT}`;
      const all = DATA.items;
      const level = st.get(key, {});           // item key → 0 new, 1 picked right, 2 typed right (mastered)
      const ik = it => plainText(it.q).slice(0, 80) + "|" + plainText(it.a);
      const lv = it => level[ik(it)] || 0;
      let batch = [], laps = st.get(key + "_laps", 0), fresh = 0, right = 0;
      this.hud = () => { const m = all.filter(it => lv(it) >= 2).length; return `<span class="ar-chip">🎯 ${m} / ${all.length}</span>${laps ? `<span class="ar-chip">🏁 ×${laps}</span>` : ""}`; };
      const fill = () => {
        const todo = all.filter(it => lv(it) < 2);
        if (!todo.length) {
          laps++; st.set(key + "_laps", laps);
          const lapBonus = addPoints(Math.round(500 * fresh / Math.max(1, right)), false) || 0; fresh = 0; right = 0; confetti(120); beep("level");   // no bonus for a lap of repeats
          Object.keys(level).forEach(k => level[k] = 1); st.set(key, level);   // next lap: type everything again
          box.innerHTML = `<div class="ar-q center"><div class="ar-big">🏆 +${fmt(lapBonus)}</div><p>${T("You mastered every question in this unit!", "เธอเก่งทุกข้อในหน่วยนี้แล้ว")}</p><p class="ar-small">${T("Next lap: type them all again for more points.", "รอบต่อไป: พิมพ์ทุกข้ออีกครั้งเพื่อคะแนนเพิ่ม")}</p></div>`;
          return nextBtn(box, T("Next lap ▶", "รอบต่อไป"), () => { fill(); ask(); });
        }
        batch = mix(todo).sort((a, b) => lv(b) - lv(a)).slice(0, 7);
      };
      const ask = () => {
        if (!batch.length) fill();
        if (!batch.length) return;
        const it = batch.shift();
        const stage = lv(it);
        const mastered = all.filter(x => lv(x) >= 2).length;
        askCard(box, it, {
          choicesOnly: stage === 0 || !it.typeable, noChoices: true, tries: 2, repTag: stage === 0 || !it.typeable ? "pick" : "type",
          top: `<div class="ar-prog"><i style="width:${mastered / all.length * 100}%"></i></div><div class="ar-qnum">${stage === 0 || !it.typeable ? T("Pick the answer", "เลือกคำตอบ") : T("Now type it from memory", "พิมพ์จากความจำ")}</div>`,
          gain: () => (stage === 0 || !it.typeable ? 50 : 150),
          done: r => {
            if (r.ok) {
              const g = stage === 0 || !it.typeable ? 50 : 150 * r.factor;
              level[ik(it)] = !it.typeable ? 2 : stage + 1;
              right++; const first = REP >= 1; addPoints(g); if (first) fresh++;
              if (level[ik(it)] < 2) batch.push(it);
            } else { level[ik(it)] = 0; noAnswer(); batch.splice(Math.min(2, batch.length), 0, it); }
            st.set(key, level);
            nextBtn(box, T("Next ➡", "ถัดไป"), ask, r.ok ? 1500 : 0);
          }
        });
        hud();
      };
      fill(); ask();
    }
  };

  // ============ GAME 6: ROCKET RACE (beat the robot rockets to the finish, lap after lap) ============
  const Race = {
    id: "race", name: "Rocket Race", e: "🚀", th: "แข่งจรวด",
    about: ["Race 3 robot rockets to the finish line! Every right answer moves your rocket. Typed answers move it further. Win the race for a bonus, then the next race starts.", "แข่งกับจรวดหุ่นยนต์ 3 ลำ ตอบถูกจรวดจะพุ่งไป พิมพ์คำตอบไปได้ไกลกว่า ชนะได้โบนัส แล้วเริ่มรอบใหม่"],
    run(box) {
      const next = deck(DATA.items);
      const bots = [["🤖", "Robo"], ["👾", "Zap"], ["🛸", "Nova"]];
      let me = 0, them = [0, 0, 0], races = 0, wins = 0, fresh = 0, right = 0;
      const GOAL = 100;
      this.hud = () => `<span class="ar-chip">🏁 ${wins} / ${races} ${T("wins", "ชนะ")}</span>`;
      const track = () => `<div class="ar-track">${[["🚀", T("You", "เธอ"), me, "me"]].concat(bots.map((b, k) => [b[0], b[1], them[k], ""])).map(r =>
        `<div class="ar-lane ${r[3]}"><span class="ar-lname">${r[1]}</span><div class="ar-road"><span class="ar-rocket" style="left:calc(${Math.min(100, r[2])}% - ${Math.min(100, r[2]) / 100 * 34}px)">${r[0]}</span></div></div>`).join("")}<div class="ar-finish">🏁</div></div>`;
      const ask = () => {
        const it = next();
        askCard(box, it, {
          top: track(),
          gain: f => 100 * f,
          done: r => {
            // robots move a little each question (faster in later races)
            them = them.map(x => x + 6 + Math.random() * (8 + races * 1.5));
            if (r.ok) { me += 12 + 12 * r.factor; right++; const first = REP >= 1; addPoints(100 * r.factor + 20); if (first) fresh++; } else noAnswer();
            const tr = box.querySelector(".ar-track"); if (tr) tr.outerHTML = track();
            const lead = Math.max(...them);
            if (me >= GOAL || lead >= GOAL) {
              races++;
              const won = me >= GOAL && me >= lead;
              let winBonus = 0;
              if (won) { wins++; winBonus = addPoints(Math.round(300 * fresh / Math.max(1, right)), false) || 0; confetti(90); beep("level"); }   // no bonus for a race of repeats
              box.insertAdjacentHTML("beforeend", `<div class="ar-fb ${won ? "good" : "bad"}">${won ? `🏆 ${T("You won the race!", "ชนะแล้ว")} <b>+${fmt(winBonus)}</b>` : `🤖 ${T("A robot won this time. Next race!", "หุ่นยนต์ชนะรอบนี้ แข่งรอบใหม่")}`}</div>`);
              me = 0; them = [0, 0, 0]; fresh = 0; right = 0;
              nextBtn(box, T("Next race ▶", "แข่งรอบต่อไป"), ask, 3500);
            } else nextBtn(box, T("Next ➡", "ถัดไป"), ask, r.ok ? 1500 : 0);
          }
        });
        hud();
      };
      ask();
    }
  };

  // One short round, one fresh score. Historic Arcade totals still accumulate separately.
  const Accuracy = {
    id: "accuracy", name: "Accuracy Run", e: "🎯", th: "ฝึกตอบให้แม่น",
    about: ["Try up to 10 questions with no timer. Beat your own score, then practise any you missed.", "ลองทำไม่เกิน 10 ข้อ ไม่จับเวลา ทำคะแนนให้ดีกว่าเดิม แล้วฝึกข้อที่พลาด"],
    run(box) {
      const distinct = [...new Map(DATA.items.map(it => [JSON.stringify([plainText(it.q), plainText(it.a)]), it])).values()];
      const size = Math.min(10, distinct.length);
      const key = `arcadeAccuracyBest_${JSON.stringify([meKey(), SITE.tag, UNIT, size])}`;
      let round, cursor, right, missed, review;
      const copy = {
        next: () => T("Next question", "ข้อต่อไป"), summary: () => T("See my score", "ดูคะแนนของฉัน"),
        retry: () => T("Try missed questions", "ลองทำข้อที่พลาด"), another: () => T("New round", "รอบใหม่"),
        best: () => T("Your best on this device", "คะแนนดีที่สุดบนอุปกรณ์นี้"),
        untimed: () => T("No timer. Take your time.", "ไม่จับเวลา ค่อย ๆ คิดได้เลย"),
        review: () => T("Practice only. No points added.", "ฝึกเท่านั้น ไม่เพิ่มคะแนน"),
      };
      const button = (row, label, fn, primary) => {
        const b = document.createElement("button");
        b.className = "ar-btn " + (primary ? "go" : "soft");
        b.type = "button"; b.textContent = label;
        b.onclick = () => { b.disabled = true; fn(); };
        row.appendChild(b); return b;
      };
      const controls = () => {
        const row = document.createElement("div"); row.className = "ar-row";
        box.appendChild(row); return row;
      };
      this.hud = () => round ? `<span class="ar-chip big">🎯 ${right} / ${round.length} ${T("correct", "ข้อถูก")}</span>` : "";
      const begin = (items, isReview = false) => {
        round = items; cursor = 0; right = 0; missed = []; review = isReview;
        hud(); ask();
      };
      const fresh = () => begin(mix(distinct).slice(0, size));
      const finish = () => {
        const prior = Number(st.get(key, -1));
        const best = Math.max(right, Number.isFinite(prior) ? prior : -1);
        if (!review) { bank(); st.set(key, best); }
        box.innerHTML = `<div class="ar-q center">
          <div class="ar-big" role="status">🎯 ${right} / ${round.length}</div>
          <p>${review ? copy.review() : copy.best() + ` · <b>${best} / ${size}</b>`}</p>
          </div>`;
        const row = controls();
        if (missed.length) button(row, copy.retry(), () => begin(missed.slice(), true), true);
        button(row, copy.another(), fresh, !missed.length);
        if (row.firstElementChild) row.firstElementChild.focus();
      };
      const ask = () => {
        const item = round[cursor];
        askCard(box, item, {
          noHint: true, noChoices: true, tries: 1, practice: review,
          top: `<p class="ar-qnum">${cursor + 1} / ${round.length} · ${review ? copy.review() : copy.untimed()}</p>`,
          gain: review ? undefined : () => 100,
          done: r => {
            if (r.ok) { right++; if (!review) addPoints(100); }
            else { missed.push(item); if (!review) noAnswer(); }
            hud();
            const last = cursor + 1 === round.length;
            button(controls(), last ? copy.summary() : copy.next(), () => { cursor++; if (last) finish(); else ask(); }, true).focus();
          }
        });
      };
      if (size) fresh();
      else box.innerHTML = `<div class="ar-q">${T("No questions available for this unit.", "หน่วยนี้ยังไม่มีคำถาม")}</div>`;
    }
  };

  const MODES = [Accuracy, Lightning, Treasure, Race, Meteor, Pairs, Master];

  // ---------- pages: pick a unit, pick a game ----------
  function lobby() {
    if (stopMode) { stopMode(); stopMode = null; }
    bank(); MODE = null; S.game = 0; S.gameAnswered = 0;
    const best = st.get("arcadeBest_" + meKey(), {});
    const { r, next } = rankOf(myTotal());
    const typeN = DATA.items.filter(i => i.typeable).length;
    ROOT.innerHTML = `
      <div class="ar-lobby">
        <div class="ar-me"><div class="ar-me-rank">${r[1]}</div><div><b>${T(r[2], r[3])}</b> · ⭐ ${fmt(myTotal())} ${T("points", "คะแนน")}
          ${next ? `<div class="ar-small">${fmt(next[0] - myTotal())} ${T("more points to", "คะแนน ถึงระดับ")} ${next[1]} ${T(next[2], next[3])}</div>` : ""}
          <span class="ar-rankbar"><i style="width:${next ? Math.min(100, (myTotal() - r[0]) / (next[0] - r[0]) * 100) : 100}%"></i></span></div>
          <button class="ar-btn soft" id="arSnd" aria-pressed="${st.get("arcadeSound", true)}">${st.get("arcadeSound", true) ? "🔊" : "🔇"}</button></div>
        <h2 class="ar-h">${e_(DATA.title)}</h2>
        <p class="ar-small">${DATA.items.length} ${T("questions", "คำถาม")} · ${typeN} ${T("to type", "ข้อพิมพ์ตอบ")} · ${DATA.pairs.length} ${T("pairs", "คู่")}</p>
        <p class="ar-rule">⌨️ ${T("Type your answers to earn full points. Capitals and small spelling slips don't matter. Units are optional.", "พิมพ์คำตอบเพื่อได้คะแนนเต็ม ตัวพิมพ์ใหญ่เล็กและสะกดผิดนิดหน่อยไม่เป็นไร ไม่ต้องใส่หน่วยก็ได้")}</p>
        <div class="ar-modes">${MODES.map(m => `<div class="ar-item m-${m.id}"><div class="gm-top"><span class="gm-ic" aria-hidden="true">${m.e}</span><b>${T(m.name, m.th)}</b>${best[m.id] ? `<span class="ar-best">🏅 ${fmt(best[m.id])}</span>` : ""}</div><p class="ar-about">${T(m.about[0], m.about[1])}</p><button class="ar-mode" data-m="${m.id}">▶ ${T("Play", "เล่น")}</button></div>`).join("")}</div>
      </div>`;
    ROOT.querySelectorAll(".ar-mode").forEach(b => b.onclick = () => play(MODES.find(m => m.id === b.dataset.m)));
    $("arSnd").onclick = () => { st.set("arcadeSound", !st.get("arcadeSound", true)); lobby(); };
    history.replaceState(null, "", `?u=${UNIT}`);
  }

  function play(m) {
    if (!who()) { if (typeof askName === "function") askName(true); return; }
    if (stopMode) { stopMode(); stopMode = null; }
    MODE = m; S.game = 0; S.gameAnswered = 0; S.pts = 0; S.answered = 0; S.t0 = Date.now();
    ROOT.innerHTML = `<div class="ar-top"><button class="ar-btn soft" id="arBack">⬅ ${T("All games", "เกมทั้งหมด")}</button><h2 class="ar-h">${m.e} ${T(m.name, m.th)}</h2></div>
      <div class="ar-hud" id="arHud"></div><div id="arBox" class="ar-box"></div>`;
    $("arBack").onclick = lobby;
    history.replaceState(null, "", `?u=${UNIT}&g=${m.id}`);
    hud();
    if (!DATA.items.length && m.id !== "pairs") { $("arBox").innerHTML = `<p>${T("No questions in this unit. Try another unit!", "หน่วยนี้ยังไม่มีคำถาม ลองหน่วยอื่น!")}</p>`; return; }
    m.run($("arBox"));
  }

  async function open(uid, game) {
    const epoch = ++loadEpoch;
    if (stopMode) { stopMode(); stopMode = null; }
    bank(); MODE = null;
    UNIT = uid;
    ROOT.innerHTML = `<div class="ar-q"><p>${T("Loading the games…", "กำลังโหลดเกม…")}</p></div>`;
    let data;
    try { data = await SITE.load(uid); }
    catch (err) { if (epoch === loadEpoch) ROOT.innerHTML = `<div class="ar-q"><p>${T("Could not load this unit. Please check the internet and refresh 🙂", "โหลดไม่ได้ ลองรีเฟรช")}</p></div>`; return; }
    if (epoch !== loadEpoch) return;
    DATA = data || { items: [], pairs: [], title: "" };
    DATA.items = Array.isArray(DATA.items) ? DATA.items : []; DATA.pairs = Array.isArray(DATA.pairs) ? DATA.pairs : [];
    DATA.items = DATA.items.filter(i => i && i.opts && i.opts.length >= 2 && plainText(i.a));
    DATA.items.forEach(i => { if (i.typeable === undefined) i.typeable = AnswerCheck.typeable(i.q, i.a); i.numeric = /^[\d.,\s/:%°π-]+[a-zA-Z²³ ]*$/.test(plainText(i.a)); });
    renderUnits();
    const m = MODES.find(x => x.id === game);
    if (m) play(m); else lobby();
  }

  function renderUnits() {
    const bar = $("arUnits"); if (!bar) return;
    bar.innerHTML = SITE.units.map(u => `<button class="ar-ubtn ${u.id === UNIT ? "on" : ""}" data-u="${u.id}">${u.icon || ""} ${e_(u.label)}</button>`).join("");
    bar.querySelectorAll(".ar-ubtn").forEach(b => b.onclick = () => open(b.dataset.u));
  }

  function start(site) {
    SITE = site; ROOT = $("view");
    const p = new URLSearchParams(location.search);
    const uid = p.get("u") && site.units.some(u => u.id === p.get("u")) ? p.get("u") : site.units[0].id;
    open(uid, p.get("g"));
    const sw = $("arTh");
    if (sw) {
      const draw = () => GameLang.paint();
      draw();
      sw.onclick = () => { GameLang.toggle(); open(UNIT, MODE && MODE.id); };
    }
  }

  return { start, askCard, beep, confetti, deck, use: s => { SITE = s; } };
})();
