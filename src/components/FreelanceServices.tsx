import React from 'react';
import { FREELANCE_SERVICES } from '../data/portfolioData';
import { Check, ArrowRight, Clock } from 'lucide-react';
import { Reveal, SpotlightCard } from './MotionPrimitives';

interface FreelanceServicesProps {
  onSelectService: (serviceName: string) => void;
}

export const FreelanceServices: React.FC<FreelanceServicesProps> = ({
  onSelectService,
}) => {
  return (
    <section
      id="services"
      className="py-20 md:py-28 bg-[#070606] border-b border-[#D6B37C]/[0.1] relative"
    >
      <div className="max-w-7xl mx-auto px-6">
        <Reveal>
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono tracking-[0.2em] uppercase text-[#D6B37C] mb-2">
              06. Freelance Commissions
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F6F1E7] tracking-tight [text-wrap:balance]">
              Ways We Can{' '}
              <em className="italic font-normal text-[#D6B37C]">
                Build Together
              </em>
            </h2>
            <p className="text-sm sm:text-base text-[#F6F1E7]/65 mt-2.5">
              Fixed-scope milestones or sprint retainers — direct hands-on engineering with weekly staging builds and a 30-day warranty.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FREELANCE_SERVICES.map((pkg, idx) => (
            <Reveal key={pkg.id} delay={idx * 0.06}>
              <SpotlightCard className="h-full rounded-2xl p-6 sm:p-8 bg-[#100E0C] border border-[#D6B37C]/20 hover:border-[#D6B37C]">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#D6B37C] mb-4">
                    <span>
                      {pkg.index} · {pkg.priceRange}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#F6F1E7]/65">
                      <Clock className="w-3.5 h-3.5 text-[#D6B37C]" />
                      <span>{pkg.turnaround}</span>
                    </span>
                  </div>

                  <h3 className="font-editorial text-2xl font-semibold text-[#F6F1E7] mb-2.5">
                    {pkg.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#F6F1E7]/65 mb-6">
                    {pkg.idealFor}
                  </p>

                  <ul className="space-y-2.5 mb-7">
                    {pkg.deliverables.map((item, dIdx) => (
                      <li
                        key={dIdx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-[#F6F1E7]/85"
                      >
                        <Check className="w-4 h-4 text-[#D6B37C] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 border-t border-[#D6B37C]/15">
                  <button
                    type="button"
                    onClick={() => onSelectService(pkg.title)}
                    className="w-full py-3 px-4 rounded-xl bg-[#1C1814] hover:bg-[#7D5722] text-[#F6F1E7] border border-[#D6B37C]/25 hover:border-[#D6B37C] text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <span>Discuss This Package</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
