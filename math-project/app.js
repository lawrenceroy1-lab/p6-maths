/* Math Project practice: one page, no libraries. Content is in data.js. Practice notes (log.js) stay on this device. */
(function () {
  'use strict';
  /* In LINE's own browser there is no voice, so open the phone's real browser. */
  if (/\bLine\//i.test(navigator.userAgent) && !/openExternalBrowser=1/.test(location.search)) {
    location.replace(location.pathname + (location.search ? location.search + '&' : '?') + 'openExternalBrowser=1' + location.hash); return;
  }
  var T = window.TALK, W = window.WORDS, HARD = window.HARD, MORE = window.MORE, L = window.LOG, app = document.getElementById('app');
  var KIDS = { dodo: { n: 'Dodo', slides: '1 to 3' }, su: { n: 'Su', slides: '4 to 7' }, tonkhaw: { n: 'Tonkhaw', slides: '8 to 11' } };
  var DAY0 = '2027-01-15';
  var thai = L.get('thai', true), poster = L.get('poster', false), nohint = L.get('nohint', false), zoom = 0, me = null, view = null, run = null, timers = [];

  /* ---------- small helpers ---------- */
  function h(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function math(s) { return h(s).replace(/\{(\d+)\/(\d+)\}/g, '<span class="fr"><i>$1</i><i>$2</i></span>'); }
  function th(s, c) { return thai && s ? '<span class="th ' + (c || '') + '" lang="th">' + h(s) + '</span>' : ''; }
  function two(en, t) { return h(en) + (thai ? '<small lang="th">' + h(t) + '</small>' : ''); }
  function clock(s) { return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  function plain(line) { return line.c.map(function (c) { return c.t.replace(/\*/g, '').replace(/ ?\(say[^)]*\)/g, ''); }).join(' '); }
  function nm(s) { return s.replace(/\(say[^)]*\)/g, '<span class="nm">$&</span>'); }
  function strong(t) { return nm(h(t).replace(/\*(.+?)\*/g, '<b>$1</b>')); }
  function loud(t) { return nm(h(t).replace(/\*(.+?)\*/g, function (_, w) { return '<b>' + (/[π=×]|^r$/.test(w) ? w : w.toUpperCase()) + '</b>'; })); }
  function today() { return L.bkk().slice(0, 10); }
  function daysLeft() { return Math.round((Date.parse(DAY0) - Date.parse(today())) / 86400000); }
  function mineOf(k) { var o = []; T.slides.forEach(function (s) { if (s.who === k) s.lines.forEach(function (l, i) { o.push({ s: s, l: l, i: i, id: s.n + '-' + i }); }); }); return o; }
  function later(f, ms) { var t = setTimeout(f, ms); timers.push(t); return t; }
  function clearAll() { timers.forEach(clearTimeout); timers = []; hush(); halt(); }
  var ICON = {
    back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
    talk: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',
    voice: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>',
    words: '<rect x="3" y="7" width="13" height="13" rx="2"/><path d="M8 4h11a2 2 0 012 2v11"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0112 7.3 4.2 4.2 0 0119.5 10C19.5 15.4 12 20 12 20z"/>',
    point: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/>',
    judge: '<path d="M4 5h16v11H9l-5 4V5z"/><path d="M10 9.200a2 2 0 113 1.700c-.7.4-1 .8-1 1.400M12 14v.1"/>',
    run: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    hand: '<path d="M9 11V4.500a1.5 1.5 0 013 0V10l5.5 1.200a2 2 0 011.5 2.200L18 21H9.500L5 14.500a1.5 1.5 0 012.3-1.900L9 14"/>',
    play: '<path d="M7 4.500l12 7.5-12 7.500z" fill="currentColor"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/>',
    pdf: '<path d="M6 3h8l4 4v14H6z"/><path d="M12 10v7M9 14.5l3 3 3-3"/>', list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1"/>', check: '<path d="M5 12.500l4.5 4.500L19 7.5"/>', dice: '<path d="M4 7h3.500c4 0 5 10 9 10H20M4 17h3.500c1.2 0 2.1-.9 2.9-2.200M13.5 9.200C14.3 7.9 15.3 7 16.5 7H20M17.5 4.500L20 7l-2.5 2.500M17.5 14.500L20 17l-2.5 2.5"/>',
    up: '<path d="M4 17C10 17 14 13 18 6M18 6l-5.5 1.500M18 6l1 5.5"/>', down: '<path d="M4 7c6 0 10 4 14 11M18 18l1-5.500M18 18l-5.5-1.5"/>', flat: '<path d="M4 12h15M19 12l-4-4M19 12l-4 4"/>'
  };
  function ic(n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>'; }
  function btn(act, icon, en, t, cls) { return '<button class="btn ' + (cls || '') + '" data-a="' + act + '">' + (icon ? ic(icon) : '') + '<span>' + two(en, t) + '</span></button>'; }

  /* ---------- progress on this device ---------- */
  function prog() { var p = L.get('prog_' + me, null) || { heart: {}, words: {}, say: {}, act: {}, point: {}, judge: {}, title: {}, day: {} }; return p; }
  function mark(kind, key, val) { var p = prog(); if (val === false) delete p[kind][key]; else p[kind][key] = 1; L.set('prog_' + me, p); }
  /* today's work: each word, line and question counts once, however often it is repeated */
  function did(kind, key) { var p = prog(), d = today(); if (!p.day[d]) p.day = {}; var x = p.day[d] = p.day[d] || {}; if (!x[kind] || typeof x[kind] !== 'object') x[kind] = {}; x[kind][key] = 1; L.set('prog_' + me, p); }
  function cnt(d, kinds) { var o = {}; kinds.forEach(function (k) { if (d[k] && typeof d[k] === 'object') Object.keys(d[k]).forEach(function (x) { o[x] = 1; }); }); return Object.keys(o).length; }
  /* the cards of a screen and which are finished, to come back to the right one */
  function keysOf(s) { return s === 'title' ? TS.map(function (_, i) { return i; }) : s === 'words' ? HARD[me] : s === 'judges' ? T.qa.map(function (_, i) { return i; }) : /talk|voice|heart|point/.test(s) ? mineOf(me).filter(function (x) { return s !== 'point' || x.l.pt; }).map(function (x) { return x.id; }) : null; }
  var DONE = { title: 'title', words: 'words', talk: 'act', voice: 'say', heart: 'heart', point: 'point', judges: 'judge' };
  function resume(s) {
    var ks = keysOf(s), p = prog(), i = (p.pos || {})[s], dm = p[DONE[s]] || {}; if (!ks || i == null || i >= ks.length) return 0;
    for (var n = 0; n < ks.length; n++) { var j = (i + n) % ks.length; if (!dm[ks[j]]) return j; } return 0;
  }
  function keep() { if (!me || !view || view.s === 'kid') return; var p = prog(); p.pos = p.pos || {}; if (keysOf(view.s) && (view.deck || 'key') === 'key') p.pos[view.s] = view.i; p.last = { s: view.s, d: today() }; L.set('prog_' + me, p); }
  /* the path: four steps, each with its own screens */
  var STEPS = [
    { k: 'words', n: 'Say the words', t: 'พูดคำศัพท์', s: ['title', 'words'], need: 5, short: 'Words', st: 'คำศัพท์', icon: 'words',
      h: 'Listen, say it, then turn the card for the meaning.', ht: 'ฟัง พูดตาม แล้วพลิกการ์ดดูความหมาย' },
    { k: 'lines', n: 'Learn my lines', t: 'ฝึกบทพูด', s: ['talk', 'voice', 'heart', 'point'], need: 4, short: 'Lines', st: 'บทพูด', icon: 'talk',
      h: 'Say the line, then do the green action.', ht: 'พูดประโยค แล้วทำท่าในกล่องสีเขียว' },
    { k: 'present', n: 'Present with the timer', t: 'ซ้อมจับเวลา', s: ['solo', 'team', 'read'], need: 1, short: 'Timer', st: 'จับเวลา', icon: 'run',
      h: 'Stand up, press Start, then press Next to change the slide.', ht: 'ยืนขึ้น กด Start แล้วกด Next เพื่อเปลี่ยนสไลด์' },
    { k: 'judges', n: 'Judge questions', t: 'คำถามกรรมการ', s: ['judges'], need: 3, short: 'Judges', st: 'กรรมการ', icon: 'judge',
      h: 'Answer out loud first. Then check the answer.', ht: 'ตอบออกเสียงก่อน แล้วค่อยดูคำตอบ' }];
  var TAB = { title: ['The title', 'ชื่อโครงงาน'], words: ['My words', 'คำศัพท์ของฉัน'], talk: ['Say and do', 'พูดและทำท่า'], voice: ['My voice', 'เสียงของฉัน'], heart: ['By heart', 'จำบทพูด'], point: ['Point it', 'ชี้ให้ถูก'], solo: ['My part', 'ส่วนของฉัน'], team: ['Whole team', 'ทั้งทีม'], read: ['Read it all', 'อ่านทั้งหมด'], judges: ['Judge questions', 'คำถามกรรมการ'] };
  function seq() { return (me === 'dodo' ? ['title'] : []).concat(['words', 'talk', 'voice', 'heart', 'point', 'solo', 'team', 'judges']); }
  function stepOf(s) { for (var i = 0; i < STEPS.length; i++) if (STEPS[i].s.indexOf(s) >= 0) return i; return -1; }
  function doneToday(st) { var d = prog().day[today()] || {}; return st.k === 'words' ? cnt(d, ['words']) >= st.need && (me !== 'dodo' || cnt(d, ['title'])) : st.k === 'lines' ? cnt(d, ['act', 'voice', 'heart', 'point']) >= st.need : st.k === 'present' ? cnt(d, ['run']) >= 1 : cnt(d, ['judges']) >= st.need; }
  function nextStep() { for (var i = 0; i < STEPS.length; i++) if (!doneToday(STEPS[i])) return i; return -1; }
  /* Tonkhaw's part is the longest, so step 2 opens on By heart there */
  function firstOf(i) { return i === 0 ? (me === 'dodo' ? 'title' : 'words') : i === 1 && me === 'tonkhaw' ? 'heart' : STEPS[i].s[0]; }

  /* ---------- voice ---------- */
  var synth = window.speechSynthesis, voices = [], token = 0;
  function loadVoices() { if (synth) voices = synth.getVoices() || []; }
  loadVoices(); if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', loadVoices);
  function pick() {
    var en = voices.filter(function (v) { return /^en[-_]/i.test(v.lang); });
    var best = [/Google US English/i, /(Aria|Jenny|Guy).*Natural/i, /Samantha/i, /en[-_]US/i, /en[-_]GB/i];
    for (var i = 0; i < best.length; i++) for (var j = 0; j < en.length; j++) if (best[i].test(en[j].name + ' ' + en[j].lang)) return en[j];
    return en[0] || null;
  }
  function said(t) {
    return t.replace(/\*/g, '').replace(/ ?\(say[^)]*\)/g, '').replace(/πr²/g, 'pi r squared').replace(/2πr/g, 'two pi r').replace(/πr/g, 'pi r').replace(/π/g, 'pi')
      .replace(/ × /g, ' times ').replace(/ = /g, ' equals ').replace(/GSP/g, 'G S P').replace(/(\d) cm\b/g, '$1 centimeters')
      .replace(/Tonkhaw/g, 'Ton kow').replace(/\bSu\b/g, 'Soo');
  }
  function hush() { token++; if (synth) synth.cancel(); app.querySelectorAll('.now').forEach(function (e) { e.classList.remove('now'); }); setPlaying(false); }
  function setPlaying(on) { var b = document.querySelector('[data-a="stop"]'); if (b) b.hidden = !on; }
  /* parts: [{t, a, p}] spoken one by one, with real pauses between them */
  function speak(parts, rate, onPart, done) {
    hush(); note(0); var my = token;
    if (!synth || !window.SpeechSynthesisUtterance) { note(1); return; }
    var i = 0; setPlaying(true);
    (function next() {
      if (my !== token) return;
      if (i >= parts.length) { setPlaying(false); if (onPart) onPart(-1); if (done) done(); return; }
      var c = parts[i], u = new SpeechSynthesisUtterance(said(c.t)), v = pick(), ended = false, started = false;
      if (v) u.voice = v; u.lang = v ? v.lang : 'en-US'; u.rate = rate; u.pitch = c.a === 'up' ? 1.12 : c.a === 'down' ? 0.96 : 1.02;
      function end() { if (ended || my !== token) return; ended = true; i++; setTimeout(next, c.p === 2 ? 700 : c.p === 1 ? 160 : 0); }
      function fail() { if (ended || my !== token) return; ended = true; hush(); note(voices.length ? 2 : 1); }
      u.onstart = function () { started = true; }; u.onend = end; u.onerror = function (e) { if (e && /interrupted|canceled/.test(e.error)) return; fail(); }; if (onPart) onPart(i); L.touch();
      window.__u = u; synth.speak(u);
      setTimeout(function () { if (synth.speaking && started) return; if (started) end(); else fail(); }, 4500 + c.t.length * 130 / rate);
    })();
    later(function () { if (my === token && !voices.length) { loadVoices(); if (!voices.length) note(1); } }, 1500);
  }
  function note(k) { var n = document.getElementById('novoice'); if (!n) return; n.hidden = !k; n.className = 'warn k' + k; }
  var NOVOICE = '<p id="novoice" class="warn" role="status" hidden><span class="n1">No English voice here. Open this page in Chrome or Safari, and turn the sound up.<small lang="th">ไม่มีเสียงภาษาอังกฤษในเบราว์เซอร์นี้ ให้เปิดด้วย Chrome หรือ Safari แล้วเพิ่มเสียง</small></span><span class="n2">The sound stopped. Turn the sound up, then press Listen again.<small lang="th">เสียงหยุด ให้เพิ่มเสียง แล้วกด Listen อีกครั้ง</small></span></p>';

  /* ---------- slide or poster, with the spots ---------- */
  function shape(r, cls) {
    if (r.b) return '<rect class="' + cls + '" x="' + r.b[0] + '" y="' + r.b[1] + '" width="' + r.b[2] + '" height="' + r.b[3] + '" rx="10"/>';
    if (r.c) return '<circle class="' + cls + '" cx="' + r.c[0] + '" cy="' + r.c[1] + '" r="' + r.c[2] + '"/>';
    if (r.o) return '<circle class="' + cls + ' ln" cx="' + r.o[0] + '" cy="' + r.o[1] + '" r="' + r.o[2] + '"/>';
    return '<line class="' + cls + ' ln" x1="' + r.l[0] + '" y1="' + r.l[1] + '" x2="' + r.l[2] + '" y2="' + r.l[3] + '"/>';
  }
  function spotXY(r) { return r.b ? [r.b[0] + 4, r.b[1] + 4] : r.c ? [r.c[0] - 34, r.c[1] - 34] : r.o ? [r.o[0] - r.o[2] * 0.71, r.o[1] - r.o[2] * 0.71] : [r.l[0], r.l[1]]; }
  function overlay(pt) {
    if (!pt) return '';
    return pt.map(function (r) { return shape(r, 'spot'); }).join('') + (pt.length > 1 ? pt.map(function (r, i) { var p = spotXY(r); return '<g class="num"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="21"/><text x="' + p[0] + '" y="' + (p[1] + 9) + '">' + (i + 1) + '</text></g>'; }).join('') : '');
  }
  function pic(src, iw, ih, vb, pt, cls, tap, alt) {
    return '<div class="' + cls + '" ' + (tap ? 'data-tap="' + vb.join(' ') + '"' : '') + '><svg viewBox="' + vb.join(' ') + '" role="img" aria-label="' + alt + '"><image href="' + src + '" width="' + iw + '" height="' + ih + '" preserveAspectRatio="none"/>' + overlay(pt) + '</svg></div>';
  }
  function slide(n, pt, tap) { return pic('slides/' + n + '.jpg?v=3', 1333.333, 750, [0, 0, 1333.333, 750], pt, 'slide', tap, 'Slide ' + n); }
  function zoomBox(pt) {
    var x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
    pt.forEach(function (r) { x0 = Math.min(x0, r.b[0]); y0 = Math.min(y0, r.b[1]); x1 = Math.max(x1, r.b[0] + r.b[2]); y1 = Math.max(y1, r.b[1] + r.b[3]); });
    var w = Math.max(430, x1 - x0 + 60, (y1 - y0 + 60) * 0.95), hh = w / 0.95, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return [Math.max(0, Math.min(1300 - w, cx - w / 2)), Math.max(0, Math.min(1950 - hh, cy - hh / 2)), w, hh].map(Math.round);
  }
  /* n: slide number, l: the line (or null). show: light the spot. tap: Point it */
  function media(n, l, show, tap) {
    if (!poster) return slide(n, show && l ? l.pt : null, tap);
    if (l && l.paper) return pic('slides/3.jpg?v=3', 1333.333, 750, [70, 238, 560, 385], show ? l.pt : null, 'slide paper', tap, 'Paper circle') + '<p class="capt">' + two('Use your paper circle. It is not on the poster.', 'ใช้วงกลมกระดาษ รูปนี้ไม่มีบนโปสเตอร์') + '</p>';
    var pt = show && l && l.po ? l.po.pt : null;
    return '<div class="pp">' + pic('poster.jpg?v=3', 1300, 1950, [0, 0, 1300, 1950], pt, 'poster', tap, 'Project poster') + (pt ? pic('poster.jpg?v=3', 1300, 1950, zoomBox(pt), pt, 'pz', false, 'Close view') : show && l ? '<p class="nop">' + two('No pointing for this line. Do the green action.', 'ประโยคนี้ไม่ต้องชี้ ให้ทำท่าในกล่องสีเขียว') + '</p>' : '') + '</div>';
  }
  /* Point it on the poster: a large poster to move with a finger, with zoom */
  function zoomer(l, pt, tap) {
    if (!zoom) zoom = window.innerWidth < 600 ? 220 : window.innerWidth < 901 ? 130 : 100;
    return '<div class="zmb"><button class="btn ghost sml" data-a="zoom" data-z="-1" aria-label="Smaller">−</button><button class="btn ghost sml" data-a="zoom" data-z="0">' + two('Whole poster', 'ทั้งแผ่น') + '</button><button class="btn ghost sml" data-a="zoom" data-z="1" aria-label="Bigger">+</button><span class="sm">' + two('Move the poster to see more.', 'เลื่อนโปสเตอร์เพื่อดูส่วนอื่น') + '</span></div><div class="zm" id="zm"><div class="zi" style="width:' + zoom + '%">' + pic('poster.jpg?v=3', 1300, 1950, [0, 0, 1300, 1950], pt, 'poster', tap, 'Project poster, practice picture') + '</div></div>';
  }
  function zoomTo(r) { var z = document.getElementById('zm'); if (!z) return; var k = z.firstChild.offsetWidth / 1300; if (r) { z.scrollLeft = (r.b[0] + r.b[2] / 2) * k - z.clientWidth / 2; z.scrollTop = (r.b[1] + r.b[3] / 2) * k - z.clientHeight / 2; } else if (view.sc) { z.scrollLeft = view.sc[0] * k; z.scrollTop = view.sc[1] * k; } z.onscroll = function () { view.sc = [z.scrollLeft / k, z.scrollTop / k]; }; }
  function cueEn(l) { return poster && l.cueP ? l.cueP : l.cue; }
  function cueTh(l) { return poster && l.cuePTh ? l.cuePTh : l.cueTh; }
  function hit(r, x, y, pad) {
    if (r.b) return x > r.b[0] - pad && x < r.b[0] + r.b[2] + pad && y > r.b[1] - pad && y < r.b[1] + r.b[3] + pad;
    if (r.c) return Math.hypot(x - r.c[0], y - r.c[1]) < r.c[2] + pad;
    if (r.o) return Math.abs(Math.hypot(x - r.o[0], y - r.o[1]) - r.o[2]) < pad + 6;
    var ax = r.l[0], ay = r.l[1], bx = r.l[2] - ax, by = r.l[3] - ay, t = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by)));
    return Math.hypot(x - ax - t * bx, y - ay - t * by) < pad + 6;
  }

  /* ---------- frame ---------- */
  function bar(title, titleTh, back) {
    return '<header class="bar"><a class="backb" href="' + back + '">' + ic('back') + '<span>' + two('Back', 'กลับ') + '</span></a><h1>' + two(title, titleTh) + '</h1>' +
      '<button class="thb" data-a="thai" aria-pressed="' + thai + '" title="Thai on or off">ไทย <b>' + (thai ? 'ON' : 'OFF') + '</b></button></header>';
  }
  function pdf(cls) { return '<a class="btn ' + (cls || 'ghost') + '" href="scripts/Script-' + KIDS[me].n + '.pdf" download target="_blank" rel="noopener">' + ic('pdf') + '<span>' + two('Download my script (PDF)', 'ดาวน์โหลดบทพูด (PDF)') + '</span></a>'; }
  function rail(cur) {
    var nx = nextStep();
    return '<nav class="rail" aria-label="Steps">' + STEPS.map(function (s, i) {
      var ok = doneToday(s);
      return '<a href="#/' + me + '/' + firstOf(i) + '" class="' + (i === cur ? 'on ' : '') + (ok ? 'ok ' : '') + (i === nx ? 'nx' : '') + '"><i>' + (ok ? ic('check') : i + 1) + '</i><span class="ln">' + two(s.n, s.t) + '</span><span class="sn">' + two(s.short, s.st) + '</span></a>'; }).join('') + '</nav>';
  }
  function frame(body, cls) {
    var s = view.s, k = stepOf(s), st = STEPS[k], tabs = st.s.filter(function (x) { return x !== 'title' || me === 'dodo'; });
    app.className = 'me-' + me + ' ' + (cls || '');
    app.innerHTML = bar(KIDS[me].n + ': ' + st.n, st.t, '#/' + me) + '<div class="wrap">' + rail(k) + '<main>' +
      '<div class="tl">' + (tabs.length > 1 ? '<div class="tabs">' + tabs.map(function (x) { return '<a href="#/' + me + '/' + x + '" class="' + (x === s ? 'on' : '') + '">' + two(TAB[x][0], TAB[x][1]) + '</a>'; }).join('') + '</div>' : '') +
      (/talk|heart|point|solo|team/.test(s) ? '<div class="tabs sw"><button data-a="poster" data-p="0" class="' + (poster ? '' : 'on') + '">' + two('Slides', 'สไลด์') + '</button><button data-a="poster" data-p="1" class="' + (poster ? 'on' : '') + '">' + two('Poster', 'โปสเตอร์') + '</button></div>' : '') + (/talk|voice|heart|point|words|judges/.test(s) ? '<button class="btn ghost sml ixb" data-a="ix" aria-expanded="false">' + ic('list') + '<span>' + two('Index', 'สารบัญ') + '</span></button>' : '') + '</div>' + body + '</main></div>'; app.classList.remove('ixo');
  }
  /* the index: only what belongs to the open step. The open slide shows its lines, the others fold to one row. */
  function ixHead(t) { return '<h2>' + two('Index', 'สารบัญ') + (t ? '<span>' + t + '</span>' : '') + '</h2>'; }
  function index(list, cur, done, dark) {
    var by = {}, order = [], now = list[cur].s.n, n = 0; done = done || {};
    list.forEach(function (x, i) { if (!by[x.s.n]) { by[x.s.n] = []; order.push(x.s); } by[x.s.n].push(i); if (done[x.id]) n++; });
    return '<nav class="ix" aria-label="Index">' + ixHead(n + '/' + list.length) + order.map(function (s) {
      var ls = by[s.n], all = ls.every(function (i) { return done[list[i].id]; });
      return '<button data-a="go" data-i="' + ls[0] + '" class="sr ' + (s.n === now ? 'open ' : '') + (all ? 'ok' : '') + '"><i>' + (all ? ic('check') : s.n) + '</i><span>' + (dark ? 'Slide ' + s.n : two(s.en, s.th)) + '</span></button>' + (s.n === now ? '<div>' + ls.map(function (i) {
        return '<button data-a="go" data-i="' + i + '" class="lr ' + (i === cur ? 'on ' : '') + (done[list[i].id] ? 'ok' : '') + '"' + (i === cur ? ' aria-current="true"' : '') + '><span>' + (dark ? 'Line ' + (list[i].i + 1) : h(plain(list[i].l).split(' ').slice(0, 4).join(' ').replace(/[.,:]$/, '')) + '…') + '</span>' + (done[list[i].id] ? ic('check') : '') + '</button>'; }).join('') + '</div>' : '');
    }).join('') + '</nav>';
  }
  function onward() { var q = seq(), n = q[q.indexOf(view.s) + 1]; return n ? '<a class="btn go" href="#/' + me + '/' + n + '"><span>' + two('Next: ' + TAB[n][0], 'ต่อไป ' + TAB[n][1]) + '</span>' + ic('next') + '</a>' : '<a class="btn go" href="#/' + me + '"><span>' + two('Back to my steps', 'กลับไปหน้าขั้นตอน') + '</span></a>'; }
  function steps(i, n) { return '<div class="steps"><button class="btn ghost" data-a="prev" ' + (i ? '' : 'disabled') + '>' + ic('back') + '<span>' + two('Back', 'ก่อนหน้า') + '</span></button><span class="cnt">' + (i + 1) + ' of ' + n + '</span>' + (i < n - 1 ? '<button class="btn" data-a="next"><span>' + two('Next', 'ต่อไป') + '</span>' + ic('next') + '</button>' : onward()) + '</div>'; }
  function cue(l) { return '<p class="cue">' + ic('hand') + '<span><b>Do:</b> ' + h(cueEn(l)) + th(cueTh(l)) + '</span></p>'; }
  var STOP = '<button class="btn ghost" data-a="stop" hidden>' + ic('stop') + '<span>Stop</span></button>';
  function full(l) { return strong(l.c.map(function (c) { return c.t; }).join(' ')); }
  function dots(n, of) { var o = ''; for (var k = 0; k < of; k++) o += '<i class="' + (k < n ? 'on' : '') + '"></i>'; return o; }

  /* ---------- screens ---------- */
  var V = {};
  function sector(k, a0, a1) {
    var p = function (a, r) { return (200 + r * Math.sin(a)).toFixed(1) + ' ' + (200 - r * Math.cos(a)).toFixed(1); }, m = (a0 + a1) / 2;
    var x = 200 + 112 * Math.sin(m), y = 200 - 112 * Math.cos(m);
    return '<a href="#/' + k + '" class="sl s-' + k + '" aria-label="' + KIDS[k].n + '"><path d="M200 200L' + p(a0, 190) + 'A190 190 0 0 1 ' + p(a1, 190) + 'Z"/><text x="' + x + '" y="' + (y + 6) + '">' + KIDS[k].n + '</text><text class="sub" x="' + x + '" y="' + (y + 32) + '">Slides ' + KIDS[k].slides + '</text></a>';
  }
  V.home = function () {
    me = null;
    var d = daysLeft(), w = 2 * Math.PI / 3;
    app.className = 'home';
    app.innerHTML = '<div class="hm"><section><h1>Math Project</h1><p class="ttl">The Story of the Little Detective:<br>Retracing the Circle</p>' +
      (d > 0 ? '<p class="count"><b>' + d + '</b><span>' + two((d === 1 ? 'day' : 'days') + ' to go: Friday 15 January', 'วันก่อนแข่ง วันศุกร์ที่ 15 มกราคม') + '</span></p>' : d === 0 ? '<p class="count"><b>Today!</b><span>' + two('Smile and breathe', 'ยิ้ม แล้วหายใจลึกๆ') + '</span></p>' : '') +
      '<p class="tip">' + two('Tap your name to start.', 'แตะชื่อของตัวเองเพื่อเริ่ม') + '</p></section>' +
      '<svg class="pie" viewBox="0 0 400 400">' + sector('su', w / 2, 1.5 * w) + sector('dodo', -w / 2, w / 2) + sector('tonkhaw', 1.5 * w, 2.5 * w) + '</svg></div>' +
      '<footer class="foot"><span>' + two('Your practice is saved only on this device.', 'การฝึกบันทึกไว้ในเครื่องนี้เท่านั้น') + '</span><button class="lk" data-a="thai">ไทย ' + (thai ? 'ON' : 'OFF') + '</button></footer>';
  };

  /* what to do, in which order, what each button does */
  V.kid = function () {
    var nx = nextStep(), left = daysLeft(), any = Object.keys(prog().day[today()] || {}).length, go = nx < 0 ? 0 : nx, lp = prog().last, on1 = lp && lp.d === today() && nx >= 0 && stepOf(lp.s) === nx ? lp.s : firstOf(go);
    var F = { dodo: ['Practise the title, the green Do actions and the judge questions.', 'ฝึกพูดชื่อโครงงาน ท่าทางในกล่องสีเขียว และคำถามกรรมการ'],
      su: ['Practise the green Do actions, the words roll and rolled, and the judge questions.', 'ฝึกท่าทางในกล่องสีเขียว คำว่า roll และ rolled และคำถามกรรมการ'],
      tonkhaw: ['Your part is the longest. Learn a few lines each day, then use the timer.', 'ส่วนนี้ยาวที่สุด จำวันละไม่กี่ประโยค แล้วค่อยซ้อมจับเวลา'] }[me];
    function li(a) { return '<li>' + two(a[0], a[1]) + '</li>'; }
    app.className = 'me-' + me + ' guide';
    app.innerHTML = bar(KIDS[me].n + ': read this first', 'อ่านหน้านี้ก่อน', '#/') + '<main class="gd"><section class="top"><p class="goal"><b>' + clock(T.secs[me]) + '</b><span>' + two('your time goal', 'เวลาเป้าหมาย') + '</span></p><p class="foc">' + two(F[0], F[1]) + '</p>' + '<a class="btn go xl" href="#/' + me + '/' + on1 + '">' + ic('play') + '<span>' + (nx < 0 ? two('Today\'s steps are done. Go again', 'ครบทุกขั้นของวันนี้แล้ว ฝึกอีกรอบ') : any ? two('Go on: step ' + (go + 1), 'ทำต่อ ขั้นที่ ' + (go + 1)) : two('Start', 'เริ่ม')) + '</span></a>' + '</section><section><ol class="path">' + STEPS.map(function (s, i) {
      var ok = doneToday(s), hh = i === 0 && me === 'dodo' ? ['Start with the project title. Then your hard words.', 'เริ่มจากชื่อโครงงาน แล้วต่อด้วยคำยาก'] : [s.h, s.ht];
      return '<li class="' + (ok ? 'ok ' : '') + (i === nx ? 'nx' : '') + '"><a href="#/' + me + '/' + firstOf(i) + '"><i>' + (ok ? ic('check') : i + 1) + '</i><span><b>' + two(s.n, s.t) + '</b><span class="hw">' + h(hh[0]) + th(hh[1]) + '</span></span>' + (i === nx ? '<em>' + two(i === 0 ? 'Do this first' : 'Do this next', i === 0 ? 'ทำข้อนี้ก่อน' : 'ทำข้อนี้ต่อ') + '</em>' : '') + '</a></li>'; }).join('') + '</ol>' +
      '<p class="abt">' + two('About 10 minutes a day.' + (left > 0 ? ' ' + left + (left === 1 ? ' day' : ' days') + ' to go.' : ''), 'วันละประมาณ 10 นาที') + '</p>' +
      '<div class="dlp">' + pdf('ghost sml') + '<span class="sm">' + two('Print it, or open it on a second device.', 'พิมพ์ออกมา หรือเปิดในอีกเครื่อง') + '</span></div></section>' +
      '<aside><h2>' + two('The rule', 'กติกา') + '</h2><ul class="tips">' + li(['The project part must be 3 to 5 minutes. The introduction is not counted. Under 3 or over 5, we lose points.', 'ส่วนโครงงานต้องใช้ 3 ถึง 5 นาที ไม่นับช่วงแนะนำตัว น้อยหรือมากกว่านี้จะถูกหักคะแนน']) + '</ul><h2>' + two('How to practise', 'วิธีฝึก') + '</h2><ul class="tips">' +
      [['Stand in front of a mirror. Speak loud and clear.', 'ยืนหน้ากระจก พูดเสียงดังและชัด'], ['BIG words: say them louder. Arrows: your voice goes up or down.', 'คำตัวใหญ่ให้พูดดังขึ้น ลูกศรบอกให้เสียงสูงขึ้นหรือต่ำลง'], ['Green Do box: point and move while you speak.', 'กล่องสีเขียว Do ให้ชี้และทำท่าไปพร้อมกับพูด'], ['Pause: stop for one breath. Do not rush.', 'เห็นคำว่า pause ให้หยุดหนึ่งลมหายใจ ไม่ต้องรีบ'], ['Look at the judges, not at the paper.', 'มองกรรมการ ไม่มองกระดาษ']].map(li).join('') + '</ul>' +
      '<h2>' + two('The buttons', 'ปุ่มต่างๆ') + '</h2><ul class="bt"><li><span class="mini">' + ic('play') + 'Listen</span>' + two('hear the line', 'ฟังประโยค') + '</li><li><span class="mini">Slow</span>' + two('hear it slowly', 'ฟังแบบช้า') + '</li><li><span class="mini">Slides / Poster</span>' + two('see where to point', 'ดูว่าชี้ตรงไหน') + '</li><li><span class="mini">ไทย ON</span>' + two('Thai on or off', 'เปิดหรือปิดภาษาไทย') + '</li></ul>' + practice() + '</aside></main>';
  };

  /* a small summary to show the teacher. It lives on this device only. */
  function practice() {
    var p = prog(), days = L.days(me), n = Object.keys(days).filter(function (d) { return days[d] >= 60; }).length, s = days[today()] || 0, a = L.get('times_' + me, []).slice(-3), b = L.get('team_' + me, []).slice(-3);
    function got(kind, ks) { return ks.filter(function (k) { return p[kind][k]; }).length + ' of ' + ks.length; }
    function row(en, t, v) { return '<li><span>' + two(en, t) + '</span><b>' + v + '</b></li>'; }
    return '<h2>' + two('My practice', 'การฝึกของฉัน') + '</h2><ul class="past">' + row('Today', 'วันนี้', Math.round(s / 60) + ' min') + row('Days practised', 'ฝึกมาแล้ว', n) + row('Hard words', 'คำยาก', got('words', HARD[me])) + row('Lines by heart', 'ประโยคที่จำได้', got('heart', keysOf('heart'))) + row('Judge questions', 'คำถามกรรมการ', got('judge', keysOf('judges'))) +
      (a.length ? row('My times', 'เวลาของฉัน', a.map(function (x) { return clock(x.s); }).join(', ')) : '') + (b.length ? row('Team project time', 'เวลาทั้งทีม', b.map(function (x) { return clock(x.s); }).join(', ')) : '') + '</ul><p class="sm">' + two('Show this page to your teacher. It is saved only on this device.', 'เปิดหน้านี้ให้ครูดู ข้อมูลอยู่ในเครื่องนี้เท่านั้น') + '</p>';
  }

  /* Dodo: the project title, piece by piece */
  var TS = [
    ['The *Story*', 0.7, 'Listen, then say it.', 'ฟัง แล้วพูดตาม'], ['of the *Little* *Detective*', 0.6, 'dih-TEK-tiv: the strong part is TEK.', 'dih-TEK-tiv เน้นเสียง TEK'],
    ['The *Story* of the *Little* *Detective*', 0.7, 'Now join the two parts.', 'ต่อ 2 ส่วนเข้าด้วยกัน'], ['*Retracing*', 0.5, 'ree-TRAY-sing: the strong part is TRAY.', 'ree-TRAY-sing เน้นเสียง TRAY'],
    ['the *Circle*', 0.6, 'SUR-kul. Two parts only.', 'SUR-kul มีแค่ 2 พยางค์'], ['*Retracing* the *Circle*', 0.65, 'Join them.', 'ต่อเข้าด้วยกัน'],
    ['F', 0.6, 'The whole title, slowly. Stop after Detective.', 'ชื่อเต็ม แบบช้า หยุดหลังคำว่า Detective'], ['F', 0.9, 'The whole title, at normal speed.', 'ชื่อเต็ม ความเร็วปกติ'],
    ['H1', 0.9, 'Only the first letters. Say the whole title.', 'เห็นแค่ตัวแรก พูดชื่อเต็ม'], ['H2', 0.9, 'No letters now. Say the whole title, then check.', 'ไม่มีตัวช่วย พูดชื่อเต็ม แล้วตรวจ']];
  var FT = [{ t: 'The *Story*', a: 'flat', p: 0 }, { t: 'of the *Little* *Detective*:', a: 'flat', p: 2 }, { t: '*Retracing*', a: 'flat', p: 0 }, { t: 'the *Circle*', a: 'down', p: 0 }];
  V.title = function () {
    var i = Math.min(view.i || 0, TS.length - 1), x = TS[i], f = x[0], show = view.shown || !/^H/.test(f), n = view.said || 0; view.i = i; view.list = TS;
    var words = 'The Story of the Little Detective: Retracing the Circle';
    var txt = !/^[FH]/.test(f) ? strong(f) : show ? 'The <b>Story</b> of the <b>Little</b> <b>Detective</b>:<br><b>Retracing</b> the <b>Circle</b>' :
      words.split(' ').map(function (w) { return '<u>' + (f === 'H1' ? '<s>' + w[0] + '</s>' : '') + h(f === 'H1' ? w.slice(1) : w) + '</u>'; }).join(' ').replace(/Detective:<\/u> /, 'Detective:</u><br>').replace(/etective:<\/u> /, 'etective:</u><br>');
    frame('<div class="drill"><p class="eye">' + two('The project title: part ' + (i + 1) + ' of ' + TS.length, 'ชื่อโครงงาน ส่วนที่ ' + (i + 1) + ' จาก ' + TS.length) + '</p><p class="dt1 ' + (/^H/.test(f) && !show ? 'hid' : '') + '">' + txt + '</p><p class="dh">' + two(x[2], x[3]) + '</p>' +
      '<div class="row c">' + (show ? btn('tplay', 'play', 'Listen', 'ฟัง') + (/^H/.test(f) ? '' : '<button class="btn say3" data-a="tsaid">' + dots(n, 3) + '<span>' + two('I said it', 'พูดแล้ว') + '</span></button>') : btn('check', 'check', 'Say it, then check', 'พูดก่อน แล้วตรวจ')) + (view.shown && /^H/.test(f) ? btn('again', '', 'Try again', 'ลองอีกครั้ง', 'ghost') + btn('tright', 'check', 'I said it right', 'ฉันพูดถูก', 'good') : '') + STOP + '</div>' + NOVOICE +
      '<div class="tdots">' + TS.map(function (_, k) { return '<button data-a="go" data-i="' + k + '" class="' + (k === i ? 'on' : k < i ? 'ok' : '') + '" aria-label="Part ' + (k + 1) + '">' + (k + 1) + '</button>'; }).join('') + '</div>' + steps(i, TS.length) +
      '<p class="mn">' + two('It means: a young detective follows the steps again to find out the secret of the circle.', 'ความหมาย: นักสืบน้อยย้อนตามรอยทีละขั้น เพื่อหาความลับของวงกลม') + '</p></div>');
  };

  function lineView(draw) { return function () { var list = mineOf(me), i = Math.min(view.i || 0, list.length - 1); view.i = i; view.list = list; draw(list[i], i, list); }; }
  V.talk = lineView(function (x, i, list) {
    var n = view.said || 0;
    frame('<div class="split tri"><div>' + media(x.s.n, x.l, true) + '<div class="dlp">' + pdf('ghost sml') + '<span class="sm">' + two('Print it, or open it on a second device.', 'พิมพ์ออกมา หรือเปิดในอีกเครื่อง') + '</span></div></div><div class="pane"><p class="eye">Slide ' + x.s.n + ': ' + h(x.s.en) + '</p><p class="say">' + full(x.l) + '</p>' + th(x.l.th, 'big') + cue(x.l) +
      '<div class="row">' + btn('play', 'play', 'Listen', 'ฟัง') + btn('slow', 'play', 'Slow', 'ช้า', 'ghost') + STOP + '</div><div class="row sd"><button class="btn say3" data-a="act" data-n="1"><i class="' + (n > 0 ? 'on' : '') + '"></i><span>' + two('1. I said it', 'พูดแล้ว') + '</span></button><button class="btn say3" data-a="act" data-n="2" ' + (n ? '' : 'disabled') + '><i class="' + (n > 1 ? 'on' : '') + '"></i><span>' + two('2. I did it', 'ทำท่าแล้ว') + '</span></button></div>' + NOVOICE + steps(i, list.length) + '</div>' + index(list, i, prog().act) + '</div>');
  });
  V.voice = lineView(function (x, i, list) {
    var n = view.said || 0;
    frame('<div class="split v"><div class="stage"><p class="eye">Slide ' + x.s.n + ': ' + h(x.s.en) + '</p><div class="chunks">' + x.l.c.map(function (c, k) {
      return '<span class="ch ' + c.a + '" data-k="' + k + '"><span class="t">' + loud(c.t) + '</span>' + ic(c.a) + '</span>' + (c.p === 2 ? '<span class="ps">' + two('pause', 'หยุด') + '</span>' : c.p ? '<span class="br">/</span>' : ''); }).join('') + '</div>' + th(x.l.th, 'big') +
      '<div class="row">' + btn('play', 'play', 'Listen', 'ฟัง') + btn('slow', 'play', 'Slow', 'ช้า', 'ghost') + STOP + '<button class="btn say3" data-a="said">' + dots(n, 3) + '<span>' + (n >= 3 ? two('3 times, great!', 'ครบ 3 ครั้ง เก่งมาก') : two('I said it', 'พูดแล้ว')) + '</span></button></div>' + NOVOICE + steps(i, list.length) + '</div>' + index(list, i, prog().say) +
      '<div class="pane kp"><ul class="key"><li><b>BIG</b><span>' + two('Say it louder', 'เน้นให้ดังขึ้น') + '</span></li><li>' + ic('up') + '<span>' + two('Voice goes up', 'เสียงสูงขึ้น') + '</span></li><li>' + ic('down') + '<span>' + two('Voice goes down', 'เสียงต่ำลง') + '</span></li><li>' + ic('flat') + '<span>' + two('Keep going', 'พูดต่อเนื่อง') + '</span></li><li><span class="br">/</span><span>' + two('Tiny stop', 'หยุดสั้นๆ') + '</span></li></ul></div></div>');
  });
  var FIND = { twenty: '20', thirty: '30', sixty: '62.8', ninety: '94.2', equals: '=', English: 'English' };
  function example(w, dk) {
    var re = FIND[w] ? null : new RegExp('\\b' + w + 's?\\b', 'i'), src = dk === 'judges' ? T.qa.map(function (q) { return q.a; }).concat(T.qa.map(function (q) { return q.q; })) : mineOf(me).map(function (x) { return plain(x.l); });
    var hitl = src.filter(function (t) { return re ? re.test(t) : t.indexOf(FIND[w]) >= 0; })[0]; if (!hitl) return '';
    var parts = hitl.match(/[^.?!:]+(?:\.\d+[^.?!:]*)*[.?!:]*/g) || [hitl], one = parts.filter(function (t) { return re ? re.test(t) : t.indexOf(FIND[w]) >= 0; })[0] || hitl;
    return h(one.trim()).replace(re || FIND[w], '<b>$&</b>');
  }
  V.words = function () {
    var dk = view.deck || 'key', list = dk === 'key' ? HARD[me] : MORE[dk], i = Math.min(view.i || 0, list.length - 1), w = list[i], known = prog().words, d = W[w], n = view.said || 0; view.i = i; view.list = list;
    var ex = example(w, dk);
    frame('<div class="split w"><div><div class="tabs deck">' + [['key', 'Hard words first', 'คำยากก่อน'], [me, 'All my words', 'คำทั้งหมด'], ['judges', 'Judge words', 'คำในคำถาม']].map(function (t) { return '<button data-a="deck" data-d="' + t[0] + '" class="' + (dk === t[0] ? 'on' : '') + '">' + two(t[1], t[2]) + '</button>'; }).join('') + '</div>' +
      '<div class="wcard"><p class="wd">' + h(w) + '</p><p class="syl">' + d.s.map(function (s, k) { return '<span class="' + (k === d.x ? 'st' : '') + '">' + h(k === d.x ? s.toUpperCase() : s) + '</span>'; }).join('<i>-</i>') + '</p><p class="resp">' + two('Say: ' + d.say, d.s.length + ' พยางค์' + (d.s.length > 1 ? ' เน้นเสียงตัวใหญ่' : '')) + '</p>' + (d.tip ? '<p class="mouth">' + two(d.tip, d.tipTh) + '</p>' : '') +
      (view.open ? '<div class="mean"><p>' + h(d.m) + '</p><p class="wth" lang="th">' + h(d.th) + '</p>' + (ex ? '<p class="ex">' + ex + '</p>' : '') + '</div>' : btn('open', '', 'Turn the card', 'พลิกการ์ด', 'turn')) + '</div>' +
      '<div class="row c">' + btn('word', 'play', 'Listen', 'ฟัง') + btn('wslow', 'play', 'Slow', 'ช้า', 'ghost') + (dk === 'key' ? '<button class="btn say3" data-a="wsaid">' + dots(n, 5) + '<span>' + (n >= 5 ? two('5 times, great!', 'ครบ 5 ครั้ง เก่งมาก') : two('I said it', 'พูดแล้ว')) + '</span></button>' : btn('know', 'check', known[w] ? 'I know it: yes' : 'I know it', known[w] ? 'จำได้แล้ว' : 'ฉันจำได้', known[w] ? 'good' : 'ghost')) + '</div>' + NOVOICE + steps(i, list.length) + '</div><nav class="ix wx" aria-label="Index">' + ixHead(list.filter(function (x) { return known[x]; }).length + '/' + list.length) + '<div class="wl">' + list.map(function (x, k) { return '<button data-a="go" data-i="' + k + '" class="' + (k === i ? 'on ' : '') + (known[x] ? 'ok' : '') + '">' + h(x) + '</button>'; }).join('') + '</div></nav></div>');
  };
  function hide(line, mode) {
    return line.c.map(function (c) {
      return c.t.split(/(\*[^*]+\*|\(say[^)]*\))/).map(function (p) {
        if (/^\(say/.test(p)) return nm(h(p));
        var key = p[0] === '*', t = p.replace(/\*/g, '');
        if (mode === 0 || (mode === 1 && key)) return key ? '<b>' + h(t) + '</b>' : h(t);
        return h(t).replace(/[^\s.,:?!]+(?:\.\d+)?/g, '<u>$&</u>');
      }).join('');
    }).join(' ');
  }
  V.heart = lineView(function (x, i, list) {
    var m = view.mode || 0, show = m === 0 || view.shown, ok = prog().heart[x.id], dark = nohint && m === 2 && !show;
    frame('<div class="split tri"><div>' + (dark ? '<div class="dark">' + two('No hints. Look up and speak.', 'ไม่มีตัวช่วย มองไปข้างหน้า แล้วพูด') + '</div>' : media(x.s.n, x.l, true)) + '</div><div class="pane"><div class="tabs three">' + [['Full line', 'ทั้งประโยค'], ['Key words', 'คำสำคัญ'], ['By heart', 'ไม่ดูบท']].map(function (t, k) { return '<button data-a="mode" data-m="' + k + '" class="' + (k === m ? 'on' : '') + '">' + two((k + 1) + '. ' + t[0], t[1]) + '</button>'; }).join('') + '</div><p class="say blank">' + hide(x.l, show ? 0 : m) + '</p>' + (dark ? '' : th(x.l.th, 'big') + cue(x.l)) +
      '<div class="row">' + (m === 0 ? btn('play', 'play', 'Listen', 'ฟัง') + btn('m1', '', 'Hide some words', 'ซ่อนบางคำ', 'ghost') : show ? btn('gotit', 'check', m === 2 ? (ok ? 'Learned' : 'I said it right') : 'Now by heart', m === 2 ? (ok ? 'จำได้แล้ว' : 'ฉันพูดถูก') : 'ลองไม่ดูบท', 'good') + btn('again', '', 'Try again', 'ลองอีกครั้ง', 'ghost') : btn('check', 'check', 'Say it, then check', 'พูดก่อน แล้วตรวจ')) + STOP + '</div>' + (m === 2 ? '<button class="swt" data-a="nohint" role="switch" aria-checked="' + nohint + '"><i></i><span>' + two('Hide all hints', 'ซ่อนตัวช่วยทั้งหมด') + '</span></button>' : '') + NOVOICE + steps(i, list.length) + '</div>' + index(list, i, prog().heart, dark) + '</div>');
  });
  function spots(l) { return poster && !l.paper ? l.po : l; }
  V.point = function () {
    var list = mineOf(me).filter(function (x) { return x.l.pt; }), i = Math.min(view.i || 0, list.length - 1), x = list[i], r = view.res, k = view.step || 0, sp = spots(x.l), n = sp.pt.length, end = r === 'yes' || r === 'no'; view.i = i; view.list = list;
    var pt = end ? sp.pt : k ? sp.pt.slice(0, k) : null, big = poster && !x.l.paper;
    var line = '<p class="eye">' + (n > 1 ? two('Tap ' + n + ' places, in the right order.', 'แตะ ' + n + ' จุด ตามลำดับ') : two(poster ? 'Tap where you point on the poster.' : 'Tap where you point on the slide.', 'แตะจุดที่ต้องชี้')) + '</p><p class="say">' + full(x.l) + '</p>' + th(x.l.th, 'big');
    frame('<div class="split tri pt"><div><div class="phl">' + line + '</div>' + (big ? zoomer(x.l, pt, true) : poster ? media(x.s.n, x.l, end, true) : slide(x.s.n, pt, true)) + '</div><div class="pane"><div class="lal">' + line + '</div>' +
      '<div class="res ' + (r || '') + '" aria-live="polite">' + (r === 'yes' ? '<b>' + (n > 1 ? two('Yes, all ' + n + ' places!', 'ใช่เลย ถูกทั้ง ' + n + ' จุด') : two('Yes, that is the spot!', 'ใช่เลย ถูกต้อง')) + '</b>' : r === 'part' ? '<b>' + two('Yes! ' + k + ' of ' + n + '. Now tap the next place.', 'ใช่ ' + k + ' จาก ' + n + ' แตะจุดต่อไป') + '</b>' : r === 'no' ? '<b>' + (n > 1 ? two('Not there. Look at number ' + (k + 1) + '.', 'ยังไม่ใช่ ดูหมายเลข ' + (k + 1)) : two('Not there. Look at the orange spot.', 'ยังไม่ใช่ ดูจุดสีส้ม')) + '</b>' : '') + (end ? '<span>' + h(cueEn(x.l)) + th(cueTh(x.l)) + '</span>' : '') + '</div>' +
      '<div class="row">' + btn('play', 'play', 'Listen', 'ฟัง') + (end ? btn('again', '', 'Try again', 'ลองอีกครั้ง', 'ghost') : '') + STOP + '</div>' + NOVOICE + steps(i, list.length) + '</div>' + index(list, i, prog().point) + '</div>');
    if (big) zoomTo(end ? sp.pt[Math.min(k, n - 1)] : null);
  };
  V.judges = function () {
    var i = view.i || 0, q = T.qa[i], open = view.open, k = prog().judge, N1 = T.qa.filter(function (x) { return !x.x; }).length; view.list = T.qa; view.i = i;
    frame('<div class="split j"><div class="stage"><p class="eye">' + (view.quiz ? two('Surprise question', 'สุ่มคำถาม') : i < N1 ? two('Question ' + (i + 1) + ' of ' + N1 + ': learn these first', 'ฝึก ' + N1 + ' ข้อนี้ก่อน') : two('Extra question ' + (i + 1 - N1) + ' of ' + (T.qa.length - N1), 'คำถามเพิ่มเติม')) + '</p><p class="q">' + h(q.q) + '</p>' + th(q.qTh, 'big') +
      (open ? '<div class="ans"><p>' + h(q.a) + '</p>' + th(q.aTh, 'big') + (q.work ? '<p class="work">' + q.work.map(function (w) { return '<span>' + math(w) + '</span>'; }).join('') + '</p>' : '') + '</div>' + (q.slide ? '<details><summary>' + two('Show slide ' + q.slide, 'ดูสไลด์ ' + q.slide) + '</summary>' + slide(q.slide) + '</details>' : '') : view.quiz ? '<p class="think"><b id="tk">10</b><span>' + two('Think, then answer out loud', 'คิดก่อน แล้วตอบออกเสียง') + '</span></p>' : '') +
      '<div class="row">' + (open ? btn('playa', 'play', 'Hear the answer', 'ฟังคำตอบ') + btn('knew', 'check', 'I can answer it', 'ฉันตอบได้', k[i] ? 'good' : 'ghost') : btn('open', '', 'Show the answer', 'ดูคำตอบ') + btn('playq', 'play', 'Hear the question', 'ฟังคำถาม', 'ghost')) + STOP + '</div>' + NOVOICE + '<div class="steps"><button class="btn ghost" data-a="prev" ' + (i ? '' : 'disabled') + '>' + ic('back') + '<span>' + two('Back', 'ก่อนหน้า') + '</span></button>' + btn('rand', 'dice', 'Surprise me', 'สุ่มคำถาม', 'ghost') + (i < T.qa.length - 1 ? '<button class="btn" data-a="next"><span>' + two('Next', 'ต่อไป') + '</span>' + ic('next') + '</button>' : onward()) + '</div></div>' +
      '<nav class="ix ql" aria-label="Index">' + ixHead(Object.keys(k).length + '/' + T.qa.length) + [0, N1].map(function (from, g) {
        var to = g ? T.qa.length : N1, open = i >= from && i < to, list = T.qa.slice(from, to), ok = list.filter(function (_, n) { return k[from + n]; }).length;
        return '<button class="grp" data-a="go" data-i="' + (open ? i : from) + '" aria-expanded="' + open + '"><span>' + (g ? two('Extra questions', 'เพิ่มเติม') : two('Learn first', 'ฝึกก่อน')) + '</span><em>' + ok + '/' + list.length + '</em></button>' + (open ? list.map(function (x, n) { n += from; return '<button data-a="go" data-i="' + n + '" class="' + (n === i ? 'on ' : '') + (k[n] ? 'ok' : '') + '"><i>' + (n + 1) + '</i>' + h(x.q) + '</button>'; }).join('') : ''); }).join('') + '</nav></div>');
    if (view.quiz && !open) { var n = 10; (function tick() { later(function () { n--; var e = document.getElementById('tk'); if (!e) return; e.textContent = n; L.touch(); if (n > 0) tick(); }, 1000); })(); }
  };

  /* ---------- the timer ---------- */
  function myTimes() { return L.get('times_' + me, []); }
  function el() { return (run.ms + (run.on ? Date.now() - run.from : 0)) / 1000; }
  function bank() { var now = Date.now(), d = now - run.from; run.ms += d; run.per[run.i] += d; run.from = now; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function introMs() { return run.mode === 'team' ? run.per[0] + (run.on && run.i === 0 ? Date.now() - run.from : 0) : 0; }
  function newRun(mode, notes) { var ls = T.slides.filter(function (s) { return mode === 'team' || s.who === me; }); run = { k: me, mode: mode, list: ls, i: 0, ln: 0, ms: 0, per: ls.map(function () { return 0; }), on: false, fin: false, notes: notes == null ? 2 : notes }; }
  /* a run is never lost by leaving the page: it pauses and waits here */
  function runKey() { return 'run_' + run.k + '_' + run.mode; }
  function stash() { if (!run) return; if (run.fin || !run.ms && !run.on) { L.drop(runKey()); return; } var d = run.on ? Date.now() - run.from : 0, per = run.per.slice(); per[run.i] += d; L.set(runKey(), { i: run.i, ln: run.ln, ms: run.ms + d, per: per, notes: run.notes, at: Date.now() }); }
  function halt() { if (!run) return; clearInterval(run.t); if (run.on) { bank(); run.on = false; run.back = true; } stash(); }
  function openRun(mode) { newRun(mode); var s = L.get(runKey(), null); if (s && Date.now() - s.at < 6 * 3600000 && s.per.length === run.per.length && s.ms > 0) { run.i = s.i; run.ln = s.ln; run.ms = s.ms; run.per = s.per; run.notes = s.notes; run.back = true; } }
  function talkSecs() { return Math.max(0, el() - introMs() / 1000); }
  function goal() { return sum(run.list.map(function (s) { return s.sec; })); }
  function pace() {
    if (!run.on && run.back) return ['Paused at ' + clock(Math.floor(run.mode === 'team' ? talkSecs() : el())) + '. Press Go on when you are ready.', 'หยุดไว้ก่อน กด Go on เมื่อพร้อม'];
    if (run.on && run.mode === 'team') { var q = talkSecs(); if (run.i === 0) return ['Introduction: this time is not counted.', 'แนะนำตัว ยังไม่นับเวลา']; if (q < 5) return ['The project clock starts now.', 'เริ่มนับเวลาโครงงานแล้ว']; if (q > 300) return ['Over 5:00. Finish now.', 'เกิน 5:00 แล้ว จบเลย']; if (q >= 270) return ['Almost 5:00. Finish soon.', 'ใกล้ 5:00 แล้ว รีบจบ']; if (q >= 180 && q < 188) return ['3:00. You are in the safe time now.', 'ถึง 3:00 แล้ว อยู่ในเวลาที่กำหนด']; }
    var p0 = sum(run.list.slice(0, run.i).map(function (s) { return s.sec; })), p1 = p0 + run.list[run.i].sec, t = el();
    return !run.on ? ['', ''] : t > p1 + 5 ? ['A little slow. Move on when this slide is finished.', 'ช้าไปนิด พูดจบสไลด์นี้แล้วไปต่อ'] : t < p0 - 6 ? ['A little fast. Breathe and pause.', 'เร็วไปนิด หายใจและหยุดบ้าง'] : ['Good pace', 'จังหวะดี'];
  }
  function clockHTML() {
    if (run.mode === 'solo') return '<b>' + clock(Math.floor(el())) + '</b><span>' + two('goal ' + clock(goal()), 'เป้าหมาย ' + clock(goal())) + '</span>';
    var talk = talkSecs();
    return '<b>' + clock(Math.floor(talk)) + '</b><span>' + two('project time, goal 3 to 5 min', 'เวลาโครงงาน 3 ถึง 5 นาที') + '</span><small class="fullt">' + two('Full time with the introduction: ' + clock(Math.floor(el())), 'รวมแนะนำตัว ' + clock(Math.floor(el()))) + '</small>';
  }
  function barHTML() {
    if (run.mode === 'team') { var q = talkSecs(), m = Math.max(330, q), x = function (v) { return (v / m * 100).toFixed(1) + '%'; }; return '<div class="tb tz"><i style="width:' + x(q) + '"></i><s style="left:' + x(180) + '"><em>3:00</em></s><s style="left:' + x(300) + '"><em>5:00</em></s></div>'; }
    var g = goal(), t = el(), acc = 0, mx = Math.max(g * 1.15, t);
    return '<div class="tb"><i style="width:' + Math.min(100, t / mx * 100).toFixed(1) + '%"></i>' + run.list.map(function (s, k) { acc += s.sec; return '<s style="left:' + (acc / mx * 100).toFixed(1) + '%"><em>' + s.n + '</em></s>'; }).join('') + '</div>';
  }
  function tick() { clearInterval(run.t); run.t = setInterval(function () { var e = document.getElementById('ck'); if (!e) return; e.innerHTML = clockHTML(); document.getElementById('tbb').innerHTML = barHTML(); var p = pace(); document.getElementById('pc').innerHTML = p[0] ? two(p[0], p[1]) : ''; if (!(++run.n % 10)) stash(); }, 500); run.n = 0; }
  function finish() {
    bank(); run.on = false; run.fin = true; clearInterval(run.t); stash(); did('run', 1);
    var secs = Math.round(run.ms / 1000), talk = Math.round((run.ms - (run.mode === 'team' ? run.per[0] : 0)) / 1000); run.secs = secs; run.talk = talk;
    var key = (run.mode === 'solo' ? 'times_' : 'team_') + me, a = L.get(key, []); a.push({ d: L.bkk(), s: run.mode === 'solo' ? secs : talk }); L.set(key, a.slice(-30));
  }
  function present(mode) {
    return function () {
      if (!run || run.mode !== mode || run.k !== me) openRun(mode);
      if (run.fin) return result();
      var s = run.list[run.i], nx = run.list[run.i + 1], change = nx && nx.who !== s.who, l = s.lines[Math.min(run.ln, s.lines.length - 1)], p = pace();
      frame('<div class="split r me-' + s.who + '"><div>' + media(s.n, l, run.notes > 0) + '</div><div class="pane"><div class="rtop">' + (mode === 'team' ? '<span class="who">' + KIDS[s.who].n + '</span>' : '') + '<div id="ck" class="ck">' + clockHTML() + '</div></div><div id="tbb">' + barHTML() + '</div><p id="pc" class="pc">' + (p[0] ? two(p[0], p[1]) : '') + '</p>' +
        '<div class="row main">' + (run.on ? '<button class="btn go" data-a="rnext"><span>' + (nx ? two('Next slide', 'สไลด์ต่อไป') : two('Finish', 'จบ')) + '</span>' + ic('next') + '</button>' + btn('pause', '', 'Pause', 'หยุดพัก', 'ghost') : btn('start', 'play', run.ms ? 'Go on' : 'Start', run.ms ? 'ไปต่อ' : 'เริ่มจับเวลา', 'go')) + (run.ms || run.on ? btn('restart', '', run.sure ? 'Tap again to start over' : 'Start again', run.sure ? 'แตะอีกครั้งเพื่อเริ่มใหม่' : 'เริ่มใหม่', 'ghost') : '') + (!run.ms && !run.on ? pdf('ghost sml') : '') + '</div>' +
        '<div class="tabs three">' + [['No notes', 'ไม่ดูบท'], ['Key words', 'คำสำคัญ'], ['Full script', 'บทเต็ม']].map(function (t, k) { return '<button data-a="notes" data-m="' + k + '" class="' + (run.notes === k ? 'on' : '') + '">' + two(t[0], t[1]) + '</button>'; }).join('') + '</div><p class="eye">Slide ' + s.n + ': ' + h(s.en) + '</p><div class="notes">' + (run.notes ? s.lines.map(function (x, k) { return '<button data-a="ln" data-i="' + k + '" class="' + (x === l ? 'on' : '') + '">' + (run.notes === 2 ? full(x) : (x.c.map(function (c) { return c.t; }).join(' ').match(/\*[^*]+\*/g) || []).map(function (w) { return '<b>' + h(w.replace(/\*/g, '')) + '</b>'; }).join(' · ')) + '<small><b>Do:</b> ' + h(thai ? cueTh(x) : cueEn(x)) + '</small></button>'; }).join('') : '<p class="non">' + two('Look at the judges, not at the page.', 'มองกรรมการ ไม่ใช่มองหน้าจอ') + '</p>') + '</div>' +
        '<p class="nx">' + (nx ? (change ? '<b>' + two('Next speaker: ' + KIDS[nx.who].n, 'คนต่อไป ' + KIDS[nx.who].n) + '</b>' : two('Next: ' + nx.en, 'ต่อไป ' + nx.th)) : mode === 'team' ? two('Last slide. All three stand together.', 'สไลด์สุดท้าย ยืนด้วยกันทั้ง 3 คน') : two('This is your last slide.', 'สไลด์สุดท้ายของเธอ')) + '</p></div></div>', 'pres');
    };
  }
  V.solo = present('solo'); V.team = present('team');
  function result() {
    var t = run.mode === 'solo' ? run.secs : run.talk, g = goal(), d = t - g, good, msg;
    if (run.mode === 'solo') { good = Math.abs(d) <= 10; msg = good ? ['On target. Great work!', 'ตรงเป้าหมาย เก่งมาก'] : d > 0 ? [clock(d) + ' over your goal. Try it again with shorter stops.', 'เกินเป้าหมาย ' + clock(d) + ' ลองอีกครั้ง หยุดให้สั้นลง'] : [clock(-d) + ' under your goal. Was every word clear? Add your pauses.', 'เร็วกว่าเป้าหมาย ' + clock(-d) + ' พูดชัดทุกคำไหม อย่าลืมหยุด']; }
    else { good = t >= 180 && t <= 300; msg = good ? ['Good: inside 3 to 5 minutes.', 'ดีมาก อยู่ใน 3 ถึง 5 นาที'] : t < 180 ? ['Too short. The project part must be 3 to 5 minutes. Slow down and pause.', 'สั้นเกินไป ส่วนโครงงานต้องใช้ 3 ถึง 5 นาที พูดช้าลงและหยุดบ้าง'] : ['Too long. The project part must be 3 to 5 minutes. Keep the stops short.', 'นานเกินไป ส่วนโครงงานต้องใช้ 3 ถึง 5 นาที หยุดให้สั้นลง']; }
    var rows = run.mode === 'solo' ? run.list.map(function (s, k) { return ['Slide ' + s.n + ': ' + s.en, run.per[k], s.sec]; }) : Object.keys(KIDS).map(function (k) { return [KIDS[k].n, sum(run.per.filter(function (_, i) { return run.list[i].who === k; })), T.secs[k]]; });
    var past = myTimes();
    frame('<div class="fin"><div><p class="eye">' + (run.mode === 'solo' ? two('Your time', 'เวลาของเธอ') : two('Project time', 'เวลาโครงงาน')) + '</p><p class="bigt">' + clock(t) + '</p><p class="verd ' + (good ? 'yes' : '') + '">' + two(msg[0], msg[1]) + '</p>' + (run.mode === 'team' ? '<p class="sm">' + two('The judges start the clock when the project part begins, after the introduction. With the introduction: ' + clock(run.secs) + '.', 'กรรมการเริ่มจับเวลาเมื่อเริ่มส่วนโครงงาน หลังแนะนำตัว รวมแนะนำตัว ' + clock(run.secs)) + '</p>' : '') + '<div class="row">' + btn('restart', 'run', 'Do it again', 'ซ้อมอีกครั้ง') + onward() + '</div></div>' +
      '<div><table><tr><th></th><th>' + two('You', 'เวลาจริง') + '</th><th>' + two('Goal', 'เป้าหมาย') + '</th></tr>' + rows.map(function (r) { return '<tr><td>' + h(r[0]) + '</td><td>' + clock(Math.round(r[1] / 1000)) + '</td><td>' + clock(r[2]) + '</td></tr>'; }).join('') + '</table>' +
      (run.mode === 'solo' ? '<h2>' + two('My times', 'เวลาของฉัน') + '</h2><ul class="past">' + past.slice(-6).reverse().map(function (x) { return '<li><span>' + nice(x.d) + '</span><b>' + clock(x.s) + '</b></li>'; }).join('') + '</ul>' : '') + '</div></div>');
  }
  V.read = function () {
    frame('<div class="read"><div class="dlp">' + pdf('ghost sml') + '</div>' + T.slides.map(function (s) {
      return '<article class="me-' + s.who + '"><div><img src="slides/' + s.n + '.jpg?v=3" loading="lazy" width="1440" height="810" alt="Slide ' + s.n + '"></div><div><h2><span class="who">' + KIDS[s.who].n + '</span> ' + s.n + '. ' + h(s.en) + '</h2>' + s.lines.map(function (l) { return '<p>' + full(l) + th(l.th) + '</p>'; }).join('') + '</div></article>'; }).join('') + '</div>');
  };

  function nice(at) { var d = new Date(at.replace(' ', 'T') + ':00Z'); return isNaN(d) ? at : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }) + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }); }

  /* ---------- moving around ---------- */
  function route() {
    clearAll();
    var p = location.hash.replace(/^#\/?/, '').split('/');
    if (KIDS[p[0]]) {
      me = p[0]; L.who(me);
      var s = p[1] || 'kid'; if (s !== 'kid' && (!V[s] || !TAB[s] || (s === 'title' && me !== 'dodo'))) s = 'kid';
      if (!view || view.s !== s || view.k !== me) { view = { s: s, k: me, i: s === 'kid' ? 0 : resume(s) }; run = null; }
      V[s](); keep(); window.scrollTo(0, 0); return;
    }
    view = null; run = null; L.who(null); V.home();
    window.scrollTo(0, 0);
  }
  function redraw() { timers.forEach(clearTimeout); timers = []; hush(); if (view) V[view.s](); else route(); }
  function cur() { return view.list[view.i]; }
  function go(i) { view.i = Math.max(0, Math.min(view.list.length - 1, i)); view.open = view.shown = view.quiz = false; view.res = view.sc = null; view.said = view.step = 0; redraw(); keep(); }
  function light(k) { app.querySelectorAll('.ch').forEach(function (e) { e.classList.toggle('now', +e.dataset.k === k); }); }
  var A = {
    thai: function () { thai = !thai; L.set('thai', thai); redraw(); },
    poster: function (e) { poster = e.dataset.p === '1'; L.set('poster', poster); view.res = view.sc = null; view.step = 0; redraw(); },
    nohint: function () { nohint = !nohint; L.set('nohint', nohint); redraw(); },
    zoom: function (e) { var d = +e.dataset.z, z = document.getElementById('zm'), k = z.firstChild.offsetWidth / 1300, cx = (z.scrollLeft + z.clientWidth / 2) / k, cy = (z.scrollTop + z.clientHeight / 2) / k, fit = Math.min(100, z.clientHeight / 1.5 / z.clientWidth * 100); zoom = d ? Math.max(fit, Math.min(340, zoom * (d > 0 ? 1.4 : 1 / 1.4))) : fit; view.sc = null; redraw(); zoomTo({ b: [cx, cy, 0, 0] }); },
    prev: function () { go(view.i - 1); }, next: function () { go(view.i + 1); }, go: function (e) { go(+e.dataset.i); },
    play: function () { speak(cur().l.c, 0.92, light); }, slow: function () { speak(cur().l.c, 0.62, light); }, stop: function () { hush(); },
    tplay: function () { var x = TS[view.i]; speak(/^[FH]/.test(x[0]) ? FT : [{ t: x[0], a: 'flat', p: 0 }], x[1]); },
    tsaid: function () { view.said = (view.said || 0) + 1; if (view.said >= 3) { mark('title', view.i); if (view.i < TS.length - 1) { go(view.i + 1); return; } } redraw(); },
    tright: function () { mark('title', view.i); if (view.i < TS.length - 1) go(view.i + 1); else { did('title', 1); location.hash = '#/' + me + '/words'; } },
    said: function () { view.said = (view.said || 0) >= 3 ? 1 : (view.said || 0) + 1; if (view.said === 3) { mark('say', cur().id); did('voice', cur().id); } redraw(); },
    ix: function (e) { e.setAttribute('aria-expanded', app.classList.toggle('ixo')); },
    act: function (e) { view.said = +e.dataset.n; if (view.said === 2) { mark('act', cur().id); did('act', cur().id); } redraw(); },
    wsaid: function () { view.said = (view.said || 0) >= 5 ? 1 : (view.said || 0) + 1; if (view.said === 5) { mark('words', cur()); did('words', cur()); } redraw(); },
    open: function () { view.open = true; redraw(); },
    deck: function (e) { view.deck = e.dataset.d; go(0); },
    word: function () { speak([{ t: cur(), a: 'down', p: 0 }], 0.85); }, wslow: function () { speak([{ t: cur(), a: 'down', p: 0 }], 0.5); },
    know: function () { var on = !prog().words[cur()]; mark('words', cur(), on); if (on) did('words', cur()); redraw(); },
    mode: function (e) { view.mode = +e.dataset.m; view.shown = false; redraw(); }, m1: function () { view.mode = 1; view.shown = false; redraw(); },
    check: function () { view.shown = true; redraw(); }, again: function () { view.shown = false; view.res = null; view.step = 0; redraw(); },
    gotit: function () { if (view.mode === 1) { view.mode = 2; view.shown = false; redraw(); return; } mark('heart', cur().id); did('heart', cur().id); if (view.i < view.list.length - 1) go(view.i + 1); else redraw(); },
    playq: function () { speak([{ t: T.qa[view.i].q, a: 'flat', p: 0 }], 0.9); }, playa: function () { speak((T.qa[view.i].a.match(/[^.!?]+(?:\.\d+[^.!?]*)*[.!?]*/g) || []).map(function (t) { return { t: t.trim(), a: 'down', p: 1 }; }), 0.88); },
    knew: function () { mark('judge', view.i); did('judges', view.i); redraw(); },
    rand: function () { var k = prog().judge, N = T.qa.filter(function (x) { return !x.x; }).length, all = T.qa.slice(0, N).every(function (_, i) { return k[i]; }), n; do { n = Math.floor(Math.random() * (all ? T.qa.length : N)); } while (n === view.i); go(n); view.quiz = true; redraw(); },
    notes: function (e) { run.notes = +e.dataset.m; redraw(); }, ln: function (e) { run.ln = +e.dataset.i; redraw(); },
    start: function () { run.from = Date.now(); run.on = true; run.sure = run.back = false; tick(); redraw(); }, pause: function () { halt(); run.sure = false; redraw(); },
    rnext: function () { run.sure = false; if (run.i < run.list.length - 1) { bank(); run.i++; run.ln = 0; } else finish(); redraw(); window.scrollTo(0, 0); },
    restart: function () { if (!run.fin && !run.sure && el() > 10) { run.sure = true; redraw(); return; } clearInterval(run.t); newRun(run.mode, run.notes); stash(); redraw(); }
  };
  app.addEventListener('click', function (e) {
    var t = e.target.closest('[data-a]');
    if (t) { A[t.dataset.a](t); return; }
    var s = e.target.closest('[data-tap]');
    if (s && view.res !== 'yes' && view.res !== 'no') {
      var b = s.getBoundingClientRect(), vb = s.dataset.tap.split(' ').map(Number), k = vb[2] / b.width, x = vb[0] + (e.clientX - b.left) * k, y = vb[1] + (e.clientY - b.top) * k;
      var sp = spots(cur().l), n = sp.pt.length, at = view.step || 0, pts = n > 1 ? [sp.pt[at]] : sp.pt.concat(sp.alt || []);
      var ok = pts.some(function (r) { return hit(r, x, y, 13 * k); });
      if (ok && n > 1 && !hit(sp.pt[at], x, y, 0) && sp.pt.some(function (r, q) { return q !== at && hit(r, x, y, 0); })) ok = false;
      if (ok) view.step = at + 1;
      view.res = !ok ? 'no' : view.step < n ? 'part' : 'yes'; if (view.res === 'yes') { mark('point', cur().id); did('point', cur().id); } redraw();
    }
  });
  document.addEventListener('keydown', function (e) { if ((e.key === 'ArrowRight' || e.key === 'PageDown') && view && run && run.on) { e.preventDefault(); A.rnext(); } });
  /* the screen goes off or another app opens: the run pauses */
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && run && run.on) { halt(); redraw(); } });
  window.addEventListener('pagehide', function () { if (run && run.on) { halt(); redraw(); } });
  window.addEventListener('hashchange', route);
  route();
})();
