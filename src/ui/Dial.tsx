import React, { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from '../lib/motion';
import { GoLink } from './Iris';

const STOPS = [
  { label: 'Start', section: 'top' },
  { label: 'Work', section: 'projects' },
  { label: 'Process', section: 'process' },
  { label: 'Lab', section: 'craft-lab' },
  { label: 'Skills', section: 'skills' },
  { label: 'Services', section: 'services' },
  { label: 'Estimate', section: 'estimator' },
  { label: 'Notes', section: 'notes' },
  { label: 'Contact', section: 'contact' },
];

/** The film's timeline: a small sun travels down the edge of the page, one mark per chapter. */
export const Dial: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    let tops: number[] = [];
    const place = () => {
      // Marks are evenly spaced, so the sun moves by share of the chapter it is in.
      const y = scrollY + innerHeight * 0.4;
      let i = tops.length - 1;
      while (i > 0 && y < tops[i]) i--;
      const share = i < tops.length - 1 ? Math.min(1, Math.max(0, (y - tops[i]) / (tops[i + 1] - tops[i]))) : 0;
      ref.current?.style.setProperty('--at', String((i + share) / (tops.length - 1)));
      ref.current?.classList.toggle('is-out', scrollY > innerHeight * 0.5);
      setAt(i);
    };
    const measure = () => {
      tops = STOPS.map((s) => (document.getElementById(s.section)?.getBoundingClientRect().top ?? 0) + scrollY);
      place();
    };
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: place, onRefresh: measure });
    measure();
    return () => st.kill();
  }, []);
  return (
    <nav ref={ref} className="dial" aria-label="Chapters">
      {STOPS.map((s, i) => (
        <GoLink key={s.section} to={{ page: 'home', section: s.section }} aria-current={i === at ? 'true' : undefined}><span>{s.label}</span></GoLink>
      ))}
      <i aria-hidden="true" />
    </nav>
  );
};
