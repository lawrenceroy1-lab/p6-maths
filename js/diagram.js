// Draws maths diagrams as SVG from a small description in the unit data file.
// spec = { w, h, pts: { A: [x, y], ... }, items: [ { t: "poly", p: ["A","B","C"] }, ... ] }
// Item types:
//   poly   p:[points] fill        filled shape with outline
//   seg    p:[a,b] dash color      straight line
//   circle c:point r fill dash     circle
//   dot    p:point                 small dot
//   pl     p:point d:[dx,dy] s     point name label (s = text, default the point name)
//   txt    at:[x,y] s size color anchor bold
//   ang    v a b s r               angle arc at vertex v between rays to a and b, label s
//   ra     v a b                   right angle mark
//   tick   p:[a,b] n               equal-side tick marks
//   box    at:[x,y] lines size     reason box written on the picture (top centre at x,y)
//   len    p:[a,b] s off pos       length label beside a side (pos 0 to 1 along it, default 0.5)
//   grid   x y cols rows size      square grid
//   ruler  p:[a,b] cm side         see-through ruler along a to b (drawing tool)
//   protractor v a mark side r     protractor centred on v, 0° along v to a, orange dot at mark°
//   compass c r deg                compass with the needle on c, opened to r, pencil at deg
//   setsq  v a side size           set square with its right-angle corner on v

// a fraction written with a fraction sign (½) or a slash between whole numbers (3/4)
const HAS_FRAC = /[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒]|(?:^|[^\w./:])\d+\/[1-9]\d*(?![\w/]|\.\d)/;

const Diagram = (() => {
  const COLORS = { line: "#1f2a44", label: "#0D2B6B", angle: "#c2185b", len: "#1565c0" };

  function P(spec, p) { return Array.isArray(p) ? p : spec.pts[p]; }
  function f(n) { return Math.round(n * 10) / 10; }

  // Labels placed so far in the picture being drawn: used to keep labels apart and inside the picture.
  let PLACED = null;
  let MARKS = null;
  let BOXES = null;     // reason boxes in this picture: always shown, even when a part is zoomed     // label texts to highlight in this picture (a step talks about them)


  // A picture with several panels side by side can carry spec.narrow = { w, h, cells: [[fromX, fromY, toX, toY], ...], rest: [dx, dy], r }:
  // on a phone the panels are drawn one under another (each item moves with the panel centre nearest to it),
  // on a wider screen the side-by-side picture shows. Items further than r from every panel centre move by rest.
  function narrowOf(spec) {
    const n = spec.narrow, R = n.r || 160;
    const mv = (pt, d) => Array.isArray(pt) && typeof pt[0] === "number" ? [pt[0] + d[0], pt[1] + d[1]] : pt;
    const refOf = it => {
      const g = x => P(spec, x);
      if (it.at) return it.at;
      if (it.c) return g(it.c);
      if (it.v) return g(it.v);
      if (Array.isArray(it.p) && typeof it.p[0] === "number") return it.p;
      if (Array.isArray(it.p)) return g(it.p[0]);
      return null;
    };
    const items = (spec.items || []).map(it => {
      const r = refOf(it);
      let d = n.rest || [0, 0], best = R;
      if (r) n.cells.forEach(([fx, fy, tx, ty]) => { const k = Math.hypot(r[0] - fx, r[1] - fy); if (k <= best) { best = k; d = [tx - fx, ty - fy]; } });
      const o = Object.assign({}, it);
      ["at", "c", "v", "a", "b"].forEach(k => { if (o[k]) o[k] = mv(o[k], d); });
      if (Array.isArray(o.p)) o.p = typeof o.p[0] === "number" ? mv(o.p, d) : o.p.map(q => mv(q, d));
      return o;
    });
    return Object.assign({}, spec, { w: n.w, h: n.h, items, narrow: null });
  }

  function render(spec) {
    if (spec && spec.narrow && !spec.img) {
      return render1(spec).replace('<svg class="diagram"', '<svg class="diagram dg-wide"')
        + render1(narrowOf(spec)).replace('<svg class="diagram"', '<svg class="diagram dg-narrow"');
    }
    return render1(spec);
  }

  function render1(spec) {
    if (!spec) return "";
    PLACED = [];
    BOXES = [];
    SEGS = lineSegs(spec);
    RESERVED = pointLabelBoxes(spec);
    MARKS = new Set((spec.focus && spec.focus.marks) || []);
    const spans = [];   // which output strings belong to which item (for the spotlight)
    if (spec.img) return `<figure class="photo"><img class="diagram photo" src="${esc(spec.img)}" alt="${esc(spec.alt || "")}" loading="lazy">${spec.label ? `<figcaption>${esc(spec.label)}</figcaption>` : ""}</figure>`;
    const out = [], extra = [];   // extra = points of drawn tools, so the view grows to fit them
    const w = spec.w || 300, h = spec.h || 220;
    for (const it of spec.items || []) { const i0 = out.length;
      const pt = q => P(spec, q);
      switch (it.t) {
        case "grid": {
          const s = it.size || 20;
          for (let i = 0; i <= it.cols; i++) out.push(`<line x1="${it.x + i * s}" y1="${it.y}" x2="${it.x + i * s}" y2="${it.y + it.rows * s}" stroke="#b0bec5" stroke-width="1"/>`);
          for (let j = 0; j <= it.rows; j++) out.push(`<line x1="${it.x}" y1="${it.y + j * s}" x2="${it.x + it.cols * s}" y2="${it.y + j * s}" stroke="#b0bec5" stroke-width="1"/>`);
          break;
        }
        case "poly": {
          const pts = it.p.map(pt).map(a => `${f(a[0])},${f(a[1])}`).join(" ");
          out.push(`<polygon points="${pts}" fill="${it.fill || "#fff3e0"}" stroke="${it.color || COLORS.line}" stroke-width="2.5" stroke-linejoin="round"/>`);
          break;
        }
        case "seg": {
          const [a, b] = it.p.map(pt);
          out.push(`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${it.color || COLORS.line}" stroke-width="${it.width || 2.5}" ${it.dash ? 'stroke-dasharray="6 5"' : ""} stroke-linecap="round"/>`);
          break;
        }
        case "circle": {
          const c = pt(it.c);
          out.push(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${it.r}" fill="${it.fill || "none"}" stroke="${it.color || COLORS.line}" stroke-width="${it.width || 2.5}" ${it.dash ? 'stroke-dasharray="6 5"' : ""}/>`);
          break;
        }
        case "ell": {
          // ellipse; half: "front" (lower half only) or "back" (upper half only)
          const c = pt(it.c), rx = it.rx, ry = it.ry;
          const st = `fill="${it.fill || "none"}" stroke="${it.color || COLORS.line}" stroke-width="2.5" ${it.dash ? 'stroke-dasharray="6 5"' : ""}`;
          if (it.half === "front") out.push(`<path d="M${f(c[0] - rx)},${f(c[1])} A${rx},${ry} 0 0 0 ${f(c[0] + rx)},${f(c[1])}" ${st}/>`);
          else if (it.half === "back") out.push(`<path d="M${f(c[0] - rx)},${f(c[1])} A${rx},${ry} 0 0 1 ${f(c[0] + rx)},${f(c[1])}" ${st}/>`);
          else out.push(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${rx}" ry="${ry}" ${st}/>`);
          break;
        }
        case "sector": {
          // pie slice (or just the curve with open: true). a0, a1 in degrees, clockwise from 3 o'clock
          const c = pt(it.c), r = it.r;
          const rad = d => d * Math.PI / 180;
          const s = [c[0] + r * Math.cos(rad(it.a0)), c[1] + r * Math.sin(rad(it.a0))];
          const e = [c[0] + r * Math.cos(rad(it.a1)), c[1] + r * Math.sin(rad(it.a1))];
          const large = ((it.a1 - it.a0) % 360 + 360) % 360 > 180 ? 1 : 0;
          const arc = `A${r},${r} 0 ${large} 1 ${f(e[0])},${f(e[1])}`;
          const d = it.open ? `M${f(s[0])},${f(s[1])} ${arc}` : `M${f(c[0])},${f(c[1])} L${f(s[0])},${f(s[1])} ${arc} Z`;
          out.push(`<path d="${d}" fill="${it.open ? "none" : (it.fill || "none")}" stroke="${it.color || COLORS.line}" stroke-width="${it.width || 2.5}" ${it.dash ? 'stroke-dasharray="6 5"' : ""}/>`);
          break;
        }
        case "dot": {
          const c = pt(it.p);
          out.push(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${it.r || 4}" fill="${it.color || COLORS.line}"/>`);
          break;
        }
        case "pl": {
          const c = pt(it.p), d = it.d || [0, -10];
          out.push(text(c[0] + d[0], c[1] + d[1], it.s || it.p, { size: it.size || 20, color: COLORS.label, bold: true, anchor: "middle" }));
          break;
        }
        case "box": {
          // reason box written on the picture: lines of text in a rounded box, top centre at "at". Thai lines in green.
          // tight: a small badge sitting right on a label (no spare room above it)
          const size = it.size || 15, lh = it.tight ? size + 4 : size + 7, lines = it.lines || [];
          // a line with a fraction (½, 3/4) is drawn stacked later (SvgFractions), so it gets extra room above and below
          const fr = lines.map(t => HAS_FRAC.test(String(t)) ? Math.round(size * 0.72) : 0);
          const wd = Math.max(...lines.map(t => [...String(t)].length * size * (/[\u0E00-\u0E7F]/.test(t) ? 0.5 : 0.58))) + (it.tight ? 14 : 26), ht = lines.length * lh + fr.reduce((a, b) => a + b, 0) + (it.tight ? 4 : 12);
          const x = it.at[0] - wd / 2, y = it.at[1];
          out.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(wd)}" height="${f(ht)}" rx="10" fill="${it.fill || "#FFF8E1"}" stroke="${it.color || "#FB8C00"}" stroke-width="3"/>`);
          let top = y;
          lines.forEach((t, k) => {
            const base = (it.tight ? top + lh - 3 : top + lh) + fr[k] * 0.45;
            top += lh + fr[k];
            out.push(`<text x="${f(it.at[0])}" y="${f(base)}" font-size="${/[\u0E00-\u0E7F]/.test(t) ? size - 1 : size}" font-weight="800" text-anchor="middle" fill="${/[\u0E00-\u0E7F]/.test(t) ? "#2e7d32" : COLORS.line}">${esc(String(t))}</text>`);
          });
          if (PLACED) PLACED.push({ x0: x, x1: x + wd, y0: y, y1: y + ht });
          if (BOXES) BOXES.push({ x0: x, x1: x + wd, y0: y, y1: y + ht });
          break;
        }
        case "txt":
          out.push(text(it.at[0], it.at[1], it.s, { size: it.size || 18, color: it.color || COLORS.line, bold: it.bold, anchor: it.anchor || "middle", halo: it.halo }));
          break;
        case "len": {
          const [a, b] = it.p.map(pt);
          const k = it.pos === undefined ? 0.5 : it.pos;     // where along the side (0.5 = the middle)
          const mx = a[0] + (b[0] - a[0]) * k, my = a[1] + (b[1] - a[1]) * k;
          let nx = -(b[1] - a[1]), ny = b[0] - a[0];
          const L = Math.hypot(nx, ny) || 1;
          let off = it.off;
          const sz = it.size || 17, tw = String(it.s).length * sz * 0.62, th = sz * 1.05;
          const need = Math.abs(nx / L) * tw / 2 + Math.abs(ny / L) * th / 2 + 9;   // far enough (and past the tick marks) that the whole label clears the side
          if (off !== undefined && off !== 0 && Math.abs(off) < need) off = Math.sign(off) * need;
          if (off === undefined) {
            // put the label on the outside: away from the middle of the shape
            // (for a side of a filled shape: test which side of the line is inside that shape, so L shapes work too)
            const inShape = insideSide(spec, a, b, mx + nx / L * 3, my + ny / L * 3);
            let side;
            if (inShape !== null) side = inShape ? 1 : -1;
            else { const c = centre(spec); side = (c[0] - mx) * nx + (c[1] - my) * ny; }
            off = (side > 0 ? -1 : 1) * Math.max(16, need);
          }
          out.push(text(mx + nx / L * off, my + ny / L * off + 6, it.s, { size: it.size || 17, color: COLORS.len, bold: true, anchor: "middle", avoidLines: true }));
          break;
        }
        case "tick": {
          const [a, b] = it.p.map(pt);
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
          const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
          const n = it.n || 1;
          for (let i = 0; i < n; i++) {
            const o = (i - (n - 1) / 2) * 6;
            const cx = mx + ux * o, cy = my + uy * o;
            out.push(`<line x1="${f(cx - nx * 7)}" y1="${f(cy - ny * 7)}" x2="${f(cx + nx * 7)}" y2="${f(cy + ny * 7)}" stroke="${COLORS.line}" stroke-width="2"/>`);
          }
          break;
        }
        case "ra": {
          const v = pt(it.v), a = pt(it.a), b = pt(it.b), s = it.size || 13;
          const u1 = unit(v, a), u2 = unit(v, b);
          const p1 = [v[0] + u1[0] * s, v[1] + u1[1] * s];
          const p3 = [v[0] + u2[0] * s, v[1] + u2[1] * s];
          const p2 = [p1[0] + u2[0] * s, p1[1] + u2[1] * s];
          out.push(`<polyline points="${f(p1[0])},${f(p1[1])} ${f(p2[0])},${f(p2[1])} ${f(p3[0])},${f(p3[1])}" fill="none" stroke="${COLORS.line}" stroke-width="2"/>`);
          break;
        }
        case "ang": {
          const v = pt(it.v), a = pt(it.a), b = pt(it.b), r = it.r || 26;
          let a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
          let a2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
          let d = a2 - a1;
          while (d <= -Math.PI) d += 2 * Math.PI;
          while (d > Math.PI) d -= 2 * Math.PI;
          const sweep = d > 0 ? 1 : 0;
          const s1 = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
          const s2 = [v[0] + r * Math.cos(a1 + d), v[1] + r * Math.sin(a1 + d)];
          const col = it.color || COLORS.angle;
          out.push(`<path d="M${f(s1[0])},${f(s1[1])} A${r},${r} 0 0 ${sweep} ${f(s2[0])},${f(s2[1])}" fill="none" stroke="${col}" stroke-width="2"/>`);
          if (it.s) {
            const mid = a1 + d / 2, lr = r + (it.lr || 18);
            out.push(text(v[0] + lr * Math.cos(mid), v[1] + lr * Math.sin(mid) + 6, it.s, { size: it.size || 17, color: col, bold: true, anchor: "middle" }));
          }
          break;
        }
        case "ruler": {
          // a see-through ruler lying along a to b, with cm marks (cm = pixels for 1 cm), body on side 1 or -1
          const a = pt(it.p[0]), b = pt(it.p[1]), cm = it.cm || 30, sd = it.side || 1;
          const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / cm + 0.01);
          const ang = Math.atan2(b[1] - a[1], a[0] === b[0] && a[1] === b[1] ? 1 : b[0] - a[0]) * 180 / Math.PI;
          const H = 30 * sd, x0r = -0.4 * cm, x1r = n * cm + 0.4 * cm;
          let g = `<rect x="${f(x0r)}" y="${f(Math.min(0, H))}" width="${f(x1r - x0r)}" height="30" rx="3" fill="#fff59d" fill-opacity="0.75" stroke="#9e8a00" stroke-width="1.2"/>`;
          for (let k = 0; k <= n * 2; k++) {
            const x = k * cm / 2, long = k % 2 === 0;
            g += `<line x1="${f(x)}" y1="0" x2="${f(x)}" y2="${f((long ? 11 : 6) * sd)}" stroke="#5d4c00" stroke-width="1.2"/>`;
            if (long) g += `<text x="${f(x)}" y="${f(sd > 0 ? 24 : -15)}" font-size="10" text-anchor="middle" fill="#5d4c00" transform="rotate(${f(-ang)} ${f(x)} ${f(sd > 0 ? 20 : -19)})">${k / 2}</text>`;
          }
          out.push(`<g transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(ang)})">${g}</g>`);
          const ca = Math.cos(ang * Math.PI / 180), sa = Math.sin(ang * Math.PI / 180);
          [[x0r, 0], [x1r, 0], [x0r, H], [x1r, H]].forEach(([x, y]) => extra.push([a[0] + x * ca - y * sa, a[1] + x * sa + y * ca]));
          break;
        }
        case "protractor": {
          // a see-through protractor with its centre on v and 0° along the ray to a. side 1 = the half above the ray (on screen)
          const v = pt(it.v), a = pt(it.a), r = it.r || 70, sd = it.side || 1;
          const base = Math.atan2(a[1] - v[1], a[0] - v[0]);
          const at = (deg, rr) => { const t = base - sd * deg * Math.PI / 180; return [v[0] + rr * Math.cos(t), v[1] + rr * Math.sin(t)]; };
          const e0 = at(0, r), e1 = at(180, r);
          let g = `<path d="M${f(e0[0])},${f(e0[1])} A${r},${r} 0 0 ${sd > 0 ? 0 : 1} ${f(e1[0])},${f(e1[1])} Z" fill="#b3e5fc" fill-opacity="0.55" stroke="#0277bd" stroke-width="1.4"/>`;
          for (let d = 0; d <= 180; d += 10) {
            const p1 = at(d, r), p2 = at(d, r - (d % 30 === 0 ? 11 : 6));
            g += `<line x1="${f(p1[0])}" y1="${f(p1[1])}" x2="${f(p2[0])}" y2="${f(p2[1])}" stroke="#01579b" stroke-width="1"/>`;
            if (d % 30 === 0) { const tp = at(d, r - 20); g += `<text x="${f(tp[0])}" y="${f(tp[1] + 3.5)}" font-size="9" text-anchor="middle" fill="#01579b">${d}</text>`; }
          }
          g += `<circle cx="${f(v[0])}" cy="${f(v[1])}" r="3" fill="#01579b"/>`;
          if (it.mark !== undefined) {
            const m = at(it.mark, r + 7);
            g += `<circle cx="${f(m[0])}" cy="${f(m[1])}" r="5" fill="#e65100"/>`;
            const tl = at(it.mark, r + 24);
            g += text(tl[0], tl[1] + 5, `${it.mark}°`, { size: 15, color: "#e65100", bold: true, anchor: "middle" });
            extra.push(tl);
          }
          out.push(g);
          for (let d = 0; d <= 180; d += 30) extra.push(at(d, r + 8));
          break;
        }
        case "compass": {
          // a compass with the needle on c, opened to r pixels, pencil at angle deg (clockwise from 3 o'clock)
          const c = pt(it.c), r = it.r, t = (it.deg || 0) * Math.PI / 180;
          const p = [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
          const mx = (c[0] + p[0]) / 2, my = (c[1] + p[1]) / 2;
          let nx = -(p[1] - c[1]), ny = p[0] - c[0];
          const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
          if (ny > 0) { nx = -nx; ny = -ny; }
          const hh = Math.max(40, r * 0.8), h = [mx + nx * hh, my + ny * hh];
          const top = [h[0] + nx * 16, h[1] + ny * 16];
          out.push(`<g stroke-linecap="round" opacity="0.85"><line x1="${f(h[0])}" y1="${f(h[1])}" x2="${f(c[0])}" y2="${f(c[1])}" stroke="#b0bec5" stroke-width="7"/>`
            + `<line x1="${f(h[0])}" y1="${f(h[1])}" x2="${f(c[0])}" y2="${f(c[1])}" stroke="#78909c" stroke-width="2"/>`
            + `<line x1="${f(h[0])}" y1="${f(h[1])}" x2="${f(p[0])}" y2="${f(p[1])}" stroke="#ffcc80" stroke-width="7"/>`
            + `<line x1="${f(h[0])}" y1="${f(h[1])}" x2="${f(p[0])}" y2="${f(p[1])}" stroke="#ef6c00" stroke-width="2"/>`
            + `<line x1="${f(h[0])}" y1="${f(h[1])}" x2="${f(top[0])}" y2="${f(top[1])}" stroke="#37474f" stroke-width="6"/>`
            + `<circle cx="${f(h[0])}" cy="${f(h[1])}" r="6" fill="#37474f"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="3.5" fill="#e65100"/></g>`
            + text(top[0] + (it.labelDx || 0), top[1] - 8, "compass", { size: 12, color: "#546e7a", bold: true, anchor: "middle" }));
          extra.push(h, [top[0], top[1] - 22], p);
          break;
        }
        case "setsq": {
          // a see-through set square with its right-angle corner on v, one edge along the ray to a, the other edge on side 1 or -1
          const v = pt(it.v), a = pt(it.a), s = it.size || 80, sd = it.side || 1;
          const u = [(a[0] - v[0]), (a[1] - v[1])], ul = Math.hypot(u[0], u[1]) || 1;
          u[0] /= ul; u[1] /= ul;
          const n = [u[1] * sd, -u[0] * sd];
          const p1 = [v[0] + u[0] * s * 0.7, v[1] + u[1] * s * 0.7], p2 = [v[0] + n[0] * s, v[1] + n[1] * s];
          out.push(`<path d="M${f(v[0])},${f(v[1])} L${f(p1[0])},${f(p1[1])} L${f(p2[0])},${f(p2[1])} Z" fill="#c8e6c9" fill-opacity="0.65" stroke="#2e7d32" stroke-width="1.4"/>`);
          extra.push(p1, p2);
          break;
        }
      }
      spans.push([i0, out.length, it]);
    }
    const zoom = spec.focus && spec.focus.panels && spec.focus.panels.length ? spotlight(spec, out, spans, extra) : null;
    // grow the view so nothing is cut off at the edges
    let x0 = 0, y0 = 0, x1 = w, y1 = h;
    const grow = (x, y, pad) => { x0 = Math.min(x0, x - pad); y0 = Math.min(y0, y - pad); x1 = Math.max(x1, x + pad); y1 = Math.max(y1, y + pad); };
    Object.values(spec.pts || {}).forEach(p => grow(p[0], p[1], 30));
    for (const it of spec.items || []) {
      if (it.t === "circle") { const c = P(spec, it.c); grow(c[0] - it.r, c[1] - it.r, 8); grow(c[0] + it.r, c[1] + it.r, 8); }
      if (it.t === "sector") { const c = P(spec, it.c); grow(c[0] - it.r, c[1] - it.r, 8); grow(c[0] + it.r, c[1] + it.r, 8); }
      if (it.t === "ell") { const c = P(spec, it.c); grow(c[0] - it.rx, c[1] - it.ry, 8); grow(c[0] + it.rx, c[1] + it.ry, 8); }
      if (it.t === "poly" || it.t === "seg") it.p.forEach(q => { const c = P(spec, q); if (c) grow(c[0], c[1], 8); });
      if (it.t === "txt") grow(it.at[0], it.at[1], 20);
    }
    extra.forEach(p => grow(p[0], p[1], 6));
    PLACED.forEach(b => { grow(b.x0, b.y0, 4); grow(b.x1, b.y1, 4); });   // every label fits inside the picture
    PLACED = null;
    MARKS = null;
    if (zoom) {
      x0 = zoom.x; y0 = zoom.y; x1 = zoom.x + zoom.w; y1 = zoom.y + zoom.h;
      BOXES.forEach(b => { x0 = Math.min(x0, b.x0 - 4); y0 = Math.min(y0, b.y0 - 4); x1 = Math.max(x1, b.x1 + 4); y1 = Math.max(y1, b.y1 + 4); });
    }
    BOXES = null;
    return `<svg class="diagram" viewBox="${f(x0)} ${f(y0)} ${f(x1 - x0)} ${f(y1 - y0)}" role="img" aria-label="${esc(spec.alt || "diagram")}" xmlns="http://www.w3.org/2000/svg">${out.join("")}</svg>`;
  }

  // Is point (x, y) inside the filled shape that has a-b as one of its sides? null = no such shape.
  function insideSide(spec, a, b, x, y) {
    const same = (p, q) => p && q && Math.abs(p[0] - q[0]) < 0.01 && Math.abs(p[1] - q[1]) < 0.01;
    for (const it of spec.items || []) {
      if (it.t !== "poly") continue;
      const ps = it.p.map(q => P(spec, q));
      if (ps.some(p => !p)) continue;
      const n = ps.length;
      if (!ps.some((p, i) => (same(p, a) && same(ps[(i + 1) % n], b)) || (same(p, b) && same(ps[(i + 1) % n], a)))) continue;
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [xi, yi] = ps[i], [xj, yj] = ps[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }
    return null;
  }

  function centre(spec) {
    const ps = Object.values(spec.pts || {});
    if (!ps.length) return [(spec.w || 300) / 2, (spec.h || 220) / 2];
    return [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
  }

  function unit(v, a) {
    const dx = a[0] - v[0], dy = a[1] - v[1], L = Math.hypot(dx, dy) || 1;
    return [dx / L, dy / L];
  }

  // Spotlight: the picture has several labelled parts (nets E, F, G...). The parts a step talks about stay bright
  // with an orange frame (and a tick or cross); every other part fades.
  function spotlight(spec, out, spans, extra) {
    const isPanel = it => it.t === "txt" && /^[A-Za-z0-9]$|^[a-z]+$/i.test(String(it.s)) && !/\d\s*[a-z]/i.test(String(it.s));
    const labels = spans.filter(([, , it]) => isPanel(it)).map(([, , it]) => ({ s: String(it.s), at: it.at }));
    const singles = labels.filter(l => l.s.length === 1);
    if (singles.length < 2) return null;
    // a part further from every label than the gap between two labels belongs to no label (it stays as it is)
    let gap = Infinity;
    singles.forEach((a, i) => singles.slice(i + 1).forEach(b => { gap = Math.min(gap, Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1])); }));
    const ptsOf = it => {
      const q = x => P(spec, x);
      if (["poly", "seg", "tick", "len"].includes(it.t)) return it.p.map(q).filter(Boolean);
      if (["circle", "ell", "sector"].includes(it.t)) { const c = q(it.c), r = it.r || it.rx || 10, ry = it.r || it.ry || 10; return [[c[0] - r, c[1] - ry], [c[0] + r, c[1] + ry]]; }
      if (it.t === "txt") return [it.at];
      if (["pl", "dot"].includes(it.t)) return [q(it.p)];
      if (["ang", "ra"].includes(it.t)) return [q(it.v)];
      return [];
    };
    const near = ps => {
      if (!ps.length) return null;
      const cx = ps.reduce((a, p) => a + p[0], 0) / ps.length, cy = ps.reduce((a, p) => a + p[1], 0) / ps.length;
      // a part's label sits above it (or level with it): prefer the nearest label that is not below the part
      const top = Math.min(...ps.map(p => p[1]));
      let best = null, bd = Infinity;
      for (const pass of [l => l.s.length > 1 || l.at[1] <= top + 6, () => true]) {   // word captions ("prism") may sit below
        labels.filter(pass).forEach(l => { const d = Math.hypot(l.at[0] - cx, (l.at[1] - cy) * 0.7); if (d < bd) { bd = d; best = l.s; } });
        if (best !== null) break;
      }
      return bd <= gap * 0.9 ? best : null;
    };
    const want = new Set(spec.focus.panels.map(String));
    // options that are PLACES on one picture (lowercase a, b, c): keep everything bright and ring the place itself
    if (singles.every(l => /^[a-z]$/.test(l.s))) {
      const pos = singles.filter(l => want.has(l.s));
      if (!pos.length) return null;
      const near2 = (p, l) => Math.hypot(p[0] - l.at[0], p[1] - l.at[1]);
      const bx = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      for (const [, , it] of spans) {
        if (it.t !== "poly") continue;
        const ps = ptsOf(it), c = [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length];
        // the shape the option letter sits in
        if (pos.some(l => singles.every(o => near2(c, l) <= near2(c, o)) && near2(c, l) < gap * 0.6)) ps.forEach(p => { bx.x0 = Math.min(bx.x0, p[0]); bx.y0 = Math.min(bx.y0, p[1]); bx.x1 = Math.max(bx.x1, p[0]); bx.y1 = Math.max(bx.y1, p[1]); });
      }
      if (bx.x0 === Infinity) pos.forEach(l => { bx.x0 = Math.min(bx.x0, l.at[0] - 14); bx.x1 = Math.max(bx.x1, l.at[0] + 14); bx.y0 = Math.min(bx.y0, l.at[1] - 18); bx.y1 = Math.max(bx.y1, l.at[1] + 8); });
      const x = bx.x0 - 8, y = bx.y0 - 8, w = bx.x1 - bx.x0 + 16, h = bx.y1 - bx.y0 + 16;
      out.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="8" fill="#ffeb3b" fill-opacity="0.35" stroke="#ff9800" stroke-width="3.5"/>`);
      if (spec.focus.badge) { const ok = spec.focus.badge === "✓"; out.push(`<circle cx="${f(x + w)}" cy="${f(y)}" r="13" fill="${ok ? "#2e7d32" : "#c62828"}"/><text x="${f(x + w)}" y="${f(y + 6)}" font-size="17" font-weight="900" fill="#fff" text-anchor="middle">${ok ? "✓" : "✗"}</text>`); }
      extra.push([x - 4, y - 16], [x + w + 16, y + h + 4]);
      return null;
    }
    const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    let shapes = 0;   // how many shapes the spotlighted part has
    const others = [];   // parts that are not the chosen figure: [from, to, fade when not zoomed]
    for (const [a, b, it] of spans) {
      // a part can say which figure it belongs to (it.grp); otherwise the nearest label decides
      if (it.t === "box") continue;   // reason boxes and glowing labels stay bright
      const ps = ptsOf(it), g = it.grp != null ? String(it.grp) : isPanel(it) ? String(it.s) : near(ps);
      if (g !== null && want.has(g)) {
        if (["poly", "circle", "ell", "sector"].includes(it.t)) shapes++;
        ps.forEach(p => { box.x0 = Math.min(box.x0, p[0]); box.y0 = Math.min(box.y0, p[1]); box.x1 = Math.max(box.x1, p[0]); box.y1 = Math.max(box.y1, p[1]); });
      } else others.push([a, b, g !== null && (g.length === 1 || !want.size)]);
    }
    if (box.x0 === Infinity) return null;
    // zoomed in: every other figure is hidden completely, so nothing from a neighbour shows at the edges
    const zoomed = shapes >= 2 || (shapes >= 1 && spec.items.some(it => it.grp != null));   // figures tagged with grp always zoom
    for (const [a, b, fade] of others) if (zoomed || fade) for (let k = a; k < b; k++) out[k] = `<g opacity="${zoomed ? 0 : 0.18}">${out[k]}</g>`;
    const pad = 14, x = box.x0 - pad, y = box.y0 - pad - 8, w = box.x1 - box.x0 + 2 * pad, h = box.y1 - box.y0 + 2 * pad + 8;
    out.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="10" fill="none" stroke="#ff9800" stroke-width="3.5" stroke-dasharray="8 5"/>`);
    extra.push([x, y], [x + w, y + h]);
    const badge = spec.focus.badge;
    if (badge) {
      const ok = badge === "✓";
      out.push(`<circle cx="${f(x + w)}" cy="${f(y)}" r="14" fill="${ok ? "#2e7d32" : "#c62828"}"/><text x="${f(x + w)}" y="${f(y + 6)}" font-size="18" font-weight="900" fill="#fff" text-anchor="middle">${ok ? "✓" : "✗"}</text>`);
      extra.push([x + w + 16, y - 16]);
    }
    // the slide zooms in on this part, but only when it is a real shape (2 or more pieces):
    // a single mark such as a place on a net (option c) is shown in the whole picture instead
    return zoomed ? { x: x - 10, y: y - 22, w: w + 36, h: h + 32 } : null;
  }

  // The outlines and lines of the picture, so a length label is not written across a line.
  let SEGS = null, RESERVED = null;
  // Where the point names (A, B, C...) will be written, so a length label never takes their place.
  function pointLabelBoxes(spec) {
    const R = [];
    for (const it of spec.items || []) if (it.t === "pl") {
      const c = P(spec, it.p); if (!c) continue;
      const d = it.d || [0, -10], size = it.size || 20, w = String(it.s || it.p).length * size * 0.62;
      const x = c[0] + d[0], y = c[1] + d[1];
      R.push({ x0: x - w / 2, x1: x + w / 2, y0: y - size * 0.8, y1: y + size * 0.25 });
    }
    return R;
  }
  function lineSegs(spec) {
    const S = [];
    for (const it of spec.items || []) {
      try {
        if (it.t === "poly") { const ps = it.p.map(q => P(spec, q)); ps.forEach((a, i) => S.push([a, ps[(i + 1) % ps.length]])); }
        else if (it.t === "seg") S.push(it.p.map(q => P(spec, q)));
        else if (it.t === "tick") {     // the little equal-side marks
          const [a, b] = it.p.map(q => P(spec, q)), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
          const ux = dx / L, uy = dy / L, n = it.n || 1;
          for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 6, cx = (a[0] + b[0]) / 2 + ux * o, cy = (a[1] + b[1]) / 2 + uy * o; S.push([[cx + uy * 7, cy - ux * 7], [cx - uy * 7, cy + ux * 7]]); }
        }
      } catch (e) { /* a point that does not exist: skip it */ }
    }
    return S.filter(([a, b]) => a && b);
  }
  function segBox([a, b], r) {      // does the segment a-b cross the box r (shrunk a little)?
    const L = r.x0 + 2, R = r.x1 - 2, T = r.y0 + 2, B = r.y1 - 1;
    let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
    for (const [p, q] of [[-dx, a[0] - L], [dx, R - a[0]], [-dy, a[1] - T], [dy, B - a[1]]]) {
      if (p === 0) { if (q < 0) return false; }
      else { const t = q / p; if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } }
    }
    return true;
  }

  function text(x, y, s, o) {
    if (PLACED) {
      // move a label that would sit on top of another label to the nearest free spot
      const w = String(s).length * o.size * 0.62, h = o.size;
      const box = (dx, dy) => {
        const x0 = (o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x) + dx;
        return { x0, x1: x0 + w, y0: y + dy - h * 0.8, y1: y + dy + h * 0.25 };
      };
      const hits = b => PLACED.some(p => Math.min(p.x1, b.x1) - Math.max(p.x0, b.x0) > 2 && Math.min(p.y1, b.y1) - Math.max(p.y0, b.y0) > 2);
      const onRes = b => o.avoidLines && RESERVED && RESERVED.some(p => Math.min(p.x1, b.x1) - Math.max(p.x0, b.x0) > 0 && Math.min(p.y1, b.y1) - Math.max(p.y0, b.y0) > 0);
      const onLine = b => o.avoidLines && ((SEGS && SEGS.some(sg => segBox(sg, b))) || onRes(b));
      const tries = [[0, 0], [0, -h], [0, h], [w * 0.6, 0], [-w * 0.6, 0], [0, -2 * h], [0, 2 * h], [w * 0.6, -h], [-w * 0.6, h], [w, h], [-w, -h]];
      // a length label may only step a little off a line, so it stays next to its own side
      const near = tries.slice(0, 5);
      let pick = (o.avoidLines && (near.find(([dx, dy]) => !hits(box(dx, dy)) && !onLine(box(dx, dy))) || near.find(([dx, dy]) => !hits(box(dx, dy)) && !onRes(box(dx, dy)))))
        || tries.find(([dx, dy]) => !hits(box(dx, dy))) || [0, 0];
      x += pick[0]; y += pick[1];
      PLACED.push(box(0, 0));
    }
    // a label the current step talks about gets a yellow highlighter behind it
    let hl = "";
    if (MARKS && MARKS.has(String(s))) {
      const w = String(s).length * o.size * 0.62 + 8, x0 = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x - 4;
      hl = `<rect x="${f(x0)}" y="${f(y - o.size * 0.95)}" width="${f(w)}" height="${f(o.size * 1.3)}" rx="5" fill="#ffeb3b"/>`;
    }
    return `${hl}<text x="${f(x)}" y="${f(y)}" font-size="${o.size}" fill="${o.color}" text-anchor="${o.anchor}" font-weight="${o.bold ? 800 : 600}" font-family="inherit" ${o.halo === 0 ? "" : `paint-order="stroke" stroke="#fff" stroke-width="${o.halo || 4}" stroke-linejoin="round"`}>${esc(s)}</text>`;
  }

  return { render };
})();

// Fractions in pictures are written stacked, 1 over a line over 2, the way we write them on paper
// (the same look as .math-fraction in the page text). It runs once a picture is on the page,
// because it measures the real width of each piece of text.
const SvgFractions = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const VULGAR = { "½": ["1", "2"], "⅓": ["1", "3"], "⅔": ["2", "3"], "¼": ["1", "4"], "¾": ["3", "4"], "⅕": ["1", "5"], "⅖": ["2", "5"], "⅗": ["3", "5"],
    "⅘": ["4", "5"], "⅙": ["1", "6"], "⅚": ["5", "6"], "⅐": ["1", "7"], "⅛": ["1", "8"], "⅜": ["3", "8"], "⅝": ["5", "8"], "⅞": ["7", "8"], "⅑": ["1", "9"], "⅒": ["1", "10"] };
  function parts(s) {
    const re = /(\d+)\/([1-9]\d*)(?![\w/]|\.\d)|([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒])/g, out = [];
    let end = 0, m;
    while ((m = re.exec(s))) {
      if (m[1] && m.index > 0 && /[\w./:]/.test(s[m.index - 1])) continue;   // a date, a decimal or a link, not a fraction
      if (m.index > end) out.push({ s: s.slice(end, m.index) });
      const nd = m[3] ? VULGAR[m[3]] : [m[1], m[2]];
      out.push({ n: nd[0], d: nd[1] });
      end = m.index + m[0].length;
    }
    if (end < s.length) out.push({ s: s.slice(end) });
    return out;
  }
  function width(el, size, str) {
    let w = 0;
    try { w = el.getComputedTextLength(); } catch (e) { w = 0; }
    return w > 0 ? w : [...str].length * size * 0.56;     // a hidden picture cannot be measured: guess
  }
  function stack(t) {
    if (t.closest(".svg-frac") || [...t.childNodes].some(c => c.nodeType !== 3)) return;
    const s = t.textContent;
    if (!HAS_FRAC.test(s)) return;
    const ps = parts(s);
    if (!ps.some(p => p.n)) return;
    const fs = parseFloat(t.getAttribute("font-size")) || 16, x = parseFloat(t.getAttribute("x")) || 0, y = parseFloat(t.getAttribute("y")) || 0;
    const anchor = t.getAttribute("text-anchor") || "start", fill = t.getAttribute("fill") || "#1f2a44";
    const halo = t.getAttribute("stroke") && t.getAttribute("stroke") !== "none";
    const keep = [...t.attributes].filter(a => !["x", "y", "text-anchor", "font-size"].includes(a.name));
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "svg-frac");
    const mk = (str, size, an) => {
      const e = document.createElementNS(NS, "text");
      keep.forEach(a => e.setAttribute(a.name, a.value));
      e.setAttribute("font-size", size); e.setAttribute("text-anchor", an);
      e.setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:space", "preserve");
      e.style.whiteSpace = "pre";
      e.textContent = str;
      g.appendChild(e);
      return e;
    };
    t.replaceWith(g);
    const small = Math.round(fs * 0.86 * 10) / 10, pad = fs * 0.14;
    const items = ps.map(p => {
      if (p.n === undefined) { const e = mk(p.s, fs, "start"); return { e, w: width(e, fs, p.s) }; }
      const a = mk(p.n, small, "middle"), b = mk(p.d, small, "middle");
      return { a, b, w: Math.max(width(a, small, p.n), width(b, small, p.d)) + 2 * pad };
    });
    const total = items.reduce((k, i) => k + i.w, 0);
    let cx = anchor === "middle" ? x - total / 2 : anchor === "end" ? x - total : x;
    const bar = y - fs * 0.32;                       // the fraction line sits level with the middle of the "=" sign
    items.forEach(i => {
      if (i.e) { i.e.setAttribute("x", cx); i.e.setAttribute("y", y); }
      else {
        const m = cx + i.w / 2;
        i.a.setAttribute("x", m); i.a.setAttribute("y", bar - fs * 0.13);
        i.b.setAttribute("x", m); i.b.setAttribute("y", bar + small * 0.74 + fs * 0.1);
        const ln = (color, sw) => {
          const l = document.createElementNS(NS, "line");
          l.setAttribute("x1", cx + pad * 0.5); l.setAttribute("x2", cx + i.w - pad * 0.5);
          l.setAttribute("y1", bar); l.setAttribute("y2", bar);
          l.setAttribute("stroke", color); l.setAttribute("stroke-width", sw); l.setAttribute("stroke-linecap", "round");
          g.insertBefore(l, i.a);
        };
        if (halo) ln("#fff", fs * 0.09 + 4);
        ln(fill, Math.max(1.4, fs * 0.09));
      }
      cx += i.w;
    });
  }
  function run(root) { (root || document).querySelectorAll("svg text").forEach(stack); }
  let queued = false;
  function later() { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; run(document); }); }
  if (typeof MutationObserver !== "undefined" && document.documentElement) {
    new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState !== "loading") later(); else document.addEventListener("DOMContentLoaded", later);
  return { run };
})();
