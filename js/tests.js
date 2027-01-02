// Whole-unit Practice and Unit Test. Questions come from content/bankXX.json.

const TEST_N = 20;          // questions in a Unit Test
const TEST_MIN = 30;        // minutes for a Unit Test
const PRACTICE_N = 10;      // questions in one practice round
const TEST_UNIT = () => (isNaN(Number(DATA.unit)) ? "Review" : Number(DATA.unit));
const LETTERS = ["A", "B", "C", "D"];
let BANK = null;

async function loadBank() {
  if (BANK) return BANK;
  const data = DATA;
  const r = await fetch(`content/bank${UNIT_ID}.json`, { cache: "no-cache" });
  if (!r.ok) throw new Error("no bank");
  const raw = (await r.json()).questions;
  // content/wrongXX.json (from tools/build_wrongwhy.py): why each wrong option is wrong. Missing file = no reasons.
  const ww = await fetch(`content/wrong${UNIT_ID}.json`, { cache: "no-cache" }).then(x => x.ok ? x.json() : []).catch(() => []);
  const bank = thaiBank(JSON.parse(JSON.stringify(raw))).map((q, i) => {
    const w = ww[i] && raw[i].q.replace(/<[^>]+>/g, "").startsWith(ww[i].q) ? ww[i].wrong : null;
    const wrongWhy = {};
    if (w) q.options.forEach((o, j) => { const r_ = w[raw[i].options[j]]; if (r_) wrongWhy[o] = U(r_[0], r_[1]); });
    return { ...q, id: i, wrongWhy, en: raw[i].q, a0: raw[i].options[0], wr: raw[i].options.slice(1) };
  });
  if (DATA === data) BANK = bank;
  return bank;
}

// Unit Test B: the unit's lesson quiz questions that are not in Test A (content/formbXX.json, from tools/build_formb.py)
let FORMB = null;
async function loadFormB() {
  if (FORMB) return FORMB;
  const data = DATA;
  const r = await fetch(`content/formb${UNIT_ID}.json`, { cache: "no-cache" });
  if (!r.ok) throw new Error("no form B");
  const raw = (await r.json()).questions;
  const bank = thaiBank(JSON.parse(JSON.stringify(raw))).map((q, i) => ({ ...q, id: "b" + i, wrongWhy: {}, en: raw[i].q, a0: raw[i].options[0], wr: raw[i].options.slice(1) }));
  if (DATA === data) FORMB = bank;
  return bank;
}
// Every book question (Do and Learn, Exercise, Review, end pages) from content/guidedXX.json (tools/build_guided.py),
// joined with the unit's own Guided Answers (DATA has the Thai lines, RAW the English).
let BOOK = null;
async function loadBook() {
  if (BOOK) return BOOK;
  const data = DATA, book = [];
  try {
    const r = await fetch(`content/guided${UNIT_ID}.json`, { cache: "no-cache" });
    if (!r.ok) return book;
    const g = (await r.json()).questions;
    g.forEach(x => {
      const si = data.sections.findIndex(s => s.id === x.sec);
      if (si < 0) return;
      const d = data.sections[si].questions[x.qi], raw = RAW.sections[si].questions[x.qi];
      if (!d || !raw || raw.label !== x.label) return;          // the unit file changed: skip until tools/build_guided.py is run again
      book.push({ id: `g${x.sec}_${x.scoreQi ?? x.qi}`, sec: si, d, raw, info: x.steps, final: x.final, label: x.label, page: x.page });
    });
  } catch (e) { book.length = 0; }
  book.sort((a, b) => Number(a.page || Infinity) - Number(b.page || Infinity) || a.sec - b.sec);
  if (DATA === data) BOOK = book;
  return book;
}
// Book questions that the Unit Test bank does not already have, asked like the book's answer line ("Perimeter = ?")
function bookTestQs(book) {
  return book.filter(b => b.final && !b.final.dup).map(b => {
    const d = b.d, f = b.final;
    return { id: b.id, q: `${d.q}<div class="q-line">✍️ ${U("Answer:", "คำตอบ:")} <b>${esc(f.line)}</b></div>`, options: [f.a0].concat(f.wr), why: d.why,
      src: `${plain(b.label)}, p.${b.page}`, fig: d.fig || d.origFig || d.contextArt || null, wrongWhy: {}, en: plain(b.raw.q), a0: f.a0, wr: f.wr };
  });
}
const RUSH_SEC = 120;   // a Unit Test sent in faster than this gets the slow-down note

function prep(q) {
  // shuffle the options but remember which one is right
  // "None of these" / "All of the above" stays last, the rest are mixed (25 Dec 2026)
  const all = q.options.map((o, k) => ({ o, ok: k === 0, k })), last = all.filter(x => /^(none|all|both|neither) of (these|them|the above)/i.test(String(x.o).replace(/<[^>]+>/g, "")));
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
  const epoch = viewEpoch;
  let bank;
  try { bank = await loadBank(); } catch (e) { if (epoch === viewEpoch) return noBank(); return; }
  const seenKey = `practiceSeen_${UNIT_ID}`;
  const fixKey = `practiceFix_${UNIT_ID}`;   // questions answered wrong (Practice or Unit Test), kept on this device until answered right
  const fixList = () => store.get(fixKey, []).filter(id => bank[id]);
  const book = await loadBook();
  if (epoch !== viewEpoch || mode !== "practice") return;
  const stepIds = [].concat(...book.map(b => b.info.map((x, k) => x ? `${b.id}_${k}` : null).filter(Boolean)));
  const allIds = () => bank.map(x => x.id).concat(stepIds);   // fair learning points: test-bank questions and book steps, best try each
  let round = [], i = 0, right = 0, wrong = [], picks = [], typedI = [], pts = 0, t0p = 0;
  let lastPictureIndex = -1;
  // Points earned in a round that is never finished still reach the leaderboard (25 Dec 2026): the best-points row
  // is sent when the page is hidden or closed. Sending it twice is safe, only the best try per question counts.
  let unsent = false;
  const sendBest = () => {
    if (!unsent || typeof FairPoints === "undefined" || !bank) return;
    unsent = false;
    try { saveScore(FairPoints.masteryRow((location.pathname.includes("/health/") ? "health" : location.pathname.includes("/p6-english") ? "english" : "maths"), TEST_UNIT(), allIds(), { time: Math.round((Date.now() - t0p) / 1000) })); } catch (e) { }
  };
  const onHidden = () => { if (document.visibilityState === "hidden") sendBest(); };
  window.addEventListener("pagehide", sendBest);
  document.addEventListener("visibilitychange", onHidden);
  cleanup = () => { sendBest(); window.removeEventListener("pagehide", sendBest); document.removeEventListener("visibilitychange", onHidden); };

  function intro() {
    const seen = store.get(seenKey, []);
    const bdone = book.filter(b => bookDone().has(b.id)).length;
    view().innerHTML = `<div class="panel">${unitHead("✏️ Practice", `${bank.length + book.length} questions`)}
      ${book.length ? `<div class="q-card"><div class="q-head"><span>🧭 ${U("Every book question, step by step", "โจทย์ทุกข้อในหนังสือ ทีละขั้น")}</span><span class="badge">📖 ${book.length}</span></div><div class="q-body">
        <p>${U("Work out each step yourself: type the missing number, or pick it. Each book question is worth 10 points, shared out across its steps. A hint costs a fifth of that step, the choices cost half. These are Practice points, kept apart from Unit Test points.", "คิดทีละขั้นเอง พิมพ์ตัวเลขที่หายไป หรือเลือก โจทย์แต่ละข้อมี 10 คะแนน แบ่งให้แต่ละขั้น ใช้คำใบ้เสีย 1 ใน 5 ของขั้นนั้น ดูตัวเลือกเสียครึ่งหนึ่ง เป็นคะแนนฝึกทำ แยกจากคะแนนสอบท้ายบท")}</p>
        <p class="pill">${U(`You have finished <b>${bdone}</b> of <b>${book.length}</b> book questions.`, `ทำเสร็จแล้ว <b>${bdone}</b> จาก <b>${book.length}</b> ข้อ`)}</p>
        <div class="btnrow"><button class="bigbtn green" id="pBook">${bdone ? U("🧭 Carry on ▶", "ทำต่อ") : U("🧭 Start step by step ▶", "เริ่มทีละขั้น")}</button></div></div></div>
      <h3 style="margin-top:18px">⚡ ${U("Quick questions", "คำถามเร็ว")}</h3>` : ""}
      <p>No timer and no pressure. 🙂 Type your answer (or tap it) and you will see straight away if it is right, with an explanation. ✍️ Typed answers earn the most points.</p>
      <p class="pill">You have practised <b>${seen.length}</b> of <b>${bank.length}</b> questions.</p>
      ${fixList().length ? `<p class="pill fixpill">🔁 ${U(`You have <b>${fixList().length}</b> question${fixList().length > 1 ? "s" : ""} to fix. They leave this list when you get them right.`, `มี <b>${fixList().length}</b> ข้อที่ต้องแก้ ข้อจะหายไปเมื่อตอบถูก`)}</p>` : ""}
      <div class="btnrow">${fixList().length ? `<button class="bigbtn orange" id="pFix">${U(`🔁 Fix my mistakes (${Math.min(fixList().length, PRACTICE_N)})`, "แก้ข้อที่ผิด")}</button>` : ""}<button class="bigbtn green" id="pStart">Start ${PRACTICE_N} questions ▶</button></div></div>`;
    document.getElementById("pStart").onclick = () => start(pickRound());
    const pb = document.getElementById("pBook");
    if (pb) pb.onclick = () => { t0p = t0p || Date.now(); BookSteps(book, () => { unsent = true; }, () => { sendBest(); intro(); }); };
    const fx = document.getElementById("pFix");
    if (fx) fx.onclick = () => start(shuffle(fixList().map(id => bank[id])).slice(0, PRACTICE_N));
  }
  function pickRound() {
    const seen = new Set(store.get(seenKey, []));
    const fresh = shuffle(bank.filter(q => !seen.has(q.id)));
    const old = shuffle(bank.filter(q => seen.has(q.id)));
    return fresh.concat(old).slice(0, PRACTICE_N);
  }
  function start(qs) { lastPictureIndex = -1; round = qs.map(prep); i = 0; right = 0; wrong = []; picks = []; typedI = []; pts = 0; t0p = Date.now(); ask(); }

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
    onJump(j => { i = j; lastPictureIndex = -1; ask(); });
    if (picks[i] !== undefined && !q.again) choose(picks[i], true);   // already answered: show it again; "Try it again" lets them answer once more (first answer still counts)
    if (q.fig && i !== lastPictureIndex) UnitPictures.queueReveal(true);
    lastPictureIndex = i;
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
      saveScore(typeof FairPoints !== "undefined" ? FairPoints.masteryRow((location.pathname.includes("/health/") ? "health" : location.pathname.includes("/p6-english") ? "english" : "maths"), TEST_UNIT(), allIds(), { time: Math.round((Date.now() - t0p) / 1000) })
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

// =============== BOOK QUESTIONS, STEP BY STEP (Practice) ===============
// Lawrence, 25 Dec 2026: "in the practice they get everything step by step". Each step asks one small thing
// (the hidden result of that step): type it (10 points), after a hint (7), from 4 choices (5), or look (0).
// Steps go in order. Steps with nothing to work out are read, then Next. The book-style answer comes at the end.
const bookDoneKey = () => { const s = getStudent() || {}; return `bookDone_${UNIT_ID}_${s.name || ""}_${s.cls || ""}`; };
function bookDone() { return new Set(store.get(bookDoneKey(), [])); }
// hide the step's result: the last bold (or the "= 254.34 cm²" at the end), in the English and the Thai line
function maskStep(html, a0) {
  const hide = part => {
    const k = part.lastIndexOf("<b>");
    if (k >= 0) { const e = part.indexOf("</b>", k); if (e > 0 && AnswerCheck.match(plain(part.slice(k, e)), a0, {})) return part.slice(0, k) + '<b class="mask">?</b>' + part.slice(e + 4); }
    const j = part.lastIndexOf(a0);
    if (j >= 0) return part.slice(0, j) + '<b class="mask">?</b>' + part.slice(j + a0.length);
    const num = (String(a0).match(/\d[\d,]*(?:\.\d+)?/) || [])[0];          // the Thai line can write the unit in Thai: hide the number
    if (!num) return part;
    const re = new RegExp("(^|[^\\d.,])" + num.replace(/[.,]/g, "\\$&") + "(?![\\d]|[.,]\\d)", "g");
    let m, last = null;
    while ((m = re.exec(part))) last = m;
    return last ? part.slice(0, last.index + last[1].length) + '<b class="mask">?</b>' + part.slice(last.index + last[0].length) : part;
  };
  // the same result written again later in the step ("So ∠p = ∠q = 60°", "(18 + 1 = 19)") is hidden too,
  // unless the answer is a bare small number (a solid's number, "2 square ends")
  const num = (String(a0).match(/\d[\d,]*(?:\.\d+)?/) || [])[0];
  const after = num && (/[^\d\s.,]/.test(String(a0).replace(num, "")) || Number(num.replace(/,/g, "")) >= 10);
  const later = part => {
    const k = part.indexOf('<b class="mask">?</b>');
    if (!after || k < 0) return part;
    const re = new RegExp("(^|[^\\d.,])" + num.replace(/[.,]/g, "\\$&") + "(?![\\d]|[.,]\\d)(\\s*(?:cm²|m²|cm³|m³|cm|m|°))?", "g");
    const tail = part.slice(k).replace(re, (m, pre) => (pre || "") + '<b class="mask">?</b>');
    return part.slice(0, k) + tail;
  };
  // The scored answer may be a Thai tool or shape name rather than a number.
  // Hide only the exact translated target in the Thai part, not other givens.
  const thaiResult = {
    "ruler":"ไม้บรรทัด", "compass":"วงเวียน", "protractor":"ไม้โปรแทรกเตอร์", "set square":"ไม้ฉาก",
    "diameter":"เส้นผ่านศูนย์กลาง", "radius":"รัศมี", "center":"จุดศูนย์กลาง", "centre":"จุดศูนย์กลาง",
    "equilateral":"ด้านเท่า", "circumference":"เส้นรอบวง", "chord":"คอร์ด",
    "cylinder":"ทรงกระบอก", "sphere":"ทรงกลม", "prism":"ปริซึม", "cone":"กรวย",
    "pyramid":"พีระมิด", "triangular pyramid":"พีระมิดฐานสามเหลี่ยม"
  }[String(a0).trim().toLowerCase()];
  const parts = html.split('<span class="th" lang="th">');
  return parts.map((p, i) => {
    let result = later(hide(p));
    if (i && thaiResult) {
      const mask = '<b class="mask">?</b>';
      result = result.split('<b>' + thaiResult + '</b>').join(mask).split(thaiResult).join(mask);
    }
    return result;
  }).join('<span class="th" lang="th">');
}
// "62 cm" → "6_ cm", "8 cm" → "_ cm": how many digits, without giving a one-digit answer away
const pt = n => String(Math.round((n || 0) * 10) / 10);
function hintShape(a0) { const a = String(a0), many = (a.match(/\d/g) || []).length > 1; let first = true; return a.replace(/\d/g, c => { if (first && many) { first = false; return c; } first = false; return "_"; }); }
function BookSteps(book, onPoints, onExit) {
  const site = "maths";
  let i = Math.max(0, book.findIndex(b => !bookDone().has(b.id))), k = 0, got = [], tries = 0, hint = false, chose = false, fb = "";
  const figsOf = b => b.d.stepFigs || (typeof autoStepFigs === "function" ? autoStepFigs(b.d) : b.d.steps.map(() => b.d.fig));
  const base = b => b.d.fig || b.d.origFig || b.d.contextArt || null;
  function preFig(b, j) {                                    // before the step is answered: no picture that gives the answer away
    if (b.d.stepFigs) return j ? b.d.stepFigs[j - 1] : base(b);
    const f = b.d.fig;
    if (!f || f.img || typeof stepFocus !== "function") return base(b);
    const fc = stepFocus(b.d.steps[j], f);
    return fc ? Object.assign({}, f, { focus: fc }) : f;
  }
  function open(j) { i = j; k = 0; got = []; reset(); draw(); }
  function reset() { tries = 0; hint = false; chose = false; fb = ""; }
  function award(p) {
    const b = book[i];
    got[k] = p;
    if (typeof FairPoints !== "undefined") FairPoints.mastery(site, TEST_UNIT(), `${b.id}_${k}`, p);
    if (p > 0) onPoints();
  }
  function next() { k++; reset(); if (k >= book[i].d.steps.length) { const d = bookDone(); d.add(book[i].id); store.set(bookDoneKey(), [...d]); } draw(); }
  function draw() {
    const b = book[i], d = b.d, n = d.steps.length, figs = figsOf(b), info = b.info;
    const asks = info.filter(Boolean).length, done = k >= n, inf = done ? null : info[k];
    const step = asks ? 10 / asks : 0;                       // a book question is worth 10 (Lawrence: "5 steps, 1 point each" scaled to 10), so redoing never farms
    const answered = got[k] !== undefined;
    const earned = got.reduce((a, p) => a + (p || 0), 0);
    const pastSteps = d.steps.slice(0, k).map((st, j) => `<div class="step old"><b class="n">${U(`Step ${j + 1}:`, `ขั้นที่ ${j + 1}:`)}</b> ${st}${info[j] ? ` <span class="badge">${got[j] ? "✅ +" + pt(got[j]) : "👀 0"}</span>` : ""}</div>`).join("");
    let cur = "", pic = null;
    if (!done) {
      const label = `<b class="n">${U(`Step ${k + 1} of ${n}:`, `ขั้นที่ ${k + 1} จาก ${n}:`)}</b> `;
      if (!inf) {
        cur = `<div class="step new slide">${label}${d.steps[k]}</div><!--STEP_PICTURE--><div class="btnrow"><button class="bigbtn" id="bsNext">${U("Got it, next step ➡", "เข้าใจแล้ว ขั้นต่อไป")}</button></div>`;
        pic = figs[k] || base(b);
      } else if (answered) {
        cur = `<div class="step new slide">${label}${d.steps[k]}</div><!--STEP_PICTURE-->${fb}<div class="btnrow"><button class="bigbtn" id="bsNext">${k + 1 < n ? U("Next step ➡", "ขั้นต่อไป") : U("See the answer 🏁", "ดูคำตอบ")}</button></div>`;
        pic = figs[k] || base(b);
      } else {
        const opts = chose ? shuffle([inf.a0].concat(inf.wr)) : null;
        cur = `<div class="step new slide">${label}${maskStep(d.steps[k], inf.a0)}</div><!--STEP_PICTURE-->
          <p class="small">${U("What goes in the box?", "ช่องว่างคือเท่าไร")}</p>
          ${chose ? `<div class="popts">${opts.map((o, j) => `<button class="popt" data-o="${esc(o)}"><b class="let">${LETTERS[j]}</b><span>${o}</span></button>`).join("")}</div>`
            : `<div class="tq"><div class="tq-row"><input id="bsIn" class="tq-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
              <button class="bigbtn green tq-go" id="bsGo" type="button">${U("Check ✔", "ตรวจ")}</button></div>
              <div class="tq-help">${hint ? "" : `<button class="tq-chip" id="bsHint" type="button">💡 ${U("Hint", "คำใบ้")}</button>`}
              <button class="tq-chip" id="bsChoices" type="button">🔢 ${U("Show choices", "ดูตัวเลือก")}</button>
              <button class="tq-chip" id="bsShow" type="button">👀 ${U("Show me (0)", "ดูคำตอบ (0)")}</button></div></div>`}
          ${hint ? `<div class="hint-box">💡 ${d.hint ? d.hint + "<br>" : ""}${U("It looks like this:", "คำตอบหน้าตาแบบนี้:")} <b>${esc(hintShape(inf.a0))}</b></div>` : ""}${fb}`;
        pic = preFig(b, k);
      }
      const image = fig(pic);
      cur = cur.replace("<!--STEP_PICTURE-->", image);
    }
    const bookAns = done ? `<div class="answer-box"><div>${U("Answer:", "คำตอบ")} <span class="final">${d.answer}</span></div>${d.answerHtml || ""}${d.answerFig ? fig(d.answerFig) : ""}<div class="why">✅ WHY${thaiOn() ? " (เพราะอะไร)" : ""}: ${d.why}</div></div>
      <p class="pill" style="text-align:center">⭐ ${U(`${pt(earned)} of 10 points on this question`, `ได้ ${pt(earned)} จาก 10 คะแนนในข้อนี้`)}</p>
      <div class="btnrow"><button class="bigbtn grey" id="bsAgain">${U("🔁 Do it again", "ทำอีกครั้ง")}</button>${i < book.length - 1 ? `<button class="bigbtn orange" id="bsNextQ">${U("Next question ➡", "ข้อถัดไป")}</button>` : `<button class="bigbtn green" id="bsEnd">${U("🏁 All done", "เสร็จแล้ว")}</button>`}</div>` : "";
    const marks = book.map(x => bookDone().has(x.id) ? "✅" : "");
    view().innerHTML = `<div class="panel">${unitHead(U("🧭 Book questions, step by step", "โจทย์ในหนังสือ ทีละขั้น"), U(`Question ${i + 1} of ${book.length}`, `ข้อ ${i + 1} จาก ${book.length}`))}
      <div class="progress"><div style="width:${(marks.filter(Boolean).length / book.length) * 100}%"></div></div>${withSide(`
      <div class="q-card"><div class="q-head"><span>${d.label}</span><span class="badge">📖 p.${b.page}</span></div>
      <div class="q-body"><div class="q-text">${d.q}</div>
        <p class="small">⭐ ${asks ? U(`${asks} step${asks > 1 ? "s" : ""} to work out: 10 points in all (${pt(step)} a step)`, `มี ${asks} ขั้นให้คิด รวม 10 คะแนน (ขั้นละ ${pt(step)})`) : U("Read each step, then press Next.", "อ่านทีละขั้น แล้วกดถัดไป")}</p>
        ${pastSteps}${cur}${done ? fig(figs[n - 1] || base(b)) : ""}${bookAns}
        <div class="workspace no-print">✏️ ${U("Working space", "พื้นที่ทดเลข")}</div></div></div>
      <div class="btnrow"><button class="bigbtn grey" id="bsBack">${U("⬅ Back to Practice", "กลับไปฝึกทำ")}</button>
        <button class="bigbtn grey" id="bsPrevQ" ${i === 0 ? "disabled" : ""}>${U("⬅ Previous question", "ข้อก่อนหน้า")}</button>
        <button class="bigbtn grey" id="bsSkip" ${i === book.length - 1 ? "disabled" : ""}>${U("Next question ➡", "ข้อถัดไป")}</button></div>`,
      sideList(thaiOn() ? "🧭 Book questions · โจทย์ในหนังสือ" : "🧭 Book questions", book.map(x => `${plain(x.label)} (p.${x.page})`), i, marks))}</div>`;
    const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
    on("bsNext", next);
    on("bsAgain", () => open(i));
    on("bsNextQ", () => open(i + 1));
    on("bsSkip", () => open(i + 1));
    on("bsPrevQ", () => open(i - 1));
    on("bsBack", onExit);
    on("bsEnd", onExit);
    onJump(j => open(j));
    // Keep this book-step picture in view after navigation, without scrolling
    // over a reader who has touched or moved the page. No marking/points logic.
    const current = view().querySelector(".q-body .step.new.slide");
    const picture = current && view().querySelector(".q-body svg.diagram, .q-body img[data-unit-picture]");
    if (picture) {
      let readerMoved = false;
      const signal = () => { readerMoved = true; };
      const events = ["wheel", "touchstart", "pointerdown", "keydown"];
      events.forEach(name => window.addEventListener(name, signal, {passive:true, once:true}));
      const align = () => {
        if (readerMoved || !picture.isConnected) return;
        const top = Math.max(document.querySelector(".topbar")?.getBoundingClientRect().bottom || 0,
          document.querySelector(".bookbar")?.getBoundingClientRect().bottom || 0) + 10;
        const bottom = innerHeight - 12, r = picture.getBoundingClientRect(), a = current.getBoundingClientRect();
        const start = r.bottom - a.top <= bottom - top ? Math.min(a.top,r.top) : r.top;
        let shift = r.bottom > bottom ? r.bottom - bottom : start < top ? start - top : 0;
        if (start - shift < top) shift = start - top;
        if (Math.abs(shift) > 1) window.scrollBy({top:shift,behavior:"auto"});
      };
      requestAnimationFrame(align);
      setTimeout(() => { events.forEach(name => window.removeEventListener(name, signal)); requestAnimationFrame(align); }, 180);
    }
    if (!inf || answered) return;
    const right = (p, how) => { award(p); fb = `<div class="fb-box good">✅ <b>${U("Correct!", "ถูกต้อง!")}</b> ${how ? `<span class="small">${how}</span>` : ""} ⭐ +${pt(p)}</div>`; draw(); };
    const reveal = text => { award(0); fb = `<div class="fb-box bad">${text ? `${U("You wrote:", "เธอตอบ:")} <b>${esc(text)}</b> ❌<br>` : ""}${U("The answer is", "คำตอบคือ")} <b><u>${inf.a0}</u></b>. ${U("Read the step again, then carry on.", "อ่านขั้นนี้อีกครั้ง แล้วทำต่อ")}</div>`; draw(); };
    view().querySelectorAll(".popt").forEach(btn => btn.onclick = () => btn.dataset.o === String(inf.a0) ? right(step * 0.5) : reveal(btn.dataset.o));
    const inp = document.getElementById("bsIn");
    if (inp) {
      try { inp.focus({ preventScroll: true }); } catch (e) { }
      const go = () => {
        const v = inp.value.trim();
        if (!v) return;
        if (AnswerCheck.match(v, inf.a0, { wrongs: inf.wr })) return right(hint ? step * 0.8 : step);
        tries++;
        if (tries >= 2) return reveal(v);
        fb = `<div class="tq-note bad">❌ ${U("Not quite. Look at the step and try once more!", "ยังไม่ถูก ดูขั้นนี้แล้วลองอีกครั้ง!")}</div>`; draw();
      };
      on("bsGo", go);
      inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go(); } };
    }
    on("bsHint", () => { hint = true; draw(); });
    on("bsChoices", () => { chose = true; fb = ""; draw(); });
    on("bsShow", () => reveal(""));
  }
  open(i);
}

// =============== UNIT TEST ===============
async function UnitTest() {
  const epoch = viewEpoch;
  let bank;
  try { bank = await loadBank(); } catch (e) { if (epoch === viewEpoch) return noBank(); return; }
  let bankB = [];
  try { bankB = await loadFormB(); } catch (e) { }
  const rawBook = await loadBook();
  if (epoch !== viewEpoch || mode !== "test") return;
  const book = bookTestQs(rawBook);
  // One test (25 Dec 2026, Lawrence: "no need of test A and test B"): the pool is every question of the unit
  // (the test bank, the lesson quiz questions and every book question), and each try draws a new set.
  const seenTxt = new Set(), pool = [];
  bank.concat(bankB, book).forEach(q => {
    const k = plain(q.en || q.q).toLowerCase();
    // These source questions deliberately use the identical wording and answer
    // for different solid shapes (e.g. triangular and square pyramids).
    // Retain distinct original figure-bearing questions, not duplicated copies.
    const visual = q.fig && k.trim() === "which solid is this?" ? "|" + JSON.stringify(q.fig) : "";
    const key = k + "|" + q.a0 + visual;
    if (!seenTxt.has(key)) { seenTxt.add(key); pool.push(q); }
  });
  let begin = null;
  const n = Math.min(TEST_N, pool.length);
  const bestKey = () => `testBest_${UNIT_ID}`;
  // questions this login has already had: the next test takes new ones first, so every try and every pupil is different
  const usedKey = () => { const s = getStudent() || {}; return `testUsed_${UNIT_ID}_${s.name || ""}_${s.cls || ""}`; };
  function draw20() {
    const used = new Set(store.get(usedKey(), []));
    let fresh = shuffle(pool.filter(q => !used.has(String(q.id))));
    if (fresh.length < n) { used.clear(); fresh = fresh.concat(shuffle(pool.filter(q => !fresh.includes(q)))); }
    const pick = fresh.slice(0, n);
    pick.forEach(q => used.add(String(q.id)));
    store.set(usedKey(), [...used]);
    return shuffle(pick);
  }
  let qs = [], answers = [], flags = [], i = 0, t0 = 0, timer = null, finished = false;
  let lastPictureIndex = -1;
  const guard = e => { e.preventDefault(); e.returnValue = ""; };
  // A link to another page (Games, Leaderboard...) while the test is open: our own kind question, never the browser's "Leave site?" box (25 Dec 2026)
  const linkGuard = e => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || !window.TEST_RUNNING || a.target === "_blank" || (a.getAttribute("href") || "").startsWith("#")) return;
    const th = typeof thaiOn === "function" && thaiOn();
    if (confirm("Your Unit Test is still open. Your answers are kept, but the clock keeps running. Go anyway?" + (th ? "\nแบบทดสอบยังเปิดอยู่ คำตอบยังเก็บไว้ แต่เวลายังเดินอยู่ ไปเลยไหม" : ""))) cleanup();
    else { e.preventDefault(); e.stopImmediatePropagation(); }
  };
  cleanup = () => { clearInterval(timer); window.removeEventListener("beforeunload", guard); document.removeEventListener("click", linkGuard, true); window.TEST_RUNNING = false; };

  // The open test is kept on this device for this login (refresh, Thai on/off, a dropped connection):
  // the same questions, the same order of choices, the answers, flags and the clock come back.
  const runKey = () => { const s = getStudent() || {}; return `testRun_${UNIT_ID}_${s.name || ""}_${s.cls || ""}`; };
  const saveRun = () => { if (!finished && qs.length) store.set(runKey(), { ids: qs.map(q => String(q.id)), ord: qs.map(q => q.opts.map(o => o.k)), answers, flags, t0, i }); };
  function loadRun() {
    const r = store.get(runKey(), null);
    if (!r || !r.ids || r.ids.length !== n) return null;
    const byId = new Map(pool.map(q => [String(q.id), q]));
    if (!r.ids.every(id => byId.has(id))) return null;
    return { r, qs: r.ids.map((id, j) => { const q = byId.get(id), p = prep(q); const ord = r.ord[j]; if (ord && ord.length === q.options.length) p.opts = ord.map(k => ({ o: q.options[k], ok: k === 0, k })); return p; }) };
  }
  function intro() {
    const best = store.get(bestKey(), null);
    const run = getStudent() ? loadRun() : null;
    const s = getStudent();
    view().innerHTML = `<div class="panel">${unitHead("📝 Unit Test")}
      <ul class="rules">
        <li><b>${n} questions</b> from the whole unit, book questions included</li>
        <li><b>${TEST_MIN} minutes</b> ⏱️ (the test ends by itself when time is up)</li>
        <li>✍️ Most questions: <b>type the answer</b>. Capitals don't matter, small spelling slips are OK and units are optional</li>
        <li>🔀 Every test is different: the questions are picked from all <b>${pool.length}</b> questions of this unit and mixed up, and so are the choices. Each new try gives you questions you have not had yet</li>
        <li>🔢 Use the numbers on the right to go back and change any answer. 🚩 Flag a question to check it later. Only <b>Submit</b> sends your score</li>
        <li>Each right answer counts the same, typed or chosen: your score out of 20 x 10 gives up to <b>200 learning points</b>, the same for everyone. Your test score is saved for your teacher</li>
      </ul>
      ${s ? `<p>Taking the test as <b>${esc(s.name)}</b> (${esc(s.cls)})</p>` : ""}
      ${best ? `<p class="pill">🏅 Your best: <b>${best.score} / ${best.total}</b> in ${fmtTime(best.time)}</p>` : ""}
      <p class="pill">🐢 Take your time. Read each question, work it out, then check before you submit.</p>
      ${run ? `<p class="pill">⏱️ ${U("Your test is still open. Carry on where you stopped: your answers and the clock are kept.", "แบบทดสอบยังเปิดอยู่ ทำต่อจากที่ค้างไว้ได้ คำตอบและเวลายังอยู่")}</p>` : ""}
      <div class="btnrow"><button class="bigbtn green" id="tStart">${run ? U("▶ Carry on my test", "ทำแบบทดสอบต่อ") : "Start test ▶"}</button></div></div>`;
    begin = () => {
      if (!getStudent()) { askName(true); return; }
      const back = loadRun();
      finished = false;
      if (back) { qs = back.qs; answers = back.r.answers; flags = back.r.flags; t0 = back.r.t0; i = Math.min(back.r.i || 0, n - 1); }
      else { qs = draw20().map(prep); answers = new Array(n).fill(-1); flags = new Array(n).fill(false); i = 0; t0 = Date.now(); }
      saveRun();
      if (back && left() <= 0) { submit(true); return; }     // time ran out while away: send it in as it was
      window.addEventListener("beforeunload", guard);
      document.addEventListener("click", linkGuard, true);
      window.TEST_RUNNING = true;
      timer = setInterval(tick, 500);
      draw();
    };
    document.getElementById("tStart").onclick = () => begin();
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
      <div class="testbar"><span>📝 Question ${i + 1} / ${n}</span><span id="tClock" class="clock">⏱️ ${fmtTime(left())}</span><span id="tAnswered" aria-live="polite">✔ ${done} answered</span></div>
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
    saveRun();
    view().querySelectorAll(".popt").forEach(b => b.onclick = () => { answers[i] = +b.dataset.k; draw(); });
    const tin = document.getElementById("tqIn");
    if (tin) {
      try { tin.focus({ preventScroll: true }); } catch (e) { }
      tin.oninput = () => {
        answers[i] = tin.value; saveRun();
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
    view().querySelectorAll(".navgrid button").forEach(b => b.onclick = () => { i = +b.dataset.k; lastPictureIndex = -1; draw(); });
    const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
    on("tPrev", () => { i--; draw(); });
    on("tNext", () => { i++; draw(); });
    on("tSubmit", () => submit(false));
    on("tFlag", () => { flags[i] = !flags[i]; draw(); });
    if (q.fig && i !== lastPictureIndex) UnitPictures.queueReveal(true);
    lastPictureIndex = i;
  }

  function submit(timeUp) {
    if (finished) return;                                    // never sent twice
    const blank = answers.filter(a => !given(a)).length;
    const fl = flags.map((f, k) => f ? k + 1 : 0).filter(Boolean);
    if (!timeUp && (blank || fl.length) && !confirm(`${blank ? `You have ${blank} question${blank > 1 ? "s" : ""} with no answer. ` : ""}${fl.length ? `Flagged to check: ${fl.join(", ")}. ` : ""}Submit anyway?`)) return;
    finished = true;
    store.set(runKey(), null);
    cleanup();
    const time = Math.min(TEST_MIN * 60, Math.floor((Date.now() - t0) / 1000));
    const score = qs.reduce((s, q, k) => s + (isRight(q, answers[k]) ? 1 : 0), 0);
    saveScore({ unit: (isNaN(Number(DATA.unit)) ? "Review" : Number(DATA.unit)), section: "Whole unit", activity: "Unit Test", score, total: n, time });
    const best = store.get(bestKey(), null);
    const isBest = !best || score > best.score || (score === best.score && time < best.time);
    if (isBest) store.set(bestKey(), { score, total: n, time });
    try { const f = new Set(store.get(`practiceFix_${UNIT_ID}`, [])); qs.forEach((q, k) => { if (!isRight(q, answers[k])) f.add(q.id); }); store.set(`practiceFix_${UNIT_ID}`, [...f]); } catch (e) { }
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
      <div class="bigscore">${score} / ${n}</div>
      <p style="text-align:center;font-weight:900;font-size:1.2em">⭐ ${points} / 200 learning points · ⏱️ ${fmtTime(time)}</p>
      <p style="text-align:center;font-weight:800">${msg}${isBest ? "<br>🏅 Your best score so far!" : ""}</p>
      <div class="btnrow"><a class="bigbtn dark staff-only" href="leaderboard.html?u=${UNIT_ID}">🏅 See the leaderboard</a>
        <button class="bigbtn green" id="tAgain">Take a new test</button></div>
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
    window.scrollTo({ top: document.getElementById("unitBar").offsetTop - 10, behavior: "smooth" });
  }
  intro();
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
