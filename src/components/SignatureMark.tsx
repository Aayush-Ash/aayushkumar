import React from 'react';
import { motion } from 'motion/react';

interface SignatureMarkProps {
  className?: string;
  accentColor?: string;
  delay?: number;
}

export const SignatureMark: React.FC<SignatureMarkProps> = ({
  className = 'w-36 sm:w-44 h-auto text-[#F6F1E7]',
  accentColor = '#D6B37C',
  delay = 0.4,
}) => {
  return (
    <svg
      viewBox="0 0 210 56"
      fill="none"
      aria-label="Aayush handwritten signature"
      className={className}
    >
      <motion.path
        d="M14 44 C22 24, 34 9, 41 11 C46 13, 39 36, 44 41 C49 45, 58 29, 64 29 C69 29, 63 40, 70 40 C76 40, 82 28, 88 28 C92 28, 88 45, 83 50 C79 54, 75 49, 86 39 C97 29, 104 27, 108 33 C112 39, 118 39, 123 31 C128 24, 132 39, 139 37 C146 35, 152 24, 158 14 C162 8, 153 38, 156 40 C161 43, 171 27, 178 30 C184 33, 183 41, 196 36"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0.25 }}
        whileInView={{ pathLength: 1, opacity: 0.95 }}
        viewport={{ once: true }}
        transition={{ duration: 1.45, delay, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.path
        d="M19 31 C34 27, 46 26, 56 26"
        stroke={accentColor}
        strokeWidth="1.8"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 0.95 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: delay + 1.0, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  );
};
