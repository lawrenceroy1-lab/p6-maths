// Whole-unit Practice and Unit Test. Questions come from content/bankXX.json.

const TEST_N = 20;          // questions in a Unit Test
const TEST_MIN = 30;        // minutes for a Unit Test
const PRACTICE_N = 10;      // questions in one practice round
const TEST_UNIT = () => (isNaN(Number(DATA.unit)) ? "Review" : Number(DATA.unit));
const LETTERS = ["A", "B", "C", "D"];
let BANK = null;

async function loadBank() {
  if (BANK) return BANK;
  const r = await fetch(`content/bank${UNIT_ID}.json`, { cache: "no-cache" });
  if (!r.ok) throw new Error("no bank");
  const raw = (await r.json()).questions;
  // content/wrongXX.json (from tools/build_wrongwhy.py): why each wrong option is wrong. Missing file = no reasons.
  const ww = await fetch(`content/wrong${UNIT_ID}.json`, { cache: "no-cache" }).then(x => x.ok ? x.json() : []).catch(() => []);
  BANK = thaiBank(JSON.parse(JSON.stringify(raw))).map((q, i) => {
    const w = ww[i] && raw[i].q.replace(/<[^>]+>/g, "").startsWith(ww[i].q) ? ww[i].wrong : null;
    const wrongWhy = {};
    if (w) q.options.forEach((o, j) => { const r_ = w[raw[i].options[j]]; if (r_) wrongWhy[o] = U(r_[0], r_[1]); });
    return { ...q, id: i, wrongWhy, en: raw[i].q, a0: raw[i].options[0], wr: raw[i].options.slice(1) };
  });
  return BANK;
}

// Unit Test B: the unit's lesson quiz questions that are not in Test A (content/formbXX.json, from tools/build_formb.py)
let FORMB = null;
async function loadFormB() {
  if (FORMB) return FORMB;
  const r = await fetch(`content/formb${UNIT_ID}.json`, { cache: "no-cache" });
  if (!r.ok) throw new Error("no form B");
  const raw = (await r.json()).questions;
  FORMB = thaiBank(JSON.parse(JSON.stringify(raw))).map((q, i) => ({ ...q, id: "b" + i, wrongWhy: {}, en: raw[i].q, a0: raw[i].options[0], wr: raw[i].options.slice(1) }));
  return FORMB;
}
const RUSH_SEC = 120;   // a Unit Test sent in faster than this gets the slow-down note

function prep(q) {
  // shuffle the options but remember which one is right
  // "None of these" / "All of the above" stays last, the rest are mixed (25 Dec 2026)
  const all = q.options.map((o, k) => ({ o, ok: k === 0 })), last = all.filter(x => /^(none|all|both|neither) of (these|them|the above)/i.test(String(x.o).replace(/<[^>]+>/g, "")));
  return { ...q, opts: shuffle(all.filter(x => !last.includes(x))).concat(last), typed: typeof TypedQ !== "undefined" && TypedQ.ok(q) };
}
const given = a => typeof a === "string" ? a.trim() !== "" : a >= 0;
function isRight(q, a) { return typeof a === "string" ? TypedQ.check(q, a) : a >= 0 && q.opts[a].ok;
}

function unitHead(title, sub) {
  return `<div class="panel-title"><h2>${title}</h2></div><p class="small" style="margin-top:-6px">${isNaN(Number(DATA.unit)) ? esc(DATA.title) : "Unit " + Number(DATA.unit) + ": " + esc(DATA.title)}${sub ? " · " + sub : ""}</p>`;
}

function noBank() {
  view().innerHTML = `<div class="panel"><p>Could not load the Practice and Unit Test. Please refresh the page 🙂</p></div>`;
}

// =============== PRACTICE ===============
async function Practice() {
  let bank;
  try { bank = await loadBank(); } catch (e) { return noBank(); }
  const seenKey = `practiceSeen_${UNIT_ID}`;
  const fixKey = `practiceFix_${UNIT_ID}`;   // questions answered wrong (Practice or Unit Test), kept on this device until answered right
  const fixList = () => store.get(fixKey, []).filter(id => bank[id]);
  let round = [], i = 0, right = 0, wrong = [], picks = [], typedI = [], pts = 0, t0p = 0;
  // Points earned in a round that is never finished still reach the leaderboard (25 Dec 2026): the best-points row
  // is sent when the page is hidden or closed. Sending it twice is safe, only the best try per question counts.
  let unsent = false;
  const sendBest = () => {
    if (!unsent || typeof FairPoints === "undefined" || !bank) return;
    unsent = false;
    try { saveScore(FairPoints.masteryRow((location.pathname.includes("/health/") ? "health" : location.pathname.includes("/p6-english") ? "english" : "maths"), TEST_UNIT(), bank.map(x => x.id), { time: Math.round((Date.now() - t0p) / 1000) })); } catch (e) { }
  };
  window.addEventListener("pagehide", sendBest);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") sendBest(); });

  function intro() {
    const seen = store.get(seenKey, []);
    view().innerHTML = `<div class="panel">${unitHead("✏️ Practice", `${bank.length} questions`)}
      <p>No timer and no pressure. 🙂 Type your answer (or tap it) and you will see straight away if it is right, with an explanation. ✍️ Typed answers earn the most points.</p>
      <p class="pill">You have practised <b>${seen.length}</b> of <b>${bank.length}</b> questions.</p>
      ${fixList().length ? `<p class="pill fixpill">🔁 ${U(`You have <b>${fixList().length}</b> question${fixList().length > 1 ? "s" : ""} to fix. They leave this list when you get them right.`, `มี <b>${fixList().length}</b> ข้อที่ต้องแก้ ข้อจะหายไปเมื่อตอบถูก`)}</p>` : ""}
      <div class="btnrow">${fixList().length ? `<button class="bigbtn orange" id="pFix">${U(`🔁 Fix my mistakes (${Math.min(fixList().length, PRACTICE_N)})`, "แก้ข้อที่ผิด")}</button>` : ""}<button class="bigbtn green" id="pStart">Start ${PRACTICE_N} questions ▶</button></div></div>`;
    document.getElementById("pStart").onclick = () => start(pickRound());
    const fx = document.getElementById("pFix");
    if (fx) fx.onclick = () => start(shuffle(fixList().map(id => bank[id])).slice(0, PRACTICE_N));
  }
  function pickRound() {
    const seen = new Set(store.get(seenKey, []));
    const fresh = shuffle(bank.filter(q => !seen.has(q.id)));
    const old = shuffle(bank.filter(q => seen.has(q.id)));
    return fresh.concat(old).slice(0, PRACTICE_N);
  }
  function start(qs) { round = qs.map(prep); i = 0; right = 0; wrong = []; picks = []; typedI = []; pts = 0; t0p = Date.now(); ask(); }

  function ask() {
    const q = round[i];
    const useType = q.typed && (picks[i] === undefined || q.again) && !q.chose;
    const marks = round.map((_, j) => picks[j] === undefined ? "" : (round[j].opts[picks[j]] || {}).ok && !(typedI[j] && typedI[j].shown) ? "✅" : "❌");
    view().innerHTML = `<div class="panel">${unitHead("✏️ Practice", `Question ${i + 1} of ${round.length}`)}
      <div class="progress"><div style="width:${(picks.filter(x => x !== undefined).length / round.length) * 100}%"></div></div>${withSide(`
      <div class="q-card"><div class="q-head"><span>Question ${i + 1}</span><span class="badge">📖 ${esc(q.src)}</span></div>
      <div class="q-body"><div class="q-text">${q.q}</div>${fig(q.fig)}
        ${useType ? TypedQ.box(q) : `<div class="popts">${q.opts.map((o, k) => `<button class="popt" data-k="${k}"><b class="let">${LETTERS[k]}</b><span>${o.o}</span></button>`).join("")}</div>`}
        <div id="pfb"></div></div></div>
      <div class="btnrow"><button class="bigbtn grey" id="pBack" ${i === 0 ? "disabled" : ""}>${U("⬅ Back", "ย้อนกลับ")}</button></div>`,
      sideList("✏️ This round", round.map((x, j) => short(x.q, 38)), i, marks))}</div>`;
    view().querySelectorAll(".popt").forEach(b => b.onclick = () => choose(+b.dataset.k));
    if (useType) TypedQ.wire(q, {
      right: (p, text, shown) => { typedI[i] = { text, pts: p, shown }; choose(shown ? -1 : q.opts.findIndex(o => o.ok)); },
      wrong: text => { typedI[i] = { text, pts: 0 }; choose(-1); },
      choices: () => { q.chose = true; ask(); }
    });
    document.getElementById("pBack").onclick = () => { i--; ask(); };
    onJump(j => { i = j; ask(); });
    if (picks[i] !== undefined && !q.again) choose(picks[i], true);   // already answered: show it again; "Try it again" lets them answer once more (first answer still counts)
  }

  function choose(k, review) {
    const q = round[i];
    const ok = k >= 0 && q.opts[k].ok;
    view().querySelectorAll(".popt").forEach((b, j) => {
      b.disabled = true;
      if (q.opts[j].ok) b.classList.add("right");
      else if (j === k) b.classList.add("wrong");
      else b.classList.add("dim");
    });
    const again = !review && q.again; if (again) q.again = false;
    if (!review && !again) { picks[i] = k; if (ok) right++; else wrong.push(round[i]); const p = typedI[i] ? typedI[i].pts : ok ? TypedQ.POINTS.choices : 0; pts += p; if (typeof TypedQ !== "undefined") TypedQ.addPoints(p); if (typeof FairPoints !== "undefined") FairPoints.mastery((location.pathname.includes("/health/") ? "health" : location.pathname.includes("/p6-english") ? "english" : "maths"), TEST_UNIT(), q.id, p); if (p > 0) unsent = true; }   // fair learning points: best per question
    if (!review && !again) { const f = new Set(store.get(fixKey, [])); if (ok) f.delete(q.id); else f.add(q.id); store.set(fixKey, [...f]); }
    const seen = new Set(store.get(seenKey, []));
    seen.add(q.id);
    store.set(seenKey, [...seen]);
    const ans = q.opts.find(o => o.ok).o;
    document.getElementById("pfb").innerHTML = ok
      ? `<div class="fb-box good">✅ <b>Correct!</b> ${q.why}${q.fig ? "" : whyFig(q.src)}</div>`
      : `<div class="fb-box bad">❌ <b>Not quite.</b> The right answer is <b><u>${ans}</u></b>.${q.wrongWhy && q.wrongWhy[(q.opts[k] || {}).o] ? `<div class="why wrongwhy">❌ ${U("Why your answer is wrong:", "ทำไมคำตอบของเธอผิด:")} ${q.wrongWhy[(q.opts[k] || {}).o]}</div>` : ""}<div class="why">✅ ${U("Why the right answer is right:", "ทำไมคำตอบที่ถูกจึงถูก:")} ${q.why}</div>${q.fig ? "" : whyFig(q.src)}</div>`;
    const ti = typedI[i];
    if (again) typedI[i] = q.prevT;   // the round keeps the first answer
    if (ti) document.getElementById("pfb").insertAdjacentHTML("afterbegin", `<div class="tq-you">✍️ ${U("You typed:", "เธอพิมพ์:")} <b>${esc(ti.text)}</b>${ti.shown ? ` · 👀 ${U("you looked at the answer, so it goes in Fix my mistakes", "ดูคำตอบแล้ว ข้อนี้จะอยู่ในรายการแก้")}` : ""} · ${again ? U("🔁 practice try, your first answer still counts", "ลองใหม่ คำตอบแรกยังนับอยู่") : `⭐ +${ti.pts}`}</div>`);
    else if (!review && !again && ok) document.getElementById("pfb").insertAdjacentHTML("afterbegin", `<div class="tq-you">⭐ +${TypedQ.POINTS.choices}</div>`);
    document.getElementById("pfb").innerHTML += `<div class="btnrow"><button class="bigbtn grey" id="pAgain">${U("🔁 Try it again", "ลองใหม่อีกครั้ง")}</button><button class="bigbtn" id="pNext">${round.some((_, j) => picks[j] === undefined) ? U("Next question ➡", "ข้อถัดไป") : U("See how I did 🏁", "ดูผล")}</button></div>`;
    document.getElementById("pAgain").onclick = () => { q.again = true; q.chose = false; q.prevT = typedI[i]; ask(); };   // practice only: points and score keep the first answer
    document.getElementById("pNext").onclick = () => {
      const next = round.findIndex((_, j) => j > i && picks[j] === undefined);
      const any = round.findIndex((_, j) => picks[j] === undefined);
      i = next >= 0 ? next : any;
      i >= 0 ? ask() : end();
    };
    if (!review) document.getElementById("pfb").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function end() {
    unsent = false;
    try {   // fair learning points (21 Dec 2026): the row carries the best points on each question of this unit's bank, so repeats never add
      saveScore(typeof FairPoints !== "undefined" ? FairPoints.masteryRow((location.pathname.includes("/health/") ? "health" : location.pathname.includes("/p6-english") ? "english" : "maths"), TEST_UNIT(), bank.map(x => x.id), { time: Math.round((Date.now() - t0p) / 1000) })
        : { unit: TEST_UNIT(), section: "Whole unit", activity: "Practice", score: right, total: round.length, time: Math.round((Date.now() - t0p) / 1000) });
    } catch (e) { }
    const msg = right === round.length ? "Perfect! 🌟" : right >= round.length * 0.7 ? "Great work! 🎉" : "Good practice! Keep going 💪";
    view().innerHTML = `<div class="panel">${unitHead("✏️ Practice")}
      <div class="bigscore">${right} / ${round.length}</div><p style="text-align:center;font-weight:900;font-size:1.2em">⭐ ${pts} ${U("points", "คะแนน")}</p><p style="text-align:center;font-weight:800">${msg}</p>
      <div class="btnrow">
        ${wrong.length ? `<button class="bigbtn orange" id="pWrong">🔁 Try my wrong ones again (${wrong.length})</button>` : ""}
        <button class="bigbtn" id="pSame">🔁 Try these ${round.length} again</button>
        <button class="bigbtn green" id="pMore">Next ${PRACTICE_N} questions ▶</button>
        <button class="bigbtn dark" id="pTest">📝 I'm ready for the Unit Test</button>
      </div></div>`;
    const w = document.getElementById("pWrong");
    if (w) w.onclick = () => start(shuffle(wrong.map(x => bank[x.id])));
    document.getElementById("pSame").onclick = () => start(shuffle(round.map(x => bank[x.id])));
    document.getElementById("pMore").onclick = () => start(pickRound());
    document.getElementById("pTest").onclick = () => { mode = "test"; renderTabs(); go(); };
  }
  intro();
}

// =============== UNIT TEST ===============
async function UnitTest() {
  let bank;
  try { bank = await loadBank(); } catch (e) { return noBank(); }
  let bankB = [];
  try { bankB = await loadFormB(); } catch (e) { }
  let begin = null;
  let form = "A", pool = bank, n = Math.min(TEST_N, bank.length);
  const bestKey = () => form === "B" ? `testBestB_${UNIT_ID}` : `testBest_${UNIT_ID}`;
  let qs = [], answers = [], flags = [], i = 0, t0 = 0, timer = null, finished = false;
  const guard = e => { e.preventDefault(); e.returnValue = ""; };
  // A link to another page (Games, Leaderboard...) while the test is open: our own kind question, never the browser's "Leave site?" box (25 Dec 2026)
  const linkGuard = e => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || !window.TEST_RUNNING || a.target === "_blank" || (a.getAttribute("href") || "").startsWith("#")) return;
    const th = typeof thaiOn === "function" && thaiOn();
    if (confirm("Your Unit Test is still open. If you go now, this try is not saved. Go anyway?" + (th ? "\nแบบทดสอบยังเปิดอยู่ ถ้าไปตอนนี้ คำตอบรอบนี้จะไม่ถูกบันทึก ไปเลยไหม" : ""))) cleanup();
    else { e.preventDefault(); e.stopImmediatePropagation(); }
  };
  cleanup = () => { clearInterval(timer); window.removeEventListener("beforeunload", guard); document.removeEventListener("click", linkGuard, true); window.TEST_RUNNING = false; };

  function intro() {
    const best = store.get(`testBest_${UNIT_ID}`, null), bestB = store.get(`testBestB_${UNIT_ID}`, null);
    const s = getStudent();
    view().innerHTML = `<div class="panel">${unitHead("📝 Unit Test")}
      <ul class="rules">
        <li><b>${n} questions</b> from the whole unit. <b>Test B</b> has different questions from the lessons</li>
        <li><b>${TEST_MIN} minutes</b> ⏱️ (the test ends by itself when time is up)</li>
        <li>✍️ Most questions: <b>type the answer</b>. Capitals don't matter, small spelling slips are OK and units are optional</li>
        <li>🔀 Every test is different: the questions are picked from a bank of ${pool.length} and mixed up, and so are the choices</li>
        <li>🔢 Use the numbers on the right to go back and change any answer. 🚩 Flag a question to check it later. Only <b>Submit</b> sends your score</li>
        <li>Each right answer counts the same, typed or chosen: your score out of 20 x 10 gives up to <b>200 learning points</b>, the same for everyone. Your test score is saved for your teacher</li>
      </ul>
      ${s ? `<p>Taking the test as <b>${esc(s.name)}</b> (${esc(s.cls)})</p>` : ""}
      ${best ? `<p class="pill">🏅 Your best on Test A: <b>${best.score} / ${best.total}</b> in ${fmtTime(best.time)}</p>` : ""}
      ${bestB ? `<p class="pill">🏅 Your best on Test B: <b>${bestB.score} / ${bestB.total}</b> in ${fmtTime(bestB.time)}</p>` : ""}
      <p class="pill">🐢 Take your time. Read each question, work it out, then check before you submit.</p>
      <div class="btnrow"><button class="bigbtn green" id="tStart">Start Test A ▶</button>${bankB.length >= 10 ? `<button class="bigbtn" id="tStartB">Start Test B ▶</button>` : ""}</div></div>`;
    begin = f => {
      if (!getStudent()) { askName(true); return; }
      form = f; pool = f === "B" ? bankB : bank; n = Math.min(TEST_N, pool.length);
      qs = shuffle(pool).slice(0, n).map(prep);
      answers = new Array(n).fill(-1); flags = new Array(n).fill(false);
      i = 0; t0 = Date.now(); finished = false;
      window.addEventListener("beforeunload", guard);
      document.addEventListener("click", linkGuard, true);
      window.TEST_RUNNING = true;
      timer = setInterval(tick, 500);
      draw();
    };
    document.getElementById("tStart").onclick = () => begin("A");
    const sb = document.getElementById("tStartB");
    if (sb) sb.onclick = () => begin("B");
  }

  function left() { return Math.max(0, TEST_MIN * 60 - Math.floor((Date.now() - t0) / 1000)); }
  function tick() {
    const el = document.getElementById("tClock");
    const l = left();
    if (el) { el.textContent = "⏱️ " + fmtTime(l); el.classList.toggle("low", l <= 120); }
    if (l <= 0 && !finished) submit(true);
  }

  function draw() {
    const q = qs[i];
    const done = answers.filter(given).length;
    view().innerHTML = `<div class="panel">
      <div class="testbar"><span>📝 ${form === "B" ? "Test B · " : ""}Question ${i + 1} / ${n}</span><span id="tClock" class="clock">⏱️ ${fmtTime(left())}</span><span id="tAnswered" aria-live="polite">✔ ${done} answered</span></div>
      <div class="tlayout"><aside class="tside"><div class="tside-t">🔢 Questions</div>
      <div class="navgrid" role="navigation" aria-label="Jump to a question">${qs.map((_, k) => `<button class="${k === i ? "cur" : ""} ${given(answers[k]) ? "done" : ""} ${flags[k] ? "flag" : ""}" data-k="${k}" aria-label="Question ${k + 1}${given(answers[k]) ? ", answered" : ""}${flags[k] ? ", flagged" : ""}">${k + 1}</button>`).join("")}</div>
      <p class="small tside-key">Blue = answered · 🚩 = check later. Tap a number to go back.</p></aside><div class="tmain">
      <div class="q-card"><div class="q-head"><span>Question ${i + 1}</span></div>
      <div class="q-body"><div class="q-text">${q.q}</div>${fig(q.fig)}
        ${q.typed ? TypedQ.testBox(answers[i]) : `<div class="popts">${q.opts.map((o, k) => `<button class="popt ${answers[i] === k ? "picked" : ""}" data-k="${k}"><b class="let">${LETTERS[k]}</b><span>${o.o}</span></button>`).join("")}</div>`}
      </div></div>
      <div class="btnrow"><button class="bigbtn grey tflag ${flags[i] ? "on" : ""}" id="tFlag">${flags[i] ? "🚩 Flagged to check" : "🏳️ Flag to check later"}</button></div>
      </div></div>
      <div class="btnrow">
        <button class="bigbtn grey" id="tPrev" ${i === 0 ? "disabled" : ""}>⬅ Back</button>
        ${i < n - 1 ? `<button class="bigbtn" id="tNext">Next ➡</button>` : ""}
        <button class="bigbtn orange" id="tSubmit">Submit test ✅</button>
      </div></div>`;
    view().querySelectorAll(".popt").forEach(b => b.onclick = () => { answers[i] = +b.dataset.k; draw(); });
    const tin = document.getElementById("tqIn");
    if (tin) {
      try { tin.focus({ preventScroll: true }); } catch (e) { }
      tin.oninput = () => {
        answers[i] = tin.value;
        const nb = view().querySelector(`.navgrid button[data-k="${i}"]`);
        if (nb) nb.classList.toggle("done", given(tin.value));
        const progress = document.getElementById("tAnswered");
        if (progress) {
          const text = `✔ ${answers.filter(given).length} answered`;
          if (progress.textContent !== text) progress.textContent = text;
        }
      };
      tin.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); if (i < n - 1) { i++; draw(); } } };
    }
    view().querySelectorAll(".navgrid button").forEach(b => b.onclick = () => { i = +b.dataset.k; draw(); });
    const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
    on("tPrev", () => { i--; draw(); });
    on("tNext", () => { i++; draw(); });
    on("tSubmit", () => submit(false));
    on("tFlag", () => { flags[i] = !flags[i]; draw(); });
  }

  function submit(timeUp) {
    const blank = answers.filter(a => !given(a)).length;
    const fl = flags.map((f, k) => f ? k + 1 : 0).filter(Boolean);
    if (!timeUp && (blank || fl.length) && !confirm(`${blank ? `You have ${blank} question${blank > 1 ? "s" : ""} with no answer. ` : ""}${fl.length ? `Flagged to check: ${fl.join(", ")}. ` : ""}Submit anyway?`)) return;
    finished = true;
    cleanup();
    const time = Math.min(TEST_MIN * 60, Math.floor((Date.now() - t0) / 1000));
    const score = qs.reduce((s, q, k) => s + (isRight(q, answers[k]) ? 1 : 0), 0);
    saveScore({ unit: (isNaN(Number(DATA.unit)) ? "Review" : Number(DATA.unit)), section: form === "B" ? "Whole unit, Test B" : "Whole unit", activity: "Unit Test", score, total: n, time });
    const best = store.get(bestKey(), null);
    const isBest = !best || score > best.score || (score === best.score && time < best.time);
    if (isBest) store.set(bestKey(), { score, total: n, time });
    if (form === "A") try { const f = new Set(store.get(`practiceFix_${UNIT_ID}`, [])); qs.forEach((q, k) => { if (!isRight(q, answers[k])) f.add(q.id); }); store.set(`practiceFix_${UNIT_ID}`, [...f]); } catch (e) { }
    const typedRight = qs.reduce((s, q, k) => s + (typeof answers[k] === "string" && isRight(q, answers[k]) ? 1 : 0), 0);
    // The points shown here are exactly the points the Academic leaderboard counts for this test (25 Dec 2026):
    // a Unit Test is the same for everyone, score out of 20 x 10, up to 200, best try only.
    const points = typeof FairPoints !== "undefined" ? FairPoints.academicPoints({ activity: "Unit Test", score, total: n }) : Math.round(score / n * 20) * 10;
    try { TypedQ.addPoints(points); } catch (e) { }
    const pct = score / n;
    const msg = pct === 1 ? "Perfect score! 🌟🌟🌟" : pct >= 0.8 ? "Excellent! 🎉" : pct >= 0.5 ? "Good effort! 👍" : "Keep practising, you can do it! 💪";
    view().innerHTML = `<div class="panel">${unitHead("📝 Unit Test results")}
      ${timeUp ? `<p class="pill">⏰ Time was up, so your test was sent in.</p>` : ""}
      ${!timeUp && time < RUSH_SEC ? `<p class="pill rush" style="background:#fff1db">🐢 ${U(`You finished in ${fmtTime(time)}. That is very fast for ${n} questions. Next time read each question, work it out, then check your answer.`, "ทำเร็วมาก ครั้งหน้าอ่านโจทย์ให้ดี คิด แล้วตรวจคำตอบ")}</p>` : ""}
      <div class="bigscore">${score} / ${n}</div>${form === "B" ? `<p style="text-align:center" class="small">Test B</p>` : ""}
      <p style="text-align:center;font-weight:900;font-size:1.2em">⭐ ${points} / 200 learning points · ⏱️ ${fmtTime(time)}</p>
      <p style="text-align:center;font-weight:800">${msg}${isBest ? "<br>🏅 Your best score so far!" : ""}</p>
      <div class="btnrow"><a class="bigbtn dark staff-only" href="leaderboard.html?u=${UNIT_ID}">🏅 See the leaderboard</a>
        <button class="bigbtn green" id="tAgain">Take a new test</button>${form === "A" && bankB.length >= 10 ? `<button class="bigbtn" id="tTryB">Try Test B</button>` : ""}</div>
      <h3 style="margin-top:20px">Check your answers</h3>
      ${qs.map((q, k) => {
        const a_ = answers[k];
        const mine = typeof a_ === "string" ? (a_.trim() ? { o: a_.replace(/[<>&]/g, ""), typed: true } : null) : a_ >= 0 ? q.opts[a_] : null;
        const ok = isRight(q, a_);
        const right = q.opts.find(o => o.ok).o;
        return `<div class="review ${ok ? "good" : "bad"}">
          <div class="rq"><b>${k + 1}.</b> ${q.q} <span class="badge">📖 ${esc(q.src)}</span></div>${fig(q.fig, "small")}
          <div>${mine && mine.typed ? "✍️ " : ""}Your answer: <b>${mine ? mine.o : "(no answer)"}</b> ${ok ? "✅" : "❌"}</div>
          ${ok ? "" : `<div>Right answer: <b><u>${right}</u></b></div>`}
          ${!ok && mine && q.wrongWhy && q.wrongWhy[mine.o] ? `<div class="why wrongwhy">❌ ${q.wrongWhy[mine.o]}</div>` : ""}
          <div class="why">💡 ${q.why}</div>${q.fig ? "" : whyFig(q.src)}</div>`;
      }).join("")}</div>`;
    document.getElementById("tAgain").onclick = () => { go(); };
    const tb_ = document.getElementById("tTryB"); if (tb_) tb_.onclick = () => begin("B");
    window.scrollTo({ top: document.getElementById("unitBar").offsetTop - 10, behavior: "smooth" });
  }
  intro();
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
