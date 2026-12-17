import React from 'react';
import { DEVELOPER_PROFILE } from '../data/portfolioData';
import { ArrowUp } from 'lucide-react';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="py-10 border-t border-[#D6B37C]/[0.1] bg-[#070606] text-[#F6F1E7]/65 text-xs">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="text-center sm:text-left">
          <div className="font-editorial text-lg font-bold text-[#F6F1E7]">
            Aayush<span className="text-[#D6B37C]">.</span>
          </div>
          <div className="font-mono text-[11px] text-[#F6F1E7]/45 mt-0.5">
            {DEVELOPER_PROFILE.name} · Amritsar, India · © 2026
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 font-medium">
          <a
            href={DEVELOPER_PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#D6B37C] transition-colors whitespace-nowrap"
          >
            GitHub
          </a>
          <a
            href={DEVELOPER_PROFILE.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#D6B37C] transition-colors whitespace-nowrap"
          >
            LinkedIn
          </a>
          <a
            href={`mailto:${DEVELOPER_PROFILE.email}`}
            className="hover:text-[#D6B37C] transition-colors whitespace-nowrap"
          >
            Email
          </a>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#100E0C] border border-[#D6B37C]/25 text-[#D6B37C] hover:border-[#D6B37C] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
