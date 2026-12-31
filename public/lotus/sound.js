// Turns the engine on and off. Must be started from inside a tap.
const Sound = (() => {
  // A silent looping <audio> started by the same tap makes iPhones treat the page as a music player, so silent mode doesn't mute it.
  const n = 8000, v = new DataView(new ArrayBuffer(44 + n)), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt()));
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  const hush = new Audio(URL.createObjectURL(new Blob([v], { type: 'audio/wav' }))); hush.loop = true;
  const on = { drone: 1, pad: 1, bowl: 1, flute: 1, water: 1 }; let ctx = null, eng = null, timer = 0, next = 0;
  const stop = s => { clearInterval(timer); hush.pause(); if (!ctx) return; const c = ctx; eng?.fade(s); ctx = eng = null; setTimeout(() => c.close(), s * 1000 + 400); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ctx?.resume(); });
  // iPhones can pause the sound for a keyboard or a notification; any touch wakes it again.
  for (const e of ['pointerup', 'keydown', 'focusin']) addEventListener(e, () => { if (ctx && ctx.state !== 'running') ctx.resume(); if (ctx && hush.paused) hush.play().catch(() => {}); });
  return { on, stop, get playing() { return !!ctx; }, get time() { return eng ? ctx.currentTime - eng.t0 : null; },
    play(hz) { stop(.5); try {
      if (navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch {}
      hush.play().catch(() => {}); ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
      eng = makeEngine(ctx, ctx.destination, hz, on); next = ctx.currentTime + .1;
      const go = () => { const t = ctx.currentTime + 12; if (t > next) { eng.schedule(next, t); next = t; } }; go(); timer = setInterval(go, 1000);
    } catch (e) { console.error(e); } },
    layer(k) { on[k] = on[k] ? 0 : 1; eng?.layer(k, on[k]); return on[k]; } };
})();
