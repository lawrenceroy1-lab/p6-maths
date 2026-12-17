// Typed answers for Practice and the Unit Test (17 Dec 2026).
// Pupils type the answer to earn points. Marking is forgiving (AnswerCheck): capitals and spaces don't matter,
// small spelling slips are OK, units are optional, and equal numbers count (0.5 = 1/2 = 50%).
// Points: typed = 10, after a hint = 7, picked from the choices = 5, after Show answer = 0.
const TypedQ = (() => {
  const st = (typeof store !== "undefined") ? store : { get: (k, f) => { try { const v = localStorage.getItem(k); return v === null ? f : JSON.parse(v); } catch (e) { return f; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const thOn = () => (typeof thaiOn === "function") ? thaiOn() : st.get("thai", true);
  const T = (en, th) => thOn() && th ? `${en}<span class="th" lang="th">${th}</span>` : en;
  const e_ = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const strict = () => !!window.ANSWER_STRICT;
  const POINTS = { typed: 10, hint: 7, choices: 5, shown: 0 };

  function ok(q) { return !!(typeof AnswerCheck !== "undefined" && q && q.en && q.a0 && AnswerCheck.typeable(q.en, q.a0)); }
  function check(q, text) {
    if (!text || !String(text).trim()) return false;
    return AnswerCheck.match(text, q.a0, { wrongs: q.wr || [], strict: strict() });
  }
  // Hint: first letter of each word, the rest as dots, e.g. "1 _ _ cm²" stays readable on a phone.
  function mask(a) {
    return AnswerCheck.plain(a).split(" ").map(w => /^(cm|m|km|mm|cm²|m²|cm³|m³|°|baht|kg|g|l|ml)$/i.test(w) ? w : w.replace(/^(.)(.*)$/u, (_, f, r) => f + r.replace(/[\p{L}\p{N}]/gu, "_"))).join("  ");
  }
  const tips = a => AnswerCheck.howTo(a).map(t => `<li>${T(t[0], t[1])}</li>`).join("");

  // Practice: type, then Check. Hint, Show choices and Show answer are always there.
  function box(q) {
    return `<div class="tq" id="tqBox">
      <label class="tq-lab" for="tqIn">✍️ ${T("Type your answer", "พิมพ์คำตอบ")}</label>
      <div class="tq-row"><input id="tqIn" class="tq-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" inputmode="text">
        <button class="bigbtn green tq-go" id="tqGo" type="button">${T("Check ✔", "ตรวจ")}</button></div>
      <div id="tqMsg" class="tq-msg" aria-live="polite"></div>
      <div class="tq-help">
        <button class="tq-chip" id="tqHint" type="button">💡 ${T("Hint", "คำใบ้")}</button>
        <button class="tq-chip" id="tqChoices" type="button">🔢 ${T("Show choices", "ดูตัวเลือก")}</button>
        <button class="tq-chip" id="tqShow" type="button">👀 ${T("Show answer", "ดูคำตอบ")}</button>
      </div>
      <p class="tq-pts">⭐ ${T("Typed = 10 points · after a hint = 7 · choices = 5", "พิมพ์เอง = 10 คะแนน · ใช้คำใบ้ = 7 · ดูตัวเลือก = 5")}</p></div>`;
  }
  function wire(q, cb) {
    const $ = id => document.getElementById(id);
    const inp = $("tqIn"), msg = $("tqMsg");
    if (!inp) return;
    let tries = 0, hint = false, shown = false;
    try { inp.focus({ preventScroll: true }); } catch (e) { }
    const go = () => {
      const v = inp.value.trim();
      if (!v) { msg.innerHTML = `<div class="tq-note">${T("Type something first 🙂", "พิมพ์คำตอบก่อนนะ")}</div>`; return; }
      if (check(q, v)) { cb.right(shown ? POINTS.shown : hint ? POINTS.hint : POINTS.typed, v, shown); return; }
      tries++;
      if (shown || tries >= 2) { cb.wrong(v); return; }
      msg.innerHTML = `<div class="tq-note bad">❌ ${T("Not quite. Try once more!", "ยังไม่ถูก ลองอีกครั้ง!")}<ul class="tq-tips">${tips(q.a0)}</ul></div>`;
      inp.select();
    };
    $("tqGo").onclick = go;
    inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go(); } };
    $("tqHint").onclick = () => {
      hint = true; $("tqHint").disabled = true;
      msg.innerHTML = `<div class="tq-note">💡 ${T("It looks like this:", "คำตอบหน้าตาแบบนี้:")} <b class="tq-mask">${e_(mask(q.a0))}</b><ul class="tq-tips">${tips(q.a0)}</ul></div>`;
      inp.focus();
    };
    $("tqChoices").onclick = () => cb.choices();
    $("tqShow").onclick = () => {
      shown = true;
      ["tqHint", "tqShow"].forEach(id => $(id).disabled = true);
      msg.innerHTML = `<div class="tq-note show">👀 ${T("Write it like this:", "เขียนแบบนี้:")} <b class="tq-ans">${q.a0}</b><ul class="tq-tips">${tips(q.a0)}</ul><div class="small">${T("Now type it yourself to move on (0 points).", "ลองพิมพ์เองเพื่อไปต่อ (0 คะแนน)")}</div></div>`;
      inp.value = ""; inp.focus();
    };
  }
  // Unit Test: a typing box only (no hints in a test).
  function testBox(val) {
    return `<div class="tq test">
      <label class="tq-lab" for="tqIn">✍️ ${T("Type your answer", "พิมพ์คำตอบ")}</label>
      <input id="tqIn" class="tq-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" value="${e_(typeof val === "string" ? val : "")}">
      <p class="tq-pts">${T("Capitals don't matter. Small spelling slips are OK. Units are optional.", "ตัวพิมพ์ใหญ่เล็กไม่สำคัญ สะกดผิดเล็กน้อยได้ ไม่ต้องใส่หน่วยก็ได้")}</p></div>`;
  }
  // Practice points also count toward the same points total as the Game Arcade.
  function addPoints(n) {
    if (!n) return;
    const s = (typeof getStudent === "function") ? getStudent() : null;
    const key = "arcadeTotal_" + (s ? `${String(s.name).toLowerCase()}|${s.cls}` : "guest");
    st.set(key, st.get(key, 0) + n);
  }
  return { ok, check, box, wire, testBox, addPoints, POINTS };
})();
