import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { Crosshair, Target, Volume2, Keyboard, ScanEye, RotateCcw } from 'lucide-react';
import { Reveal } from './MotionPrimitives';

interface SimulatedTarget {
  id: number;
  label: string;
  confidence: number;
  x: number;
  y: number;
  distance: number;
  vx: number;
  vy: number;
  threatLevel: 'safe' | 'warning' | 'critical';
}

type SwitchProfile = 'linear' | 'tactile' | 'clicky';

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const SAMPLE_PROMPT = 'beyond the ordinary web build with craft';

export const InteractiveHudDemo: React.FC = () => {
  const [activeLab, setActiveLab] = useState<'hud' | 'synth'>('hud');

  // --- Xtremis HUD State ---
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.7);
  const [lockedTargetId, setLockedTargetId] = useState<number>(1);
  const [targets, setTargets] = useState<SimulatedTarget[]>([
    { id: 1, label: 'Person', confidence: 0.94, x: 46, y: 40, distance: 1.8, vx: 0.14, vy: -0.09, threatLevel: 'critical' },
    { id: 2, label: 'Drone', confidence: 0.86, x: 72, y: 28, distance: 4.1, vx: -0.18, vy: 0.12, threatLevel: 'warning' },
    { id: 3, label: 'Workstation', confidence: 0.78, x: 24, y: 64, distance: 7.2, vx: 0.06, vy: 0.07, threatLevel: 'safe' },
    { id: 4, label: 'Camera Rig', confidence: 0.65, x: 78, y: 70, distance: 5.9, vx: -0.09, vy: -0.06, threatLevel: 'safe' },
  ]);

  useEffect(() => {
    if (activeLab !== 'hud') return;
    const interval = setInterval(() => {
      setTargets((prev) =>
        prev.map((t) => {
          let nextX = t.x + t.vx;
          let nextY = t.y + t.vy;
          let nextVx = t.vx;
          let nextVy = t.vy;

          if (nextX < 14 || nextX > 86) nextVx = -nextVx;
          if (nextY < 16 || nextY > 82) nextVy = -nextVy;

          const drift = Math.sin(Date.now() / 2200 + t.id) * 0.04;
          const nextDist = Math.max(1.2, Number((t.distance + drift).toFixed(1)));
          const threatLevel: 'safe' | 'warning' | 'critical' =
            nextDist < 2.1 ? 'critical' : nextDist <= 5.0 ? 'warning' : 'safe';

          return {
            ...t,
            x: nextX,
            y: nextY,
            vx: nextVx,
            vy: nextVy,
            distance: nextDist,
            threatLevel,
          };
        })
      );
    }, 55);

    return () => clearInterval(interval);
  }, [activeLab]);

  const visibleTargets = targets.filter((t) => t.confidence >= confidenceThreshold);
  const lockedTarget =
    visibleTargets.find((t) => t.id === lockedTargetId) || visibleTargets[0] || null;

  // --- SakuraKeys Web Audio Synth State ---
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [switchProfile, setSwitchProfile] = useState<SwitchProfile>('tactile');
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [typedIndex, setTypedIndex] = useState(0);
  const [keyCount, setKeyCount] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);

  const playKeystrokeSound = useCallback(
    (profile: SwitchProfile) => {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }

        const now = ctx.currentTime;

        // Thock body oscillator
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = profile === 'clicky' ? 'triangle' : 'sine';

        const baseFreq =
          profile === 'linear' ? 145 : profile === 'tactile' ? 195 : 280;
        osc.frequency.setValueAtTime(baseFreq + Math.random() * 22, now);
        osc.frequency.exponentialRampToValueAtTime(52, now + 0.055);

        gain.gain.setValueAtTime(profile === 'linear' ? 0.16 : 0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.07);

        // Filtered click transient for tactile / clicky switches
        if (profile !== 'linear') {
          const bufferSize = Math.floor(ctx.sampleRate * 0.018);
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;

          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = profile === 'clicky' ? 3400 : 1850;
          filter.Q.value = profile === 'clicky' ? 3.2 : 1.6;

          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(profile === 'clicky' ? 0.28 : 0.15, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

          noise.connect(filter);
          filter.connect(noiseGain);
          noiseGain.connect(ctx.destination);
          noise.start(now);
        }
      } catch {
        // Ignore browser audio restrictions gracefully
      }
    },
    []
  );

  const triggerKey = useCallback(
    (char: string) => {
      const upper = char.toUpperCase();
      setPressedKey(upper);
      playKeystrokeSound(switchProfile);

      const now = Date.now();
      const origin = startTime ?? now;
      if (!startTime) setStartTime(now);

      setKeyCount((c) => {
        const next = c + 1;
        const mins = Math.max((now - origin) / 60000, 0.03);
        setWpm(Math.min(180, Math.round(next / 5 / mins)));
        return next;
      });

      setTypedIndex((idx) => {
        const expected = SAMPLE_PROMPT[idx];
        if (!expected) return 0;
        if (
          expected.toLowerCase() === char.toLowerCase() ||
          (expected === ' ' && char === ' ')
        ) {
          return idx + 1 >= SAMPLE_PROMPT.length ? 0 : idx + 1;
        }
        return idx;
      });

      setTimeout(() => {
        setPressedKey((curr) => (curr === upper ? null : curr));
      }, 120);
    },
    [playKeystrokeSound, switchProfile, startTime]
  );

  useEffect(() => {
    if (activeLab !== 'synth') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (/^[a-zA-Z ]$/.test(e.key)) {
        if (e.key === ' ') e.preventDefault();
        triggerKey(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLab, triggerKey]);

  const resetTyping = () => {
    setTypedIndex(0);
    setKeyCount(0);
    setStartTime(null);
    setWpm(0);
  };

  return (
    <section
      id="craft-lab"
      className="py-20 md:py-28 border-b border-[#0A0807]/10 dark:border-[#D6B37C]/15 relative"
    >
      <div className="max-w-7xl mx-auto px-6">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-mono text-[#D6B37C] dark:text-[#D6B37C] mb-2">
                02. Interactive Craft Lab
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#0A0807] dark:text-[#F6F1E7] tracking-tight [text-wrap:balance]">
                Test the Engineering{' '}
                <em className="italic font-normal text-[#D6B37C] dark:text-[#D6B37C]">
                  Live
                </em>
              </h2>
              <p className="text-sm sm:text-base text-[#0A0807]/70 dark:text-[#F6F1E7]/70 mt-2.5 max-w-xl">
                Two browser-native interactive sandboxes adapted directly from my GitHub systems: the Xtremis target-lock reticle and SakuraKeys procedural Web Audio synthesizer.
              </p>
            </div>

            {/* Segmented Lab Switcher */}
            <div
              role="tablist"
              aria-label="Interactive lab modes"
              className="flex items-center gap-1 p-1 bg-[#100E0C] dark:bg-[#100E0C] border border-[#0A0807]/12 dark:border-[#D6B37C]/20 rounded-xl text-xs font-medium self-start md:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeLab === 'hud'}
                onClick={() => setActiveLab('hud')}
                className={`px-4 py-2 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap ${
                  activeLab === 'hud'
                    ? 'bg-[#7D5722] text-[#F6F1E7] shadow-sm'
                    : 'text-[#0A0807]/75 dark:text-[#F6F1E7]/75 hover:text-[#0A0807] dark:hover:text-[#F6F1E7]'
                }`}
              >
                <ScanEye className="w-3.5 h-3.5" />
                <span>Xtremis Vision HUD</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeLab === 'synth'}
                onClick={() => setActiveLab('synth')}
                className={`px-4 py-2 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap ${
                  activeLab === 'synth'
                    ? 'bg-[#7D5722] text-[#F6F1E7] shadow-sm'
                    : 'text-[#0A0807]/75 dark:text-[#F6F1E7]/75 hover:text-[#0A0807] dark:hover:text-[#F6F1E7]'
                }`}
              >
                <Keyboard className="w-3.5 h-3.5" />
                <span>SakuraKeys Audio Synth</span>
              </button>
            </div>
          </div>
        </Reveal>

        {activeLab === 'hud' ? (
          <div className="rounded-2xl border border-[#0A0807]/15 dark:border-[#D6B37C]/25 bg-[#100E0C] p-5 sm:p-6 shadow-2xl text-[#F6F1E7]">
            {/* Top HUD Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#D6B37C]/15 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-3 text-[#D6B37C]">
                <span>Model: YOLOv8-Nano</span>
                <span aria-hidden="true">·</span>
                <span>Focal Length: 3.6mm</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Active Detections: {visibleTargets.length}
                </span>
              </div>
              <span className="text-[#F6F1E7]/65">
                Click any tracked entity to lock target reticle
              </span>
            </div>

            {/* Viewport Canvas */}
            <div className="relative w-full h-[360px] sm:h-[420px] rounded-xl bg-[#0B0908] border border-[#D6B37C]/20 overflow-hidden flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(to_right,rgba(214,179,124,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(214,179,124,0.06)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"
              />

              {/* Center Helmet Reticle */}
              <div className="pointer-events-none absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border border-[#D6B37C]/20 flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
                  className="w-36 h-36 rounded-full border border-dashed border-[#D6B37C]/40"
                />
                <div className="absolute w-12 h-12 rounded-full border border-[#D6B37C]/45 flex items-center justify-center">
                  <Crosshair className="w-5 h-5 text-[#D6B37C]/80" />
                </div>
              </div>

              {/* Corner-Bracket Tracked Targets */}
              {visibleTargets.map((target) => {
                const isLocked = lockedTarget?.id === target.id;
                const accentClass =
                  target.threatLevel === 'critical'
                    ? 'border-[#D6B37C] text-[#F6F1E7]'
                    : target.threatLevel === 'warning'
                    ? 'border-[#D6B37C] text-[#F6F1E7]'
                    : 'border-[#F6F1E7]/45 text-[#F6F1E7]/85';

                return (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => setLockedTargetId(target.id)}
                    style={{ left: `${target.x}%`, top: `${target.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-2 cursor-pointer transition-transform duration-150 bg-[#0B0908]/75 backdrop-blur-sm ${
                      isLocked ? 'scale-105' : 'hover:scale-102'
                    }`}
                  >
                    {/* Minimal Helmet Corner Brackets */}
                    <span className={`absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 ${accentClass}`} />
                    <span className={`absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 ${accentClass}`} />
                    <span className={`absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 ${accentClass}`} />
                    <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 ${accentClass}`} />

                    <div className="text-[11px] font-mono font-semibold text-left whitespace-nowrap">
                      {target.label}{' '}
                      <span className="text-[#D6B37C] tabular-nums">
                        {Math.round(target.confidence * 100)}%
                      </span>
                    </div>
                    {isLocked && (
                      <div className="text-[10px] font-mono text-[#D6B37C] tabular-nums text-left mt-0.5">
                        Locked · {target.distance}m · {target.threatLevel}
                      </div>
                    )}
                  </button>
                );
              })}

              {/* Locked Readout Card */}
              {lockedTarget && (
                <div className="absolute top-4 right-4 text-xs font-mono bg-[#0B0908]/90 backdrop-blur-md p-3.5 rounded-xl border border-[#D6B37C]/45 text-[#F6F1E7] min-w-[200px]">
                  <div className="text-[#D6B37C] font-semibold flex items-center gap-1.5 mb-2">
                    <Target className="w-3.5 h-3.5" />
                    <span>Target Lock #{lockedTarget.id}</span>
                  </div>
                  <div className="space-y-1 text-[11px] text-[#F6F1E7]/80 tabular-nums">
                    <div>Class: {lockedTarget.label}</div>
                    <div>Distance: {lockedTarget.distance} m</div>
                    <div>
                      Confidence: {Math.round(lockedTarget.confidence * 100)}%
                    </div>
                    <div>
                      Proximity:{' '}
                      <span className="text-[#D6B37C] capitalize">
                        {lockedTarget.threatLevel}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Confidence Threshold Control */}
            <div className="mt-4 pt-4 border-t border-[#D6B37C]/15 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
              <div className="text-[#F6F1E7]/65">
                Restraint rule: telemetry labels expand only on active target lock.
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <span className="text-[#F6F1E7]/70">Confidence Gate:</span>
                <input
                  type="range"
                  min="0.55"
                  max="0.90"
                  step="0.05"
                  value={confidenceThreshold}
                  onChange={(e) =>
                    setConfidenceThreshold(parseFloat(e.target.value))
                  }
                  className="w-28 accent-[#D6B37C] cursor-pointer"
                />
                <span className="text-[#D6B37C] w-9 tabular-nums">
                  {Math.round(confidenceThreshold * 100)}%
                </span>
              </label>
            </div>
          </div>
        ) : (
          /* SakuraKeys Live Web Audio Synthesizer Lab */
          <div className="rounded-2xl border border-[#0A0807]/15 dark:border-[#D6B37C]/25 bg-[#100E0C] dark:bg-[#100E0C] p-5 sm:p-8 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#0A0807]/10 dark:border-[#D6B37C]/15">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#D6B37C] dark:text-[#D6B37C]">
                <Volume2 className="w-4 h-4 text-[#D6B37C]" />
                <span>Live Web Audio API Synthesis · Zero Sample Files</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-[#0A0807]/65 dark:text-[#F6F1E7]/65">
                  Switch:
                </span>
                {(['linear', 'tactile', 'clicky'] as SwitchProfile[]).map(
                  (prof) => (
                    <button
                      key={prof}
                      type="button"
                      onClick={() => {
                        setSwitchProfile(prof);
                        playKeystrokeSound(prof);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                        switchProfile === prof
                          ? 'bg-[#7D5722] text-[#F6F1E7]'
                          : 'bg-[#0A0807]/5 dark:bg-[#0B0908] text-[#0A0807]/75 dark:text-[#F6F1E7]/75 border border-[#0A0807]/10 dark:border-[#D6B37C]/20'
                      }`}
                    >
                      {prof}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Typing Prompt & Telemetry */}
            <div className="mb-6 p-4 rounded-xl bg-[#F6F1E7]/70 dark:bg-[#0B0908] border border-[#0A0807]/10 dark:border-[#D6B37C]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="font-mono text-sm sm:text-base tracking-wide leading-relaxed">
                <span className="text-[#D6B37C] font-semibold">
                  {SAMPLE_PROMPT.slice(0, typedIndex)}
                </span>
                <span className="underline decoration-[#D6B37C] decoration-2 underline-offset-4 text-[#0A0807] dark:text-[#F6F1E7]">
                  {SAMPLE_PROMPT[typedIndex] || ''}
                </span>
                <span className="text-[#0A0807]/40 dark:text-[#F6F1E7]/40">
                  {SAMPLE_PROMPT.slice(typedIndex + 1)}
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono shrink-0">
                <div>
                  <span className="text-[#0A0807]/55 dark:text-[#F6F1E7]/55">WPM: </span>
                  <span className="text-[#D6B37C] dark:text-[#D6B37C] font-bold tabular-nums">
                    {wpm}
                  </span>
                </div>
                <div>
                  <span className="text-[#0A0807]/55 dark:text-[#F6F1E7]/55">Keys: </span>
                  <span className="font-bold tabular-nums">{keyCount}</span>
                </div>
                <button
                  type="button"
                  onClick={resetTyping}
                  aria-label="Reset typing test"
                  className="p-1.5 rounded-md hover:bg-[#0A0807]/10 dark:hover:bg-[#1C1814] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Interactive Tactile Keyboard */}
            <div className="space-y-2 max-w-2xl mx-auto select-none">
              {KEY_ROWS.map((row, rIdx) => (
                <div key={rIdx} className="flex items-center justify-center gap-1.5 sm:gap-2">
                  {row.map((keyChar) => {
                    const isActive = pressedKey === keyChar;
                    const isNext =
                      SAMPLE_PROMPT[typedIndex]?.toUpperCase() === keyChar;
                    return (
                      <button
                        key={keyChar}
                        type="button"
                        onMouseDown={() => triggerKey(keyChar)}
                        className={`w-9 h-10 sm:w-12 sm:h-12 rounded-lg font-mono text-xs sm:text-sm font-semibold border transition-all duration-75 cursor-pointer flex items-center justify-center ${
                          isActive
                            ? 'translate-y-[3px] bg-[#7D5722] text-[#F6F1E7] border-[#D6B37C] shadow-none'
                            : isNext
                            ? 'bg-[#100E0C] text-[#D6B37C] border-[#D6B37C] shadow-[0_4px_0_#7D5722]'
                            : 'bg-[#100E0C] text-[#F6F1E7] border-[#D6B37C]/30 shadow-[0_4px_0_#1B2A44] hover:border-[#D6B37C]'
                        }`}
                      >
                        {keyChar}
                      </button>
                    );
                  })}
                </div>
              ))}
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onMouseDown={() => triggerKey(' ')}
                  className={`w-56 sm:w-72 h-10 rounded-lg font-mono text-xs border transition-all duration-75 cursor-pointer ${
                    pressedKey === ' '
                      ? 'translate-y-[3px] bg-[#7D5722] text-[#F6F1E7] border-[#D6B37C] shadow-none'
                      : 'bg-[#100E0C] text-[#F6F1E7]/70 border-[#D6B37C]/30 shadow-[0_4px_0_#1B2A44] hover:border-[#D6B37C]'
                  }`}
                >
                  Space · Click or type on your keyboard
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
