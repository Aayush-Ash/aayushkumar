import React, { useRef, useState } from 'react';
import { SKILL_GROUPS } from '../data/portfolioData';
import { calm } from '../lib/env';
import { gsap, ScrollTrigger, useScene } from '../lib/motion';
import { Morph } from '../three/Morph';
import { safely } from '../three/Stage';

export const Skills: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useScene(ref, (root) => {
    const morph = safely(() => new Morph(host.current!));
    ScrollTrigger.create({
      trigger: root,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: ({ progress }) => {
        const raw = Math.min(3, Math.max(0, progress * 4 - 0.5));
        if (morph) morph.value = raw;
        setIndex(Math.round(raw));
      },
    });
    return () => morph?.dispose();
  });
  useScene(
    ref,
    () => {
      if (!calm()) gsap.from('.skill-panel > *, .skill-panel li', { x: -50, autoAlpha: 0, duration: 0.7, ease: 'expo.out', stagger: 0.045 });
    },
    [index],
  );

  const group = SKILL_GROUPS[index];
  return (
    <section ref={ref} id="skills" className="skills" data-tone="light">
      <div className="sticky">
        <div ref={host} className="skills-stage" />
        <div className="wrap skills-copy">
          <h2>What I work with</h2>
          <div className="skill-panel" key={group.name} aria-live="polite">
            <h3>{group.name}</h3>
            <p>{group.summary}</p>
            <ul>{group.skills.map((s) => <li key={s.name}><span>{s.name}</span><span>{s.level}</span></li>)}</ul>
          </div>
          <div className="ticks" aria-hidden="true">{SKILL_GROUPS.map((g, i) => <i key={g.name} className={i <= index ? 'on' : ''} />)}</div>
        </div>
      </div>
    </section>
  );
};
