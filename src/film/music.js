/* The film's soundtrack, written in code so there is nothing to download. Each part is an 8 bar
   loop, rendered once when sound is first turned on; the film then fades parts in and out. */

const BPM = 112,
  BEAT = 60 / BPM,
  STEP = BEAT / 4,
  BARS = 8,
  LOOP = BARS * 4 * BEAT,
  TAIL = 2.5;
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

/* one chord a bar: G, A, F#m, Bm, G, A, D, A */
const CHORDS = [
  [55, 59, 62, 66],
  [57, 61, 64, 66],
  [54, 57, 61, 64],
  [54, 59, 62, 66],
  [55, 59, 62, 66],
  [57, 61, 64, 69],
  [54, 57, 62, 66],
  [57, 61, 64, 69],
];
const ROOTS = [43, 45, 42, 47, 43, 45, 38, 45];
/* [bar, sixteenth, note, length in sixteenths] */
const TUNE = [
  [0, 0, 74, 3],
  [0, 3, 76, 3],
  [0, 6, 78, 4],
  [0, 12, 81, 3],
  [1, 0, 76, 6],
  [1, 6, 74, 2],
  [1, 10, 73, 2],
  [1, 12, 76, 4],
  [2, 0, 73, 3],
  [2, 3, 76, 3],
  [2, 6, 78, 6],
  [3, 0, 74, 6],
  [3, 6, 71, 2],
  [3, 10, 74, 2],
  [3, 12, 78, 4],
  [4, 0, 79, 3],
  [4, 3, 78, 3],
  [4, 6, 74, 4],
  [4, 12, 78, 3],
  [5, 0, 76, 3],
  [5, 3, 78, 3],
  [5, 6, 81, 6],
  [6, 0, 78, 3],
  [6, 3, 81, 3],
  [6, 6, 86, 6],
  [6, 14, 83, 2],
  [7, 0, 81, 6],
  [7, 6, 78, 2],
  [7, 10, 76, 6],
];

function kit(ac) {
  const out = ac.createGain();
  out.connect(ac.destination);
  const noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate),
    d = noise.getChannelData(0);
  let s = 7;
  for (let i = 0; i < d.length; i++) d[i] = ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
  /** A gain that rises to v and falls away by the end of the note. */
  const env = (t, v, a, len, to = out) => {
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0004, t + len);
    g.connect(to);
    return g;
  };
  const osc = (type, f, t, len, to, cents = 0) => {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.detune.value = cents;
    o.connect(to);
    o.start(t);
    o.stop(t + len + 0.02);
    return o;
  };
  const filter = (type, f, to, q = 0.7) => {
    const b = ac.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    b.connect(to);
    return b;
  };
  const hiss = (t, len, to) => {
    const n = ac.createBufferSource();
    n.buffer = noise;
    n.start(t, (t * 0.37) % 0.5, len + 0.02);
    n.connect(to);
  };
  /** Everything through this dips on each kick, which gives the track its bounce. */
  const pump = (depth) => {
    const g = ac.createGain();
    for (let b = 0; b < BARS * 4; b++) {
      const t = b * BEAT;
      g.gain.setValueAtTime(1 - depth, t);
      g.gain.linearRampToValueAtTime(1, t + BEAT * 0.62);
    }
    g.connect(out);
    return g;
  };
  const echo = (to, time, back, wet) => {
    const input = ac.createGain(),
      w = ac.createGain(),
      l = ac.createDelay(1),
      f = ac.createGain();
    w.gain.value = wet;
    l.delayTime.value = time;
    f.gain.value = back;
    input.connect(to);
    input.connect(l);
    l.connect(f).connect(l);
    l.connect(filter("lowpass", 3200, w));
    w.connect(to);
    return input;
  };
  const pan = (x, to) => {
    const p = ac.createStereoPanner();
    p.pan.value = x;
    p.connect(to);
    return p;
  };
  return { ac, out, env, osc, filter, hiss, pump, echo, pan };
}

const each = (f) => {
  for (let bar = 0; bar < BARS; bar++) f(bar, bar * 4 * BEAT);
};

const PARTS = {
  pad(k) {
    const to = k.filter("lowpass", 1500, k.pump(0.45));
    each((bar, t) =>
      CHORDS[bar].forEach((n, i) => {
        const len = 4 * BEAT + 0.5,
          g = k.ac.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.05, t + 0.35);
        g.gain.setValueAtTime(0.05, t + 4 * BEAT - 0.1);
        g.gain.linearRampToValueAtTime(0, t + len);
        g.connect(k.pan((i - 1.5) * 0.4, to));
        k.osc("sawtooth", hz(n), t, len, g, -7);
        k.osc("sawtooth", hz(n), t, len, g, 8);
      }),
    );
  },
  /* short bright chords on the off beats */
  stabs(k) {
    const to = k.echo(k.pump(0.3), BEAT * 0.75, 0.28, 0.25);
    each((bar, t0) => {
      for (const [s, v] of [
        [0, 1],
        [3, 0.8],
        [6, 1],
        [10, 0.85],
        [13, 0.7],
      ])
        CHORDS[bar].forEach((n, i) => {
          const t = t0 + s * STEP + i * 0.004,
            f = k.filter("lowpass", 900, k.env(t, 0.075 * v, 0.004, 0.34, to), 1.5);
          f.frequency.setValueAtTime(4200 * v, t);
          f.frequency.exponentialRampToValueAtTime(700, t + 0.22);
          k.osc("sawtooth", hz(n + 12), t, 0.34, f, i % 2 ? 6 : -6);
          k.osc("triangle", hz(n + 12), t, 0.34, f);
        });
    });
  },
  arp(k) {
    const l = k.echo(k.pan(-0.3, k.pump(0.3)), BEAT * 0.75, 0.4, 0.4),
      r = k.echo(k.pan(0.35, k.pump(0.3)), BEAT * 0.5, 0.35, 0.35),
      order = [0, 2, 1, 3, 2, 0, 3, 1];
    each((bar, t0) => {
      for (let s = 0; s < 16; s++) {
        if (s % 8 === 7) continue;
        const t = t0 + s * STEP,
          n = CHORDS[bar][order[s % 8]] + (s % 4 === 3 ? 24 : 12),
          g = k.env(t, s % 4 ? 0.055 : 0.085, 0.003, 0.26, s % 2 ? r : l);
        k.osc("triangle", hz(n), t, 0.26, g);
        k.osc("sine", hz(n + 12), t, 0.12, g);
      }
    });
  },
  bass(k) {
    const to = k.pump(0.5);
    each((bar, t0) => {
      for (const [s, up, len] of [
        [0, 0, 2],
        [2, 0, 1],
        [3, 12, 2],
        [6, 0, 2],
        [8, 0, 1],
        [10, 12, 2],
        [12, 0, 1],
        [14, bar % 2 ? 7 : 12, 2],
      ]) {
        const t = t0 + s * STEP,
          f = hz(ROOTS[bar] + up),
          d = len * STEP + 0.05,
          low = k.filter("lowpass", 500, k.env(t, 0.24, 0.006, d + 0.06, to), 2);
        low.frequency.setValueAtTime(1100, t);
        low.frequency.exponentialRampToValueAtTime(260, t + 0.16);
        k.osc("sawtooth", f, t, d, low);
        k.osc("sine", f, t, d, low);
      }
    });
  },
  beat(k) {
    const clap = k.filter("bandpass", 1700, k.out, 0.8);
    for (let b = 0; b < BARS * 4; b++) {
      const t = b * BEAT,
        o = k.osc("sine", 150, t, 0.3, k.env(t, 0.72, 0.002, 0.3));
      o.frequency.exponentialRampToValueAtTime(47, t + 0.09);
      if (b % 2) {
        for (const [at, v, len] of [
          [0, 0.3, 0.03],
          [0.013, 0.3, 0.03],
          [0.026, 0.55, 0.17],
        ])
          k.hiss(t + at, len, k.env(t + at, v, 0.001, len, clap));
        k.osc("triangle", 190, t, 0.1, k.env(t, 0.16, 0.001, 0.1));
      }
    }
    // a small fill so the loop turns over
    [11, 13, 14, 15].forEach((s, i) => {
      const t = (BARS - 1) * 4 * BEAT + s * STEP;
      k.hiss(t, 0.09, k.env(t, 0.16 + i * 0.05, 0.001, 0.09, clap));
    });
  },
  hats(k) {
    const l = k.filter("highpass", 7800, k.pan(0.2, k.out)),
      r = k.filter("highpass", 6000, k.pan(-0.35, k.out));
    for (let s = 0; s < BARS * 16; s++) {
      const t = s * STEP + (s % 2 ? STEP * 0.12 : 0),
        open = s % 4 === 2,
        len = open ? 0.15 : 0.04;
      k.hiss(t, len, k.env(t, open ? 0.15 : 0.055, 0.001, len, l));
      k.hiss(t, 0.05, k.env(t, s % 4 === 0 ? 0.02 : 0.035, 0.012, 0.05, r));
    }
  },
  /* the tune, on something between a marimba and a whistle */
  tune(k) {
    const to = k.echo(k.out, BEAT * 0.75, 0.35, 0.3);
    for (const [bar, s, n, len] of TUNE) {
      const t = (bar * 16 + s) * STEP,
        d = Math.max(0.3, len * STEP + 0.12);
      k.osc("triangle", hz(n), t, d, k.env(t, 0.13, 0.006, d, to));
      k.osc("sine", hz(n + 12), t, 0.16, k.env(t, 0.07, 0.002, 0.16, to));
      k.osc("sine", hz(n) * 4, t, 0.05, k.env(t, 0.05, 0.001, 0.05, to));
    }
  },
};
/* evens out how loud the parts are next to each other */
const MIX = { pad: 1.5, stabs: 1.7, arp: 2.1, bass: 1, beat: 0.78, hats: 2, tune: 2.3 };
export const PART_NAMES = Object.keys(PARTS);

/** Renders one part, and folds what rings on past the end back onto the start. */
export async function renderPart(name, rate) {
  const ac = new OfflineAudioContext(2, Math.ceil((LOOP + TAIL) * rate), rate);
  PARTS[name](kit(ac));
  const long = await ac.startRendering(),
    n = Math.round(LOOP * rate),
    loop = new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: rate });
  for (let c = 0; c < 2; c++) {
    const a = long.getChannelData(c),
      b = loop.getChannelData(c);
    b.set(a.subarray(0, n));
    for (let i = n; i < a.length; i++) b[i - n] += a[i];
  }
  return loop;
}

/* what plays when: [film position, how loud each part is] */
const FULL = { pad: 0.7, stabs: 1, arp: 0.6, bass: 1, beat: 1, hats: 1, tune: 0 };
const SCORE = [
  [0, { pad: 0.9, stabs: 0, arp: 1, bass: 0, beat: 0, hats: 0.5, tune: 0 }], // the ring
  [0.09, { ...FULL, bass: 0.9, stabs: 0.5, tune: 0 }], // the hill and the wall of work
  [0.185, { pad: 1, stabs: 0, arp: 1, bass: 0, beat: 0, hats: 0.6, tune: 0 }], // a breath
  [0.205, { ...FULL, tune: 0.9 }], // the name, then the avenue
  [0.27, FULL],
  [0.4, { ...FULL, tune: 0.9 }],
  [0.6, { ...FULL, arp: 0.9 }],
  [0.79, { pad: 1.1, stabs: 0, arp: 1, bass: 0.8, beat: 0, hats: 0.7, tune: 0.8 }], // up over the city
  [0.9, { ...FULL, arp: 0.9, tune: 1 }], // morning
];
for (const s of SCORE)
  s[1] = Object.fromEntries(Object.entries(s[1]).map(([part, v]) => [part, v * MIX[part]]));
export const levels = (u) => SCORE.filter((s) => u >= s[0]).pop()[1];

export function makeMusic() {
  // browsers only allow sound after a click, so nothing is made until then
  let ac, out, tone;
  const open = () => {
    ac = new AudioContext();
    out = ac.createGain();
    tone = ac.createBiquadFilter();
    const limit = ac.createDynamicsCompressor();
    out.gain.value = 0;
    tone.type = "lowpass";
    tone.frequency.value = 18000;
    limit.threshold.value = -12;
    limit.ratio.value = 8;
    limit.attack.value = 0.004;
    limit.release.value = 0.16;
    out.connect(tone).connect(limit).connect(ac.destination);
  };
  const gains = {};
  let on = false,
    start = 0,
    ready = null,
    now = null,
    heard = null;
  const load = async () => {
    const loops = await Promise.all(PART_NAMES.map((n) => renderPart(n, ac.sampleRate)));
    if (ac.state === "closed") return;
    start = ac.currentTime + 0.08;
    PART_NAMES.forEach((n, i) => {
      const s = ac.createBufferSource(),
        g = (gains[n] = ac.createGain());
      s.buffer = loops[i];
      s.loop = true;
      g.gain.value = now?.[n] ?? 0;
      s.connect(g).connect(out);
      s.start(start);
    });
  };
  const ease = (p, v, t) => p.setTargetAtTime(v, ac.currentTime, t);
  return {
    async set(value) {
      on = value;
      if (on) {
        if (!ac) open();
        await ac.resume();
        ready ??= load();
        await ready.catch((e) => {
          ready = null;
          throw e;
        });
        heard = null;
      } else if (start) {
        ease(out.gain, 0, 0.08);
        heard = false;
      }
    },
    /** Called on every frame: picks the parts, and softens the track while the film is paused. */
    follow(u, playing) {
      if (!on || !start) return;
      const l = levels(u);
      if (l !== now) {
        now = l;
        for (const n of PART_NAMES) ease(gains[n].gain, l[n], l[n] ? 0.12 : 0.3);
      }
      const h = u > 0.985 ? "end" : playing ? "on" : "low";
      if (h !== heard) {
        heard = h;
        ease(out.gain, { on: 0.72, low: 0.42, end: 0 }[h], h === "end" ? 0.7 : 0.25);
        ease(tone.frequency, h === "low" ? 900 : 18000, 0.2);
      }
    },
    /** The film is out of sight. */
    away() {
      if (!start || heard === false) return;
      ease(out.gain, 0, 0.25);
      heard = false;
    },
    /** 1 on each beat, falling to 0 before the next; 0 when there is no music. */
    pulse() {
      if (!on || !start || heard === false || !now?.beat) return 0;
      const b = (ac.currentTime - start) / BEAT;
      return b < 0 ? 0 : (1 - (b % 1)) ** 2;
    },
    /** A sparkle in key, on the next sixteenth, as each project arrives. */
    sparkle(i) {
      if (!on || !start || heard === false) return;
      const s = Math.ceil((ac.currentTime + 0.03 - start) / STEP);
      [0, 2, 4].forEach((k, j) => {
        const t = start + (s + j) * STEP,
          o = ac.createOscillator(),
          g = ac.createGain();
        o.frequency.value = hz([86, 88, 90, 93, 95, 98, 100][(i + k) % 7]);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.07, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0004, t + 0.9);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 1);
      });
    },
    close: () => ac?.close(),
  };
}
