import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Project, PROJECTS } from '../data/portfolioData';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from './MotionPrimitives';

interface HowWeWorkSectionProps {
  onSelectProject: (project: Project) => void;
}

const PROCESS_ROWS = [
  {
    num: '01.',
    title: 'Mapping Brand, Routing & Architecture',
    description:
      'We begin by clarifying your positioning, user flows, technical SEO, and edge architecture — whether launching a flagship studio subpath like incubr.com/build or a clinical wellness platform.',
    projectId: 'incubr-build',
    reverse: false,
  },
  {
    num: '02.',
    title: 'Shaping Audio-Reactive AI & 3D Craft',
    description:
      'From Three.js neural voice cores powered by secure server-side Gemini proxies to real-time YOLOv8 reticles and tactile 3D keyboards, every motion curve is tuned frame-by-frame.',
    projectId: 'happy-ai',
    reverse: true,
  },
  {
    num: '03.',
    title: 'Shipping Payments, SEO & Clean Handover',
    description:
      'Production TypeScript, server-verified Razorpay checkout endpoints, legal & FAQ trust layers, analytics, and complete handover guides so your team launches without friction.',
    projectId: 'mugwort',
    reverse: false,
  },
];

interface ParallaxShowcaseCardProps {
  project: Project;
  onSelectProject: (project: Project) => void;
}

const ParallaxShowcaseCard: React.FC<ParallaxShowcaseCardProps> = ({
  project,
  onSelectProject,
}) => {
  const cardRef = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });

  // Subtle vertical parallax glide matching the dark-portfolio process showcase (00:06)
  const imageY = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);

  return (
    <motion.button
      ref={cardRef}
      type="button"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => onSelectProject(project)}
      className="group relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-[#100E0C] border border-white/10 hover:border-[#D6B37C]/60 shadow-[0_28px_72px_rgba(0,0,0,0.75)] cursor-pointer block text-left"
    >
      <motion.div style={{ y: imageY }} className="w-full h-full scale-[1.12]">
        <img
          src={project.previewImage}
          alt={`${project.title} live website preview`}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </motion.div>

      {/* Subtle corner action cue like reference 00:06 */}
      <span
        aria-hidden="true"
        className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#070606]/75 backdrop-blur-md border border-white/15 text-[#F6F1E7] group-hover:bg-[#F6F1E7] group-hover:text-[#070606] flex items-center justify-center transition-colors duration-200"
      >
        <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>

      {/* Quiet bottom hover veil showing live project title */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#070606]/90 via-[#070606]/45 to-transparent opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono text-[#D6B37C] mb-0.5">
            {project.num} · {project.categoryLabel}
          </div>
          <div className="font-editorial text-lg font-medium text-[#F6F1E7]">
            {project.title}
          </div>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-[#F6F1E7] text-[#070606] text-[11px] font-semibold whitespace-nowrap">
          View Case Study
        </span>
      </div>
    </motion.button>
  );
};

export const HowWeWorkSection: React.FC<HowWeWorkSectionProps> = ({
  onSelectProject,
}) => {
  return (
    <section
      id="process"
      className="py-20 md:py-28 bg-[#070606] border-b border-[#D6B37C]/[0.1]"
    >
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
        {/* Horizontal Rule Kicker */}
        <div className="flex items-center gap-5 mb-14 md:mb-20">
          <div className="flex items-center gap-2 text-xs font-mono tracking-[0.2em] text-[#D6B37C] uppercase whitespace-nowrap shrink-0">
            <span
              className="w-1.5 h-1.5 rounded-full bg-[#D6B37C]"
              aria-hidden="true"
            />
            <span>How We Work</span>
          </div>
          <div className="h-[1px] flex-1 bg-[#D6B37C]/15" />
        </div>

        {/* Alternating Editorial Process Rows with Full-Bleed Real Previews */}
        <div className="divide-y divide-[#D6B37C]/[0.1]">
          {PROCESS_ROWS.map((row) => {
            const linkedProject =
              PROJECTS.find((p) => p.id === row.projectId) || PROJECTS[0];

            return (
              <div
                key={row.num}
                className="py-14 md:py-20 first:pt-0 last:pb-0 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
              >
                {/* Full-Bleed Real Preview Column with Scroll Parallax */}
                <Reveal
                  delay={0.05}
                  className={`lg:col-span-6 ${
                    row.reverse ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <ParallaxShowcaseCard
                    project={linkedProject}
                    onSelectProject={onSelectProject}
                  />
                </Reveal>

                {/* Oversized Serif Numeral & Editorial Prose Column */}
                <Reveal
                  delay={0.14}
                  className={`lg:col-span-6 ${
                    row.reverse ? 'lg:order-1 lg:pr-8' : 'lg:order-2 lg:pl-8'
                  }`}
                >
                  <div className="font-editorial text-6xl sm:text-7xl lg:text-[5.25rem] font-normal text-[#D6B37C] leading-none mb-5 tabular-nums">
                    {row.num}
                  </div>

                  <h3 className="font-editorial text-3xl sm:text-4xl lg:text-[2.65rem] font-medium text-[#F6F1E7] leading-[1.12] tracking-[-0.02em] mb-5 max-w-md [text-wrap:balance]">
                    {row.title}
                  </h3>

                  <p className="text-sm sm:text-base text-[#F6F1E7]/65 leading-relaxed max-w-md">
                    {row.description}
                  </p>

                  <div className="mt-6 pt-5 border-t border-[#D6B37C]/[0.1] max-w-md flex items-center justify-between gap-4 text-xs font-mono text-[#F6F1E7]/50">
                    <span>Reference Build: {linkedProject.title}</span>
                    <div className="flex items-center gap-4 shrink-0">
                      {linkedProject.liveUrl && (
                        <a
                          href={linkedProject.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#F6F1E7]/80 hover:text-[#D6B37C] transition-colors inline-flex items-center gap-1"
                        >
                          <span>Live Site</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onSelectProject(linkedProject)}
                        className="text-[#D6B37C] hover:text-[#EEDCC0] transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </Reveal>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
