/* Seasonal theme (11 Dec 2026): Christmas 1-30 Dec, New Year 31 Dec-15 Jan. Only the look changes.
   Test: add ?season=xmas or ?season=ny or ?season=off to any page address. */
(function () {
  var h = document.documentElement, d = new Date(), m = d.getMonth() + 1, n = d.getDate();
  var q = (location.search.match(/[?&]season=(\w+)/) || [])[1];
  var s = q || ((m === 12 && n <= 30) ? 'xmas' : ((m === 12 && n === 31) || (m === 1 && n <= 15)) ? 'ny' : 'off');
  h.classList.add('s-maths');
  if (s === 'xmas' || s === 'ny') h.classList.add('season-' + s);
  var u = (location.search.match(/[?&]u=(\w+)/) || [])[1]; if (u) h.setAttribute('data-u', u);
  if (s === 'off') return;
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.body, snow = document.createElement('div');
    snow.className = 'fest-snow'; snow.setAttribute('aria-hidden', 'true'); b.insertBefore(snow, b.firstChild);
    var top = document.querySelector('.topbar');
    if (top && top.parentNode) {
      var g = document.createElement('div'); g.className = 'fest-greet';
      var en = s === 'xmas' ? 'Merry Christmas! Let us count the presents' : 'Happy New Year 2027! Let us make it a great year';
      var th = s === 'xmas' ? 'สุขสันต์วันคริสต์มาส' : 'สวัสดีปีใหม่ 2027';
      g.innerHTML = '<img src="img/season/' + (s === 'xmas' ? 'christmas_tree' : 'fireworks') + '.webp" alt="" width="28" height="28"> <b>' + en + '</b> <span lang="th">' + th + '</span> <img src="img/season/' + (s === 'xmas' ? 'snowman' : 'party_popper') + '.webp" alt="" width="28" height="28">';
      top.parentNode.insertBefore(g, top.nextSibling);
    }
  });
})();
