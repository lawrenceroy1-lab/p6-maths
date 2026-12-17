// Game Arcade adapter for the Maths site: turns each unit's own test bank, section quizzes and
// match pairs into game items. Book drawings come along with the question. Thai lines from content/thXX.json.
(() => {
  const plain = h => AnswerCheck.plain(h);
  const uniq = (list, key) => { const seen = new Set(); return list.filter(x => { const k = key(x); if (seen.has(k)) return false; seen.add(k); return true; }); };
  const pic = spec => { try { return spec && typeof Diagram !== "undefined" ? `<div class="ar-fig">${Diagram.render(spec)}</div>` : ""; } catch (e) { return ""; } };
  const item = (q, options, why, spec) => ({
    q: tb(q), fig: pic(spec), opts: options.map(o => tb(String(o))), a: String(options[0]), aShow: tb(String(options[0])),
    alts: [], why: why ? tb(why) : "", typeable: AnswerCheck.typeable(q, String(options[0]))
  });
  async function load(uid) {
    await loadThai(uid);
    const get = f => fetch(`content/${f}${uid}.json`, { cache: "no-cache" }).then(r => r.ok ? r.json() : null).catch(() => null);
    const [bank, unit, formb] = await Promise.all([get("bank"), get("unit"), get("formb")]);
    const items = [], pairs = [];
    ((bank && bank.questions) || []).forEach(q => q.options && q.options.length > 1 && items.push(item(q.q, q.options, q.why, q.fig)));
    ((formb && formb.questions) || []).forEach(q => q.options && q.options.length > 1 && items.push(item(q.q, q.options, q.why, q.fig)));
    ((unit && unit.sections) || []).forEach(s => {
      (s.quiz || []).forEach(q => q.options && q.options.length > 1 && items.push(item(q.q, q.options, q.why, q.fig)));
      (s.match || []).forEach(p => pairs.push([tb(String(p[0])), tb(String(p[1]))]));
    });
    const cfg = UNITS.find(u => u.id === uid) || {};
    return {
      title: `${cfg.icon || ""} ${isNaN(+uid) ? "" : "Unit " + Number(uid) + ": "}${(unit && unit.title) || cfg.title || ""}`,
      items: uniq(items, i => plain(i.q).toLowerCase() + "|" + plain(i.a).toLowerCase()),
      pairs: uniq(pairs, p => plain(p[0]) + "|" + plain(p[1]))
    };
  }
  window.ARCADE_SITE = {
    name: "Maths", tag: "Arcade", strict: false,
    units: UNITS.filter(u => u.ready).map(u => ({ id: u.id, label: isNaN(+u.id) ? u.title : "Unit " + Number(u.id), icon: u.icon })),
    unitNo: uid => isNaN(+uid) ? "Review" : Number(uid),
    load
  };
})();
