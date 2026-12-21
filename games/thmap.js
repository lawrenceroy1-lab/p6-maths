// Thailand Map Game (T. Roy, Dec 2026): explore the 77 provinces, find them on the map, and type their names.
// Points work like the Game Arcade: saved to the Scores tab every 10 answers and when the page closes.
(() => {
  const $ = id => document.getElementById(id);
  const st = (typeof store !== "undefined") ? store : { get: (k, f) => { try { const v = localStorage.getItem(k); return v === null ? f : JSON.parse(v); } catch (e) { return f; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const thOn = () => GameLang.on();
  const T = (en, th) => GameLang.T(en, th);
  const ZHF = window.TH_MAP_ZH || {};
  const nm = p => GameLang.code === "zh" ? "" : p.th;               // province names: Thai on school sites, English only on tutoring sites
  const ft = p => GameLang.code === "zh" ? (ZHF[p.en] || "") : p.ft;   // the fact in the second language
  const L2 = s => thOn() && s ? `<span class="th" lang="${GameLang.code}">${s}</span>` : "";
  const fmt = n => Math.round(n).toLocaleString("en-US");
  const mix = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const who = () => (typeof getStudent === "function" && getStudent()) || null;
  const meKey = () => { const s = who(); return s ? `${String(s.name).toLowerCase()}|${s.cls}` : "guest"; };
  const beep = k => (typeof Arcade !== "undefined") && Arcade.beep(k);

  const M = window.TH_MAP, P = M.p;
  const REG = { All: ["All Thailand", "ทั้งประเทศ"], North: ["North", "ภาคเหนือ"], Northeast: ["Northeast", "ภาคตะวันออกเฉียงเหนือ"], Central: ["Central", "ภาคกลาง"], East: ["East", "ภาคตะวันออก"], West: ["West", "ภาคตะวันตก"], South: ["South", "ภาคใต้"] };
  const COL = { North: "#bbf7d0", Northeast: "#fde68a", Central: "#bfdbfe", East: "#fbcfe8", West: "#ddd6fe", South: "#a5f3fc" };
  const ALSO = { "Phra Nakhon Si Ayutthaya": ["Ayutthaya"], "Nakhon Ratchasima": ["Korat", "Khorat"], "Chainat": ["Chai Nat"], "Buriram": ["Buri Ram"], "Chonburi": ["Chon Buri"], "Lopburi": ["Lop Buri"], "Sisaket": ["Si Sa Ket"], "Bangkok": ["Krung Thep"], "Nong Bua Lamphu": ["Nongbua Lamphu"], "Prachin Buri": ["Prachinburi"], "Suphan Buri": ["Suphanburi"], "Ratchaburi": ["Rat Buri"], "Kanchanaburi": ["Kanchana Buri"], "Phetchaburi": ["Phet Buri"], "Nakhon Si Thammarat": ["Nakhon Si"] };

  // bounding boxes (from the path numbers) for zooming
  P.forEach((p, i) => {
    p.i = i;
    const n = p.d.match(/-?\d+/g).map(Number); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < n.length; k += 2) { x0 = Math.min(x0, n[k]); x1 = Math.max(x1, n[k]); y0 = Math.min(y0, n[k + 1]); y1 = Math.max(y1, n[k + 1]); }
    p.box = [x0, y0, x1, y1];
  });
  function boxOf(list) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    list.forEach(p => { x0 = Math.min(x0, p.box[0]); y0 = Math.min(y0, p.box[1]); x1 = Math.max(x1, p.box[2]); y1 = Math.max(y1, p.box[3]); });
    const m = Math.max(x1 - x0, y1 - y0) * 0.06;
    return [x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m];
  }

  let mode = "explore", region = "All", cur = null, deckP = [], tries = 0, busy = false;
  const S = { pts: 0, answered: 0, t0: Date.now(), game: 0 };
  const seen = new Set();

  // ---------- points ----------
  function bank() {
    if (!S.answered && !S.pts) return;
    if (who() && typeof saveScore === "function") saveScore({ unit: "Map", section: "Arcade", activity: "Game: Thailand Map", score: Math.min(Math.round(S.pts), 300 * S.answered + 500), total: S.answered, time: Math.round((Date.now() - S.t0) / 1000) });
    S.pts = 0; S.answered = 0; S.t0 = Date.now();
  }
  function add(n, counted) {
    n = Math.max(0, Math.round(n));
    if (typeof FairPoints !== "undefined") n = FairPoints.gameAward(n, counted ? 1 : 0);   // fair daily limit (21 Dec 2026)
    S.pts += n; S.game += n;
    st.set("arcadeTotal_" + meKey(), st.get("arcadeTotal_" + meKey(), 0) + n);
    const best = st.get("arcadeBest_" + meKey(), {});
    if (!best.thmap || S.game > best.thmap) { best.thmap = S.game; st.set("arcadeBest_" + meKey(), best); }
    if (counted) { S.answered++; if (S.answered >= 10) bank(); }
    hud();
  }
  window.addEventListener("pagehide", bank);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") bank(); });
  function hud() {
    $("tmHud").innerHTML = `<div class="ar-hud-in"><span class="ar-chip big">⭐ <b>${fmt(S.game)}</b> <small>${T("this game", "เกมนี้")}</small></span>
      <span class="ar-chip">🏆 ${fmt(st.get("arcadeTotal_" + meKey(), 0))} ${T("total", "รวม")}</span>
      <span class="ar-chip">🗺️ ${seen.size} / 77 ${T("seen", "ที่ดูแล้ว")}</span></div>`;
  }

  // ---------- the map ----------
  function scope() { return region === "All" ? P : P.filter(p => p.reg === region); }
  function drawMap(focus) {
    const vb = boxOf(focus || scope());
    const labels = mode === "explore" && region !== "All";
    const fs = Math.max(9, vb[2] / 38);
    $("tmMap").innerHTML = `<svg viewBox="${vb.map(v => v.toFixed(0)).join(" ")}" role="img" aria-label="Map of Thailand">
      ${P.map(p => `<path d="${p.d}" data-i="${p.i}" class="${region !== "All" && p.reg !== region ? "out" : ""}" style="--f:${COL[p.reg]}"><title>${p.en}</title></path>`).join("")}
      ${labels ? scope().map(p => `<text x="${p.c[0]}" y="${p.c[1]}" font-size="${fs}">${p.en}</text>`).join("") : ""}
    </svg>`;
    $("tmMap").querySelectorAll("path").forEach(el => el.onclick = () => tap(P[+el.dataset.i], el));
  }
  const pathOf = p => $("tmMap").querySelector(`path[data-i="${p.i}"]`);
  function mark(p, cls) { const el = pathOf(p); if (el) { el.classList.add(cls); el.parentNode.appendChild(el); } }
  function clearMarks() { $("tmMap").querySelectorAll("path").forEach(el => el.classList.remove("hit", "miss", "lit", "pick")); }

  function factCard(p, extra) {
    return `<div class="tm-fact"><h2>${p.en}${L2(nm(p))}</h2>
      <p class="tm-reg">📍 ${T(REG[p.reg][0], REG[p.reg][1])}</p>
      <p>${p.f}</p>${thOn() && ft(p) ? `<p class="th" lang="${GameLang.code}">${ft(p)}</p>` : ""}${extra || ""}</div>`;
  }

  // ---------- modes ----------
  function tap(p, el) {
    if (mode === "explore") {
      clearMarks(); mark(p, "pick");
      if (!seen.has(p.en)) { seen.add(p.en); add(5, false); beep("coin"); }
      $("tmPanel").innerHTML = factCard(p);
      return;
    }
    if (mode === "find" && cur && !busy) {
      if (region !== "All" && p.reg !== region) return;
      if (p === cur) {
        busy = true; mark(p, "hit"); beep("right");
        const gain = tries === 0 ? 50 : 25; seen.add(p.en); add(gain, true);
        $("tmPanel").innerHTML = `<div class="ar-fb good">✅ ${T("Correct!", "ถูกต้อง")} <b>+${gain}</b></div>` + factCard(p) + nextRow(findNext);
      } else {
        tries++; beep("wrong"); mark(p, "miss");
        setTimeout(() => { const e = pathOf(p); if (e) e.classList.remove("miss"); }, 700);
        if (tries >= 2) {
          busy = true; mark(cur, "lit"); add(0, true);
          $("tmPanel").innerHTML = `<div class="ar-fb bad">👀 ${T("Here it is:", "อยู่ตรงนี้")} <b>${cur.en}</b></div>` + factCard(cur) + nextRow(findNext);
        } else $("tmFb").innerHTML = `<div class="ar-fb try">❌ ${T("That is " + p.en + ". Try once more!", "นั่นคือจังหวัด" + p.th + " ลองอีกครั้ง")}</div>`;
      }
    }
  }
  function nextRow(f) {
    setTimeout(() => {
      const b = $("tmNext"); if (!b) return;
      const k = ev => { if (ev.key === "Enter") { ev.preventDefault(); go(); } };
      const go = () => { document.removeEventListener("keydown", k); f(); };
      b.onclick = go; setTimeout(() => document.addEventListener("keydown", k), 250);
      try { b.focus({ preventScroll: true }); } catch (e) { }
    }, 0);
    return `<div class="ar-row"><button class="ar-btn go big" id="tmNext">${T("Next ▶", "ข้อต่อไป")}</button></div>`;
  }
  function draw1() { if (!deckP.length) deckP = mix(scope()); let p = deckP.pop(); if (cur && p === cur && deckP.length) p = deckP.pop(); return p; }

  function findNext() {
    if (!who()) { if (typeof askName === "function") askName(true); return; }
    busy = false; tries = 0; cur = draw1();
    drawMap(); clearMarks();
    $("tmPanel").innerHTML = `<div class="tm-ask">🎯 ${T("Find this province on the map:", "หาจังหวัดนี้บนแผนที่")}<b>${cur.en}</b>${L2(nm(cur))}</div><div id="tmFb" aria-live="polite"></div>
      <p class="ar-small">${T("Tap it. First try +50, second try +25.", "แตะเลย ถูกครั้งแรก +50 ครั้งที่สอง +25")}</p>`;
  }

  function mask(p, s) {
    [p.en, p.th].concat(ALSO[p.en] || []).forEach(n => { s = s.split(n).join("___"); });
    return s;
  }
  function nameNext() {
    if (!who()) { if (typeof askName === "function") askName(true); return; }
    cur = draw1();
    const clue = Math.random() < 0.4;
    drawMap(clue ? null : P.filter(p => p.reg === cur.reg)); clearMarks();
    if (!clue) mark(cur, "lit");
    const others = mix(P.filter(p => p.reg === cur.reg && p !== cur)).slice(0, 3);
    const q = clue
      ? `${T("Which province is this?", "จังหวัดนี้คือจังหวัดอะไร")}<div class="tm-clue">💡 ${mask(cur, cur.f)}${L2(ft(cur) && mask(cur, ft(cur)))}<br>📍 ${T("It is in the " + REG[cur.reg][0] + ".", "อยู่ใน" + REG[cur.reg][1])}</div>`
      : T("Which province is lit up in orange on the map?", "จังหวัดที่เป็นสีส้มบนแผนที่คือจังหวัดอะไร");
    const item = { q, fig: "", opts: [cur.en].concat(others.map(o => o.en)), a: cur.en, aShow: `${cur.en}${L2(nm(cur))}`,
      alts: [cur.th, cur.en.replace(/ /g, "")].concat(ALSO[cur.en] || []), why: `${cur.f}${L2(ft(cur))}`, typeable: true, numeric: false };
    Arcade.askCard($("tmPanel"), item, {
      gain: f => 100 * f,
      done: r => {
        seen.add(cur.en); add(r.ok ? 100 * r.factor : 0, true);
        if (clue) { drawMap(P.filter(p => p.reg === cur.reg)); mark(cur, r.ok ? "hit" : "lit"); } else if (r.ok) mark(cur, "hit");
        const d = document.createElement("div"); d.innerHTML = nextRow(nameNext); $("tmPanel").appendChild(d.firstChild);
      }
    });
  }

  function setMode(m) {
    mode = m; cur = null; deckP = []; busy = false;
    document.querySelectorAll(".tm-mode").forEach(b => b.classList.toggle("on", b.dataset.m === m));
    drawMap();
    if (m === "explore") $("tmPanel").innerHTML = `<div class="tm-ask">🔍 ${T("Tap any province to learn about it. +5 points for each new one!", "แตะจังหวัดไหนก็ได้เพื่อเรียนรู้ ได้ +5 คะแนนทุกจังหวัดใหม่")}</div>
      <p class="ar-small">${T("Pick a region above to zoom in and see the names.", "เลือกภาคด้านบนเพื่อซูมดูชื่อจังหวัด")}</p>`;
    if (m === "find") findNext();
    if (m === "name") nameNext();
  }
  function bar() {
    $("tmModes").innerHTML = [["explore", "🔍", "Explore", "สำรวจ"], ["find", "🎯", "Find it", "หาให้เจอ"], ["name", "⌨️", "Name it", "พิมพ์ชื่อ"]]
      .map(([m, e, en, th]) => `<button class="ar-ubtn tm-mode ${m === mode ? "on" : ""}" data-m="${m}">${e} ${T(en, th)}</button>`).join("");
    $("tmModes").querySelectorAll(".tm-mode").forEach(b => b.onclick = () => setMode(b.dataset.m));
    $("tmRegions").innerHTML = Object.keys(REG).map(r => `<button class="ar-ubtn ${r === region ? "on" : ""}" data-r="${r}">${r !== "All" ? `<i class="tm-dot" style="background:${COL[r]}"></i>` : "🇹🇭"} ${T(REG[r][0], REG[r][1])}</button>`).join("");
    $("tmRegions").querySelectorAll("button").forEach(b => b.onclick = () => { region = b.dataset.r; bar(); setMode(mode); });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (typeof renderStudentBar === "function") renderStudentBar();
    if (typeof Arcade !== "undefined" && Arcade.use) Arcade.use({ strict: false, tag: "Arcade", unitNo: () => "Map" });
    const sw = $("arTh");
    const d = () => GameLang.paint();
    d(); sw.onclick = () => { GameLang.toggle(); bar(); setMode(mode); hud(); };
    bar(); hud();
    const m = new URLSearchParams(location.search).get("m");
    setMode(["explore", "find", "name"].includes(m) ? m : "explore");
  });
})();
