/* Activity log for the three speakers. It is separate from the Maths site: no Maths score, leaderboard or report reads it.
   Rows go to a Google Form that saves into a Google Sheet. Each row's name starts with "NEiP ".
   Only active time counts: the page must be on screen and used in the last 90 seconds. */
(function () {
  var FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSc6WJwSnM-5ur7mM0TQmpUw-jHpoSRqlWR_J484eVACiW63rQ/formResponse';
  var ENTRY = 'entry.1077997005';
  var READ = 'https://docs.google.com/spreadsheets/d/1oklMgA6bU11A9qDMghazLsHcHh89o74bjbSSlLOX6bQ/gviz/tq?tqx=out:csv&headers=1&sheet=Form%20Responses%201&tq=' +
    encodeURIComponent("select B where B contains 'NEiP '");
  var IDLE = 90000, GAP = 30 * 60000, SEND_EVERY = 240;
  var TEST = /[?&]test=1/.test(location.search) ? 'TEST ' : '';
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var mem = {};
  function get(k, d) { try { var v = localStorage.getItem('neip_' + k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } }
  function set(k, v) { mem[k] = v; try { localStorage.setItem('neip_' + k, JSON.stringify(v)); } catch (e) { } }
  function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  /* Chiang Mai time, whatever the device is set to */
  function bkk(ms) { var d = new Date((ms || Date.now()) + 7 * 3600000); return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()) + ' ' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()); }

  var who = null, part = 'Guide', last = Date.now(), flushing = false;
  function pend() { return get('pend', null); }
  function touch() { last = Date.now(); }
  ['pointerdown', 'keydown', 'touchstart', 'wheel', 'mousemove', 'scroll'].forEach(function (e) { window.addEventListener(e, touch, { passive: true, capture: true }); });

  function login(name) {
    if (who && who !== name) close();
    var old = pend(); if (old && old.name !== name) close();
    who = name; touch();
    var v = get('visit', null), now = Date.now();
    if (!v || v.name !== name || now - v.at > GAP || bkk(v.at).slice(0, 10) !== bkk(now).slice(0, 10)) {
      if (pend()) close();
      v = { name: name, id: id(), at: now };
      set('visit', v);
      queue(name, v.id, 0, {});           /* the visit itself */
      flush();
    }
  }
  /* one finished timer run */
  function time(name, mode, full, talk) {
    var v = get('visit', {}), q = get('queue', []);
    q.push([bkk(), 'NEiP ' + TEST + name, 'neip', 'Time', 0, 0, 0, 'visit=' + (v.id || '') + ';run=' + mode + ';full=' + full + ';talk=' + talk, id()]);
    set('queue', q.slice(-300)); flush();
  }
  function logout() { close(); who = null; }
  function queue(name, visit, secs, parts) {
    var q = get('queue', []);
    q.push([bkk(), 'NEiP ' + TEST + name, 'neip', secs ? 'Practice' : 'Visit', 0, 0, secs,
      'visit=' + visit + Object.keys(parts).map(function (k) { return ';' + k + '=' + parts[k]; }).join(''), id()]);
    set('queue', q.slice(-300));
  }
  /* put the time so far in the queue and send it */
  function close() {
    var p = pend();
    if (p && p.secs >= 1) queue(p.name, p.visit, p.secs, p.parts);
    set('pend', null); flush();
  }
  function flush() {
    if (local && !window.NEIP_TEST_SEND) return;
    if (flushing || navigator.onLine === false) return;
    var q = get('queue', []); if (!q.length) return;
    flushing = true;
    Promise.all(q.map(function (r) {
      var body = new URLSearchParams();
      body.append(ENTRY, r.map(function (v) { return String(v).replace(/[\t\r\n]+/g, ' '); }).join('\t'));
      return fetch(FORM, { method: 'POST', mode: 'no-cors', body: body, keepalive: true }).then(function () { return r[8]; }, function () { return null; });
    })).then(function (ok) {
      set('queue', get('queue', []).filter(function (r) { return ok.indexOf(r[8]) < 0; }));
      flushing = false;
    });
  }
  setInterval(function () {
    if (!who || document.visibilityState !== 'visible' || Date.now() - last > IDLE) return;
    var v = get('visit', null); if (!v || v.name !== who) return;
    if (Date.now() - v.at > GAP) { login(who); v = get('visit', null); }
    var p = pend() || { name: who, visit: v.id, secs: 0, parts: {} };
    p.secs++; p.parts[part] = (p.parts[part] || 0) + 1; set('pend', p);
    v.at = Date.now(); set('visit', v);
    if (p.secs >= SEND_EVERY) close();
  }, 1000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') close(); else { touch(); if (who) login(who); flush(); } });
  window.addEventListener('pagehide', close);
  window.addEventListener('online', flush);
  setInterval(flush, 60000);
  if (pend()) close(); else flush();       /* anything left from last time */

  function csv(t) {
    var rows = [], row = [], c = '', q = false;
    for (var i = 0; i < t.length; i++) { var ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true; else if (ch === ',') { row.push(c); c = ''; } else if (ch === '\n') { row.push(c); rows.push(row); row = []; c = ''; } else if (ch !== '\r') c += ch; }
    if (c || row.length) { row.push(c); rows.push(row); }
    return rows;
  }
  function read() {
    return fetch(READ + '&t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      if (/^\s*</.test(t)) throw 0;
      var seen = {}, out = [];
      csv(t).forEach(function (r) {
        var f = String(r[0] || '').split('\t'); if (f.length < 9 || seen[f[8]]) return;
        var m = f[1].match(/^NEiP (TEST )?(Dodo|Su|Tonkhaw)$/); if (!m || !!m[1] !== !!TEST) return;
        seen[f[8]] = 1;
        var o = { at: f[0], name: m[2], secs: Math.min(+f[6] || 0, SEND_EVERY + 60), parts: {}, visit: '' };
        f[7].split(';').forEach(function (x) { var i = x.indexOf('='), k = x.slice(0, i), v = x.slice(i + 1); if (k === 'visit') o.visit = v; else if (k === 'run') o.run = v; else if (k === 'full' || k === 'talk') o[k] = +v || 0; else if (k) o.parts[k] = +v || 0; });
        out.push(o);
      });
      return out;
    });
  }
  window.LOG = { login: login, time: time, logout: logout, part: function (p) { part = p; }, touch: touch, read: read, get: get, set: set, bkk: bkk, test: !!TEST, idle: function () { return Date.now() - last > IDLE; } };
})();
