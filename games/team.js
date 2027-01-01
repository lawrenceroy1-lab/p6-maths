// Play with your teacher (T. Roy, Dec 2026): class games on one screen, 2 to 4 teams.
// Grown from Daisy's last-class party games. One copy for every site: questions come from the
// site's own adapter (window.ARCADE_SITE), words show in Thai or Chinese through GameLang.
// team.html?g=buzz | wheel | memory | draw. Team scores stay on this device (they are class games, not tests).
const TeamGames = (() => {
  const $ = id => document.getElementById(id);
  const T = (en, th) => GameLang.T(en, th);
  const mix = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const beep = k => { try { Arcade.beep(k); } catch (e) { } };
  const party = n => { try { Arcade.confetti(n); } catch (e) { } };
  const GAMES = {
    buzz: ["🔔", "Buzzer Battle", "แข่งกดกริ่ง"], wheel: ["🎡", "Spin the Wheel", "หมุนวงล้อ"],
    memory: ["🃏", "Memory Match", "จับคู่ความจำ"], draw: ["🎨", "Drawing Contest", "ประกวดวาดภาพ"]
  };
  const TEAMS = [["Red", "ทีมแดง", "#ef4444"], ["Blue", "ทีมน้ำเงิน", "#2563eb"], ["Green", "ทีมเขียว", "#16a34a"], ["Yellow", "ทีมเหลือง", "#ca8a04"]];
  const CHALLENGES = [
    ["🐾", "Name 5 animals in 20 seconds.", "บอกชื่อสัตว์ 5 ชนิดใน 20 วินาที"], ["🔤", "Spell a word from this unit out loud.", "สะกดคำจากหน่วยนี้ออกเสียงดัง ๆ"],
    ["⏮️", "Say a sentence about yesterday. Use a past tense verb.", "พูดประโยคเกี่ยวกับเมื่อวาน ใช้คำกริยาอดีต"], ["🎭", "Act out an animal. The class guesses it.", "แสดงท่าสัตว์ ให้เพื่อนทายว่าเป็นตัวอะไร"],
    ["🔢", "Count backwards from 20 to 0, fast!", "นับถอยหลังจาก 20 ถึง 0 เร็ว ๆ"], ["🎵", "Say 3 words that rhyme with 'cat'.", "บอกคำที่สัมผัสกับ 'cat' 3 คำ"],
    ["👩‍🏫", "Teach the class one thing you learned this week.", "สอนเพื่อน 1 เรื่องที่เรียนสัปดาห์นี้"], ["🤸", "Do 10 star jumps!", "กระโดดตบ 10 ครั้ง"],
    ["⚪", "Name 5 things that are round.", "บอกสิ่งของที่กลม 5 อย่าง"], ["✏️", "Draw something in 20 seconds. The class guesses it.", "วาดอะไรก็ได้ใน 20 วินาที ให้เพื่อนทาย"]
  ];
  const PROMPTS = [["🦸", "A superhero for our school", "ซูเปอร์ฮีโร่ของโรงเรียนเรา"], ["🏠", "Your dream house", "บ้านในฝันของเธอ"], ["👾", "A monster made of food", "สัตว์ประหลาดที่ทำจากอาหาร"],
    ["🦖", "An animal from the future", "สัตว์จากอนาคต"], ["🤖", "A robot that helps at home", "หุ่นยนต์ช่วยงานบ้าน"], ["🏖️", "The best day ever at the beach", "วันที่ดีที่สุดที่ชายหาด"],
    ["🌙", "A school on the Moon", "โรงเรียนบนดวงจันทร์"], ["🍓", "A new fruit nobody has seen", "ผลไม้ใหม่ที่ไม่มีใครเคยเห็น"], ["🧑‍🏫", "Your teacher as a superhero", "ครูของเธอเป็นซูเปอร์ฮีโร่"], ["🚗", "A car that can fly", "รถที่บินได้"]];
  const TWISTS = [["No twist. Just draw!", "ไม่มีกติกาพิเศษ วาดได้เลย"], ["Use only 3 colours.", "ใช้แค่ 3 สี"], ["Draw with the hand you don't write with.", "วาดด้วยมือข้างที่ไม่ได้เขียนหนังสือ"],
    ["Hide a tiny cat somewhere in your picture.", "ซ่อนแมวตัวเล็ก ๆ ไว้ในภาพ"], ["Everything must be smiling.", "ทุกอย่างต้องยิ้ม"], ["Add something gold.", "เพิ่มของสีทอง 1 อย่าง"]];
  const PRIZES = [["💡", "Most creative", "สร้างสรรค์ที่สุด"], ["😂", "Funniest", "ตลกที่สุด"], ["🌈", "Best colours", "สีสวยที่สุด"], ["🔍", "Best details", "รายละเอียดดีที่สุด"]];

  let SITE = null, GAME = "buzz", UNIT = null, ITEMS = [], PAIRS = [], deck = [], stopGame = null, loadEpoch = 0, loading = false;
  function stop() { if (stopGame) { stopGame(); stopGame = null; } }
  const pairKey = x => {
    const word = AnswerCheck.plain(x).toLowerCase().replace(/\s+/g, " ").trim();
    if (word) return word;
    // Picture-only cards need a stable identity, independent of their (empty) alt text.
    const match = String(x).match(/<img\b[^>]*\ssrc\s*=\s*(['"])([^'"]+)\1/i);
    const src = match && match[2].trim();
    return src && /^(?:\.\/)?(?:img|assets\/img)\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.(?:png|jpe?g|webp|svg|gif)(?:\?v=[a-z0-9_-]+)?$/i.test(src)
      ? "\0image:" + src.replace(/^\.\//, "").split("?")[0] : "";
  };
  function uniquePairs(pairs, max = 6) {
    const seen = new Set(), board = [];
    for (const p of mix(pairs)) {
      const a = pairKey(p[0]), b = pairKey(p[1]);
      if (!a || !b || a === b || seen.has(a) || seen.has(b)) continue;
      seen.add(a); seen.add(b); board.push(p);
      if (board.length >= max) break;
    }
    return board;
  }
  const cupKey = () => "teamCup_" + (SITE.tag || "site") + "_" + (SITE.name || "");
  const cup = () => { try { const c = JSON.parse(localStorage.getItem(cupKey())); if (c && c.p) return c; } catch (e) { } return { n: 2, p: [0, 0, 0, 0], turn: 0 }; };
  const saveCup = c => { try { localStorage.setItem(cupKey(), JSON.stringify(c)); } catch (e) { } };
  const team = i => TEAMS[i];
  // on a tutoring site the first two sides are the student and Roy (site.players); class sites use team colours
  const tName = i => SITE.players && SITE.players[i] ? SITE.players[i] : T(team(i)[0] + " Team", team(i)[1]);
  function addPts(i, n) { const c = cup(); c.p[i] = Math.max(0, c.p[i] + n); saveCup(c); bar(); }
  function nextTurn() { const c = cup(); c.turn = (c.turn + 1) % c.n; saveCup(c); bar(); return c.turn; }

  function bar() {
    const c = cup(), el = $("tgCup"); if (!el) return;
    el.innerHTML = `<div class="tg-cup">${Array.from({ length: c.n }, (_, i) => `<div class="tg-team ${GAME !== "draw" && GAME !== "buzz" && c.turn === i ? "turn" : ""}" style="--tc:${team(i)[2]}">
        <span class="tg-tn">${tName(i)}</span><b>${c.p[i]}</b>
        <span class="tg-pm"><button data-i="${i}" data-d="-10" aria-label="minus 10">−</button><button data-i="${i}" data-d="10" aria-label="plus 10">+</button></span></div>`).join("")}
      <div class="tg-set"><span>${T("How many teams?", "กี่ทีม")}</span>${[2, 3, 4].map(n => `<button class="ar-ubtn ${c.n === n ? "on" : ""}" data-n="${n}">${n}</button>`).join("")}
        <button class="ar-btn soft" id="tgReset">${T("Reset scores", "ล้างคะแนน")}</button></div></div>`;
    el.querySelectorAll(".tg-pm button").forEach(b => b.onclick = () => addPts(+b.dataset.i, +b.dataset.d));
    el.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { const k = cup(); k.n = +b.dataset.n; k.turn = 0; saveCup(k); show(); });
    $("tgReset").onclick = () => { const k = cup(); k.p = [0, 0, 0, 0]; k.turn = 0; saveCup(k); bar(); };
  }

  async function loadUnit(uid) {
    const epoch = ++loadEpoch;
    stop(); loading = true; UNIT = uid;
    ITEMS = []; PAIRS = []; deck = [];
    const ids = uid === "*" ? (SITE.units.some(u => u.id === "*") ? ["*"] : SITE.units.map(u => u.id)) : [uid];
    const items = [], pairs = [];
    for (const id of ids) {
      try { const d = await SITE.load(id); items.push(...(d.items || []).filter(i => i.opts && i.opts.length >= 2)); pairs.push(...(d.pairs || [])); } catch (e) { }
      if (epoch !== loadEpoch) return false;
    }
    if (pairs.length < 6) items.forEach(i => { const a = AnswerCheck.plain(i.a); if (!i.fig && a.length <= 24 && AnswerCheck.plain(i.q).length <= 70) pairs.push([i.q, i.aShow || i.opts[0]]); });
    if (epoch !== loadEpoch) return false;
    ITEMS = items; PAIRS = pairs; loading = false; return true;
  }
  const nextQ = () => { if (!deck.length) deck = mix(ITEMS); return deck.pop(); };

  function units() {
    const el = $("tgUnits"); if (!el) return;
    if (GAME === "draw") { el.innerHTML = ""; return; }
    el.innerHTML = (SITE.units.some(u => u.id === "*") ? [] : [{ id: "*", label: T("All units", "ทุกหน่วย"), icon: "🌈" }]).concat(SITE.units).map(u => `<button class="ar-ubtn ${u.id === UNIT ? "on" : ""}" data-u="${u.id}">${u.icon || ""} ${u.label}</button>`).join("");
    el.querySelectorAll("[data-u]").forEach(b => b.onclick = async () => { const pending = loadUnit(b.dataset.u); show(); if (await pending && GAME !== "draw") show(); });
  }

  // a question with big coloured choices; the teacher taps what the team says
  function qCard(item, onPick, opts) {
    opts = opts || {};
    const order = opts.order || mix(item.opts.map((h, k) => ({ h, ok: k === 0 })));
    const out = opts.out || [];
    return { html: `<div class="tg-q"><div class="ar-qtext">${item.q}</div>${item.fig || ""}
        <div class="ar-opts tg-opts">${order.map((x, k) => `<button class="ar-opt c${k}" data-k="${k}" ${out.includes(k) ? "disabled" : ""}><b>${"ABCD"[k] || k + 1}</b><span>${x.h}</span></button>`).join("")}</div></div>`,
      bind: root => root.querySelectorAll(".tg-opts .ar-opt").forEach(b => b.onclick = () => onPick(order[+b.dataset.k].ok, +b.dataset.k, root)) };
  }
  function answerBox(item) { return `<div class="ar-fb bad">${T("The answer is:", "คำตอบคือ")}<div class="ar-right">${item.aShow || item.opts[0]}</div>${item.why ? `<div class="ar-why">💡 ${item.why}</div>` : ""}</div>`; }
  function noQs() { return `<p class="ar-small">${T("This unit has no typing questions for this game. Try another game!", "หน่วยนี้ไม่มีคำถามสำหรับเกมนี้")}</p>`; }

  // ---------- Buzzer Battle ----------
  function buzz() {
    const v = $("tgView"); if (!ITEMS.length) { v.innerHTML = noQs(); return; }
    const c = cup(), item = nextQ(); let who = -1, out = [], wrongs = [], done = false, open = false;
    const order = mix(item.opts.map((h, k) => ({ h, ok: k === 0 })));
    const paint = () => {
      const card = qCard(item, pick, { out: wrongs, order });
      v.innerHTML = `<div id="tgMsg" class="tg-msg">${!open ? T("Get ready…", "เตรียมตัว…") : who >= 0 && !done ? "🔔 " + tName(who) : ""}</div>
        ${open ? card.html : ""}<div id="tgFb"></div>
        <div class="tg-buzzers">${Array.from({ length: c.n }, (_, i) => `<button class="tg-buzz ${who === i ? "hit" : ""}" style="--tc:${team(i)[2]}" data-i="${i}" ${!open || done || who >= 0 || out.includes(i) ? "disabled" : ""}><span class="tg-key">${i + 1}</span> 🔔 ${tName(i)}</button>`).join("")}</div>
        <div class="ar-row"><button class="ar-btn go big" id="tgNext">${T("Next question", "ข้อต่อไป")} ▶</button></div>`;
      v.querySelectorAll(".tg-buzz").forEach(b => b.onclick = () => press(+b.dataset.i));
      if (open) card.bind(v);
      v.querySelectorAll(".tg-opts .ar-opt").forEach(b => { if (who < 0 || done) b.disabled = true; });
      $("tgNext").onclick = () => { if (stopGame) stopGame(); buzz(); };
    };
    const press = i => { if (!open || done || who >= 0 || out.includes(i) || i >= c.n) return; who = i; beep("coin"); paint(); };
    const key = ev => { const n = parseInt(ev.key, 10); if (n >= 1 && n <= 4) press(n - 1); };
    function pick(ok, k) {
      if (who < 0 || done) return;
      if (ok) { done = true; addPts(who, 100); beep("right"); party(40); paint(); $("tgFb").innerHTML = `<div class="ar-fb good">✅ ${tName(who)} +100</div>` + (item.why ? `<div class="ar-why">💡 ${item.why}</div>` : ""); return; }
      beep("wrong"); out.push(who); wrongs.push(k); who = -1;
      if (out.length >= c.n || wrongs.length >= item.opts.length - 1) { done = true; paint(); $("tgFb").innerHTML = answerBox(item); return; }
      paint(); $("tgFb").innerHTML = `<div class="ar-fb try">❌ ${T("The other team can try!", "ทีมอื่นลองตอบได้")}</div>`;
    }
    document.addEventListener("keydown", key);
    const t = setTimeout(() => { open = true; paint(); }, 1500);
    stopGame = () => { clearTimeout(t); document.removeEventListener("keydown", key); };
    paint();
  }

  // ---------- Spin the Wheel ----------
  function wheel() {
    const v = $("tgView");
    const slices = mix(CHALLENGES).slice(0, 4).map(x => ({ e: x[0], en: x[1], th: x[2] }));
    ["❓", "❓", "❓", "⭐"].forEach((e, i) => slices.splice(i * 2 + 1, 0, e === "❓" ? { e, q: true } : { e, en: "Free points! +50", th: "ได้คะแนนฟรี +50", free: true }));
    const cols = ["#f97316", "#7c4dff", "#0ea5e9", "#e0457b", "#16a34a", "#f5c518", "#2f80ed", "#ef4444"];
    const n = slices.length, R = 150;
    const path = (i) => { const a0 = i / n * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / n * 2 * Math.PI - Math.PI / 2; return `M${R},${R} L${R + R * Math.cos(a0)},${R + R * Math.sin(a0)} A${R},${R} 0 0 1 ${R + R * Math.cos(a1)},${R + R * Math.sin(a1)} Z`; };
    const lab = i => { const a = (i + 0.5) / n * 2 * Math.PI - Math.PI / 2; return [R + R * 0.66 * Math.cos(a), R + R * 0.66 * Math.sin(a)]; };
    let rot = 0, busy = false, timer = null;
    stopGame = () => clearTimeout(timer);
    v.innerHTML = `<div class="tg-wheel-wrap"><div class="tg-wheel-box"><div class="tg-pointer" aria-hidden="true">▼</div>
        <svg id="tgWheel" viewBox="0 0 300 300" class="tg-wheel">${slices.map((s, i) => `<path d="${path(i)}" fill="${cols[i % cols.length]}"/>`).join("")}
        ${slices.map((s, i) => { const [x, y] = lab(i); return `<text x="${x}" y="${y}" font-size="30" text-anchor="middle" dominant-baseline="middle">${s.e}</text>`; }).join("")}
        <circle cx="150" cy="150" r="22" fill="#fff"/></svg>
        <div class="ar-row"><button class="ar-btn go big" id="tgSpin">🎡 ${T("Spin!", "หมุน!")}</button></div></div>
      <div class="tg-side"><div class="tg-msg" id="tgTurn"></div><div id="tgOut"></div></div></div>`;
    const turnMsg = () => { $("tgTurn").innerHTML = `${T("Whose turn:", "ตาของ")} <b style="color:${team(cup().turn)[2]}">${tName(cup().turn)}</b>`; };
    turnMsg();
    $("tgSpin").onclick = () => {
      if (busy) return; busy = true; $("tgSpin").disabled = true; $("tgOut").innerHTML = `<p class="tg-msg">${T("Spinning…", "กำลังหมุน…")}</p>`;
      const k = Math.floor(Math.random() * n), target = 360 * 5 + (360 - (k + 0.5) * 360 / n);
      rot = rot - (rot % 360) + target;
      const w = $("tgWheel"); w.style.transition = "transform 3.2s cubic-bezier(.17,.67,.2,1)"; w.style.transform = `rotate(${rot}deg)`;
      timer = setTimeout(() => land(slices[k]), 3300);
    };
    function finish() {
      const b = document.createElement("div"); b.className = "ar-row";
      b.innerHTML = `<button class="ar-btn go" id="tgNextT">${T("Next team", "ทีมต่อไป")} ▶</button>`; $("tgOut").appendChild(b);
      $("tgNextT").onclick = () => { nextTurn(); turnMsg(); $("tgOut").innerHTML = ""; busy = false; $("tgSpin").disabled = false; };
    }
    function land(s) {
      const me = cup().turn; beep("level");
      if (s.q && ITEMS.length) {
        const item = nextQ();
        const card = qCard(item, ok => {
          $("tgOut").querySelectorAll(".ar-opt").forEach(x => x.disabled = true);
          if (ok) { addPts(me, 100); beep("right"); party(30); $("tgFb").innerHTML = `<div class="ar-fb good">✅ ${T("Got it right! +100", "ตอบถูก +100")}</div>`; }
          else { beep("wrong"); $("tgFb").innerHTML = answerBox(item); }
          finish();
        });
        $("tgOut").innerHTML = `<p class="tg-msg">❓ ${T("Answer this question:", "ตอบคำถามนี้")}</p>${card.html}<div id="tgFb"></div>`; card.bind($("tgOut"));
        return;
      }
      if (s.free || s.q) { addPts(me, 50); party(30); $("tgOut").innerHTML = `<div class="tg-chal">⭐ ${T("Free points! +50", "ได้คะแนนฟรี +50")}</div>`; finish(); return; }
      $("tgOut").innerHTML = `<div class="tg-chal">${s.e} ${T(s.en, s.th)}</div>
        <div class="ar-row"><button class="ar-btn go" id="tgYes">✅ ${T("Done it! +100", "ทำได้ +100")}</button><button class="ar-btn soft" id="tgNo">${T("Not this time", "รอบนี้ยังไม่ได้")}</button></div>`;
      $("tgYes").onclick = () => { addPts(me, 100); beep("right"); party(30); $("tgYes").disabled = $("tgNo").disabled = true; finish(); };
      $("tgNo").onclick = () => { $("tgYes").disabled = $("tgNo").disabled = true; finish(); };
    }
  }

  // ---------- Memory Match ----------
  function memory() {
    const v = $("tgView");
    const pool = uniquePairs(PAIRS);
    if (pool.length < 3) { v.innerHTML = `<p class="ar-small">${T("Not enough pairs in this unit. Try another game!", "หน่วยนี้มีคู่ไม่พอ")}</p>`; return; }
    const cards = mix(pool.flatMap((p, k) => [{ k, h: p[0] }, { k, h: p[1] }]));
    let up = [], lock = false, timer = null;
    stopGame = () => clearTimeout(timer);
    const paint = () => {
      v.innerHTML = `<p class="tg-msg">${T("Whose turn:", "ตาของ")} <b style="color:${team(cup().turn)[2]}">${tName(cup().turn)}</b> · ${T("Tap two cards.", "เปิดไพ่ 2 ใบ")}</p>
        <div class="tg-cards">${cards.map((c, i) => `<button class="tg-card ${c.got !== undefined ? "got" : up.includes(i) ? "up" : ""}" style="${c.got !== undefined ? `--tc:${team(c.got)[2]}` : ""}" data-i="${i}" aria-label="card ${i + 1}">${c.got !== undefined || up.includes(i) ? `<span>${c.h}</span>` : `<span class="tg-back">${i + 1}</span>`}</button>`).join("")}</div>
        <div id="tgFb"></div>
        ${cards.every(c => c.got !== undefined) ? `<div class="ar-fb good">🎉 ${T("All pairs found!", "จับคู่ครบแล้ว")}</div><div class="ar-row"><button class="ar-btn go big" id="tgAgain">${T("New board", "กระดานใหม่")} ▶</button></div>` : ""}`;
      v.querySelectorAll(".tg-card").forEach(b => b.onclick = () => flip(+b.dataset.i));
      const a = $("tgAgain"); if (a) a.onclick = () => { stop(); memory(); };
    };
    function flip(i) {
      if (lock || up.includes(i) || cards[i].got !== undefined) return;
      up.push(i); beep("coin"); paint();
      if (up.length < 2) return;
      lock = true;
      const [a, b] = up, me = cup().turn;
      if (cards[a].k === cards[b].k) {
        timer = setTimeout(() => { cards[a].got = cards[b].got = me; up = []; lock = false; addPts(me, 100); beep("right"); paint(); $("tgFb").innerHTML = `<div class="ar-fb good">✅ ${T("A pair! Go again.", "จับคู่ได้ เล่นต่ออีกตา")} +100</div>`; if (cards.every(c => c.got !== undefined)) party(60); }, 500);
      } else {
        $("tgFb").innerHTML = `<div class="ar-fb try">${T("Not a pair. Next team.", "ไม่ใช่คู่ ทีมต่อไป")}</div>`;
        timer = setTimeout(() => { up = []; lock = false; beep("wrong"); nextTurn(); paint(); }, 1600);
      }
    }
    paint();
  }

  // ---------- Drawing Contest ----------
  function draw() {
    const v = $("tgView"), c = cup();
    let p = PROMPTS[Math.floor(Math.random() * PROMPTS.length)], tw = TWISTS[Math.floor(Math.random() * TWISTS.length)], timer = null, left = 0, prize = 0;
    const COLS = ["#111827", "#ef4444", "#f97316", "#facc15", "#22c55e", "#0ea5e9", "#6366f1", "#ec4899", "#a16207"];
    v.innerHTML = `<div class="tg-idea"><div><small>${T("Picture idea", "หัวข้อภาพ")}</small><b id="tgP"></b></div><div><small>${T("Twist", "กติกาพิเศษ")}</small><b id="tgT"></b></div>
        <button class="ar-btn soft" id="tgNew">🔀 ${T("New idea", "หัวข้อใหม่")}</button></div>
      <div class="ar-row">${[1, 2, 3].map(m => `<button class="ar-btn go" data-m="${m}">⏱️ ${m} ${T("minutes", "นาที")}</button>`).join("")}<span class="tg-clock" id="tgClock"></span></div>
      <p class="ar-small">${T("Draw on paper, on the board, or on the pads below.", "วาดบนกระดาษ บนกระดาน หรือบนแผ่นวาดด้านล่าง")}</p>
      <div class="tg-pads">${Array.from({ length: c.n }, (_, i) => `<div class="tg-pad" style="--tc:${team(i)[2]}"><b>${tName(i)}</b><canvas width="360" height="270" data-i="${i}"></canvas>
        <div class="hz-tools">${COLS.map((k, j) => `<button class="hz-col ${j ? "" : "on"}" data-c="${k}" style="background:${k}" aria-label="colour"></button>`).join("")}<button class="ar-btn soft tg-clr">🗑️</button></div></div>`).join("")}</div>
      <div id="tgVote"></div>`;
    const idea = () => { $("tgP").innerHTML = `${p[0]} ${T(p[1], p[2])}`; $("tgT").innerHTML = T(tw[0], tw[1]); };
    idea();
    $("tgNew").onclick = () => { p = PROMPTS[Math.floor(Math.random() * PROMPTS.length)]; tw = TWISTS[Math.floor(Math.random() * TWISTS.length)]; idea(); };
    v.querySelectorAll(".tg-pad").forEach(pad => {
      const cv = pad.querySelector("canvas"), x = cv.getContext("2d"); let col = COLS[0], down = false, last = null;
      const pos = ev => { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * cv.width / r.width, y: (ev.clientY - r.top) * cv.height / r.height }; };
      cv.onpointerdown = ev => { ev.preventDefault(); try { cv.setPointerCapture(ev.pointerId); } catch (e) { } down = true; last = pos(ev); };
      cv.onpointermove = ev => { if (!down) return; const q = pos(ev); x.strokeStyle = col; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.moveTo(last.x, last.y); x.lineTo(q.x, q.y); x.stroke(); last = q; };
      cv.onpointerup = cv.onpointercancel = () => { down = false; };
      pad.querySelectorAll(".hz-col").forEach(b => b.onclick = () => { col = b.dataset.c; pad.querySelectorAll(".hz-col").forEach(y => y.classList.remove("on")); b.classList.add("on"); });
      pad.querySelector(".tg-clr").onclick = () => x.clearRect(0, 0, cv.width, cv.height);
    });
    const vote = () => {
      if (prize >= PRIZES.length) { $("tgVote").innerHTML = `<div class="ar-fb good">🏆 ${T("Round finished!", "จบรอบแล้ว")}</div><button class="ar-btn go big" id="tgDrawAgain">${T("Play again", "เล่นอีกครั้ง")} ▶</button>`; $("tgDrawAgain").onclick = show; party(80); return; }
      const z = PRIZES[prize];
      $("tgVote").innerHTML = `<div class="tg-vote"><p class="tg-msg">${z[0]} ${T(z[1], z[2])}<br><small>${T("Which team wins this prize? Tap the team.", "รางวัลนี้ทีมไหนได้ แตะชื่อทีม")}</small></p>
        <div class="ar-row">${Array.from({ length: c.n }, (_, i) => `<button class="tg-buzz small" style="--tc:${team(i)[2]}" data-i="${i}">${tName(i)}</button>`).join("")}</div></div>`;
      $("tgVote").querySelectorAll("[data-i]").forEach(b => b.onclick = () => { addPts(+b.dataset.i, 100); beep("right"); prize++; vote(); });
    };
    v.querySelectorAll("[data-m]").forEach(b => b.onclick = () => {
      clearInterval(timer); left = +b.dataset.m * 60; prize = 0; $("tgVote").innerHTML = "";
      const tick = () => { $("tgClock").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`; if (left <= 0) { clearInterval(timer); beep("level"); $("tgClock").innerHTML = T("Time to vote!", "ได้เวลาโหวต"); vote(); } left--; };
      tick(); timer = setInterval(tick, 1000);
    });
    stopGame = () => clearInterval(timer);
  }

  function show() {
    stop();
    document.querySelectorAll(".tg-game").forEach(b => b.classList.toggle("on", b.dataset.g === GAME));
    const g = GAMES[GAME];
    $("tgTitle").innerHTML = `${g[0]} ${T(g[1], g[2])}`;
    bar(); units();
    if (loading && GAME !== "draw") { $("tgView").innerHTML = `<p class="ar-small">${T("Loading the questions…", "กำลังโหลดคำถาม…")}</p>`; return; }
    ({ buzz, wheel, memory, draw })[GAME]();
  }
  async function start(site) {
    stop();
    SITE = site;
    const q = new URLSearchParams(location.search);
    GAME = GAMES[q.get("g")] ? q.get("g") : "buzz";
    $("tgGames").innerHTML = Object.entries(GAMES).map(([id, g]) => `<button class="ar-ubtn tg-game" data-g="${id}">${g[0]} ${T(g[1], g[2])}</button>`).join("");
    $("tgGames").querySelectorAll(".tg-game").forEach(b => b.onclick = () => { GAME = b.dataset.g; history.replaceState(null, "", "?g=" + GAME); show(); });
    const pending = loadUnit(site.units[0] ? site.units[0].id : "*");
    show();
    if (await pending && GAME !== "draw") show();
    const sw = $("arTh"); if (sw) sw.onclick = () => { GameLang.toggle(); start(site); };
    GameLang.paint();
  }
  return { start, GAMES };
})();
