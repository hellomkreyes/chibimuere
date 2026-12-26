// Every hologram is a cloud of letters. A shape is a list of points sampled from simple 3D parts:
// mostly along the edges, so it reads as a drawing, with some scattered over the faces.
import * as T from './lib/three.module.min.js';
export const COUNT = 4200;
const rand = Math.random, V = (x, y, z) => new T.Vector3(x, y, z);

function put(geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
  geo.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(s, s, s)));
  return geo;
}
const box = (w, h, d, ...at) => put(new T.BoxGeometry(w, h, d), ...at);
const cyl = (a, b, h, ...at) => put(new T.CylinderGeometry(a, b, h, 28), ...at);
const ring = (R, r, ...at) => put(new T.TorusGeometry(R, r, 5, 48), ...at);
const line = (pts, closed = false) => ({ line: closed ? [...pts, pts[0]] : pts });

function sample(parts, n = COUNT, faces = .3) {
  const segs = [], tris = []; let L = 0, A = 0;
  const seg = (a, b, k = 1) => { L += a.distanceTo(b) * k; segs.push([L, a, b]); };
  for (const g of parts) {
    if (g.line) { for (let i = 1; i < g.line.length; i++) seg(g.line[i-1], g.line[i], 1.6); continue; }
    const e = new T.EdgesGeometry(g, 25).attributes.position;
    for (let i = 0; i < e.count; i += 2) seg(V().fromBufferAttribute(e, i), V().fromBufferAttribute(e, i+1));
    const p = (g.index ? g.toNonIndexed() : g).attributes.position;
    for (let i = 0; i < p.count; i += 3) { const [a, b, c] = [0,1,2].map((k) => V().fromBufferAttribute(p, i+k));
      A += b.clone().sub(a).cross(c.clone().sub(a)).length(); tris.push([A, a, b, c]); }
  }
  const find = (l, v) => { let a = 0, b = l.length-1; while (a < b) { const m = (a+b) >> 1; l[m][0] < v ? a = m+1 : b = m; } return l[a]; };
  const out = new Float32Array(n*3), v = V();
  for (let i = 0; i < n; i++) {
    if (tris.length && (i/n < faces || !segs.length)) { let [, a, b, c] = find(tris, rand()*A), u = rand(), w = rand(); if (u+w > 1) { u = 1-u; w = 1-w; }
      v.copy(a).multiplyScalar(1-u-w).addScaledVector(b, u).addScaledVector(c, w); }
    else { const [, a, b] = find(segs, rand()*L); v.lerpVectors(a, b, rand()); }
    v.toArray(out, i*3);
  }
  return out;
}
const crescent = (r, x, y, z = 0) => { const p = [], a = .95;
  for (let i = 0; i <= 40; i++) { const t = a + (i/40)*(Math.PI*2 - 2*a); p.push(V(x+Math.cos(t)*r, y+Math.sin(t)*r, z)); }
  const x2 = Math.cos(a)*r, h = Math.sin(a)*r, d = r*.42, R = Math.hypot(x2-d, h), b = Math.atan2(h, x2-d);
  for (let i = 0; i <= 30; i++) { const t = -b - (i/30)*(Math.PI*2 - 2*b); p.push(V(x+d+Math.cos(t)*R, y+Math.sin(t)*R, z)); }
  return line(p, true); };

export const SHAPES = {
  phone: () => sample([box(1.35,2.5,.16), box(1.15,2.05,.01,0,0,.09), box(.36,.05,.02,0,1.14,.09), crescent(.42,0,.25,.1), crescent(.36,0,.25,.1), box(.8,.02,.01,0,-.5,.1), box(.55,.02,.01,0,-.68,.1)], COUNT, .22),
  crt: () => sample([box(2.1,1.65,.3,0,.45,.5), box(1.5,1.2,.7,0,.42,0), box(1.65,1.2,.02,0,.48,.66), box(.9,.16,.7,0,-.48,.2), box(2.1,.12,.75,0,-.82,.95),
    ...[0,1,2].map((r) => box(1.85,.02,.02,0,-.75,.72+r*.2)), line([V(-.6,.8,.68),V(-.38,.62,.68),V(-.6,.44,.68)]), box(.42,.05,.01,-.02,.42,.68)], COUNT, .2),
  floppy: () => sample([box(2.2,2.2,.12), box(1.15,.72,.14,.1,.74,.01), box(.26,.5,.16,.36,.74,.01), box(1.7,1.05,.14,0,-.52,0), ...[.18,-.02,-.22].map((y) => box(1.35,.015,.15,0,-.45+y,0)), box(.16,.16,.14,.92,-.95,0)], COUNT, .22),
  switch: () => sample([box(1.3,2.1,.14), cyl(.34,.38,.14,0,0,.12,Math.PI/2), cyl(.13,.17,.95,0,.3,.52,.95), put(new T.SphereGeometry(.2,12,8),0,.6,.92), cyl(.08,.08,.05,0,.86,.09,Math.PI/2), cyl(.08,.08,.05,0,-.86,.09,Math.PI/2),
    line([V(0,-1.05,0),V(.05,-1.3,0),V(.35,-1.4,0),V(.7,-1.3,.1),V(.95,-1.45,.1)])], COUNT, .3),
  candle: () => sample([cyl(.42,.46,1.35,0,-.35,0), cyl(1.0,.85,.14,0,-1.1,0), ring(.24,.05,1.15,-1.05,0), line([V(0,.32,0),V(.03,.45,0),V(0,.56,0)]),
    put(new T.LatheGeometry([[0,0],[.14,.1],[.21,.28],[.17,.5],[.08,.72],[0,.95]].map((p) => new T.Vector2(...p)),20),0,.5,0), line([V(.42,.3,.1),V(.45,.05,.12),V(.44,-.1,.12)])], COUNT, .55),
  lock: () => sample([box(1.7,1.35,.5,0,-.45,0), ...[-.12,.12].map((z) => line([V(-.55,.22,z),V(-.55,.65,z),...Array.from({length:17},(_,i)=>V(-Math.cos(i/16*Math.PI)*.55,.65+Math.sin(i/16*Math.PI)*.55,z)),V(.55,.22,z)])),
    ...[-.12,.12].map((z) => line([V(-.36,.22,z),V(-.36,.65,z),...Array.from({length:17},(_,i)=>V(-Math.cos(i/16*Math.PI)*.36,.65+Math.sin(i/16*Math.PI)*.36,z)),V(.36,.22,z)])), cyl(.16,.16,.04,0,-.35,.27,Math.PI/2), box(.12,.4,.04,0,-.62,.27)], COUNT, .25),
  ring: () => sample([ring(1.35,.02,0,-.35,0,Math.PI/2), ring(.55,.02,0,-.35,0,Math.PI/2), ...Array.from({length:8},(_,i) => { const a = i/8*Math.PI*2, x = Math.sin(a)*1.35, z = Math.cos(a)*1.35;
    return [box(.52,.4,.16,x,.02,z,0,a), box(.38,.27,.02,x+Math.sin(a+Math.PI)*.09,.02,z+Math.cos(a+Math.PI)*.09,0,a), box(.2,.12,.12,x,-.24,z,0,a)]; }).flat(), crescent(.4,0,.75)], COUNT, .2),
  book: () => sample([put(new T.BoxGeometry(1.35,.06,1.8),-.68,-.4,0,0,0,-.16), put(new T.BoxGeometry(1.35,.06,1.8),.68,-.4,0,0,0,.16), ...Array.from({length:6},(_,i) => [-1,1].map((s) => line([V(s*.25,-.31+.04,-.7+i*.28),V(s*1.15,-.17+.04,-.7+i*.28)]))).flat(), crescent(.5,0,.75)], COUNT, .25),
};
// Turn a list of 2D strokes (from the sigil maker) into a hologram.
export const sigilCloud = (pts) => sample([line(pts.map(([x, y]) => V(x, y, 0))), line(pts.map(([x, y]) => V(x, y, .05))),
  line(Array.from({length:49},(_,i) => V(pts[0][0]+Math.cos(i/24*Math.PI)*.12, pts[0][1]+Math.sin(i/24*Math.PI)*.12, 0))), line(Array.from({length:65},(_,i) => { const t = 2.0+i/64*5.42; return V(Math.cos(t)*1.55, Math.sin(t)*1.55, 0); })), line([V(0,1.66,0),V(0,1.44,0)])], COUNT, 0);
