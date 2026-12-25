import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useReveals } from '../lib/motion';
import { Hud, type Track } from '../three/Hud';
import { Keyboard } from '../three/Keyboard';
import { safely } from '../three/Stage';

type Profile = 'linear' | 'tactile' | 'clicky';
const PROMPT = 'beyond the ordinary web build with craft';

/** Keystroke synthesis: a pitch-dropping body plus a filtered noise click. No samples. */
function strike(ctx: AudioContext, profile: Profile) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = profile === 'clicky' ? 'triangle' : 'sine';
  osc.frequency.setValueAtTime({ linear: 145, tactile: 195, clicky: 280 }[profile] + Math.random() * 22, now);
  osc.frequency.exponentialRampToValueAtTime(52, now + 0.055);
  gain.gain.setValueAtTime(profile === 'linear' ? 0.16 : 0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
  if (profile === 'linear') return;

  const size = Math.floor(ctx.sampleRate * 0.018);
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (size * 0.28));
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = profile === 'clicky' ? 3400 : 1850;
  filter.Q.value = profile === 'clicky' ? 3.2 : 1.6;
  const level = ctx.createGain();
  level.gain.setValueAtTime(profile === 'clicky' ? 0.28 : 0.15, now);
  level.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
  noise.connect(filter).connect(level).connect(ctx.destination);
  noise.start(now);
}

const HelmetView: React.FC = () => {
  const host = useRef<HTMLDivElement>(null);
  const hud = useRef<Hud | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [gate, setGate] = useState(0.7);
  const [wanted, setWanted] = useState(1);

  useEffect(() => {
    hud.current = safely(() => new Hud(host.current!, setTracks, setWanted));
    return () => {
      hud.current?.dispose();
      hud.current = null;
    };
  }, []);
  useEffect(() => {
    if (hud.current) Object.assign(hud.current, { gate, wanted });
  }, [gate, wanted]);

  return (
    <div className="lab-room">
      <div ref={host} className="lab-stage" />
      <div className="lab-bar">
        <div className="targets" role="group" aria-label="Tracked objects">
          {tracks.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.lock > 0} onClick={() => setWanted(t.id)}>
              <b>{t.label}</b>
              <span>{Math.round(t.confidence * 100)}% sure, {t.distance.toFixed(1)} m</span>
            </button>
          ))}
        </div>
        <label className="gate">
          Ignore anything under {Math.round(gate * 100)}%
          <input id="hud-gate" type="range" min="0.55" max="0.9" step="0.05" value={gate} onChange={(e) => setGate(Number(e.target.value))} />
        </label>
      </div>
      <p className="lab-note">A browser simulation of the Xtremis helmet display. The original runs YOLOv8 on a live camera; here the detections are scripted, while the boxes and distances are measured from the 3D scene. Pick a target and the lock takes half a second, on purpose.</p>
    </div>
  );
};

const TypingBench: React.FC = () => {
  const host = useRef<HTMLDivElement>(null);
  const board = useRef<Keyboard | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const [profile, setProfile] = useState<Profile>('tactile');
  const [run, setRun] = useState({ index: 0, keys: 0, start: 0, wpm: 0 });

  const sound = useCallback((p: Profile) => {
    try {
      audio.current ??= new AudioContext();
      if (audio.current.state === 'suspended') void audio.current.resume();
      strike(audio.current, p);
    } catch {
      // Sound is a bonus; typing works without it.
    }
  }, []);

  const type = useCallback(
    (char: string) => {
      board.current?.press(char);
      sound(profile);
      const now = performance.now();
      setRun((r) => {
        const start = r.start || now;
        const keys = r.keys + 1;
        const minutes = Math.max((now - start) / 60000, 0.03);
        const right = PROMPT[r.index] === char.toLowerCase();
        return { start, keys, index: right ? (r.index + 1) % PROMPT.length : r.index, wpm: Math.min(180, Math.round(keys / 5 / minutes)) };
      });
    },
    [profile, sound],
  );
  const latest = useRef(type);
  latest.current = type;

  useEffect(() => {
    board.current = safely(() => new Keyboard(host.current!, (c) => latest.current(c)));
    let visible = false;
    const watch = new IntersectionObserver(([e]) => (visible = e.intersectionRatio > 0.4), { threshold: [0, 0.4, 0.8] });
    watch.observe(host.current!);
    const onKey = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement;
      if (!visible || e.metaKey || e.ctrlKey || e.altKey || !/^[a-z ]$/i.test(e.key) || at.closest('input, textarea')) return;
      if (e.key === ' ') {
        if (at.closest('button, a')) return;
        e.preventDefault();
      }
      latest.current(e.key);
    };
    addEventListener('keydown', onKey);
    return () => {
      removeEventListener('keydown', onKey);
      watch.disconnect();
      board.current?.dispose();
      board.current = null;
      void audio.current?.close();
      audio.current = null;
    };
  }, []);
  useEffect(() => board.current?.setNext(PROMPT[run.index]), [run.index]);

  return (
    <div className="lab-room">
      <p className="prompt" aria-label={`Type: ${PROMPT}`}>
        <span>{PROMPT.slice(0, run.index)}</span>
        <u>{PROMPT[run.index]}</u>
        {PROMPT.slice(run.index + 1)}
      </p>
      <div ref={host} className="lab-stage is-keys" />
      <div className="lab-bar">
        <div className="switches" role="group" aria-label="Switch sound">
          {(['linear', 'tactile', 'clicky'] as Profile[]).map((p) => (
            <button key={p} type="button" aria-pressed={p === profile} onClick={() => { setProfile(p); sound(p); }}>{p}</button>
          ))}
        </div>
        <p className="score"><b>{run.wpm}</b> words a minute, <b>{run.keys}</b> keys</p>
        <button type="button" className="icon" aria-label="Start over" onClick={() => setRun({ index: 0, keys: 0, start: 0, wpm: 0 })}><RotateCcw size={18} /></button>
      </div>
      <p className="lab-note">Type on your own keyboard or press the caps. Every sound is generated live with the Web Audio API, the same engine as SakuraKeys.</p>
    </div>
  );
};

export type Room = 'helmet' | 'keys';

/** Builds its 3D scene only once the visitor gets close. */
export const Demo: React.FC<{ room: Room }> = ({ room }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '80%' });
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, []);
  return <div ref={ref}>{near ? room === 'helmet' ? <HelmetView /> : <TypingBench /> : <div className="lab-room"><div className="lab-stage" /></div>}</div>;
};

export const Lab: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [room, setRoom] = useState<Room>('helmet');
  useReveals(ref);
  return (
    <section ref={ref} id="craft-lab" className="lab" data-tone="dark">
      <div className="wrap lab-head">
        <h2 data-rise>Try two of them yourself</h2>
        <div role="tablist" aria-label="Lab" className="tabs">
          <button type="button" role="tab" aria-selected={room === 'helmet'} onClick={() => setRoom('helmet')}>Helmet display</button>
          <button type="button" role="tab" aria-selected={room === 'keys'} onClick={() => setRoom('keys')}>3D keyboard</button>
        </div>
      </div>
      <Demo room={room} />
    </section>
  );
};
