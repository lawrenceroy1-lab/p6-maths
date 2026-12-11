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
      var Q = [["Mistakes help me learn.", "ความผิดพลาดช่วยให้ฉันได้เรียนรู้"], ["Small steps every day make big progress.", "ก้าวเล็กๆ ทุกวัน พาไปสู่ความก้าวหน้าที่ยิ่งใหญ่"], ["Read the question slowly, then think.", "อ่านโจทย์ช้าๆ แล้วคิดให้ดี"], ["I can't do it yet, but I'm learning.", "ฉันยังทำไม่ได้ แต่ฉันกำลังเรียนรู้"], ["Practice makes progress.", "การฝึกฝนทำให้เราเก่งขึ้น"], ["Be brave and ask questions.", "กล้าที่จะถามคำถาม"], ["Keep trying, never give up.", "พยายามต่อไป อย่ายอมแพ้"], ["Every expert was once a beginner.", "ผู้เชี่ยวชาญทุกคนเคยเป็นมือใหม่มาก่อน"], ["Be kind, work hard, have fun.", "มีน้ำใจ ตั้งใจ และสนุกกับการเรียน"], ["Believe in yourself.", "เชื่อมั่นในตัวเอง"]];
      var q = Q[Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000 + 0.5) % 10];
      var g = document.createElement('div'); g.className = 'fest-greet';
      var en = s === 'xmas' ? 'Merry Christmas, P.6! \uD83C\uDF84 Wishing you a season full of joy, kindness and learning.' : 'Happy New Year 2027! \u2728 A new year, a new chance to grow.';
      var th = s === 'xmas' ? 'สุขสันต์วันคริสต์มาส ป.6! \uD83C\uDF84 ขอให้เทศกาลนี้เต็มไปด้วยความสุข ความใจดี และการเรียนรู้' : 'สวัสดีปีใหม่ 2570! \u2728 ปีใหม่ โอกาสใหม่ในการเติบโต';
      g.innerHTML = '<div class="fg-main"><b>' + en + '</b><span lang="th">' + th + '</span></div><div class="fg-quote"><span class="fg-label">Quote of the day</span> <b>\u201C' + q[0] + '\u201D</b> <span lang="th">' + q[1] + '</span></div>';
      top.parentNode.insertBefore(g, top.nextSibling);
    }
  });
})();
