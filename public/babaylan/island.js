// Siquijor, up close: a round cut-out of the map with everything standing up on it.
import { T, C, cel, m, mesh, group, cyl, box, lathe, turn, seeded, eyes, pot, hut, plant, leafBlade, bangka } from './kit.js';
import { PH } from './geo.js';

function palm(h, lean, s) {
  const g = new T.Group(), pts = [0,.35,.7,1].map((t) => new T.Vector3(lean*t*t, h*t, 0)); g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 12, .05, 7), C.wood));
  const top = plant(8, .85, .24, [C.leafD, C.leaf, C.pine], 1.1); top.position.copy(pts[3]); g.add(top); g.scale.setScalar(s); return g;
}
function mountain(r, h, c, seed, n = 30) {
  const g = new T.CylinderGeometry(.02, r, h, n, 9, true), p = g.attributes.position, rnd = seeded(seed), bump = [rnd()*6, rnd()*6];
  for (let i = 0; i < p.count; i++) { const t = p.getY(i)/h+.5, a = Math.atan2(p.getZ(i), p.getX(i)), k = Math.pow(Math.max(0, 1-t), .78)*(1+.1*Math.sin(a*3+bump[0])+.06*Math.sin(a*5+bump[1]))*r + (t > .97 ? .02 : 0); p.setXYZ(i, Math.cos(a)*k, t*h - Math.pow(t,6)*.06, Math.sin(a)*k); }
  g.computeVertexNormals(); return mesh(g, m(c, { k:.3 }));
}
export function buildIsland() {
  const root = new T.Group(), rnd = seeded(9);
  const disc = new T.Group(); disc.add(cyl(3.9,3.9,.1,C.cream,0,-.36,0,72), cyl(3.74,3.74,.1,cel(C.sea2,{ night:'#25246a' }),0,-.345,0,72), cyl(3.9,3.9,.16,cel('#b9545c',{ night:'#07061c', k:0 }),-.16,-.62,.24,72));
  const wave = cel(C.wave, { night:'#5a57b5', k:0 }), waves = new T.Group();
  for (let i = 0; i < 26; i++) { const a = i/26*6.283+rnd()*.2, r = 2.95+rnd()*.6, c = new T.CatmullRomCurve3([-.2,-.1,0,.1,.2].map((x, k) => new T.Vector3(x, 0, (k%2 ? .05 : -.03)))), w = mesh(new T.TubeGeometry(c, 14, .014, 5), wave, Math.cos(a)*r, -.285, Math.sin(a)*r); w.userData.p = rnd()*6; waves.add(w); }
  // The real outline of Siquijor, softened.
  const ring = [...PH.matchAll(/M([^Z]*)Z/g)].map((q) => q[1].split('L').map((s) => s.split(' ').map(Number))).find((q) => q.every(([x, y]) => x > 298 && x < 312 && y > 425 && y < 437)).slice(0, -1);
  const land = (grow, c, y, depth) => { const pts = new T.SplineCurve([...ring, ring[0]].map(([x, y]) => new T.Vector2((x-305.2)*.5*grow, -(y-431.2)*.62*grow))).getPoints(90); const g = new T.ExtrudeGeometry(new T.Shape(pts), { depth, bevelEnabled:false }); g.rotateX(-Math.PI/2); return mesh(g, m(c), 0, y, 0); };
  const base = group(land(1.05, C.gold, -.31, .06), land(.99, C.soil, -.3, .22), land(.985, C.leaf, -.08, .08));
  const back = new T.Group(), big = mountain(1.5, 2.25, '#8a6bbd', 4), b2 = mountain(.95, 1.15, '#5d4aa3', 8), b3 = mountain(.8, .85, '#7257b0', 12);
  big.position.set(-.05,-.02,-.78); b2.position.set(-1.12,-.02,-.62); b3.position.set(1.12,-.02,-.72); back.add(big, b2, b3);

  const fire = new T.Group(), cauldron = pot(); cauldron.position.y = .16; cauldron.scale.setScalar(1.05); cauldron.userData.steam.visible = true;
  [-.5,.5].forEach((a) => fire.add(turn(cyl(.055,.055,.95,C.wood,0,.05,0,8), 0, a, Math.PI/2)));
  const flames = [[0,.2,.3],[.16,.16,.22],[-.17,.16,.24]].map(([x, y, s]) => { const f = lathe([[0,0],[.5,.25],[.42,.6],[0,1.3]], cel(x ? C.gold : '#e0662f', { glow:true }), 10); f.position.set(x, .06, .22-Math.abs(x)); f.scale.setScalar(s); f.userData.s = s; fire.add(f); return f; });
  fire.add(cauldron); fire.position.set(.28,0,.62);

  const candles = group(box(.92,.07,.3,C.wood,0,.035,0)), wicks = [];
  [[-.33,.34],[-.12,.46],[.1,.38],[.31,.28]].forEach(([x, h]) => { const f = lathe([[0,0],[.045,.05],[.035,.11],[0,.19]], cel(C.gold, { glow:true }), 8); f.position.set(x, h+.08, 0); f.userData.s = 1; wicks.push(f); candles.add(cyl(.06,.065,h,cel(C.cream,{ night:'#cbbfe6' }),x,.07+h/2,0,12), f); });
  candles.position.set(1.38,0,.72); candles.rotation.y = -.25;
  const home = hut(); home.scale.setScalar(.82); home.position.set(-1.3,0,.42); home.rotation.y = .42;
  const herbs = new T.Group(); [[0,0,.62],[.32,.12,.5],[-.3,.16,.46],[.08,.3,.36]].forEach(([x, z, s], i) => { const p = plant(7, s, s*.34, i%2 ? [C.leafL, C.leaf] : [C.leafD, C.leaf], .9); p.position.set(x, 0, z); herbs.add(p); }); herbs.position.set(-.95,0,1.12);
  const palms = [[-1.95,.0,1.25,-.25,.85],[1.95,.05,1.35,.3,.9],[1.62,-.35,1.1,.2,.7]].map(([x, z, h, l, s]) => { const p = palm(h, l, s); p.position.set(x, -.02, z); p.rotation.y = rnd()*2; return p; });
  const shrubs = [[-1.55,1.0],[.95,1.2],[1.75,.42],[-.35,.2]].map(([x, z]) => { const p = plant(6, .34, .13, [C.pine, C.leafD], .9); p.position.set(x, 0, z); return p; });
  const boat = bangka(); boat.scale.setScalar(.42); boat.position.set(-1.9,-.3,2.35); boat.rotation.y = .5;
  const watch = [[-.75,.62,-.15],[.75,.85,.02],[-1.3,.5,-.05],[1.45,.46,-.12],[-.1,1.35,-.15],[1.95,.35,.4],[-1.8,.35,.65],[-.3,.3,1.35],[.35,1.02,.05]].map(([x, y, z], i) => { const e = eyes(.055+(i%3)*.012, i*1.3); e.position.set(x, y, z); return e; });
  const pops = [back, home, fire, candles, herbs, ...palms, ...shrubs]; // the order they stand up in
  root.add(disc, waves, base, ...pops, boat, watch.length ? group(watch) : null); root.visible = false;
  const spots = { pot:new T.Vector3(.28,.62,1.12), candles:new T.Vector3(1.38,.66,.78), plants:new T.Vector3(-.98,.52,1.25), mountain:new T.Vector3(-.05,2.32,-.78) };
  const tick = (t) => {
    cauldron.userData.steam.position.y = .92+Math.sin(t*1.6)*.05; cauldron.userData.steam.rotation.y = Math.sin(t*.7)*.3;
    [...flames, ...wicks].forEach((f, i) => { const s = f.userData.s; f.scale.set(s, s*(1+.16*Math.sin(t*7+i*2.1)), s); });
    waves.children.forEach((w) => { w.position.y = -.285+Math.sin(t*1.2+w.userData.p)*.018; });
    boat.position.y = -.3+Math.sin(t*1.4)*.025; boat.rotation.z = Math.sin(t*1.1)*.05; palms.forEach((p, i) => { p.rotation.z = Math.sin(t*.8+i)*.03; });
  };
  return { root, pops, spots, eyes:watch, tick, disc, base, boat };
}
