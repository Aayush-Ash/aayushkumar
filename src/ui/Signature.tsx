import React, { useRef } from 'react';
import { gsap, useScene } from '../lib/motion';
import { calm } from '../lib/env';

export const Signature: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
  const ref = useRef<HTMLDivElement>(null);
  useScene(ref, (root) => {
    if (calm()) return;
    gsap.from(root.querySelectorAll('path'), {
      strokeDashoffset: 1,
      duration: 1.6,
      delay,
      stagger: 1.1,
      ease: 'power2.inOut',
      scrollTrigger: { trigger: root, start: 'top 95%', once: true },
    });
  });
  return (
    <div ref={ref} className="signature">
      <svg viewBox="0 0 210 56" fill="none" role="img" aria-label="Aayush, signed" strokeLinecap="round" strokeLinejoin="round">
        <path pathLength={1} strokeWidth="2.2" d="M14 44 C22 24, 34 9, 41 11 C46 13, 39 36, 44 41 C49 45, 58 29, 64 29 C69 29, 63 40, 70 40 C76 40, 82 28, 88 28 C92 28, 88 45, 83 50 C79 54, 75 49, 86 39 C97 29, 104 27, 108 33 C112 39, 118 39, 123 31 C128 24, 132 39, 139 37 C146 35, 152 24, 158 14 C162 8, 153 38, 156 40 C161 43, 171 27, 178 30 C184 33, 183 41, 196 36" />
        <path pathLength={1} strokeWidth="2" d="M19 31 C34 27, 46 26, 56 26" />
      </svg>
    </div>
  );
};
