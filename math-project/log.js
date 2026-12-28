/* Practice notes for the three speakers. They stay in this browser: nothing is sent anywhere and nothing is read from anywhere.
   Only active time counts: the page must be on screen and used in the last 90 seconds. */
(function () {
  var IDLE = 90000, mem = {}, who = null, last = Date.now(), secs = 0;
  function get(k, d) { try { var v = localStorage.getItem('neip_' + k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } }
  function set(k, v) { mem[k] = v; try { localStorage.setItem('neip_' + k, JSON.stringify(v)); } catch (e) { } }
  function drop(k) { delete mem[k]; try { localStorage.removeItem('neip_' + k); } catch (e) { } }
  ['queue', 'pend', 'visit', 'teacher'].forEach(drop);   /* left over from the first version */
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  /* Chiang Mai time, whatever the device is set to */
  function bkk(ms) { var d = new Date((ms || Date.now()) + 7 * 3600000); return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()) + ' ' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()); }
  function touch() { last = Date.now(); }
  ['pointerdown', 'keydown', 'touchstart', 'wheel', 'mousemove', 'scroll'].forEach(function (e) { window.addEventListener(e, touch, { passive: true, capture: true }); });
  function save() { if (who && secs) { var m = get('mins_' + who, {}), d = bkk().slice(0, 10); m[d] = (m[d] || 0) + secs; set('mins_' + who, m); } secs = 0; }
  setInterval(function () { if (who && document.visibilityState === 'visible' && Date.now() - last < IDLE && ++secs >= 10) save(); }, 1000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') save(); else touch(); });
  window.addEventListener('pagehide', save);
  window.LOG = { who: function (k) { if (k !== who) { save(); who = k; } touch(); }, days: function (k) { if (k === who) save(); return get('mins_' + k, {}); }, touch: touch, get: get, set: set, drop: drop, bkk: bkk };
})();
