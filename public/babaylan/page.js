// The candle page. The room is dark, and the book can only be read where the candle is.
// Drag the candle (mouse or finger), press anywhere on the page to move it there, or use the arrow keys on it.
// Each line also has its own button, "Light every candle" turns the darkness off, and scrolling stays native.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };

export function buildPage({ gsap, paused, close }) {
  const root = $('#page'), book = $('#book'), flame = $('#flame'), hint = $('#hint'), room = $('#dark'), g = room.getContext('2d'), Q = 8, c = { x:0, y:0, k:1 }, lines = [], leaves = [];
  let leaf = 0, all = false, grab = null, clock = 0;

  // Built from the Easy view, so the words are written once.
  $$('#easy .leaf').forEach((src, i) => {
    const h = el('h2', '', $('h3', src).textContent), sheet = el('div', 'spread'), items = $$('.line', src), half = Math.ceil(items.length/2); h.tabIndex = -1;
    [items.slice(0, half), items.slice(half)].forEach((part, side) => {
      const pg = el('div', side ? 'pg right' : 'pg left'); if (!side) pg.append(h, ...$$('.by', src).map((n) => n.cloneNode(true)));
      part.forEach((a) => {
        const q = $('blockquote', a).cloneNode(true), en = $('.en', a)?.cloneNode(true), note = el('p', 'note', ...$('.note', a).cloneNode(true).childNodes), go = el('button', 'hold'), o = { note, go, leaf:i, got:false };
        go.type = 'button'; go.setAttribute('aria-label', `Hold the candle to: ${q.textContent.slice(0, 44)}…`); go.append($('#wick').content.cloneNode(true));
        go.onclick = () => { mark(o); bring(note, .6); };
        const text = el('div', 'text', q, ...(en ? [en] : [])); o.row = el('div', 'row2', go, text, note); lines.push(o); pg.append(o.row);
      }); sheet.append(pg);
    });
    const s = el('section', 'sheet', sheet); s.setAttribute('aria-label', h.textContent); s.hidden = i > 0; leaves.push(s); book.append(s);
  });

  // The last spread is the diwatas' own. Nobody holds a candle to it: the words come up by themselves.
  const last = leaves.length, spirits = $$('#easy [data-k^="diwatas:"]').filter((a) => a.dataset.k !== 'diwatas:Bakunawa'), glows = [];
  { const h = el('h2', '', ...$('#glow-t').content.cloneNode(true).childNodes), sheet = el('div', 'spread'), half = 3; h.tabIndex = -1;
    [spirits.slice(0, half), spirits.slice(half)].forEach((part, side) => { const pg = el('div', side ? 'pg right' : 'pg left'); if (!side) pg.append(h, $('#glow-by').content.cloneNode(true));
      part.forEach((a) => { const e = el('div', 'spirit', el('h3', '', a.dataset.label, el('small', '', a.dataset.place)), ...$$('.say', a).map((n) => el('p', '', n.textContent))); e.dataset.who = a.dataset.label; glows.push(e); pg.append(e); }); sheet.append(pg); });
    const s = el('section', 'sheet glow', sheet); s.setAttribute('aria-label', h.textContent); s.hidden = true; leaves.push(s); book.append(s); }

  const R = () => Math.max(175, Math.min(300, innerWidth*.24));
  const mark = (o) => { if (o.got) return; o.got = true; o.row.classList.add('got'); const n = lines.filter((q) => q.got).length; $('#notes').textContent = `${n} of ${lines.length} notes`; if (n === lines.length) $('#live').textContent = 'That is every note in the margins.'; };

  // Darkness is painted small and scaled up, which keeps the edge of the light soft and the cost tiny.
  function pool(x, y, r, a) { const q = g.createRadialGradient(x, y, 0, x, y, r); [[0,1],[.5,1],[.66,.82],[.8,.45],[.91,.14],[1,0]].forEach(([t, v]) => q.addColorStop(t, `rgba(0,0,0,${v*a})`)); g.fillStyle = q; g.fillRect(x-r, y-r, r*2, r*2); }
  function paint() {
    const w = Math.ceil(innerWidth/Q), h = Math.ceil(innerHeight/Q); if (room.width !== w || room.height !== h) { room.width = w; room.height = h; }
    const t = clock, f = paused() ? 0 : Math.sin(t*7.1)*.5+Math.sin(t*11.7)*.3+Math.sin(t*2.3)*.4, r = R()*1.42*c.k*(1+f*.022)/Q, x = c.x/Q, y = c.y/Q;
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(9,3,15,.972)'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out'; if (r > 1) { pool(x, y, r, 1); [[.34,-.12,.74,.4],[-.3,.2,.8,2.1],[.05,-.34,.7,3.7]].forEach(([a, b, s, o]) => { const d = paused() ? 0 : Math.sin(t*.9+o)*.05; pool(x+(a+d)*r, y+(b-d)*r, r*s, .8); }); }
    lines.forEach((o) => { if (!o.got || o.leaf !== leaf) return; const b = o.go.getBoundingClientRect(); pool((b.left+b.width/2)/Q, (b.top+14)/Q, 66*(1+f*.03)/Q, .93); }); // every wick you light stays lit
    g.globalCompositeOperation = 'source-over'; lines.forEach((o) => { if (!o.got || o.leaf !== leaf) return; const b = o.go.getBoundingClientRect(), X = (b.left+b.width/2)/Q, Y = (b.top+14)/Q, q = g.createRadialGradient(X, Y, 0, X, Y, 66/Q); q.addColorStop(0, 'rgba(255,190,80,.2)'); q.addColorStop(.6, 'rgba(200,90,20,.26)'); q.addColorStop(1, 'rgba(120,40,20,0)'); g.fillStyle = q; g.fillRect(X-9, Y-9, 18, 18); });
    if (r > 1) { const q = g.createRadialGradient(x, y, 0, x, y, r*1.15); q.addColorStop(0, 'rgba(255,196,92,.2)'); q.addColorStop(.45, 'rgba(240,150,50,.12)'); q.addColorStop(.75, 'rgba(120,44,20,.26)'); q.addColorStop(1, 'rgba(60,14,30,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  }
  function draw() {
    if (root.hidden || leaf === last) return;
    flame.style.transform = `translate(${c.x}px,${c.y}px)`; const r = R();
    lines.forEach((o) => { if (o.leaf !== leaf || o.got) return; const n = o.note.getBoundingClientRect(), x = c.x-n.left, y = c.y-n.top; o.note.style.setProperty('--nx', `${x}px`); o.note.style.setProperty('--ny', `${y}px`); o.note.style.setProperty('--r', `${r*.9}px`);
      if (!all && Math.hypot(Math.max(0, -x, x-n.width), Math.max(0, -y, y-n.height)) < 54) mark(o); });
    paint();
  }
  const floor = () => $('#tools').getBoundingClientRect().top, clampX = (x) => Math.max(24, Math.min(innerWidth-24, x)), clampY = (y) => Math.max(34, Math.min(floor()-30, y));
  function move(x, y, t = .35) { x = clampX(x); y = clampY(y); gsap.killTweensOf(c, 'x,y'); if (paused() || !t) { c.x = x; c.y = y; draw(); } else gsap.to(c, { x, y, duration:t, ease:'power2.out', onUpdate:draw }); }
  // Hold the flame beside a thing, not on top of it.
  function bring(e, t) { let b = e.getBoundingClientRect(); if (b.top < 60 || b.bottom > floor()-60) { root.scrollTop += b.top+b.height/2-innerHeight*.4; b = e.getBoundingClientRect(); } if (b.right+44 < innerWidth) move(b.right+16, b.top+b.height/2, t); else move(b.left+b.width/2, b.bottom+30, t); }
  const strike = () => { gsap.killTweensOf(c, 'k'); if (paused()) c.k = 1; else gsap.fromTo(c, { k:0 }, { k:1, duration:1.1, ease:'back.out(1.5)' }); };
  const rest = () => { const t = document.createRange(); t.selectNodeContents($('h2', leaves[leaf])); const b = t.getBoundingClientRect(); move(Math.min(innerWidth-52, b.right+(innerWidth < 860 ? 60 : 74)), b.top+(innerWidth < 860 ? 24 : 4), 0); };
  const turn = (i) => { const back = i < leaf; leaf = i; leaves.forEach((s, k) => { s.hidden = k !== i; }); $('#turn').textContent = i === leaves.length-1 ? 'Back to page 1' : 'Turn the page'; root.scrollTop = 0; const own = i === last; root.classList.toggle('own', own); $('#every').hidden = $('#notes').hidden = own;
    if (own) { gsap.killTweensOf(c); gsap.killTweensOf(glows); if (paused()) gsap.set(glows, { autoAlpha:1 }); else gsap.fromTo(glows, { autoAlpha:0 }, { autoAlpha:1, duration:1.1, stagger:.32, delay:.5, ease:'power1.out' }); } else { rest(); strike(); }
     if (!paused()) gsap.fromTo(leaves[i], { x:back ? -40 : 40 }, { x:0, duration:.45, ease:'power2.out', onComplete:draw }); $('h2', leaves[i]).focus({ preventScroll:true }); if (all) lines.filter((o) => o.leaf === leaf).forEach(mark); draw(); };
  const moved = () => { hint.hidden = true; };

  flame.addEventListener('pointerdown', (e) => { if (e.button) return; grab = { dx:c.x-e.clientX, dy:c.y-e.clientY, x:e.clientX, y:e.clientY }; flame.setPointerCapture(e.pointerId); flame.classList.add('held'); gsap.killTweensOf(c, 'x,y'); });
  flame.addEventListener('pointermove', (e) => { if (!grab) return; grab.x = e.clientX; grab.y = e.clientY; moved(); move(e.clientX+grab.dx, e.clientY+grab.dy, 0); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => flame.addEventListener(k, () => { grab = null; flame.classList.remove('held'); }));
  flame.addEventListener('keydown', (e) => { const d = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); moved(); const y = c.y+d[1]*48; if (y !== clampY(y)) root.scrollTop += d[1]*64; move(c.x+d[0]*48, y, .15); });
  book.addEventListener('click', (e) => { if (all || e.target.closest('a,button') || String(getSelection())) return; moved(); move(e.clientX, e.clientY, .5); });
  book.addEventListener('focusin', (e) => { if (e.target.matches('a,button') && e.target.matches(':focus-visible')) bring(e.target.closest('.row2')?.querySelector('.text') || e.target, .4); });
  root.addEventListener('scroll', draw, { passive:true });
  addEventListener('resize', () => { if (!root.hidden) move(c.x, c.y, 0); });
  // Holding the candle at the top or bottom edge scrolls the page under it.
  gsap.ticker.add((_, dt) => {
    if (root.hidden || all || leaf === last) return; clock += Math.min(dt, 60)/1000;
    if (grab) { const y = grab.y+grab.dy, up = 90-y, down = y-(floor()-110), v = up > 0 ? -up : down > 0 ? down : 0; if (v) root.scrollTop += Math.max(-9, Math.min(9, v*.14)); }
    if (!paused()) paint();
  });

  $('#turn').onclick = () => turn((leaf+1)%leaves.length); const shut = () => { root.hidden = true; close(); }; $('#shut').onclick = shut;
  $('#every').onclick = () => { all = !all; root.classList.toggle('lit', all); $('#every').textContent = all ? 'Blow them out' : 'Light every candle'; if (all) lines.filter((o) => o.leaf === leaf).forEach(mark); else strike(); draw(); };
  $('#notes').textContent = `0 of ${lines.length} notes`;
  return { open() { root.hidden = false; turn(leaf); }, close:shut, setPaused(p) { root.classList.toggle('still', p); if (p) { gsap.killTweensOf(c); gsap.killTweensOf(glows); gsap.set(glows, { autoAlpha:1 }); c.k = 1; draw(); } } };
}
