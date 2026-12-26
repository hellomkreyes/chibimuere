// The sigil maker: a wish, minified, then traced across a QWERTY keyboard.
const KEYS = {}; ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].forEach((row, y) => [...row].forEach((k, x) => { KEYS[k] = [x + y*.45, y]; }));
export function compile(text) {
  const letters = text.toUpperCase().normalize('NFD').replace(/[^A-Z]/g, ''), novowels = letters.replace(/[AEIOU]/g, '');
  const key = [...new Set(novowels || letters)].join('');
  if (!key) return null;
  let p = [...key].map((k) => KEYS[k]);
  if (p.length < 3) p = [...p, [p[0][0]+1.5, 1.8], [p[0][0]-1.2, .4]]; // very short wishes still get a shape
  const xs = p.map((a) => a[0]), ys = p.map((a) => a[1]), cx = (Math.min(...xs)+Math.max(...xs))/2, cy = (Math.min(...ys)+Math.max(...ys))/2;
  const sx = 2.1/Math.max(1, Math.max(...xs)-Math.min(...xs)), sy = 1.7/Math.max(1, Math.max(...ys)-Math.min(...ys));
  return { letters, novowels, key, pts: p.map(([x, y]) => [(x-cx)*sx, -(y-cy)*sy]) };
}
export function draw({ pts, key }, ink, paper) {
  const q = pts.map(([x, y]) => [(x*56).toFixed(1), (-y*56).toFixed(1)]), [ax, ay] = pts.at(-2), [bx, by] = pts.at(-1), l = Math.hypot(bx-ax, by-ay) || 1, nx = -(by-ay)/l*9, ny = (bx-ax)/l*9;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" width="600" height="600"><path fill="${paper}" d="M-100-100H100V100H-100Z"/><g fill="none" stroke="${ink}" stroke-width="4" stroke-linejoin="bevel"><path d="M36-78A86 86 0 1 1-36-78" stroke-width="2"/><path d="M0-94V-80" stroke-width="2"/><circle cx="${q[0][0]}" cy="${q[0][1]}" r="7"/><path d="M${q.map((a) => a.join(' ')).join('L')}"/><path d="M${bx*56-nx} ${-by*56+ny}L${bx*56+nx} ${-by*56-ny}"/></g></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
