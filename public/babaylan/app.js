// Babaylan: The Corrected Edition: state, camera and controls. All the words live in index.html (the Easy view), so there is one copy to edit.
import { T, C, U, blink } from './kit.js';
import { buildBook } from './cover.js';
import { buildChart, buildSerpent, route, at, STOPS, LABELS, PLACES } from './chart.js';
import { buildPage } from './page.js';
import { buildIsland } from './island.js';
import { fireflies } from './flies.js';
const { gsap } = window, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Six chapters, one ribbon each. Every entry is an <article data-k="chapter" or "chapter:entry"> in the Easy view.
const CHAPTERS = $$('#ribbons button').map((q) => q.dataset.mode), NAMED = Object.fromEntries($$('#ribbons button').map((q) => [q.dataset.mode, q.textContent]));
const read = (a) => ({ place:a.dataset.place, title:$('h3', a).textContent, body:$$('.say', a).map((p) => p.textContent), src:$('.src', a) });
const COPY = Object.fromEntries($$('#easy [data-k]').map((a) => [a.dataset.k, read(a)]));
const LIST = Object.fromEntries(CHAPTERS.map((c) => [c, Object.keys(COPY).filter((k) => k.startsWith(c+':')).map((k) => k.split(':')[1])])), ORDER = Object.keys(STOPS); LIST.spot = Object.keys(COPY).filter((k) => k.startsWith('spot:')).map((k) => k.slice(5));
const LABEL = Object.fromEntries($$('#easy [data-k]').map((a) => [a.dataset.k, a.dataset.label || a.dataset.k.split(':')[1]]));
const SPOTS = LIST.spot;

const quiet = matchMedia('(prefers-reduced-motion: reduce)');
const flies = fireflies($('#flies'), () => document.body.classList.contains('still'));
const S = { scene:'cover', mode:'origins', stop:'Siquijor', pick:{ diwatas:LIST.diwatas[0], services:LIST.services[0] }, spot:null, found:new Set(), paused:quiet.matches, busy:false, moon:'up', bangs:0 };

// ---------- stage
let gl;
try { gl = new T.WebGLRenderer({ canvas:$('#stage'), antialias:true, alpha:true, powerPreference:'high-performance' }); } catch { /* the Easy view is already on the page */ }
if (gl) start().catch((e) => { console.error(e); document.body.classList.remove('app'); });

async function start() {
  gl.outputColorSpace = T.LinearSRGBColorSpace; gl.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 80);
  await Promise.all([document.fonts.load('62px Grenze'), document.fonts.load('38px Mansalva'), document.fonts.load('italic 23px Fell'), document.fonts.load('20px Atkinson')]);
  const book = await buildBook(), chart = buildChart(), isle = buildIsland(), snake = buildSerpent();
  chart.root.add(snake.g); chart.sheet.visible = false; scene.add(book, chart.root, isle.root);
  document.body.classList.add('app');
  const hasStops = () => S.mode === 'regions' || S.mode === 'today', hasPlaces = () => !!PLACES[S.mode], here = () => hasStops() ? STOPS[S.stop] : hasPlaces() ? PLACES[S.mode][S.pick[S.mode]] : null;

  // ---------- camera: "fit this much of the world into this part of the screen"
  const V = { x:0, y:0, z:0, w:3, h:3, el:1, yaw:0, rx:0, ry:0, rw:100, rh:100 }, orbit = { yaw:0, el:0 };
  const wide = () => innerWidth >= 860 || innerWidth > innerHeight*1.15;
  const TOP = () => S.scene === 'isle' ? 60 : 124, card = $('#card'), region = (kind) => {
    const w = innerWidth, h = innerHeight;
    if (kind === 'cover') { const r = $('#intro').getBoundingClientRect(); return wide() ? { rx:0, ry:10, rw:r.left, rh:h-20 } : { rx:0, ry:16, rw:w, rh:r.top-16 }; }
    if (wide()) { const t = innerHeight > 520 ? 70 : 44; return { rx:16, ry:t, rw:card.getBoundingClientRect().left-32, rh:h-t-64 }; }
    return { rx:0, ry:TOP(), rw:w, rh:Math.max(150, h-card.offsetHeight-TOP()) };
  };
  const pose = () => {
    if (S.scene === 'cover') return { x:0, y:.1, z:0, w:2.75, h:2.75, el:1.08, yaw:wide() ? .16 : .1, ...region('cover') };
    if (S.scene === 'isle') { const p = S.spot && isle.spots[S.spot], k = p ? .42 : 0; return { x:p ? p.x*k : 0, y:.55+(p ? (p.y-.5)*k : 0), z:p ? p.z*k : 0, w:p ? 5.6 : wide() ? 8.4 : 6.5, h:p ? 4.4 : 5.2, el:.4, yaw:p ? -p.x*.1 : .12, ...region() }; }
    if (S.moon !== 'up') return { x:-1.2, y:.8, z:0, w:3.9, h:4.6, el:.5, yaw:-.12, ...region() };
    const s = here(), near = !!s, p = near ? at(s.x, s.y) : at(230, 333);
    if (!wide() && near) return { x:p.x+(s.side || 0)*.12, y:.1, z:p.z+.1, w:2.9, h:3.2, el:.88, yaw:.06, ...region() };
    return { x:(near ? p.x*.1 : 0)+(wide() ? .28 : 0), y:0, z:(near ? p.z*.1 : 0)+(innerHeight < 520 ? 0 : .3), w:wide() ? (innerHeight < 520 ? 4.6 : 6.7) : near ? 5.5 : 5.1, h:innerHeight < 520 ? (near ? 3.7 : 5) : wide() || near ? 6.3 : 5.6, el:S.mode === 'diwatas' ? .84 : .92, yaw:.05, ...region() };
  };
  // ---------- candlelight: a warm pool that follows whatever you are reading about
  const G = { x:0, z:0, r:3, s:.55 }, lamp = () => { if (S.scene === 'isle' || S.moon !== 'up') return { x:0, z:0, r:9, s:0 }; if (S.scene === 'cover') return { x:.1, z:.2, r:2.7, s:.7 }; const q = here(); if (!q) return { x:.1, z:.3, r:5.6, s:.8 }; const p = at(q.x, q.y); return { x:p.x, z:p.z, r:wide() ? 4.3 : 3, s:.92 }; };
  const carry = (t = 1.1) => { gsap.killTweensOf(G); if (S.paused) { Object.assign(G, lamp()); dirty = true; } else gsap.to(G, { ...lamp(), duration:t, ease:'power2.inOut', onUpdate:() => { dirty = true; } }); };
  let dirty = true;
  const place = () => {
    const vh = innerHeight, el = Math.min(1.45, Math.max(.16, V.el+orbit.el)), yaw = V.yaw+orbit.yaw, d = vh/(2*Math.tan(Math.PI/12))*Math.max(V.w/V.rw, V.h/V.rh);
    cam.position.set(V.x+Math.sin(yaw)*Math.cos(el)*d, V.y+Math.sin(el)*d, V.z+Math.cos(yaw)*Math.cos(el)*d); cam.lookAt(V.x, V.y, V.z);
    cam.setViewOffset(innerWidth, vh, innerWidth/2-V.rx-V.rw/2, vh/2-V.ry-V.rh/2, innerWidth, vh); cam.updateMatrixWorld(); dirty = true;
  };
  const fit = () => { gl.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth/innerHeight; cam.updateProjectionMatrix(); gsap.killTweensOf(V); Object.assign(V, pose()); carry(0); place(); };

  // ---------- motion: one door for every animation, so Pause and reduced motion really stop everything
  let active = null;
  const run = (tl) => { active = tl; tl.eventCallback('onUpdate', () => { place(); }); if (S.paused) { tl.progress(1, false); active = null; } return tl; };
  const glide = (t = 1.3, ease = 'power2.inOut') => ({ ...pose(), duration:t, ease });
  const settle = () => { if (active && active.progress() < 1) active.progress(1, false); active = null; };
  const look = (t) => { carry(t); gsap.killTweensOf(V); if (S.paused) { Object.assign(V, pose()); place(); } else gsap.to(V, { ...glide(t), onUpdate:place }); };

  // ---------- labels pinned to the 3D scene
  const pins = $('#pins'), pin = (tag, cls, p, side, html) => { const e = document.createElement(tag); e.className = cls; if (tag === 'button') e.type = 'button'; e.append(...html); pins.append(e); return { e, p, side }; };
  const stopPins = ORDER.map((n) => { const s = STOPS[n], p = at(s.x, s.y); const o = pin('button', 'stop', p.clone().add(new T.Vector3(s.side*.24, .12, -.02)), s.side, [n]); o.e.onclick = () => sail(n); o.n = n; return o; });
  const b = (t) => { const x = document.createElement('b'); x.textContent = t; return x; };
  const small = (t) => { const x = document.createElement('small'); x.textContent = t; return x; };
  const namePins = Object.entries(LABELS).flatMap(([c, l]) => l.map((q) => Object.assign(pin('div', 'name', q.p.clone().setY(.12), 0, [b(q.n), q.who]), { mode:c, big:q.wide })));
  const placePins = Object.entries(PLACES).flatMap(([c, l]) => LIST[c].map((n) => { const q = l[n], o = pin('button', 'stop low', at(q.x, q.y).add(new T.Vector3(0, .04, .27)), 0, [LABEL[c+':'+n], small(q.who)]); o.e.onclick = () => choose(n); return Object.assign(o, { mode:c, n }); }));
  const spotPins = SPOTS.map((k) => { const o = pin('button', 'spot', isle.spots[k], 0, ['?']); o.k = k; o.e.onclick = () => find(k); return o; });
  const watcher = pin('button', 'watcher', chart.watcher.position, 0, []); watcher.e.setAttribute('aria-label', 'Something in the water is watching'); watcher.e.onclick = () => serpent();
  const v = new T.Vector3(), all = [...stopPins, ...namePins, ...placePins, ...spotPins, watcher];
  const shown = (o) => !S.busy && (S.scene === 'isle' ? spotPins.includes(o) : S.scene !== 'map' || S.moon !== 'up' ? false : o === watcher ? S.mode === 'diwatas' : o.mode ? o.mode === S.mode && (!o.big || (wide() && innerHeight > 520)) : stopPins.includes(o) && hasStops() && LIST[S.mode].includes(o.n));
  function pinAll() {
    const top = wide() ? (innerHeight > 520 ? 62 : 40) : TOP()-6, bottom = wide() ? innerHeight-8 : innerHeight-card.offsetHeight-6, right = wide() ? card.getBoundingClientRect().left-8 : innerWidth-6;
    all.forEach((o) => {
      let ok = shown(o); const e = o.e;
      if (ok) { v.copy(o.p).project(cam); const x = (v.x+1)/2*innerWidth, y = (1-v.y)/2*innerHeight, w = o.w ||= e.offsetWidth || 0, h = o.h ||= e.offsetHeight || 0; let l = o.side ? (o.side < 0 ? x-w : x) : x-w/2; const t = y-h/2;
        if (o.side && w && l < 6 && l+w > 30) l = 6; if (o.side && l+w > right && l < right-30) l = right-w;
        ok = l >= 0 && l+w <= right+1 && t >= top && t+h <= bottom; if (ok || !w) e.style.transform = `translate(${l.toFixed(1)}px,${t.toFixed(1)}px)`; if (!w) { ok = true; dirty = true; } }
      e.style.visibility = ok ? 'visible' : 'hidden';
    });
  }

  // ---------- the card
  const btn = (label, fn, main) => { const x = document.createElement('button'); x.type = 'button'; x.className = main ? 'btn red' : 'btn'; x.textContent = label; x.onclick = fn; return x; };
  let last = '';
  function show(c, buttons, extra = []) {
    const same = last === c.title; last = c.title;
    $('#place').textContent = c.place; $('#title').textContent = c.title; $('#say').replaceChildren(...c.body.map((t) => { const p = document.createElement('p'); p.textContent = t; return p; }), ...extra);
    $('#src').replaceChildren(...[...c.src.childNodes].map((n) => n.cloneNode(true))); $('#go').replaceChildren(...buttons); card.scrollTop = 0;
    if (!same && !S.paused) gsap.fromTo('#words', { opacity:0, y:8 }, { opacity:1, y:0, duration:.35 });
    all.forEach((o) => { o.w = o.h = 0; });
  }
  const after = (l, n) => l[(l.indexOf(n)+1)%l.length], chapterAfter = () => after(CHAPTERS, S.mode);
  function refresh() {
    document.body.dataset.scene = S.scene; document.body.classList.toggle('night', nightNow());
    $$('#ribbons button').forEach((q) => q.setAttribute('aria-pressed', q.dataset.mode === S.mode)); $('#ribbons').hidden = $('#read').hidden = S.scene !== 'map'; $('#count').hidden = S.scene !== 'isle'; $('#count').textContent = `${S.found.size} of 4 receipts`;
    stopPins.forEach((o) => { o.e.setAttribute('aria-pressed', o.n === S.stop); }); placePins.forEach((o) => { o.e.setAttribute('aria-pressed', o.n === S.pick[o.mode]); });
    spotPins.forEach((o) => { const f = S.found.has(o.k); o.e.textContent = f ? '✓' : '?'; o.e.classList.toggle('got', f); o.e.setAttribute('aria-label', (f ? 'Found: ' : 'Look at: ')+COPY['spot:'+o.k].title); });
    const turn = S.mode === 'today' ? btn('Read the margins by candle', () => $('#read').click(), true) : btn(`Next chapter: ${NAMED[chapterAfter()]}`, () => { mode(chapterAfter()); focusTitle(); });
    if (S.scene === 'map' && S.moon !== 'up') {
      const n = 3-S.bangs; if (S.moon === 'going') show(COPY.rising, []); else show(COPY.serpent, [btn(n === 3 ? 'Bang the pot' : `Louder (${n} to go)`, bang, true)]);
    } else if (S.scene === 'map' && (hasStops() || hasPlaces())) {
      const l = LIST[S.mode], n = hasStops() ? S.stop : S.pick[S.mode], end = l.indexOf(n) === l.length-1, nx = after(l, n);
      show(COPY[S.mode+':'+n], [n === 'Siquijor' && btn('Go ashore', ashore, true), n === 'Bakunawa' && btn('Wake it up', serpent, true), end ? turn : btn(hasStops() ? `Sail to ${nx}` : `Next: ${LABEL[S.mode+':'+nx]}`, () => hasStops() ? sail(nx) : choose(nx))].filter(Boolean));
    } else if (S.scene === 'map') show(COPY[S.mode], [turn]);
    else if (S.scene === 'isle') { const done = S.found.size === 4; show(COPY[S.spot ? 'spot:'+S.spot : 'ashore'], [done && btn('Print the receipt', till, true), btn('Back to the boat', leave)].filter(Boolean)); }
    dirty = true;
  }
  const nightNow = () => (S.scene === 'map' && S.mode === 'diwatas') || (S.scene === 'isle' && S.found.size === 4);
  const dusk = (t = 1) => { const n = nightNow() ? 1 : 0; gsap.to(U.night, { value:n, duration:S.paused ? 0 : t, ease:'power1.inOut', onUpdate:() => { dirty = true; } }); };
  const focusTitle = () => $('#title').focus({ preventScroll:true });

  // ---------- act one: open the book, unfold the map
  // unfold() keeps the folded map hidden until the cover is up, because lying here it would show through the closed cover
  const packet = new T.Vector3(-.625, .36, -1.157);
  function unfold() {
    if (S.scene !== 'cover') return;
    S.scene = 'map'; S.busy = true; document.body.dataset.scene = 'map'; chart.root.visible = chart.sheet.visible = true; [...chart.eyes, chart.lands, chart.boat, chart.light].forEach((o) => { o.visible = false; }); chart.sheet.position.copy(packet); chart.sheet.visible = false; chart.sheet.scale.setScalar(.92); refresh(); $('#skip').hidden = S.paused; if (!S.paused) $('#skip').focus({ preventScroll:true });
    const F = chart.fold, setF = () => F.set(), hinge = book.userData.hinge, tl = gsap.timeline({ onComplete() { book.visible = false; S.busy = false; $('#skip').hidden = true; document.body.classList.add('ready'); fit(); refresh(); focusTitle(); active = null; } });
    const p = pose(), mid = { x:0, y:.3, z:0, w:4.2, h:4.2, el:1.05, yaw:.05, rx:p.rx, ry:p.ry, rw:p.rw, rh:p.rh };
    tl.to(book.userData.clasp.rotation, { z:-2.2, duration:.4, ease:'power2.in' }, 0).set(book.userData.clasp, { visible:false }, .4)
      .to(V, { ...mid, duration:1, ease:'power2.inOut' }, .15)
      .to(hinge.rotation, { z:Math.PI*.96, duration:1.1, ease:'power2.inOut' }, .35)
      .set(chart.sheet, { visible:true }, .85)
      .to(chart.sheet.position, { y:.6, duration:.7, ease:'power2.out' }, 1)
      .to(chart.sheet.scale, { x:1, y:1, z:1, duration:.5 }, 1)
      .to(book.position, { x:-9, z:3, y:-1.2, duration:1, ease:'power2.in' }, 1.35).to(book.rotation, { y:.6, duration:1, ease:'power2.in' }, 1.35)
      .to(V, { ...p, duration:1.3, ease:'power2.inOut' }, 1.25)
      .to(F, { rows:0, duration:1.1, ease:'power2.inOut', onUpdate:setF }, 1.6)
      .to(F, { cols:0, duration:1.2, ease:'power2.inOut', onUpdate:setF }, 2.35)
      .to(chart.sheet.position, { z:chart.home.z, duration:1.1, ease:'power2.inOut' }, 1.6).to(chart.sheet.position, { x:chart.home.x, duration:1.2, ease:'power2.inOut' }, 2.35)
      .to(chart.sheet.position, { y:0, duration:.8, ease:'bounce.out' }, 3.1)
      .to(chart.shadow.scale, { x:1, y:1, z:1, duration:.6, ease:'power2.out' }, 3.05)
      .to(chart.lands.children.map((o) => o.scale), { y:1, duration:.7, ease:'back.out(2.2)', stagger:(i) => chart.lands.children[i].userData.lat/694*.9 }, 3.7);
    tl.to(chart.boat.scale, { x:1, y:1, z:1, duration:.5, ease:'back.out(2)' }, 4.7).fromTo(chart.light.scale, { x:.001, y:.001, z:.001 }, { x:1.05, y:1.05, z:1.05, duration:.6, ease:'back.out(1.6)' }, 4.1);
    tl.set([chart.lands, chart.boat, ...chart.eyes], { visible:true }, 3.65).set(chart.light, { visible:true }, 4.05); carry(3); moor(S.stop); run(tl);
  }

  // ---------- act two: the chart
  const moor = (n) => { chart.boat.position.copy(at(...STOPS[n].sea)); chart.boat.rotation.y = STOPS[n].side > 0 ? .3 : Math.PI-.3; };
  let voyage = null;
  function sail(n) {
    if (S.busy || (n === S.stop && S.mode !== 'origins')) return;
    const from = S.stop; S.stop = n; settle(); if (voyage) { voyage.kill(); voyage = null; } refresh();
    const path = route(STOPS[from].sea, STOPS[n].sea), o = { t:0 }, len = path.getLength(), tan = new T.Vector3(); let yaw = chart.boat.rotation.y;
    look(Math.min(2.4, .9+len*.22));
    if (S.paused) { moor(n); dirty = true; return; }
    voyage = gsap.to(o, { t:1, duration:Math.min(3.2, .9+len*.35), ease:'power1.inOut', onUpdate() {
      path.getPointAt(o.t, chart.boat.position); path.getTangentAt(Math.min(.999, o.t), tan); const want = Math.atan2(-tan.z, tan.x); yaw += Math.atan2(Math.sin(want-yaw), Math.cos(want-yaw))*.14; chart.boat.rotation.y = yaw; dirty = true; } });
  }
  function choose(n) { if (S.busy || S.pick[S.mode] === n) return; S.pick[S.mode] = n; settle(); refresh(); look(1); }
  const stand = (g, on, t) => { const s = on ? g.userData.s : .001; if (on) g.visible = true; gsap.killTweensOf(g.scale); gsap.to(g.scale, { x:s, y:s, z:s, duration:t, ease:on ? 'back.out(1.8)' : 'power2.in', onUpdate:() => { dirty = true; }, onComplete:() => { g.visible = on; dirty = true; } }); };
  function mode(k) {
    if (S.busy || (S.mode === k && S.moon === 'up')) return;
    if (S.moon !== 'up') resetMoon(); S.mode = k; if (voyage) { voyage.kill(); voyage = null; moor(S.stop); }
    if (LIST[k].length && (k === 'today' || k === 'regions') && !LIST[k].includes(S.stop)) { S.stop = LIST[k][0]; moor(S.stop); }
    refresh(); dusk(); look(1.2); hash();
    const t = S.paused ? 0 : .5; ORDER.forEach((n) => stand(chart.marks[n], hasStops() && LIST[k].includes(n), t));
    Object.entries(chart.extras).forEach(([c, set]) => Object.values(set).forEach((g) => stand(g, c === k, t)));
    const ms = k === 'diwatas' ? 1 : .001; gsap.to(snake.moon.scale, { x:ms, y:ms, z:ms, duration:t*1.6, ease:'back.out(1.6)', delay:k === 'diwatas' && t ? .4 : 0, onUpdate:() => { dirty = true; } });
  }

  // ---------- the secret: Konami code, or tap the eyes in the sea
  function serpent() {
    if (S.scene !== 'map' || S.busy || S.moon !== 'up') return;
    if (S.mode !== 'diwatas') mode('diwatas');
    S.pick.diwatas = 'Bakunawa'; S.moon = 'going'; stand(chart.extras.diwatas.Bakunawa, false, S.paused ? 0 : .5); carry(1.5); S.bangs = 0; S.busy = true; refresh(); focusTitle();
    const tl = gsap.timeline({ onComplete() { S.busy = false; S.moon = 'gone'; active = null; refresh(); $('#go button').focus({ preventScroll:true }); } }), at0 = pose();
    tl.to(V, { ...at0, duration:1.8, ease:'power2.inOut' }, 0).to(snake.S, { t:.86, duration:3, ease:'sine.inOut' }, .5).to(snake.S, { jaw:1, duration:.5, ease:'power2.out' }, 3).to(snake.S, { t:1, duration:.45, ease:'power2.in' }, 3.6)
      .to(snake.moon.scale, { x:.001, y:.001, z:.001, duration:.18 }, 3.92).to(snake.S, { jaw:0, duration:.16 }, 4.02).to(U.dark, { value:1, duration:.6 }, 4.05);
    run(tl);
  }
  let audio;
  function clang() { try { audio ||= new AudioContext(); const t = audio.currentTime; [523, 787, 1241, 1866].forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f*(1+S.bangs*.03); g.gain.setValueAtTime(.12/(i+1), t); g.gain.exponentialRampToValueAtTime(.0001, t+.9-i*.12); o.connect(g).connect(audio.destination); o.start(t); o.stop(t+1); }); } catch { /* silence is fine */ } }
  function bang() {
    if (S.busy || S.moon !== 'gone') return; S.bangs++; clang();
    if (!S.paused) { gsap.fromTo(snake.S, { shake:1 }, { shake:0, duration:.7 }); gsap.fromTo('#stage', { x:-5 }, { x:0, duration:.35, ease:'elastic.out(1,.3)' }); }
    if (S.bangs < 3) { refresh(); $('#go button').focus({ preventScroll:true }); return; }
    S.busy = true; $('#go button').disabled = true;
    const tl = gsap.timeline({ onComplete() { resetMoon(); S.busy = false; active = null; stand(chart.extras.diwatas.Bakunawa, true, S.paused ? 0 : .6); show(COPY.moonback, [btn(`Next chapter: ${NAMED.services}`, () => { mode('services'); focusTitle(); })]); focusTitle(); look(1.4); } });
    tl.to(snake.S, { jaw:1, duration:.25 }, .2).to(snake.moon.scale, { x:1, y:1, z:1, duration:.5, ease:'back.out(2)' }, .35).to(U.dark, { value:0, duration:.6 }, .35).to(snake.S, { t:.9, duration:.4 }, .4).to(snake.S, { t:0, duration:2.1, ease:'power1.in' }, .9).to(snake.S, { jaw:0, duration:.4 }, 1);
    run(tl);
  }
  const resetMoon = () => { settle(); gsap.killTweensOf(snake.S); Object.assign(snake.S, { t:0, jaw:0, shake:0 }); snake.pose(0); U.dark.value = 0; S.moon = 'up'; S.bangs = 0; dirty = true; };

  // ---------- act three: ashore
  const wipe = (swap, done) => {
    const w = $('#wipe'); if (S.paused) { swap(); done?.(); return; }
    S.busy = true; const p = at(STOPS.Siquijor.x, STOPS.Siquijor.y).project(cam), x = (p.x+1)*50, y = (1-p.y)*50, o = S.scene === 'map' ? `${x}% ${y}%` : `${(V.rx+V.rw/2)/innerWidth*100}% ${(V.ry+V.rh/2)/innerHeight*100}%`;
    gsap.timeline().set(w, { display:'block', clipPath:`circle(0% at ${o})` }).to(w, { clipPath:`circle(150% at ${o})`, duration:.6, ease:'power2.in' }).add(swap).to(w, { opacity:0, duration:.35 }).set(w, { display:'none', opacity:1 }).add(() => { S.busy = false; dirty = true; }, '-=.2').add(() => done?.());
  };
  function ashore() {
    if (S.busy) return; settle(); if (voyage) { voyage.progress(1); voyage = null; } moor('Siquijor'); orbit.yaw = orbit.el = 0;
    if (!S.paused) gsap.to(V, { w:1, h:1, duration:.75, ease:'power2.in', onUpdate:place });
    wipe(() => { gsap.killTweensOf(V); S.scene = 'isle'; S.spot = null; chart.root.visible = false; isle.root.visible = true; refresh(); U.night.value = nightNow() ? 1 : 0; Object.assign(V, pose()); carry(0); Object.assign(G, lamp()); place();
      if (!S.paused) isle.pops.forEach((g, i) => gsap.fromTo(g.scale, { y:.001 }, { y:g.scale.x, duration:.8, ease:'back.out(1.9)', delay:.1+i*.09, onUpdate:() => { dirty = true; } })); focusTitle(); hash(); });
  }
  function leave() {
    if (S.busy) return;
    wipe(() => { gsap.killTweensOf(V); isle.pops.forEach((g) => { gsap.killTweensOf(g.scale); g.scale.y = g.scale.x; }); S.scene = 'map'; if (!hasStops()) S.mode = 'regions'; orbit.yaw = orbit.el = 0; isle.root.visible = false; chart.root.visible = true; refresh(); U.night.value = 0; Object.assign(V, pose()); gsap.killTweensOf(G); Object.assign(G, lamp()); place(); focusTitle(); hash(); });
  }
  function find(k) {
    if (S.busy) return; S.spot = k; const fresh = !S.found.has(k); S.found.add(k); refresh(); look(1); dusk(2.2);
    if (fresh && S.found.size === 4) $('#live').textContent = 'All four receipts found. Night falls on Siquijor.';
  }
  const dlg = $('#till');
  function till() { dlg.showModal(); if (!S.paused) gsap.fromTo('#paper', { clipPath:'inset(0 0 100% 0)', y:-20 }, { clipPath:'inset(0 0 0% 0)', y:0, duration:1.5, ease:'steps(14)' }); }
  $('#till .close').onclick = () => dlg.close(); dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };

  // ---------- controls
  $('#unfold').onclick = unfold; $('#skip').onclick = settle; $$('#ribbons button').forEach((q) => { q.onclick = () => mode(q.dataset.mode); });
  const page = buildPage({ gsap, paused:() => S.paused, close:() => { S.scene = 'map'; document.body.classList.remove('paging'); refresh(); fit(); $('#read').focus({ preventScroll:true }); hash(); } });
  const openPage = () => { if (S.busy || S.scene !== 'map') return; if (S.moon !== 'up') { resetMoon(); refresh(); } settle(); document.body.classList.add('paging'); page.open(); hash('page'); };
  $('#read').onclick = openPage;
  const setPause = (p) => { S.paused = p; flies.kick(); page.setPaused(p); $$('.pause').forEach((q) => { q.textContent = p ? 'Play motion' : 'Pause motion'; }); document.body.classList.toggle('still', p); if (p) { settle(); if (voyage) { voyage.progress(1); voyage = null; moor(S.stop); } gsap.globalTimeline.getChildren(true, true, false).forEach((t) => t.progress(1)); } dirty = true; };
  $$('.pause').forEach((q) => { q.onclick = () => setPause(!S.paused); }); quiet.addEventListener('change', () => setPause(quiet.matches));
  const easy = (on) => { document.body.classList.toggle('reading', on); if (on) { scrollTo(0, 0); $('#easy h1').focus({ preventScroll:true }); } else { scrollTo(0, 0); fit(); (document.body.classList.contains('paging') ? $('#page h2') : S.scene === 'cover' ? $('#unfold') : $('#title')).focus({ preventScroll:true }); } hash(on ? 'easy' : null); };
  $$('[data-easy]').forEach((q) => { q.onclick = (e) => { e.preventDefault(); easy(q.dataset.easy === 'on'); }; });
  const hash = (h) => { try { history.replaceState(null, '', '#'+(h || (S.scene === 'isle' ? 'siquijor' : S.scene === 'map' ? S.mode : 'cover'))); } catch { /* sandboxed */ } };
  const KONAMI = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' '); let kn = 0;
  addEventListener('keydown', (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; kn = k === KONAMI[kn] ? kn+1 : k === KONAMI[0] ? (kn === 2 ? 2 : 1) : 0; if (kn === KONAMI.length) { kn = 0; serpent(); } if (k === 'Escape' && !dlg.open) { if (document.body.classList.contains('paging')) page.close(); else if (S.scene === 'isle') leave(); } });
  // Drag to look around. It only turns the view, so nothing is hidden behind it.
  const stage = $('#stage'); let drag = null;
  stage.onpointerdown = (e) => { drag = { x:e.clientX, y:e.clientY, ...orbit }; stage.setPointerCapture(e.pointerId); }; stage.onpointerup = stage.onpointercancel = () => { drag = null; };
  stage.onpointermove = (e) => { if (!drag || S.busy) return; const lim = S.scene === 'isle' ? 1.1 : .5; orbit.yaw = Math.max(-lim, Math.min(lim, drag.yaw-(e.clientX-drag.x)*.005)); orbit.el = Math.max(-.28, Math.min(.4, drag.el+(e.clientY-drag.y)*.004)); place(); };
  addEventListener('resize', () => { all.forEach((o) => { o.w = o.h = 0; }); if (S.busy) settle(); fit(); });
  stage.addEventListener('webglcontextlost', (e) => { e.preventDefault(); document.body.classList.remove('app'); }); stage.addEventListener('webglcontextrestored', () => { document.body.classList.add('app'); fit(); });

  // ---------- one loop
  let clock = 0;
  gsap.ticker.add((_, dt) => {
    if (document.body.classList.contains('reading') || document.body.classList.contains('paging') || document.hidden) return;
    if (!S.paused) { clock += Math.min(dt, 60)/1000; dirty = true; } if (!dirty) return; dirty = false; const t = clock, fl = S.paused ? 0 : Math.sin(t*7.3)*.5+Math.sin(t*12.1)*.3; U.glow.value.set(G.x, G.z, G.r*(1+fl*.018), G.s);
    if (S.scene === 'cover' && !S.busy) { book.rotation.z = Math.sin(t*.8)*.012; book.position.y = Math.sin(t*1.1)*.02; }
    if (S.scene === 'map') { [chart.light, chart.extras.diwatas.Lalahon].forEach((o) => o.userData.flame.forEach((f) => f.scale.set(1-fl*.05, 1+fl*.12, 1))); const h = chart.hull; h.position.y = .015+Math.sin(t*2)*.008; h.rotation.x = Math.sin(t*1.7)*.07; h.rotation.z = Math.sin(t*1.3)*.05; chart.marks.Siquijor.userData.steam.position.y = .92+Math.sin(t*1.6)*.06; blink(chart.eyes, t, cam); if (S.moon !== 'up' || snake.S.t > 0) snake.pose(t); }
    if (S.scene === 'isle') { isle.tick(t); blink(isle.eyes, t, cam); }
    gl.render(scene, cam); pinAll();
  });

  snake.pose(0); setPause(S.paused); refresh(); document.body.dataset.scene = 'cover'; fit(); new ResizeObserver(() => { if (!S.busy && S.scene !== 'cover') look(.4); }).observe(card);
  const want = location.hash.slice(1); if (want === 'easy') easy(true); else if (CHAPTERS.includes(want) || want === 'page' || want === 'siquijor') { const p = S.paused; S.paused = true; unfold(); if (CHAPTERS.includes(want)) mode(want); else if (want === 'page') openPage(); else { mode('regions'); ashore(); } S.paused = p; }
}
