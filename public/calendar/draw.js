// One set of drawing code, three surfaces: SVG for the page, canvas for previews and phone
// images, PDF for print. All units are millimetres; type sizes are points.
import { MONTHS, WEEK, BLOCKS, Y1, Y1_BLOCK, days, monthDays, runs, timeOf, zone } from './calendar.js';

const PT = 0.3528;
const FONT = { display: 'Space Grotesk Bold', text: 'Space Grotesk', bold: 'Space Grotesk Bold' };
export const LIGHT = { bg: '#ffffff', ink: '#0b0f3d', soft: '#474e85', line: '#c5cbee', sat: '#b3246f', lit: '#ffffff', dark: '#0b0f3d', edge: '#0b0f3d', main: '#0b0f3d',
  planet: { Mars: '#b3261e', Mercury: '#c2337f', Jupiter: '#a86a00', Saturn: '#c2491d', Uranus: '#0d8478', Neptune: '#2b4fd0', Pluto: '#7b3fc4' } };
export const DARK = { bg: '#080c22', ink: '#eef0ff', soft: '#b4bce8', line: '#2a3268', sat: '#ff8fc4', lit: '#f4f5ff', dark: '#1b2250', edge: '#eef0ff', main: '#eef0ff', night: true,
  planet: { Mars: '#ff6b5e', Mercury: '#ff8fc4', Jupiter: '#ffc35c', Saturn: '#ff8a5c', Uranus: '#6fe3d6', Neptune: '#7d9bff', Pluto: '#c79bff' } };

const measure = document.createElement('canvas').getContext('2d');
export function widthOf(s, size, font) {
  measure.font = `100px "${FONT[font]}"`;
  return measure.measureText(s).width / 100 * size * PT;
}
const fit = (s, w, max) => Math.min(max, max * w / widthOf(s, max, 'display'));
// Alignment is worked out here so that every surface agrees, rotated text included.
function place(s, x, y, o) {
  const k = o.align === 'center' ? .5 : o.align === 'right' ? 1 : 0, w = widthOf(s, o.size, o.font) * k, a = o.rot || 0;
  return [x - w * Math.cos(a), y - w * Math.sin(a), a];
}

export function svgSurface() {
  const out = [], n = v => +v.toFixed(3);
  return {
    out,
    text(s, x, y, o) {
      const [px, py, a] = place(s, x, y, o);
      out.push(`<text transform="translate(${n(px)} ${n(py)}) rotate(${n(a * 180 / Math.PI)})" font-family="${FONT[o.font]}" font-size="${n(o.size * PT)}" fill="${o.color}">${s}</text>`);
    },
    line(x1, y1, x2, y2, c, w, dash) { out.push(`<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`); },
    circle(x, y, r, fill, stroke, w) { out.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill || 'none'}"${stroke ? ` stroke="${stroke}" stroke-width="${w}"` : ''}/>`); },
    curve(p, c, w) { out.push(`<path d="M${p.map(q => n(q[0]) + ' ' + n(q[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${w}"/>`); },
    poly(p, fill) { out.push(`<path d="M${p.map(q => n(q[0]) + ' ' + n(q[1])).join('L')}Z" fill="${fill}"/>`); },
    rect(x, y, w, h, fill) { out.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"/>`); },
  };
}

export function canvasSurface(ctx) {
  return {
    text(s, x, y, o) {
      const [px, py, a] = place(s, x, y, o);
      ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.scale(PT / 10, PT / 10);
      ctx.font = `${o.size * 10}px "${FONT[o.font]}"`; ctx.fillStyle = o.color; ctx.fillText(s, 0, 0); ctx.restore();
    },
    line(x1, y1, x2, y2, c, w, dash) { ctx.beginPath(); ctx.setLineDash(dash ? dash.split(' ').map(Number) : []); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); ctx.setLineDash([]); },
    circle(x, y, r, fill, stroke, w) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); } },
    curve(p, c, w) { ctx.beginPath(); p.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](...q)); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); },
    ribbon(p, from, to, colors) { const g = ctx.createLinearGradient(...from, ...to); colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c)); ctx.beginPath(); p.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](...q)); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); },
    poly(p, fill) { ctx.beginPath(); p.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](...q)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); },
    rect(x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); },
  };
}

export function pdfSurface(doc) {
  return {
    text(s, x, y, o) {
      const [px, py, a] = place(s, x, y, o);
      doc.setFont(FONT[o.font], 'normal'); doc.setFontSize(o.size); doc.setTextColor(o.color);
      doc.text(s, px, py, { angle: -a * 180 / Math.PI });
    },
    line(x1, y1, x2, y2, c, w, dash) { doc.setDrawColor(c); doc.setLineWidth(w); doc.setLineDashPattern(dash ? dash.split(' ').map(Number) : [], 0); doc.line(x1, y1, x2, y2); doc.setLineDashPattern([], 0); },
    circle(x, y, r, fill, stroke, w) { if (fill) doc.setFillColor(fill); if (stroke) { doc.setDrawColor(stroke); doc.setLineWidth(w); } doc.circle(x, y, r, fill && stroke ? 'FD' : fill ? 'F' : 'S'); },
    curve(p, c, w) { doc.setDrawColor(c); doc.setLineWidth(w); doc.lines(p.slice(1).map((q, i) => [q[0] - p[i][0], q[1] - p[i][1]]), p[0][0], p[0][1], [1, 1], 'S', false); },
    poly(p, fill) { doc.setFillColor(fill); doc.lines(p.slice(1).map((q, i) => [q[0] - p[i][0], q[1] - p[i][1]]), p[0][0], p[0][1], [1, 1], 'F', true); },
    rect(x, y, w, h, fill) { doc.setFillColor(fill); doc.rect(x, y, w, h, 'F'); },
  };
}

// ---- shared pieces ----

// The moon as seen from the northern hemisphere: lit on the right while it grows.
export function moon(S, x, y, r, p, c, edge = c.edge, w = r * .1) {
  S.circle(x, y, r, c.dark);
  const lit = (1 - Math.cos(2 * Math.PI * p)) / 2;
  if (lit > .015) {
    const side = p < .5 ? 1 : -1, k = Math.cos(2 * Math.PI * p), a = [], b = [], N = 14;
    for (let i = 0; i <= N; i++) {
      const t = -Math.PI / 2 + Math.PI * i / N, cx = Math.cos(t) * r * side, yy = y + Math.sin(t) * r;
      a.push([x + cx, yy]); b.unshift([x + cx * k, yy]);
    }
    S.poly([...a, ...b], c.lit);
  }
  S.circle(x, y, r, null, edge, w);
}

// Saturn, for the Saturdays.
export function saturn(S, x, y, r, color, bg) {
  const ring = (k, a0, a1) => { const o = []; for (let i = 0; i <= 16; i++) { const t = a0 + (a1 - a0) * i / 16, u = Math.cos(t) * r * 1.9 * k, v = Math.sin(t) * r * .55 * k; o.push([x + u * .94 + v * .34, y - u * .34 + v * .94]); } return o; };
  S.poly([...ring(1, 0, Math.PI * 2), ...ring(.76, Math.PI * 2, 0)], color);
  S.circle(x, y, r, color, bg, r * .22);
  S.poly([...ring(1, 0, Math.PI), ...ring(.76, Math.PI, 0)], color);
}

const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
export function stars(S, x, y, w, h, n, c, seed = 13) {
  if (!c.night) return;
  const r = seeded(seed); for (let i = 0; i < n; i++) S.circle(x + r() * w, y + r() * h, .1 + r() * r() * .32, '#dfe4ff');
}

// ---- the graph ----

// How far out a branch is at moment d (in days): 0 on the main line, lane when it is running.
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export function track(r, lane, s, e, at, slow = 1) { // clipped to days s to e; at(d, lane) gives a point
  const a = r.a + .5, b = r.b + .5, w = (.9 + .3 * lane) * slow, p = [], d0 = Math.max(a, s), d1 = Math.min(b, e);
  if (d1 <= d0) return p;
  const step = (d1 - d0) > 60 ? .8 : .12;
  for (let d = d0; ; d = Math.min(d1, d + step)) { p.push(at(d, lane * ease((d - a) / w) * ease((b - d) / w))); if (d >= d1) break; }
  return p;
}
export const lanesIn = m => { const { start: s, len } = BLOCKS[m], on = runs.filter(r => r.b >= s && r.a < s + len).sort((x, y) => x.lane - y.lane); return on.map((r, i) => { const same = on.findIndex(q => q.lane === r.lane); return [r, new Set(on.slice(0, same).map(q => q.lane)).size + 1]; }); };

const shrink = (s, w, size, font) => Math.min(size, size * w / widthOf(s, size, font));
const span = m => { const d = monthDays(m), z = d[d.length - 1]; return `${d[0].greg} to ${z.greg}, ${z.gregYear}`; };

// One month, a row for every day.
function monthLine(S, x, y, w, h, m, c, { pitch = 4, r = 1.7, size = 8, notes = false } = {}) {
  const { start: s, len } = BLOCKS[m], rh = h / len, on = lanesIn(m), n = Math.max(1, ...on.map(q => q[1])), X = x + r + .4;
  const at = (d, k) => [X + k * pitch, y + (d - s) * rh], tx = X + n * pitch + r + 2;
  for (const d of monthDays(m)) if (d.weekday === 0 && d.day > 1) S.line(tx, y + (d.day - 1) * rh, x + w, y + (d.day - 1) * rh, c.line, .2);
  for (const [q, k] of on) S.curve(track(q, k, s, s + len, at), c.planet[q.planet], r * .62);
  S.line(X, y, X, y + h, c.main, r * .5);
  const nw = size * PT * 1.55, dw = size * PT * 5.9;
  for (const d of monthDays(m)) {
    const Y = y + (d.day - .5) * rh, b = Y + size * PT * .36, sat = d.weekday === 6;
    moon(S, X, Y, r, d.phase, c);
    S.text(String(d.day), tx + nw, b, { size: size * 1.2, font: 'bold', color: sat ? c.sat : c.ink, align: 'right' });
    S.text(`${WEEK[d.weekday].slice(0, 2)} ${d.greg}`, tx + nw + 1.6, b, { size: size * .86, font: 'text', color: sat ? c.sat : c.soft });
    const ex = tx + nw + 1.6 + dw, room = x + w - ex, tight = rh / PT / d.ev.length * .84 < size * .62, main = d.ev.filter(e => e.kind !== 'moon');
    const ev = tight ? [{ name: main.map(e => e.name).join(', '), planet: main[0].planet }] : d.ev, z = Math.min(size, rh / PT / ev.length * .84);
    ev.forEach((e, i) => S.text(e.name, ex, Y + (i - (ev.length - 1) / 2) * z * PT * 1.12 + z * PT * .34, { size: shrink(e.name, room, z, 'bold'), font: 'bold', color: e.planet ? c.planet[e.planet] : c.ink }));
    if (notes && !d.ev.length && !sat) S.line(ex, Y + rh * .34, x + w, Y + rh * .34, c.line, .15);
  }
}
// The whole year as one line, top to bottom.
function yearLine(S, x, y, w, h, c, { pitch = 4, r = 1.1, size = 9 } = {}) {
  const X = x + r + .4, k = h / 364, at = (d, l) => [X + l * pitch, y + (d - Y1) * k], tx = X + Math.max(...oneRuns.map(q => q.lane)) * pitch + 4;
  for (const q of oneRuns) S.curve(track(q, q.lane, Y1, Y1 + 364, at, 5), c.planet[q.planet], r * .8);
  S.line(X, y, X, y + h, c.main, r * .7);
  MONTHS.forEach((n, m) => {
    const Y = y + m * 28 * k; S.line(tx, Y, x + w, Y, c.line, .2);
    S.text(n, tx, Y + size * PT * 1.35, { size, font: 'display', color: c.ink });
    S.text(monthDays(m + Y1_BLOCK)[0].greg, x + w, Y + size * PT * 1.35, { size: size * .75, font: 'text', color: c.soft, align: 'right' });
    for (const d of monthDays(m + Y1_BLOCK)) if (d.moon?.quarter === 2) S.circle(X, y + (d.offset - Y1 + .5) * k, r * 1.25, c.lit, c.edge, r * .3);
  });
}
const oneRuns = runs.filter(q => q.b > Y1);
function legend(S, x, y, size, c, gap = 26, per = 3) {
  Object.entries(c.planet).filter(([n]) => oneRuns.some(q => q.planet === n)).forEach(([n, col], i) => { const X = x + i % per * gap, Y = y + Math.floor(i / per) * size * PT * 1.9; S.line(X, Y - size * PT * .33, X + 5, Y - size * PT * .33, col, 1.1); S.text(n, X + 6.5, Y, { size, font: 'text', color: c.ink }); });
}
function looseRows(S, x, y, w, c, k = 1) { // detached: no line runs through them
  days.slice(Y1 + 364).forEach((d, i) => {
    const Y = y + i * 9 * k;
    moon(S, x + 2.4 * k, Y - 1.5 * k, 2.2 * k, d.phase, c);
    S.text(d.name.toLowerCase(), x + 7 * k, Y, { size: 12 * k, font: 'display', color: c.ink });
    S.text(`${d.greg}, ${d.gregYear}`, x + w, Y, { size: 8 * k, font: 'text', color: c.soft, align: 'right' });
  });
}

const HOW = ['One main line, one stop a day.', 'A planet branches off when it goes', 'retrograde and merges back when it goes direct.'];
const CREDIT = ['The 13 month plan is Moses Cotsworth’s, from 1902.', 'Starting in April comes from Raven, @x.the.burnt.cauldron.x.', `Sky times are for ${zone}.`, 'Made by M.K. Muere, coded with Claude.'];
const lines = (S, a, x, y, size, c, font = 'text') => a.forEach((s, i) => S.text(s, x, y + i * size * PT * 1.5, { size, font, color: c }));

// ---- formats ----

function strip(S, x, w, H, i, c) {
  const L = x + 11, W = w - 21;
  stars(S, x + 2, 4, w - 4, H - 8, 90, c, i * 7 + 3);
  if (i === 0) {
    ['calendar', 'without', 'rulers.'].forEach((s, k) => S.text(s, L, 32 + k * 13, { size: 43, font: 'display', color: c.ink }));
    yearLine(S, L, 72, W, H - 140, c);
    legend(S, L, H - 56, 8, c); lines(S, HOW, L, H - 43, 7.5, c.ink); lines(S, CREDIT, L, H - 27, 6.5, c.soft);
    return;
  }
  const m = i - 1, last = m === 12;
  S.text(MONTHS[m] + '.', L, 30, { size: 31, font: 'display', color: c.ink });
  S.text(span(m + Y1_BLOCK), L, 36.5, { size: 8.5, font: 'text', color: c.soft });
  S.text(`${m + 1}/13`, x + w - 10, 30, { size: 11, font: 'text', color: c.soft, align: 'right' });
  monthLine(S, L, 43, W, H - (last ? 78 : 53), m + Y1_BLOCK, c);
  if (last) looseRows(S, L, H - 23, W, c);
}

function insertPage(S, i, c) { // A5, wide margin on the left for the rings
  const L = 18, W = 121;
  stars(S, 4, 4, 140, 202, 90, c, i * 5 + 2);
  if (i === 0) {
    S.text('calendar without rulers.', L, 24, { size: shrink('calendar without rulers.', W, 40, 'display'), font: 'display', color: c.ink });
    yearLine(S, L, 34, W, 128, c, { pitch: 5 }); legend(S, L, 172, 8, c, 40); lines(S, HOW, L, 185, 7.5, c.ink);
    return;
  }
  if (i === 14) {
    S.text('year day, leap day.', L, 24, { size: 27, font: 'display', color: c.ink });
    lines(S, ['They come after March 28, detached from every month and every week.', 'Year one has both, because 2028 is a leap year.'], L, 34, 9, c.ink);
    looseRows(S, L, 56, W, c, 1.2);
    for (let k = 0; k < 13; k++) S.line(L, 82 + k * 7, L + W, 82 + k * 7, c.line, .2);
    lines(S, CREDIT, L, 184, 7, c.soft);
    return;
  }
  const m = i - 1;
  S.text(MONTHS[m] + '.', L, 22, { size: 27, font: 'display', color: c.ink });
  S.text(span(m + Y1_BLOCK), L + W, 22, { size: 8.5, font: 'text', color: c.soft, align: 'right' });
  monthLine(S, L, 29, W, 172, m + Y1_BLOCK, c, { notes: true });
}

// The year as a route map: thirteen lines across, and every column is one weekday.
function wall(S, W, H, c) {
  const M = 14, x0 = 48, p = (W - x0 - 26) / 28, y0 = 72, rh = (H - y0 - 40) / 13;
  stars(S, 0, 0, W, H, 420, c);
  S.text('calendar without rulers.', M, 33, { size: shrink('calendar without rulers.', W - 2 * M, 74, 'display'), font: 'display', color: c.ink });
  legend(S, M, 45, 9, c, 30, 6); 
  for (let i = 0; i < 28; i++) S.text(WEEK[i % 7][0], x0 + (i + .5) * p, 57, { size: 8, font: 'bold', color: i % 7 === 6 ? c.sat : c.soft, align: 'center' });
  for (let m = 0; m < 13; m++) {
    const Y = y0 + m * rh + 8, s = Y1 + m * 28, at = (d, k) => [x0 + (d - s) * p, Y + (k ? Math.min(k, 1) * 4.6 + Math.max(0, k - 1) * 1.9 : 0)];
    for (const q of oneRuns) { const t = track(q, q.lane, s, s + 28, at); if (t.length) S.curve(t, c.planet[q.planet], .85); }
    S.line(x0 - 3, Y, x0 + 28 * p + 3, Y, c.main, .9);
    S.text(MONTHS[m], M, Y + 1.4, { size: 12.5, font: 'display', color: c.ink });
    S.text(monthDays(m + Y1_BLOCK)[0].greg, M, Y + 5.6, { size: 7, font: 'text', color: c.soft });
    for (const d of monthDays(m + Y1_BLOCK)) {
      const X = x0 + (d.day - .5) * p;
      moon(S, X, Y, 1.75, d.phase, c);
      S.text(String(d.day), X, Y - 2.7, { size: 7.5, font: 'bold', color: d.weekday === 6 ? c.sat : c.ink, align: 'center' });
      S.text(d.greg.split(' ')[1], X + 1.9, Y + 2.9, { size: 4.8, font: 'text', color: c.soft });
      const ev = d.ev.filter(e => e.kind !== 'moon'); if (!ev.length) continue;
      const s = ev.map(e => e.name).join(', '), size = shrink(s, Math.min(38, (W - 5 - X) / .955), 5.8, 'bold'), l = widthOf(s, size, 'bold'), u = [.955, -.296], v = [-.296, -.955], q = (a, b) => [X + 1 + u[0] * a + v[0] * b, Y - 5.6 + u[1] * a + v[1] * b];
      S.poly([q(0, -.5), q(l, -.5), q(l, 1.6), q(0, 1.6), q(0, -.5)], c.bg);
      S.text(s, ...q(0, 0), { size, font: 'bold', color: ev.length === 1 && ev[0].planet ? c.planet[ev[0].planet] : c.ink, rot: -.3 });
    }
  }
  looseRows(S, M, H - 24, 76, c);
  lines(S, HOW, W / 2 - 34, H - 27, 7.5, c.ink); lines(S, CREDIT, W - M - 72, H - 27, 6.8, c.soft);
}

const BRIEF = [[' goes retrograde', ' retrograde'], [' goes direct', ' direct'], ['penumbral lunar', 'lunar'], ['annular solar', 'solar'], ['International Women’s', 'Women’s']];
const brief = s => BRIEF.reduce((t, [a, b]) => t.replace(a, b), s);

// The list fills everything under the lock screen clock.
function phone(S, W, H, m, c) {
  stars(S, 0, 0, W, H, 260, c);
  if (m < 0) { yearLine(S, 8, H * .31, W - 14, H * .6, c, { pitch: 5.5, r: 1.6, size: 15 }); return; }
  const { name, start: s, len } = BLOCKS[m], list = monthDays(m), z = list[len - 1];
  const on = lanesIn(m), n = Math.max(1, ...on.map(q => q[1])), X = 7, pitch = 3.3, tx = X + n * pitch + 2.5;
  const y = H * .295, h = H * .645, rh = h / len, at = (d, k) => [X + k * pitch, y + (d - s) * rh];
  S.text(name + '.', 4, H * .283, { size: 36, font: 'display', color: c.ink });
  S.text(`${list[0].greg} to ${z.greg}, ${z.gregYear}`, W - 4, H * .283, { size: 10, font: 'text', color: c.soft, align: 'right' });
  for (const d of list) if (d.weekday === 0 && d.day > 1) S.line(tx, y + (d.day - 1) * rh, W - 3, y + (d.day - 1) * rh, c.line, .25);
  for (const [q, k] of on) S.curve(track(q, k, s, s + len, at), c.planet[q.planet], 1.3);
  S.line(X, y, X, y + h, c.main, 1);
  for (const d of list) {
    const Y = y + (d.day - .5) * rh, sat = d.weekday === 6;
    moon(S, X, Y, 2.6, d.phase, c);
    S.text(String(d.day), tx + 10, Y + 2.3, { size: 18, font: 'bold', color: sat ? c.sat : c.ink, align: 'right' });
    S.text(`${WEEK[d.weekday].slice(0, 2)} ${d.greg}`, tx + 11.5, Y + 1.7, { size: 11, font: 'text', color: sat ? c.sat : c.soft });
    const main = d.ev.filter(e => e.kind !== 'moon');
    let ev = (main.length ? main : d.ev).map(e => ({ name: brief(e.name), planet: e.planet }));
    if (ev.length > 2) ev = [ev[0], { name: ev.slice(1).map(e => e.name).join(', ') }];
    const ex = tx + 31, size = ev.length > 1 ? 9.4 : 14;
    ev.forEach((e, i) => S.text(e.name, ex, Y + (i - (ev.length - 1) / 2) * 3.15 + (ev.length > 1 ? 1.15 : 1.9), { size: shrink(e.name, W - 3 - ex, size, 'bold'), font: 'bold', color: e.planet ? c.planet[e.planet] : c.ink }));
  }
  if (s < Y1) S.text('Weekdays here run one ahead until April 4, 2027.', W / 2, H * .965, { size: 8.5, font: 'text', color: c.soft, align: 'center' });
}

const SIZE = { letter: [215.9, 279.4], a4: [210, 297], tabloid: [279.4, 431.8], a3: [297, 420], phone: [129, 279.6] };

// Every format is { w, h, pages, page(surface, index) }.
export function format(kind, { paper = 'letter', month = 0, tone = 'light' } = {}) {
  const us = paper === 'letter', c = tone === 'dark' ? DARK : LIGHT;
  if (kind === 'scroll') {
    const [w, h] = SIZE[paper];
    return { w, h, pages: 7, bg: c.bg, page(S, i) { // left halves are strips 1 to 7, right halves 8 to 14
      strip(S, 0, w / 2, h, i, c); strip(S, w / 2, w / 2, h, i + 7, c);
      S.line(w / 2, 4, w / 2, h - 4, c.soft, .2, '1 1.6');
    } };
  }
  if (kind === 'wall') { const [w, h] = SIZE[us ? 'tabloid' : 'a3']; return { w, h, pages: 1, bg: c.bg, page: S => wall(S, w, h, c) }; }
  if (kind === 'phone') { const [w, h] = SIZE.phone; return { w, h, pages: 1, bg: c.bg, page: S => phone(S, w, h, month, c) }; }
  if (us) { // one A5 page on each letter sheet, with trim marks
    const [w, h] = SIZE.letter, ox = (w - 148) / 2, oy = (h - 210) / 2;
    return { w, h, pages: 15, bg: c.bg, page(S, i) {
      insertPage(shift(S, ox, oy), i, c);
      for (const x of [ox, ox + 148]) { S.line(x, oy - 9, x, oy - 2, c.soft, .2); S.line(x, oy + 212, x, oy + 219, c.soft, .2); }
      for (const y of [oy, oy + 210]) { S.line(ox - 9, y, ox - 2, y, c.soft, .2); S.line(ox + 150, y, ox + 157, y, c.soft, .2); }
    } };
  }
  return { w: 297, h: 210, pages: 8, bg: c.bg, page(S, i) { // two A5 pages on each A4 sheet
    insertPage(S, i * 2, c);
    if (i < 7) insertPage(shift(S, 148.5, 0), i * 2 + 1, c);
    S.line(148.5, 3, 148.5, 207, c.soft, .2, '1 1.6');
  } };
}

const shift = (S, dx, dy) => ({
  text: (s, x, y, o) => S.text(s, x + dx, y + dy, o),
  line: (a, b, x, y, ...r) => S.line(a + dx, b + dy, x + dx, y + dy, ...r),
  circle: (x, y, ...r) => S.circle(x + dx, y + dy, ...r),
  curve: (p, ...r) => S.curve(p.map(q => [q[0] + dx, q[1] + dy]), ...r),
  ribbon: S.ribbon && ((p, a, b, c) => S.ribbon(p.map(q => [q[0] + dx, q[1] + dy]), [a[0] + dx, a[1] + dy], [b[0] + dx, b[1] + dy], c)),
  poly: (p, f) => S.poly(p.map(q => [q[0] + dx, q[1] + dy]), f),
  rect: (x, y, ...r) => S.rect(x + dx, y + dy, ...r),
});

export function paint(canvas, f, i, pxWidth) {
  canvas.width = pxWidth; canvas.height = Math.round(pxWidth * f.h / f.w);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = f.bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.scale(pxWidth / f.w, pxWidth / f.w);
  f.page(canvasSurface(ctx), i);
}

async function base64(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('font did not load');
  let s = ''; for (const b of new Uint8Array(await r.arrayBuffer())) s += String.fromCharCode(b);
  return btoa(s);
}

export async function makePdf(f, title) {
  if (!window.jspdf) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/jspdf.umd.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  const o = f.w > f.h ? 'landscape' : 'portrait', size = [f.w, f.h];
  const doc = new window.jspdf.jsPDF({ unit: 'mm', format: size, orientation: o, compress: true });
  for (const [file, name] of [['space-grotesk-400', FONT.text], ['space-grotesk-700', FONT.bold]]) {
    doc.addFileToVFS(file + '.ttf', await base64(`fonts/${file}.ttf`)); doc.addFont(file + '.ttf', name, 'normal');
  }
  doc.setProperties({ title, author: 'M.K. Muere' });
  for (let i = 0; i < f.pages; i++) { if (i) doc.addPage(size, o); const S = pdfSurface(doc); if (f.bg !== '#ffffff') S.rect(0, 0, f.w, f.h, f.bg); f.page(S, i); }
  return doc.output('blob');
}
