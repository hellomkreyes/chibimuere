// The fold-out map: a sheet of 12 hinged panels, islands that rise out of it, a boat that finds its own way by sea.
import { T, C, U, cel, print, canvas, texture, m, mesh, group, box, ball, seeded, eyes, pot, terraces, chest, loom, hills, jar, tree, bangka, candle, volcano, tallTree, swell, rainbow, coil, rice, abaca, bundle, shells, bowl } from './kit.js';
import { PH } from './geo.js';

const X0 = -20, Y0 = -14, W = 500, H = 694, COLS = 4, ROWS = 3;
export const at = (x, y) => new T.Vector3((x-230)/100, 0, (y-333)/100);
// x, y: where it stands. sea: where the boat ties up. side: which side the label sits on.
export const STOPS = {
  Ifugao:{ x:200, y:104, sea:[266,142], side:1, make:terraces, s:.5 }, Bolinao:{ x:138, y:126, sea:[84,160], side:-1, make:chest, s:.46 },
  Panay:{ x:258, y:346, sea:[204,386], side:-1, make:loom, s:.44 }, Bohol:{ x:340, y:402, sea:[392,430], side:1, make:hills, s:.46 },
  Siquijor:{ x:304, y:432, sea:[262,462], side:-1, make:pot, s:.46 }, Palawan:{ x:92, y:398, sea:[42,356], side:-1, make:jar, s:.5 },
  Davao:{ x:414, y:512, sea:[440,584], side:1, make:tree, s:.52 },
  Overseas:{ x:436, y:236, sea:[402,262], side:-1, make:candle, s:.62 },
};
const pr = (lo, la) => [(lo-116.5)*Math.cos(12*Math.PI/180)*44, (19-la)*44];
const ll = (n, who, lo, la, wide) => ({ n, who, wide, p:at(...pr(lo, la)) });
export const LABELS = {
  origins:[ll('balyán','Bikol',123.6,13.3), ll('balyán-an','Hanunóo',120.6,12.9,1), ll('babaylan','Visayas',123.6,10.9), ll('balian','Subanen',122.5,8.1), ll('walian','Maranao',124.4,7.55,1), ll('beylan','Manobo',125.6,8.45)],
  names:[ll('baglan','Ilocano',119.5,18), ll('mumbaki','Ifugao',122.1,16.8), ll('managanito','Pangasinan',118.5,15.4), ll('katalonan','Tagalog',122.3,14.1), ll('balyán','Bikol',124.7,13.1), ll('ma-aram','Karay-a',121.4,11.35), ll('babaylan','Visayas',125,10.85), ll('babalyan','Tagbanwa',118.4,10), ll('bälyan','Palaw’an',117.5,8.2), ll('balian','Subanen',122.6,8.05), ll('baylan','Talaandig',125.1,8.45), ll('mabalian','Bagobo',125.2,6.75)],
};
// Things that stand on the map in one chapter only. The label hangs just in front of each one.
const pl = (make, s, lo, la, who) => { const [x, y] = pr(lo, la); return { make, s, x, y, who }; };
export const PLACES = {
  diwatas:{ Lacapati:pl(rice,.5,121.1,15.4,'Tagalog'), Varangao:pl(rainbow,.6,125.6,12.4,'Visayas'), Sidapa:pl(tallTree,.46,121.9,11.7,'Panay'), Lalahon:pl(volcano,.52,123.2,9.95,'Negros'), Maguayen:pl(swell,.6,119.9,8.4,'Visayas'), Baitpandi:pl(abaca,.5,124.8,6.8,'Bagobo'), Diwata:pl(bowl,.46,126.1,8.5,'Mandaya'), Bakunawa:pl(coil,.55,124.9,15.4,'Visayas') },
  services:{ harvest:pl(rice,.5,120.9,15.6,'Tagalog'), girls:pl(swell,.5,124.6,15.3,'Tagalog'), healer:pl(jar,.5,122.3,11.3,'Visayas'), diviner:pl(shells,.5,124.9,11.0,'Visayas'), farewell:pl(bangka,.17,120.6,9.2,'Visayas'), medicine:pl(bundle,.52,124.5,6.9,'Bagobo'), birth:pl(bowl,.5,126.1,8.6,'Mandaya') },
};

const RINGS = [...PH.matchAll(/M([^Z]*)Z/g)].map((r) => r[1].split('L').map((q) => q.split(' ').map(Number))).filter((r) => r.every(([, y]) => y > Y0+4)); // anything off the sheet stays off
const inside = (ring, x, y) => { let c = false; for (let i = 0, j = ring.length-1; i < ring.length; j = i++) { const [a,b] = ring[i], [d,e] = ring[j]; if ((b > y) !== (e > y) && x < (d-a)*(y-b)/(e-b)+a) c = !c; } return c; };

function sheetArt(k) {
  const s = 3, c = canvas(W*s, H*s), g = c.getContext('2d'), rnd = seeded(11); g.scale(s, s); g.translate(-X0, -Y0);
  g.fillStyle = k.sea; g.fillRect(X0, Y0, W, H); g.fillStyle = k.sea2; g.fillRect(X0, Y0, 125, H); g.fillRect(X0+250, Y0, 125, H);
  g.strokeStyle = k.wave; g.lineWidth = 1.7; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const x = rnd()*440, y = rnd()*650; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x+6, y-6, x+12, y); g.quadraticCurveTo(x+18, y+6, x+24, y); g.stroke(); }
  const p = new Path2D(PH); g.save(); g.translate(-2, 6); g.fillStyle = k.deep; g.fill(p); g.restore(); g.fillStyle = k.land; g.fill(p);
  g.strokeStyle = k.fold; g.lineWidth = 1; for (let i = 1; i < COLS; i++) { g.beginPath(); g.moveTo(X0+i*125, Y0); g.lineTo(X0+i*125, Y0+H); g.stroke(); } for (let i = 1; i < ROWS; i++) { g.beginPath(); g.moveTo(X0, Y0+i*H/ROWS); g.lineTo(X0+W, Y0+i*H/ROWS); g.stroke(); }
  g.strokeStyle = C.cream; g.lineWidth = 12; g.strokeRect(X0, Y0, W, H); return texture(c);
}
function backArt() { const c = canvas(256, 480), g = c.getContext('2d'); g.fillStyle = C.cream; g.fillRect(0,0,256,480); g.strokeStyle = '#e4d2ac'; g.lineWidth = 6; g.strokeRect(14,14,228,452); return texture(c); }

export function buildChart() {
  const root = new T.Group(), sheet = new T.Group(), pw = W/100/COLS, ph = H/100/ROWS;
  const front = print(sheetArt({ sea:C.sea, sea2:C.sea2, wave:C.wave, deep:'#11616b', land:'#3f9f7c', fold:'#0f5f69' }), sheetArt({ sea:'#1b1a52', sea2:'#25246a', wave:'#5a57b5', deep:'#100e38', land:'#24505f', fold:'#100e38' })), back = print(backArt());
  const rows = [], cols = [];
  let parent = sheet;
  for (let r = 0; r < ROWS; r++) {
    const R = new T.Group(); R.position.z = r ? ph : 0; parent.add(R); parent = R; if (r) rows.push(R);
    let P = R;
    for (let i = 0; i < COLS; i++) {
      const K = new T.Group(); K.position.x = i ? pw : 0; P.add(K); P = K; if (i) { cols.push(K); K.userData.sign = i%2 ? 1 : -1; }
      const g = new T.PlaneGeometry(pw, ph), uv = g.attributes.uv; g.rotateX(-Math.PI/2); g.translate(pw/2, 0, ph/2);
      for (let q = 0; q < uv.count; q++) uv.setXY(q, (i+uv.getX(q))/COLS, 1-(r+1-uv.getY(q))/ROWS);
      const b = new T.PlaneGeometry(pw, ph); b.rotateX(Math.PI/2); b.translate(pw/2, -.002, ph/2); K.add(mesh(g, front), mesh(b, back));
    }
  }
  sheet.position.copy(at(X0, Y0));
  const home = sheet.position.clone();
  // f = 1 is folded into a packet, f = 0 is flat on the table.
  const fold = { rows:1, cols:1, set() { rows.forEach((R, i) => { R.rotation.x = (i%2 ? 1 : -1)*Math.PI*.985*fold.rows; }); cols.forEach((K) => { K.rotation.z = K.userData.sign*Math.PI*.985*fold.cols; }); } };
  fold.set();
  const shadow = mesh(new T.PlaneGeometry(W/100, H/100), cel('#120718', { night:'#07061c', k:0 }), -.12, -.34, .2); shadow.rotation.x = -Math.PI/2;

  // Islands: each one is its own little block, so they can come up in a wave from north to south.
  const top = cel(C.leaf, { night:'#2c6a74', k:.12 }), side = cel(C.soil, { night:'#0d0b2c', k:.42 }), lands = new T.Group(), rnd = seeded(5);
  RINGS.forEach((ring) => {
    const s = new T.Shape(ring.map(([x, y]) => { const p = at(x, y); return new T.Vector2(p.x, -p.z); }));
    const g = new T.ExtrudeGeometry(s, { depth:.085, bevelEnabled:false }); g.rotateX(-Math.PI/2);
    const o = new T.Mesh(g, [top, side]); o.userData.lat = Math.min(...ring.map((p) => p[1]));
    const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]), w = Math.max(...xs)-Math.min(...xs), h = Math.max(...ys)-Math.min(...ys);
    for (let i = 0; i < Math.min(16, w*h/650); i++) { // a few mountains, away from the landmarks
      const x = Math.min(...xs)+rnd()*w, y = Math.min(...ys)+rnd()*h, r = 5+rnd()*5;
      if (![[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([a,b]) => inside(ring, x+a, y+b)) || Object.values(STOPS).some((q) => Math.hypot(q.x-x, q.y-y) < 40)) continue;
      const p = at(x, y), c = mesh(new T.ConeGeometry(r/100, r/62, 6), m(i%2 ? C.pine : C.leafD), p.x, .085+r/124, p.z); o.add(c);
    }
    o.scale.y = .001; lands.add(o);
  });

  const marks = {};
  Object.entries(STOPS).forEach(([n, s]) => { const g = s.make(), p = at(s.x, s.y); g.position.set(p.x, .085, p.z); g.rotation.y = -.12; g.userData.s = s.s; g.scale.setScalar(.001); marks[n] = g; });

  // One group per chapter, asleep until its ribbon is pulled.
  const extras = {}; Object.entries(PLACES).forEach(([k, set]) => { extras[k] = {}; Object.entries(set).forEach(([n, q]) => { const g = q.make(), p = at(q.x, q.y); g.position.set(p.x, .085, p.z); g.rotation.y = -.12; g.userData.s = q.s; g.scale.setScalar(.001); g.visible = false; extras[k][n] = g; }); });
  const light = candle(); light.position.set(3.02, -.34, 1.75); light.scale.setScalar(1.05);

  const EY = [[180,150],[215,205],[268,340],[330,300],[292,398],[98,378],[352,404],[415,470],[300,500],[380,540],[400,575],[240,250]].map(([x, y], i) => { const e = eyes(.045, i), p = at(x, y); e.position.set(p.x, .2, p.z); return e; });
  const watcher = eyes(.075, 2.2); watcher.position.copy(at(52, 548)).setY(.1);

  const boat = new T.Group(), hull = bangka(); hull.scale.setScalar(.17); boat.add(hull); boat.scale.setScalar(.001);
  const chart = group(shadow, sheet, lands, Object.values(marks), Object.values(extras).flatMap(Object.values), EY, watcher, boat, light);
  root.add(chart); root.visible = false;
  shadow.scale.setScalar(.001);
  return { root, sheet, home, fold, shadow, lands, marks, extras, light, eyes:[...EY, watcher], watcher, boat, hull, size:{ w:W/100, h:H/100 } };
}

// ---- Sea routes: A* over a coarse grid of the map, so the boat never crosses land.
const CELL = 4, GW = Math.ceil(W/CELL), GH = Math.ceil(H/CELL);
let cost;
function grid() {
  const c = canvas(GW, GH), g = c.getContext('2d', { willReadFrequently:true }); g.scale(1/CELL, 1/CELL); g.translate(-X0, -Y0); g.fill(new Path2D(PH));
  const a = g.getImageData(0, 0, GW, GH).data; cost = new Float32Array(GW*GH);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let near = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const u = x+i, v = y+j; if (u >= 0 && v >= 0 && u < GW && v < GH && a[(v*GW+u)*4+3] > 90) near = Math.max(near, 4-Math.max(Math.abs(i), Math.abs(j))); }
    cost[y*GW+x] = near === 4 ? 60 : x < 5 || y < 5 || x > GW-6 || y > GH-6 ? 30 : 1+near*1.6; }
}
export function route(from, to) {
  if (!cost) grid();
  const cell = ([x, y]) => Math.round((y-Y0)/CELL)*GW+Math.round((x-X0)/CELL), A = cell(from), B = cell(to), dist = new Map([[A, 0]]), prev = new Map(), open = [[0, A]], bx = B%GW, by = (B/GW)|0;
  while (open.length) {
    let b = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[b][0]) b = i;
    const [, n] = open.splice(b, 1)[0]; if (n === B) break; const x = n%GW, y = (n/GW)|0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = x+i, v = y+j; if ((!i && !j) || u < 0 || v < 0 || u >= GW || v >= GH) continue; const q = v*GW+u, d = dist.get(n)+cost[q]*(i && j ? 1.414 : 1); if (d < (dist.get(q) ?? Infinity)) { dist.set(q, d); prev.set(q, n); open.push([d+Math.hypot(u-bx, v-by), q]); } }
  }
  const cells = [B]; while (prev.has(cells[0])) cells.unshift(prev.get(cells[0]));
  const pts = [at(...from)]; for (let i = 4; i < cells.length-3; i += 5) pts.push(at((cells[i]%GW)*CELL+X0, ((cells[i]/GW)|0)*CELL+Y0)); pts.push(at(...to));
  return new T.CatmullRomCurve3(pts, false, 'centripetal');
}

// ---- The secret: the Bakunawa, the serpent that eats the moon.
export function buildSerpent() {
  const g = new T.Group(), moonAt = new T.Vector3(-1.55, 1.75, -1.5);
  const moon = ball(.34, cel('#fff1c4', { night:'#fff1c4', glow:true }), 0, 0, 0); moon.position.copy(moonAt); moon.scale.setScalar(.001);
  const path = new T.CatmullRomCurve3([[-2,-1.4,2.6],[-1.95,-.3,2.35],[-1.7,.6,2],[-1.3,.75,1.5],[-1.05,.1,1.1],[-1,-.3,.8],[-.85,.35,.4],[-.3,1.2,0],[.12,1.95,-.45],[-.3,2.42,-.9],[-.95,2.2,-1.3],[-1.5,1.78,-1.49]].map((p) => new T.Vector3(...p)), false, 'centripetal');
  const skin = cel('#2b7f86', { night:'#3f8f9b', k:.45 }), belly = cel(C.gold, { night:C.gold, k:.3 }), fin = cel(C.red, { night:'#c9304a', k:.3 }), N = 64, body = new T.Group();
  for (let i = 0; i < N; i++) { const r = .15*Math.sin(Math.PI*Math.min(1, .12+(N-i)/N*.9)*.62)+.02, b = mesh(new T.SphereGeometry(r, 14, 10), i%4 === 3 ? belly : skin); if (i%4 === 1 && i > 2) { const f = mesh(new T.ConeGeometry(r*.4, r*1.1, 4), fin, 0, r*1.2, 0); b.add(f); } body.add(b); }
  const jaw = (up) => { const j = new T.Group(), s = mesh(new T.SphereGeometry(.2, 18, 10, 0, Math.PI*2, 0, Math.PI/2), skin); s.scale.set(.85, up ? .8 : .45, 1.5); s.position.z = .22; if (!up) s.rotation.x = Math.PI; j.add(s); const mouth = mesh(new T.CircleGeometry(.19, 20), cel(C.wine, { night:'#7d1524', k:0 }), 0, 0, .22); mouth.scale.set(.85,1.5,1); mouth.rotation.x = Math.PI/2; j.add(mouth); for (let i = 0; i < 6; i++) { const a = -1.1+i*.44, t = mesh(new T.ConeGeometry(.022, .08, 5), cel(C.cream, { night:C.cream, k:0 }), Math.sin(a)*.15, up ? -.035 : .035, .22+Math.cos(a)*.27); if (up) t.rotation.x = Math.PI; j.add(t); } return j; };
  const head = new T.Group(); head.scale.setScalar(1.35); const upper = jaw(true), lower = jaw(false); head.add(upper, lower);
  [-1,1].forEach((s) => { upper.add(ball(.05, cel(C.gold, { glow:true }), s*.1, .13, .24), ball(.024, C.ink, s*.115, .145, .275)); const h = mesh(new T.ConeGeometry(.035, .26, 6), belly, s*.09, .2, .02); h.rotation.x = -.9; upper.add(h); });
  g.add(moon, body, head); body.visible = head.visible = false;
  const S = { t:0, jaw:0, shake:0 }, up = new T.Vector3(0,1,0);
  const pose = (time = 0) => {
    const p = new T.Vector3(), q = new T.Vector3(); body.visible = head.visible = S.t > .02;
    body.children.forEach((b, i) => { const t = Math.max(0, S.t-.012-i*.0118); path.getPointAt(Math.min(1, t), p); const w = Math.sin(time*2-i*.35)*.02+Math.sin(time*40+i)*.025*S.shake; b.position.set(p.x+w, p.y+w*.6, p.z); b.visible = t > 0; });
    path.getPointAt(Math.min(1, S.t), p); path.getTangentAt(Math.min(1, S.t), q); head.position.copy(p); head.position.x += Math.sin(time*44)*.05*S.shake; head.up.copy(up); head.lookAt(head.getWorldPosition(new T.Vector3()).add(q)); upper.rotation.x = -.75*S.jaw; lower.rotation.x = .5*S.jaw;
  };
  return { g, moon, S, pose, head };
}
