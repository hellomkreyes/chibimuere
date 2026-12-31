// One recipe, any tuning. Works on a live AudioContext or an OfflineAudioContext (used for tests).
// Every pitch is a simple whole-number ratio of the chosen solfeggio frequency, so the hz itself is always sounding.
function makeEngine(ctx, out, hz, on) {
  const t0 = ctx.currentTime, BREATH = 8;
  let root = hz; while (root > 110) root /= 2;
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const osc = (f, to, type = 'sine', det = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(to); o.start(t0); live.push(o); return o; };
  const live = [];

  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -10; limit.ratio.value = 8; limit.connect(out);
  const master = gain(0, limit);
  master.gain.setValueAtTime(0, t0); master.gain.linearRampToValueAtTime(.8, t0 + 3);

  // A hall made of decaying noise, darker as it fades
  const len = Math.floor(ctx.sampleRate * 6), ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0;
    for (let i = 0; i < len; i++) { const x = i / len; lp += (Math.random() * 2 - 1 - lp) * (.5 - .42 * x); d[i] = lp * (1 - x) ** 3; } }
  const hall = ctx.createConvolver(); hall.buffer = ir; hall.connect(gain(.55, master));

  const bus = {};
  for (const [k, wet] of [['drone', .15], ['pad', .5], ['bowl', .7], ['flute', .8], ['water', .1]]) {
    bus[k] = gain(on[k] ? 1 : 0, master); bus[k].connect(gain(wet, hall));
  }

  // Drone: slightly detuned pairs drift against each other like a tanpura
  [[1, .16], [2, .1], [3, .035], [4, .03]].forEach(([r, v]) => [-3, 3].forEach(d => osc(root * r, gain(v, bus.drone), 'sine', d)));

  osc(hz, gain(.022, bus.drone)); // the named frequency itself, undetuned

  // Pad: root, fifth, octave and third, opening and closing with the breath
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 750; lp.Q.value = .4;
  const swell = gain(.55, bus.pad); lp.connect(swell);
  const breath = osc(1 / BREATH, gain(.35, swell.gain)); breath.connect(gain(420, lp.frequency));
  [2, 3, 4, 5].forEach((r, i) => [-7, 6].forEach(d => osc(root * r, gain([.05, .04, .03, .018][i], lp), 'sawtooth', d + i)));

  // Water: soft noise with a wandering tone
  const nb = ctx.createBuffer(1, ctx.sampleRate * 7, ctx.sampleRate), nd = nb.getChannelData(0); let b = 0;
  for (let i = 0; i < nd.length; i++) { b = .97 * b + .03 * (Math.random() * 2 - 1); nd[i] = b * 3; }
  const fadeN = Math.floor(ctx.sampleRate * .5); // blend the loop's end into its start so it never clicks
  for (let i = 0; i < fadeN; i++) { const m = i / fadeN, e = nd.length - fadeN + i; nd[e] = nd[e] * (1 - m) + nd[i] * m; }
  const noise = ctx.createBufferSource(); noise.buffer = nb; noise.loop = true; noise.loopStart = .5;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 650; bp.Q.value = .5;
  const wash = gain(.16, bus.water); noise.connect(bp); bp.connect(wash); noise.start(t0); live.push(noise);
  osc(.07, gain(260, bp.frequency)); osc(1 / (BREATH * 2), gain(.07, wash.gain));

  // Singing bowl: a few uneven overtones, each doubled a hair apart so it shimmers
  const bowl = (t, f, v) => [[1, 1, 11], [2.71, .42, 7], [5.15, .16, 4], [8.2, .05, 2]].forEach(([r, a, d]) => [0, .7].forEach(beat => {
    if (f * r > 9000) return;
    const o = ctx.createOscillator(), g = gain(0, bus.bowl); o.frequency.value = f * r + beat; o.connect(g);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.start(t); o.stop(t + d + .05);
  }));

  // Flute: a sine with a breath of noise and late vibrato
  const flute = (t, f, v, d) => {
    const g = gain(0, bus.flute), o = ctx.createOscillator(), h = ctx.createOscillator(), vib = ctx.createOscillator(), vg = ctx.createGain();
    o.frequency.setValueAtTime(f * .985, t); o.frequency.exponentialRampToValueAtTime(f, t + .25); h.type = 'triangle'; h.frequency.value = f * 2;
    vib.frequency.value = 4.6; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .006, t + d * .6); vib.connect(vg); vg.connect(o.frequency);
    o.connect(g); h.connect(gain(.1, g));
    const n = ctx.createBufferSource(), nf = ctx.createBiquadFilter(); n.buffer = nb; n.loop = true; nf.type = 'bandpass'; nf.frequency.value = f * 2; nf.Q.value = 2; n.connect(nf); nf.connect(gain(.5, g));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .5); g.gain.setValueAtTime(v, t + d * .55); g.gain.linearRampToValueAtTime(0, t + d);
    [o, h, vib, n].forEach(x => { x.start(t); x.stop(t + d + .05); });
  };

  // Events sit on the breath grid: bowl as the lotus opens, a flute phrase on some breaths
  const scale = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2]; let step = 2;
  const breathAt = (n, t) => {
    if (n % 2 === 0) bowl(t, root * [4, 3, 4, 6][(n / 2) % 4], .13);
    if (n % 4 === 1 || (n > 4 && Math.random() < .25)) {
      let at = t + .8;
      for (let i = 0, k = 2 + Math.floor(Math.random() * 3); i < k; i++) {
        step = Math.max(0, Math.min(5, step + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
        const d = 2 + Math.random() * 1.6; flute(at, root * 4 * scale[step], .075, d); at += d * .8;
      }
    }
  };

  return {
    t0,
    schedule(a, z) { for (let n = Math.ceil((a - t0) / BREATH - .02); t0 + n * BREATH < z; n++) breathAt(n, Math.max(a, t0 + n * BREATH)); },
    layer(k, v) { bus[k].gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, .4); },
    fade(s) { const t = ctx.currentTime, g = master.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, s / 4); setTimeout(() => { live.forEach(o => o.stop()); master.disconnect(); }, s * 1000 + 200); },
  };
}
