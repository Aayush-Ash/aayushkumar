import React from 'react';
import { SKILL_GROUPS } from '../data/portfolioData';
import { Cpu, Eye, Code2, Server } from 'lucide-react';
import { Reveal, SpotlightCard } from './MotionPrimitives';

export const SkillsSection: React.FC = () => {
  const groupIcons = [
    <Cpu key="cpu" className="w-5 h-5 text-[#D6B37C] dark:text-[#D6B37C]" />,
    <Eye key="eye" className="w-5 h-5 text-[#D6B37C] dark:text-[#D6B37C]" />,
    <Code2 key="code" className="w-5 h-5 text-[#D6B37C] dark:text-[#D6B37C]" />,
    <Server key="server" className="w-5 h-5 text-[#D6B37C] dark:text-[#D6B37C]" />,
  ];

  return (
    <section
      id="skills"
      className="py-20 md:py-28 border-b border-[#0A0807]/10 dark:border-[#D6B37C]/15 relative"
    >
      <div className="max-w-7xl mx-auto px-6">
        <Reveal>
          <div className="mb-12">
            <p className="text-xs font-mono text-[#D6B37C] dark:text-[#D6B37C] mb-2">
              05. Capabilities & Stack
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#0A0807] dark:text-[#F6F1E7] tracking-tight [text-wrap:balance]">
              Technical Depth Across{' '}
              <em className="italic font-normal text-[#D6B37C] dark:text-[#D6B37C]">
                Every Layer
              </em>
            </h2>
            <p className="text-sm sm:text-base text-[#0A0807]/70 dark:text-[#F6F1E7]/70 mt-2.5 max-w-2xl">
              From stateful LLM reasoning pipelines and real-time computer vision models to 60 FPS interactive 3D interfaces and observable Kubernetes deployments.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SKILL_GROUPS.map((group, gIdx) => (
            <Reveal key={group.name} delay={gIdx * 0.06}>
              <SpotlightCard className="h-full rounded-2xl p-6 bg-[#100E0C] dark:bg-[#100E0C] border border-[#0A0807]/12 dark:border-[#D6B37C]/20 hover:border-[#D6B37C] dark:hover:border-[#D6B37C]">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="p-2.5 rounded-xl bg-[#F6F1E7] dark:bg-[#0B0908] border border-[#0A0807]/10 dark:border-[#D6B37C]/20">
                      {groupIcons[gIdx]}
                    </div>
                    <span className="text-xs font-mono text-[#D6B37C] dark:text-[#D6B37C]">
                      {group.index}
                    </span>
                  </div>

                  <h3 className="font-editorial text-xl font-semibold text-[#0A0807] dark:text-[#F6F1E7] mb-1.5">
                    {group.name}
                  </h3>
                  <p className="text-xs text-[#0A0807]/65 dark:text-[#F6F1E7]/65 mb-5 leading-relaxed">
                    {group.summary}
                  </p>

                  <ul className="space-y-3">
                    {group.skills.map((skill) => (
                      <li
                        key={skill.name}
                        className="text-xs sm:text-sm flex items-baseline justify-between gap-2 pb-2 border-b border-[#0A0807]/8 dark:border-[#D6B37C]/10 last:border-0 last:pb-0"
                      >
                        <span className="font-medium text-[#0A0807] dark:text-[#F6F1E7]">
                          {skill.name}
                        </span>
                        <span className="text-[11px] font-mono text-[#D6B37C] dark:text-[#D6B37C] shrink-0">
                          {skill.level}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
