// Shared 3D kit: the flat, printed look, and the small props on the map and on Siquijor.
import * as T from './lib/three.module.min.js';
export { T };
T.ColorManagement.enabled = false; // colours below are used exactly as written

export const C = { ink:'#1d1636', red:'#a81f33', wine:'#7d1524', gold:'#f0a830', cream:'#fbf1dc', coral:'#f3a6a0',
  sea:'#1c7f8a', sea2:'#23909a', wave:'#7fd0cc', leaf:'#4fb38a', leafD:'#2f9a72', leafL:'#8fe0ba', pine:'#1f7a62',
  soil:'#8a4a2b', wood:'#6b3a24', clay:'#a65a33', clayL:'#c98242', straw:'#8a5a2b', navy:'#17264f' };

// Shared by every material: how far into the night we are, and the moonless dark.
// `glow` is the pool of candlelight: x and z on the table, how wide it is, and how much the rest of the room falls away.
export const U = { night:{ value:0 }, dark:{ value:0 }, glow:{ value:new T.Vector4(0, 0, 4, 0) } };
const CANDLE = 'float fall = smoothstep(glow.z*.35, glow.z, distance(w.xz, glow.xy))*glow.w; c = mix(c*mix(vec3(1.), vec3(1.07,1.,.86), glow.w), c*vec3(.40,.34,.50), fall*(1.-.35*night));';

const LIGHT = new T.Vector3(-.5,.75,.5).normalize();
const NIGHT = new T.Color('#1b1a5c');
const nightOf = (c) => { const k = new T.Color(c); return k.multiplyScalar(.62).lerp(NIGHT,.5); };

// Three flat bands of light, like a screen print. `k` is how deep the shadow goes.
export function cel(day, { night, k = .3, glow = false } = {}) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { a:{ value:new T.Color(day) }, b:{ value:glow ? new T.Color(night||day) : night ? new T.Color(night) : nightOf(day) },
      night:U.night, dark:U.dark, glow:U.glow, k:{ value:glow ? 0 : k }, g:{ value:glow ? 1 : 0 }, L:{ value:LIGHT } },
    vertexShader: 'varying vec3 n, w; void main(){ n = normalize(mat3(modelMatrix)*normal); w = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 a,b,L; uniform float night,dark,k,g; uniform vec4 glow; varying vec3 n, w;
      void main(){ vec3 m = normalize(n); if(!gl_FrontFacing) m = -m; float d = dot(m,L);
        float s = d > .5 ? 0. : d > .02 ? .5 : 1.;
        vec3 c = mix(a,b,night)*(1.-k*s); if(g < .5){ ${CANDLE} } gl_FragColor = vec4(c*(1.-.55*dark*(1.-g)),1.); }`,
  });
}
// A printed sheet with a day side and a night side, shaded by how far it is folded.
export function print(day, night) {
  return new T.ShaderMaterial({
    uniforms: { d:{ value:day }, e:{ value:night||day }, night:U.night, dark:U.dark, glow:U.glow },
    vertexShader: 'varying vec2 u; varying float s; varying vec3 w; void main(){ u = uv; w = (modelMatrix*vec4(position,1.)).xyz; s = abs(normalize(mat3(modelMatrix)*normal).y); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D d,e; uniform float night,dark; uniform vec4 glow; varying vec2 u; varying float s; varying vec3 w;
      void main(){ vec3 c = mix(texture2D(d,u).rgb, texture2D(e,u).rgb, night); ${CANDLE} gl_FragColor = vec4(c*mix(.68,1.,smoothstep(.1,.95,s))*(1.-.55*dark),1.); }`,
  });
}
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const texture = (c) => { const t = new T.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t; };

const mats = {};
export const m = (c, o) => o ? cel(c, o) : (mats[c] ||= cel(c));
export function mesh(geo, mat, x = 0, y = 0, z = 0) { const o = new T.Mesh(geo, typeof mat === 'string' ? m(mat) : mat); o.position.set(x, y, z); return o; }
export const group = (...kids) => { const g = new T.Group(); kids.flat().forEach((k) => k && g.add(k)); return g; };
export const box = (w, h, d, c, x, y, z) => mesh(new T.BoxGeometry(w, h, d), c, x, y, z);
export const cyl = (r1, r2, h, c, x, y, z, n = 16) => mesh(new T.CylinderGeometry(r1, r2, h, n), c, x, y, z);
export const lathe = (pts, c, n = 28) => mesh(new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), n), c);
export const ball = (r, c, x, y, z, sy = 1) => { const b = mesh(new T.SphereGeometry(r, 20, 14), c, x, y, z); b.scale.y = sy; return b; };
const turn = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
export { turn };
// Small seeded random, so the map looks the same on every visit.
export const seeded = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

export function steam(c = C.cream) {
  const g = new T.Group();
  [[-.13, 0, .62], [.14, .12, .8]].forEach(([x, y, h], i) => {
    const pts = [0,1,2,3,4].map((k) => new T.Vector3(x + (k % 2 ? .08 : -.05) * (i ? -1 : 1), y + (h * k) / 4, 0));
    const t = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, .035, 8), cel(c, { night:'#cfc8ff', k:0 }));
    [pts[0], pts[4]].forEach((p) => t.add(mesh(new T.SphereGeometry(.035, 8, 6), t.material, p.x, p.y, p.z)));
    g.add(t);
  });
  return g;
}
export function pot() {
  const g = group(
    lathe([[0,.12],[.26,.14],[.44,.3],[.48,.5],[.43,.68],[.47,.72],[.47,.77],[.39,.77],[.38,.68]], m(C.ink, { night:'#120d33', k:.0 })),
    lathe([[.49,.7],[.53,.735],[.49,.77]], '#4b3f8f'), cyl(.39,.39,.02,C.leaf,0,.7,0,28),
    [0,2.1,4.2].map((a) => turn(cyl(.035,.03,.24,C.ink,Math.cos(a)*.3,.1,Math.sin(a)*.3), Math.sin(a)*.3, 0, -Math.cos(a)*.3)),
    turn(cyl(.028,.028,.95,C.clayL,.3,1,.05), .1, 0, -.6));
  const s = steam(); s.position.y = .92; g.add(s); g.userData.steam = s; return g;
}
export function terraces() {
  const g = new T.Group(), tops = [.62,.5,.39,.28,.18];
  tops.forEach((r, i) => { const s = cyl(r*.97, r*1.04, .13, i%2 ? C.leaf : C.leafD, 0, .065+i*.13, 0, 11); s.rotation.y = i*.35;
    const e = cyl(r*.98, r*.98, .012, '#e9f3cf', 0, .134+i*.13, 0, 11); e.rotation.y = i*.35; const t = cyl(r*.9, r*.9, .014, i%2 ? C.leaf : C.leafD, 0, .138+i*.13, 0, 11); t.rotation.y = i*.35; g.add(s, e, t); });
  g.add(box(.16,.14,.16,C.clayL,0,.72,0), mesh(new T.ConeGeometry(.19,.24,4), C.straw, 0, .9, 0)); return g;
}
export function chest() {
  const lid = mesh(new T.CylinderGeometry(.27,.27,.86,20,1,false,0,Math.PI), C.clayL, 0, .44, 0); lid.rotation.set(0,0,Math.PI/2); lid.rotation.order='YXZ';
  const g = group(box(.86,.44,.54,C.clay,0,.22,0), lid);
  [-.27,.27].forEach((x) => { const b = mesh(new T.CylinderGeometry(.285,.285,.08,20,1,false,0,Math.PI), C.wood, x,.44,0); b.rotation.set(0,0,Math.PI/2); g.add(b, box(.08,.45,.57,C.wood,x,.22,0)); });
  g.add(box(.88,.06,.57,C.wood,0,.44,0), box(.16,.2,.06,C.gold,0,.42,.28)); return g;
}
export function loom() {
  const g = group([-.42,.42].map((x) => cyl(.045,.045,1.02,C.wood,x,.51,0)), box(.98,.07,.07,C.wood,0,.98,0), box(.72,.76,.05,C.red,0,.54,0));
  [.8,.28].forEach((y) => g.add(box(.725,.07,.06,C.gold,0,y,0)));
  for (let i = 0; i < 6; i++) g.add(turn(box(.15,.045,.062,C.cream,-.25+i*.1,.54,0), 0, 0, i%2 ? -.8 : .8));
  return g;
}
export function hills() {
  const dome = (r, h, c, x, z) => { const d = lathe([[r,0],[r*.93,h*.28],[r*.72,h*.62],[r*.4,h*.9],[0,h]], c, 22); d.position.set(x,0,z); return d; };
  return group(dome(.36,.78,'#c47a4a',.02,0), dome(.28,.56,C.clay,-.38,.12), dome(.24,.46,C.soil,.38,.12), dome(.2,.34,C.clay,.12,.36), dome(.18,.36,'#c47a4a',-.2,-.26));
}
export const leafBlade = (len, w, c, bend = .5) => {
  const s = new T.PlaneGeometry(w, len, 2, 6), p = s.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = p.getY(i)/len+.5, x = p.getX(i); p.setXYZ(i, x*Math.sin(Math.PI*Math.min(1,t*.86+.12))*1.2, len*t*(1-.25*bend*t), len*bend*t*t + Math.abs(x)*.35); }
  s.computeVertexNormals(); return mesh(s, c);
};
export function plant(n, len, w, colours, bend = .6) { const g = new T.Group(); for (let i = 0; i < n; i++) { const l = leafBlade(len*(1-(i%3)*.12), w, colours[i%colours.length], bend); l.rotation.y = (i/n)*Math.PI*2; g.add(l); } return g; }
export function jar() {
  const leaves = plant(6,.46,.11,[C.leaf,C.leafD],.7); leaves.position.y = .66;
  return group(lathe([[0,0],[.2,.0],[.36,.2],[.37,.4],[.26,.58],[.29,.7],[.25,.7]], C.clay), lathe([[.375,.3],[.385,.35],[.375,.4]], C.gold), lathe([[.27,.57],[.31,.64],[.3,.71],[.2,.71]], C.wood), leaves);
}
export function tree() { return group(cyl(.06,.1,.6,C.wood,0,.3,0), ball(.42,'#1f8063',0,.78,0,.62), ball(.28,'#1f8063',-.3,.68,.08,.6), ball(.27,'#1f8063',.32,.72,-.02,.6), ball(.2,C.leaf,-.06,.96,.06,.5)); }
export function hut() {
  const g = group(box(.96,.5,.72,C.clayL,0,.78,0), box(.98,.05,.74,'#e2a35c',0,.98,0), box(1.06,.06,.82,C.wood,0,.51,0), box(.22,.34,.02,C.ink,.08,.72,.37), box(.12,.14,.03,m(C.gold,{ glow:true }),.08,.74,.375));
  [[-.42,-.3],[.42,-.3],[-.42,.3],[.42,.3]].forEach(([x,z]) => g.add(cyl(.04,.04,.54,C.wood,x,.26,z)));
  const roof = turn(mesh(new T.ConeGeometry(.86,.68,4), C.straw, 0, 1.37, 0), 0, Math.PI/4); roof.scale.z = .84; g.add(roof);
  const step = turn(box(.2,.04,.6,C.wood,.08,.27,.6), .95); g.add(step); return g;
}
export function bangka() {
  const hull = new T.SphereGeometry(1, 24, 10, 0, Math.PI*2, Math.PI/2, Math.PI/2), p = hull.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x*1.05, p.getY(i)*.3 + Math.pow(Math.abs(x),3)*.26 + .24, p.getZ(i)*.26); }
  hull.computeVertexNormals();
  const rim = (r, y, c, t) => { const g = new T.TorusGeometry(1, t, 6, 40), q = g.attributes.position; g.rotateX(Math.PI/2); for (let i = 0; i < q.count; i++) { const x = q.getX(i); q.setXYZ(i, x*r, q.getY(i) + Math.pow(Math.abs(x),3)*.26 + y, q.getZ(i)*.26*(r/1.05)); } g.computeVertexNormals(); return mesh(g, c); };
  const sail = (pts, c) => { const s = new T.Shape(); s.moveTo(...pts[0]); s.quadraticCurveTo(...pts[1], ...pts[2]); s.lineTo(...pts[0]); return mesh(new T.ShapeGeometry(s, 14), cel(c, { k:0 })); };
  const g = group(mesh(hull, C.red), rim(1.05,.24,C.wine,.02), rim(1.03,.17,C.gold,.018), cyl(.03,.03,1.3,C.wood,0,.85,0),
    sail([[.05,.42],[.95,.72],[.05,1.46]], C.cream), sail([[-.06,.42],[-.62,.6],[-.06,1.34]], C.gold));
  [-1,1].forEach((s) => { g.add(turn(cyl(.035,.035,1.7,C.cream,0,.06,s*.62), 0, 0, Math.PI/2)); });
  [-.42,.42].forEach((x) => g.add(turn(cyl(.022,.022,1.24,C.wood,x,.27,0), Math.PI/2)));
  return g;
}
// A pair of spirit eyes. They only show at night, and blink on their own clock.
export function eyes(size = .1, seed = 0) {
  const s = new T.Shape(); s.moveTo(-1,0); s.quadraticCurveTo(0,1.15,1,0); s.quadraticCurveTo(0,-1.15,-1,0);
  const mat = cel(C.gold, { glow:true }), geo = new T.ShapeGeometry(s, 10);
  const g = group(mesh(geo, mat, -1.35, 0, 0), mesh(geo, mat, 1.35, 0, 0)); g.scale.setScalar(size); g.userData = { size, seed }; return g;
}
export function blink(list, t, cam) { list.forEach((e) => { const k = (t*.8 + e.userData.seed*3.7) % 5; const open = k < .16 ? Math.abs(k-.08)/.08 : 1; e.quaternion.copy(cam.quaternion); if (e.parent.parent) { const q = new T.Quaternion(); e.parent.getWorldQuaternion(q); e.quaternion.premultiply(q.invert()); } const s = e.userData.size*U.night.value; e.scale.set(s, s*open + 1e-4, s); e.visible = U.night.value > .02; }); }

// ---------- what stands on the map in the Diwatas and Services chapters
export function candle() {
  const f = lathe([[0,0],[.075,.05],[.07,.13],[.03,.24],[0,.34]], cel(C.gold, { glow:true }), 12), core = lathe([[0,.02],[.04,.06],[.03,.13],[0,.2]], cel('#fff3cf', { glow:true }), 10);
  f.position.y = .86; core.position.set(0, .86, .05); const wax = cel(C.cream, { night:'#d9cdf0', k:.18 });
  const g = group(lathe([[0,0],[.34,0],[.4,.05],[.36,.06],[.32,.03],[0,.03]], C.gold), cyl(.13,.14,.76,wax,0,.42,0,18), turn(ball(.045,wax,.12,.72,.05,2), 0, 0, 0), ball(.04,wax,-.1,.66,.1,2.6), cyl(.01,.01,.1,C.ink,0,.84,0,6), f, core);
  g.userData.flame = [f, core]; return g;
}
export function volcano() {
  const g = group(lathe([[.5,0],[.4,.16],[.27,.42],[.17,.66],[.13,.66],[.08,.58],[0,.58]], C.soil, 12), lathe([[.175,.65],[.2,.6],[.22,.52],[.16,.67]], cel('#e0662f', { glow:true }), 12));
  [[.02,.2],[2.2,.26],[4.1,.16]].forEach(([a, l]) => { const t = new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(Math.sin(a)*.16,.66,Math.cos(a)*.16), new T.Vector3(Math.sin(a+.1)*.24,.5,Math.cos(a+.1)*.24), new T.Vector3(Math.sin(a-.05)*(.24+l*.4),.5-l,Math.cos(a-.05)*(.24+l*.4))), 8, .035, 6); g.add(mesh(t, cel('#e0662f', { glow:true }))); });
  const f = lathe([[0,0],[.1,.08],[.08,.2],[0,.42]], cel(C.gold, { glow:true }), 8); f.position.y = .6; g.add(f); g.userData.flame = [f]; return g;
}
export function tallTree() { // Sidapa's, with the marks cut into it
  const g = group(lathe([[.1,0],[.055,.2],[.045,1.3]], C.soil, 10), ball(.36,'#1f8063',0,1.36,0,.5), ball(.22,'#1f8063',-.22,1.24,.08,.5), ball(.2,C.leaf,.1,1.52,.04,.5));
  for (let i = 0; i < 5; i++) g.add(cyl(.062,.062,.03,m(C.gold, { night:C.gold, k:.2 }),0,.24+i*.17,0,10)); return g;
}
export function swell() { // Magwayen: one long curl of sea
  const g = new T.Group(); [[1,C.sea2,'#2f8796'],[.8,C.wave,'#8ff5dd'],[.6,C.cream,'#dff7ff']].forEach(([k, c, n], i) => { const pts = []; for (let a = 0; a <= 22; a++) { const t = a/22, q = Math.PI*(1.02-1.55*t), r = .46*k*(1-.42*t); pts.push(new T.Vector3(Math.cos(q)*r+t*.1, Math.max(0, Math.sin(q)*r*1.25), i*.07)); } const u = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .085*k, 8), cel(c, { night:n, k:.25 })); g.add(u, mesh(new T.SphereGeometry(.085*k, 10, 8), u.material, ...pts.at(-1).toArray())); });
  g.add(turn(cyl(.07,.07,1.1,m(C.sea2, { night:'#2f8796' }),.05,.03,.07), 0, 0, Math.PI/2)); return g;
}
export function rainbow() { return group([['#ec6f78',.5],[C.gold,.41],['#7fd0cc',.32]].map(([c, r]) => mesh(new T.TorusGeometry(r, .046, 8, 32, Math.PI), cel(c, { night:c, k:.15 })))); }
export function coil() { // the Bakunawa, asleep
  const pts = []; for (let i = 0; i <= 40; i++) { const t = i/40, a = t*Math.PI*3.6, r = .46*(1-t*.62); pts.push(new T.Vector3(Math.cos(a)*r, .06+t*.34, Math.sin(a)*r)); }
  const skin = cel('#2b7f86', { night:'#3f8f9b', k:.4 }), g = group(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 90, .085, 9), skin)), e = pts.at(-1), h = ball(.15, skin, e.x, e.y+.05, e.z+.08, .75); h.scale.z = 1.35;
  g.add(h); [-1,1].forEach((s) => g.add(ball(.03, cel(C.gold, { glow:true }), e.x+s*.09, e.y+.11, e.z+.2), turn(mesh(new T.ConeGeometry(.03,.16,5), C.gold, e.x+s*.07, e.y+.2, e.z), -.5))); return g;
}
export function rice() { // a paddy corner, heads heavy
  const g = group(cyl(.42,.46,.07,C.leafD,0,.035,0,9), cyl(.38,.38,.02,m(C.wave, { night:'#5a57b5' }),0,.075,0,9)), rnd = seeded(21);
  for (let i = 0; i < 9; i++) { const a = i*2.4, r = .06+.028*i, b = leafBlade(.52+rnd()*.16, .07, i%3 ? C.leaf : C.leafL, .5); b.position.set(Math.cos(a)*r, .08, Math.sin(a)*r); b.rotation.y = a; g.add(b); const top = ball(.035, C.gold, Math.cos(a)*r+Math.sin(a)*.2, .52+rnd()*.08, Math.sin(a)*r+Math.cos(a)*.2, 2.4); g.add(top); } return g;
}
export function abaca() { const g = group(cyl(.09,.13,.5,'#c98242',0,.25,0,9)), l = plant(8,.72,.2,[C.leafD,C.leaf,C.pine],.8); l.position.y = .46; g.add(l); return g; }
export function bundle() { const g = plant(9,.6,.14,[C.leafD,C.leaf,C.leafL],.35); g.add(lathe([[.1,.1],[.13,.14],[.1,.18]], C.red, 14)); return g; }
export function shells() { const g = group(lathe([[0,0],[.44,.01],[.48,.08],[.44,.09],[.4,.05],[0,.05]], C.clayL)); [[-.18,.06],[.14,-.12],[.05,.2],[.24,.1],[-.08,-.16]].forEach(([x, z], i) => { const s = mesh(new T.SphereGeometry(.1, 14, 8, 0, Math.PI*2, 0, Math.PI/2), i%2 ? C.cream : '#f0b9a8', x, .06, z); s.scale.set(1, .75, .7); s.rotation.y = i; g.add(s); }); return g; }
export function bowl() { const g = group(lathe([[0,0],[.18,.0],[.36,.16],[.42,.32],[.37,.32],[.32,.2]], C.wood), cyl(.36,.36,.02,m(C.gold, { night:'#c99a4a', k:.1 }),0,.26,0,24)), c = turn(box(.62,.05,.3,C.red,0,.03,.42), 0, .2); g.add(c, turn(box(.625,.055,.06,C.gold,0,.03,.42), 0, .2)); return g; }
