// Typed answers: forgiving marking (T. Roy's rule, Dec 2026).
// Capitals never matter. Extra spaces and small spelling slips are fine. Units (cm, m², °, baht) are optional.
// Equal numbers count: 0.5 = 1/2, 1,200 = 1200, 40% = 0.4. If the answer makes sense, it is correct.
// The same file is used by every class site (Maths, English, Health, Arts), so keep it identical in each repo.

const AnswerCheck = (() => {
  const STOP = new Set(["a", "an", "the", "it", "its", "it's", "of", "to", "answer", "my", "i", "think", "and", "or"]);
  const UNIT_WORDS = new Set(["cm", "m", "mm", "km", "cm2", "m2", "km2", "mm2", "cm3", "m3", "sq", "square", "cubic", "centimetres", "centimeters",
    "centimetre", "centimeter", "metres", "meters", "metre", "meter", "units", "unit", "degrees", "degree", "deg", "baht", "litres", "liters",
    "litre", "liter", "l", "ml", "kg", "g", "grams", "seconds", "second", "sec", "s", "minutes", "minute", "min", "mins", "hours", "hour", "h",
    "days", "day", "years", "year", "percent", "per", "cent", "times", "x"]);

  // HTML to plain text, without the Thai line
  function plain(h) {
    return String(h == null ? "" : h)
      .replace(/<span class="th"[^>]*>[\s\S]*?<\/span>/g, " ")
      .replace(/<span class="math-sr">[\s\S]*?<\/span>/g, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/\s+/g, " ").trim();
  }

  // Thai digits to 0-9, "pi" to π, ² ³ to 2 3, curly quotes to straight
  function base(s) {
    return plain(s).toLowerCase()
      .replace(/[๐-๙]/g, d => String("๐๑๒๓๔๕๖๗๘๙".indexOf(d)))
      .replace(/[‘’`]/g, "'").replace(/[“”]/g, '"')
      .replace(/\bpi\b/g, "π").replace(/[²³]/g, s => s === "²" ? "2" : "3")
      .replace(/[−–—]/g, "-")
      .replace(/(^|[^a-z])(mm|cm|km|m)\^?[23]\b/g, "$1$2")             // 42 cm2 = 42 cm²
      .replace(/(\d),(?=\d{3}(?:\D|$))/g, "$1")          // 1,200 → 1200 (but "4, 11, 18" stays a list)
      .replace(/(\d) (?=\d{3}(?:\D|$))(?!\d*\s*\/)/g, "$1"); // 1 200 → 1200
  }

  const VULGAR = { "½": "1/2", "⅓": "1/3", "⅔": "2/3", "¼": "1/4", "¾": "3/4",
    "⅕": "1/5", "⅖": "2/5", "⅗": "3/5", "⅘": "4/5", "⅙": "1/6", "⅚": "5/6",
    "⅐": "1/7", "⅛": "1/8", "⅜": "3/8", "⅝": "5/8", "⅞": "7/8", "⅑": "1/9", "⅒": "1/10" };

  // Retain each sign and normalize percent on both sides. A signed mixed
  // fraction is one number: -2 1/2 is -2.5, not -2 + 1/2.
  function numbers(s) {
    const t = base(s).replace(/([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒])/g, (_, c) => " " + VULGAR[c]);
    const out = [];
    const re = /([+-]?)\s*(?:(\d+)\s+(\d+)\s*\/\s*(\d+)|(\d*\.?\d+)\s*\/\s*(\d*\.?\d+)|(\d*\.?\d+))\s*(%?)/g;
    let m;
    while ((m = re.exec(t))) {
      const raw = m[2] ? Number(m[2]) + Number(m[3]) / Number(m[4])
        : m[5] ? Number(m[5]) / Number(m[6]) : Number(m[7]);
      out.push(raw * (m[1] === "-" ? -1 : 1) / (m[8] === "%" ? 100 : 1));
    }
    return out;
  }

  const near = (a, b) => Math.abs(a - b) <= Math.max(1e-6, Math.abs(b) * 1e-6);

  // Letters-only words, units and filler words removed
  function words(s) {
    return base(s).replace(/\([^)]*\)/g, " ").replace(/∠/g, " angle ").replace(/[^a-z0-9ก-๙π' ]/g, " ")
      .split(" ").filter(w => w && !STOP.has(w) && !/^\d/.test(w));
  }
  const textWords = s => words(s).filter(w => !UNIT_WORDS.has(w));

  function lev(a, b) {
    if (a === b) return 0;
    const d = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      let prev = d[0]; d[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const tmp = d[j];
        d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = tmp;
      }
    }
    return d[b.length];
  }
  // How many spelling slips are fine: none for short words (has/had, tried/tries), 1 from 6 letters, 2 from 10.
  // On the English site spelling is the point, so fewer slips: 1 from 8 letters, 2 from 12, and plurals must be right.
  const slips = w => STRICT ? (w.length >= 12 ? 2 : w.length >= 8 ? 1 : 0) : (w.length >= 10 ? 2 : w.length >= 6 ? 1 : 0);
  const sameWord = (t, a) => t === a || lev(t, a) <= slips(a) || (!STRICT && a.length >= 5 && (t === a + "s" || t + "s" === a || t === a + "es"));

  // Is the typed answer right? answer = the right answer (HTML or text); alts = other accepted answers (e.g. the Thai words).
  // opts: { alts: [other right answers, e.g. Thai], wrongs: [the wrong choices], strict: true for spelling/grammar (English site) }
  let STRICT = false;
  const squash = s => s.replace(/[^a-z0-9ก-๙π.\/:]/g, "");
  // 1 = length (cm), 2 = area (cm², sq), 3 = volume (cm³, cubic), 0 = no unit typed
  function dim(s) {
    const t = plain(s).toLowerCase();
    if (/³|\bcubic\b|(?:^|[^a-z])(cm|m|mm|km)\^?3\b/.test(t)) return 3;
    if (/²|\bsq\b|\bsquared?\b|\bsquare (cm|m|mm|km|centi|metre|meter|unit)|(?:^|[^a-z])(cm|m|mm|km)\^?2\b/.test(t)) return 2;
    if (/(?:^|[^a-z])(cm|m|mm|km|centimet(re|er)s?|met(re|er)s?|units?)\b/.test(t)) return 1;
    return 0;
  }
  const UNIT_OF = { millimetre: "mm", millimeter: "mm", millimetres: "mm", millimeters: "mm", centimetre: "cm", centimeter: "cm", centimetres: "cm", centimeters: "cm",
    metre: "m", meter: "m", metres: "m", meters: "m", kilometre: "km", kilometer: "km", kilometres: "km", kilometers: "km",
    litre: "l", liter: "l", litres: "l", liters: "l", millilitre: "ml", milliliter: "ml", millilitres: "ml", milliliters: "ml", grams: "g", gram: "g", kilograms: "kg", kilogram: "kg" };
  function unitOf(t) {
    const m = t.match(/(?:^|[^a-z])(mm|cm|km|m|ml|l|kg|g|millimet(?:re|er)s?|centimet(?:re|er)s?|kilomet(?:re|er)s?|met(?:re|er)s?|millilit(?:re|er)s?|lit(?:re|er)s?|kilograms?|grams?)\b/);
    return m ? (UNIT_OF[m[1]] || m[1]) : "";
  }
  function match(typed, answer, opts) {
    if (Array.isArray(opts)) opts = { alts: opts };
    opts = opts || {};
    STRICT = !!opts.strict;
    const T = base(typed);
    if (!T) return false;
    // typing one of the wrong choices is wrong, even if it is close to the answer
    const wrongs = (opts.wrongs || []).map(w => plain(w)).filter(w => w && squash(base(w)) !== squash(base(answer)));
    if (wrongs.some(w => squash(base(w)) === squash(T))) return false;
    const list = [answer].concat(opts.alts || []).filter(x => x != null && String(x).trim());
    if (!list.some(a => one(typed, a))) return false;
    // close to a wrong choice and further from the answer: wrong
    if (numbers(answer).length) return true; // mathematical equivalence is not a spelling comparison
    const dA = lev(squash(T), squash(base(answer)));
    if (wrongs.some(w => lev(squash(T), squash(base(w))) < dA)) return false;
    return true;
  }

  function one(typed, answer) {
    const T = base(typed), A = base(answer);
    if (!T || numbers(T).some(n => !Number.isFinite(n))) return false;
    // Signed numbers are compared in numbers(). Keep arithmetic operators when the answer is an expression.
    // A slash alone may be a fraction, so it is handled by numerical equivalence, not this sequence.
    const symbols = x => [...x.replace(/(^|[,(=:])\s*\+(?=\s*\d)/g, "$1").matchAll(/([+×*÷])|(?:\d|\)|π)\s*([x-])(?=\s*(?:\d|\(|π))/g)]
      .map(m => (m[1] || m[2]).replace(/[×x]/, "*")).join("");
    if (symbols(A) !== symbols(T)) return false;
    const denies = x => /\b(?:not|never|no|cannot|can't|isn't|aren't|without)\b/.test(x);
    if (denies(T) !== denies(A)) return false;
    const op = x => /\b(?:subtract|minus|decrease)\b/.test(x) ? "-" :
      /\b(?:add|plus|increase)\b/.test(x) ? "+" :
      /\b(?:multiply|times)\b/.test(x) ? "*" : /\b(?:divide)\b/.test(x) ? "/" : "";
    if (op(A) && op(T) && op(A) !== op(T)) return false;
    const dt = dim(typed), da = dim(answer);
    if (dt && da && dt !== da) return false;          // the unit is optional, but cm for an area (cm²) is wrong
    const unitT = unitOf(T), unitA = unitOf(A);
    if (unitT && unitA && unitT !== unitA) return false;
    if (!numbers(A).length && squash(T) && squash(T) === squash(A)) return true;
    // Thai answers: compare without spaces
    if (/[ก-๙]/.test(A)) { const a = A.replace(/\s/g, ""), t = T.replace(/\s/g, ""); return t === a || (a.length >= 6 && lev(t, a) <= 1); }

    const an = numbers(A);
    if (an.length) {
      // units are optional, but a different unit is wrong: 42 m² is not 42 cm²
      // π answers: 16π must be typed with π (or "pi"), or as the worked-out number
      const aPi = A.includes("π"), tPi = T.includes("π");
      const tn = numbers(T);
      if (aPi && !tPi) {
        if (an.length !== 1 || tn.length !== 1) return false;
        const v = an[0] * Math.PI;
        return [Math.PI, 3.14, 22 / 7].some(p => Math.abs(tn[0] - an[0] * p) <= Math.max(0.05, v * 0.005));
      }
      if (!aPi && tPi) return false;
      if (tn.length !== an.length || !tn.every((n, i) => near(n, an[i]))) {
        // ratios and lists: "3 : 8" accepts "3:8"; any order is NOT accepted
        return false;
      }
      // numbers are right: any words left in the answer (not units) must be there too, unless the answer is just a number with a unit
      const aw = textWords(A).filter(w => !["about", "add", "each", "time", "day", "figure", "and"].includes(w));
      if (!aw.length) return true;
      const tw = textWords(T);
      return aw.every(w => tw.some(t => sameWord(t, w)));
    }

    // Grammar answers need the original word order, including pronouns and articles.
    if (STRICT) {
      const tokens = x => x.replace(/\([^)]*\)/g, " ").match(/[a-zπ']+/g) || [];
      const aa = tokens(A), tt = tokens(T);
      return aa.length > 0 && aa.length === tt.length && aa.every((w, i) => sameWord(tt[i], w));
    }
    // Other word answers tolerate different wording/order and small spelling slips.
    if (numbers(T).length) return false;                               // "radius × 2" is not "radius × radius": no numbers in a word answer
    const aw = words(A), tw = words(T);
    if (!aw.length) return false;
    if (tw.length > aw.length + (STRICT ? 0 : 3)) return false;        // no typing every option at once (English: no extra words)
    if (aw.every(w => tw.some(t => sameWord(t, w)))) return true;
    // the whole phrase with one or two slips (spaces missing, letters swapped)
    const sa = squash(A.replace(/\([^)]*\)/g, "")), st = squash(T);
    if (!/ /.test(T) && sa.length >= 6 && lev(st, sa) <= slips(sa)) return true;
    // "Acute triangle" accepts "acute", "respiratory system" accepts "respiratory": the last word can be left off
    const SOFT = ["triangle", "triangles", "system", "cells", "cell", "shape", "graph", "angle", "solid"];
    if (!STRICT && aw.length >= 2 && SOFT.includes(aw[aw.length - 1])) {
      const core = aw.slice(0, -1);
      if (core.every(w => tw.some(t => sameWord(t, w)))) return true;
    }
    // ∠CAB is the same angle as ∠BAC
    const ang = /^∠?\s*([a-z])([a-z])([a-z])$/;
    const ma = plain(answer).toLowerCase().replace(/\s/g, "").match(ang), mt = T.replace(/angle|\s|∠/g, "").match(/^([a-z])([a-z])([a-z])$/);
    if (ma && mt && ma[2] === mt[2] && ((ma[1] === mt[1] && ma[3] === mt[3]) || (ma[1] === mt[3] && ma[3] === mt[1]))) return true;
    return false;
  }

  // Can this question be answered by typing? (short answers only, and not "which of these…" questions)
  function typeable(question, answer) {
    const a = plain(answer), q = plain(question).toLowerCase();
    if (!a || a.length > 24 || a.split(" ").length > 4) return false;
    if (/^(both|all|none|neither|yes|no|true|false)\b/i.test(a)) return false;
    if (/^[a-d]$/i.test(a)) return false;
    if (/which (of these|one of|statement|is not|is true|is false|is correct|is wrong|picture|net|pair|sentence|word is spelled)|of the following|choose the|not true|odd one out|true or false/.test(q)) return false;
    return true;
  }

  // "How to write it": shown when a pupil presses Show answer
  function howTo(answer) {
    const a = plain(answer);
    const tips = [];
    if (/\d\s*\/\s*\d/.test(a)) tips.push(["Type a fraction with a slash, like 3/8.", "พิมพ์เศษส่วนด้วยเครื่องหมาย / เช่น 3/8"]);
    if (a.includes("π")) tips.push(["Type π as pi, like 16 pi.", "พิมพ์ π ว่า pi เช่น 16 pi"]);
    if (/[°]|cm|m²|m³|\bm\b|baht/.test(a)) tips.push(["The unit is optional: the number is enough.", "ไม่ต้องพิมพ์หน่วยก็ได้ พิมพ์แค่ตัวเลข"]);
    if (/[a-z]/i.test(a)) tips.push(["Capital letters don't matter.", "ตัวพิมพ์ใหญ่หรือเล็กก็ได้"]);
    return tips;
  }

  return { match, typeable, howTo, plain, numbers };
})();
