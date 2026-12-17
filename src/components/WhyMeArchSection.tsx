import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { SignatureMark } from './SignatureMark';

const ARCH_METRICS = [
  {
    id: 'deployments',
    targetNum: 12,
    prefix: '',
    suffix: '+',
    label: 'Live Vercel deployments',
    sublabel: 'Client stores, clinical web, CRMs & AI tools',
  },
  {
    id: 'latency',
    targetNum: 25,
    prefix: '< ',
    suffix: 'ms',
    label: 'API & edge speed',
    sublabel: 'Server AI proxies, Razorpay APIs & FastAPI',
  },
  {
    id: 'repos',
    targetNum: 25,
    prefix: '',
    suffix: '+',
    label: 'GitHub repositories',
    sublabel: 'Full-stack, AI, commerce & vision codebases',
  },
  {
    id: 'fps',
    targetNum: 60,
    prefix: '',
    suffix: ' FPS',
    label: 'Locked visual motion',
    sublabel: 'Smooth 3D canvases, GSAP & real-time HUDs',
  },
];

export const WhyMeArchSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 22,
    restDelta: 0.001,
  });

  // Scroll-driven cathedral arch portal contraction (matching 00:04 -> 00:05)
  const portalScale = useTransform(smoothProgress, [0.06, 0.52], [2.25, 1]);
  const portalRadius = useTransform(smoothProgress, [0.14, 0.52], [0, 210]);
  const watermarkOpacity = useTransform(smoothProgress, [0.32, 0.62], [0, 1]);
  const watermarkY = useTransform(smoothProgress, [0.32, 0.72], [32, -8]);
  const metricsOpacity = useTransform(smoothProgress, [0.4, 0.68], [0, 1]);
  const metricsY = useTransform(smoothProgress, [0.4, 0.68], [20, 0]);
  const lineDraw = useTransform(smoothProgress, [0.44, 0.78], [0, 1]);

  const [countRatio, setCountRatio] = useState(0);
  useEffect(() => {
    const unsubscribe = smoothProgress.on('change', (v) => {
      const normalized = Math.max(0, Math.min(1, (v - 0.36) / 0.48));
      setCountRatio(normalized);
    });
    return () => unsubscribe();
  }, [smoothProgress]);

  const formatMetric = (m: (typeof ARCH_METRICS)[number]) => {
    const val = Math.round(m.targetNum * countRatio);
    return `${m.prefix}${val}${m.suffix}`;
  };

  return (
    <section
      id="why-me"
      ref={containerRef}
      className="relative bg-[#070606] border-b border-[#D6B37C]/[0.1] lg:min-h-[175vh]"
    >
      {/* Subtle Architectural Vertical Gridlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 max-w-[1400px] mx-auto grid grid-cols-4 px-6 sm:px-10 opacity-30"
      >
        <div className="border-x border-[#D6B37C]/[0.05]" />
        <div className="border-r border-[#D6B37C]/[0.05]" />
        <div className="border-r border-[#D6B37C]/[0.05]" />
        <div className="border-r border-[#D6B37C]/[0.05]" />
      </div>

      {/* Desktop Sticky Morphing Stage */}
      <div className="lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:min-h-[680px] flex items-center justify-center py-20 lg:py-0 px-6 sm:px-10 overflow-hidden">
        <div className="relative w-full max-w-[1260px] mx-auto flex flex-col lg:block items-center justify-center">
          {/* Giant Hairline Outlined "WHY" Watermark behind Arch Crown (exact dark-portfolio motif) */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: watermarkOpacity, y: watermarkY }}
            className="hidden lg:flex pointer-events-none absolute inset-x-0 -top-14 justify-center select-none z-0"
          >
            <span className="font-editorial text-[13rem] xl:text-[16.5rem] leading-none tracking-[0.06em] text-transparent why-watermark-stroke">
              WHY
            </span>
          </motion.div>

          {/* Desktop 4-Corner Callout Metrics + Angled SVG Leader Lines */}
          <motion.div
            style={{ opacity: metricsOpacity, y: metricsY }}
            className="hidden lg:block pointer-events-none absolute inset-0 z-20"
          >
            <svg
              viewBox="0 0 1200 560"
              fill="none"
              aria-hidden="true"
              className="w-full h-full absolute inset-0"
            >
              {/* Top-Left angled leader */}
              <motion.path
                d="M270 112 L348 112 L422 184"
                stroke="#EEDCC0"
                strokeOpacity="0.45"
                strokeWidth="1.15"
                style={{ pathLength: lineDraw }}
              />
              <motion.circle
                cx="422"
                cy="184"
                r="3.5"
                fill="#F6F1E7"
                style={{ opacity: lineDraw }}
              />

              {/* Top-Right angled leader */}
              <motion.path
                d="M930 112 L852 112 L778 184"
                stroke="#EEDCC0"
                strokeOpacity="0.45"
                strokeWidth="1.15"
                style={{ pathLength: lineDraw }}
              />
              <motion.circle
                cx="778"
                cy="184"
                r="3.5"
                fill="#F6F1E7"
                style={{ opacity: lineDraw }}
              />

              {/* Bottom-Left angled leader */}
              <motion.path
                d="M280 414 L354 414 L422 362"
                stroke="#EEDCC0"
                strokeOpacity="0.45"
                strokeWidth="1.15"
                style={{ pathLength: lineDraw }}
              />
              <motion.circle
                cx="422"
                cy="362"
                r="3.5"
                fill="#F6F1E7"
                style={{ opacity: lineDraw }}
              />

              {/* Bottom-Right angled leader */}
              <motion.path
                d="M920 414 L846 414 L778 362"
                stroke="#EEDCC0"
                strokeOpacity="0.45"
                strokeWidth="1.15"
                style={{ pathLength: lineDraw }}
              />
              <motion.circle
                cx="778"
                cy="362"
                r="3.5"
                fill="#F6F1E7"
                style={{ opacity: lineDraw }}
              />
            </svg>

            {/* Top-Left Metric */}
            <div className="absolute top-[52px] left-6 max-w-[235px]">
              <div className="font-editorial text-5xl xl:text-[3.85rem] font-normal text-[#F6F1E7] tabular-nums leading-none mb-3">
                {formatMetric(ARCH_METRICS[0])}
              </div>
              <div className="text-[11px] font-mono tracking-wider text-[#EEDCC0]/85 uppercase mb-1">
                {ARCH_METRICS[0].label}
              </div>
              <div className="text-xs text-[#F6F1E7]/50 leading-relaxed">
                {ARCH_METRICS[0].sublabel}
              </div>
            </div>

            {/* Top-Right Metric */}
            <div className="absolute top-[52px] right-6 max-w-[235px] text-left">
              <div className="font-editorial text-5xl xl:text-[3.85rem] font-normal text-[#F6F1E7] tabular-nums leading-none mb-3">
                {formatMetric(ARCH_METRICS[1])}
              </div>
              <div className="text-[11px] font-mono tracking-wider text-[#EEDCC0]/85 uppercase mb-1">
                {ARCH_METRICS[1].label}
              </div>
              <div className="text-xs text-[#F6F1E7]/50 leading-relaxed">
                {ARCH_METRICS[1].sublabel}
              </div>
            </div>

            {/* Bottom-Left Metric */}
            <div className="absolute bottom-[56px] left-6 max-w-[235px]">
              <div className="font-editorial text-5xl xl:text-[3.85rem] font-normal text-[#F6F1E7] tabular-nums leading-none mb-3">
                {formatMetric(ARCH_METRICS[2])}
              </div>
              <div className="text-[11px] font-mono tracking-wider text-[#EEDCC0]/85 uppercase mb-1">
                {ARCH_METRICS[2].label}
              </div>
              <div className="text-xs text-[#F6F1E7]/50 leading-relaxed">
                {ARCH_METRICS[2].sublabel}
              </div>
            </div>

            {/* Bottom-Right Metric */}
            <div className="absolute bottom-[56px] right-6 max-w-[235px] text-left">
              <div className="font-editorial text-5xl xl:text-[3.85rem] font-normal text-[#F6F1E7] tabular-nums leading-none mb-3">
                {formatMetric(ARCH_METRICS[3])}
              </div>
              <div className="text-[11px] font-mono tracking-wider text-[#EEDCC0]/85 uppercase mb-1">
                {ARCH_METRICS[3].label}
              </div>
              <div className="text-xs text-[#F6F1E7]/50 leading-relaxed">
                {ARCH_METRICS[3].sublabel}
              </div>
            </div>
          </motion.div>

          {/* CENTERED IMPERIAL MIDNIGHT VELVET & 18K CHAMPAGNE GOLD CATHEDRAL ARCH */}
          <div className="relative z-10 flex items-center justify-center w-full lg:h-[560px]">
            <motion.div
              style={{
                scale: portalScale,
                borderTopLeftRadius: portalRadius,
                borderTopRightRadius: portalRadius,
              }}
              className="relative w-full max-w-[335px] sm:max-w-[368px] h-[480px] sm:h-[515px] px-9 pt-24 pb-12 flex flex-col justify-between bg-gradient-to-b from-[#162135] via-[#1C2A42] to-[#111826] shadow-[0_36px_100px_rgba(0,0,0,0.85),0_0_80px_rgba(214,179,124,0.12)] border border-[#D6B37C]/45 overflow-hidden"
            >
              {/* Embossed inner 18k gold hairline arch accent */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-t-[200px] border border-[#D6B37C]/20"
              />

              {/* Warm Champagne Gold crown luminance */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-[#D6B37C]/20 blur-3xl"
              />

              <div className="relative z-10">
                <p className="text-[11px] font-mono tracking-[0.22em] text-[#D6B37C] uppercase mb-4 flex items-center gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#D6B37C]"
                    aria-hidden="true"
                  />
                  <span>Why Work With Me</span>
                </p>

                <h2 className="font-editorial text-3xl sm:text-[2.45rem] font-medium text-[#F6F1E7] leading-[1.08] tracking-[-0.02em] mb-6 [text-wrap:balance]">
                  Engineering that earns real results
                </h2>

                <p className="text-sm text-[#F6F1E7]/82 leading-relaxed">
                  Every project is approached with careful thinking, calm execution, and a solid focus on performance and craft.
                </p>
              </div>

              <div className="relative z-10 pt-4">
                <SignatureMark
                  className="w-32 h-auto text-[#F6F1E7]"
                  accentColor="#D6B37C"
                  delay={0.2}
                />
              </div>
            </motion.div>
          </div>

          {/* Mobile / Tablet Metrics Grid */}
          <div className="grid grid-cols-2 gap-4 w-full mt-10 lg:hidden">
            {ARCH_METRICS.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-xl bg-[#100E0C] border border-[#D6B37C]/[0.12]"
              >
                <div className="font-editorial text-3xl font-normal text-[#F6F1E7] tabular-nums mb-1">
                  {m.prefix}
                  {m.targetNum}
                  {m.suffix}
                </div>
                <div className="text-[11px] font-mono text-[#D6B37C] uppercase mb-0.5">
                  {m.label}
                </div>
                <div className="text-xs text-[#F6F1E7]/55">{m.sublabel}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
