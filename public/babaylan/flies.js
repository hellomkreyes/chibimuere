// Ambient fireflies: soft glowing orbs that drift behind the book. Still when motion is paused, and drawn only while visible.
export function fireflies(canvas, still) {
  const g = canvas.getContext('2d'), DPR = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, orbs = [], raf = 0, last = 0, clock = 0, drawn = false;
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.round(Math.min(34, Math.max(14, W * H / 42000)));
    orbs = Array.from({ length: n }, (_, i) => ({ x:Math.random(), y:Math.random(), r:1.6 + Math.random() * 2.6, s:.6 + Math.random() * .8, p:Math.random() * 6.28, q:Math.random() * 6.28, w:.05 + Math.random() * .06, warm:i % 3 === 0 }));
    drawn = false;
  };
  const draw = (t) => {
    g.clearRect(0, 0, W, H);
    for (const o of orbs) {
      const x = (o.x + Math.sin(t * o.w + o.p) * .05) * W, y = (o.y + Math.cos(t * o.w * .8 + o.q) * .04) * H;
      const r = o.r * 4.5 * (1 + Math.sin(t * .9 + o.q) * .12), a = .35 + .35 * (.5 + .5 * Math.sin(t * o.s + o.p));
      const c = o.warm ? '255,217,138' : '190,255,160', grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, `rgba(${c},${a})`); grd.addColorStop(.35, `rgba(${c},${a * .35})`); grd.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    }
  };
  const frame = (now) => {
    raf = 0;
    if (!W || !H) return;
    if (still()) { if (!drawn) { draw(clock); drawn = true; } return; }
    clock += Math.min((now - last) / 1000, .1); last = now; drawn = false; draw(clock);
    raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new ResizeObserver(() => { size(); kick(); }).observe(canvas);
  return { kick };
}
