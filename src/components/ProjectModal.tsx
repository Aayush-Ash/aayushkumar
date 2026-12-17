import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Project } from '../data/portfolioData';
import {
  X,
  ExternalLink,
  Github,
  CheckCircle2,
  ArrowRight,
  Monitor,
  Globe,
} from 'lucide-react';
import { ProjectVisual } from './ProjectVisual';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  onInitiateInquiry: (projectName: string) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onInitiateInquiry,
}) => {
  const [previewMode, setPreviewMode] = useState<'screenshot' | 'live'>(
    'screenshot'
  );

  useEffect(() => {
    setPreviewMode('screenshot');
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  const canEmbedLive = Boolean(project?.liveUrl && project?.embeddable);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#100E0C] border border-[#D6B37C]/30 rounded-2xl p-6 sm:p-8 shadow-2xl text-[#F6F1E7]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-6 pb-5 border-b border-[#D6B37C]/18">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#D6B37C] mb-1.5">
                  <span>{project.num}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{project.year}</span>
                </div>
                <h2
                  id="case-study-title"
                  className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F6F1E7]"
                >
                  {project.title}
                </h2>
                <p className="text-sm text-[#F6F1E7]/70 mt-1">{project.role}</p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="p-2 text-[#F6F1E7]/70 hover:text-[#F6F1E7] hover:bg-[#1C1814] rounded-xl border border-[#D6B37C]/25 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Real Preview / Interactive Live Site Toggle */}
              <div>
                {canEmbedLive && (
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0B0908] border border-[#D6B37C]/20 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => setPreviewMode('screenshot')}
                        className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          previewMode === 'screenshot'
                            ? 'bg-[#7D5722] text-[#F6F1E7]'
                            : 'text-[#F6F1E7]/65 hover:text-[#F6F1E7]'
                        }`}
                      >
                        <Monitor className="w-3.5 h-3.5" />
                        <span>Real Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewMode('live')}
                        className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          previewMode === 'live'
                            ? 'bg-[#7D5722] text-[#F6F1E7]'
                            : 'text-[#F6F1E7]/65 hover:text-[#F6F1E7]'
                        }`}
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Interactive Live Site</span>
                      </button>
                    </div>

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-mono text-[#D6B37C] hover:text-[#EEDCC0] inline-flex items-center gap-1.5 transition-colors"
                      >
                        <span className="truncate max-w-[200px] sm:max-w-none">
                          {project.liveUrl.replace('https://', '')}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    )}
                  </div>
                )}

                {previewMode === 'live' && canEmbedLive && project.liveUrl ? (
                  <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-[#D6B37C]/35 bg-[#0B0908]">
                    <iframe
                      src={project.liveUrl}
                      title={`${project.title} interactive live preview`}
                      className="w-full h-full border-0 bg-white"
                      loading="lazy"
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                    />
                  </div>
                ) : (
                  <ProjectVisual
                    type={project.visualType}
                    previewImage={project.previewImage}
                    title={project.title}
                  />
                )}
              </div>

              <div>
                <h3 className="text-xs font-mono text-[#D6B37C] mb-2">
                  Overview
                </h3>
                <p className="text-sm sm:text-base text-[#F6F1E7]/85 leading-relaxed">
                  {project.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#0B0908] border border-[#D6B37C]/15">
                  <div className="text-xs font-mono text-[#D6B37C] mb-1.5">
                    01. Problem
                  </div>
                  <p className="text-xs sm:text-sm text-[#F6F1E7]/78 leading-relaxed">
                    {project.problem}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0B0908] border border-[#D6B37C]/15">
                  <div className="text-xs font-mono text-[#D6B37C] mb-1.5">
                    02. Architecture &amp; Solution
                  </div>
                  <p className="text-xs sm:text-sm text-[#F6F1E7]/78 leading-relaxed">
                    {project.solution}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-mono text-[#D6B37C] mb-3">
                  Key Metrics
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {project.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="p-3.5 rounded-xl bg-[#0B0908] border border-[#D6B37C]/15"
                    >
                      <div className="text-[11px] text-[#F6F1E7]/60">
                        {m.label}
                      </div>
                      <div className="text-base sm:text-lg font-bold font-mono text-[#D6B37C] tabular-nums mt-0.5">
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-mono text-[#D6B37C] mb-3">
                  Architectural Highlights
                </h3>
                <ul className="space-y-2.5">
                  {project.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#F6F1E7]/85"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#D6B37C] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-[#D6B37C]/12">
                <div className="text-xs font-mono text-[#F6F1E7]/60">
                  Stack: {project.techStack.join(' · ')}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="mt-8 pt-6 border-t border-[#D6B37C]/18 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 rounded-xl border border-[#D6B37C]/25 hover:border-[#D6B37C] bg-[#0B0908] text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Github className="w-4 h-4" />
                  <span>Source on GitHub</span>
                </a>

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2.5 rounded-xl border border-[#D6B37C]/35 hover:border-[#D6B37C] bg-[#0B0908] text-xs font-medium text-[#D6B37C] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Live App</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onInitiateInquiry(project.title);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#7D5722] hover:bg-[#966A2B] text-xs font-semibold text-[#F6F1E7] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Commission Similar Build</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
