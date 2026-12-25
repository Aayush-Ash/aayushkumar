import React, { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS, FIELD_NOTES } from '../data/portfolioData';
import { asset } from '../lib/env';
import { gsap, useReveals, useScene } from '../lib/motion';
import { GoLink } from '../ui/Iris';

export const NOTE_IMAGE: Record<string, string> = {
  'building-a-helmet-hud-with-yolov8': 'media/work/xtremis.webp',
  'realtime-audio-synthesis-in-sakurakeys': 'media/work/sakurakeys.webp',
};

export const Notes: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref);
  useScene(ref, () => {
    gsap.utils.toArray<HTMLElement>('.note-row').forEach((row, i) => {
      const side = i % 2 ? -1 : 1;
      const at = { trigger: row, start: 'top bottom', end: 'top 25%', scrub: true };
      gsap.fromTo(row.querySelector('.note-pic'), { rotateY: side * -46, rotateX: 14, scale: 0.72 }, { rotateY: side * -7, rotateX: 0, scale: 1, ease: 'none', scrollTrigger: at });
      gsap.fromTo(row.querySelector('img'), { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });
  return (
    <section ref={ref} id="notes" className="notes" data-tone="light">
      <div className="wrap">
        <h2 data-rise>Lessons from real builds</h2>
        {FIELD_NOTES.map((n) => (
          <GoLink key={n.slug} to={{ page: 'note', id: n.slug }} color="#f6b375" className="note-row">
            <span className="note-pic"><img src={asset(NOTE_IMAGE[n.slug])} alt="" loading="lazy" /></span>
            <span className="note-text">
              <b>{n.title}</b>
              <span>{n.dek}</span>
              <small>{n.topic}, {n.date}, {n.readTime}</small>
            </span>
          </GoLink>
        ))}
      </div>
    </section>
  );
};

export const Faq: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  useReveals(ref);
  return (
    <section ref={ref} id="faq" className="faq" data-tone="light">
      <div className="wrap">
        <h2 data-rise>Before we start</h2>
        <div className="faq-list">
          {FAQ_ITEMS.map((f, i) => (
            <div key={f.question} className={`qa ${open === i ? 'open' : ''}`}>
              <h3>
                <button type="button" id={`q${i}`} aria-expanded={open === i} aria-controls={`a${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                  {f.question}<Plus aria-hidden="true" />
                </button>
              </h3>
              <div id={`a${i}`} role="region" aria-labelledby={`q${i}`} className="answer">
                <div inert={open !== i}><p>{f.answer}</p></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
