// Draw Your Hero (T. Roy, Dec 2026): pupils draw a hero and a villain, then fly the hero in an endless game.
// Catch stars for points, dodge villains, and open ? boxes to answer the unit's questions for big points.
// Same points as the Game Arcade: saved to the Scores tab every 10 answers and when the page closes.
const Hero = (() => {
  const $ = id => document.getElementById(id);
  const st = (typeof store !== "undefined") ? store : { get: (k, f) => { try { const v = localStorage.getItem(k); return v === null ? f : JSON.parse(v); } catch (e) { return f; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const thOn = () => (typeof thaiOn === "function") ? thaiOn() : st.get("thai", true);
  const T = (en, th) => thOn() && th ? `${en}<span class="th" lang="th">${th}</span>` : en;
  const fmt = n => Math.round(n).toLocaleString("en-US");
  const who = () => (typeof getStudent === "function" && getStudent()) || null;
  const meKey = () => { const s = who(); return s ? `${String(s.name).toLowerCase()}|${s.cls}` : "guest"; };
  const mix = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  let SITE = null, ROOT = null, UNIT = null, ITEMS = [], deckQ = [];
  const S = { pts: 0, answered: 0, t0: Date.now(), game: 0 };

  // ---------- points (shared with the Arcade total) ----------
  function bank() {
    if ((!S.answered && !S.pts) || !SITE || !UNIT) return;
    const row = { unit: SITE.unitNo(UNIT), section: SITE.tag, activity: "Game: Draw Your Hero", score: Math.round(S.pts), total: S.answered, time: Math.round((Date.now() - S.t0) / 1000) };
    if (who() && typeof saveScore === "function") saveScore(row);
    S.pts = 0; S.answered = 0; S.t0 = Date.now();
  }
  function add(n, counted) {
    n = Math.max(0, Math.round(n)); S.pts += n; S.game += n;
    st.set("arcadeTotal_" + meKey(), st.get("arcadeTotal_" + meKey(), 0) + n);
    const best = st.get("arcadeBest_" + meKey(), {});
    if (!best.hero || S.game > best.hero) { best.hero = S.game; st.set("arcadeBest_" + meKey(), best); }
    if (counted) { S.answered++; if (S.answered >= 10) bank(); }
  }
  window.addEventListener("pagehide", bank);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") bank(); });
  setInterval(() => { if (S.pts >= 300) bank(); }, 60000);

  // ---------- the drawings ----------
  const artKey = () => "heroArt_" + meKey();
  const COLS = ["#111827", "#ef4444", "#f97316", "#facc15", "#22c55e", "#0ea5e9", "#6366f1", "#ec4899", "#a16207", "#ffffff"];
  function pad(id, title, th) {
    return `<div class="hz-pad"><h3>${T(title, th)}</h3>
      <canvas id="${id}" width="320" height="320" class="hz-cv" aria-label="${title} drawing area"></canvas>
      <div class="hz-tools" data-for="${id}">
        ${COLS.map((c, i) => `<button class="hz-col ${i === 0 ? "on" : ""}" data-c="${c}" style="background:${c}" aria-label="colour"></button>`).join("")}
        <button class="ar-btn soft hz-sz" data-s="6">●</button><button class="ar-btn soft hz-sz on" data-s="12">⬤</button><button class="ar-btn soft hz-sz" data-s="22">⬤⬤</button>
        <button class="ar-btn soft hz-er" type="button">🧽 ${T("Rubber", "ยางลบ")}</button>
        <button class="ar-btn soft hz-clr" type="button">🗑️ ${T("Clear", "ล้าง")}</button>
      </div></div>`;
  }
  function bindPad(id, saved) {
    const cv = $(id), c = cv.getContext("2d"), bar = document.querySelector(`.hz-tools[data-for="${id}"]`);
    let col = COLS[0], size = 12, erase = false, down = false, last = null;
    if (saved) { const im = new Image(); im.onload = () => { const s = Math.min(300 / im.width, 300 / im.height, 1); c.drawImage(im, (320 - im.width * s) / 2, (320 - im.height * s) / 2, im.width * s, im.height * s); }; im.src = saved; }
    const pos = ev => { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * 320 / r.width, y: (ev.clientY - r.top) * 320 / r.height }; };
    const line = (a, b) => { c.globalCompositeOperation = erase ? "destination-out" : "source-over"; c.strokeStyle = col; c.lineWidth = erase ? size * 2 : size; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); };
    cv.onpointerdown = ev => { ev.preventDefault(); cv.setPointerCapture(ev.pointerId); down = true; last = pos(ev); line(last, { x: last.x + 0.1, y: last.y }); };
    cv.onpointermove = ev => { if (!down) return; const p = pos(ev); line(last, p); last = p; };
    cv.onpointerup = cv.onpointercancel = () => { down = false; };
    bar.querySelectorAll(".hz-col").forEach(b => b.onclick = () => { col = b.dataset.c; erase = false; bar.querySelectorAll(".hz-col,.hz-er").forEach(x => x.classList.remove("on")); b.classList.add("on"); });
    bar.querySelectorAll(".hz-sz").forEach(b => b.onclick = () => { size = +b.dataset.s; bar.querySelectorAll(".hz-sz").forEach(x => x.classList.remove("on")); b.classList.add("on"); });
    bar.querySelector(".hz-er").onclick = ev => { erase = true; bar.querySelectorAll(".hz-col").forEach(x => x.classList.remove("on")); ev.currentTarget.classList.add("on"); };
    bar.querySelector(".hz-clr").onclick = () => c.clearRect(0, 0, 320, 320);
  }
  // crop to the ink so the sprite has no empty box around it
  function crop(cv) {
    const c = cv.getContext("2d"), d = c.getImageData(0, 0, cv.width, cv.height).data;
    let x0 = cv.width, y0 = cv.height, x1 = -1, y1 = -1;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    const w = x1 - x0 + 1, h = y1 - y0 + 1, o = document.createElement("canvas");
    o.width = w + 8; o.height = h + 8; o.getContext("2d").drawImage(cv, x0, y0, w, h, 4, 4, w, h);
    return o.toDataURL("image/png");
  }

  function drawScreen() {
    stopGame();
    const art = st.get(artKey(), {});
    ROOT.innerHTML = `<div class="ar-q hz-draw">
      <p class="hz-intro">✏️ ${T("Draw your hero on the left and a villain on the right. Your hero will fly, catch stars and beat the villains!", "วาดฮีโร่ทางซ้าย และตัวร้ายทางขวา ฮีโร่ของเธอจะบิน เก็บดาว และสู้กับตัวร้าย")}</p>
      <div class="hz-pads">${pad("hzHero", "🦸 My hero", "ฮีโร่ของฉัน")}${pad("hzBad", "👾 My villain", "ตัวร้ายของฉัน")}</div>
      <div class="ar-row"><button class="ar-btn go big" id="hzPlay">▶️ ${T("Play with my drawings", "เล่นด้วยภาพวาดของฉัน")}</button></div>
      <p id="hzMsg" class="hz-msg" aria-live="polite"></p></div>`;
    bindPad("hzHero", art.hero); bindPad("hzBad", art.bad);
    $("hzPlay").onclick = () => {
      if (!who()) { if (typeof askName === "function") askName(true); return; }
      const hero = crop($("hzHero")), bad = crop($("hzBad"));
      if (!hero) { $("hzMsg").innerHTML = T("Draw your hero first 🙂", "วาดฮีโร่ก่อนนะ"); return; }
      st.set(artKey(), { hero, bad });
      playScreen();
    };
  }

  // ---------- questions ----------
  async function loadUnit(uid) {
    UNIT = uid;
    try {
      const d = await SITE.load(uid);
      ITEMS = d.items.filter(i => i && i.opts && i.opts.length >= 2 && AnswerCheck.plain(i.a));
      ITEMS.forEach(i => { if (i.typeable === undefined) i.typeable = AnswerCheck.typeable(i.q, i.a); i.numeric = /^[\d.,\s/:%°π-]+[a-zA-Z²³ ]*$/.test(AnswerCheck.plain(i.a)); });
    } catch (e) { ITEMS = []; }
    deckQ = [];
  }
  function nextQ() { if (!deckQ.length) deckQ = mix(ITEMS); return deckQ.pop(); }

  // ---------- the game ----------
  let G = null;
  function stopGame() { if (G) { G.alive = false; cancelAnimationFrame(G.raf); document.removeEventListener("keydown", G.key); document.removeEventListener("keyup", G.keyUp); G = null; } }

  function playScreen() {
    stopGame();
    const art = st.get(artKey(), {});
    ROOT.innerHTML = `<div class="ar-top"><button class="ar-btn soft" id="hzRedraw">✏️ ${T("Redraw", "วาดใหม่")}</button>
        <nav class="ar-units" id="hzUnits" aria-label="Units"></nav></div>
      <div class="ar-hud" id="hzHud"></div>
      <div class="hz-stage" id="hzStage"><canvas id="hzCv" width="960" height="540" aria-label="Game"></canvas>
        <div class="hz-over" id="hzOver" hidden><div id="hzQ"></div></div></div>
      <p class="hz-help">🖐️ ${T("Move your finger or mouse up and down (or press ↑ ↓). Catch ⭐, dodge villains, fly into ❓ boxes to answer and blast the villains!", "เลื่อนนิ้วหรือเมาส์ขึ้นลง (หรือกด ↑ ↓) เก็บ ⭐ หลบตัวร้าย บินชน ❓ เพื่อตอบคำถามและระเบิดตัวร้าย")}</p>`;
    $("hzRedraw").onclick = drawScreen;
    const bar = $("hzUnits");
    const drawUnits = () => {
      bar.innerHTML = SITE.units.map(u => `<button class="ar-ubtn ${u.id === UNIT ? "on" : ""}" data-u="${u.id}">${u.icon || ""} ${u.label}</button>`).join("");
      bar.querySelectorAll(".ar-ubtn").forEach(b => b.onclick = async () => { bank(); await loadUnit(b.dataset.u); drawUnits(); });
    };
    drawUnits();
    const img = src => { if (!src) return null; const i = new Image(); i.src = src; return i; };
    const cv = $("hzCv"), c = cv.getContext("2d");
    G = { alive: true, raf: 0, c, cv, hero: img(art.hero), bad: img(art.bad), y: 270, ty: 270, hearts: 3, hurt: 0, shield: 0,
      foes: [], stars: [], boxes: [], booms: [], clouds: Array.from({ length: 6 }, (_, i) => ({ x: i * 180, y: 40 + Math.random() * 380, s: 0.6 + Math.random() * 0.8 })),
      t: 0, last: performance.now(), paused: false, speed: 1, nextFoe: 1.2, nextStar: 0.5, nextBox: 8 };
    S.game = 0;
    const toY = ev => { const r = cv.getBoundingClientRect(); G.ty = Math.max(40, Math.min(500, (ev.clientY - r.top) * 540 / r.height)); };
    cv.onpointerdown = ev => { cv.setPointerCapture(ev.pointerId); toY(ev); };
    cv.onpointermove = ev => { if (ev.pointerType === "mouse" || ev.buttons) toY(ev); };
    G.keys = {};
    G.key = ev => { if (["ArrowUp", "ArrowDown", "w", "s"].includes(ev.key) && !G.paused) { ev.preventDefault(); G.keys[ev.key] = true; } };
    G.keyUp = ev => { G.keys[ev.key] = false; };
    document.addEventListener("keydown", G.key); document.addEventListener("keyup", G.keyUp);
    hud();
    G.raf = requestAnimationFrame(frame);
  }

  function hud() {
    const h = $("hzHud"); if (!h || !G) return;
    h.innerHTML = `<div class="ar-hud-in"><span class="ar-chip big">⭐ <b>${fmt(S.game)}</b> <small>${T("this game", "เกมนี้")}</small></span>
      <span class="ar-chip">${"❤️".repeat(G.hearts)}${"🤍".repeat(3 - G.hearts)}</span>
      <span class="ar-chip">🏆 ${fmt(st.get("arcadeTotal_" + meKey(), 0))} ${T("total", "รวม")}</span>
      ${G.shield > 0 ? `<span class="ar-chip gold">🛡️ ${T("Shield", "โล่")}</span>` : ""}</div>`;
  }

  const hit = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;
  function frame(now) {
    if (!G || !G.alive) return;
    G.raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - G.last) / 1000); G.last = now;
    if (G.paused) return;
    G.t += dt; G.speed = 1 + Math.min(1.6, G.t / 90);
    if (G.keys.ArrowUp || G.keys.w) G.ty = Math.max(40, G.ty - 520 * dt);
    if (G.keys.ArrowDown || G.keys.s) G.ty = Math.min(500, G.ty + 520 * dt);
    G.y += (G.ty - G.y) * Math.min(1, dt * 9);
    if (G.hurt > 0) G.hurt -= dt;
    if (G.shield > 0) { G.shield -= dt; if (G.shield <= 0) hud(); }
    // spawn
    if ((G.nextFoe -= dt) <= 0) { G.foes.push({ x: 1010, y: 50 + Math.random() * 440, v: (170 + Math.random() * 110) * G.speed, wob: Math.random() * 6 }); G.nextFoe = Math.max(0.55, 1.6 - G.t / 120) * (0.7 + Math.random() * 0.6); }
    if ((G.nextStar -= dt) <= 0) { G.stars.push({ x: 1000, y: 50 + Math.random() * 440 }); G.nextStar = 0.6 + Math.random() * 0.7; }
    if ((G.nextBox -= dt) <= 0) { if (ITEMS.length) G.boxes.push({ x: 1000, y: 80 + Math.random() * 380 }); G.nextBox = 9 + Math.random() * 5; }
    const me = { x: 150, y: G.y };
    G.clouds.forEach(k => { k.x -= 40 * k.s * dt; if (k.x < -160) { k.x = 1000; k.y = 40 + Math.random() * 380; } });
    G.stars.forEach(s => { s.x -= 230 * G.speed * dt; if (!s.got && hit(me, s, 52)) { s.got = true; add(10); Arcade.beep("coin"); G.booms.push({ x: s.x, y: s.y, t: 0, txt: "+10" }); hud(); } });
    G.foes.forEach(f => {
      f.x -= f.v * dt; f.y += Math.sin(G.t * 3 + f.wob) * 40 * dt;
      if (!f.dead && hit(me, f, 62)) {
        f.dead = true; G.booms.push({ x: f.x, y: f.y, t: 0, txt: "💥" });
        if (G.shield > 0) { add(20); Arcade.beep("coin"); }
        else if (G.hurt <= 0) { G.hearts--; G.hurt = 1.5; Arcade.beep("wrong"); if (G.hearts <= 0) { hud(); return ask(true); } }
        hud();
      }
    });
    G.boxes.forEach(b => { b.x -= 200 * G.speed * dt; if (!b.got && hit(me, b, 60)) { b.got = true; ask(false); } });
    G.stars = G.stars.filter(s => s.x > -40 && !s.got); G.foes = G.foes.filter(f => f.x > -80 && !f.dead); G.boxes = G.boxes.filter(b => b.x > -60 && !b.got);
    G.booms.forEach(b => b.t += dt); G.booms = G.booms.filter(b => b.t < 0.7);
    paint(me);
  }

  function sprite(c, im, x, y, size, fallback, flip) {
    if (im && im.complete && im.naturalWidth) {
      const s = size / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
      c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
    } else { c.font = `${size * 0.8}px serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(fallback, x, y); }
  }
  function paint(me) {
    const c = G.c;
    const g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, "#bfe3ff"); g.addColorStop(1, "#eef7ff");
    c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    c.fillStyle = "rgba(255,255,255,.9)";
    G.clouds.forEach(k => { c.beginPath(); c.ellipse(k.x, k.y, 60 * k.s, 22 * k.s, 0, 0, Math.PI * 2); c.ellipse(k.x + 35 * k.s, k.y - 12 * k.s, 40 * k.s, 20 * k.s, 0, 0, Math.PI * 2); c.fill(); });
    c.textAlign = "center"; c.textBaseline = "middle";
    G.stars.forEach(s => { c.font = "40px serif"; c.fillText("⭐", s.x, s.y); });
    G.boxes.forEach(b => {
      const p = 1 + 0.08 * Math.sin(G.t * 8);
      c.save(); c.translate(b.x, b.y); c.scale(p, p); c.fillStyle = "#7c4dff"; c.shadowColor = "rgba(124,77,255,.6)"; c.shadowBlur = 18;
      c.beginPath(); c.roundRect ? c.roundRect(-30, -30, 60, 60, 14) : c.rect(-30, -30, 60, 60); c.fill();
      c.shadowBlur = 0; c.fillStyle = "#fff"; c.font = "900 38px 'Plus Jakarta Sans',sans-serif"; c.fillText("?", 0, 2); c.restore();
    });
    G.foes.forEach(f => sprite(c, G.bad, f.x, f.y, 92, "👾", true));
    if (!(G.hurt > 0 && Math.floor(G.t * 10) % 2)) sprite(c, G.hero, me.x, me.y, 110, "🦸");
    if (G.shield > 0) { c.strokeStyle = "rgba(250,204,21,.85)"; c.lineWidth = 6; c.beginPath(); c.arc(me.x, me.y, 70, 0, Math.PI * 2); c.stroke(); }
    G.booms.forEach(b => { c.globalAlpha = 1 - b.t / 0.7; c.font = "900 30px 'Plus Jakarta Sans',sans-serif"; c.fillStyle = "#b45309"; c.fillText(b.txt, b.x, b.y - b.t * 60); c.globalAlpha = 1; });
  }

  // a question card over the game: right answer = big points and a power blast
  function ask(knocked) {
    if (!ITEMS.length) { if (knocked) { G.hearts = 3; G.hurt = 2; hud(); } return; }
    G.paused = true;
    const over = $("hzOver"), box = $("hzQ");
    over.hidden = false;
    const item = nextQ();
    const top = knocked ? `<p class="hz-top">💫 ${T("Your hero needs help! Answer to get back up.", "ฮีโร่ต้องการความช่วยเหลือ ตอบคำถามเพื่อลุกขึ้นสู้")}</p>`
      : `<p class="hz-top">❓ ${T("Power box! Answer right to blast the villains.", "กล่องพลัง ตอบถูกเพื่อระเบิดตัวร้าย")}</p>`;
    Arcade.askCard(box, item, {
      top, gain: f => 100 * f,
      done: r => {
        add(r.ok ? 100 * r.factor : 0, true);
        const row = document.createElement("div"); row.className = "ar-row";
        row.innerHTML = `<button class="ar-btn go big" id="hzGo">▶️ ${T("Keep flying", "บินต่อ")}</button>`;
        box.appendChild(row);
        const go = () => {
          document.removeEventListener("keydown", k);
          over.hidden = true; box.innerHTML = "";
          if (knocked) { G.hearts = 3; G.hurt = 2; }
          if (r.ok) { G.foes.forEach(f => G.booms.push({ x: f.x, y: f.y, t: 0, txt: "💥" })); G.foes = []; G.shield = 5; Arcade.beep("level"); if (r.factor >= 1) Arcade.confetti(40); }
          G.last = performance.now(); G.paused = false; hud();
        };
        const k = ev => { if (ev.key === "Enter") { ev.preventDefault(); go(); } };
        setTimeout(() => document.addEventListener("keydown", k), 300);
        $("hzGo").onclick = go;
        hud();
      }
    });
  }

  async function start(site) {
    SITE = site; ROOT = $("view");
    if (Arcade.use) Arcade.use(site);
    const p = new URLSearchParams(location.search);
    await loadUnit(p.get("u") && site.units.some(u => u.id === p.get("u")) ? p.get("u") : site.units[0].id);
    const art = st.get(artKey(), {});
    if (art.hero && p.get("draw") !== "1") playScreen(); else drawScreen();
    const sw = $("arTh");
    if (sw) {
      const d = () => { sw.innerHTML = `🇹🇭 ไทย ${thOn() ? "✓" : "✗"}`; sw.classList.toggle("on", thOn()); };
      d();
      sw.onclick = async () => { st.set("thai", !thOn()); d(); const playing = !!G; await loadUnit(UNIT); playing ? playScreen() : drawScreen(); };
    }
  }
  return { start };
})();
