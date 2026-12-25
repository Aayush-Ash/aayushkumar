import { useSyncExternalStore } from 'react';
import { gsap } from './motion';
import { clamp } from './env';
import { world } from '../three/World';

/**
 * The soundtrack, played live rather than from a file. The harmony moves with the
 * page, from before dawn to the last sunset, wind follows the speed of the
 * scroll, and bells mark arrivals.
 */
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
/** Five voices each, so every change is a small glide rather than a jump. All in D major. */
const CHORDS = [
  [38, 45, 50, 57, 61], // D major seventh: before dawn
  [35, 45, 50, 57, 62], // B minor seventh: the river
  [31, 43, 50, 59, 66], // G major seventh: dusk
  [40, 47, 50, 55, 66], // E minor ninth: the workshop
  [33, 45, 52, 59, 61], // A with a ninth: morning
  [38, 45, 54, 57, 64], // D again, wide open: the last sunset
];
const BELLS = [74, 76, 78, 81, 83, 86].map(hz);
/** Notes the quiet melody may wander through. */
const TUNE = [62, 66, 69, 71, 74, 76, 78, 81];

let on = false;
let ctx: AudioContext | null = null;
let master: GainNode;
let pad: BiquadFilterNode;
let wind: GainNode;
let windTone: BiquadFilterNode;
let windPan: StereoPannerNode;
let echo: DelayNode;
let hall: ConvolverNode;
let voices: OscillatorNode[][] = [];
let chord = 0;
let nextNote = 0;
let step = 3;
let stop = 0;
let lastY = 0;
let rush = 0;
const listeners = new Set<() => void>();

function build() {
  const c = (ctx = new AudioContext());
  master = new GainNode(c, { gain: 0 });
  const limiter = new DynamicsCompressorNode(c, { threshold: -14, ratio: 6 });
  master.connect(limiter).connect(c.destination);

  pad = new BiquadFilterNode(c, { type: 'lowpass', frequency: 240, Q: 0.7 });
  const padGain = new GainNode(c, { gain: 0.068 });

  // A large, dark room, built from two seconds and a half of fading noise.
  const tail = c.createBuffer(2, c.sampleRate * 2.6, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = tail.getChannelData(ch);
    let low = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length;
      low += (Math.random() * 2 - 1 - low) * (0.5 - 0.42 * t);
      d[i] = low * (1 - t) ** 3;
    }
  }
  hall = new ConvolverNode(c, { buffer: tail });
  hall.connect(new GainNode(c, { gain: 0.5 })).connect(master);

  voices = CHORDS[chord].map((note, i) =>
    [-6, 5].map((cents, side) => {
      const o = new OscillatorNode(c, { type: i < 2 ? 'sawtooth' : 'triangle', frequency: hz(note), detune: cents });
      const g = new GainNode(c, { gain: i < 2 ? 0.5 : 0.62 });
      const drift = new OscillatorNode(c, { frequency: 0.05 + i * 0.023 + side * 0.011 });
      const depth = new GainNode(c, { gain: 0.3 });
      // The bass stays in the middle and the upper voices open out.
      const pan = new StereoPannerNode(c, { pan: (side ? 1 : -1) * Math.min(0.75, i * 0.22) });
      drift.connect(depth).connect(g.gain);
      o.connect(g).connect(pan).connect(pad);
      o.start();
      drift.start();
      return o;
    }),
  );
  pad.connect(padGain).connect(master);
  padGain.connect(new GainNode(c, { gain: 0.35 })).connect(hall);

  const noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = new AudioBufferSourceNode(c, { buffer: noise, loop: true });
  windTone = new BiquadFilterNode(c, { type: 'bandpass', frequency: 300, Q: 0.6 });
  wind = new GainNode(c, { gain: 0.01 });
  windPan = new StereoPannerNode(c);
  source.connect(windTone).connect(wind).connect(windPan).connect(master);
  source.start();

  echo = new DelayNode(c, { delayTime: 0.42, maxDelayTime: 1 });
  const feedback = new GainNode(c, { gain: 0.46 });
  const soft = new BiquadFilterNode(c, { type: 'lowpass', frequency: 2600 });
  echo.connect(soft).connect(feedback).connect(echo);
  soft.connect(new StereoPannerNode(c, { pan: 0.45 })).connect(master);
}

/** One soft plucked note, somewhere in the room. */
function pluck(note: number, power: number) {
  const c = ctx!;
  const t = c.currentTime;
  const g = new GainNode(c, { gain: 0 });
  g.gain.linearRampToValueAtTime(0.05 * power, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
  const pan = new StereoPannerNode(c, { pan: Math.random() * 1.2 - 0.6 });
  [1, 2, 3.98].forEach((k, n) => {
    const o = new OscillatorNode(c, { type: 'sine', frequency: hz(note) * k });
    o.connect(new GainNode(c, { gain: [1, 0.22, 0.05][n] })).connect(g);
    o.start(t);
    o.stop(t + 2.5);
  });
  g.connect(pan);
  pan.connect(master);
  pan.connect(hall);
  pan.connect(echo);
}

export function bell(i = Math.floor(Math.random() * BELLS.length), power = 1) {
  if (!on || !ctx) return;
  const t = ctx.currentTime;
  const g = new GainNode(ctx, { gain: 0 });
  g.gain.linearRampToValueAtTime(0.07 * power, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
  [1, 2.01, 3.02].forEach((k, n) => {
    const o = new OscillatorNode(ctx!, { frequency: BELLS[i % BELLS.length] * k });
    const a = new GainNode(ctx!, { gain: [1, 0.3, 0.1][n] });
    o.connect(a).connect(g);
    o.start(t);
    o.stop(t + 2.7);
  });
  g.connect(master);
  g.connect(echo);
  g.connect(hall);
}

const tick = () => {
  if (!ctx) return;
  const t = ctx.currentTime;
  rush += (Math.abs(scrollY - lastY) - rush) * 0.08;
  lastY = scrollY;
  const speed = clamp(rush / 60);
  const depth = clamp(scrollY / Math.max(1, document.body.offsetHeight - innerHeight));
  pad.frequency.setTargetAtTime(220 + depth * 1100 + speed * 900, t, 0.25);
  wind.gain.setTargetAtTime(0.012 + speed * 0.13, t, 0.12);
  windTone.frequency.setTargetAtTime(260 + speed * 1500, t, 0.15);
  windPan.pan.setTargetAtTime(clamp(world.mx, -1, 1) * 0.5, t, 0.4);

  const now = Math.min(CHORDS.length - 1, Math.floor(depth * (CHORDS.length - 0.15)));
  if (now !== chord) {
    chord = now;
    voices.forEach((pair, i) => pair.forEach((o) => o.frequency.setTargetAtTime(hz(CHORDS[now][i]), t, 0.5 + i * 0.12)));
  }
  // The melody strolls to neighbouring notes, and rests while the visitor is flying.
  if (t > nextNote) {
    nextNote = t + 1.3 + Math.random() * 2.6;
    if (speed < 0.35) {
      step = clamp(step + Math.floor(Math.random() * 5) - 2, 0, TUNE.length - 1);
      pluck(TUNE[step], 0.7 + Math.random() * 0.3);
      if (Math.random() < 0.3) nextNote = t + 0.42;
    }
  }
  const here = Math.round(world.path);
  if (here !== stop) {
    stop = here;
    if (here > 1) bell(here);
  }
};

const hush = () => {
  if (ctx && on) void (document.hidden ? ctx.suspend() : ctx.resume());
};

export function toggleScore() {
  on = !on;
  if (on) {
    if (!ctx) build();
    void ctx!.resume();
    lastY = scrollY;
    stop = Math.round(world.path);
    nextNote = ctx!.currentTime + 2.5;
    master.gain.setTargetAtTime(0.8, ctx!.currentTime, 0.7);
    gsap.ticker.add(tick);
    document.addEventListener('visibilitychange', hush);
    bell(0);
  } else if (ctx) {
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    gsap.ticker.remove(tick);
    document.removeEventListener('visibilitychange', hush);
    setTimeout(() => !on && void ctx?.suspend(), 1400);
  }
  listeners.forEach((f) => f());
}

export const useScore = () => useSyncExternalStore((f) => (listeners.add(f), () => void listeners.delete(f)), () => on);
