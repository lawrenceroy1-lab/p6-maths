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
      var Q = [["Mistakes help me learn.", "ความผิดพลาดช่วยให้ฉันได้เรียนรู้"], ["Small steps every day make big progress.", "ก้าวเล็กๆ ทุกวัน พาไปสู่ความก้าวหน้าที่ยิ่งใหญ่"], ["Read the question slowly, then think.", "อ่านโจทย์ช้าๆ แล้วคิดให้ดี"], ["I can't do it yet, but I'm learning.", "ฉันยังทำไม่ได้ แต่ฉันกำลังเรียนรู้"], ["Practice makes progress.", "การฝึกฝนทำให้เราเก่งขึ้น"], ["Be brave and ask questions.", "กล้าที่จะถามคำถาม"], ["Keep trying, never give up.", "พยายามต่อไป อย่ายอมแพ้"], ["Every expert was once a beginner.", "ผู้เชี่ยวชาญทุกคนเคยเป็นมือใหม่มาก่อน"], ["Be kind, work hard, have fun.", "มีน้ำใจ ตั้งใจ และสนุกกับการเรียน"], ["Believe in yourself.", "เชื่อมั่นในตัวเอง"], ["Check your answer before you move on.", "ตรวจคำตอบก่อนไปข้อต่อไป"], ["Hard work beats talent when talent does not work hard.", "ความขยันชนะพรสวรรค์ เมื่อพรสวรรค์ไม่ขยัน"], ["Today is a good day to learn something new.", "วันนี้เป็นวันที่ดีที่จะเรียนรู้สิ่งใหม่"], ["Your brain grows when you work hard.", "สมองของเราเติบโตเมื่อเราตั้งใจฝึกฝน"], ["Help a friend, and you both learn more.", "ช่วยเพื่อน แล้วเราจะได้เรียนรู้มากขึ้นทั้งคู่"], ["Do your best. Your best is enough.", "ทำให้ดีที่สุด แค่นั้นก็เพียงพอแล้ว"], ["Listen first, then speak.", "ฟังก่อน แล้วค่อยพูด"], ["A good question is the start of a good answer.", "คำถามที่ดีคือจุดเริ่มต้นของคำตอบที่ดี"], ["Learning is a journey. Enjoy every step.", "การเรียนรู้คือการเดินทาง สนุกกับทุกก้าว"], ["Slow and steady wins the race.", "ช้าๆ แต่มั่นคง คือผู้ชนะ"], ["Be proud of how far you have come.", "ภูมิใจในตัวเองที่มาได้ไกลขนาดนี้"], ["A picture can help you understand.", "ภาพช่วยให้เราเข้าใจได้ง่ายขึ้น"], ["Focus on one thing at a time.", "ตั้งใจทำทีละอย่าง"], ["Smile, you can do this.", "ยิ้มไว้ เธอทำได้"], ["Great things take time.", "สิ่งที่ยิ่งใหญ่ต้องใช้เวลา"], ["Every day is a fresh start.", "ทุกวันคือการเริ่มต้นใหม่"], ["Think it, try it, check it.", "คิด ลอง แล้วตรวจสอบ"], ["Your effort matters more than your score.", "ความพยายามสำคัญกว่าคะแนน"], ["Ask for help when you need it.", "ขอความช่วยเหลือเมื่อต้องการ"], ["Learn something, then teach someone.", "เรียนรู้แล้ว ไปสอนคนอื่นต่อ"], ["Dream big, start small, keep going.", "ฝันให้ไกล เริ่มจากก้าวเล็กๆ และไปต่อ"]];  /* 31 quotes: a new one every day, no repeat for a month (25 Dec 2026) */
      var q = Q[Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 1)) / 86400000 + 0.5) % Q.length];
      var g = document.createElement('div'); g.className = 'fest-greet';
      var en = s === 'xmas' ? 'Merry Christmas, P.6! \uD83C\uDF84 Wishing you a season full of joy, kindness and learning.' : 'Happy New Year 2027! \u2728 A new year, a new chance to grow.';
      var th = s === 'xmas' ? 'สุขสันต์วันคริสต์มาส ป.6! \uD83C\uDF84 ขอให้เทศกาลนี้เต็มไปด้วยความสุข ความใจดี และการเรียนรู้' : 'สวัสดีปีใหม่ 2570! \u2728 ปีใหม่ โอกาสใหม่ในการเติบโต';
      g.innerHTML = '<div class="fg-main"><b>' + en + '</b><span lang="th">' + th + '</span></div><div class="fg-quote"><span class="fg-label">Quote of the day</span> <b>\u201C' + q[0] + '\u201D</b> <span lang="th">' + q[1] + '</span></div>';
      top.parentNode.insertBefore(g, top.nextSibling);
    }
  });
})();
