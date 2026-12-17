import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Project, PROJECTS } from '../data/portfolioData';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Github,
  ExternalLink,
  LayoutGrid,
  Disc,
  ArrowUpRight,
} from 'lucide-react';
import { ProjectVisual } from './ProjectVisual';
import { Reveal, SpotlightCard } from './MotionPrimitives';

interface RevolvingProjectsProps {
  onSelectProject: (project: Project) => void;
}

export const RevolvingProjects: React.FC<RevolvingProjectsProps> = ({
  onSelectProject,
}) => {
  const [activeCategory, setActiveCategory] = useState<
    'all' | 'commerce' | 'brand' | 'ai' | 'interactive'
  >('all');
  const [viewMode, setViewMode] = useState<'revolving' | 'grid'>('revolving');

  const [displayRotation, setDisplayRotation] = useState(0);
  const [isAutoSpinning, setIsAutoSpinning] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [spinSpeed, setSpinSpeed] = useState<number>(0.18);
  const [viewportWidth, setViewportWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );

  const targetRotationRef = useRef(0);
  const currentRotationRef = useRef(0);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const startXRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const filteredProjects =
    activeCategory === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  const numCards = Math.max(filteredProjects.length, 1);
  const angleStep = 360 / numCards;

  // Responsive cylinder radius that scales gracefully with card count & viewport
  const baseRadius = viewportWidth < 640 ? 290 : viewportWidth < 1024 ? 425 : 550;
  const radius =
    numCards <= 3
      ? Math.round(baseRadius * 0.64)
      : numCards <= 5
        ? Math.round(baseRadius * 0.78)
        : baseRadius;

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Reset rotation smoothly when category changes
  useEffect(() => {
    targetRotationRef.current = 0;
    velocityRef.current = 0;
  }, [activeCategory]);

  // Smooth spring + momentum animation loop
  useEffect(() => {
    const tick = () => {
      if (viewMode === 'revolving') {
        if (!isDraggingRef.current) {
          if (Math.abs(velocityRef.current) > 0.01) {
            targetRotationRef.current += velocityRef.current;
            velocityRef.current *= 0.93;
          } else if (isAutoSpinning && !isHovered) {
            targetRotationRef.current -= spinSpeed;
          }
        }

        const diff = targetRotationRef.current - currentRotationRef.current;
        currentRotationRef.current += diff * 0.12;
        setDisplayRotation(currentRotationRef.current);
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isAutoSpinning, isHovered, spinSpeed, viewMode]);

  const stepNext = useCallback(() => {
    velocityRef.current = 0;
    targetRotationRef.current -= angleStep;
  }, [angleStep]);

  const stepPrev = useCallback(() => {
    velocityRef.current = 0;
    targetRotationRef.current += angleStep;
  }, [angleStep]);

  const snapToIndex = (index: number) => {
    velocityRef.current = 0;
    // Choose shortest angular path to desired card
    const desired = -index * angleStep;
    const currentMod = targetRotationRef.current % 360;
    let delta = (desired - currentMod) % 360;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    targetRotationRef.current += delta;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode !== 'revolving') return;
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    velocityRef.current = 0;
    startXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - startXRef.current;
    if (Math.abs(deltaX) > 3) hasDraggedRef.current = true;
    startXRef.current = e.clientX;
    targetRotationRef.current += deltaX * 0.34;
    velocityRef.current = deltaX * 0.25;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (viewMode !== 'revolving') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepPrev();
    }
  };

  // Determine which card is closest to front for active indicator
  const activeFrontIndex = filteredProjects.reduce((bestIdx, _, idx) => {
    const angleA = (((idx * angleStep + displayRotation) % 360) + 360) % 360;
    const distA = Math.min(angleA, 360 - angleA);
    const angleB = (((bestIdx * angleStep + displayRotation) % 360) + 360) % 360;
    const distB = Math.min(angleB, 360 - angleB);
    return distA < distB ? idx : bestIdx;
  }, 0);

  return (
    <section
      id="projects"
      className="py-20 md:py-28 border-b border-[#0A0807]/10 dark:border-[#D6B37C]/15 relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[720px] bg-[#7D5722]/6 rounded-full blur-[150px]"
      />

      <div className="max-w-7xl mx-auto px-6">
        {/* Editorial Chapter Header & Controls */}
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-mono text-[#D6B37C] dark:text-[#D6B37C] mb-2">
                01. Selected Works · 2025 — 2026
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#0A0807] dark:text-[#F6F1E7] [text-wrap:balance]">
                Revolving Project{' '}
                <em className="italic font-normal text-[#D6B37C] dark:text-[#D6B37C]">
                  Archive
                </em>
              </h2>
              <p className="text-sm sm:text-base text-[#0A0807]/70 dark:text-[#F6F1E7]/70 mt-2.5 max-w-xl">
                Drag with inertia, hover to pause, or use arrow keys to revolve the 3D gallery. Click any system to open the full architecture case study.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Category Segmented Filter */}
              <div
                role="tablist"
                aria-label="Filter projects by discipline"
                className="flex items-center gap-1 p-1 bg-[#100E0C] dark:bg-[#100E0C] border border-[#0A0807]/12 dark:border-[#D6B37C]/20 rounded-xl text-xs font-medium"
              >
                {[
                  { id: 'all', label: `All (${PROJECTS.length})` },
                  { id: 'commerce', label: 'Commerce & SaaS' },
                  { id: 'brand', label: 'Brand & Studio' },
                  { id: 'ai', label: 'AI & Vision' },
                  { id: 'interactive', label: 'Interactive 3D' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === cat.id}
                    onClick={() =>
                      setActiveCategory(
                        cat.id as 'all' | 'commerce' | 'brand' | 'ai' | 'interactive'
                      )
                    }
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      activeCategory === cat.id
                        ? 'bg-[#7D5722] text-[#F6F1E7] shadow-sm'
                        : 'text-[#0A0807]/70 dark:text-[#F6F1E7]/70 hover:text-[#0A0807] dark:hover:text-[#F6F1E7]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Revolving vs. Grid Switcher */}
              <div className="flex items-center gap-1 p-1 bg-[#100E0C] dark:bg-[#100E0C] border border-[#0A0807]/12 dark:border-[#D6B37C]/20 rounded-xl text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setViewMode('revolving')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    viewMode === 'revolving'
                      ? 'bg-[#0A0807] dark:bg-[#D6B37C] text-[#F6F1E7] dark:text-[#0B0908] font-semibold'
                      : 'text-[#0A0807]/70 dark:text-[#F6F1E7]/70 hover:text-[#0A0807] dark:hover:text-[#F6F1E7]'
                  }`}
                >
                  <Disc className="w-3.5 h-3.5" />
                  <span>3D Revolving</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    viewMode === 'grid'
                      ? 'bg-[#0A0807] dark:bg-[#D6B37C] text-[#F6F1E7] dark:text-[#0B0908] font-semibold'
                      : 'text-[#0A0807]/70 dark:text-[#F6F1E7]/70 hover:text-[#0A0807] dark:hover:text-[#F6F1E7]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Index Grid</span>
                </button>
              </div>
            </div>
          </div>
        </Reveal>

        {viewMode === 'revolving' ? (
          <div>
            {/* 3D Revolving Turntable Stage */}
            <div
              tabIndex={0}
              onKeyDown={handleKeyDown}
              aria-label="3D revolving project gallery. Use left and right arrow keys or drag horizontally to rotate."
              className="relative w-full h-[530px] sm:h-[560px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none perspective-1600 outline-none focus-visible:ring-2 focus-visible:ring-[#D6B37C] rounded-2xl"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              {/* Subtle orbital floor ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-6 w-[70%] max-w-[680px] h-24 rounded-full border border-[#D6B37C]/20 dark:border-[#D6B37C]/15 [transform:rotateX(78deg)]"
              />

              <div
                className="relative w-full h-full flex items-center justify-center preserve-3d"
                style={{
                  transform: `rotateY(${displayRotation}deg)`,
                }}
              >
                {filteredProjects.map((project, index) => {
                  const itemAngle = index * angleStep;
                  const normalizedAngle =
                    (((itemAngle + displayRotation) % 360) + 360) % 360;
                  const distanceFromFront = Math.min(
                    normalizedAngle,
                    360 - normalizedAngle
                  );

                  const isFront = distanceFromFront < 28;
                  const opacity = Math.max(
                    0.22,
                    1 - (distanceFromFront / 180) * 0.88
                  );
                  const scale = Math.max(
                    0.8,
                    1 - (distanceFromFront / 180) * 0.22
                  );

                  return (
                    <div
                      key={project.id}
                      className="absolute w-[310px] sm:w-[365px] h-[475px] backface-hidden preserve-3d"
                      style={{
                        transform: `rotateY(${itemAngle}deg) translateZ(${radius}px) scale(${scale})`,
                        opacity,
                        zIndex: Math.round(100 - distanceFromFront),
                        pointerEvents: distanceFromFront < 72 ? 'auto' : 'none',
                      }}
                      onClick={() => {
                        if (hasDraggedRef.current) return;
                        if (isFront) {
                          onSelectProject(project);
                        } else {
                          snapToIndex(index);
                        }
                      }}
                    >
                      <article
                        className={`group w-full h-full rounded-2xl p-5 flex flex-col justify-between border transition-all duration-300 bg-[#100E0C] dark:bg-[#100E0C] shadow-2xl ${
                          isFront
                            ? 'border-[#D6B37C] dark:border-[#D6B37C] shadow-[#7D5722]/15 ring-1 ring-[#D6B37C]/25 dark:ring-[#D6B37C]/30'
                            : 'border-[#0A0807]/15 dark:border-[#D6B37C]/20 hover:border-[#D6B37C]/60'
                        }`}
                      >
                        <div>
                          {/* Real Live Website Preview */}
                          <div className="mb-4">
                            <ProjectVisual
                              type={project.visualType}
                              previewImage={project.previewImage}
                              title={project.title}
                              compact
                            />
                          </div>

                          {/* Clean Unboxed Metadata Line */}
                          <div className="flex items-center justify-between text-[11px] font-mono text-[#D6B37C] dark:text-[#D6B37C] mb-1.5">
                            <span>
                              {project.num} · {project.categoryLabel}
                            </span>
                            <span className="tabular-nums">{project.year}</span>
                          </div>

                          <h3 className="font-editorial text-xl font-semibold text-[#0A0807] dark:text-[#F6F1E7] group-hover:text-[#D6B37C] dark:group-hover:text-[#D6B37C] transition-colors leading-snug mb-1.5">
                            {project.title}
                          </h3>

                          <p className="text-xs text-[#0A0807]/75 dark:text-[#F6F1E7]/75 leading-relaxed line-clamp-2">
                            {project.tagline}
                          </p>
                        </div>

                        {/* Metrics Strip */}
                        <div className="py-2.5 my-2 border-y border-[#0A0807]/10 dark:border-[#D6B37C]/15 grid grid-cols-2 gap-2">
                          {project.metrics.slice(0, 2).map((metric) => (
                            <div key={metric.label}>
                              <div className="text-[10px] text-[#0A0807]/55 dark:text-[#F6F1E7]/55">
                                {metric.label}
                              </div>
                              <div className="text-xs font-mono font-semibold text-[#D6B37C] dark:text-[#D6B37C] tabular-nums">
                                {metric.value}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Unboxed Tech & Actions */}
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-[#0A0807]/60 dark:text-[#F6F1E7]/60 mb-3 truncate">
                            {project.techStack.slice(0, 3).join(' · ')}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectProject(project);
                              }}
                              className="flex-1 py-2 px-3 text-xs font-semibold text-[#F6F1E7] bg-[#7D5722] hover:bg-[#966A2B] rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <span>Inspect Case Study</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>

                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                aria-label={`Visit ${project.title} live site`}
                                className="p-2 text-[#D6B37C] hover:text-[#F6F1E7] hover:bg-[#7D5722]/30 rounded-lg border border-[#D6B37C]/35 transition-colors"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}

                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`View ${project.title} on GitHub`}
                              className="p-2 text-[#0A0807]/70 dark:text-[#F6F1E7]/75 hover:text-[#D6B37C] dark:hover:text-[#D6B37C] rounded-lg border border-[#0A0807]/15 dark:border-[#D6B37C]/25 transition-colors"
                            >
                              <Github className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Revolving Controls Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#100E0C] dark:bg-[#100E0C] border border-[#0A0807]/12 dark:border-[#D6B37C]/20">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={stepPrev}
                  aria-label="Previous project"
                  className="p-2 text-[#0A0807] dark:text-[#F6F1E7] hover:bg-[#0A0807]/5 dark:hover:bg-[#1C1814] rounded-lg border border-[#0A0807]/15 dark:border-[#D6B37C]/25 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={stepNext}
                  aria-label="Next project"
                  className="p-2 text-[#0A0807] dark:text-[#F6F1E7] hover:bg-[#0A0807]/5 dark:hover:bg-[#1C1814] rounded-lg border border-[#0A0807]/15 dark:border-[#D6B37C]/25 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsAutoSpinning((s) => !s)}
                  className="px-3 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 bg-[#0A0807]/5 dark:bg-[#1C1814] text-[#0A0807] dark:text-[#D6B37C] border border-[#0A0807]/12 dark:border-[#D6B37C]/25 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isAutoSpinning ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                  <span>{isAutoSpinning ? 'Auto-Revolving' : 'Paused'}</span>
                </button>
              </div>

              {/* Project Index Selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-lg py-1">
                {filteredProjects.map((proj, idx) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => snapToIndex(idx)}
                    className={`px-2.5 py-1 text-[11px] font-mono rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                      activeFrontIndex === idx
                        ? 'bg-[#7D5722] text-[#F6F1E7] border-[#D6B37C]'
                        : 'bg-transparent text-[#0A0807]/70 dark:text-[#F6F1E7]/65 border-[#0A0807]/15 dark:border-[#D6B37C]/20 hover:border-[#D6B37C]'
                    }`}
                  >
                    {proj.num} {proj.title.split('—')[0].trim()}
                  </button>
                ))}
              </div>

              {/* Orbit Speed Selector */}
              <div className="flex items-center gap-1.5 text-xs font-mono text-[#0A0807]/70 dark:text-[#F6F1E7]/70">
                <span>Orbit:</span>
                {[
                  { label: '0.5x', val: 0.09 },
                  { label: '1x', val: 0.18 },
                  { label: '2x', val: 0.36 },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setSpinSpeed(opt.val)}
                    className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                      spinSpeed === opt.val
                        ? 'bg-[#7D5722] text-[#F6F1E7]'
                        : 'hover:bg-[#0A0807]/5 dark:hover:bg-[#1C1814]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Editorial Bento Grid View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <SpotlightCard
                key={project.id}
                onClick={() => onSelectProject(project)}
                className="rounded-2xl p-6 bg-[#100E0C] dark:bg-[#100E0C] border border-[#0A0807]/12 dark:border-[#D6B37C]/20 hover:border-[#D6B37C] dark:hover:border-[#D6B37C] shadow-sm cursor-pointer"
              >
                <div>
                  <div className="mb-5">
                    <ProjectVisual
                      type={project.visualType}
                      previewImage={project.previewImage}
                      title={project.title}
                      compact
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-mono text-[#D6B37C] dark:text-[#D6B37C] mb-2">
                    <span>
                      {project.num} · {project.categoryLabel}
                    </span>
                    <span className="tabular-nums">{project.year}</span>
                  </div>

                  <h3 className="font-editorial text-2xl font-semibold text-[#0A0807] dark:text-[#F6F1E7] mb-2 leading-snug">
                    {project.title}
                  </h3>

                  <p className="text-sm text-[#0A0807]/75 dark:text-[#F6F1E7]/75 leading-relaxed mb-4">
                    {project.description}
                  </p>
                </div>

                <div>
                  <div className="py-3 border-y border-[#0A0807]/10 dark:border-[#D6B37C]/15 grid grid-cols-2 gap-3 mb-4">
                    {project.metrics.slice(0, 2).map((m) => (
                      <div key={m.label}>
                        <div className="text-[11px] text-[#0A0807]/55 dark:text-[#F6F1E7]/55">
                          {m.label}
                        </div>
                        <div className="text-sm font-mono font-semibold text-[#D6B37C] dark:text-[#D6B37C] tabular-nums">
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#D6B37C] inline-flex items-center gap-1">
                      <span>Read Case Study</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>

                    <div className="flex items-center gap-2">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Open ${project.title} live deployment`}
                          className="p-1.5 text-[#0A0807]/70 dark:text-[#F6F1E7]/75 hover:text-[#D6B37C] dark:hover:text-[#D6B37C]"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`View ${project.title} GitHub repo`}
                        className="p-1.5 text-[#0A0807]/70 dark:text-[#F6F1E7]/75 hover:text-[#D6B37C] dark:hover:text-[#D6B37C]"
                      >
                        <Github className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
