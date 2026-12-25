import React, { useRef } from 'react';
import { DEVELOPER_PROFILE } from '../data/portfolioData';
import { asset, calm } from '../lib/env';
import { gsap, useReveals, useScene } from '../lib/motion';

const LINE: (string | { img: string })[] = [
  'I build end-to-end systems where backend reasoning', { img: 'happy-ai' },
  'live sensors', { img: 'xtremis' },
  'and responsive interfaces', { img: 'katyuri-jewels' },
  'work seamlessly together.',
];

const CountUp: React.FC<{ value: string }> = ({ value }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [, before, digits, after] = value.match(/^(\D*)(\d+)(.*)$/) ?? ['', '', '0', ''];
  useScene(ref, (el) => {
    if (calm()) return;
    const n = { v: 0 };
    gsap.to(n, {
      v: Number(digits),
      duration: 1.8,
      ease: 'power3.out',
      onUpdate: () => void (el.textContent = `${before}${Math.round(n.v)}${after}`),
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
  return <span ref={ref}>{value}</span>;
};

export const Intro: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref);
  useScene(ref, () => {
    gsap
      .timeline({ scrollTrigger: { trigger: '.intro-line', start: 'top 78%', end: 'bottom 45%', scrub: true } })
      .fromTo('.intro-line > span', { opacity: 0.16 }, { opacity: 1, stagger: 0.5, ease: 'none' })
      .fromTo('.intro-line > i', { width: 0 }, { width: '1.75em', stagger: 4, ease: 'power1.out', duration: 4 }, 2);
  });
  return (
    <section ref={ref} className="intro" data-tone="dark">
      <div className="wrap">
        <p className="intro-line">
          {LINE.map((part, i) =>
            typeof part === 'string'
              ? part.split(' ').map((w, k) => <React.Fragment key={`${i}-${k}`}><span>{w}</span> </React.Fragment>)
              : <React.Fragment key={i}><i><img src={asset(`media/work/${part.img}.webp`)} alt="" /></i> </React.Fragment>,
          )}
        </p>
        <dl className="stats">
          {DEVELOPER_PROFILE.stats.map((s) => (
            <div key={s.label} data-lift>
              <dt>{s.label}</dt>
              <dd><CountUp value={s.value} /></dd>
              <p>{s.detail}</p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
