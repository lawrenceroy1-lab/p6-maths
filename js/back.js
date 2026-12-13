/* Back buttons for pages that are not unit pages (leaderboard, teacher page, activity log, lessons).
   They look and work the same as the back buttons on every unit page of every T. Roy site:
   "Back to all units" always, "Back to unit" when the page belongs to one unit (?u= in the address). */
(function () {
  var top = document.getElementById("backTop"), bot = document.getElementById("backBottom");
  if (!top) return;
  var u = (location.search.match(/[?&]u=([\w-]+)/) || [])[1] || top.getAttribute("data-u") || "";
  function label(en, th) { return typeof U === "function" ? U(en, th) : en + '<span class="th" lang="th">' + th + "</span>"; }
  function bar(bottom) {
    return '<div class="backbar no-print' + (bottom ? " bottom" : "") + '">' +
      '<a class="backbtn" href="index.html#all-units">⬅ ' + label("Back to all units", "กลับไปทุกหน่วย") + "</a>" +
      (u ? '<a class="backbtn unit" href="unit.html?u=' + encodeURIComponent(u) + '">⬅ ' + label("Back to unit", "กลับหน้าบทเรียน") + "</a>" : "") +
      "</div>";
  }
  top.innerHTML = bar(false);
  if (bot) bot.innerHTML = bar(true);
})();
