import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { DEVELOPER_PROFILE, JOURNEY_STEPS } from '../data/portfolioData';
import { Github, Linkedin, MapPin, GraduationCap } from 'lucide-react';
import { Reveal } from './MotionPrimitives';

export const AboutJourneySection: React.FC = () => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 80%', 'end 60%'],
  });
  const lineScale = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });

  return (
    <section
      id="about"
      className="py-20 md:py-28 bg-[#070606] border-b border-[#D6B37C]/[0.1] relative"
    >
      <div className="max-w-7xl mx-auto px-6">
        <Reveal>
          <div className="mb-12">
            <p className="text-xs font-mono tracking-[0.2em] uppercase text-[#D6B37C] mb-2">
              03. Biography & Engineering Path
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F6F1E7] tracking-tight [text-wrap:balance]">
              The Developer{' '}
              <em className="italic font-normal text-[#D6B37C]">
                Behind The Work
              </em>
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <Reveal className="lg:col-span-5 space-y-6">
            <div className="p-6 sm:p-8 rounded-2xl bg-[#100E0C] border border-[#D6B37C]/20 space-y-5">
              <h3 className="font-editorial text-2xl sm:text-3xl text-[#F6F1E7] leading-snug">
                Agentic AI, computer vision &amp; full-stack{' '}
                <em className="italic font-normal text-[#D6B37C]">
                  execution.
                </em>
              </h3>

              <p className="text-sm sm:text-base text-[#F6F1E7]/80 leading-relaxed">
                {DEVELOPER_PROFILE.bio}
              </p>

              <p className="text-sm text-[#F6F1E7]/60 leading-relaxed">
                {DEVELOPER_PROFILE.bioSecondary}
              </p>

              <div className="pt-4 border-t border-[#D6B37C]/15 space-y-2.5 text-xs font-mono text-[#F6F1E7]/75">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#D6B37C]" />
                  <span>{DEVELOPER_PROFILE.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-3.5 h-3.5 text-[#D6B37C]" />
                  <span>B.Tech CSE · Lovely Professional University (2022 — Present)</span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href={DEVELOPER_PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-[#070606] border border-[#D6B37C]/20 hover:border-[#D6B37C] text-xs font-medium text-[#F6F1E7] inline-flex items-center gap-2 transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub</span>
                </a>
                <a
                  href={DEVELOPER_PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-[#070606] border border-[#D6B37C]/20 hover:border-[#D6B37C] text-xs font-medium text-[#F6F1E7] inline-flex items-center gap-2 transition-colors"
                >
                  <Linkedin className="w-4 h-4 text-[#D6B37C]" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-7">
            <p className="text-sm text-[#F6F1E7]/65 mb-8 max-w-xl">
              Four foundations — spanning university systems engineering, Incubr Tech studio builds, production Gemini AI cores, and Razorpay commerce storefronts.
            </p>

            <div ref={timelineRef} className="relative pl-8 sm:pl-10">
              <div
                aria-hidden="true"
                className="absolute left-[7px] top-2 bottom-2 w-[1.5px] bg-[#D6B37C]/15"
              />
              <motion.div
                aria-hidden="true"
                style={{ scaleY: lineScale }}
                className="absolute left-[7px] top-2 bottom-2 w-[1.5px] origin-top bg-gradient-to-b from-[#7D5722] to-[#D6B37C]"
              />

              <div className="space-y-8">
                {JOURNEY_STEPS.map((step, idx) => (
                  <Reveal key={step.title} delay={idx * 0.07}>
                    <div className="group relative p-5 rounded-2xl bg-[#100E0C] border border-[#D6B37C]/15 hover:border-[#D6B37C]/60 transition-all duration-200 hover:translate-x-1">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[33px] sm:-left-[41px] top-6 w-3 h-3 rounded-full bg-[#D6B37C] ring-4 ring-[#070606] transition-transform duration-200 group-hover:scale-125"
                      />

                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#D6B37C] mb-1.5">
                        <span>{step.period}</span>
                        <span aria-hidden="true">·</span>
                        <span>{step.org}</span>
                        {step.location && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#EEDCC0]/60">{step.location}</span>
                          </>
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-[#F6F1E7] group-hover:text-[#D6B37C] transition-colors mb-1.5">
                        {step.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-[#F6F1E7]/70 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
