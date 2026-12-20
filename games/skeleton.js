// X-ray Camera (T. Roy, Dec 2026): a live skeleton follows the pupil's body, head and hands.
// Uses MediaPipe pose and hand landmarks. Everything runs on the device: no video leaves the browser.
(() => {
  const $ = id => document.getElementById(id);
  const st = (typeof store !== "undefined") ? store : { get: (k, f) => { try { const v = localStorage.getItem(k); return v === null ? f : JSON.parse(v); } catch (e) { return f; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const thOn = () => GameLang.on();
  const VER = "0.10.14";
  const LIBS = [`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}`, `https://unpkg.com/@mediapipe/tasks-vision@${VER}`];
  const POSE = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
  const HAND = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

  const BONES = {
    skull: ["Skull", "กะโหลกศีรษะ", "Protects your brain. It is made of 22 bones joined together.", "ปกป้องสมอง ประกอบด้วยกระดูก 22 ชิ้นต่อกัน"],
    jaw: ["Jaw (mandible)", "ขากรรไกรล่าง", "The skull bone that moves when you talk and chew. Open your mouth!", "กระดูกของกะโหลกที่ขยับเวลาพูดและเคี้ยว ลองอ้าปากดู"],
    clavicle: ["Collarbone (clavicle)", "กระดูกไหปลาร้า", "Joins your arm to your body.", "เชื่อมแขนเข้ากับลำตัว"],
    spine: ["Spine", "กระดูกสันหลัง", "33 small bones called vertebrae. It protects your spinal cord.", "กระดูกเล็ก 33 ชิ้นต่อกัน ปกป้องไขสันหลัง"],
    ribs: ["Ribs", "กระดูกซี่โครง", "12 pairs of ribs make a cage that protects your heart and lungs.", "ซี่โครง 12 คู่ เป็นกรงปกป้องหัวใจและปอด"],
    humerus: ["Upper arm bone (humerus)", "กระดูกต้นแขน", "Goes from your shoulder to your elbow.", "อยู่ระหว่างไหล่กับข้อศอก"],
    forearm: ["Radius and ulna", "กระดูกปลายแขน", "Two bones in your forearm. They let you twist your wrist.", "กระดูก 2 ชิ้นในแขนท่อนล่าง ช่วยให้บิดข้อมือได้"],
    hand: ["Hand bones", "กระดูกมือ", "Each hand has 27 bones. The finger bones are called phalanges.", "มือแต่ละข้างมีกระดูก 27 ชิ้น กระดูกนิ้วเรียกว่า ฟาแลงซ์"],
    pelvis: ["Hip bone (pelvis)", "กระดูกเชิงกราน", "Holds up your body and joins your legs to your spine.", "รับน้ำหนักลำตัว เชื่อมขากับกระดูกสันหลัง"],
    femur: ["Thigh bone (femur)", "กระดูกต้นขา", "The longest and strongest bone in your body.", "กระดูกที่ยาวและแข็งแรงที่สุดในร่างกาย"],
    shin: ["Tibia and fibula", "กระดูกหน้าแข้งและกระดูกน่อง", "Two bones in your lower leg.", "กระดูก 2 ชิ้นในขาท่อนล่าง"]
  };

  const video = $("cam"), cv = $("ov"), ctx = cv.getContext("2d");
  let pose = null, hands = null, stream = null, raf = null, running = false, demo = false;
  let facing = "user", labels = true, lastT = -1;

  let lastMsg = null;
  function msg(en, th) { th = GameLang.two(en, th); const h = en + (thOn() && th ? `<span class="th" lang="${GameLang.code}"> · ${th}</span>` : ""); if (h !== lastMsg) { lastMsg = h; $("msg").innerHTML = h; } }
  function applyThai() {
    GameLang.paint();
    const lg = GameLang.code, two = GameLang.two;
    $("boneList").innerHTML = Object.values(BONES).map(b => `<div class="xr-bone"><b>🦴 ${b[0]}</b><span class="th" lang="${lg}">${two(b[0], b[1])}</span><small>${b[2]}</small><small class="th" lang="${lg}">${two(b[2], b[3])}</small></div>`).join("");
  }

  // ---------- loading the models (once) ----------
  async function loadModels() {
    if (pose) return;
    msg("Getting the X-ray ready…", "กำลังเตรียมเครื่องเอกซเรย์…");
    let lib = null, base = null;
    for (const b of LIBS) { try { lib = await import(`${b}/vision_bundle.mjs`); base = b; break; } catch (e) { /* try the next copy */ } }
    if (!lib) throw new Error("lib");
    const files = await lib.FilesetResolver.forVisionTasks(`${base}/wasm`);
    const make = async (Kind, url, extra) => {
      try { return await Kind.createFromOptions(files, Object.assign({ baseOptions: { modelAssetPath: url, delegate: "GPU" }, runningMode: "VIDEO" }, extra)); }
      catch (e) { return await Kind.createFromOptions(files, Object.assign({ baseOptions: { modelAssetPath: url, delegate: "CPU" }, runningMode: "VIDEO" }, extra)); }
    };
    pose = await make(lib.PoseLandmarker, POSE, { numPoses: 1 });
    hands = await make(lib.HandLandmarker, HAND, { numHands: 2 });
  }

  async function startCam() {
    stopAll();
    $("startBtn").disabled = true;
    try {
      await loadModels();
      msg("Please allow the camera.", "กรุณาอนุญาตให้ใช้กล้อง");
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 960 }, height: { ideal: 720 } }, audio: false });
      video.srcObject = stream;
      video.classList.toggle("mirror", facing === "user");
      await video.play();
      $("cover").hidden = true;
      running = true; demo = false;
      msg("Move your arms and wave your hands!", "ขยับแขนและโบกมือดูสิ");
      loop();
    } catch (e) {
      const denied = e && (e.name === "NotAllowedError" || e.name === "SecurityError");
      if (denied) msg("The camera is blocked. Allow it in the browser settings, or watch the demo.", "กล้องถูกปิดกั้น อนุญาตในการตั้งค่าเบราว์เซอร์ หรือดูตัวอย่าง");
      else msg("The X-ray could not start on this device. Try again, or watch the demo.", "เปิดเอกซเรย์ในเครื่องนี้ไม่ได้ ลองใหม่ หรือดูตัวอย่าง");
    }
    $("startBtn").disabled = false;
  }

  function stopAll() {
    running = false; demo = false;
    if (raf) cancelAnimationFrame(raf); raf = null;
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; video.srcObject = null;
    ctx.clearRect(0, 0, cv.width, cv.height);
  }

  function loop() {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    if (video.readyState < 2) return;
    const W = video.videoWidth, H = video.videoHeight;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const now = performance.now();
    if (now === lastT) return;
    lastT = now;
    let p = null, h = [];
    try { const r = pose.detectForVideo(video, now); p = r.landmarks && r.landmarks[0]; } catch (e) { }
    try { const r = hands.detectForVideo(video, now); h = r.landmarks || []; } catch (e) { }
    const mirror = facing === "user";
    const map = l => l && { x: (mirror ? 1 - l.x : l.x) * W, y: l.y * H, v: l.visibility == null ? 1 : l.visibility };
    draw(p ? p.map(map) : null, h.map(hand => hand.map(map)), W, H);
  }

  // ---------- drawing ----------
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, v: Math.min(a.v, b.v) });
  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, v: Math.min(a.v, b.v) });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const ok = (...ps) => ps.every(q => q && q.v > 0.5);
  const BONE = "#eaf6ff", GLOW = "rgba(56,189,248,.85)";

  function glow(w) { ctx.shadowColor = GLOW; ctx.shadowBlur = Math.max(8, w); ctx.fillStyle = BONE; ctx.strokeStyle = BONE; }
  function bone(a, b, w) {
    const ang = Math.atan2(b.y - a.y, b.x - a.x), L = dist(a, b);
    if (L < 4) return;
    ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(ang); glow(w);
    const r = w * 0.55;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(0, -w * 0.3, L, w * 0.6, w * 0.3) : ctx.rect(0, -w * 0.3, L, w * 0.6); ctx.fill();
    [[0, -w * 0.38], [0, w * 0.38], [L, -w * 0.38], [L, w * 0.38]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  }
  function label(key, at, W) {
    if (!labels || !at) return;
    const b = BONES[key], fs = Math.max(W / 55, 12 * W / Math.max(1, cv.clientWidth));
    const en = b[0].replace(/ \(.+\)/, ""), th = thOn() ? GameLang.two(b[0], b[1]) : "";
    ctx.save(); ctx.shadowBlur = 0;
    ctx.font = `800 ${fs}px "Plus Jakarta Sans",sans-serif`;
    const w1 = ctx.measureText(en).width;
    ctx.font = `700 ${fs * 0.85}px "Noto Sans Thai",sans-serif`;
    const w2 = th ? ctx.measureText(th).width : 0;
    const w = Math.max(w1, w2) + fs, h = th ? fs * 2.5 : fs * 1.6;
    const x = Math.min(Math.max(at.x - w / 2, 4), W - w - 4), y = at.y - h / 2;
    ctx.fillStyle = "rgba(13,148,136,.92)";
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, fs * 0.6) : ctx.rect(x, y, w, h); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `800 ${fs}px "Plus Jakarta Sans",sans-serif`; ctx.fillText(en, x + w / 2, y + (th ? fs * 0.8 : h / 2));
    if (th) { ctx.font = `700 ${fs * 0.85}px "Noto Sans Thai",sans-serif`; ctx.fillStyle = "#ccfbf1"; ctx.fillText(th, x + w / 2, y + fs * 1.75); }
    ctx.restore();
  }

  function skull(P, W) {
    const lE = P[2], rE = P[5], lEar = P[7], rEar = P[8], nose = P[0], mL = P[9], mR = P[10];
    if (!ok(nose, lE, rE)) return;
    const ears = ok(lEar, rEar) ? dist(lEar, rEar) : dist(lE, rE) * 2.6;
    const s = Math.max(ears, dist(lE, rE) * 2.2);
    const ang = Math.atan2(rE.y - lE.y, rE.x - lE.x) + (rE.x < lE.x ? Math.PI : 0);
    const eyeMid = mid(lE, rE);
    const mouth = ok(mL, mR) ? mid(mL, mR) : { x: nose.x, y: nose.y + s * 0.25 };
    const jawDrop = Math.max(0, dist(nose, mouth) - s * 0.18);
    ctx.save(); ctx.translate(eyeMid.x, eyeMid.y); ctx.rotate(ang); glow(s * 0.1);
    // cranium
    ctx.beginPath(); ctx.ellipse(0, -s * 0.12, s * 0.62, s * 0.68, 0, Math.PI, 0); ctx.lineTo(s * 0.5, s * 0.32); ctx.quadraticCurveTo(0, s * 0.46, -s * 0.5, s * 0.32); ctx.closePath(); ctx.fill();
    // jaw (moves with the mouth)
    ctx.beginPath(); ctx.moveTo(-s * 0.42, s * 0.3); ctx.quadraticCurveTo(-s * 0.38, s * 0.7 + jawDrop, 0, s * 0.74 + jawDrop); ctx.quadraticCurveTo(s * 0.38, s * 0.7 + jawDrop, s * 0.42, s * 0.3); ctx.lineTo(s * 0.3, s * 0.36 + jawDrop * 0.6); ctx.lineTo(-s * 0.3, s * 0.36 + jawDrop * 0.6); ctx.closePath(); ctx.fill();
    // holes: eyes, nose, teeth gaps
    ctx.shadowBlur = 0; ctx.fillStyle = "#061323";
    const half = dist(lE, rE) / 2;
    [-half, half].forEach(x => { ctx.beginPath(); ctx.ellipse(x, 0, s * 0.15, s * 0.13, 0, 0, Math.PI * 2); ctx.fill(); });
    ctx.beginPath(); ctx.moveTo(0, s * 0.1); ctx.lineTo(-s * 0.07, s * 0.25); ctx.lineTo(s * 0.07, s * 0.25); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#061323"; ctx.lineWidth = Math.max(1.5, s * 0.012);
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * s * 0.06, s * 0.33); ctx.lineTo(i * s * 0.06, s * 0.41); ctx.stroke(); }
    if (jawDrop > s * 0.05) { ctx.beginPath(); ctx.moveTo(-s * 0.28, s * 0.38 + jawDrop * 0.3); ctx.lineTo(s * 0.28, s * 0.38 + jawDrop * 0.3); ctx.stroke(); }
    ctx.restore();
    label("skull", { x: eyeMid.x, y: eyeMid.y - s * 0.62 }, W);
    if (jawDrop > s * 0.05) label("jaw", { x: mouth.x + s * 1.1, y: mouth.y + s * 0.2 }, W);
  }

  function body(P, W) {
    const lS = P[11], rS = P[12], lH = P[23], rH = P[24];
    const sw = ok(lS, rS) ? dist(lS, rS) : 0;
    if (!sw) return;
    const w = sw * 0.09;
    const neck = mid(lS, rS);
    const hips = ok(lH, rH) ? mid(lH, rH) : { x: neck.x, y: neck.y + sw * 1.3, v: 1 };
    // spine
    const n = 14;
    for (let i = 0; i < n; i++) {
      const c = lerp(neck, hips, i / (n - 1));
      ctx.save(); glow(w); ctx.beginPath(); ctx.ellipse(c.x, c.y, w * 0.75, w * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    const top = lerp(neck, { x: neck.x, y: neck.y - sw * 0.25 }, 1);
    bone(top, neck, w * 0.7);
    // collarbones
    bone(neck, lS, w * 0.8); bone(neck, rS, w * 0.8);
    // ribs: arcs from the spine
    const ribs = 7;
    for (let i = 0; i < ribs; i++) {
      const t = 0.12 + i * 0.065, c = lerp(neck, hips, t), half = sw * (0.36 + 0.06 * Math.sin(Math.PI * (i + 1) / (ribs + 1)));
      ctx.save(); glow(w); ctx.lineWidth = w * 0.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.quadraticCurveTo(c.x - half * 1.1, c.y - sw * 0.02, c.x - half, c.y + sw * 0.12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.quadraticCurveTo(c.x + half * 1.1, c.y - sw * 0.02, c.x + half, c.y + sw * 0.12); ctx.stroke();
      ctx.restore();
    }
    label("ribs", lerp(neck, hips, 0.3), W);
    label("spine", lerp(neck, hips, 0.7), W);
    label("clavicle", { x: lS.x - sw * 0.15, y: lS.y - sw * 0.2 }, W);
    // pelvis
    if (ok(lH, rH)) {
      const hw = dist(lH, rH);
      ctx.save(); glow(w); ctx.translate(hips.x, hips.y);
      ctx.beginPath(); ctx.moveTo(0, -hw * 0.2);
      ctx.bezierCurveTo(-hw * 0.9, -hw * 0.6, -hw * 1.0, hw * 0.1, -hw * 0.45, hw * 0.35);
      ctx.lineTo(0, hw * 0.2); ctx.lineTo(hw * 0.45, hw * 0.35);
      ctx.bezierCurveTo(hw * 1.0, hw * 0.1, hw * 0.9, -hw * 0.6, 0, -hw * 0.2); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = "#061323";
      [-1, 1].forEach(k => { ctx.beginPath(); ctx.ellipse(k * hw * 0.32, hw * 0.12, hw * 0.12, hw * 0.09, 0, 0, Math.PI * 2); ctx.fill(); });
      ctx.restore();
      label("pelvis", { x: hips.x, y: hips.y + dist(lH, rH) * 0.8 }, W);
    }
    // arms
    [[11, 13, 15], [12, 14, 16]].forEach(([s, e, wr], k) => {
      if (ok(P[s], P[e])) { bone(P[s], P[e], w); if (k) label("humerus", mid(P[s], P[e]), W); }
      if (ok(P[e], P[wr])) {
        const d = Math.atan2(P[wr].y - P[e].y, P[wr].x - P[e].x) + Math.PI / 2, o = w * 0.32;
        const sh = q => ({ x: q.x + Math.cos(d) * o, y: q.y + Math.sin(d) * o, v: 1 }), sh2 = q => ({ x: q.x - Math.cos(d) * o, y: q.y - Math.sin(d) * o, v: 1 });
        bone(sh(P[e]), sh(P[wr]), w * 0.5); bone(sh2(P[e]), sh2(P[wr]), w * 0.45);
        if (k) label("forearm", mid(P[e], P[wr]), W);
      }
    });
    // legs
    [[23, 25, 27], [24, 26, 28]].forEach(([h, kn, an], k) => {
      if (ok(P[h], P[kn])) { bone(P[h], P[kn], w * 1.15); if (k) label("femur", mid(P[h], P[kn]), W); }
      if (ok(P[kn], P[an])) { bone(P[kn], P[an], w * 0.9); if (k) label("shin", mid(P[kn], P[an]), W); }
    });
  }

  const FINGERS = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [0, 9, 10, 11, 12], [0, 13, 14, 15, 16], [0, 17, 18, 19, 20]];
  function hand(Hp, W, first) {
    const size = dist(Hp[0], Hp[9]);
    const w = Math.max(3, size * 0.12);
    FINGERS.forEach(f => { for (let i = 0; i < f.length - 1; i++) bone(Hp[f[i]], Hp[f[i + 1]], i === 0 ? w * 0.9 : w * 0.75); });
    ctx.save(); glow(w); [0, 1, 5, 9, 13, 17].forEach(i => { ctx.beginPath(); ctx.arc(Hp[i].x, Hp[i].y, w * 0.7, 0, Math.PI * 2); ctx.fill(); }); ctx.restore();
    if (first) label("hand", { x: Hp[12].x, y: Hp[12].y - size * 0.5 }, W);
  }

  function draw(P, H, W, Hh) {
    ctx.clearRect(0, 0, W, Hh);
    if (P) { body(P, W); skull(P, W); }
    H.forEach((h, i) => hand(h, W, i === 0));
    if (!P && !H.length && running && !demo) msg("I can't see you yet. Step back into the picture.", "ยังมองไม่เห็นเลย ถอยเข้ามาในภาพหน่อย");
    else if (running && !demo) msg("Move your arms and wave your hands!", "ขยับแขนและโบกมือดูสิ");
  }

  // ---------- demo: a waving skeleton, no camera needed ----------
  function startDemo() {
    stopAll();
    demo = true; running = true;
    $("cover").hidden = true;
    msg("Demo skeleton. Press Start the X-ray to see your own bones.", "ตัวอย่างโครงกระดูก กดเริ่มเอกซเรย์เพื่อดูกระดูกของตัวเอง");
    const W = 960, Hh = 720; cv.width = W; cv.height = Hh;
    const t0 = performance.now();
    const tick = () => {
      if (!demo) return;
      raf = requestAnimationFrame(tick);
      const t = (performance.now() - t0) / 1000, wave = Math.sin(t * 3);
      const pt = (x, y) => ({ x: x * W, y: y * Hh, v: 1 });
      const P = [];
      P[0] = pt(0.5, 0.2); P[2] = pt(0.47, 0.17); P[5] = pt(0.53, 0.17); P[7] = pt(0.43, 0.19); P[8] = pt(0.57, 0.19);
      const open = 0.01 + 0.015 * (1 + Math.sin(t * 2));
      P[9] = pt(0.485, 0.245 + open); P[10] = pt(0.515, 0.245 + open);
      P[11] = pt(0.39, 0.36); P[12] = pt(0.61, 0.36);
      P[13] = pt(0.32, 0.52); P[15] = pt(0.3, 0.68);
      P[14] = pt(0.72, 0.3); P[16] = pt(0.76 + 0.05 * wave, 0.14);
      P[23] = pt(0.44, 0.7); P[24] = pt(0.56, 0.7); P[25] = pt(0.43, 0.9); P[26] = pt(0.57, 0.9); P[27] = pt(0.43, 1.1); P[28] = pt(0.57, 1.1);
      const wr = P[16], sz = 0.06;
      const Hp = [];
      Hp[0] = wr;
      const fan = [-0.9, -0.35, 0, 0.3, 0.6];
      fan.forEach((a, f) => {
        const ang = -Math.PI / 2 + a + 0.15 * wave, len = f === 0 ? [0.35, 0.3, 0.25, 0.2] : [0.5, 0.35, 0.25, 0.2];
        let x = wr.x, y = wr.y;
        for (let j = 0; j < 4; j++) { x += Math.cos(ang) * len[j] * sz * W; y += Math.sin(ang) * len[j] * sz * W; Hp[f * 4 + j + 1] = { x, y, v: 1 }; }
      });
      draw(P, [Hp], W, Hh);
    };
    tick();
  }

  $("startBtn").onclick = startCam;
  $("demoBtn").onclick = startDemo;
  $("stopBtn").onclick = () => { stopAll(); $("cover").hidden = false; msg("", ""); };
  $("flipBtn").onclick = () => { facing = facing === "user" ? "environment" : "user"; if (stream || $("cover").hidden) startCam(); };
  $("labBtn").onclick = () => { labels = !labels; $("labBtn").classList.toggle("on", labels); };
  $("thSw").onclick = () => { GameLang.toggle(); applyThai(); };
  window.addEventListener("pagehide", stopAll);
  document.addEventListener("DOMContentLoaded", () => { if (typeof renderStudentBar === "function") renderStudentBar(); });
  applyThai();
  if (/[?&]demo=1/.test(location.search)) startDemo();
})();
