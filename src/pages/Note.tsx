import React, { useEffect, useRef } from 'react';
import { FIELD_NOTES, PROJECTS, type FieldNote } from '../data/portfolioData';
import { NOTE_IMAGE } from '../chapters/Notes';
import { describe } from '../lib/page';
import { asset, calm } from '../lib/env';
import { gsap, SplitText, useReveals, useScene } from '../lib/motion';
import { GoLink } from '../ui/Iris';

export const Note: React.FC<{ note: FieldNote }> = ({ note }) => {
  const root = useRef<HTMLElement>(null);
  const next = FIELD_NOTES[(FIELD_NOTES.indexOf(note) + 1) % FIELD_NOTES.length];
  const project = PROJECTS.find((p) => p.previewImage === NOTE_IMAGE[note.slug])!;
  useReveals(root);
  useScene(root, (el) => {
    if (!calm()) {
      const split = SplitText.create('.note-hero h1', { type: 'words,chars', mask: 'words', wordsClass: 'word' });
      gsap.from(split.chars, { yPercent: 120, rotate: 8, duration: 1, ease: 'expo.out', stagger: 0.014, delay: 0.2 });
    }
    gsap.fromTo('.note-hero-pic', { clipPath: 'inset(24% 22% 24% 22% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.note-hero-pic', start: 'top 95%', end: 'top 10%', scrub: true } });
    gsap.fromTo('.note-hero-pic img', { yPercent: -10, scale: 1.25 }, { yPercent: 6, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.note-hero-pic', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.note-sun', { yPercent: 0 }, { yPercent: -100, y: () => innerHeight * 0.8, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true } });
  });
  useEffect(() => {
    describe(`${note.title}, by Aayush Kumar`, note.dek);
  }, [note]);
  return (
    <main ref={root} className="note" data-tone="light">
      <div className="note-sun" aria-hidden="true" />
      <header className="note-hero wrap">
        <h1>{note.title}</h1>
        <p className="lead">{note.dek}</p>
        <p>{note.topic}, {note.date}, {note.readTime}</p>
      </header>
      <div className="note-hero-pic"><img src={asset(NOTE_IMAGE[note.slug])} alt={`${project.title} on screen`} /></div>
      <article className="note-body">
        {note.sections.map((s, i) => (
          <section key={i}>
            {s.heading && <h2 data-rise>{s.heading}</h2>}
            {s.paragraphs.map((p) => <p key={p} data-lift>{p}</p>)}
          </section>
        ))}
        <p className="row">
          <GoLink to={{ page: 'work', id: project.id }} className="button">See {project.title}</GoLink>
          <GoLink to={{ page: 'home', section: 'craft-lab' }} className="text-button">Try it in the lab</GoLink>
        </p>
      </article>
      <GoLink to={{ page: 'note', id: next.slug }} color="#f6b375" className="note-next"><span>Next note</span><b>{next.title}</b></GoLink>
    </main>
  );
};
