import React, { useRef } from 'react';
import { FREELANCE_SERVICES } from '../data/portfolioData';
import { gsap, ScrollTrigger, scrollTo, useReveals, useScene } from '../lib/motion';
import { setInquiry } from '../lib/inquiry';
import { safely } from '../three/Stage';
import { Showcase } from '../three/Showcase';

export const Services: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  useReveals(ref);
  useScene(ref, () => {
    const cards = gsap.utils.toArray<HTMLElement>('.service');
    const show = safely(() => new Showcase(host.current!, ['luxury', 'hologram', 'crm', 'vision']));
    const place = () => {
      if (!show) return;
      // Follows the cards themselves, whatever their height on this screen.
      const tops = cards.map((c) => 1 - c.getBoundingClientRect().top / innerHeight);
      // Each object hangs in the free corner beside its card's price, so it never covers the numbers.
      const stage = host.current!.getBoundingClientRect();
      show.spots = cards.map((card) => {
        const box = card.firstElementChild!.getBoundingClientRect();
        const price = card.querySelector('.price')!.getBoundingClientRect();
        const tall = innerWidth <= 860;
        const button = card.querySelector('.button')!.getBoundingClientRect();
        const left = (tall ? Math.max(price.right, button.right) : price.right) + 8;
        const right = box.right + (tall ? 6 : (innerWidth - box.right) * 0.55);
        const room = tall ? Infinity : (card.querySelector('ul')!.getBoundingClientRect().top - box.top) / 2.1;
        const reach = Math.min((right - left) / 2, innerHeight * 0.17, room) * (tall ? 0.84 : 1);
        const y = tall ? (button.top + price.bottom) / 2 + 6 : box.top + reach * 0.86;
        return { x: ((left + right) / 2 / stage.width) * 2 - 1, y: 1 - ((y - stage.top) / stage.height) * 2, reach: reach / (stage.width / 2) };
      });
      show.value = tops.slice(1).reduce((sum, t) => sum + Math.min(1, Math.max(0, t)), 0);
      const end = cards.at(-1)!.getBoundingClientRect().bottom / innerHeight;
      show.show = Math.min(1, Math.max(0, tops[0] * 1.6 - 0.5)) * Math.min(1, Math.max(0, end * 2.2 - 1));
    };
    ScrollTrigger.create({ trigger: '.service-deck', start: 'top bottom', end: 'bottom top', onUpdate: place, onRefresh: place });
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      gsap.to(card.firstElementChild, {
        scale: 0.9, rotate: i % 2 ? 1.6 : -1.6, yPercent: -3, ease: 'none',
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 12%', scrub: true },
      });
    });
    return () => show?.dispose();
  });
  return (
    <section ref={ref} id="services" className="services" data-tone="light">
      <div className="wrap"><h2 data-rise>Ways we can build together</h2>
        <p className="under" data-lift>Fixed-scope milestones or sprint retainers. You work with me directly, see a staging build every week, and get a 30-day warranty.</p></div>
      <div className="service-deck">
      <div ref={host} className="service-stage" aria-hidden="true" />
      {FREELANCE_SERVICES.map((s) => (
        <div className="service" key={s.id}>
          <article>
            <div>
              <h3>{s.title}</h3>
              <p>{s.idealFor}</p>
              <button type="button" className="button" onClick={() => { setInquiry(s.title); scrollTo('contact'); }}>Discuss this</button>
            </div>
            <div>
              <p className="price">{s.priceRange.replace(' — ', ' to ')}</p>
              <p className="weeks">{s.turnaround.replace(' — ', ' to ').toLowerCase()}</p>
              <ul>{s.deliverables.map((d) => <li key={d}>{d}</li>)}</ul>
            </div>
          </article>
        </div>
      ))}
      </div>
    </section>
  );
};
