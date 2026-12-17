import React, { useRef, useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Project, PROJECTS } from '../data/portfolioData';
import { ArrowRight, MapPin, Play, ArrowUpRight, X } from 'lucide-react';
import { Magnetic } from './MotionPrimitives';
import { SignatureMark } from './SignatureMark';

interface HeroSectionProps {
  onSelectProject: (project: Project) => void;
  onScrollToProjects: () => void;
  onScrollToEstimator: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSelectProject,
  onScrollToProjects,
  onScrollToEstimator,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);

  // Use all projects with real live website preview screenshots for the cinematic hero ribbon
  const ribbonProjects = useMemo(
    () => PROJECTS.filter((p) => Boolean(p.previewImage)),
    []
  );

  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [ribbonOffset, setRibbonOffset] = useState(0);
  const [introProgress, setIntroProgress] = useState(0);
  const [ribbonHovered, setRibbonHovered] = useState(false);
  const [reelOpen, setReelOpen] = useState(false);
  const [viewportWidth, setViewportWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    velocity: 0,
  });
  const offsetRef = useRef(0);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Continuous 60fps 3D ring orbit + MotionSites-style blooming opening unfold
  useEffect(() => {
    const count = ribbonProjects.length;
    const introDuration = 1450;

    const step = (now: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = now;
      }
      const elapsed = now - startTimeRef.current;
      const rawT = Math.min(1, elapsed / introDuration);
      // Smooth cubic ease-out bloom from 0 -> 1
      const easedIntro = 1 - Math.pow(1 - rawT, 3);
      setIntroProgress(easedIntro);

      if (!dragRef.current.active) {
        if (Math.abs(dragRef.current.velocity) > 0.00035) {
          offsetRef.current += dragRef.current.velocity;
          dragRef.current.velocity *= 0.94;
        } else if (!ribbonHovered) {
          // Gentle, mesmerizing continuous revolution
          offsetRef.current += 0.0024;
        }
      }

      const wrapped = ((offsetRef.current % count) + count) % count;
      offsetRef.current = wrapped;
      setRibbonOffset(wrapped);
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [ribbonHovered, ribbonProjects.length]);

  useEffect(() => {
    if (!reelOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReelOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reelOpen]);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseOffset({ x: nx, y: ny });
  };

  const handleRibbonPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = true;
    dragRef.current.moved = false;
    dragRef.current.startX = e.clientX;
    dragRef.current.velocity = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleRibbonPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 4) dragRef.current.moved = true;
    dragRef.current.startX = e.clientX;
    const delta = -dx * 0.0042;
    offsetRef.current += delta;
    dragRef.current.velocity = delta * 0.85;
  };

  const handleRibbonPointerUp = () => {
    dragRef.current.active = false;
  };

  const total = ribbonProjects.length;
  const half = total / 2;

  // Responsive intro bloom parameters: mobile fits inside phone width, md+ keeps exact desktop ring
  const introSweepDeg = (1 - introProgress) * 34;
  const ringRadiusX =
    viewportWidth < 768
      ? viewportWidth < 640
        ? 230 + introProgress * 165
        : 340 + introProgress * 220
      : 520 + introProgress * 460;
  const ringDepthZ =
    viewportWidth < 768
      ? viewportWidth < 640
        ? 95 + introProgress * 85
        : 130 + introProgress * 110
      : 180 + introProgress * 190;

  return (
    <section className="relative bg-[#070606] overflow-hidden">
      {/* Full-Viewport Cinematic Obsidian Stage */}
      <div
        ref={stageRef}
        onMouseMove={handleStageMouseMove}
        onMouseLeave={() => setMouseOffset({ x: 0, y: 0 })}
        className="relative w-full min-h-[calc(100vh-4rem)] md:min-h-[720px] md:max-h-[960px] flex flex-col justify-between overflow-hidden"
      >
        {/* Subtle Top Horizon Champagne Gold Rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[260px] rounded-full bg-[radial-gradient(ellipse,rgba(214,179,124,0.12)_0%,transparent_70%)] blur-2xl"
        />

        {/* Top-Center Quiet Editorial Metadata Strip */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-30 pt-5 sm:pt-6 md:pt-8 px-6 flex justify-center"
        >
          <div className="flex flex-wrap items-center justify-center gap-x-5 md:gap-x-6 gap-y-1.5 md:gap-y-2 text-xs sm:text-[13px] text-[#F6F1E7]/55">
            <div className="flex items-center gap-2">
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#F6F1E7]"
                aria-hidden="true"
              />
              <span>
                Taking on new projects /{' '}
                <strong className="font-semibold text-[#F6F1E7]">2 Spots</strong>
              </span>
            </div>
            <span
              aria-hidden="true"
              className="hidden sm:inline text-[#F6F1E7]/20"
            >
              |
            </span>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#D6B37C]" />
              <span>
                Lives in /{' '}
                <strong className="font-semibold text-[#F6F1E7]">
                  Amritsar, India
                </strong>
              </span>
            </div>
          </div>
        </motion.div>

        {/* Dedicated Mobile Portrait & Revolving Ring Stage; md:contents dissolves wrapper on desktop so stageRef layout stays untouched */}
        <div className="relative w-full h-[330px] sm:h-[410px] mt-3 md:mt-0 md:contents flex items-end justify-center">
          {/* Atmospheric 18k Champagne Gold & Midnight Sapphire Studio Aura Behind Portrait */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[54%] md:top-[48%] left-1/2 w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] md:w-[640px] md:h-[640px] rounded-full bg-[radial-gradient(circle,rgba(214,179,124,0.22)_0%,rgba(28,42,66,0.20)_44%,transparent_72%)] blur-3xl animate-aura"
          />

          {/* FULL-BLEED 3D REVOLVING REAL-PREVIEW RING (sweeping behind portrait just like dark-portfolio) */}
          <div
            onPointerDown={handleRibbonPointerDown}
            onPointerMove={handleRibbonPointerMove}
            onPointerUp={handleRibbonPointerUp}
            onPointerCancel={handleRibbonPointerUp}
            onMouseEnter={() => setRibbonHovered(true)}
            onMouseLeave={() => setRibbonHovered(false)}
            aria-label="3D revolving live project previews. Drag horizontally or click any site preview."
            className="absolute inset-x-0 top-[8%] sm:top-[10%] md:top-[18%] h-[175px] sm:h-[225px] md:h-[280px] z-10 flex items-center justify-center perspective-1600 cursor-grab active:cursor-grabbing select-none"
            style={{
              transform: `translate3d(${-mouseOffset.x * 22}px, ${-mouseOffset.y * 10}px, 0) rotateX(${-mouseOffset.y * 4}deg)`,
              transition: 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div className="relative w-full h-full flex items-center justify-center preserve-3d">
              {ribbonProjects.map((project, index) => {
                let rel = index - ribbonOffset;
                while (rel < -half) rel += total;
                while (rel >= half) rel -= total;

                // Full 360° ring evenly spaced around the concave viewing cylinder
                const stepDeg = 360 / total;
                const angleDeg = rel * stepDeg + introSweepDeg;
                const rad = (angleDeg * Math.PI) / 180;

                // Concave panoramic curve: foreground wings wrap gracefully forward, back arc recedes deeper
                const sinA = Math.sin(rad);
                const cosA = Math.cos(rad);
                const isFrontArc = cosA >= -0.15;

                const x = sinA * ringRadiusX;
                const z = isFrontArc
                  ? (1 - cosA) * ringDepthZ - (viewportWidth < 768 ? 95 : 140)
                  : viewportWidth < 768
                    ? -180 - Math.abs(cosA) * 200
                    : -220 - Math.abs(cosA) * 260;

                const rotateY = -angleDeg * 0.82;

                // Smooth depth scale & opacity so back-ring cards create authentic 3D depth behind the portrait
                const frontFactor = (cosA + 1) / 2;
                const depthScale = (0.62 + frontFactor * 0.38) * (0.72 + introProgress * 0.28);
                const baseOpacity = isFrontArc
                  ? Math.max(0.28, 0.48 + (1 - Math.abs(sinA) * 0.15) * 0.52)
                  : Math.max(0.14, frontFactor * 0.55);
                const opacity = baseOpacity * Math.min(1, introProgress * 1.45);

                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      if (dragRef.current.moved) return;
                      onSelectProject(project);
                    }}
                    style={{
                      transform: `translate3d(${x}px, 0px, ${z}px) rotateY(${rotateY}deg) scale(${depthScale})`,
                      opacity,
                      zIndex: Math.round(frontFactor * 100),
                      pointerEvents: isFrontArc ? 'auto' : 'none',
                    }}
                    className="group absolute w-[180px] sm:w-[250px] md:w-[355px] h-[112px] sm:h-[156px] md:h-[222px] rounded-xl overflow-hidden text-left border border-white/15 hover:border-[#D6B37C] shadow-[0_28px_70px_rgba(0,0,0,0.88)] transition-colors duration-200 cursor-pointer bg-[#0B0908]"
                  >
                    <img
                      src={project.previewImage}
                      alt={`${project.title} live website preview`}
                      draggable={false}
                      className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                    />

                    {/* Quiet Hover Caption Reveal */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#070606]/92 via-[#070606]/55 to-transparent opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono text-[#D6B37C] truncate">
                          {project.num} · {project.categoryLabel}
                        </div>
                        <div className="font-editorial text-sm font-medium text-[#F6F1E7] truncate">
                          {project.title}
                        </div>
                      </div>
                      <span className="w-6 h-6 rounded-full bg-[#F6F1E7] text-[#070606] flex items-center justify-center shrink-0">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Soft Obsidian Side Vignettes so revolving cards emerge gracefully from darkness */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-20 md:w-36 bg-gradient-to-r from-[#070606] to-transparent z-20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-20 md:w-36 bg-gradient-to-l from-[#070606] to-transparent z-20"
            />
          </div>

          {/* CENTERED TRANSPARENT STUDIO PORTRAIT CUTOUT (razor-sharp IN FRONT of revolving real previews) */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 top-0 md:top-[5%] z-20 flex items-end justify-center overflow-hidden"
            style={{
              transform: `translate3d(${mouseOffset.x * 14}px, ${mouseOffset.y * 6}px, 0)`,
              transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 34 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-full w-full md:h-auto md:w-[630px] lg:w-[700px] flex items-end justify-center px-4 md:px-0"
            >
              <img
                src="/assets/aistudio/Thoughtful_Young_Man_in_Navy_Blazer_1__fa5e14de.png"
                alt="Aayush Kumar in tailored midnight navy blazer"
                referrerPolicy="no-referrer"
                className="w-auto max-w-[320px] sm:max-w-[400px] md:w-full md:max-w-none h-auto max-h-full md:max-h-[82vh] object-contain object-bottom drop-shadow-[0_24px_70px_rgba(0,0,0,0.92)] select-none"
              />
            </motion.div>

            {/* Subtle bottom obsidian ground melt so jacket base integrates cleanly */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-14 sm:h-20 md:h-28 bg-gradient-to-t from-[#070606] via-[#070606]/65 to-transparent"
            />
          </div>
        </div>

        {/* BOTTOM-LEFT & BOTTOM-RIGHT EDITORIAL ANCHORS (cleanly below portrait on mobile; exact bottom layout on desktop) */}
        <div className="relative z-30 w-full max-w-[1400px] mx-auto px-6 sm:px-10 pt-2 pb-10 md:pt-72 md:pb-14 flex flex-col md:flex-row md:items-end justify-between gap-7 md:gap-10">
          {/* Bottom-Left: Kicker, Playfair Display Role Headline & Signature Pill CTA */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-md"
          >
            <p className="text-xs font-mono tracking-[0.22em] text-[#D6B37C] uppercase mb-2.5 md:mb-3">
              Hi, I&apos;m Aayush
            </p>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.8rem] font-medium tracking-[-0.02em] text-[#F6F1E7] leading-[1.04] mb-6 md:mb-7 [text-wrap:balance]">
              Agentic AI &amp;
              <br />
              Creative Engineer
            </h1>

            <div className="flex flex-wrap items-center gap-3.5 md:gap-4">
              <Magnetic strength={0.2}>
                <button
                  type="button"
                  onClick={onScrollToEstimator}
                  className="group pl-2 pr-5 md:pr-6 py-2 rounded-full bg-[#F6F1E7] hover:bg-[#D6B37C] text-[#070606] transition-colors duration-200 cursor-pointer inline-flex items-center gap-3 md:gap-3.5 shadow-[0_14px_40px_rgba(0,0,0,0.65)] whitespace-nowrap"
                >
                  <span className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-[#0A0807] text-[#EEDCC0] flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                  <span className="font-editorial text-sm md:text-base font-medium">
                    Begin a project
                  </span>
                </button>
              </Magnetic>

              <button
                type="button"
                onClick={() => setReelOpen(true)}
                className="px-3.5 py-2 rounded-full bg-[#14110E]/80 backdrop-blur-md border border-[#D6B37C]/25 hover:border-[#D6B37C] text-xs font-mono text-[#F6F1E7]/80 hover:text-[#F6F1E7] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3 h-3 text-[#D6B37C] fill-current" />
                <span>Motion reel</span>
              </button>

              <button
                type="button"
                onClick={onScrollToProjects}
                className="text-xs font-mono text-[#F6F1E7]/65 hover:text-[#EEDCC0] transition-colors cursor-pointer underline underline-offset-8 decoration-[#D6B37C]/50 whitespace-nowrap"
              >
                All {PROJECTS.length} works
              </button>
            </div>
          </motion.div>

          {/* Bottom-Right: Editorial Manifesto Quote + Drawn Handwritten Signature */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.54, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xs sm:max-w-[335px]"
          >
            <blockquote className="font-editorial text-base md:text-[1.22rem] leading-[1.35] text-[#F6F1E7]/50 mb-4">
              &ldquo;I help founders who care about the people they serve to{' '}
              <span className="text-[#F6F1E7]">
                build intelligent AI and calm, unforgettable web apps
              </span>
              , not more noise.&rdquo;
            </blockquote>

            <SignatureMark
              className="w-32 md:w-44 h-auto text-[#F6F1E7]"
              accentColor="#D6B37C"
              delay={0.75}
            />
          </motion.div>
        </div>
      </div>

      {/* Fullscreen Motion Showreel Lightbox */}
      <AnimatePresence>
        {reelOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setReelOpen(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8 bg-black/85 backdrop-blur-lg"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Aayush Kumar Motion Showreel"
              className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-[#100E0C] border border-[#D6B37C]/30 shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#D6B37C]/15 text-xs font-mono text-[#F6F1E7]/80">
                <span>Aayush Kumar · Motion Showreel (1080p)</span>
                <button
                  type="button"
                  onClick={() => setReelOpen(false)}
                  aria-label="Close showreel"
                  className="p-1.5 rounded-lg hover:bg-[#211C17] text-[#F6F1E7]/75 hover:text-[#F6F1E7] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <video
                src="/assets/aistudio/Create_smooth_rotating_animation_d47ef0fc_1080p_7d737250.mp4"
                controls
                autoPlay
                loop
                playsInline
                className="w-full max-h-[75vh] object-contain bg-black"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
