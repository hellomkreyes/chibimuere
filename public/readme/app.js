import { makeScene } from './scene.js';
import { compile, draw } from './sigil.js';
const $ = (id) => document.getElementById(id), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
let kept = {}; try { kept = JSON.parse(localStorage.readme || '{}'); } catch {}
const keep = (o) => { Object.assign(kept, o); try { localStorage.readme = JSON.stringify(kept); } catch {} };
const chapters = [...document.querySelectorAll('section[data-shape]')], dive = $('dive'), paras = [...document.querySelectorAll('.page p:not(.r,[role]), .page dd, blockquote, .log p:not(.r)')];

// ---------- contents ----------
chapters.forEach((c) => { const a = document.createElement('a'); a.href = '#'+c.id; a.textContent = '## '+c.querySelector('h2').textContent; $('menu').append(a); });
const menu = (on) => { $('menu').hidden = !on; $('menuB').setAttribute('aria-expanded', on); };
$('menuB').onclick = () => menu($('menu').hidden);
$('menu').onclick = (e) => e.target.closest('a') && menu(false);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('menu').hidden) { menu(false); $('menuB').focus(); } });
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#menu,#menuB')) menu(false); });
// Links jump to the page itself, not to the empty space above it where the hologram floats.
const go = (id) => { const s = $(id); if (!s) return; const wide = innerWidth > 820, page = s.querySelector('.page');
  const y = id === 'cover' ? 0 : page.getBoundingClientRect().top + scrollY - (wide || root.classList.contains('plain') ? 84 : innerHeight*.52); scrollTo({ top:y, behavior:'instant' }); if (page) { const h = page.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll:true }); } };
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); const id = a.hash.slice(1); history.replaceState(null, '', '#'+id); go(id); } });
addEventListener('hashchange', () => go(location.hash.slice(1)));

// ---------- day, pause, plain ----------
let S, paused = calm.matches, green = false;
const look = () => green ? 'green' : root.classList.contains('day') ? 'day' : 'night';
const labels = () => { const d = root.classList.contains('day'), p = root.classList.contains('plain'); $('modeB').textContent = d ? 'Night' : 'Day'; $('modeB').setAttribute('aria-label', d ? 'Switch to night, black cherry' : 'Switch to day, strawberry milk'); $('modeB').removeAttribute('aria-pressed');
  $('pauseB').textContent = paused ? 'Play' : 'Pause'; $('pauseB').setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion'); $('pauseB').removeAttribute('aria-pressed'); $('plainB').textContent = p ? 'Back to the hologram' : 'Plain text'; $('plainB').removeAttribute('aria-pressed'); };
$('modeB').onclick = () => { green = false; root.classList.toggle('day'); keep({ day:root.classList.contains('day') }); S?.setLook(look()); labels(); if (made) sigil(false); };
$('pauseB').onclick = () => { paused = !paused; labels(); };
const plain = () => { const now = chapters.findLast((c) => c.getBoundingClientRect().top < innerHeight*.6); root.classList.toggle('plain'); keep({ plain:root.classList.contains('plain') }); labels(); now && scrollY > 100 ? go(now.id) : scrollTo(0, 0); measure(); if (!S && !root.classList.contains('plain')) boot(); };
$('plainB').onclick = $('plain2').onclick = plain;

// ---------- seven nights ----------
const nights = [...document.querySelectorAll('#nights input')], tally = () => { const n = nights.filter((x) => x.checked).length; $('done').textContent = n === 7 ? 'All seven. You are running in production.' : n ? `${n} of 7 installed. Your ticks stay on this device.` : ''; };
nights.forEach((x) => { x.checked = !!kept[x.id]; x.onchange = () => { keep({ [x.id]:x.checked }); tally(); }; }); tally();

// ---------- the sigil ----------
let made = null;
function sigil(fresh = true) {
  if (fresh) made = compile($('intent').value);
  if (!made) { $('sigSay').textContent = 'That needs at least one letter from A to Z.'; return; }
  const css = getComputedStyle(root); $('sigImg').src = draw(made, css.getPropertyValue('--pink').trim(), css.getPropertyValue('--panel').trim()); $('sigImg').alt = `Your sigil: a line through the keys ${[...made.key].join(', ')}, inside a circle.`;
  $('steps').textContent = `input      ${made.letters}\n- vowels   ${made.novowels || '(all vowels, keeping them)'}\n- repeats  ${made.key}\ntraced on  QWERTY`;
  if (fresh) { S?.setSigil(made.pts); $('sigSay').textContent = ''; }
}
$('sigF').onsubmit = (e) => { e.preventDefault(); sigil(); };
let flare = 0;
$('charge').onclick = () => { if (!made) return sigil(); flare = 1; $('sigSay').textContent = 'Charged. Take one slow breath and look at it. When you are ready, forget it.'; };
$('forget').onclick = () => { made = null; $('intent').value = ''; $('sigImg').removeAttribute('src'); $('sigImg').alt = ''; $('steps').textContent = ''; $('sigSay').textContent = 'Gone. Go and drink some water.'; };

// ---------- three letters, one colour ----------
function hex() { const w = $('word').value, o = $('hexO'), c = [...w].map((k) => k.charCodeAt(0)); if (c.length !== 3 || c.some((n) => n > 255)) { o.textContent = 'Needs three'; o.style.cssText = ''; return; }
  const [r, g, b] = c, l = (v) => { v /= 255; return v <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4; }, L = .2126*l(r)+.7152*l(g)+.0722*l(b);
  const h = '#'+c.map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase(); o.textContent = h; o.style.cssText = `background:${h};color:${L > .18 ? '#000' : '#fff'}`; }
$('word').oninput = hex; $('hexF').onsubmit = (e) => e.preventDefault(); hex();

// ---------- bibliomancy ----------
$('ask').onclick = () => { const pool = paras.filter((p) => !p.closest('.tool,.two,#issues') && p.textContent.length < 260 && p.textContent.length > 24), n = crypto.getRandomValues(new Uint32Array(1))[0] % pool.length, p = pool[n], sents = p.textContent.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+/g) || [p.textContent];
  const s = sents.sort((a, b) => b.length-a.length)[0].trim(), sec = p.closest('section'), q = document.createElement('p'), a = document.createElement('a'); q.textContent = s; a.href = '#'+sec.id; a.textContent = 'From '+sec.querySelector('h2').textContent; $('answer').replaceChildren(q, a); };

// ---------- the scene ----------
let tops = [], diveEnd = 1;
function measure() { const vh = innerHeight; diveEnd = dive.offsetTop + dive.offsetHeight - vh*(innerWidth > 820 ? .55 : .3); tops = chapters.map((c) => c.offsetTop); }
const where = (y) => { const vh = innerHeight; let c = 0; for (let i = 1; i < tops.length; i++) { const d = (y + vh - tops[i]) / (vh*.7); if (d > 0) c = i-1+Math.min(1, d); } return c; };
const atTop = () => document.body.classList.toggle('top', scrollY < innerHeight*.12); atTop(); addEventListener('scroll', atTop, { passive:true });
let auto = 0, last = 0, clock = 0, shown = '';
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now-last)/1000); last = now;
  if (document.hidden || root.classList.contains('plain') || !S) return;
  const go = paused ? 0 : dt; clock += go; flare = Math.max(0, flare-dt*.5); const y = scrollY, p = Math.min(1, Math.max(0, y/diveEnd)), c = where(y);
  S.draw(p, c, go*(1+flare*9), clock*(1+0*flare), clock*.35 + y*.0032, calm.matches || paused);
  const id = p < .8 ? '' : chapters[Math.round(c)].id; if (id !== shown) { shown = id; $('where').textContent = id ? '## '+$(id).querySelector('h2').textContent : ''; document.querySelectorAll('#menu a').forEach((a) => a.hash === '#'+id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
}
$('open').onclick = () => { const to = diveEnd + innerHeight*(innerWidth > 820 ? .3 : 0); if (calm.matches) return go('about');
  const from = scrollY, t0 = performance.now(), run = ++auto; const tick = (n) => { if (run !== auto) return; const t = Math.min(1, (n-t0)/6500); scrollTo({ top:from+(to-from)*(t < .5 ? 2*t*t : 1-(2-2*t)**2/2), behavior:'instant' }); if (t < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
['wheel','touchstart','keydown','pointerdown'].forEach((k) => addEventListener(k, () => auto++, { passive:true, capture:true })); // any input of yours stops the automatic opening

async function boot() {
  const lines = paras.map((p) => p.textContent.replace(/\s+/g, ' ').trim()+'   ').filter((t) => t.length > 50);
  try { S = await makeScene($('stage'), { lines, text:lines.join('').replace(/\s/g, ''), shapes:chapters.map((c) => c.dataset.shape), look:look() }); if (made) S.setSigil(made.pts); }
  catch (e) { console.warn('No 3D here, showing the page without it.', e); root.classList.add('nogl', 'plain'); labels(); measure(); }
}
addEventListener('resize', () => { S?.resize(); measure(); }); new ResizeObserver(measure).observe(document.body);
labels(); sigil(); measure(); if (!root.classList.contains('plain')) await boot(); requestAnimationFrame(frame);
if (location.hash.length > 1 && $(location.hash.slice(1))) go(location.hash.slice(1));

// ---------- the Konami code, or seven taps on the open hologram's heading ----------
const boring = () => { green = !green; root.classList.remove('day'); S?.setLook(look()); labels(); $('where').textContent = green ? 'Fine. The boring green one.' : 'Much better.'; };
const K = 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a'.split(','); let k = 0, taps = [];
addEventListener('keydown', (e) => { k = e.key === K[k] ? k+1 : e.key === K[0] ? 1 : 0; if (k === K.length) { k = 0; boring(); } });
document.querySelectorAll('h2').forEach((h) => h.addEventListener('click', () => { const n = Date.now(); taps = [...taps.filter((t) => n-t < 3000), n]; if (taps.length > 6) { taps = []; boring(); } }));
console.log('%c☽  you found the source. of course you did.', 'font:16px monospace;color:#ff5fa8');
