/* 3D icons (11 Dec 2026): swaps the emoji at the start of menu items, tiles, titles and buttons
   for polished 3D pictures (Microsoft Fluent Emoji 3D, MIT licence) so the site looks the same
   and pretty on every device. Text stays as it is for reading aloud (alt = the emoji). */
(function () {
  var M = {"🔷":"1f537","🟠":"1f7e0","🔬": "1f52c", "✅": "2705", "🎯": "1f3af", "✂️": "2702-fe0f", "✂": "2702-fe0f", "🔁": "1f501", "🔄": "1f504", "❌": "274c", "✏️": "270f-fe0f", "✏": "270f-fe0f", "📖": "1f4d6", "🎉": "1f389", "🏆": "1f3c6", "👎": "1f44e", "🙋": "1f64b", "👥": "1f465", "🎮": "1f3ae", "🧠": "1f9e0", "⚡": "26a1", "👍": "1f44d", "👀": "1f440", "📐": "1f4d0", "📏": "1f4cf", "🔍": "1f50d", "➗": "2797", "✨": "2728", "✖️": "2716-fe0f", "✖": "2716-fe0f", "🔺": "1f53a", "➖": "2796", "🌈": "1f308", "🏷️": "1f3f7-fe0f", "🏷": "1f3f7-fe0f", "🍕": "1f355", "🧭": "1f9ed", "✌️": "270c-fe0f", "✌": "270c-fe0f", "🎨": "1f3a8", "📘": "1f4d8", "🔒": "1f512", "👩‍🏫": "1f469-200d-1f3eb", "📝": "1f4dd", "🚀": "1f680", "👋": "1f44b", "🤔": "1f914", "💡": "1f4a1", "💾": "1f4be", "⭐": "2b50", "🔎": "1f50e", "🌟": "1f31f", "📱": "1f4f1", "🧊": "1f9ca", "📋": "1f4cb", "🖨️": "1f5a8-fe0f", "🖨": "1f5a8-fe0f", "📚": "1f4da", "✋": "270b", "📍": "1f4cd", "🍦": "1f366", "🔢": "1f522", "📦": "1f4e6", "🧃": "1f9c3", "🎲": "1f3b2", "🖍️": "1f58d-fe0f", "🖍": "1f58d-fe0f", "🧹": "1f9f9", "🧽": "1f9fd", "⚠️": "26a0-fe0f", "⚠": "26a0-fe0f", "🙈": "1f648", "🧩": "1f9e9", "⏱️": "23f1-fe0f", "⏱": "23f1-fe0f", "💪": "1f4aa", "⏰": "23f0", "📌": "1f4cc", "🏁": "1f3c1", "🟩": "1f7e9", "🏅": "1f3c5", "🔥": "1f525", "🥤": "1f964", "🏠": "1f3e0", "🟡": "1f7e1", "💧": "1f4a7", "🟫": "1f7eb", "🪨": "1faa8", "🐟": "1f41f", "📊": "1f4ca", "🛑": "1f6d1", "➕": "2795", "🧮": "1f9ee", "🗳️": "1f5f3-fe0f", "🗳": "1f5f3-fe0f", "💯": "1f4af", "🚲": "1f6b2", "🌗": "1f317", "🔲": "1f532", "🤝": "1f91d", "🟠": "1f7e0", "💰": "1f4b0"};
  var KEYS = Object.keys(M).sort(function (a, b) { return b.length - a.length; });
  var BASE = 'img/fx/';
  var SEL = '.r-icon, .r-pg, .r-best, .trophy, .tab, .act, .ubtn, .bigbtn, .backbtn, .tbtn, .brand, h1, h2, h3, .panel-title, .unit-card .icon, .e, .pill, .badge, .state, summary, .unit-card h2, .pg, .linkbtn, .top-hello, .hello';
  var SKIP = '.opts, .opt, input, textarea, select, .tile, .flash, .q, .question, .quiz-q, .qtext, .guide, .slide, .stem, .fest-snow, .fest-greet, svg, canvas';
  function lead(s) {
    var t = s.replace(/^\s+/, '');
    for (var i = 0; i < KEYS.length; i++) if (t.indexOf(KEYS[i]) === 0) return KEYS[i];
    return null;
  }
  function firstText(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) { if (n.nodeValue.replace(/\s/g, '')) return n; }
    return null;
  }
  function mk(e) {
    var img = document.createElement('img');
    img.className = 'fx'; img.alt = e; img.src = BASE + M[e] + '.webp'; img.decoding = 'async'; img.draggable = false;
    img.onerror = function () { img.replaceWith(document.createTextNode(e)); };
    return img;
  }
  /* Big page titles: every emoji, also at the end ("Hi Daisy 👋"). */
  function fixAll(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false), list = [], n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      var s = t.nodeValue, out = [], buf = '', i = 0, hit = false;
      while (i < s.length) {
        var e = null;
        for (var k = 0; k < KEYS.length; k++) if (s.substr(i, KEYS[k].length) === KEYS[k]) { e = KEYS[k]; break; }
        if (e) { if (buf) out.push(document.createTextNode(buf)); buf = ''; out.push(mk(e)); i += e.length; hit = true; }
        else { buf += s[i]; i++; }
      }
      if (!hit) return;
      if (buf) out.push(document.createTextNode(buf));
      out.forEach(function (x) { t.parentNode.insertBefore(x, t); });
      t.parentNode.removeChild(t);
    });
  }
  function fix(el) {
    if (el.__fx) return; el.__fx = 1;
    if (el.tagName === 'H1' && !(el.closest && el.closest(SKIP))) return fixAll(el);
    if (el.closest && el.closest(SKIP)) return;
    var n = firstText(el); if (!n || (n.parentNode && n.parentNode.classList && n.parentNode.classList.contains('fx-done'))) return;
    var e = lead(n.nodeValue); if (!e) return;
    var i = n.nodeValue.indexOf(e);
    var img = mk(e);
    var after = n.nodeValue.slice(i + e.length);
    n.nodeValue = n.nodeValue.slice(0, i);
    n.parentNode.insertBefore(img, n.nextSibling);
    if (after) img.parentNode.insertBefore(document.createTextNode(after), img.nextSibling);
  }
  var queued = false;
  function run() { queued = false; var els = document.querySelectorAll(SEL); for (var i = 0; i < els.length; i++) fix(els[i]); }
  function later() { if (!queued) { queued = true; (window.requestAnimationFrame || setTimeout)(run); } }
  
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
  later();
})();
