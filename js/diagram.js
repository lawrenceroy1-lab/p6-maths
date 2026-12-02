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
//   len    p:[a,b] s off           length label beside a side
//   grid   x y cols rows size      square grid
//   ruler  p:[a,b] cm side         see-through ruler along a to b (drawing tool)
//   protractor v a mark side r     protractor centred on v, 0° along v to a, orange dot at mark°
//   compass c r deg                compass with the needle on c, opened to r, pencil at deg
//   setsq  v a side size           set square with its right-angle corner on v

const Diagram = (() => {
  const COLORS = { line: "#1f2a44", label: "#0D2B6B", angle: "#c2185b", len: "#1565c0" };

  function P(spec, p) { return Array.isArray(p) ? p : spec.pts[p]; }
  function f(n) { return Math.round(n * 10) / 10; }

  // Labels placed so far in the picture being drawn: used to keep labels apart and inside the picture.
  let PLACED = null;

  function render(spec) {
    if (!spec) return "";
    PLACED = [];
    if (spec.img) return `<figure class="photo"><img class="diagram photo" src="${esc(spec.img)}" alt="${esc(spec.alt || "")}" loading="lazy">${spec.label ? `<figcaption>${esc(spec.label)}</figcaption>` : ""}</figure>`;
    const out = [], extra = [];   // extra = points of drawn tools, so the view grows to fit them
    const w = spec.w || 300, h = spec.h || 220;
    for (const it of spec.items || []) {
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
          out.push(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${it.r}" fill="${it.fill || "none"}" stroke="${it.color || COLORS.line}" stroke-width="2.5" ${it.dash ? 'stroke-dasharray="6 5"' : ""}/>`);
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
          out.push(`<path d="${d}" fill="${it.open ? "none" : (it.fill || "none")}" stroke="${it.color || COLORS.line}" stroke-width="2.5" ${it.dash ? 'stroke-dasharray="6 5"' : ""}/>`);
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
        case "txt":
          out.push(text(it.at[0], it.at[1], it.s, { size: it.size || 18, color: it.color || COLORS.line, bold: it.bold, anchor: it.anchor || "middle" }));
          break;
        case "len": {
          const [a, b] = it.p.map(pt);
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          let nx = -(b[1] - a[1]), ny = b[0] - a[0];
          const L = Math.hypot(nx, ny) || 1;
          let off = it.off;
          if (off === undefined) {
            // put the label on the outside: away from the middle of the shape
            const c = centre(spec);
            const side = (c[0] - mx) * nx + (c[1] - my) * ny;
            off = side > 0 ? -16 : 16;
          }
          out.push(text(mx + nx / L * off, my + ny / L * off + 6, it.s, { size: it.size || 17, color: COLORS.len, bold: true, anchor: "middle" }));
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
            + text(top[0], top[1] - 8, "compass", { size: 12, color: "#546e7a", bold: true, anchor: "middle" }));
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
    }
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
    return `<svg class="diagram" viewBox="${f(x0)} ${f(y0)} ${f(x1 - x0)} ${f(y1 - y0)}" role="img" aria-label="${esc(spec.alt || "diagram")}" xmlns="http://www.w3.org/2000/svg">${out.join("")}</svg>`;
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

  function text(x, y, s, o) {
    if (PLACED) {
      // move a label that would sit on top of another label to the nearest free spot
      const w = String(s).length * o.size * 0.62, h = o.size;
      const box = (dx, dy) => {
        const x0 = (o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x) + dx;
        return { x0, x1: x0 + w, y0: y + dy - h * 0.8, y1: y + dy + h * 0.25 };
      };
      const hits = b => PLACED.some(p => Math.min(p.x1, b.x1) - Math.max(p.x0, b.x0) > 2 && Math.min(p.y1, b.y1) - Math.max(p.y0, b.y0) > 2);
      const tries = [[0, 0], [0, -h], [0, h], [w * 0.6, 0], [-w * 0.6, 0], [0, -2 * h], [0, 2 * h], [w * 0.6, -h], [-w * 0.6, h], [w, h], [-w, -h]];
      let pick = tries.find(([dx, dy]) => !hits(box(dx, dy))) || [0, 0];
      x += pick[0]; y += pick[1];
      PLACED.push(box(0, 0));
    }
    return `<text x="${f(x)}" y="${f(y)}" font-size="${o.size}" fill="${o.color}" text-anchor="${o.anchor}" font-weight="${o.bold ? 800 : 600}" font-family="inherit" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round">${esc(s)}</text>`;
  }

  return { render };
})();
