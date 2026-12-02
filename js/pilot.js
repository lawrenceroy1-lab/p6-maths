// Guided lesson pilot (Unit 7, Types of Triangles): Start -> Teach -> Try it -> Play -> Exit check -> Review or Next.
// Lesson data: content/pilotXX.json (built and checked by tools/build_pilot07.py).
// Progress is saved ONLY in this browser, per pupil (class + name) and section. It never goes to the score sheet
// or the leaderboard. Three different things are kept apart:
//   visits    = how many times the pupil opened the lesson
//   completed = which steps the pupil finished
//   points    = what the pupil got right (game points, exit check results)

let PILOT = null;
const PILOT_UNITS = ["07"];                       // units that have a guided lesson (content/pilotXX.json)
const PILOT_LOAD = (typeof UNIT_ID !== "undefined" && PILOT_UNITS.includes(UNIT_ID)
  ? fetch(`content/pilot${UNIT_ID}.json`, { cache: "no-cache" }).then(r => (r.ok ? r.json() : null)).catch(() => null)
  : Promise.resolve(null))
  .then(d => { PILOT = d; if (d && typeof renderPilotBar === "function" && typeof DATA !== "undefined" && DATA) renderPilotBar(); return d; });

const calm = () => (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
const T2 = x => (Array.isArray(x) ? U(x[0], x[1]) : x);                 // [English, Thai] -> English + Thai line
function pilotKey() {
  const s = getStudent() || { name: "guest", cls: "-" };
  return `pilot:${UNIT_ID}:${PILOT.section}:${s.cls}:${s.name}`;         // one pupil, one section
}
function pilotLoad() { return store.get(pilotKey(), null); }
function pilotSave(st) { store.set(pilotKey(), st); }
function pilotFresh() { return { step: 0, sub: 0, visits: 0, completed: [], points: { game: 0, gameMax: 0, exit: [] }, review: [], reviewed: [], done: false }; }

// ---------- the Start / Continue bar on the unit page ----------
function renderPilotBar() {
  let bar = document.getElementById("pilotBar");
  const acts = document.getElementById("acts");
  if (!bar && acts) { bar = document.createElement("div"); bar.id = "pilotBar"; bar.className = "no-print"; acts.parentNode.insertBefore(bar, acts); }
  if (!bar) return;
  const sec = DATA.sections[secIdx];
  if (!PILOT || mode || !sec || sec.id !== PILOT.section) { bar.innerHTML = ""; return; }
  const st = pilotLoad();
  const n = PILOT.steps.length + 1;
  let main, sub;
  if (!st) { main = U("▶ Start lesson", "เริ่มบทเรียน"); sub = U(`${PILOT.title[0]}: ${n} short steps`, `${PILOT.title[1]}: ${n} ขั้นสั้น ๆ`); }
  else if (st.done && !st.review.filter(t => !st.reviewed.includes(t)).length) { main = U("✅ Lesson done: go again", "เรียนจบแล้ว: ทบทวนอีกครั้ง"); sub = U("Ready for the next lesson", "พร้อมสำหรับบทเรียนถัดไป"); }
  else { main = U("▶ Continue", "เรียนต่อ"); sub = U(`Step ${Math.min(st.step + 1, n)} of ${n}`, `ขั้นที่ ${Math.min(st.step + 1, n)} จาก ${n}`); }
  bar.innerHTML = `<div class="pilotbar"><div><b>🕵️ ${T2(PILOT.title)}</b><div class="small">${T2(PILOT.intro)}</div></div>
    <button class="bigbtn green" id="pilotGo">${main}</button><div class="small pilotsub">${sub}</div></div>`;
  document.getElementById("pilotGo").onclick = () => {
    const s0 = pilotLoad();
    if (s0 && s0.done && !s0.review.filter(t => !s0.reviewed.includes(t)).length) pilotSave(Object.assign(pilotFresh(), { visits: s0.visits }));
    mode = "lesson"; renderTabs(); go();
  };
}

// ---------- the lesson ----------
function PilotLesson() {
  if (!PILOT) { view().innerHTML = `<div class="panel"><p>${U("Loading the lesson…", "กำลังโหลดบทเรียน…")}</p></div>`; PILOT_LOAD.then(d => { if (d && mode === "lesson") PilotLesson(); }); return; }
  const sec = DATA.sections.find(s => s.id === PILOT.section);
  secIdx = DATA.sections.indexOf(sec);
  let st = pilotLoad() || pilotFresh();
  st.visits = (st.visits || 0) + 1;
  pilotSave(st);
  const steps = PILOT.steps, N = steps.length + 1;      // + the last "what next" screen
  let pick = {};                                          // choices on the current screen (not saved)

  const save = () => pilotSave(st);
  const finish = () => { if (!st.completed.includes(st.step)) st.completed.push(st.step); st.step++; st.sub = 0; pick = {}; save(); draw(); window.scrollTo({ top: 0, behavior: calm() }); };
  const strip = () => `<div class="pstrip" role="list" aria-label="${esc(U("Lesson steps", "ขั้นของบทเรียน").replace(/<[^>]+>/g, " "))}">${Array.from({ length: N }, (_, k) =>
    `<button role="listitem" class="${k === st.step ? "on" : ""} ${st.completed.includes(k) ? "done" : ""}" data-k="${k}" ${k <= Math.max(st.step, ...st.completed, 0) ? "" : "disabled"} aria-label="Step ${k + 1}">${st.completed.includes(k) ? "✓" : k + 1}</button>`).join("")}</div>`;
  const frame = (title, body) => `<div class="panel pilot">
      <div class="panel-title"><h2>🕵️ ${T2(PILOT.title)}</h2><button class="linkbtn dark" id="pExit">${U("⬅ Back to the unit", "กลับไปที่หน่วยการเรียน")}</button></div>
      <p class="small">${U(`Step ${st.step + 1} of ${N}`, `ขั้นที่ ${st.step + 1} จาก ${N}`)}</p><p class="small">💾 ${U("Saved on this device only", "บันทึกไว้ในเครื่องนี้เท่านั้น")}</p>
      ${strip()}<h3 class="ptitle">${T2(title)}</h3>${body}</div>`;
  const wire = () => {
    document.getElementById("pExit").onclick = () => { mode = ""; renderTabs(); go(); };
    view().querySelectorAll(".pstrip button").forEach(b => b.onclick = () => { st.step = +b.dataset.k; st.sub = 0; pick = {}; save(); draw(); });
  };

  // one "name it + clue" item; result: { side: true/false, angle: true/false } or null while choosing
  function classifyHTML(item, opts) {
    const o = opts || {};
    const names = (list, key, cur, right, shown) => list.map((nm, j) =>
      `<button class="pchip ${cur === j ? "sel" : ""} ${shown ? (j === right ? "right" : cur === j ? "wrong" : "") : ""}" data-k="${key}" data-j="${j}" aria-pressed="${cur === j}" ${shown ? "disabled" : ""}>${T2(nm)}</button>`).join("");
    const part = (label, nameKey, clueKey, nameList, clueList, rightName, rightClue, why) => `
      <div class="ppart"><div class="plabel">${label}</div>
        <div class="prow">${names(nameList, nameKey, pick[nameKey], rightName, o.shown)}</div>
        <div class="plabel small">${U("Which clue proves it?", "เบาะแสข้อใดพิสูจน์ได้")}</div>
        <div class="pclues">${names(clueList, clueKey, pick[clueKey], rightClue, o.shown)}</div>
        ${o.shown ? `<div class="pwhy ${pick[nameKey] === rightName && pick[clueKey] === rightClue ? "good" : "bad"}">${pick[nameKey] === rightName && pick[clueKey] === rightClue ? "✅" : "💡"} ${T2(why)}</div>` : ""}</div>`;
    return `<div class="pq"><b>${T2(item.q)}</b></div>${fig(item.fig)}
      ${part(U("1. By its sides", "1. ตามด้าน"), "sn", "sc", PILOT.sideNames, item.sideClues, item.side, item.sideClue, item.whySide)}
      ${part(U("2. By its angles", "2. ตามมุม"), "an", "ac", PILOT.angleNames, item.angleClues, item.angle, item.angleClue, item.whyAngle)}`;
  }
  const allPicked = () => ["sn", "sc", "an", "ac"].every(k => pick[k] !== undefined);
  const result = item => ({ side: pick.sn === item.side && pick.sc === item.sideClue, angle: pick.an === item.angle && pick.ac === item.angleClue });
  function wireChips(after) {
    view().querySelectorAll(".pchip:not([disabled])").forEach(b => b.onclick = () => {
      pick[b.dataset.k] = +b.dataset.j; after();
      // keep keyboard focus on the same choice after the screen redraws
      const again = view().querySelector(`.pchip[data-k="${b.dataset.k}"][data-j="${b.dataset.j}"]`);
      if (again) again.focus({ preventScroll: true });
    });
  }
  const btn = (id, en, th, cls) => `<button class="bigbtn ${cls || ""}" id="${id}">${U(en, th)}</button>`;

  function draw() {
    if (st.step >= steps.length) return drawEnd();
    const s = steps[st.step];
    let body = "";
    if (s.type === "teach") {
      body = `${fig(s.fig)}${s.text.map(t => `<p class="pt">${T2(t)}</p>`).join("")}<div class="btnrow">${btn("pNext", "Next ➡", "ต่อไป", "")}</div>`;
      view().innerHTML = frame(s.title, body); wire();
      document.getElementById("pNext").onclick = finish;
    } else if (s.type === "predict") {
      const shown = pick.p !== undefined;
      body = `<div class="pq"><b>${T2(s.q)}</b></div>${fig(s.fig)}
        ${shown ? "" : `<p class="small">🤔 ${U("Think first. There is no timer.", "คิดก่อน ไม่มีการจับเวลา")}</p>`}
        <div class="prow">${s.options.map((o, j) => `<button class="pchip big ${shown ? (j === s.answer ? "right" : j === pick.p ? "wrong" : "") : ""}" data-j="${j}" ${shown ? "disabled" : ""}>${T2(o)}</button>`).join("")}</div>
        ${shown ? `<div class="pwhy ${pick.p === s.answer ? "good" : "bad"}">${pick.p === s.answer ? U("✅ Yes!", "ใช่แล้ว!") : U("💡 Not quite.", "ยังไม่ถูก")} ${T2(s.why)}</div><div class="btnrow">${btn("pNext", "Next ➡", "ต่อไป", "")}</div>` : ""}`;
      view().innerHTML = frame(s.title, body); wire();
      view().querySelectorAll(".prow .pchip:not([disabled])").forEach(b => b.onclick = () => { pick.p = +b.dataset.j; draw(); });
      if (shown) document.getElementById("pNext").onclick = finish;
    } else if (s.type === "classify" && s.worked) {
      // worked example: the detective shows each part, one step at a time
      const k = pick.w || 0;
      body = `<div class="pq"><b>${T2(s.q)}</b></div>${fig(s.fig)}
        ${k >= 1 ? `<div class="pstep"><b>${U("Step 1: the sides", "ขั้นที่ 1: ด้าน")}</b> ${T2(s.sideClues[s.sideClue])} ➜ <b>${T2(PILOT.sideNames[s.side])}</b></div>` : ""}
        ${k >= 2 ? `<div class="pstep"><b>${U("Step 2: the angles", "ขั้นที่ 2: มุม")}</b> ${T2(s.angleClues[s.angleClue])} ➜ <b>${T2(PILOT.angleNames[s.angle])}</b></div>
          <div class="pwhy good">✅ ${U(`It is a ${PILOT.angleNames[s.angle][0].toLowerCase()} ${PILOT.sideNames[s.side][0].toLowerCase()} triangle. Turning it did not change it.`, `เป็นรูปสามเหลี่ยม${PILOT.sideNames[s.side][1]}และ${PILOT.angleNames[s.angle][1]} การหมุนรูปไม่ได้ทำให้ชนิดเปลี่ยน`)}</div>` : ""}
        <div class="btnrow">${k < 2 ? btn("pShow", k ? "Show step 2" : "Show step 1", k ? "ดูขั้นที่ 2" : "ดูขั้นที่ 1", "") : btn("pNext", "Next ➡", "ต่อไป", "")}</div>`;
      view().innerHTML = frame(s.title, body); wire();
      if (k < 2) document.getElementById("pShow").onclick = () => { pick.w = k + 1; draw(); };
      else document.getElementById("pNext").onclick = finish;
    } else if (s.type === "classify") {
      drawClassify(s, s.title, () => finish());
    } else if (s.type === "game") {
      const item = s.rounds[st.sub];
      if (st.sub === 0 && !pick.started) { st.points.game = 0; st.points.gameMax = s.rounds.length * 2; pick.started = true; save(); }
      const head = `<div class="pq">${T2(s.q)}</div><p class="pscore">🔎 ${U(`Case ${st.sub + 1} of ${s.rounds.length}`, `คดีที่ ${st.sub + 1} จาก ${s.rounds.length}`)} · ⭐ ${U(`Points: ${st.points.game}`, `คะแนน: ${st.points.game}`)}</p>`;
      drawClassify(item, s.title, r => {
        st.points.game += (r.side ? 1 : 0) + (r.angle ? 1 : 0);
        if (st.sub < s.rounds.length - 1) { st.sub++; pick = { started: true }; save(); draw(); window.scrollTo({ top: 0, behavior: calm() }); }
        else finish();
      }, head);
    } else if (s.type === "exit") {
      const item = s.items[st.sub];
      if (st.sub === 0 && !pick.started) { st.points.exit = []; st.review = []; st.reviewed = []; pick.started = true; save(); }
      const head = `<div class="pq">${T2(s.q)}</div><p class="pscore">${U(`Question ${st.sub + 1} of ${s.items.length}`, `ข้อ ${st.sub + 1} จาก ${s.items.length}`)}</p>`;
      drawClassify(item, s.title, r => {
        st.points.exit.push(r);
        if (!r.side && !st.review.includes("sides")) st.review.push("sides");
        if (!r.angle && !st.review.includes("angles")) st.review.push("angles");
        if (st.sub < s.items.length - 1) { st.sub++; pick = { started: true }; save(); draw(); }
        else { st.done = true; finish(); }
      }, head);
    }
  }

  // name-it + clue screen with a Check button, then feedback, then Next
  function drawClassify(item, title, next, head) {
    const shown = !!pick.checked;
    const body = `${head || ""}${classifyHTML(item, { shown })}
      <div class="btnrow">${shown ? btn("pNext", "Next ➡", "ต่อไป", "") : `<button class="bigbtn" id="pCheck" ${allPicked() ? "" : "disabled"}>${U("Check my answer", "ตรวจคำตอบ")}</button>`}</div>
      ${shown ? "" : `<p class="small">🤔 ${U("Pick a name and a clue for both parts. There is no timer.", "เลือกชื่อและเบาะแสทั้ง 2 ส่วน ไม่มีการจับเวลา")}</p>`}`;
    view().innerHTML = frame(title, body); wire();
    if (!shown) {
      wireChips(() => drawClassify(item, title, next, head));
      document.getElementById("pCheck").onclick = () => { pick.checked = true; pick.r = result(item); drawClassify(item, title, next, head); document.getElementById("pNext").focus({ preventScroll: true }); };
    } else document.getElementById("pNext").onclick = () => next(pick.r);
  }

  // last screen: what next, with a fresh question on any missed idea
  function drawEnd() {
    const todo = st.review.filter(t => !st.reviewed.includes(t));
    if (pick.fresh) {
      const t = pick.fresh, item = PILOT.fresh[t];
      // the idea counts as reviewed only when the fresh question is right on that idea; otherwise it stays on the list
      return drawClassify(item, item.title, r => { if (t === "sides" ? r.side : r.angle) st.reviewed.push(t); pick = {}; save(); drawEnd(); });
    }
    const ex = st.points.exit || [];
    const okCount = ex.filter(r => r.side && r.angle).length;
    let body = `<div class="pend">
      <p>🕵️ ${U(`Game points: ${st.points.game} of ${st.points.gameMax}`, `คะแนนเกม: ${st.points.game} จาก ${st.points.gameMax}`)}</p>
      <p>📝 ${U(`Exit check: ${okCount} of ${ex.length} fully right`, `ตรวจก่อนจบ: ถูกทั้งหมด ${okCount} จาก ${ex.length} ข้อ`)}</p></div>`;
    if (!ex.length) body += `<p>${U("Do the exit check first.", "ทำแบบตรวจก่อนจบก่อน")}</p>`;
    else if (todo.length) {
      body += `<div class="pwhy bad"><b>${U("Review these ideas:", "ทบทวนเรื่องเหล่านี้:")}</b>
        ${todo.map(t => `<div class="preview">${t === "sides" ? U("🔺 Naming by sides: count the tick marks.", "🔺 ตั้งชื่อตามด้าน: นับขีดบนด้าน") : U("📐 Naming by angles: look at the biggest angle.", "📐 ตั้งชื่อตามมุม: ดูมุมที่ใหญ่ที่สุด")}
          <button class="bigbtn" data-t="${t}">${U("Try a fresh one", "ลองข้อใหม่")}</button></div>`).join("")}</div>`;
    } else {
      body += `<div class="pwhy good">✅ <b>${U("Ready for the next lesson!", "พร้อมสำหรับบทเรียนถัดไป!")}</b> ${U("You can name a triangle by its sides and by its angles, and show the clue.", "เธอตั้งชื่อรูปสามเหลี่ยมได้ทั้งตามด้านและตามมุม และบอกเบาะแสได้")}</div>`;
    }
    body += `<div class="btnrow">${btn("pLearn", "📘 Learn cards", "บัตรความรู้", "grey")}${btn("pPractice", "✏️ Practice", "ฝึกทำ", "")}</div>`;
    view().innerHTML = frame(["What next?", "ต่อไปทำอะไร"], body); wire();
    view().querySelectorAll(".preview button").forEach(b => b.onclick = () => { pick = { fresh: b.dataset.t }; drawEnd(); });
    document.getElementById("pLearn").onclick = () => { mode = ""; act = "learn"; renderTabs(); go(); };
    document.getElementById("pPractice").onclick = () => { mode = "practice"; renderTabs(); go(); };
    if (!st.completed.includes(st.step)) { st.completed.push(st.step); save(); }
  }

  draw();
}
