{
const $ = i => document.getElementById(i), body = document.body, BREATH = 8, wait = ms => new Promise(r => setTimeout(r, ms));
let scene = null; try { scene = makeScene($('c')); } catch (e) { console.error(e); }
body.classList.toggle('gl', !!scene);
let moving = !matchMedia('(prefers-reduced-motion: reduce)').matches, stage = 0, answers = [], pick = null, hue = REST, touched = false, night = false, line = 0, busy = false, turn = 0;

/* ---------- words ---------- */
const speak = t => { const h = $('line'); h.setAttribute('aria-label', t); h.innerHTML = t.split(' ').map((w, i) => `<span aria-hidden="true" style="--i:${i}">${w}</span>`).join(' '); };
const drops = n => [0, 1, 2].map(i => `<svg viewBox="-10 -16 20 28" class="${i <= n ? 'f' : ''}" aria-hidden="true"><path d="M0-14C3-9 9-5 9 1A9 9 0 0 1-9 1C-9-5-3-9 0-14z"/></svg>`).join('') + `<span>${n + 1} of 3</span>`;
const show = (...ids) => ['back', 'how-to', 'stage', 'skip', 'hear', 'next', 'step', 'where', 'art', 'release', 'letters', 'affirm', 'unsure', 'breathe', 'write', 'sounds', 'over', 'help', 'hint', 'top', 'tune', 'guide', 'mantra'].forEach(i => $(i).hidden = !ids.includes(i));
const byClock = () => { const h = new Date().getHours(); return h >= NIGHT.from || h < NIGHT.to; }, art = k => `art/${k.toLowerCase()}${night ? '-n' : ''}.webp`;
const tint = c => { hue = c; const lit = night && c !== REST; body.classList.toggle('night', night); body.classList.toggle('lit', lit); document.documentElement.style.background = lit ? '#02040a' : night ? NIGHT.pal[0] : ''; body.style.setProperty('--ink', lit ? '#fff' : night ? NIGHT.ink : c.ink); ['a', 'b', 'c'].forEach((k, i) => body.style.setProperty('--' + k, c.pal[i])); };

/* ---------- the three pictures: a body, a flower, seven waters ---------- */
const btn = (i, t, x, y, k, more = '', cls = '') => `<button data-i="${i}" class="${cls}" style="left:${x}px;top:${y}px;--k:${k};--n:${i}">${more}${t}</button>`;
const SPOT = [[381, 511, 0], [315, 219, -1], [251, 209, 1], [179, 143, -1], [115, 97, 1], [69, 55, -1], [31, 19, 1]]; // point height, label height, side
const pictures = [
  (w, h, k) => { const x = w / 2, o = (h - 530 * k) / 2; let p = '', out = `<img src="${art('body')}" alt="" style="width:${390 * k}px;left:${x - 195 * k}px;top:${o}px">`;
    SPOT.forEach(([y, ly, s], i) => { out += `<span class="dot" data-d="${i}" style="left:${x}px;top:${o + y * k}px;--n:${i};--k:${k}"></span>` + btn(i, BODY[i], s ? (s < 0 ? 0 : w) : x, o + ly * k, k, '', s ? (s < 0 ? 'west' : 'east') : ''); });
    return out + '<svg width="100%" height="100%" aria-hidden="true"><path/></svg>'; },
  (w, h, k) => { const x = w / 2, y = h / 2, m = Math.min(k * 1.06, w / 382), W = 150 * m; let out = (night ? `<svg width="100%" height="100%" aria-hidden="true">${['#fff1dc', '#ffd3a8', '#ffb08f', '#ff8f93', '#f06f8c', '#d94a76', '#ffe2ae'].map((c, i) => `<circle cx="${x}" cy="${y}" r="${(i > 5 ? 126 : 202 - i * 13) * m}" fill="${c}"/>`).join('')}</svg>` : '') + `<div class="petals" style="left:${x}px;top:${y}px">`;
    [3, 4, 2, 5, 1, 6, 0].forEach(i => out += `<img data-d="${i}" src="${art('petal')}" alt="" style="width:${W}px;left:${-W / 2}px;top:${-195 * m}px;transform:rotate(${i / 7 * 360}deg)">`); out += '</div>'; if (night) out += `<svg width="100%" height="100%" aria-hidden="true"><g transform="translate(${x} ${y}) scale(${m})"><circle r="14" fill="#fff6e6"/><circle r="9" fill="#f0a93c"/><circle r="21" fill="none" stroke="#f0a93c" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 9.425"/></g></svg>`;
    [3, 6, 5, 4, 2, 1, 0].forEach((f, i) => { const a = i / 7 * Math.PI * 2; out += btn(f, FEELING[f], x + Math.sin(a) * 122 * m, y - Math.cos(a) * (i ? 120 : 126) * m, Math.min(1, m), '', 'leaf'); }); return out; },
  (w, h, k) => { const wide = w > h * 1.25, m = Math.min(wide ? w / 400 : k * 1.02, w / 372), P = wide ? [[50, .28], [150, .28], [250, .28], [350, .28], [100, .75], [200, .75], [300, .75]].map(([a, b]) => [w / 2 + (a - 200) * m, b * h]) : [[-91, 88], [91, 88], [-125, 250], [0, 262], [125, 250], [-80, 424], [80, 424]].map(([a, b]) => [w / 2 + a * m, h / 2 + (b - 256) * m]);
    const z = wide ? Math.min(m, h / 330) : m; return [4, 3, 2, 1, 6, 0, 5].map((f, i) => btn(f, WATER[f], P[i][0], P[i][1], z, `<img src="${art(WATER[f])}" alt="" style="width:${116 * z}px;height:${136 * z}px;--n:${i}">`, 'drop')).join(''); }];
const paint = () => { const a = $('art'), w = a.clientWidth, h = a.clientHeight, k = Math.min(w / 390, h / 530); if (!w || typeof stage !== 'number') return;
  const had = a.contains(document.activeElement) && document.activeElement.dataset.i; a.innerHTML = pictures[stage](w, h, k); if (had) a.querySelector(`button[data-i="${had}"]`)?.focus();
  if (stage) return; let d = ''; // the leader lines need the real width of each label
  a.querySelectorAll('button').forEach(b => { const s = b.className === 'east' ? 1 : b.className === 'west' ? -1 : 0, half = b.offsetWidth / 2, [y] = SPOT[b.dataset.i], x = w / 2, o = (h - 530 * k) / 2, ly = b.offsetTop; if (s) b.style.left = (s < 0 ? half + 4 : w - half - 4) + 'px';
    d += s ? `M${x + s * 13} ${o + y * k}Q${x + s * 42 * k} ${ly} ${x + s * (w / 2 - 2 * half - 2)} ${ly}` : `M${x} ${o + y * k + 13}V${ly - 14}`; }); a.querySelector('path').setAttribute('d', d); };

/* ---------- moving between screens ---------- */
const s = { t: 20, from: REST.pal, to: REST.pal, flood: 0, drop: [0, 0], ptr: [-999, -999], breath: .5, bloom: 0, glow: 0, rest: 0, halo: 0, ring: 100, at: [0, 0, 1], plant: null,
  night: 0, dawn: 0, sun: [0, 0], nfrom: NIGHT.pal, nto: NIGHT.pal, space: [0, 0], banks: [.9, .955, 1.1, 1.1, 0, 1],
  snake: 0, head: 0, hood: 0, rings: 0, lights: Array(7).fill(0), box: [0, 0, 1] };
// Night hills for each question: four heights, how much sea, and the glow behind the body.
const HILLS = [[.9, .955, 1.1, 1.1, 0, 1], [.24, .29, 1.1, 1.1, 1, 0], [.21, .39, .59, .8, 0, 0]];
let floodAt = null, bloomTo = 0, glowTo = 0, restTo = 0, haloTo = 0, nightTo = 0, born = 0, dirty = true;
const flood = (pal, at, lit = 0) => { if (floodAt !== null) settle(); s.to = pal; s.nto = lit ? pal : nightWater(); s.space = [s.space[0], lit]; s.drop = at; s.flood = 0; floodAt = 0; if (!moving) settle(); dirty = true; };
const settle = () => { s.from = s.to; s.nfrom = s.nto; s.space = [s.space[1], s.space[1]]; s.flood = 0; floodAt = null; };
const mid = el => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
const blend = (a, b) => '#' + [1, 3, 5].map(i => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');
// Every answer leaves a little of its colour in the water.
const water = () => { const p = [...REST.pal]; answers.forEach((v, q) => { if (v != null) p[[1, 3, 2][q]] = blend(CHAKRAS[v].pal[0], CHAKRAS[v].pal[1]); }); return p; };
const nightWater = () => { const p = [...NIGHT.pal]; answers.forEach((v, q) => { if (v != null) p[[3, 1, 2][q]] = blend(CHAKRAS[v].pal[0], CHAKRAS[v].pal[1]); }); return p; };
// At night the words wait for the dark (or the pink) to arrive, so they are always readable.
const go = async (els, then) => { const pause = night && s.space[0] !== s.space[1] ? 800 : 0; busy = true; const me = ++turn; els.forEach(i => $(i).classList.add('leaving')); if (moving) await wait(600); if (moving && pause) await wait(pause); els.forEach(i => $(i).classList.remove('leaving')); busy = false; if (me === turn) { then(); dirty = true; } };
const ask = q => { stage = q; pick = null; if (!q && !touched && byClock() !== night) dusk(!night, [innerWidth, 0]); if (!moving) s.banks = HILLS[q]; bloomTo = glowTo = restTo = haloTo = 0; body.className = body.className.replace(/\b(there|quiet|chosen|rest)\b/g, ''); show('top', 'step', 'art', 'unsure', 'help', ...(q ? ['back'] : ['breathe', 'how-to'])); body.classList.remove('intro'); $('step').innerHTML = drops(q); speak(QUESTIONS[q]); paint(); };
/* ---------- the introduction: the serpent rises, one screen at a time ---------- */
let tale = 0, met = false, lifting = 0; try { met = !!localStorage.getItem('exhale-intro'); } catch {} // the only thing kept: that you've met her
const dots = n => TALE.map((_, i) => `<svg viewBox="-10 -16 20 28" class="${i <= n ? 'f' : ''}" aria-hidden="true"><path d="M0-14C3-9 9-5 9 1A9 9 0 0 1-9 1C-9-5-3-9 0-14z"/></svg>`).join('') + `<span class="sr">${n + 1} of ${TALE.length}</span>`;
const lift = async w => { const me = ++lifting, p = $('lift'); p.innerHTML = w ? w.split(' ').map(x => `<span>${[...x].map(c => `<i>${c}</i>`).join('')}</span>`).join(' ') : ''; if (!w || !moving) return; p.animate([{ opacity: 0 }, { opacity: 1 }], 900); await wait(2600); if (me !== lifting) return;
  p.querySelectorAll('i').forEach(i => i.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: `translate(${(Math.random() - .5) * 120}px,${-150 - Math.random() * 160}px) rotate(${(Math.random() - .5) * 120}deg) scale(1.4)`, filter: 'blur(6px)' }], { duration: 2600 + Math.random() * 1400, delay: Math.random() * 1200, easing: 'cubic-bezier(.4,.1,.5,1)', fill: 'both' })); };
const tell = n => { const t = TALE[n], c = CHAKRAS[t.chakra]; tale = n; stage = 'intro'; pick = c; if (!t.tone) hush(); s.plant = scene?.plant(CHAKRAS[6]); bloomTo = +!!t.lotus; glowTo = t.lotus ? .5 : 0; body.classList.add('intro'); show('top', 'stage', 'step', 'next', 'skip', ...(n ? ['back'] : []), ...(t.tone ? ['hear'] : [])); $('step').innerHTML = dots(n); $('next').textContent = t.lotus ? 'Begin' : 'Next'; speak(t.say); lift(t.words); if (!moving) { pose(9); s.bloom = bloomTo; s.glow = glowTo; s.breath = .9; } dirty = true; };
const turnPage = n => { if (busy) return; const c = CHAKRAS[TALE[n].chakra]; flood(c.pal, mid($('stage')), 1); tint(c); go(['line'], () => { tell(n); $('line').focus({ preventScroll: true }); }); };
const hush = () => { if (Sound.playing && stage === 'intro') Sound.stop(1.5); $('hear').setAttribute('aria-pressed', false); $('hear').textContent = 'Hear one'; };
const begin = () => { if (busy) return; hush(); met = true; try { localStorage.setItem('exhale-intro', '1'); } catch {} lift(''); answers = []; flood(REST.pal, mid($('stage'))); tint(REST); bloomTo = glowTo = 0; if (!moving) s.bloom = s.glow = 0; stage = 'leaving'; go(['line', 'step'], () => { ask(0); $('line').focus({ preventScroll: true }); }); };
// Eases her toward the current screen's pose; pose(9) is far enough to arrive at once, for still mode.
const pose = dt => { const on = stage === 'intro', t = TALE[tale], full = SNAKE.reach(t.rise), near = (v, to, k) => v + (to - v) * Math.min(1, dt * k); s.snake = toward(s.snake, +on, 1.4, 1.1, dt); if (!on) { s.head += dt * 40; s.rings = near(s.rings, 0, 3); return; }
  s.head += Math.max(-dt * 220, Math.min(dt > 1 ? 1e4 : dt * 310, (full - s.head) * Math.min(1, dt * 1.5))); s.hood = near(s.hood, +(tale > 0), .9); s.rings = near(s.rings, +!!t.tone, 1.2); const h = t.rise * (s.head > full - 60 ? 1 : 0) ; s.lights = s.lights.map((v, i) => near(v, i < t.lights && s.head > SNAKE.reach(0) + i * 6 ? (SNAKE.lights[i] < h - 20 ? .95 : .62) : 0, 2.2 / (1 + i * .35))); };
$('next').onclick = () => tale === TALE.length - 1 ? begin() : turnPage(tale + 1); $('skip').onclick = begin; $('stage').onclick = () => $('next').click();
$('hear').onclick = () => { if ($('hear').getAttribute('aria-pressed') === 'true') return hush(); Sound.play(pick.hz); $('hear').setAttribute('aria-pressed', true); $('hear').textContent = 'Stop'; };
$('how-to').onclick = () => { if (busy) return; const c = CHAKRAS[0]; s.head = 0; s.hood = 0; s.lights = Array(7).fill(0); flood(c.pal, mid($('how-to')), 1); tint(c); go(['line', 'art', 'step'], () => { tell(0); $('line').focus({ preventScroll: true }); }); };
const answer = (v, at) => { if (busy || typeof stage !== 'number') return; answers = [...answers.slice(0, stage), v]; body.classList.add('chosen'); $('art').querySelectorAll(`[data-i="${v}"],[data-d="${v}"]`).forEach(e => e.classList.add('on'));
  if (stage === 2) return arrive(match(answers), at);
  flood(water(), at); go(['line', 'art'], () => { ask(stage + 1); $('line').focus({ preventScroll: true }); }); };
const title = () => { const p = PRACTICE[CHAKRAS.indexOf(pick)]; $('mantra').textContent = p.mantra; $('mantra').classList.toggle('long', p.mantra.length > 14); speak(pick.name + ' chakra'); $('where').textContent = `${pick.sanskrit}, ${pick.place}`; $('tune').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', CHAKRAS[i] === pick)); };
const arrive = (i, at) => { pick = CHAKRAS[i]; stage = 'lotus'; Sound.play(pick.hz); born = s.t; s.plant = scene?.plant(pick); flood(pick.pal, at, 1); tint(pick); bloomTo = glowTo = 1; if (!moving) { s.bloom = s.glow = 1; s.breath = .92; }
  go(['line', 'art', 'step'], () => { body.classList.remove('chosen'); body.classList.add('there'); show('top', 'where', 'sounds', 'over', 'help'); title(); $('line').focus({ preventScroll: true });
    const me = turn; setTimeout(() => { if (me === turn && stage === 'lotus') $('release').hidden = false; }, moving ? 5000 : 0); }); };
$('art').onclick = e => { let b = e.target.closest('button'); const r = $('art').getBoundingClientRect(), x = e.clientX - r.x, y = e.clientY - r.y;
  if (!b && stage < 2) { // a tap on the picture itself picks the nearest point or petal
    if (stage === 1) { const a = Math.atan2(x - r.width / 2, r.height / 2 - y), i = (Math.round(a / Math.PI / 2 * 7) + 7) % 7; if (Math.hypot(x - r.width / 2, y - r.height / 2) < 195 * Math.min(r.width / 382, r.height / 500)) b = $('art').querySelector(`button[data-i="${[3, 6, 5, 4, 2, 1, 0][i]}"]`); }
    else { const near = [...$('art').querySelectorAll('.dot')].map(d => [Math.hypot(d.offsetLeft + d.offsetWidth / 2 - x, d.offsetTop + d.offsetHeight / 2 - y), d.dataset.d]).sort((p, q) => p[0] - q[0])[0]; if (near[0] < 34) b = $('art').querySelector(`button[data-i="${near[1]}"]`); } }
  if (!b) return; const d = $('art').querySelector(`.dot[data-d="${b.dataset.i}"]`); answer(+b.dataset.i, mid(d || b)); };
$('unsure').onclick = () => answer(null, mid($('unsure')));
$('breathe').onclick = () => { if (busy) return; const at = mid($('breathe')); pick = CHAKRAS[0]; stage = 'rest'; Sound.play(pick.hz); born = s.t; s.plant = scene?.plant(pick); flood(pick.pal, at, 1); tint(pick);
  go(['line', 'art', 'step'], () => { body.classList.add('there'); title(); rest(); stir(); $('line').focus({ preventScroll: true }); }); };
$('back').onclick = () => { if (busy) return; if (stage === 'intro') return turnPage(tale - 1); answers.pop(); flood(water(), mid($('back'))); go(['line', 'art'], () => { ask(stage - 1); $('line').focus({ preventScroll: true }); }); };
$('over').onclick = () => { if (busy) return; Sound.stop(2); answers = []; flood(REST.pal, mid($('over'))); tint(REST); bloomTo = glowTo = restTo = haloTo = 0; clearTimeout(swapping); if (!moving) s.bloom = s.glow = s.rest = s.halo = 0; $('thought').value = ''; grow(); go(['line', 'where'], () => { ask(0); $('line').focus({ preventScroll: true }); }); };

/* ---------- letting a thought go: nothing typed is kept or sent ---------- */
const box = $('thought'), grow = () => { box.style.height = 'auto'; if (box.value) box.style.height = box.scrollHeight + 3 + 'px'; $('submit').hidden = !box.value.trim(); };
box.oninput = grow;
const cut = t => window.Intl?.Segmenter ? [...new Intl.Segmenter().segment(t)].map(g => g.segment) : [...t];
$('release').onsubmit = async e => { e.preventDefault(); const text = box.value.trim(); if (!text || busy) return; const me = ++turn, p = $('letters'), at = box.getBoundingClientRect(), base = $('letters').parentElement.getBoundingClientRect();
  stage = 'letters'; box.blur(); box.value = ''; grow();
  p.innerHTML = ''; text.split(/(\s+)/).forEach(w => { const o = document.createElement('span'); cut(w).forEach(c => { const i = document.createElement('i'); i.textContent = c === '\n' ? ' ' : c; if (/\s/.test(c)) i.style.whiteSpace = 'pre'; o.append(i); }); p.append(o, document.createElement('wbr')); });
  show('letters'); body.classList.add('quiet'); p.style.cssText = `left:${at.x - base.x}px;top:${at.y - base.y}px;width:${at.width}px`;
  if (moving) { await wait(1000); if (me !== turn) return; let last = 0; p.querySelectorAll('i').forEach(i => { const d = Math.random() * 1700, T = 2600 + Math.random() * 1500, x = (Math.random() - .5) * 150, y = -innerHeight * (.4 + Math.random() * .4), a = (Math.random() - .5) * 150; last = Math.max(last, d + T);
      i.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: .95, transform: `translate(${-x * .22}px,${y * .16}px) rotate(${a * .2}deg)`, filter: 'blur(0)', offset: .3 }, { opacity: 0, transform: `translate(${x}px,${y}px) rotate(${a}deg) scale(1.5)`, filter: 'blur(7px)' }], { duration: T, delay: d, easing: 'cubic-bezier(.4,.1,.5,1)', fill: 'both' }); }); await wait(last); } else await wait(1200);
  if (me === turn) affirm(); };
const say = t => night ? t.replace('today', 'tonight') : t;
const affirm = async () => { const me = ++turn; stage = 'affirm'; bloomTo = 0; if (!moving) { s.bloom = 0; dirty = true; } $('letters').textContent = ''; show('affirm'); $('affirm').textContent = say(pick.say[line++ % 2]); $('say').textContent = $('affirm').textContent; $('affirm').focus({ preventScroll: true });
  await wait(1100 + 3000); if (me !== turn) return; $('affirm').classList.add('leaving'); if (moving) await wait(600); $('affirm').classList.remove('leaving'); if (me === turn) rest(1); };
$('affirm').onclick = e => { e.stopPropagation(); write(); };
const write = () => { turn++; stage = 'lotus'; bloomTo = glowTo = 1; restTo = haloTo = 0; if (!moving) { s.bloom = s.glow = 1; s.rest = s.halo = 0; } body.classList.remove('quiet', 'rest'); show('top', 'where', 'release', 'sounds', 'over', 'help'); $('say').textContent = ''; box.focus({ preventScroll: true }); dirty = true; };
$('write').onclick = write;

/* ---------- meditation: only the breathing colour and the tone ---------- */
let lock = null, chant = true; const awake = () => navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => {});
// The aura ring is the answer to letting something go: rest(1) after an affirmation, and it fades when you move to another chakra.
const rest = (halo = 0) => { stage = 'rest'; haloTo = halo; bloomTo = glowTo = restTo = 1; if (!moving) { s.bloom = s.glow = s.rest = 1; s.halo = halo; s.breath = .92; } body.classList.add('rest'); show('top', 'where', 'tune', 'guide', 'write', 'sounds', 'over', 'help', 'hint', ...(chant ? ['mantra'] : [])); measure(); $('say').textContent = 'Rest here as long as you like. Press Tab or tap anywhere to come back.'; document.activeElement?.blur(); awake(); dirty = true; };
let calm = 0; const stir = () => { if (stage !== 'rest') return; body.classList.remove('quiet'); clearTimeout(calm); calm = setTimeout(() => { if (stage === 'rest' && !document.querySelector('dialog[open]') && !document.activeElement?.matches('nav :focus-visible,header :focus-visible,#tune :focus-visible')) body.classList.add('quiet'); }, 6000); };
addEventListener('pointerup', stir); addEventListener('focusin', e => e.target.matches('nav button,header button,#tune button') && stir());

/* ---------- sounds, support, stillness ---------- */
// Seven little flowers, each with its chakra's petal count, change the colour and the tuning.
$('tune').innerHTML = CHAKRAS.map((c, i) => { const n = Math.min(c.petals, 20), w = n === 2 ? 7 : Math.min(7, 34 / n); return `<button data-i="${i}" aria-label="${c.name}"><svg viewBox="-20 -20 40 40" aria-hidden="true" fill="${c.pal[2]}" stroke="${c.deep}">${Array.from({ length: n }, (_, k) => `<path transform="rotate(${k / n * 360 + (n === 2 ? 90 : 0)})" d="M0-3C${-w}-7 ${-w}-13 0-18C${w}-13 ${w}-7 0-3Z"/>`).join('')}<circle r="3.4" fill="#fff"/></svg></button>`; }).join('');
let swapping = 0; $('tune').onclick = e => { const b = e.target.closest('button'); if (!b || stage !== 'rest' || CHAKRAS[b.dataset.i] === pick) return; pick = CHAKRAS[b.dataset.i]; if (Sound.playing) Sound.play(pick.hz); haloTo = 0; if (!moving) s.halo = 0;
  flood(pick.pal, mid(b), 1); tint(pick); title(); measure(); $('say').textContent = pick.name + ' chakra'; const set = () => { s.plant = scene?.plant(pick); born = s.t; if (stage === 'rest' || stage === 'lotus') bloomTo = 1; dirty = true; }; clearTimeout(swapping); if (moving) { bloomTo = 0; swapping = setTimeout(set, 1100); } else set(); };
const LAYERS = { // name and line drawing, on a 48 by 48 grid
  drone: ['Low drone', '<path d="M4 24c5-15 10-15 13.300 0s8.300 15 13.400 0 8.300-15 13.300 0"/>'],
  pad: ['Soft pad', '<path d="M14 36a8 8 0 0 1-1-16 11.500 11.500 0 0 1 22-1.500A8.800 8.800 0 0 1 35 36z"/>'],
  bowl: ['Singing bowl', '<path d="M7 22h34c0 10-7 17-17 17S7 32 7 22zM17 14c0-3 3-3 3-6M27 14c0-3 3-3 3-6"/>'],
  flute: ['Flute', '<path d="M7.500 36.500 36.500 7.500a2.800 2.800 0 0 1 4 4L11.500 40.500a2.800 2.800 0 0 1-4-4zM14 23l-4-4M35 31c3 0 5 2 5 5M29 37c3 0 5 2 5 5"/>'],
  water: ['Water', '<path d="M24 6c6 9 12 15 12 23a12 12 0 0 1-24 0c0-8 6-14 12-23zM18 30a6.500 6.500 0 0 0 6 6"/>'],
  all: ['All sound', '<path d="M8 19v10h7l10 8V11l-10 8zM32 18a8.500 8.500 0 0 1 0 12M37 12.500a16.500 16.500 0 0 1 0 23"/>'] };
$('layers').innerHTML = Object.entries(LAYERS).map(([k, [t, d]]) => `<button data-k="${k}"><svg viewBox="0 0 48 48" aria-hidden="true">${d}</svg>${t}</button>`).join('');
const label = () => $('layers').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !!(b.dataset.k === 'all' ? Sound.playing : Sound.on[b.dataset.k])));
$('layers').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; if (k === 'all') Sound.playing ? Sound.stop(1) : Sound.play(pick.hz); else { Sound.layer(k); if (Sound.on[k] && !Sound.playing) Sound.play(pick.hz); } label(); };
$('sounds').onclick = () => { $('hz').textContent = `Tuned to ${pick.hz} Hz for the ${pick.name.toLowerCase()} chakra.`; label(); $('mix').showModal(); };
$('guide').onclick = () => { const p = PRACTICE[CHAKRAS.indexOf(pick)]; $('wh').textContent = pick.name + ' practice';
  $('card').innerHTML = `<h3>Say</h3><p><b>${p.mantra}</b>${p.sound[0].toUpperCase() + p.sound.slice(1)}.<br>${p.means}</p><h3>Hold</h3><p><b>${p.mudra}</b></p><div class="hold">${drawHand(p.hand)}</div><p>${p.how} Practised for ${p.gives}.</p><h3>Focus on</h3><p><b>${p.intention}</b>Rest your attention at ${pick.place}.</p>`; $('how').showModal(); };
$('keep').onclick = () => { chant = !chant; $('keep').setAttribute('aria-pressed', chant); $('mantra').hidden = !chant; measure(); dirty = true; };
$('help').onclick = () => $('about').showModal();
document.querySelectorAll('dialog').forEach(d => d.onclick = e => { if (e.target === d || e.target.matches('[data-close]')) d.close(); });
const still = () => { body.classList.toggle('still', !moving); $('motion').setAttribute('aria-label', moving ? 'Pause motion' : 'Play motion'); };
// Day and night: the clock chooses until the button is touched.
const named = () => $('sky').setAttribute('aria-label', night ? 'Switch to day' : 'Switch to night');
function dusk(v, at) { night = v; s.sun = at; nightTo = +v; s.dawn = +!v; if (!moving) s.night = nightTo; tint(hue); named(); if (typeof stage === 'number') paint(); if (stage === 'affirm') $('affirm').textContent = night ? say($('affirm').textContent) : $('affirm').textContent.replace('tonight', 'today'); measure(); dirty = true; }
$('sky').onclick = () => { touched = true; dusk(!night, mid($('sky'))); };
$('motion').onclick = () => { moving = !moving; if (!moving) { if (floodAt !== null) settle(); s.night = nightTo; if (typeof stage === 'number') s.banks = HILLS[stage]; pose(9); s.bloom = bloomTo; s.glow = glowTo; s.rest = restTo; s.halo = haloTo; s.breath = .85; } still(); dirty = true; };

/* ---------- every frame ---------- */
let want = null; for (const t of ['pointermove', 'pointerdown']) addEventListener(t, e => { want = [e.clientX, e.clientY]; }, { passive: true });
let size = ''; document.fonts?.ready.then(() => measure()); addEventListener('resize', () => { dirty = true; measure(); const z = $('art').clientWidth + 'x' + $('art').clientHeight; if (z !== size && !busy) { size = z; paint(); } });
let last = performance.now(), slow = 0, seen = 0; const toward = (v, to, up, dn, dt) => v + Math.max(-dt / dn, Math.min(dt / up, to - v));
// Beside the lotus screen, place() finds the room left between the title and the buttons for the ring and the mantra.
let room = [124, 480]; const measure = () => { if (stage === 'rest' && $('tune').offsetHeight) { const y = e => e.getBoundingClientRect(); room = [y($('top')).bottom, y($('tune')).top - Math.max(chant ? y($('mantra')).height : 0, 36) - 14]; } };
const place = () => { if (stage === 'intro' || s.snake > 0) { const b = $('stage').getBoundingClientRect(); if (b.height) { const u = Math.min(b.width / 390, b.height / 505, 1.5), x = b.x + b.width / 2, y = b.bottom - 66 * u; s.box = [x, y, u]; } const [x, y, u] = s.box; s.at = [x, y - (SNAKE.y0 + SNAKE.top - 8) * u, 116 * u]; return; }
   const W = innerWidth, H = body.clientHeight, wide = W > H, low = wide && H < 560, e = s.rest * s.rest * (3 - 2 * s.rest), on = (a, b) => a + (b - a) * e;
  const r = low ? H * .37 : Math.min(W * .41, (room[1] - room[0] - 34) / 2.2, 230), cy = low ? H * .5 : room[0] + 22 + r * 1.1 + (room[1] - room[0] - 34 - 2.2 * r) * .4, m = r * (1.95 - .45 * s.halo); s.ring = r;
  s.at = [on(W / 2, low ? W * .76 : W / 2), on(H * (!wide ? .52 : low ? .4 : .56), cy + m * .3), on(Math.min(W * .94, H * .5), m)]; body.style.setProperty('--under', cy + r * 1.1 + 14 + 'px'); };
const frame = now => { const gap = now - last, dt = Math.min(.05, gap / 1000); last = now;
  if (gap < 250) { seen++; if (gap > 24) slow++; if (seen === 90) { if (slow > 45) scene?.easeOff(); seen = slow = 0; } }
  if (moving) { s.t += dt; if (want) s.ptr = s.ptr[0] < -900 ? want : s.ptr.map((v, i) => v + (want[i] - v) * Math.min(1, dt * 2.2));
    if (floodAt !== null) { floodAt += dt / (night ? 2.6 : 3.2); const x = Math.min(1, floodAt); s.flood = x * x * (3 - 2 * x); if (x === 1) settle(); }
    s.night = toward(s.night, nightTo, 1.5, 1.5, dt); if (stage === 'intro' || s.snake > 0) pose(dt); if (typeof stage === 'number') s.banks = s.banks.map((v, i) => v + (HILLS[stage][i] - v) * Math.min(1, dt * 1.6));
    s.bloom = toward(s.bloom, bloomTo, 3.4, 1.4, dt); s.glow = toward(s.glow, glowTo, 3.4, 2, dt); s.rest = toward(s.rest, restTo, 4, 2, dt); s.halo = toward(s.halo, haloTo, 5, 2, dt);
    const t = Sound.time ?? s.t - born; s.breath += (.5 - .5 * Math.cos(t / BREATH * Math.PI * 2) - s.breath) * Math.min(1, dt * 3); }
  if (moving || dirty) { place(); scene?.draw(s); dirty = false; } requestAnimationFrame(frame); };
night = byClock(); s.night = nightTo = +night; tint(REST); named(); still(); if (met) ask(0); else { const c = CHAKRAS[0]; s.from = s.to = s.nfrom = s.nto = c.pal; s.space = [1, 1]; tint(c); tell(0); } document.fonts?.ready.then(paint); requestAnimationFrame(frame);
window.__page = { s, plant: scene?.plant, get stage() { return stage; }, set(o) { place(); Object.assign(s, o); scene?.draw(s); } }; // used by the tests
}
