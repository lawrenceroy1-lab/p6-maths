// Thailand Map Game (T. Roy, Dec 2026): explore the 77 provinces, find them on the map, type their names,
// and compare real numbers (people, area, crowding, rain, forest). The numbers are TH_STATS in thmap-data.js.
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

  // ---------- real numbers (31 Dec 2026) ----------
  const STATS = window.TH_STATS || null;                         // an old copy of thmap-data.js has none: the map then works as before
  const T3 = (en, th, zh) => { const s = thOn() ? (GameLang.code === "zh" ? zh : th) : ""; return s ? `${en}<span class="th" lang="${GameLang.code}">${s}</span>` : en; };
  const say = (th, zh) => GameLang.code === "zh" ? zh : th;
  // lim: where each colour starts; ramp: light to dark
  const MET = {
    people: { e: "👥", n: ["People", "ประชากร", "人口"], u: "people", lim: [350000, 550000, 850000, 1300000], ramp: ["#fde3cf", "#fbbf8a", "#f28f43", "#cf5f12", "#7c3206"],
      show: v => fmt(v), most: ["has the most people", "มีคนมากที่สุด", "人口最多"], least: ["has the fewest people", "มีคนน้อยที่สุด", "人口最少"], more: "has more people than", less: "has fewer people than", gap: 1.25 },
    area: { e: "📐", n: ["Area", "พื้นที่", "面积"], u: "km²", lim: [3000, 5000, 8000, 12000], ramp: ["#e7dffb", "#c4b1f3", "#9a7be6", "#6d45c9", "#3f1f8c"],
      show: v => fmt(v) + " km²", most: ["is the biggest", "ใหญ่ที่สุด", "面积最大"], least: ["is the smallest", "เล็กที่สุด", "面积最小"], more: "is bigger than", less: "is smaller than", gap: 1.1 },
    crowd: { e: "🏘️", n: ["Crowded", "ความหนาแน่น", "人口密度"], u: "people per km²", lim: [60, 100, 140, 250], ramp: ["#fbdbe6", "#f5a3bf", "#e8628f", "#bd2a60", "#701238"],
      show: v => fmt(v) + " per km²", most: ["is the most crowded", "มีคนหนาแน่นที่สุด", "人口密度最高"], least: ["is the least crowded", "มีคนหนาแน่นน้อยที่สุด", "人口密度最低"], more: "is more crowded than", less: "is less crowded than", gap: 1.25 },
    rain: { e: "🌧️", n: ["Rain", "ฝน", "雨量"], u: "mm a year", lim: [1200, 1400, 1700, 2300], ramp: ["#d6eafc", "#9ccbf5", "#549fe3", "#2069b5", "#0c3a70"],
      show: v => fmt(v) + " mm", most: ["gets the most rain in a year", "ฝนตกมากที่สุดในหนึ่งปี", "一年下雨最多"], least: ["gets the least rain in a year", "ฝนตกน้อยที่สุดในหนึ่งปี", "一年下雨最少"], more: "gets more rain than", less: "gets less rain than", gap: 1.1 },
    forest: { e: "🌳", n: ["Forest", "ป่าไม้", "森林"], u: "% of the land", lim: [5, 15, 30, 50], ramp: ["#e0f2d9", "#a9d99b", "#64b35a", "#2c7f33", "#114a1c"],
      show: v => v > 0 && v < 1 ? "less than 1%" : Math.round(v) + "%", most: ["has the most forest for its size", "มีป่ามากที่สุดเมื่อเทียบกับพื้นที่", "森林占比最高"], least: ["has the least forest for its size", "มีป่าน้อยที่สุดเมื่อเทียบกับพื้นที่", "森林占比最低"], more: "has more forest for its size than", less: "has less forest for its size than", gap: 1.25 }
  };
  const MK = Object.keys(MET);
  if (STATS) {
    P.forEach(p => { const s = STATS[p.en]; p.v = { people: s[0], area: s[1], crowd: s[0] / s[1], rain: s[3], forest: s[2] }; p.rank = {}; });
    MK.forEach(k => P.slice().sort((a, b) => b.v[k] - a.v[k]).forEach((p, i, L) => { p.rank[k] = i && L[i - 1].v[k] === p.v[k] ? L[i - 1].rank[k] : i + 1; }));
  }
  const lvl = (k, p) => MET[k].lim.filter(x => p.v[k] >= x).length;   // 0 (light) to 4 (dark)
  const mName = k => T3(...MET[k].n);
  let metric = null, pair = null, shown = null;                  // the figure that colours the map; the province kept for "Compare"; the 3 in a question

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
    const k = STATS && (mode === "explore" || mode === "compare") ? metric : null;
    const R = mode === "compare" ? (cur ? tapReg : "All") : region;   // the provinces in play; the others are pale
    $("tmMap").classList.toggle("data", !!k);
    $("tmMap").innerHTML = tools() + `<svg viewBox="${vb.map(v => v.toFixed(0)).join(" ")}" role="img" aria-label="Map of Thailand">
      ${P.map(p => `<path d="${p.d}" data-i="${p.i}" class="${R !== "All" && p.reg !== R ? "out" : ""}" style="--f:${k ? MET[k].ramp[lvl(k, p)] : COL[p.reg]}"><title>${p.en}${k && mode === "explore" ? ": " + MET[k].show(p.v[k]) : ""}</title></path>`).join("")}
      ${labels ? scope().map(p => `<text x="${p.c[0]}" y="${p.c[1]}" font-size="${fs}">${p.en}</text>`).join("") : ""}
      ${shown ? shown.map(p => `<text class="tm-q3" x="${p.c[0]}" y="${p.c[1]}" font-size="${vb[2] / 17}">${p.en}</text>`).join("") : ""}
    </svg>`;
    $("tmMap").querySelectorAll(".tm-k").forEach(b => b.onclick = () => { metric = b.dataset.k || null; pair = null; drawMap(); explorePanel(); });
    if (shown) { shown.forEach(p => mark(p, "cmp")); $("tmMap").querySelectorAll("text").forEach(e => e.parentNode.appendChild(e)); }
    $("tmMap").querySelectorAll("path").forEach(el => el.onclick = () => tap(P[+el.dataset.i], el));
  }
  const pathOf = p => $("tmMap").querySelector(`path[data-i="${p.i}"]`);
  function mark(p, cls) { const el = pathOf(p); if (el) { el.classList.add(cls); el.parentNode.appendChild(el); } }
  function clearMarks() { $("tmMap").querySelectorAll("path").forEach(el => el.classList.remove("hit", "miss", "lit", "pick")); }

  // beside the map: the buttons that colour it (Explore), and what each colour means
  function tools() {
    if (!STATS || (mode !== "explore" && !metric) || (mode !== "explore" && mode !== "compare")) return "";
    const btn = (k, e, n) => `<button class="tm-k ${k === (metric || "") ? "on" : ""}" type="button" data-k="${k}" aria-pressed="${k === (metric || "")}">${e} ${n}</button>`;
    const M1 = metric && MET[metric], s = x => x >= 1000 ? fmt(x) : x;
    const leg = !M1 ? "" : `<div class="tm-leg"><b>${M1.e} ${M1.n[0]} <small>(${M1.u})</small></b>${M1.ramp.map((c, i) => `<span><i style="background:${c}"></i>${i === 0 ? "under " + s(M1.lim[0]) : i === 4 ? s(M1.lim[3]) + " or more" : s(M1.lim[i - 1]) + " to " + s(M1.lim[i])}</span>`).reverse().join("")}</div>`;
    return `<div class="tm-tools">${mode === "explore" ? `<div class="tm-ks">${btn("", "🗺️", T3("Regions", "ภาค", "地区"))}${MK.map(k => btn(k, MET[k].e, mName(k))).join("")}</div>` : ""}${leg}</div>`;
  }
  const bars = (k, list, hot) => { const top = Math.max(...list.map(p => p.v[k])) || 1;
    return `<div class="tm-rows">${list.map(p => `<button type="button" class="tm-row ${p === hot ? "hot" : ""}" data-i="${p.i}"><span>${p.en}</span><b>${MET[k].show(p.v[k])}</b><i style="width:${Math.max(1, p.v[k] / top * 100).toFixed(1)}%;background:${MET[k].ramp[3]}"></i></button>`).join("")}</div>`; };
  function numbersOf(p, q) {
    if (!STATS) return "";
    const cell = (k, x, y) => `<td class="${y && Math.abs(x.v[k] - y.v[k]) > 0 && x.v[k] > y.v[k] ? "win" : ""}">${MET[k].show(x.v[k])}${y ? "" : ` <small>#${x.rank[k]} / 77</small>`}</td>`;
    return `<table class="tm-num">${q ? `<tr><th></th><th>${p.en}</th><th>${q.en}</th></tr>` : ""}${MK.map(k => `<tr><th>${MET[k].e} ${mName(k)}</th>${cell(k, p, q)}${q ? cell(k, q, p) : ""}</tr>`).join("")}</table>`;
  }
  // Explore: the first panel. With a figure chosen it lists the top 5 and the lowest 3.
  function explorePanel() {
    clearMarks();
    if (!STATS || !metric) {
      $("tmPanel").innerHTML = `<div class="tm-ask">🔍 ${T("Tap any province to learn about it. +5 points for each new one!", "แตะจังหวัดไหนก็ได้เพื่อเรียนรู้ ได้ +5 คะแนนทุกจังหวัดใหม่")}</div>
      <p class="ar-small">${T("Pick a region above to zoom in and see the names.", "เลือกภาคด้านบนเพื่อซูมดูชื่อจังหวัด")}</p>`;
      return;
    }
    const L = scope().slice().sort((a, b) => b.v[metric] - a.v[metric]), few = L.length <= 8;
    $("tmPanel").innerHTML = `<div class="tm-fact"><h2>${MET[metric].e} ${mName(metric)}</h2>
      <p class="tm-reg">📍 ${T(REG[region][0], REG[region][1])} · ${few ? T3("most to least", "มากไปน้อย", "从多到少") : T3("top 5", "5 อันดับแรก", "前五名")}</p>${bars(metric, few ? L : L.slice(0, 5))}
      ${few ? "" : `<p class="tm-reg">${T3("lowest 3", "3 อันดับสุดท้าย", "最后三名")}</p>${bars(metric, L.slice(-3))}`}
      <p class="ar-small">${T3("Dark means more, light means less. Tap a province to see all its numbers.", "สีเข้มคือมาก สีอ่อนคือน้อย แตะจังหวัดเพื่อดูตัวเลขทั้งหมด", "颜色越深越多，越浅越少。点一个府看全部数字。")}</p></div>`;
    $("tmPanel").querySelectorAll(".tm-row").forEach(b => b.onclick = () => tap(P[+b.dataset.i]));
  }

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
      if (pair && pair !== p) {
        const a = pair; pair = null; mark(a, "pick");
        $("tmPanel").innerHTML = `<div class="tm-fact"><h2>⚖️ ${a.en} ${T3("and", "กับ", "和")} ${p.en}</h2>${numbersOf(a, p)}<p class="ar-small">${T3("The green number is the bigger one.", "ตัวเลขสีเขียวคือตัวเลขที่มากกว่า", "绿色的数字比较大。")}</p></div>`;
      } else {
        pair = null;
        $("tmPanel").innerHTML = factCard(p, numbersOf(p) + (STATS ? `<button class="ar-btn soft" id="tmPair" type="button">⚖️ ${T3("Compare with another", "เทียบกับอีกจังหวัด", "和另一个府比较")}</button>` : ""));
        if ($("tmPair")) $("tmPair").onclick = () => { pair = p; $("tmPair").outerHTML = `<div class="ar-fb try">👆 ${T3("Now tap another province.", "แตะอีกจังหวัดได้เลย", "现在点另一个府。")}</div>`; };
      }
      return;
    }
    if (mode === "compare" && cur && !busy) { tapData(p); return; }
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
      let done = false;
      const go = () => { if (done || !b.isConnected) return; done = true; f(); };
      b.onclick = go;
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

  // ---------- compare the numbers (31 Dec 2026) ----------
  // Three kinds of question: type which of 3 has the most, work out how much more, or tap the top one on the coloured map.
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const far = (k, hi, lo) => hi.v[k] >= lo.v[k] * MET[k].gap && hi.v[k] - lo.v[k] > (k === "forest" ? 3 : 0);   // clear winners only
  let lastK = null;
  function newK() { let k; do k = pick(MK); while (k === lastK); return lastK = k; }
  const viewOf = L => L.every(p => p.reg === L[0].reg) ? P.filter(p => p.reg === L[0].reg) : null;
  function apart(L) {                                               // so the names on the map don't sit on top of each other
    const w = boxOf(viewOf(L) || P)[2];
    return L.every((p, i) => L.slice(i + 1).every(q => Math.abs(p.c[1] - q.c[1]) > w * .075 || Math.abs(p.c[0] - q.c[0]) > w * .5));
  }
  function three(k, big) {                                          // 3 provinces; the answer is first and has its own colour on the map
    for (let n = 0; n < 400; n++) {
      const L = mix(n < 200 ? scope() : P).slice(0, 3).sort((a, b) => (big ? 1 : -1) * (b.v[k] - a.v[k]));
      if (L.length === 3 && (big ? far(k, L[0], L[1]) : far(k, L[1], L[0])) && lvl(k, L[0]) !== lvl(k, L[1]) && apart(L)) return L;
    }
    return null;
  }
  const inReg = g => g === "All" ? "in Thailand" : g === "Central" ? "in Central Thailand" : "in the " + g;
  const mSay = (k, big) => MET[k][big ? "most" : "least"];
  function after(k, list, hot, line) {                              // the real numbers, then Next
    const d = document.createElement("div");
    d.innerHTML = `<div class="tm-fact"><p><b>${line}</b></p>${bars(k, list, hot)}</div>` + nextRow(compareNext);
    while (d.firstChild) $("tmPanel").appendChild(d.firstChild);
  }
  function compareNext() {
    if (!who()) { if (typeof askName === "function") askName(true); return; }
    const r = Math.random();
    busy = false; tries = 0; cur = null; shown = null;
    if (r < 0.45) return askThree();
    if (r < 0.75) return askMore();
    askTap();
  }
  function askThree() {
    let k, big, L; do { k = newK(); big = Math.random() < 0.65; L = three(k, big); } while (!L);
    metric = k; shown = L; drawMap(viewOf(L) || P);
    const w = mSay(k, big), names = mix(L);
    const item = { q: `${MET[k].e} ${T3(`Which province ${w[0]}?`, `จังหวัดไหน${w[1]}`, `哪个府${w[2]}？`)}<div class="tm-clue">${names.map(p => `<b>${p.en}</b>`).join(" · ")}<br><small>${T3("Look at the colours on the map.", "ดูสีบนแผนที่", "看地图上的颜色。")}</small></div>`,
      fig: "", opts: L.map(p => p.en), a: L[0].en, aShow: `${L[0].en}${L2(nm(L[0]))}`, alts: [L[0].th, L[0].en.replace(/ /g, "")].concat(ALSO[L[0].en] || []), typeable: true, numeric: false };
    Arcade.askCard($("tmPanel"), item, { gain: f => 100 * f, noHint: true, done: r => {
      add(r.ok ? 100 * r.factor : 0, true); mark(L[0], r.ok ? "hit" : "lit");
      after(k, L.slice().sort((a, b) => b.v[k] - a.v[k]), L[0], `${L[0].en} ${MET[k][big ? "more" : "less"]} ${L[1].en} and ${L[2].en}.`);
    } });
  }
  function askMore() {                                              // the numbers are given: subtract them
    let k, L, a, b; do { k = pick(["rain", "area"]); L = mix(scope()).slice(0, 2).sort((x, y) => y.v[k] - x.v[k]); [a, b] = L; } while (!far(k, a, b) || !apart(L));
    metric = k; lastK = k; shown = L; drawMap(viewOf(L) || P);
    const x = Math.round(a.v[k]), y = Math.round(b.v[k]), d = x - y, u = k === "rain" ? "mm" : "km²", S = MET[k].show;
    const wrong = [...new Set([x + y, d + 100, d > 110 ? d - 100 : d + 10])].filter(n => n !== d);
    const q = k === "rain"
      ? T3(`How many more mm of rain does ${a.en} get than ${b.en}?`, `ฝนที่ ${nm(a)} มากกว่าที่ ${nm(b)} กี่มิลลิเมตร`, `${a.en} 比 ${b.en} 多下多少毫米的雨？`)
      : T3(`How many km² bigger is ${a.en} than ${b.en}?`, `จังหวัด${nm(a)} ใหญ่กว่าจังหวัด${nm(b)} กี่ตารางกิโลเมตร`, `${a.en} 比 ${b.en} 大多少平方千米？`);
    const item = { q: `${MET[k].e} ${q}<div class="tm-clue"><b>${a.en}</b>: ${S(x)}<br><b>${b.en}</b>: ${S(y)}</div>`, fig: "", opts: [d].concat(wrong).map(n => `${fmt(n)} ${u}`), a: `${fmt(d)} ${u}`, aShow: `${fmt(x)} − ${fmt(y)} = ${fmt(d)} ${u}`, typeable: true, numeric: true };
    Arcade.askCard($("tmPanel"), item, { gain: f => 100 * f, done: r => {
      add(r.ok ? 100 * r.factor : 0, true);
      after(k, L, a, `${a.en} ${MET[k].more} ${b.en}: ${fmt(x)} − ${fmt(y)} = ${fmt(d)} ${u}.`);
    } });
  }
  // a province typed in Thai is marked by its English name (Name it and Compare)
  document.addEventListener("submit", e => {
    const i = $("arIn"); if (!i || !$("tmPanel").contains(i)) return;
    const p = P.find(x => x.th === i.value.trim().replace(/^จังหวัด/, "").replace(/\s/g, "")); if (p) i.value = p.en;
  }, true);
  let tapK = null, tapBig = true, tapReg = "All";
  function askTap() {                                               // read the coloured map: tap the top (or lowest) province of a region
    const regs = region === "All" ? Object.keys(REG) : [region]; let ok = null;
    for (let n = 0; n < 200 && !ok; n++) {
      const k = pick(MK), big = Math.random() < 0.7, g = pick(regs), L = (g === "All" ? P.slice() : P.filter(p => p.reg === g)).sort((a, b) => (big ? 1 : -1) * (b.v[k] - a.v[k]));
      if (k !== lastK && (big ? far(k, L[0], L[1]) : far(k, L[1], L[0]))) ok = [k, big, g, L[0]];
    }
    if (!ok) return askThree();
    [tapK, tapBig, tapReg, cur] = ok; metric = lastK = tapK;
    drawMap(tapReg === "All" ? P : P.filter(p => p.reg === tapReg));
    const w = mSay(tapK, tapBig), all = tapReg === "All";
    $("tmPanel").innerHTML = `<div class="tm-ask">${MET[tapK].e} ${T3(`Tap the province that ${w[0]} ${inReg(tapReg)}.`, `แตะจังหวัดที่${w[1]}ใน${all ? "ประเทศไทย" : REG[tapReg][1]}`, `点${all ? "全泰国" : GameLang.zh(REG[tapReg][0])}${w[2]}的府。`)}</div><div id="tmFb" aria-live="polite"></div>
      <p class="ar-small">${T3("Dark means more, light means less.", "สีเข้มคือมาก สีอ่อนคือน้อย", "颜色越深越多，越浅越少。")} ${T("Tap it. First try +50, second try +25.", "แตะเลย ถูกครั้งแรก +50 ครั้งที่สอง +25")}</p>`;
  }
  function tapData(p) {
    if (tapReg !== "All" && p.reg !== tapReg) return;
    const k = tapK, end = (cls, fb) => {
      busy = true; mark(cur, cls);
      $("tmPanel").innerHTML = fb;
      const L = (tapReg === "All" ? P : P.filter(x => x.reg === tapReg)).slice().sort((a, b) => (tapBig ? 1 : -1) * (b.v[k] - a.v[k])).slice(0, 4);
      after(k, L, cur, `${cur.en} ${mSay(k, tapBig)[0]} ${inReg(tapReg)}.`);
    };
    if (p === cur) { const g = tries === 0 ? 50 : 25; beep("right"); add(g, true); return end("hit", `<div class="ar-fb good">✅ ${T("Correct!", "ถูกต้อง")} <b>+${g}</b></div>`); }
    tries++; beep("wrong"); mark(p, "miss");
    setTimeout(() => { const e = pathOf(p); if (e) e.classList.remove("miss"); }, 700);
    if (tries >= 2) { add(0, true); return end("lit", `<div class="ar-fb bad">👀 ${T("Here it is:", "อยู่ตรงนี้")} <b>${cur.en}</b></div>`); }
    const v = MET[k].show(p.v[k]);
    $("tmFb").innerHTML = `<div class="ar-fb try">❌ ${T3(`That is ${p.en}: ${v}. Try once more!`, `นั่นคือจังหวัด${p.th} ลองอีกครั้ง`, `那是 ${p.en}：${v}。再试一次！`)}</div>`;
  }

  function setMode(m) {
    if (m === "compare" && !STATS) m = "explore";
    if (m !== mode) metric = null;
    mode = m; cur = null; deckP = []; busy = false; shown = null; pair = null;
    document.querySelector(".tm-wrap").classList.toggle("ask1", m === "compare");
    document.querySelectorAll(".tm-mode").forEach(b => b.classList.toggle("on", b.dataset.m === m));
    drawMap();
    if (m === "explore") explorePanel();
    if (m === "compare") compareNext();
    if (m === "find") findNext();
    if (m === "name") nameNext();
  }
  function bar() {
    $("tmModes").innerHTML = [["explore", "🔍", "Explore", "สำรวจ"], ["find", "🎯", "Find it", "หาให้เจอ"], ["name", "⌨️", "Name it", "พิมพ์ชื่อ"]].concat(STATS ? [["compare", "📊", "Compare", "เปรียบเทียบ"]] : [])
      .map(([m, e, en, th]) => `<button class="ar-ubtn tm-mode ${m === mode ? "on" : ""}" data-m="${m}">${e} ${T3(en, th, en === "Compare" ? "比一比" : GameLang.zh(en))}</button>`).join("");
    $("tmModes").querySelectorAll(".tm-mode").forEach(b => b.onclick = () => setMode(b.dataset.m));
    $("tmRegions").innerHTML = Object.keys(REG).map(r => `<button class="ar-ubtn ${r === region ? "on" : ""}" data-r="${r}">${r !== "All" ? `<i class="tm-dot" style="background:${COL[r]}"></i>` : "🇹🇭"} ${T(REG[r][0], REG[r][1])}</button>`).join("");
    $("tmRegions").querySelectorAll("button").forEach(b => b.onclick = () => { region = b.dataset.r; bar(); setMode(mode); });
  }

  // where the numbers come from, in small print under the map
  function sources() {
    if (!STATS) return;
    let d = $("tmSrc"); if (!d) { d = document.createElement("p"); d.id = "tmSrc"; document.querySelector(".tm-wrap").after(d); }
    d.innerHTML = `<b>${T3("Where the numbers come from", "ที่มาของตัวเลข", "数字从哪里来")}</b>
      👥 People on the house register, August 2569 (2026): Department of Provincial Administration. Big cities have more people than this, because many workers are registered in another province.<br>
      📐 Area, end of 2567 (2024): Department of Provincial Administration. 🌳 Forest, share of the land in 2567 (2024): Royal Forest Department. Both from the National Statistical Office yearbook 2025.<br>
      🏘️ Crowded: people ÷ area. 🌧️ Rain in an average year, 2534 to 2563 (1991 to 2020): Hydro-Informatics Institute, using Thai Meteorological Department stations. One place in a province can get much more or less.`;
  }
  const css = document.createElement("style");
  css.textContent = `
    .tm-map { display: flex; gap: 8px; align-items: flex-start; }
    .tm-map svg { flex: 1 1 0; min-width: 0; }
    .tm-tools { flex: 0 0 152px; }
    .tm-ks { display: grid; gap: 5px; }
    .tm-k { border: 2px solid #d6dae3; background: #fff; color: #1d2b5a; border-radius: 12px; min-height: 42px; padding: 4px 8px; font-weight: 800; font-size: 15px; text-align: left; cursor: pointer; line-height: 1.15; }
    .tm-k .th { display: inline; margin-left: 5px; font-size: 12px; }
    .tm-k.on { background: #1d2b5a; border-color: #1d2b5a; color: #fff; } .tm-k.on .th { color: #dbe3ff; }
    .tm-leg { margin-top: 8px; font-size: 13px; font-weight: 700; color: #1e293b; display: grid; gap: 2px; }
    .tm-leg span { display: flex; align-items: center; gap: 6px; } .tm-leg i { width: 20px; height: 14px; border-radius: 4px; border: 1px solid rgba(0,0,0,.25); flex: 0 0 auto; }
    .tm-map.data path { stroke: #64748b; stroke-width: .7; } .tm-map.data path.out { fill: #f8fafc; stroke: #cbd5e1; }
    .tm-map.data path.pick, .tm-map.data path.cmp { fill: var(--f); stroke: #0f172a; stroke-width: 3; }
    .tm-map.data path.hit { fill: #16a34a; stroke: #052e16; stroke-width: 3; } .tm-map.data path.lit { fill: #f97316; } .tm-map.data path.miss { fill: #ef4444; }
    .tm-rows { display: grid; gap: 4px; margin: 4px 0; }
    .tm-row { position: relative; display: flex; justify-content: space-between; gap: 10px; border: 0; background: #f1f5f9; border-radius: 9px; padding: 5px 10px 9px; font: inherit; font-size: 16px; color: #0f172a; text-align: left; overflow: hidden; }
    .tm-row i { position: absolute; left: 0; bottom: 0; height: 5px; } .tm-row b { white-space: nowrap; } .tm-row.hot { background: #dcfce7; }
    .tm-num { width: 100%; border-collapse: collapse; margin: 8px 0; font-size: 16px; } .tm-num th { text-align: left; font-weight: 800; color: #1d2b5a; } .tm-num td { font-weight: 800; color: #0f172a; }
    .tm-num th, .tm-num td { padding: 5px 6px; border-bottom: 1px solid #e2e8f0; vertical-align: top; } .tm-num small { color: #475569; font-weight: 700; white-space: nowrap; } .tm-num .th { display: inline; margin-left: 4px; font-size: 12px; }
    .tm-num td.win { color: #166534; background: #dcfce7; }
    #tmSrc { font-size: 13px; line-height: 1.5; color: #475569; margin: 12px 0 0; } #tmSrc b { display: block; } #tmSrc .th { display: inline; margin-left: 6px; }
    .tm-map, .tm-side { min-width: 0; }
    .ar-page .tm-side { font-size: 18px; } .ar-page .tm-side .ar-q { padding: 12px 14px; } .ar-page .tm-side .ar-qtext { font-size: 1.25em; margin: 2px 0 8px; } .ar-page .tm-side .tm-ask { padding: 12px 14px; }
    .ar-page .tm-side .ar-qtext .th, .ar-page .tm-side .tm-ask .th { font-size: .75em; margin-top: 2px; } .ar-page .tm-side .tm-clue { padding: 8px 12px; margin-top: 6px; } .ar-page .tm-side .tm-clue small { font-size: .75em; } .ar-page .tm-side .tm-clue small .th { display: inline; font-size: .9em; margin-left: 6px; }
    .ar-page .tm-side .ar-in { padding: 9px 12px; }
    .ar-page .tm-fact p { margin: 4px 0; font-size: 1em; line-height: 1.4; } .ar-page .tm-fact .tm-reg .th, .ar-page .tm-fact h2 .th { display: inline; margin: 0 0 0 6px; font-size: .75em; }
    /* the map starts near the top of the screen */
    .ar-page .tm-bars { margin: 5px 0; gap: 6px; } .ar-page .tm-bars .ar-ubtn { font-size: 15px; padding: 4px 12px; min-height: 42px; line-height: 1.15; } .ar-page .tm-bars .ar-ubtn .th { font-size: 12px; margin: 0; }
    .ar-page .tm-side .tm-fact { margin-top: 0; padding: 10px 14px; } .ar-page .tm-side .ar-fb + .tm-fact { margin-top: 8px; } .ar-page .tm-side .tm-fact h2 { font-size: 1.25em; }
    @media (min-width: 1000px) {
      main.ar-page { display: flex; flex-wrap: wrap; align-items: center; column-gap: 14px; padding-top: 8px; }
      main.ar-page .backbar { margin: 4px 0; flex-wrap: nowrap; } main.ar-page .backbtn { display: inline-flex; flex-direction: row; gap: 6px; font-size: 14px; padding: 6px 12px; min-height: 40px; }
      main.ar-page .ar-head { flex: 1 1 380px; margin: 4px 0; flex-wrap: nowrap; } main.ar-page .ar-head h1 { font-size: 1.25em; }
      #tmModes { order: 1; flex: 1 1 auto; } #tmHud { order: 2; padding: 0; margin: 0; background: none; position: static; backdrop-filter: none; } #tmHud .ar-chip { font-size: 14px; padding: 5px 10px; }
      #tmRegions { order: 3; flex: 1 1 100%; } .tm-wrap { order: 4; flex: 1 1 100%; margin-top: 4px; } #tmSrc { order: 5; flex: 1 1 100%; } main.ar-page .footer { order: 6; flex: 1 1 100%; }
      .tm-map svg { max-height: max(430px, calc(100vh - 310px)); }
    }
    @media (max-width: 820px) {
      .tm-wrap { grid-template-columns: minmax(0, 1fr); } .ar-page .ar-head { flex-wrap: nowrap; } .ar-page .ar-th { font-size: 14px; min-height: 40px; padding: 4px 10px; white-space: nowrap; }
      .ar-page .backbtn { display: inline-flex; flex-direction: row; gap: 5px; } .ar-page .backbar { margin: 4px 0; gap: 6px; }
      #tmHud { padding: 4px 0; margin: 2px 0; } #tmHud .ar-hud-in { flex-wrap: nowrap; gap: 4px; } #tmHud .ar-chip { font-size: 13px; padding: 4px 8px; gap: 3px; white-space: nowrap; } #tmHud .ar-chip .th { display: none; }
      #tmModes { display: grid; grid-template-columns: repeat(auto-fit, minmax(76px, 1fr)); } #tmModes .ar-ubtn { padding: 4px 2px; font-size: 13px; border-radius: 14px; white-space: normal; }
      #tmRegions { flex-wrap: nowrap; overflow-x: auto; padding-bottom: 4px; } #tmRegions .ar-ubtn { flex: 0 0 auto; }
      .tm-ks { grid-template-columns: repeat(3, minmax(0, 1fr)); } .tm-k { font-size: 14px; padding: 4px 5px; } .tm-k .th { display: block; margin: 0; font-size: 11px; }
      .tm-map { flex-direction: column; align-items: stretch; } .tm-tools { flex: 0 0 auto; min-width: 0; } .tm-map svg { flex: 0 0 auto; max-height: 62vh; }
      .tm-leg { display: flex; flex-wrap: wrap; gap: 3px 10px; font-size: 12px; } .tm-leg b { flex: 1 1 100%; }
      .tm-wrap.ask1 .tm-side { order: -1; position: static; min-height: 0; } .ar-page .backbtn { font-size: 14px; padding: 6px 12px; min-height: 40px; } .ar-page .ar-head { margin: 2px 0 6px; } .ar-page .ar-head h1 { font-size: 1.25em; }
    }`;

  document.addEventListener("DOMContentLoaded", () => {
    document.head.appendChild(css);
    if (typeof renderStudentBar === "function") renderStudentBar();
    if (typeof Arcade !== "undefined" && Arcade.use) Arcade.use({ strict: false, tag: "Arcade", unitNo: () => "Map" });
    const sw = $("arTh");
    const d = () => GameLang.paint();
    d(); sw.onclick = () => { GameLang.toggle(); bar(); setMode(mode); hud(); sources(); };
    bar(); hud(); sources();
    const m = new URLSearchParams(location.search).get("m");
    setMode(["explore", "find", "name", "compare"].includes(m) ? m : "explore");
  });
})();
