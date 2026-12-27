// Draw it: drawing tasks for every unit (13 Dec 2026, T. Roy class sites).
// Each task shows a SAMPLE picture first, then numbered steps, then a drawing pad.
// Students can also draw on paper and choose an existing picture. "Save my drawing" keeps it in
// 🖼️ My drawings on this device AND gives the student a picture file
// (iPad/phone: the share sheet, pick "Save Image"; computer: Downloads).
// The same file is used by the Maths, Arts, English and Health sites.
// Tasks live in content/drawit.json (made by tools/build_drawit.py).
(() => {
  const SITE = document.documentElement.dataset.subject || "maths";
  const SUBJ = { maths: ["Maths", "คณิตศาสตร์"], arts: ["Arts", "ทัศนศิลป์"], english: ["English", "ภาษาอังกฤษ"], health: ["PE and Health", "สุขศึกษาและพลศึกษา"] };
  const S = SUBJ[SITE] || SUBJ.maths;
  const W = 1200, H = 800;
  const $ = id => document.getElementById(id);
  const st = (k, d) => (typeof store !== "undefined" ? store.get(k, d) : d);
  const sst = (k, v) => { if (typeof store !== "undefined") store.set(k, v); };
  const ESC = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const thOn = () => (typeof thaiOn === "function" ? thaiOn() : st("thai", true));
  const B = (en, th) => (thOn() && th ? `${en}<span class="th" lang="th">${th}</span>` : en);       // button / heading
  const BL = p => (Array.isArray(p) ? B(ESC(p[0]), ESC(p[1])) : ESC(p));                           // [en, th] pair
  const EN = p => (Array.isArray(p) ? p[0] : String(p || ""));
  const who = () => { const s = st("student", null); return s && s.name ? s : null; };
  const qs = new URLSearchParams(location.search);

  // ---------- storage: IndexedDB (room for many pictures), one database for all four sites ----------
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((ok, no) => {
      try {
        const r = indexedDB.open("troy_drawings", 1);
        r.onupgradeneeded = () => { r.result.createObjectStore("saved", { keyPath: "id" }); r.result.createObjectStore("work", { keyPath: "k" }); };
        r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
      } catch (e) { no(e); }
    });
    return dbp;
  }
  const tx = (store, mode, fn) => db().then(d => new Promise((ok, no) => {
    const t = d.transaction(store, mode), s = t.objectStore(store), out = fn(s);
    t.oncomplete = () => ok(out && out.result !== undefined ? out.result : undefined); t.onerror = () => no(t.error);
  }));
  const putRow = (store, row) => tx(store, "readwrite", s => s.put(row));
  const getRow = (store, k) => tx(store, "readonly", s => s.get(k));
  const delRow = (store, k) => tx(store, "readwrite", s => s.delete(k));
  const allRows = store => tx(store, "readonly", s => s.getAll());

  // ---------- file names and the picture file ----------
  const safe = s => String(s || "").normalize("NFC").replace(/[\\/:*?"<>|#%&{}$!'@+`=]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const niceDate = d => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  function fileName(row) {
    const u = /^\d+$/.test(row.unit) ? "U" + Number(row.unit) : safe(row.unit);
    return [safe(row.name || "Student"), safe(row.cls || ""), safe(row.subj), u, safe(row.title).slice(0, 40), ymd(new Date(row.when))].filter(Boolean).join("_") + (row.type === "image/jpeg" ? ".jpg" : ".png");
  }
  function dataUrlToBlob(url) {
    const p = url.split(","), mime = (p[0].match(/:(.*?);/) || [])[1] || "image/png", bin = atob(p[1]), arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }
  const touchy = () => matchMedia("(pointer: coarse)").matches || /iPad|iPhone|Android/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // Must run straight from a tap (no waiting first), or iPads block the share sheet.
  function giveFile(blob, name, title) {
    const file = new File([blob], name, { type: blob.type });
    if (touchy() && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title }).catch(() => {});
      return "share";
    }
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return "download";
  }
  function toast(msg) {
    let t = $("dwToast"); if (!t) { t = document.createElement("div"); t.id = "dwToast"; t.className = "dw-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = msg; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 4200);
  }

  // ---------- the drawing pad ----------
  const COLS = [["#1d2433", "black", "ดำ"], ["#8a94a6", "grey", "เทา"], ["#8d5524", "brown", "น้ำตาล"], ["#e03131", "red", "แดง"], ["#f76707", "orange", "ส้ม"],
    ["#f5b800", "yellow", "เหลือง"], ["#2f9e44", "green", "เขียว"], ["#1c7ed6", "blue", "น้ำเงิน"], ["#7048e8", "purple", "ม่วง"], ["#e64980", "pink", "ชมพู"]];
  const TOOLS = [["pen", "✏️", "Pen", "ปากกา"], ["line", "📏", "Line", "เส้นตรง"], ["circle", "⭕", "Circle", "วงกลม"], ["text", "🔤", "Label", "ป้าย"], ["erase", "🧽", "Eraser", "ยางลบ"]];
  function Pad(cv, onChange) {
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    const base = document.createElement("canvas"); base.width = W; base.height = H;
    const layer = document.createElement("canvas"); layer.width = W; layer.height = H;
    const bctx = base.getContext("2d"), lctx = layer.getContext("2d");
    const P = { ops: [], grid: false, bg: null, bgImg: null, tool: "pen", color: COLS[0][0], size: 6 };
    function paintBase() {
      bctx.globalCompositeOperation = "source-over"; bctx.fillStyle = "#fff"; bctx.fillRect(0, 0, W, H);
      if (P.bgImg) {
        const iw = P.bgImg.naturalWidth || P.bgImg.width, ih = P.bgImg.naturalHeight || P.bgImg.height, k = Math.min(W / iw, H / ih);
        bctx.drawImage(P.bgImg, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k);
      }
      if (P.grid) {
        bctx.strokeStyle = "rgba(28,126,214,.18)"; bctx.lineWidth = 1;
        for (let x = 40; x < W; x += 40) { bctx.beginPath(); bctx.moveTo(x + .5, 0); bctx.lineTo(x + .5, H); bctx.stroke(); }
        for (let y = 40; y < H; y += 40) { bctx.beginPath(); bctx.moveTo(0, y + .5); bctx.lineTo(W, y + .5); bctx.stroke(); }
      }
    }
    function drawOp(c, o) {
      c.save();
      c.globalCompositeOperation = o.t === "erase" ? "destination-out" : "source-over";
      c.strokeStyle = c.fillStyle = o.c; c.lineWidth = o.s; c.lineCap = "round"; c.lineJoin = "round";
      if (o.t === "pen" || o.t === "erase") {
        c.beginPath(); o.p.forEach((pt, k) => (k ? c.lineTo(pt[0], pt[1]) : c.moveTo(pt[0], pt[1])));
        if (o.p.length === 1) c.lineTo(o.p[0][0] + .1, o.p[0][1]);
        c.stroke();
      } else if (o.t === "line") { c.beginPath(); c.moveTo(o.a[0], o.a[1]); c.lineTo(o.b[0], o.b[1]); c.stroke(); }
      else if (o.t === "circle") { c.beginPath(); c.arc(o.a[0], o.a[1], Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]), 0, Math.PI * 2); c.stroke(); }
      else if (o.t === "text") { c.font = `700 ${Math.round(o.s * 2.4 + 20)}px "Plus Jakarta Sans","Noto Sans Thai",sans-serif`; c.textBaseline = "middle"; c.fillText(o.x, o.a[0], o.a[1]); }
      c.restore();
    }
    function replay() { lctx.clearRect(0, 0, W, H); P.ops.forEach(o => drawOp(lctx, o)); }
    function show(temp) { ctx.drawImage(base, 0, 0); ctx.drawImage(layer, 0, 0); if (temp) drawOp(ctx, temp); }
    function all() { paintBase(); replay(); show(); }
    const pos = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * W / r.width), Math.round((e.clientY - r.top) * H / r.height)]; };
    let cur = null;
    cv.addEventListener("pointerdown", e => {
      if (e.button > 0) return;
      e.preventDefault();
      const p = pos(e);
      if (P.tool === "text") {
        const t = prompt(thOn() ? "Type your label / พิมพ์ป้ายชื่อ" : "Type your label");
        if (t && t.trim()) { P.ops.push({ t: "text", c: P.color, s: P.size, a: p, x: t.trim().slice(0, 60) }); replay(); show(); onChange(); }
        return;
      }
      try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      cur = P.tool === "pen" || P.tool === "erase" ? { t: P.tool, c: P.color, s: P.tool === "erase" ? Math.max(30, P.size * 4) : P.size, p: [p] } : { t: P.tool, c: P.color, s: P.size, a: p, b: p };
      if (cur.t === "pen" || cur.t === "erase") { drawOp(lctx, cur); show(); }
    });
    cv.addEventListener("pointermove", e => {
      if (!cur) return; e.preventDefault();
      const p = pos(e);
      if (cur.t === "pen" || cur.t === "erase") {
        const last = cur.p[cur.p.length - 1]; cur.p.push(p);
        drawOp(lctx, { t: cur.t, c: cur.c, s: cur.s, p: [last, p] }); show();
      } else { cur.b = p; show(cur); }
    });
    const end = () => {
      if (!cur) return;
      const o = cur; cur = null;
      if ((o.t === "line" || o.t === "circle") && Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]) < 4) { show(); return; }
      P.ops.push(o); if (o.t === "line" || o.t === "circle") { drawOp(lctx, o); } show(); onChange();
    };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end); cv.addEventListener("lostpointercapture", end);
    P.undo = () => { P.ops.pop(); replay(); show(); onChange(); };
    P.clear = () => { P.ops = []; P.bg = null; P.bgImg = null; all(); onChange(); };
    P.setGrid = g => { P.grid = g; all(); onChange(); };
    P.setBg = (url, cb) => {
      if (!url) { P.bg = null; P.bgImg = null; all(); return; }
      const im = new Image(); im.onload = () => { P.bg = url; P.bgImg = im; all(); if (cb) cb(); }; im.src = url;
    };
    P.load = w => { P.ops = (w && w.ops) || []; P.grid = !!(w && w.grid); if (w && w.bg) P.setBg(w.bg); else { P.bg = null; P.bgImg = null; all(); } };
    P.empty = () => !P.ops.length && !P.bg;
    // The finished picture, with a name strip at the bottom for the end-of-year show.
    P.picture = caption => {
      const out = document.createElement("canvas"), strip = 64; out.width = W; out.height = H + strip;
      const c = out.getContext("2d");
      c.drawImage(base, 0, 0); c.drawImage(layer, 0, 0);
      c.fillStyle = "#f5f5f7"; c.fillRect(0, H, W, strip); c.fillStyle = "#d0d5dd"; c.fillRect(0, H, W, 2);
      c.fillStyle = "#0d2b6b"; c.font = '700 26px "Plus Jakarta Sans","Noto Sans Thai",sans-serif'; c.textBaseline = "middle";
      c.fillText(caption, 24, H + strip / 2 + 1, W - 48);
      const jpg = !!P.bg;
      return out.toDataURL(jpg ? "image/jpeg" : "image/png", .86);
    };
    all();
    return P;
  }
  // An existing image file, made smaller so it saves quickly.
  function shrinkPhoto(file, cb) {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      cb(c.toDataURL("image/jpeg", .85));
    };
    im.onerror = () => { URL.revokeObjectURL(url); alert("Sorry, that photo could not be opened. Please try again."); };
    im.src = url;
  }

  // ---------- page parts ----------
  let DATA = null, UNIT = qs.get("u"), MY = qs.has("my");
  if (UNIT && /^\d$/.test(UNIT)) UNIT = "0" + UNIT;
  const unitName = u => (/^\d+$/.test(u) ? "Unit " + Number(u) : u);
  function backBars(inUnit) {
    const bar = bottom => `<div class="backbar no-print${bottom ? " bottom" : ""}"><a class="backbtn" href="index.html#all-units">⬅ ${B("Back to all units", "กลับไปทุกหน่วย")}</a>${inUnit ? `<a class="backbtn unit" href="unit.html?u=${inUnit}">⬅ ${B("Back to unit", "กลับหน้าบทเรียน")}</a>` : ""}${MY || !inUnit ? "" : ""}</div>`;
    $("backTop").innerHTML = bar(false); $("backBottom").innerHTML = bar(true);
  }
  function sideTools() {
    return `<div class="dw-side-tools no-print"><button class="tbtn ${thOn() ? "on" : ""}" id="dwTh" aria-pressed="${thOn()}">🇹🇭 Thai ${thOn() ? "on ✓" : "off"}</button>
      <a class="tbtn" href="drawit.html?my=1${UNIT ? "&from=" + UNIT : ""}">🖼️ ${B("My drawings", "ภาพของฉัน")}</a></div>`;
  }
  function wireTh(redraw) { const b = $("dwTh"); if (b) b.onclick = () => { sst("thai", !thOn()); document.body.classList.toggle("no-th", !thOn()); redraw(); }; }

  // ---------- one unit: the list of tasks + the task ----------
  let tIdx = 0, pad = null, saveTimer = null, doneSet = new Set();
  function workKey(t) { const w = who(); return `${SITE}|${UNIT}|${t.id}|${w ? w.name : "guest"}`; }
  function renderUnit() {
    const U0 = DATA.units[UNIT];
    if (!U0) { $("unitTitle").innerHTML = B("No drawings for this unit yet.", "หน่วยนี้ยังไม่มีงานวาด"); backBars(""); return; }
    const h = location.hash.match(/t=(\d+)/); if (h && U0.tasks[+h[1] - 1]) tIdx = +h[1] - 1;
    document.title = `Draw it: ${unitName(UNIT)} | T. Roy`;
    backBars(UNIT);
    $("unitTitle").innerHTML = `<h1>🎨 ${B("Draw it", "วาดภาพ")}</h1><p class="dw-sub">${unitName(UNIT)}: ${BL(U0.title)}</p>`;
    $("sideTools").innerHTML = sideTools(); wireTh(() => { renderUnit(); });
    $("tabs").innerHTML = U0.tasks.map((t, i) => `<button class="tab ${i === tIdx ? "on" : ""}" data-i="${i}"><span class="dw-n">${i + 1}</span> ${BL(t.title)}${doneSet.has(t.id) ? ' <span class="dw-done" title="Saved">✅</span>' : ""}</button>`).join("");
    document.querySelectorAll("#tabs .tab").forEach(b => b.onclick = () => { tIdx = +b.dataset.i; renderUnit(); window.scrollTo({ top: 0, behavior: "smooth" }); });
    renderTask(U0, U0.tasks[tIdx]);
  }
  function renderTask(U0, t) {
    history.replaceState(null, "", `#t=${tIdx + 1}`);
    if (typeof trackUse === "function") trackUse(`U${Number(UNIT) || UNIT} Draw it`);
    const n = U0.tasks.length, steps = t.steps || [], si = t.stepImgs || [];
    let k = 0;
    const photoFirst = t.mode === "photo";
    $("view").innerHTML = `<div class="panel dw">
      <div class="panel-title"><h2>✏️ ${BL(t.title)}</h2><span class="dw-count">${B(`Drawing ${tIdx + 1} of ${n}`, `งานที่ ${tIdx + 1} จาก ${n}`)}</span></div>
      <p class="small dw-where">${t.sec ? BL(t.sec) + " · " : ""}${t.page ? "📖 " + ESC(t.page) : ""}</p>
      <div class="dw-q">🎯 ${BL(t.prompt)}</div>
      ${t.labels && t.labels.length ? `<div class="dw-labels">🏷️ <b>${B("Labels to write:", "ป้ายที่ต้องเขียน:")}</b> ${t.labels.map(l => `<span class="dw-chip">${BL(l)}</span>`).join("")}</div>` : ""}
      <div class="dw-guide">
        <figure class="dw-sample"><div class="dw-tag">👀 ${B("1. Look at the sample first", "1. ดูตัวอย่างก่อน")}</div>
          <a href="${ESC(t.sample)}" target="_blank" rel="noopener" title="Open big"><img src="${ESC(t.sample)}" alt="Sample: ${ESC(EN(t.title))}" loading="eager"></a>
          <figcaption>${B("Yours can look different. Draw it your own way!", "ภาพของเราไม่ต้องเหมือนเป๊ะ วาดในแบบของตัวเองได้เลย")} <a href="${ESC(t.sample)}" target="_blank" rel="noopener">🔍 ${B("Open big", "ดูภาพใหญ่")}</a></figcaption></figure>
        <div class="dw-steps"><div class="dw-tag">🪜 ${B(`2. Follow the ${steps.length} steps`, `2. ทำตาม ${steps.length} ขั้นตอน`)}</div>
          <ol id="dwSteps">${steps.map((s, i) => `<li data-k="${i}"><button type="button">${BL(s)}</button></li>`).join("")}</ol></div>
      </div>
      <div class="dw-padwrap">
        <div class="dw-tag">${photoFirst ? "🖼️ " + B("3. Make it, then choose an existing picture", "3. ทำงานให้เสร็จ แล้วเลือกภาพที่มีอยู่") : "✏️ " + B("3. Draw it here (or on paper)", "3. วาดตรงนี้ (หรือวาดบนกระดาษ)")}</div>
        <div class="dw-photo ${photoFirst ? "big" : ""}"><label class="dw-photobtn">🖼️ ${photoFirst ? B("Choose a picture of my work", "เลือกรูปผลงานของฉัน") : B("Drew it on paper? Choose an existing picture", "วาดบนกระดาษ? เลือกภาพที่มีอยู่")}<input type="file" accept="image/*" id="dwCam" hidden></label>
          <span class="small">${B("You can add labels on top of your photo.", "เขียนป้ายบนรูปได้ด้วย")}</span></div>
        <div class="dw-stepbar" id="dwStepbar"></div>
        <div class="dw-tools no-print" id="dwTools"></div>
        <div class="dw-stage"><canvas class="dw-cv" id="dwCv" aria-label="Drawing area"></canvas>
          <button type="button" class="dw-peek hidden" id="dwPeek" title="Hide the sample"><img src="${ESC(t.sample)}" alt=""><span>✖</span></button></div>
        <div class="dw-actions">
          <button type="button" class="bigbtn green" id="dwSave">💾 ${B("Save my drawing", "บันทึกภาพของฉัน")}</button>
          <a class="bigbtn ghost" href="drawit.html?my=1&from=${UNIT}">🖼️ ${B("My drawings", "ภาพของฉัน")}</a>
        </div>
        <p class="small dw-help">${touchy() ? B("iPad or phone: tap 💾, then pick <b>Save Image</b> to keep it in Photos. You can also send it to T. Roy.", "ไอแพดหรือมือถือ: แตะ 💾 แล้วเลือก <b>Save Image</b> เพื่อเก็บไว้ในรูปภาพ หรือส่งให้ T. Roy ก็ได้") : B("Computer: tap 💾 and the picture goes to your <b>Downloads</b> folder.", "คอมพิวเตอร์: แตะ 💾 แล้วภาพจะไปอยู่ในโฟลเดอร์ <b>Downloads</b>")} ${B("Every saved drawing also stays in 🖼️ My drawings for our end-of-year show.", "ภาพที่บันทึกจะอยู่ใน 🖼️ ภาพของฉัน สำหรับงานโชว์ปลายปีด้วย")}</p>
      </div>
      <div class="dw-nav no-print">
        <button type="button" class="bigbtn ghost" id="dwPrev" ${tIdx === 0 ? "disabled" : ""}>◀ ${B("Previous drawing", "งานก่อนหน้า")}</button>
        <button type="button" class="bigbtn" id="dwNext" ${tIdx === n - 1 ? "disabled" : ""}>${B("Next drawing", "งานถัดไป")} ▶</button>
      </div></div>`;
    // steps: tap a step, or use ◀ ▶ above the pad
    function paintSteps() {
      document.querySelectorAll("#dwSteps li").forEach(li => { const i = +li.dataset.k; li.className = i === k ? "on" : i < k ? "done" : ""; });
      $("dwStepbar").innerHTML = steps.length ? `<button type="button" class="dw-sb" id="dwSbBack" ${k === 0 ? "disabled" : ""} aria-label="Step back">◀</button>
        ${si[k] ? `<a class="dw-sbimg" href="${ESC(si[k])}" target="_blank" rel="noopener" title="Open big"><img src="${ESC(si[k])}" alt=""></a>` : ""}<div class="dw-sbtext"><b>${B(`Step ${k + 1} of ${steps.length}`, `ขั้นที่ ${k + 1} จาก ${steps.length}`)}</b> ${BL(steps[k])}</div>
        <button type="button" class="dw-sb" id="dwSbNext" ${k === steps.length - 1 ? "disabled" : ""} aria-label="Next step">▶</button>` : "";
      if ($("dwSbBack")) { $("dwSbBack").onclick = () => { k--; paintSteps(); }; $("dwSbNext").onclick = () => { k++; paintSteps(); }; }
    }
    document.querySelectorAll("#dwSteps li button").forEach(b => b.onclick = () => { k = +b.parentElement.dataset.k; paintSteps(); });
    paintSteps();
    // the pad
    const key = workKey(t);
    pad = Pad($("dwCv"), () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => putRow("work", { k: key, ops: pad.ops, grid: pad.grid, bg: pad.bg, at: Date.now() }).catch(() => {}), 500); });
    let peek = false;
    function tools() {
      $("dwTools").innerHTML = `<div class="dw-row">${COLS.map(c => `<button type="button" class="dw-sw ${pad.color === c[0] && pad.tool !== "erase" ? "on" : ""}" data-c="${c[0]}" style="--sw:${c[0]}" aria-label="${c[1]}" title="${c[1]}"></button>`).join("")}</div>
        <div class="dw-row">${TOOLS.map(x => `<button type="button" class="dw-tool ${pad.tool === x[0] ? "on" : ""}" data-t="${x[0]}">${x[1]} ${B(x[2], x[3])}</button>`).join("")}
          ${[[3, "Thin", "เส้นเล็ก"], [6, "Medium", "กลาง"], [12, "Thick", "หนา"]].map(z => `<button type="button" class="dw-tool ${pad.size === z[0] ? "on" : ""}" data-z="${z[0]}"><span class="dw-dot" style="width:${z[0] + 4}px;height:${z[0] + 4}px"></span>${B(z[1], z[2])}</button>`).join("")}</div>
        <div class="dw-row">
          <button type="button" class="dw-tool ${pad.grid ? "on" : ""}" id="dwGrid">▦ ${B("Grid", "ตาราง")}</button>
          <button type="button" class="dw-tool ${peek ? "on" : ""}" id="dwPk">👀 ${B("Peek at sample", "ดูตัวอย่าง")}</button>
          <button type="button" class="dw-tool" id="dwUndo">↩️ ${B("Undo", "ย้อนกลับ")}</button>
          <button type="button" class="dw-tool" id="dwClear">🗑️ ${B("Start again", "เริ่มใหม่")}</button></div>`;
      document.querySelectorAll("#dwTools [data-c]").forEach(b => b.onclick = () => { pad.color = b.dataset.c; if (pad.tool === "erase") pad.tool = "pen"; tools(); });
      document.querySelectorAll("#dwTools [data-t]").forEach(b => b.onclick = () => { pad.tool = b.dataset.t; tools(); });
      document.querySelectorAll("#dwTools [data-z]").forEach(b => b.onclick = () => { pad.size = +b.dataset.z; tools(); });
      $("dwGrid").onclick = () => { pad.setGrid(!pad.grid); tools(); };
      $("dwPk").onclick = () => { peek = !peek; $("dwPeek").classList.toggle("hidden", !peek); tools(); };
      $("dwUndo").onclick = () => pad.undo();
      $("dwClear").onclick = () => { if (pad.empty() || confirm(thOn() ? "Clear your whole drawing? / ลบภาพทั้งหมดใช่ไหม" : "Clear your whole drawing?")) { pad.clear(); tools(); } };
    }
    $("dwPeek").onclick = () => { peek = false; $("dwPeek").classList.add("hidden"); tools(); };
    getRow("work", key).then(w => { if (w) pad.load(w); else if (t.grid) pad.setGrid(true); tools(); }).catch(() => { if (t.grid) pad.setGrid(true); tools(); });
    tools();
    $("dwCam").onchange = e => { const f = e.target.files && e.target.files[0]; if (!f) return; shrinkPhoto(f, url => { pad.setBg(url, () => { pad.ops = pad.ops || []; putRow("work", { k: key, ops: pad.ops, grid: pad.grid, bg: pad.bg, at: Date.now() }).catch(() => {}); }); toast("🖼️ " + B("Photo added. Add labels if you like, then tap 💾 Save.", "เพิ่มรูปแล้ว เขียนป้ายเพิ่มได้ แล้วแตะ 💾 บันทึก")); }); e.target.value = ""; };
    // save: the file first (straight from the tap), then My drawings
    $("dwSave").onclick = () => {
      if (pad.empty()) { alert(thOn() ? "Draw something first, or choose an existing picture of your paper. / วาดก่อน หรือเลือกรูปงานบนกระดาษ" : "Draw something first, or choose an existing picture of your paper."); return; }
      const w = who();
      if (!w && typeof askName === "function") { askName(true); return; }
      const now = new Date();
      const row = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, site: SITE, subj: S[0], unit: UNIT, task: t.id, title: EN(t.title), name: w.name, cls: w.cls || "", when: now.toISOString() };
      const cap = [w.name, w.cls && w.cls !== "Teacher" ? "P." + String(w.cls).replace(/^P\.?/i, "") : "", `${S[0]} ${unitName(UNIT)}`, EN(t.title), niceDate(now)].filter(Boolean).join("  ·  ");
      const url = pad.picture(cap), blob = dataUrlToBlob(url);
      row.type = blob.type; row.blob = blob;
      const how = giveFile(blob, fileName(row), `${w.name}: ${EN(t.title)}`);
      putRow("saved", row).then(() => {
        doneSet.add(t.id);
        const tab = document.querySelector(`#tabs .tab[data-i="${tIdx}"]`); if (tab && !tab.querySelector(".dw-done")) tab.insertAdjacentHTML("beforeend", ' <span class="dw-done">✅</span>');
        toast("✅ " + (how === "share" ? B("Saved in 🖼️ My drawings. Pick <b>Save Image</b> to keep it in Photos.", "บันทึกใน 🖼️ ภาพของฉันแล้ว เลือก <b>Save Image</b> เพื่อเก็บในรูปภาพ") : B("Saved in 🖼️ My drawings and in Downloads.", "บันทึกใน 🖼️ ภาพของฉัน และใน Downloads แล้ว")));
      }).catch(() => toast("⚠️ " + B("The picture file was made, but this device could not keep a copy in My drawings.", "สร้างไฟล์ภาพแล้ว แต่เครื่องนี้เก็บสำเนาใน ภาพของฉัน ไม่ได้")));
    };
    $("dwPrev").onclick = () => { if (tIdx > 0) { tIdx--; renderUnit(); window.scrollTo({ top: 0, behavior: "smooth" }); } };
    $("dwNext").onclick = () => { if (tIdx < n - 1) { tIdx++; renderUnit(); window.scrollTo({ top: 0, behavior: "smooth" }); } };
  }

  // ---------- 🖼️ My drawings (all four subjects, this device) ----------
  let mine = true, subjF = "all", urls = [];
  function renderMy() {
    document.title = "My drawings | T. Roy";
    const from = qs.get("from");
    backBars(from && /^[\w-]+$/.test(from) ? from : "");
    $("unitTitle").innerHTML = `<h1>🖼️ ${B("My drawings", "ภาพของฉัน")}</h1><p class="dw-sub">${B("Saved on this device, newest first. For our end-of-year show!", "ภาพที่บันทึกไว้ในเครื่องนี้ ภาพใหม่อยู่บนสุด สำหรับงานโชว์ปลายปี")}</p>`;
    $("sideTools").innerHTML = `<div class="dw-side-tools no-print"><button class="tbtn ${thOn() ? "on" : ""}" id="dwTh">🇹🇭 Thai ${thOn() ? "on ✓" : "off"}</button></div>`;
    wireTh(renderMy);
    const w = who();
    $("tabs").innerHTML = [["all", "All subjects", "ทุกวิชา"], ["maths", "Maths", "คณิตศาสตร์"], ["arts", "Arts", "ทัศนศิลป์"], ["english", "English", "ภาษาอังกฤษ"], ["health", "PE and Health", "สุขศึกษา"]]
      .map(x => `<button class="tab ${subjF === x[0] ? "on" : ""}" data-f="${x[0]}">${B(x[1], x[2])}</button>`).join("")
      + (w ? `<button class="tab ${mine ? "on" : ""}" id="dwMine">👤 ${mine ? B(`Only ${ESC(w.name)}`, `เฉพาะ ${ESC(w.name)}`) : B("Everyone on this device", "ทุกคนในเครื่องนี้")}</button>` : "");
    document.querySelectorAll("#tabs [data-f]").forEach(b => b.onclick = () => { subjF = b.dataset.f; renderMy(); });
    if ($("dwMine")) $("dwMine").onclick = () => { mine = !mine; renderMy(); };
    $("view").innerHTML = `<div class="panel"><p>${B("Loading…", "กำลังโหลด…")}</p></div>`;
    allRows("saved").then(rows => {
      urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
      rows = rows.filter(r => (subjF === "all" || r.site === subjF) && (!mine || !w || r.name === w.name)).sort((a, b) => (a.when < b.when ? 1 : -1));
      $("view").innerHTML = `<div class="panel dw-gal-panel">
        <div class="panel-title"><h2>${rows.length} ${B(rows.length === 1 ? "drawing" : "drawings", "ภาพ")}</h2>${rows.length > 1 && !touchy() ? `<button type="button" class="bigbtn ghost" id="dwAll">⬇️ ${B("Download all", "ดาวน์โหลดทั้งหมด")}</button>` : ""}</div>
        <div class="dw-keep">💡 ${B("Keep a copy safe: tap 📲 on each drawing and pick <b>Save Image</b> (iPad/phone), or download it (computer). Send your best ones to T. Roy for the show.", "เก็บสำเนาไว้ให้ปลอดภัย: แตะ 📲 ที่แต่ละภาพ แล้วเลือก <b>Save Image</b> (ไอแพด/มือถือ) หรือดาวน์โหลด (คอมพิวเตอร์) แล้วส่งภาพที่ดีที่สุดให้ T. Roy")}</div>
        ${rows.length ? `<div class="dw-gal">${rows.map((r, i) => { const u = URL.createObjectURL(r.blob); urls.push(u); return `<figure class="dw-card">
          <a href="${u}" target="_blank" rel="noopener"><img src="${u}" alt="${ESC(r.title)}" loading="lazy"></a>
          <figcaption><b>${ESC(r.title)}</b><span>${ESC(r.subj)} · ${ESC(unitName(r.unit))}</span><span>👤 ${ESC(r.name)} · ${niceDate(new Date(r.when))}</span></figcaption>
          <div class="dw-card-btns"><button type="button" class="bigbtn green" data-give="${i}">📲 ${touchy() ? B("Save / Send", "บันทึก / ส่ง") : B("Download", "ดาวน์โหลด")}</button>
          <a class="bigbtn ghost" href="drawit.html?u=${encodeURIComponent(r.unit)}" ${r.site === SITE ? "" : `data-other="${r.site}"`}>✏️ ${B("Open", "เปิด")}</a>
          <button type="button" class="bigbtn ghost" data-del="${i}" aria-label="Delete">🗑️</button></div></figure>`; }).join("")}</div>`
          : `<div class="dw-empty">🎨 ${B("No drawings yet. Open a unit, tap 🎨 Draw it, draw, then tap 💾 Save my drawing.", "ยังไม่มีภาพ เปิดหน่วยการเรียน แตะ 🎨 วาดภาพ วาดเสร็จแล้วแตะ 💾 บันทึกภาพของฉัน")}</div>`}</div>`;
      const OTHER = { maths: "../p6-maths/", arts: "../p6-arts/", english: "../p6-english/", health: "../p6-english/health/" };
      document.querySelectorAll("[data-other]").forEach(a => { const base = OTHER[a.dataset.other]; if (base) a.href = new URL(base + a.getAttribute("href"), location.href).href; });
      document.querySelectorAll("[data-give]").forEach(b => b.onclick = () => { const r = rows[+b.dataset.give]; giveFile(r.blob, fileName(r), `${r.name}: ${r.title}`); });
      document.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { const r = rows[+b.dataset.del]; if (confirm(thOn() ? `Delete "${r.title}"? / ลบภาพนี้ใช่ไหม` : `Delete "${r.title}"?`)) delRow("saved", r.id).then(renderMy); });
      if ($("dwAll")) $("dwAll").onclick = () => rows.forEach((r, i) => setTimeout(() => giveFile(r.blob, fileName(r), r.title), i * 450));
    }).catch(() => { $("view").innerHTML = `<div class="panel dw-empty">⚠️ ${B("This browser cannot keep drawings (private mode?). Use 💾 Save to keep each picture as a file.", "เบราว์เซอร์นี้เก็บภาพไม่ได้ (โหมดส่วนตัวหรือเปล่า) ใช้ 💾 บันทึก เพื่อเก็บเป็นไฟล์")}</div>`; });
  }

  // ---------- no unit picked: every unit's drawings ----------
  function renderAll() {
    document.title = "Draw it | T. Roy";
    backBars("");
    $("unitTitle").innerHTML = `<h1>🎨 ${B("Draw it", "วาดภาพ")}</h1><p class="dw-sub">${B(S[0], S[1])}</p>`;
    $("sideTools").innerHTML = sideTools(); wireTh(renderAll);
    $("tabs").innerHTML = "";
    $("view").innerHTML = `<div class="panel">${Object.keys(DATA.units).map(u => { const U0 = DATA.units[u]; return `<h2>${unitName(u)}: ${BL(U0.title)}</h2>
      <div class="dw-pick">${U0.tasks.map((t, i) => `<a class="dw-pickcard" href="drawit.html?u=${u}#t=${i + 1}"><img src="${ESC(t.sample)}" alt="" loading="lazy"><span>${BL(t.title)}</span></a>`).join("")}</div>`; }).join("")}</div>`;
  }

  // Unit pages and home pages ask: does this unit have drawings? (kept in step by tools/build_drawit.py)
  window.drawitLink = (u, cls) => {
    const HAS = /*DRAWIT_UNITS*/["07"]/*END*/;
    return HAS.includes(u) ? `<a class="${cls || "ubtn drawit"}" href="drawit.html?u=${u}">🎨 ${B("Draw it", "วาดภาพ")}</a>` : "";
  };

  if (!$("dwPage")) return;      // only drawit.html runs the page below
  if (typeof renderStudentBar === "function") renderStudentBar();
  document.body.classList.toggle("no-th", !thOn());
  fetch("content/drawit.json?v=" + (document.documentElement.dataset.dwv || "1"), { cache: "no-cache" })
    .then(r => { if (!r.ok) throw new Error(); return r.json(); })
    .then(d => {
      DATA = d;
      if (MY) return renderMy();
      if (!UNIT) return renderAll();
      allRows("saved").then(rows => { const w = who(); rows.forEach(r => { if (r.site === SITE && r.unit === UNIT && (!w || r.name === w.name)) doneSet.add(r.task); }); }).catch(() => {}).then(renderUnit);
    })
    .catch(() => { $("unitTitle").textContent = "Could not load the drawings. Please check your internet and refresh the page 🙂"; });
  if (typeof askName === "function") askName(false);
})();
