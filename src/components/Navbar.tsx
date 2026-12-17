import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Magnetic } from './MotionPrimitives';

interface NavbarProps {
  onStartProject: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onStartProject }) => {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-[#070606]/82 border-b border-[#D6B37C]/[0.1]">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Editorial Serif Wordmark */}
        <a
          href="#"
          className="font-editorial text-2xl font-bold tracking-tight text-[#F6F1E7] hover:text-[#EEDCC0] transition-colors whitespace-nowrap shrink-0"
        >
          Aayush<span className="text-[#D6B37C]">.</span>
        </a>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#F6F1E7]/70"
        >
          {[
            { label: 'Process', href: '#process' },
            { label: 'Works', href: '#projects' },
            { label: 'Craft Lab', href: '#craft-lab' },
            { label: 'Skills', href: '#skills' },
            { label: 'Estimate', href: '#estimator' },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-[#F6F1E7] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#D6B37C] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <Magnetic strength={0.18}>
            <button
              type="button"
              onClick={onStartProject}
              className="group pl-1.5 pr-4 py-1.5 text-xs font-semibold text-[#070606] bg-[#F6F1E7] hover:bg-[#D6B37C] rounded-full transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-2.5 shadow-sm"
            >
              <span className="w-6 h-6 rounded-full bg-[#0A0807] text-[#EEDCC0] flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <span>Begin a project</span>
            </button>
          </Magnetic>
        </div>
      </div>
    </header>
  );
};
