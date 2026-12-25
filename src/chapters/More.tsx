import React, { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { MORE } from '../data/portfolioData';
import { SCENES } from '../data/scenes';
import { asset, calm } from '../lib/env';
import { Flip, gsap, ScrollTrigger, scrollTo, useReveals, useScene } from '../lib/motion';
import { GoLink } from '../ui/Iris';

// Remembered while the visitor looks at a case, so coming back finds the grid still open.
let dealt = false;

export const More: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(dealt);
  useReveals(ref);
  useScene(ref, () => {
    if (calm() || dealt) return;
    gsap.from('.more-deck', { y: () => innerHeight * 0.2, rotate: -7, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.more-deck', start: 'top bottom', end: 'top 65%', scrub: true } });
  });

  const deal = () => {
    const root = ref.current!;
    const cards = root.querySelectorAll('.more-card');
    const state = calm() ? null : Flip.getState(cards);
    dealt = !open;
    flushSync(() => setOpen(dealt));
    ScrollTrigger.refresh();
    scrollTo('more');
    if (!state) return;
    // Cards leave the layout while they fly, so the deck keeps its new height until they land.
    const deck = root.querySelector<HTMLElement>('.more-deck')!;
    deck.style.height = `${deck.offsetHeight}px`;
    Flip.from(state, { duration: 1.1, ease: 'expo.inOut', stagger: 0.05, absolute: true, onComplete: () => {
      gsap.set(cards, { clearProps: 'transform,position,top,left,width,height,opacity,visibility' });
      deck.style.height = '';
    } });
    if (dealt) gsap.from(root.querySelectorAll('.more-card span'), { autoAlpha: 0, y: 18, duration: 0.6, ease: 'power3.out', stagger: 0.06, delay: 0.95 });
  };

  return (
    <section ref={ref} id="more" className="more" data-tone="dark">
      <h2 data-rise>Five more downstream</h2>
      <div className={`more-deck ${open ? 'is-open' : ''}`} id="more-projects">
        {MORE.map((p, i) => (
          <GoLink
            key={p.id}
            to={{ page: 'work', id: p.id }}
            color={SCENES[p.id].bg}
            className="more-card"
            style={{ '--i': i } as React.CSSProperties}
            tabIndex={open ? undefined : -1}
            aria-hidden={!open}
            onClick={(e) => {
              if (open) return;
              e.preventDefault();
              deal();
            }}
          >
            <img src={asset(p.previewImage!)} alt="" loading="lazy" />
            <span><b>{p.title}</b>{p.tagline}</span>
          </GoLink>
        ))}
      </div>
      <button type="button" className="button" aria-expanded={open} aria-controls="more-projects" onClick={deal}>{open ? 'Show fewer projects' : 'See more projects'}</button>
    </section>
  );
};
