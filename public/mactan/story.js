// The page is complete without this file. This adds the controls, and the scroll motion when it is wanted.
const root = document.documentElement;
const $ = (id) => document.getElementById(id);
const scenes = [...document.querySelectorAll('.scene')];
const store = {
  get(k) { try { return localStorage.getItem('mactan-' + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('mactan-' + k, v); } catch { /* storage is optional */ } },
};

// ---------- night print
const dark = matchMedia('(prefers-color-scheme: dark)');
// On a phone only the first word of a label shows.
function label(btn, text) {
  const [a, b] = text.split(' ');
  btn.firstElementChild.textContent = a;
  btn.lastElementChild.textContent = '\u00a0' + b;
}
function setPrint(night) {
  root.dataset.print = night ? 'night' : 'day';
  label($('night'), night ? $('night').dataset.day : $('night').dataset.night);
}
function autoPrint() {
  const kept = store.get('print');
  setPrint(kept ? kept === 'night' : root.dataset.theme ? root.dataset.theme === 'dark' : dark.matches);
}
autoPrint();
dark.addEventListener('change', autoPrint);
new MutationObserver(autoPrint).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
$('night').addEventListener('click', () => {
  const night = root.dataset.print !== 'night';
  store.set('print', night ? 'night' : 'day');
  setPrint(night);
});

// ---------- colour print
let four = false;
function setInks(on) {
  four = on;
  root.dataset.inks = on ? 'four' : 'two';
  label($('inks'), on ? $('inks').dataset.two : $('inks').dataset.colour);
  for (const el of document.querySelectorAll('[data-alt4]')) {
    el.dataset.alt2 ??= el.getAttribute('aria-label');
    el.setAttribute('aria-label', on ? el.dataset.alt4 : el.dataset.alt2);
  }
}
setInks(store.get('inks') === 'four');
$('inks').addEventListener('click', () => {
  setInks(!four);
  store.set('inks', four ? 'four' : 'two');
  pick = -1;
  ink();
  say(four ? $('inks').dataset.on : $('inks').dataset.off);
});

// ---------- about and sources
const drawer = $('about');
$('open').addEventListener('click', () => { drawer.showModal(); drawer.scrollTop = 0; });
$('close').addEventListener('click', () => drawer.close());
drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });

// ---------- which scene fills the screen
let here = scenes[0];
function look() {
  const mid = innerHeight / 2;
  let now = here;
  for (const s of scenes) {
    const r = s.getBoundingClientRect();
    if (r.top <= mid && r.bottom > mid) now = s; // the last match wins: the red sheet lies over the attack
  }
  here = now;
  ink();
}
addEventListener('scroll', look, { passive: true });

// ---------- easter egg: re-ink the print
const INKS = [
  ['Fluorescent Pink and Blue', '#ff48b0', '#0078bf'],
  ['Sunflower and Purple', '#ffb511', '#765ba7'],
  ['Mint and Burgundy', '#5ec8a5', '#914e72'],
  ['Orange and Teal', '#ff6c2f', '#00838a'],
];
let pick = -1;
let timer;
const QUIET = new Set(['fifteen', 'answer']);
function ink() {
  const on = pick >= 0 && !QUIET.has(here.id);
  root.style.setProperty('--red', on ? INKS[pick][1] : '');
  root.style.setProperty('--sea', on ? INKS[pick][2] : '');
}
function reink() {
  if (QUIET.has(here.id)) return;
  if (four) { $('inks').click(); return; } // the re-inks belong to the two-ink print
  pick = pick + 1 >= INKS.length ? -1 : pick + 1;
  ink();
  say(pick < 0 ? 'Back to the first two inks' : `Re-inked in ${INKS[pick][0]}`);
}
function say(text) {
  $('say').textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => { $('say').textContent = ''; }, 5000);
}
const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let step = 0;
addEventListener('keydown', (e) => {
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  step = key === CODE[step] ? step + 1 : key === CODE[0] ? 1 : 0;
  if (step === CODE.length) { step = 0; reink(); }
});
let taps = [];
// The touch equivalent: five quick taps on the picture of the island, first sheet or last.
addEventListener('click', (e) => {
  if (!e.target.closest('#island .art, #still .art')) return;
  const t = performance.now();
  taps = [...taps.filter((x) => t - x < 2500), t];
  if (taps.length === 5) { taps = []; reink(); }
});

// ---------- motion
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const tallEnough = matchMedia('(min-height: 560px) and (min-width: 900px), (min-height: 560px) and (max-aspect-ratio: 11/10)'); // a phone on its side, or 200% zoom, gets the finished prints
let ctx = null;
let libs = null;
function load(src) {
  return new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = no;
    document.head.append(s);
  });
}
// Keep the reader in the same scene when the page changes length.
function keepPlace(change) {
  const id = here.id;
  const moved = scrollY > 4 && here.getBoundingClientRect().bottom > 0;
  const wasEnd = $('end').getBoundingClientRect().top < innerHeight / 2;
  change();
  if (wasEnd) $('end').scrollIntoView();
  else if (moved) {
    const s = $(id);
    const top = s.getBoundingClientRect().top + scrollY;
    scrollTo(0, root.classList.contains('motion') ? top + (s.offsetHeight - innerHeight) * 0.98 : top);
  }
  look();
}
async function play() {
  if (ctx) return;
  libs ??= load('lib/gsap.min.js').then(() => load('lib/ScrollTrigger.min.js'));
  await libs;
  if (!wanted || !tallEnough.matches || ctx) return;
  gsap.registerPlugin(ScrollTrigger);
  keepPlace(() => {
    root.classList.add('motion');
    ctx = gsap.context(direct);
    ScrollTrigger.refresh();
  });
}
function stop() {
  if (!ctx) return;
  keepPlace(() => {
    ctx.revert();
    ctx = null;
    root.classList.remove('motion');
  });
}
let wanted;
function setMotion(on) {
  wanted = on;
  label($('pause'), on ? $('pause').dataset.pause : $('pause').dataset.play);
  $('pause').hidden = !tallEnough.matches;
  if (on && tallEnough.matches) play().catch(() => { wanted = false; $('pause').hidden = true; }); // the finished prints stay up
  else stop();
}
$('pause').addEventListener('click', () => { store.set('motion', wanted ? 'off' : 'on'); setMotion(!wanted); });
calm.addEventListener('change', () => setMotion(!calm.matches));
tallEnough.addEventListener('change', () => setMotion(wanted));

// Every tween starts from a state and ends on the print as it is drawn in the page.
function direct() {
  const arts = (id) => [...$(id).querySelectorAll('.art')];
  const scrub = (id, end = 'bottom bottom', start = 'top top') =>
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#' + id, start, end, scrub: 0.5 } });
  const mid = { transformOrigin: '50% 50%' };

  // 1. the tide rings out from the island, then the ships come up the channel
  if (scrollY < innerHeight / 2) {
    for (const a of arts('island')) {
      gsap.from(a.querySelectorAll('.ring'), { opacity: 0, scale: 0.94, ...mid, duration: 0.7, stagger: 0.07, ease: 'power2.out' });
    }
  }
  const one = scrub('island');
  for (const a of arts('island')) {
    one.from(a.querySelectorAll('.ship'), { x: a.matches('.tall') ? -130 : -560, y: 90, duration: 1, stagger: 0.18, ease: 'power1.out' }, 0);
  }

  // 2. five set out, two are lost
  const two = scrub('carry');
  for (const a of arts('carry')) {
    const far = a.matches('.tall') ? 420 : 1100;
    const ships = [...a.querySelectorAll('.ship')].reverse();
    two.from(ships, { x: far, y: -far * 0.3, duration: 1, stagger: 0.14, ease: 'power1.out' }, 0);
    two.from(a.querySelectorAll('.ghost'), { opacity: 0, duration: 0.3, stagger: 0.25 }, 1.55);
    two.from(a.querySelectorAll('.flame'), { scale: 0, transformOrigin: '50% 100%', duration: 0.25, stagger: 0.08 }, 1.8);
    // the light closes round the nearest ship, from the inside out
    two.from([...a.querySelectorAll('.shell')].reverse(), { scale: 0.35, opacity: 0, transformOrigin: '50% 70%', duration: 0.5, stagger: 0.12, ease: 'power2.out' }, 2);
    two.from(a.querySelector('.aura'), { scale: 0.2, opacity: 0, ...mid, duration: 0.8 }, 2.1);
    two.from(a.querySelectorAll('.spark'), { opacity: 0, duration: 0.1, stagger: { amount: 0.3, from: 'random' } }, 2.6);
  }
  two.to({}, { duration: 7.5 - two.duration() });
  // A slow shimmer, only while the ship is on screen.
  gsap.fromTo('#carry .breathe', { opacity: 0.72 }, { opacity: 1, duration: 1.6, ease: 'sine.inOut', repeat: -1, yoyo: true, scrollTrigger: { trigger: '#carry', start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' } });

  // Facts pop up one at a time, and each stays until the reader scrolls on.
  for (const list of document.querySelectorAll('.facts')) {
    const facts = [...list.children];
    const pop = ({ progress: p }) => {
      const n = Math.floor((p - 0.41) / (0.56 / facts.length));
      facts.forEach((f, i) => f.classList.toggle('on', p > 0.41 && i === Math.min(n, facts.length - 1)));
    };
    ScrollTrigger.create({ trigger: list.parentElement, start: 'top top', end: 'bottom bottom', onUpdate: pop, onRefresh: pop });
  }

  // 3. blue ink comes down on one hamlet
  const three = scrub('bulaia');
  for (const a of arts('bulaia')) {
    three.from(a.querySelectorAll('.wave'), { x: a.matches('.tall') ? 0 : 60, y: a.matches('.tall') ? 34 : 0, duration: 1 }, 0);
    three.from(a.querySelector('.burn'), { opacity: 0, duration: 0.12 }, 0.45);
    three.from(a.querySelector('.burn'), { scale: 1.35, ...mid, duration: 0.3, ease: 'power3.in' }, 0.4);
    three.to({}, { duration: 0.3 });
  }

  // 4. threes come down, twos answer
  const four = scrub('refusal');
  for (const a of arts('refusal')) {
    for (let r = 0; r < 4; r++) {
      const stamp = { opacity: 0, scale: 1.5, ...mid, duration: 0.3, stagger: 0.12, ease: 'power2.in' };
      four.from(a.querySelectorAll('.three.r' + r), stamp, r * 1.05);
      four.from(a.querySelectorAll('.two.r' + r), stamp, r * 1.05 + 0.55);
    }
    four.to({}, { duration: 0.5 });
  }

  // 5. the sea drains, forty-nine wade in, and the red sheet rises over them
  const five = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#attack', start: 'top top', endTrigger: '#victory', end: 'top bottom', scrub: 0.5 } });
  const rout = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#victory', start: 'top bottom', end: 'top top', scrub: 0.2 } });
  for (const a of arts('attack')) {
    const tall = a.matches('.tall');
    five.from(a.querySelector('.sea'), { y: tall ? 235 : 400, duration: 1 }, 0);
    five.from(a.querySelectorAll('.body'), { y: 160, opacity: 0, duration: 0.5, stagger: 0.12, ease: 'power2.out' }, 0.45);
    five.from(a.querySelectorAll('.man'), { y: tall ? -260 : -480, duration: 0.9, stagger: { amount: 0.5, from: 'random' } }, 0.75);
    five.to({}, { duration: 0.25 });
    rout.to(a.querySelectorAll('.man'), { y: tall ? -760 : -620, duration: 0.55, stagger: { amount: 0.3, from: 'end' }, ease: 'power1.in' }, 0);
  }
  rout.to('#attack .words', { opacity: 0, duration: 0.25 }, 0.45);
  gsap.from('#victory .fleet', { opacity: 0, scrollTrigger: { trigger: '#victory', start: 'top 14%', end: 'top 2%', scrub: true } });
  gsap.from('#victory .words h2', { scale: 1.12, opacity: 0, transformOrigin: '0% 50%', ease: 'power3.in', scrollTrigger: { trigger: '#victory', start: 'top 35%', end: 'top top', scrub: 0.3 } });
  // On a phone the fifteen hundred don't fit one screen, so they keep coming as you scroll.
  gsap.to('#victory .tall .crowd', { y: -1580, ease: 'none', scrollTrigger: { trigger: '#victory', start: 'top top', end: 'bottom bottom', scrub: 0.3 } });
  gsap.from('#victory .words p', { opacity: 0, scrollTrigger: { trigger: '#victory', start: 'top top', end: '+=25%', scrub: 0.3 } });

  // Lapulapu steps up out of the red, his tattoos are inked line by line, and the sword goes up
  const him = scrub('lapulapu');
  for (const a of arts('lapulapu')) {
    him.from(a.querySelector('.hero'), { y: 460, duration: 0.9, ease: 'power2.out' }, 0);
    him.from(a.querySelectorAll('.ink'), { strokeDashoffset: 110, duration: 0.5, stagger: { amount: 0.9 } }, 0.5);
    him.from(a.querySelector('.arm'), { rotation: 62, svgOrigin: '118 -190', duration: 0.8, ease: 'power2.inOut' }, 1.1);
  }
  him.to({}, { duration: 5.4 - him.duration() });

  // 6. the flood draws back to the island, and the ink lifts off fifteen places, one at a time
  const six = scrub('fifteen');
  six.from('#fifteen .words, #fifteen .names', { opacity: 0, duration: 0.5 }, 1.5);
  for (const a of arts('fifteen')) {
    six.from(a.querySelector('.land'), { scale: a.matches('.tall') ? 26 : 18, ...mid, duration: 1.6, ease: 'expo.out' }, 0);
    six.from(a.querySelectorAll('.ring'), { opacity: 0, duration: 0.4, stagger: 0.08 }, 1.2);
    six.from(a.querySelectorAll('.spot'), { scale: 0.3, opacity: 0, transformOrigin: '50% 100%', duration: 0.35, stagger: 0.5 }, 2.3);
  }
  six.from('#fifteen li', { opacity: 0, duration: 0.35, stagger: 0.5 }, 2.3);
  six.to({}, { duration: 0.8 });

  // the answer: the cross stays where it is
  const keep = scrub('answer');
  for (const a of arts('answer')) {
    keep.from(a.querySelector('.him'), { opacity: 0, scale: 2, ...mid, duration: 0.3, ease: 'power2.in' }, 0.3);
    keep.from(a.querySelectorAll('.ring'), { opacity: (i) => (i < 4 ? 1 : 0), duration: 0.4, stagger: 0.06 }, 0.3);
    keep.to({}, { duration: 0.3 });
  }

  // 7. full tide, a city, one ship leaving
  const seven = scrub('still');
  for (const a of arts('still')) {
    seven.from(a.querySelectorAll('.ring'), { opacity: (i) => (i < 8 ? 1 : 0), scale: (i) => (i < 8 ? 1 : 0.95), ...mid, duration: 0.5, stagger: 0.05 }, 0);
    seven.from(a.querySelectorAll('.block'), { opacity: 0, scale: 0.4, ...mid, duration: 0.3, stagger: { amount: 1.1, from: 'random' } }, 0.2);
    seven.from(a.querySelector('.ship'), { x: a.matches('.tall') ? 120 : 130, y: -60, duration: 1.4 }, 0.2);
    seven.to({}, { duration: 0.3 });
  }

  return () => document.querySelectorAll('.facts .on').forEach((f) => f.classList.remove('on'));
}

const kept = store.get('motion');
setMotion(kept ? kept === 'on' : !calm.matches);
look();
