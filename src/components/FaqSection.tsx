import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FAQ_ITEMS } from '../data/portfolioData';
import { Plus, Minus } from 'lucide-react';
import { Reveal } from './MotionPrimitives';

export const FaqSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="py-20 md:py-24 bg-[#070606] border-b border-[#D6B37C]/[0.1]"
    >
      <div className="max-w-4xl mx-auto px-6">
        <Reveal>
          <div className="mb-10">
            <p className="text-xs font-mono tracking-[0.2em] uppercase text-[#D6B37C] mb-2">
              08. Frequently Asked Questions
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F6F1E7] tracking-tight [text-wrap:balance]">
              Clarity Before{' '}
              <em className="italic font-normal text-[#D6B37C]">
                Kickoff
              </em>
            </h2>
          </div>
        </Reveal>

        <div className="divide-y divide-[#D6B37C]/15 border-y border-[#D6B37C]/15">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.question} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <div>
                    <span className="text-[11px] font-mono text-[#D6B37C] block mb-1">
                      {item.category}
                    </span>
                    <span className="text-base sm:text-lg font-semibold text-[#F6F1E7] group-hover:text-[#D6B37C] transition-colors">
                      {item.question}
                    </span>
                  </div>
                  <span className="p-2 rounded-lg bg-[#100E0C] border border-[#D6B37C]/20 text-[#D6B37C] shrink-0">
                    {isOpen ? (
                      <Minus className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pt-3 pr-10 text-sm sm:text-base text-[#F6F1E7]/70 leading-relaxed">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
