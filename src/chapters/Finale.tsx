import React, { useRef } from 'react';
import { DEVELOPER_PROFILE } from '../data/portfolioData';
import { calm } from '../lib/env';
import { gsap, ScrollTrigger, scrollTo, useScene } from '../lib/motion';
import { ending } from '../lib/ending';

/** The day runs backwards: the sun sets behind the name and becomes its full stop again. */
export const Finale: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, (root) => {
    ScrollTrigger.create({
      trigger: root,
      start: 'top 35%',
      end: 'bottom bottom',
      onUpdate: (st) => (ending.run = st.progress),
      onLeaveBack: () => (ending.run = 0),
    });
    const at = (p: number) => () => root.getBoundingClientRect().top + scrollY + p * (root.offsetHeight - innerHeight);
    gsap.fromTo('.finale-copy', { '--shade': 0 }, { '--shade': 1, ease: 'none', scrollTrigger: { trigger: root, start: at(0.4), end: at(0.8), scrub: true } });
    if (!calm()) gsap.from('.finale-copy > *', { y: 60, autoAlpha: 0, ease: 'none', stagger: 0.25, scrollTrigger: { trigger: root, start: at(0.62), end: at(0.95), scrub: true } });
    return () => {
      ending.run = 0;
    };
  });
  return (
    <section ref={ref} className="finale" data-tone="dark">
      <div className="sticky">
        <p className="flat finale-flat" aria-hidden="true">Aayush.</p>
        <div className="finale-copy">
          <h2>Same time tomorrow?</h2>
          <div className="row">
            <button type="button" className="button" onClick={() => scrollTo('contact')}>Start a project</button>
            <button type="button" className="text-button" onClick={() => scrollTo(0)}>Watch it rise again</button>
          </div>
          <footer>
            <a href={`mailto:${DEVELOPER_PROFILE.email}`}>{DEVELOPER_PROFILE.email}</a>
            <a href={DEVELOPER_PROFILE.githubUrl} target="_blank" rel="noreferrer">GitHub</a>
            <a href={DEVELOPER_PROFILE.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn</a>
            <span>© {new Date().getFullYear()} {DEVELOPER_PROFILE.name}</span>
          </footer>
        </div>
      </div>
    </section>
  );
};
