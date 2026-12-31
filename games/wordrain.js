// Word Rain (T. Roy, 31 Dec 2026): words fall, pupils hit the right match in time, and it speeds up as they do well.
// One game for all 7 sites. The words come from each site's own units:
//   school sites (English and Thai):      /p6-maths/games/words/<site>.json
//   tutoring sites (English and Chinese): ../data/<student>/words.json
// Two ways to play: tap the match (four words fall) or type it (one word falls, full points). Times tables 2 to 12 too.
// It never ends: a miss shows the answer, slows the rain down and the word comes back soon.
// Points work like the other games: saved to the Scores tab every 10 answers and when the page closes.
// Light on weak laptops: one layer moves with one browser animation, no drawing loop, no background animation.
const WordRain = (() => {
  const $ = id => document.getElementById(id);
  const st = (typeof store !== "undefined") ? store : { get: (k, f) => { try { const v = localStorage.getItem(k); return v === null ? f : JSON.parse(v); } catch (e) { return f; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const T = (en, th) => GameLang.T(en, th);
  const e_ = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = n => Math.round(n).toLocaleString("en-US");
  const mix = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const who = () => (typeof getStudent === "function" && getStudent()) || null;
  const meKey = () => { const s = who(); return s ? `${String(s.name).toLowerCase()}|${s.cls}` : "guest"; };
  const beep = k => (typeof Arcade !== "undefined") && Arcade.beep(k);
  const L2 = GameLang.code;                                                   // "th" or "zh"
  const L2NAME = L2 === "zh" ? ["Chinese", "ภาษาจีน"] : ["Thai", "ภาษาไทย"];
  const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  let ROOT = null, SITE = "", PACKS = [], G = null;
  const setKey = () => "wordRain_" + meKey();
  let set = { pack: "", how: "tap", dir: "mix", tables: [2, 5, 10] };

  // ---------- points (same rules as every Arcade game) ----------
  const S = { pts: 0, answered: 0, t0: Date.now(), game: 0 };
  function bank() {
    if (!S.answered && !S.pts) return;
    const section = window.ARCADE_SITE && window.ARCADE_SITE.tag && L2 === "th" ? window.ARCADE_SITE.tag : "Arcade";
    const unit = set.pack === "*x" ? "Times tables" : /^\d+$/.test(set.pack) ? +set.pack : set.pack;
    if (who() && typeof saveScore === "function") saveScore({ unit, section, activity: "Game: Word Rain", score: Math.min(Math.round(S.pts), 300 * S.answered + 500), total: S.answered, time: Math.round((Date.now() - S.t0) / 1000) });
    S.pts = 0; S.answered = 0; S.t0 = Date.now();
  }
  function add(n, counted) {
    n = Math.max(0, Math.min(Math.round(n) || 0, counted ? 300 : 500));
    if (typeof FairPoints !== "undefined") n = FairPoints.gameAward(n, counted ? 1 : 0);
    S.pts += n; S.game += n;
    st.set("arcadeTotal_" + meKey(), st.get("arcadeTotal_" + meKey(), 0) + n);
    const best = st.get("arcadeBest_" + meKey(), {});
    if (!best.wordrain || S.game > best.wordrain) { best.wordrain = S.game; st.set("arcadeBest_" + meKey(), best); }
    if (counted) { S.answered++; if (S.answered >= 10) bank(); }
    return n;
  }
  // full points the first time a pupil gets a word right, a tenth after that (kept on the device like the other games)
  function firstTime(it) {
    const key = "arcadeSeen_" + meKey(), seen = st.get(key, null) || { n: {} };
    seen.n = seen.n || {};
    const k = `rain|${SITE}|${set.pack}|${set.how}|${it.a}`, c = seen.n[k] || 0;
    seen.n[k] = c + 1; st.set(key, seen);
    return c === 0;
  }
  window.addEventListener("pagehide", bank);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { bank(); pause(); } });

  // ---------- what can fall ----------
  // every item: a = English words or "7 × 8", b = the match, g = words with close meanings never fall together
  function itemsOf() {
    if (set.pack === "*x") return set.tables.flatMap(a => TABLES.concat(1).map(b => ({ a: `${a} × ${b}`, b: String(a * b), x: a, y: b })));
    const p = PACKS.find(x => x.id === set.pack) || PACKS[0];
    return p.words.map(w => ({ a: w[0], b: w[1], g: w[2] || "" }));
  }
  function others(it, all) {
    if (it.x) {                                                               // believable slips: next table, next number, 10 out
      const n = it.x * it.y;
      const near = mix([n + it.x, n - it.x, n + it.y, n - it.y, n + 10, n - 10, n + 2, n + 1].filter(v => v > 0 && v !== n));
      return [...new Set(near)].slice(0, 3).map(v => ({ a: "", b: String(v) }));
    }
    const used = new Set([it.g]), out = [];
    for (const o of mix(all)) {
      if (o.a === it.a || (o.g && used.has(o.g))) continue;
      if (o.g) used.add(o.g);
      out.push(o); if (out.length === 3) break;
    }
    return out;
  }

  // ---------- choose your words ----------
  const chip = (on, attr, html) => `<button type="button" class="wr-chip ${on ? "on" : ""}" aria-pressed="${!!on}" ${attr}>${html}</button>`;
  function setup() {
    stop();
    const tables = set.pack === "*x", best = st.get("arcadeBest_" + meKey(), {}).wordrain || 0;
    ROOT.innerHTML = `<div class="wr-setup">
      <p class="wr-lead">${T("Words fall from the sky. Hit the right match before it lands. The better you do, the faster they fall!", "คำศัพท์ตกลงมาจากฟ้า เลือกคำที่ตรงกันก่อนถึงพื้น ยิ่งเก่งยิ่งตกเร็ว!")}</p>
      <div class="wr-cols"><section><h2>1. ${T("Pick your words", "เลือกคำศัพท์")}</h2>
      <div class="wr-chips packs">${PACKS.map(p => chip(p.id === set.pack, `data-p="${e_(p.id)}"`, `<span aria-hidden="true">${p.icon}</span> <span>${e_(p.en)}<span class="th" lang="${L2}">${e_(p.zh || p.l2)}</span></span>`)).join("")}
        ${chip(tables, 'data-p="*x"', `<span aria-hidden="true">✖️</span> <span>${T("Times tables", "สูตรคูณ")}</span>`)}</div></section><section>
      ${tables ? `<h2>2. ${T("Pick your tables", "เลือกแม่สูตรคูณ")}</h2><div class="wr-chips nums">${TABLES.map(n => chip(set.tables.includes(n), `data-n="${n}"`, "×" + n)).join("")}</div>`
        : set.how === "tap" ? `<h2>2. ${T("What falls?", "อะไรตกลงมา")}</h2><div class="wr-chips">${chip(set.dir === "mix", 'data-d="mix"', `🔀 ${T("Mixed", "สลับกัน")}`)}${chip(set.dir === "l2", 'data-d="l2"', T(L2NAME[0], L2NAME[1]))}${chip(set.dir === "en", 'data-d="en"', T("English", "ภาษาอังกฤษ"))}</div>` : ""}
      <h2>${tables || set.how === "tap" ? 3 : 2}. ${T("How do you want to play?", "อยากเล่นแบบไหน")}</h2>
      <div class="wr-chips">${chip(set.how === "tap", 'data-h="tap"', `👆 ${T("Tap the match", "แตะคำที่ตรงกัน")}`)}${chip(set.how === "type", 'data-h="type"', `⌨️ ${T("Type it: more points", "พิมพ์คำตอบ: ได้คะแนนมากกว่า")}`)}</div>
      <div class="wr-go"><button type="button" class="ar-btn go big" id="wrStart">▶ ${T("Start", "เริ่ม")}</button>
        ${best ? `<span class="ar-chip">🏅 ${T("Your best game", "เกมที่ดีที่สุด")} ${fmt(best)}</span>` : ""}
        <button type="button" class="ar-btn soft" id="wrSnd" aria-label="Sound">${st.get("arcadeSound", true) ? "🔊" : "🔇"}</button></div></section></div></div>`;
    const keep = ev => {                                                     // draw again, and keep the keyboard on the same button
      const b = ev.currentTarget, k = ["p", "d", "h", "n"].find(x => b.dataset[x] !== undefined), v = b.dataset[k];
      st.set(setKey(), set); setup();
      const again = [...ROOT.querySelectorAll(`[data-${k}]`)].find(x => x.dataset[k] === v); if (again) again.focus({ preventScroll: true });
    };
    ROOT.querySelectorAll("[data-p]").forEach(b => b.onclick = ev => { set.pack = b.dataset.p; keep(ev); });
    ROOT.querySelectorAll("[data-d]").forEach(b => b.onclick = ev => { set.dir = b.dataset.d; keep(ev); });
    ROOT.querySelectorAll("[data-h]").forEach(b => b.onclick = ev => { set.how = b.dataset.h; keep(ev); });
    ROOT.querySelectorAll("[data-n]").forEach(b => b.onclick = ev => { const n = +b.dataset.n; const t = set.tables.includes(n) ? set.tables.filter(x => x !== n) : set.tables.concat(n).sort((x, y) => x - y); if (t.length) set.tables = t; keep(ev); });
    $("wrSnd").onclick = () => { st.set("arcadeSound", !st.get("arcadeSound", true)); setup(); };
    $("wrStart").onclick = play;
  }

  // ---------- the game ----------
  function stop() {
    bank();
    if (G) { clearTimeout(G.timer); if (G.anim) G.anim.cancel(); G = null; }
    document.body.classList.remove("wr-on");
  }
  function play() {
    if (!who()) { if (typeof askName === "function") askName(true); return; }
    const all = itemsOf();
    S.pts = 0; S.answered = 0; S.game = 0; S.t0 = Date.now();
    G = { all, queue: [], last: null, level: 1, up: 0, down: 0, streak: 0, known: new Set(), fresh: 0, missed: new Map(), anim: null, timer: null, state: "", cur: null, tries: 0, paused: false };
    document.body.classList.add("wr-on");
    const typing = set.how === "type";
    ROOT.innerHTML = `<div class="wr-game">
      <div class="wr-hud"><button type="button" class="ar-btn soft" id="wrPause">⏸ <span>${T("Pause", "หยุดพัก")}</span></button><div id="wrHud"></div></div>
      <div class="wr-ask" id="wrAsk" aria-live="polite"></div>
      <div class="wr-sky" id="wrSky"><div class="wr-layer" id="wrLayer"></div><div class="wr-ground"></div><div class="wr-over" id="wrOver" hidden></div></div>
      ${typing ? `<form class="wr-type" id="wrForm" autocomplete="off"><input id="wrIn" class="ar-in" type="text" inputmode="${set.pack === "*x" ? "numeric" : "text"}" enterkeyhint="done" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type your answer"><button class="ar-btn go" type="submit">${T("Check ✔", "ตรวจ")}</button></form>` : ""}
    </div>`;
    $("wrPause").onclick = () => G && G.paused ? resume() : pause(true);
    if (typing) $("wrForm").onsubmit = ev => { ev.preventDefault(); typed(); };
    window.scrollTo(0, 0); fit();
    next();
  }
  function hud() {
    $("wrHud").innerHTML = `<span class="ar-chip big">⭐ <b>${fmt(S.game)}</b></span><span class="ar-chip">🚀 ${T("Level", "ด่าน")} ${G.level}</span><span class="ar-chip">🔥 ${G.streak}</span><span class="ar-chip" title="Known">✅ ${G.known.size} / ${G.all.length}</span>`;
  }
  // one screen: the sky takes the room that is left, also when a phone keyboard is open
  function fit() {
    const sky = $("wrSky"); if (!sky) return;
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const form = $("wrForm"), top = sky.getBoundingClientRect().top + window.scrollY;
    sky.style.height = Math.max(150, Math.min(620, vh - top - (form ? form.offsetHeight + 8 : 0) - 30)) + "px";
  }
  function path() {                                                           // where the fall starts and ends: the right word touches the ground
    const layer = $("wrLayer"), hit = layer.querySelector('[data-ok="1"]');
    const end = $("wrSky").clientHeight - 16 - (hit.offsetTop + hit.offsetHeight);
    return [{ transform: `translate3d(0,${Math.min(end - 40, -layer.offsetHeight * 0.55)}px,0)` }, { transform: `translate3d(0,${end}px,0)` }];
  }
  function refit() { fit(); if (G && G.anim && G.state === "fall") { try { G.anim.effect.setKeyframes(path()); } catch (e) { } } }
  window.addEventListener("resize", refit);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", refit);

  function seconds() {
    const tables = set.pack === "*x", l = G.level - 1;
    if (set.how === "type") return tables ? Math.max(4, 12 * Math.pow(0.9, l)) : Math.max(6, 17 * Math.pow(0.92, l));
    return tables ? Math.max(3, 9 * Math.pow(0.9, l)) : Math.max(3.5, 11 * Math.pow(0.9, l));
  }
  const text = (s, l2) => `<span lang="${l2 ? L2 : "en"}">${e_(s)}</span>`;
  function next() {
    if (!G) return;
    const nb = $("wrNext"); if (nb) nb.remove();
    if (!G.queue.length) { G.queue = mix(G.all); if (G.queue.length > 1 && G.queue[0] === G.last) G.queue.push(G.queue.shift()); }
    const it = G.cur = G.last = G.queue.shift();
    G.tries = 0; G.state = "fall";
    const typing = set.how === "type", tables = !!it.x;
    // l2Falls: the match falls and the English word is asked. In "type it" the second language falls and English is typed.
    const l2Falls = tables || typing || (set.dir === "mix" ? Math.random() < 0.5 : set.dir === "l2");
    G.l2Falls = l2Falls;
    const layer = $("wrLayer");
    if (typing) {
      layer.className = "wr-layer one";
      layer.innerHTML = `<div class="wr-drop c${Math.floor(Math.random() * 4)}" data-ok="1" style="margin-left:${Math.round(Math.random() * 40)}%">${tables ? text(it.a) : text(it.b, true)}</div>`;
      $("wrAsk").innerHTML = tables ? T("Type the answer", "พิมพ์คำตอบ") : T("Type the English word", "พิมพ์คำภาษาอังกฤษ");
      const inp = $("wrIn"); inp.value = ""; inp.disabled = false;
      try { inp.focus({ preventScroll: true }); } catch (e) { }
    } else {
      layer.className = "wr-layer";
      const opts = mix([it, ...others(it, G.all)]);
      layer.innerHTML = opts.map((o, k) => `<button type="button" class="wr-drop c${k}" data-ok="${o === it ? 1 : 0}" style="margin-top:${[0, 34, 12, 46][k]}px"><i aria-hidden="true">${"ABCD"[k]}</i>${l2Falls ? text(o.b, !tables) : text(o.a)}</button>`).join("");
      layer.querySelectorAll(".wr-drop").forEach(b => { b.onpointerdown = ev => { if (ev.button) return; ev.preventDefault(); tap(b); }; b.onclick = () => tap(b); });
      $("wrAsk").innerHTML = `<small>${T("Find", "หาคำนี้")}</small> <b>${l2Falls ? text(it.a) : text(it.b, true)}</b>`;
    }
    hud();
    const a = G.anim = layer.animate(path(), { duration: seconds() * 1000, easing: "linear", fill: "forwards" });
    a.onfinish = () => { if (G && G.anim === a && G.state === "fall") miss(); };
    if (G.paused) a.pause();
  }
  const left = () => { const d = G.anim.effect.getTiming().duration; return Math.max(0, 1 - (G.anim.currentTime || 0) / d); };

  function tap(b) {
    if (!G || G.paused || G.state !== "fall" || b.disabled) return;
    if (b.dataset.ok === "1") return good(b);
    b.disabled = true; b.classList.add("bad"); beep("wrong"); G.tries++; G.streak = 0; hud();
    if (G.tries >= 2) miss();
  }
  function typed() {
    if (!G || G.paused) return;
    if (G.state === "wait") return go();
    const inp = $("wrIn"), v = inp.value.trim(); if (!v || G.state !== "fall") return;
    const it = G.cur;
    const ok = it.x ? v.replace(/\s/g, "") === it.b : AnswerCheck.match(v, it.a, { alts: [], wrongs: G.all.filter(o => o !== it).map(o => o.a), strict: false });
    if (ok) return good($("wrLayer").querySelector(".wr-drop"));
    beep("wrong"); inp.classList.add("shake"); setTimeout(() => inp.classList.remove("shake"), 400); inp.select();
  }
  function good(el) {
    const it = G.cur, l = left(), typing = set.how === "type";
    G.state = "hit"; G.anim.pause();
    let n = typing ? 70 + 50 * l + Math.min(30, 5 * (G.level - 1)) : G.tries ? 30 : 50 + 30 * l + Math.min(20, 3 * (G.level - 1));
    const first = firstTime(it);
    const got = add(first ? n : n / 10, true);
    beep("right"); el.classList.add("hit"); el.innerHTML = `<b>+${fmt(got)}</b>`;
    $("wrLayer").querySelectorAll(".wr-drop").forEach(x => { if (x !== el) x.classList.add("dim"); });
    $("wrAsk").innerHTML = `✅ ${pair(it)}`;
    G.down = 0;
    if (!G.tries) {
      if (!G.known.has(it.a)) { G.known.add(it.a); if (first) G.fresh++; }
      G.streak++; G.up++;
      if (G.up >= 5) { G.up = 0; G.level++; beep("level"); note(`🚀 ${T("Faster!", "เร็วขึ้น!")}`); }
    }
    let wait = 700;
    if (G.known.size >= G.all.length) {                                       // every word known: a bonus, then the same words again
      const bonus = add(Math.round(300 * G.fresh / G.all.length), false);
      G.known.clear(); G.fresh = 0; wait = 2200;
      if (typeof Arcade !== "undefined") Arcade.confetti(24);
      note(`🏆 ${T("You know them all!", "รู้ครบทุกคำแล้ว!")}${bonus ? ` <b>+${fmt(bonus)}</b>` : ""}`);
    }
    hud();
    G.timer = setTimeout(go, wait);
  }
  const pair = it => it.x ? `<b>${text(it.a + " = " + it.b)}</b>` : `<b>${text(it.a)} = ${text(it.b, true)}</b>`;
  function miss() {
    const it = G.cur;
    G.state = "wait"; G.anim.pause(); beep("wrong");
    add(0, true); G.streak = 0; G.up = 0; G.known.delete(it.a);
    G.missed.set(it.a, it);
    if (++G.down >= 2) { G.down = 0; G.level = Math.max(1, G.level - 1); }
    G.queue.splice(Math.min(3, G.queue.length), 0, it);                       // it comes back soon
    $("wrLayer").querySelectorAll(".wr-drop").forEach(x => x.classList.add(x.dataset.ok === "1" ? "show" : "dim"));
    $("wrAsk").innerHTML = `💡 ${pair(it)}`;
    $("wrSky").insertAdjacentHTML("beforeend", `<button type="button" class="ar-btn go wr-next" id="wrNext">${T("Next ▶", "ข้อต่อไป")}</button>`);
    $("wrNext").onclick = go;
    hud();
    G.timer = setTimeout(go, 3500);
  }
  function go() { if (!G || G.paused || (G.state !== "wait" && G.state !== "hit")) return; clearTimeout(G.timer); next(); }
  function note(html) { const t = document.createElement("div"); t.className = "wr-note"; t.innerHTML = html; $("wrSky").appendChild(t); setTimeout(() => t.remove(), 1500); }

  // ---------- pause: the words to practise ----------
  function pause() {
    if (!G || G.paused) return;
    G.paused = true; clearTimeout(G.timer); if (G.state === "fall") G.anim.pause();
    const list = [...G.missed.values()].slice(-8);
    const o = $("wrOver"); o.hidden = false;
    o.innerHTML = `<div class="wr-card"><h2>⏸ ${T("Paused", "หยุดพัก")} · ⭐ ${fmt(S.game)}</h2>
      ${list.length ? `<p>${T("Words to practise", "คำที่ควรฝึก")}</p><ul>${list.map(it => `<li>${pair(it)}</li>`).join("")}</ul>` : `<p>${T("No missed words so far. Great work!", "ยังไม่พลาดเลย เก่งมาก!")}</p>`}
      <div class="wr-go"><button type="button" class="ar-btn go" id="wrOn">▶ ${T("Keep playing", "เล่นต่อ")}</button><button type="button" class="ar-btn soft" id="wrOut">⬅ ${T("Change words", "เปลี่ยนคำศัพท์")}</button></div></div>`;
    $("wrOn").onclick = resume; $("wrOut").onclick = setup;
    try { $("wrOn").focus({ preventScroll: true }); } catch (e) { }
  }
  function resume() {
    if (!G || !G.paused) return;
    G.paused = false; $("wrOver").hidden = true;
    if (G.state === "fall") { G.anim.play(); const i = $("wrIn"); if (i) i.focus({ preventScroll: true }); } else G.timer = setTimeout(go, 600);
  }
  document.addEventListener("keydown", ev => {
    if (!G || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === "Escape") { ev.preventDefault(); return G.paused ? resume() : pause(); }
    if (G.paused || set.how === "type") return;
    const k = "abcd".indexOf(ev.key.toLowerCase()), n = k >= 0 ? k : "1234".indexOf(ev.key);
    if (n >= 0 && ev.key.length === 1 && G.state === "fall") { const b = $("wrLayer").children[n]; if (b) { ev.preventDefault(); tap(b); } }
    else if ((ev.key === "Enter" || ev.key === " ") && G.state === "wait") { ev.preventDefault(); go(); }
  });

  async function start(o) {
    ROOT = $("view"); SITE = o.site;
    ROOT.innerHTML = `<p>${T("Loading the games…", "กำลังโหลดเกม…")}</p>`;
    try { PACKS = (await fetch(o.words, { cache: "no-cache" }).then(r => r.json())).packs; } catch (e) { PACKS = []; }   // no internet: times tables still work
    const saved = st.get(setKey(), null); if (saved) set = Object.assign(set, saved);
    if (set.pack !== "*x" && !PACKS.some(p => p.id === set.pack)) set.pack = PACKS.length ? PACKS[0].id : "*x";
    const sw = $("arTh"); if (sw) { GameLang.paint(); sw.onclick = () => GameLang.toggle(); }
    document.addEventListener("gamelang", () => { if (!G) setup(); });
    setup();
  }
  return { start };
})();
