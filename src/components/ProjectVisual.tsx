import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ProjectVisualType } from '../data/portfolioData';

interface ProjectVisualProps {
  type: ProjectVisualType;
  previewImage?: string;
  title?: string;
  compact?: boolean;
  fill?: boolean;
  borderless?: boolean;
}

export const ProjectVisual: React.FC<ProjectVisualProps> = ({
  type,
  previewImage,
  title = 'Project preview',
  compact = false,
  fill = false,
  borderless = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const heightClass = fill
    ? 'h-full min-h-[84px]'
    : compact
      ? 'h-40'
      : 'aspect-[16/10]';

  const frameClass = borderless ? '' : 'rounded-xl border border-white/12';

  if (previewImage && !imgFailed) {
    return (
      <div
        className={`relative w-full ${heightClass} ${frameClass} overflow-hidden bg-[#0B0908] select-none`}
      >
        <img
          src={previewImage}
          alt={`${title} live website preview`}
          loading="lazy"
          decoding="async"
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`relative w-full ${heightClass} ${frameClass} overflow-hidden bg-[#0B0908] flex items-center justify-center select-none`}
    >
      {/* Subtle coordinate grid backdrop */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(214,179,124,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(214,179,124,0.06)_1px,transparent_1px)] bg-[size:22px_22px]" />

      {type === 'vision' ? (
        <div className="relative flex items-center justify-center w-full h-full">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(214,179,124,0.24),transparent_65%)]" />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
            className="relative w-24 h-24"
          >
            <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#D6B37C]" />
            <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#D6B37C]" />
            <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#D6B37C]" />
            <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#D6B37C]" />
          </motion.div>
          <motion.div
            animate={{ scale: [1, 1.35, 1], opacity: [0.9, 0.45, 0.9] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="absolute w-3 h-3 rounded-full bg-[#F6F1E7]"
          />
          <span className="absolute bottom-3 text-[10px] font-mono tracking-widest text-[#EEDCC0]">
            XTREMIS · YOLOv8 HUD
          </span>
        </div>
      ) : (
        <div className="relative flex flex-col items-center justify-center gap-2 z-10 px-4 text-center">
          <div className="font-editorial text-xl text-[#F6F1E7]">{title}</div>
          <span className="text-[10px] font-mono text-[#D6B37C]">
            Production Build
          </span>
        </div>
      )}
    </div>
  );
};
