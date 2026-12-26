// The 3D stage: the book, the rain that rises out of it, and the holograms the rain makes.
// The rain is the book: every falling column is a real sentence from the page, read top to bottom.
import * as T from './lib/three.module.min.js';
import { SHAPES, COUNT, sigilCloud } from './shapes.js';
T.ColorManagement.enabled = false; // colours are used exactly as written

const LOOKS = {
  night: { bg:'#1c0514', a:'#ff8fc0', b:'#a5f7cf', hot:'#fff2c9', add:true },
  day:   { bg:'#ffd3e3', a:'#d81f77', b:'#00806a', hot:'#7a0a3c', add:false },
  green: { bg:'#020a05', a:'#2fd36b', b:'#7dffa8', hot:'#eafff0', add:true },
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t*t*(3-2*t), step = (a, b, v) => ease(clamp((v-a)/(b-a)));

function atlas() { // 95 printable characters, 10 to a row
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024);
  g.font = '80px Dot, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  for (let i = 0; i < 95; i++) { const x = (i%10+.5)*102.4, y = (Math.floor(i/10)+.5)*102.4, ch = String.fromCharCode(32+i);
    g.shadowColor = '#fff'; g.shadowBlur = 14; g.globalAlpha = .55; g.fillText(ch, x, y); g.shadowBlur = 0; g.globalAlpha = 1; g.fillText(ch, x, y); }
  const t = new T.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t;
}
const code = (ch) => clamp(ch.charCodeAt(0)-32, 0, 94);
const GLYPH = `uniform sampler2D map; varying float vc; varying vec4 col;
  void main(){ vec2 p = gl_PointCoord; vec2 cell = vec2(mod(vc,10.), floor(vc/10.+.001)); vec2 uv = (cell+p)*.1; float a = texture2D(map, vec2(uv.x, 1.-uv.y)).r;
    a *= col.a; if (a < .02) discard; gl_FragColor = vec4(col.rgb, a); }`;

function makeRain(lines, cols, U) {
  const ROWS = 46, n = cols*ROWS, pos = new Float32Array(n*3), seed = new Float32Array(n*3), ch = new Float32Array(n);
  for (let c = 0, i = 0; c < cols; c++) {
    let x = (Math.random()*2-1)*9, z = Math.random()*24-17; const t = lines[c%lines.length], s = Math.random(), v = .5+Math.random()*.8, off = Math.floor(Math.random()*Math.max(1, t.length-ROWS));
    if (Math.abs(x) < 1.1) x += Math.sign(x||1)*1.1;
    for (let r = 0; r < ROWS; r++, i++) { pos.set([x, 7.2-r*.32, z], i*3); seed.set([s, v, r], i*3); ch[i] = code(t[(r+off)%t.length] || ' '); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('seed', new T.BufferAttribute(seed, 3)); g.setAttribute('ch', new T.BufferAttribute(ch, 1));
  const m = new T.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:U, fragmentShader:GLYPH, vertexShader:`
    attribute vec3 seed; attribute float ch; uniform float time,fly,rise,dive,px,hush; uniform vec3 a,b,hot; varying float vc; varying vec4 col;
    void main(){ vc = ch; vec3 w = position; w.z = mod(w.z+fly+17., 24.)-17.;
      vec3 beam = vec3(position.x*.13*(1.+.05*position.y), -1.0+(position.y+7.2)*.27, position.z*.03+.3);
      vec3 p = mix(beam, w, dive); vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
      float f = fract(seed.z*.03 - time*seed.y*.16 + seed.x*7.); // the letters hold still; the light falls past them
      float lit = pow(f, 3.2), head = smoothstep(.965,1.,f);
      float up = smoothstep(0., .12, rise*1.15 - (position.y+7.2)/14.4), depth = smoothstep(-24.,-7.,mv.z)*smoothstep(-1.2,-3.,mv.z);
      vec3 c = mix(a, b, step(.8, fract(seed.x*13.))); 
      col = vec4(mix(c, hot, head), (lit*.95+.07)*mix(1.,depth,dive)*up*hush);
      gl_PointSize = px*mix(.13,.34,dive)/-mv.z; }` });
  const o = new T.Points(g, m); o.frustumCulled = false; return o;
}
function makeHolo(U, text) {
  const g = new T.BufferGeometry(), ch = new Float32Array(COUNT), r = new Float32Array(COUNT*3);
  for (let i = 0; i < COUNT; i++) { ch[i] = code(text[i%text.length]); r.set([Math.random(), Math.random(), Math.random()], i*3); }
  const start = SHAPES.phone();
  g.setAttribute('position', new T.BufferAttribute(start, 3)); g.setAttribute('to', new T.BufferAttribute(start.slice(), 3)); g.setAttribute('ch', new T.BufferAttribute(ch, 1)); g.setAttribute('r', new T.BufferAttribute(r, 3));
  const m = new T.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:U, fragmentShader:GLYPH, vertexShader:`
    attribute vec3 to,r; attribute float ch; uniform float mixv,show,time,px,big,soft; uniform vec3 a,b,hot; varying float vc; varying vec4 col;
    void main(){ vc = ch; float e = smoothstep(r.x*.45, r.x*.45+.55, mixv); vec3 p = mix(position, to, e);
      float loose = sin(3.14159*e); float gone = 1.-smoothstep(r.y*.5, r.y*.5+.5, show);
      p += (r-.5)*vec3(1.6,.5,1.6)*loose; p.y -= loose*.9*r.z; p.y -= gone*(1.+r.z*2.); p.xz += (r.xz-.5)*gone*1.5;
      vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
      float scan = .72+.28*sin(p.y*26.-time*2.2), spark = step(.985, fract(r.y*37.+time*.21*r.z));
      col = vec4(mix(mix(a,b,step(.78,r.z)), hot, spark), (1.-gone)*scan*soft);
      gl_PointSize = px*big*(.75+.5*r.x)*(1.+spark*.6)/-mv.z; }` });
  const o = new T.Points(g, m); o.frustumCulled = false; return o;
}

// ---------- the book, built to sit on the same shelf as Babaylan for Beginners ----------
const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); const t = new T.CanvasTexture(c); t.anisotropy = 8; return t; };
function coverArt(g) {
  const k = 1.6; g.scale(k, k); const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  R('#ff9cc6',0,0,640,800); R('#a3123f',0,0,74,800); R('#7d0b30',62,0,12,800); [96,112,685,698].forEach((y,i) => R('#ffe98a',0,y,74,i%3?3:6));
  g.strokeStyle = '#a3123f'; g.lineWidth = 3; g.strokeRect(104,30,506,740); g.lineWidth = 1.5; g.strokeRect(114,40,486,720);
  const corner = () => { g.fillStyle = '#a3123f'; g.beginPath(); g.moveTo(0,0); g.lineTo(108,0); g.lineTo(80,28); g.lineTo(44,28); g.lineTo(28,44); g.lineTo(28,80); g.lineTo(0,108); g.fill(); // circuit-board corners
    g.strokeStyle = '#ffe98a'; g.lineWidth = 2.5; [[14,96,14],[22,70,8]].forEach(([a,b]) => { g.beginPath(); g.moveTo(a,b); g.lineTo(a,a+12); g.lineTo(a+12,a); g.lineTo(b,a); g.stroke(); }); g.fillStyle = '#ffe98a'; [[14,96],[96,14],[22,70],[70,22]].forEach(([x,y]) => { g.beginPath(); g.arc(x,y,4,0,7); g.fill(); }); };
  [[640,0,1],[640,800,2]].forEach(([x,y,q]) => { g.save(); g.translate(x,y); g.rotate(q*Math.PI/2); corner(); g.restore(); });
  g.textAlign = 'center'; g.fillStyle = '#5c0827'; g.font = '38px Dot, monospace'; g.fillText("The Tech Witch's", 357, 112); g.font = '104px Dot, monospace'; g.fillStyle = '#a3123f'; g.fillText('README', 357, 205); 
  g.save(); g.translate(357,470); // a porthole into the rain
  for (let i = 0; i < 72; i++) { g.save(); g.rotate(i*Math.PI/36); g.fillStyle = '#a3123f'; i%6 ? g.fillRect(-1,-214,2,10) : g.fillRect(-2,-222,4,20); g.restore(); }
  const disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0,0,r,0,7); g.fill(); }; disc(194,'#a3123f'); disc(186,'#ffe98a'); disc(178,'#1c0514');
  g.beginPath(); g.arc(0,0,176,0,7); g.clip(); g.font = '20px Dot, monospace'; const t = 'conjure the spirits of the computer with our spells. as sacred as we are. do as you will and spam none. '; let n = 0; g.fillStyle = '#ff9cc6'; g.beginPath(); g.arc(-10,0,122,.62,Math.PI*2-.62); g.arc(38,0,88,Math.PI*2-.92,.92,true); g.closePath(); g.fill();
  for (let x = -176; x <= 176; x += 15) { const h = Math.sin(x*12.9898)*43758.5453, o = h-Math.floor(h); for (let y = -170, r = 0; y < 180; y += 19, r++, n++) {
    const inMoon = Math.hypot(x+10,y) < 122 && Math.hypot(x-38,y) > 88, f = (r/19+o)%1; g.globalAlpha = inMoon ? 1 : .16+.5*f*f; g.fillStyle = inMoon ? '#7d0b30' : n%4 ? '#ff8fc0' : '#a5f7cf'; g.fillText(t[(r+Math.floor(o*90))%t.length], x, y); } }
  g.restore(); g.globalAlpha = 1; g.fillStyle = '#5c0827'; g.font = '19px Dot, monospace'; g.fillText('Will not make you The One', 357, 738);
}
function makeBook() {
  const flat = (c) => new T.MeshBasicMaterial({ color:c }), pic = (t) => new T.MeshBasicMaterial({ map:t });
  const sheet = (body) => paint(768, 960, (g) => { g.fillStyle = '#fff5f9'; g.fillRect(0,0,768,960); g.fillStyle = '#ffd3e3'; for (let y = 0; y < 960; y += 40) g.fillRect(0,y,768,20); g.fillStyle = 'rgba(255,245,249,.72)'; g.fillRect(0,0,768,960); body(g); });
  const right = sheet((g) => { g.fillStyle = '#b0135c'; g.font = '62px Dot, monospace'; g.fillText('# README', 64, 120); g.fillStyle = '#3a0a26'; g.font = '30px Dot, monospace';
    ['Point this page at the','ceiling and stand back.','','- [x] phone','- [x] notebook','- [ ] cauldron (optional)','','> we conjure the spirits','> of the computer with','> our spells.','','run ./open'].forEach((l, i) => g.fillText(l, 64, 210+i*56)); });
  const left = sheet((g) => { g.translate(768, 960); g.rotate(Math.PI); g.fillStyle = '#b0135c'; g.font = '30px Dot, monospace'; ['This book belongs to','','______________________','','If found, please return','to the nearest coven.'].forEach((l, i) => g.fillText(l, 100, 380+i*50)); });
  const W = 2, H = 2.5, D = .26, bx = (w, h, d, c, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), flat(c)); o.position.set(x, y, z); return o; };
  const plane = (t, y, up) => { const q = new T.Mesh(new T.PlaneGeometry(W-(up===2?.08:0), H-(up===2?.1:0)), pic(t)); q.position.set(up===2 ? -.01 : W/2, y, 0); q.rotation.x = up ? -Math.PI/2 : Math.PI/2; return q; };
  const book = new T.Group(), hinge = new T.Group();
  book.add(bx(W,.05,H,'#d9578f',0,.02,0), bx(W-.08,D,H-.1,'#f7cfde',-.01,.045+D/2,0), bx(.06,D+.1,H,'#a3123f',-W/2-.01,.04+D/2,0), plane(right,.05+D,2));
  hinge.add(bx(W,.05,H,'#d9578f',W/2,.025,0), plane(paint(1024,1280,coverArt),.052,1), plane(left,-.002,0)); hinge.position.set(-W/2,.05+D,0); book.add(hinge); book.userData.hinge = hinge;
  return book;
}

export async function makeScene(canvas, { lines, text, shapes, look }) {
  await document.fonts.load('80px Dot'); 
  const renderer = new T.WebGLRenderer({ canvas, antialias:true, powerPreference:'high-performance' }), scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 60); renderer.outputColorSpace = T.LinearSRGBColorSpace;
  const phone = Math.min(innerWidth, innerHeight) < 600, shared = { map:{ value:atlas() }, a:{ value:new T.Color() }, b:{ value:new T.Color() }, hot:{ value:new T.Color() }, time:{ value:3 }, px:{ value:1 } };
  const rain = makeRain(lines, phone ? 110 : 190, { ...shared, fly:{ value:0 }, rise:{ value:0 }, dive:{ value:0 }, hush:{ value:1 } });
  const holo = makeHolo({ ...shared, mixv:{ value:0 }, show:{ value:0 }, big:{ value:.075 }, soft:{ value:.8 } }, text), book = makeBook();
  const seat = new T.Group(); seat.add(book); scene.add(rain, holo, seat); cam.position.z = 7.4;
  const clouds = shapes.map((s) => s === 'sigil' ? sigilCloud([[-.9,.5],[.2,-.6],[.9,.6],[-.3,.1]]) : SHAPES[s]()), sig = shapes.indexOf('sigil'), at = [-1, -1];
  const load = (i, j) => { const g = holo.geometry; [[0,'position',i],[1,'to',j]].forEach(([k, name, v]) => { if (at[k] !== v) { g.attributes[name].array.set(clouds[v]); g.attributes[name].needsUpdate = true; at[k] = v; } }); };
  let wide = true, right = 0;
  const S = {
    setLook(name) { const l = LOOKS[name]; scene.background = new T.Color(l.bg); shared.a.value.set(l.a); shared.b.value.set(l.b); shared.hot.value.set(l.hot); [rain, holo].forEach((o) => { o.material.blending = l.add ? T.AdditiveBlending : T.NormalBlending; o.material.needsUpdate = true; }); holo.material.uniforms.soft.value = l.add ? .5 : 1; },
    setSigil(pts) { clouds[sig] = sigilCloud(pts); at[0] = at[1] = -1; },
    resize() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio, 2); renderer.setPixelRatio(d); renderer.setSize(w, h, false); cam.aspect = w/h; cam.updateProjectionMatrix(); wide = w > 820;
      shared.px.value = h*d/(2*Math.tan(cam.fov*Math.PI/360)); const half = Math.tan(cam.fov*Math.PI/360)*7.4*cam.aspect; right = wide ? half*(1 - (.05*w + Math.min(620, .52*w) + (w*.95 - Math.min(620,.52*w))/2)/w*2)*-1 : 0; S.fit = Math.min(1, half*(wide ? .36 : .8)/1.35); },
    // p: 0 closed book → 1 inside the rain. chapter: a number like 2.4, meaning 40% of the way from shape 2 to shape 3.
    draw(p, chapter, dt, t, fly, still) {
      shared.time.value += dt; const open = step(.04,.38,p), rise = step(.3,.62,p), dive = step(.66,1,p), sway = still ? 0 : Math.sin(t*.6)*.05;
      book.userData.hinge.rotation.z = open*2.9;
      let sc = (wide ? 1.45 : Math.min(1.15, S.fit*1.2))*(wide ? 1-.28*open : 1); if (!wide) sc = T.MathUtils.lerp(sc, .5, open); seat.scale.setScalar(sc);
      seat.rotation.set(T.MathUtils.lerp(1.42, .5, open), 0, T.MathUtils.lerp(wide ? .12 : .06, 0, open)+sway*(1-open)); book.rotation.y = sway*(1-open);
      seat.position.set(T.MathUtils.lerp(wide ? -1.75 : 0, sc, open), T.MathUtils.lerp(wide ? 0 : .72, -1.55, open)-dive*5+sway*.6, dive*4); seat.visible = dive < .99;
      const u = rain.material.uniforms; u.rise.value = rise; u.dive.value = dive; u.fly.value = fly; u.hush.value = 1-.35*dive;
      const n = clouds.length-1, i = clamp(Math.floor(chapter), 0, n), j = Math.min(n, i+1), h = holo.material.uniforms; load(i, j); h.mixv.value = clamp(chapter-i); h.show.value = step(.46,.72,p);
      const s = T.MathUtils.lerp(.62, 1, dive)*S.fit; holo.scale.setScalar(s); h.big.value = .105*Math.max(.8, s);
      holo.position.set(right*dive, T.MathUtils.lerp(.75, wide ? 0 : 1.15, dive), 0); holo.rotation.set(.3, still ? -.42 : Math.sin(t*.45)*.55-.1, 0);
      renderer.render(scene, cam);
    },
  };
  S.setLook(look); S.resize(); return S;
}
