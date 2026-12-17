import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FIELD_NOTES, FieldNote } from '../data/portfolioData';
import { ArrowUpRight, BookOpen, X } from 'lucide-react';
import { Reveal, SpotlightCard } from './MotionPrimitives';

export const FieldNotesSection: React.FC = () => {
  const [activeNote, setActiveNote] = useState<FieldNote | null>(null);

  useEffect(() => {
    if (!activeNote) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveNote(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeNote]);

  return (
    <section
      id="notes"
      className="py-20 md:py-28 bg-[#070606] border-b border-[#D6B37C]/[0.1]"
    >
      <div className="max-w-7xl mx-auto px-6">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-mono tracking-[0.2em] uppercase text-[#D6B37C] mb-2">
                04. Engineering Field Notes
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F6F1E7] tracking-tight [text-wrap:balance]">
                Lessons from{' '}
                <em className="italic font-normal text-[#D6B37C]">
                  Real Builds
                </em>
              </h2>
            </div>
            <p className="text-sm text-[#F6F1E7]/65 max-w-md">
              Short technical essays documenting trade-offs, latency lessons, and UX failures solved in production.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FIELD_NOTES.map((note, idx) => (
            <Reveal key={note.slug} delay={idx * 0.08}>
              <SpotlightCard
                onClick={() => setActiveNote(note)}
                className="h-full rounded-2xl p-6 sm:p-8 bg-[#100E0C] border border-[#D6B37C]/20 hover:border-[#D6B37C] cursor-pointer"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#D6B37C] mb-3">
                    <span>{note.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#EEDCC0]/70">{note.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#EEDCC0]/70">{note.readTime}</span>
                  </div>

                  <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F6F1E7] leading-snug mb-3">
                    {note.title}
                  </h3>

                  <p className="text-sm text-[#F6F1E7]/70 leading-relaxed mb-6">
                    {note.dek}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#D6B37C]/15 flex items-center justify-between text-xs font-semibold text-[#D6B37C]">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Read Field Note</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {activeNote && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveNote(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
          >
            <motion.article
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="note-reader-title"
              className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#100E0C] border border-[#D6B37C]/30 p-6 sm:p-10 shadow-2xl text-[#F6F1E7]"
            >
              <div className="flex items-start justify-between gap-4 pb-6 mb-6 border-b border-[#D6B37C]/15">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#D6B37C] mb-2">
                    <span>{activeNote.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#EEDCC0]/70">{activeNote.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#EEDCC0]/70">{activeNote.readTime}</span>
                  </div>
                  <h2
                    id="note-reader-title"
                    className="font-editorial text-2xl sm:text-4xl font-semibold leading-tight"
                  >
                    {activeNote.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveNote(null)}
                  aria-label="Close essay reader"
                  className="p-2 rounded-xl border border-[#D6B37C]/20 hover:bg-[#1C1814] cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6 text-sm sm:text-base leading-relaxed text-[#F6F1E7]/85">
                {activeNote.sections.map((sec, sIdx) => (
                  <div key={sIdx} className="space-y-3">
                    {sec.heading && (
                      <h3 className="font-editorial text-xl font-semibold text-[#F6F1E7] pt-2">
                        {sec.heading}
                      </h3>
                    )}
                    {sec.paragraphs.map((p, pIdx) => (
                      <p key={pIdx}>{p}</p>
                    ))}
                  </div>
                ))}
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
