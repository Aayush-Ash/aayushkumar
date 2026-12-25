import React, { useEffect, useRef, useState } from 'react';
import { FEATURED } from '../data/portfolioData';
import { SCENES } from '../data/scenes';
import { calm, clamp, isPhone, mix, smooth } from '../lib/env';
import { ScrollTrigger, gsap, lockScroll, useScene } from '../lib/motion';
import { safely } from '../three/Stage';
import { World, world } from '../three/World';
import { Finale } from '../chapters/Finale';
import { Hero } from '../chapters/Hero';
import { Intro } from '../chapters/Intro';
import { Works, worksPath } from '../chapters/Works';
import { More } from '../chapters/More';
import { Process } from '../chapters/Process';
import { Lab } from '../chapters/Lab';
import { Skills } from '../chapters/Skills';
import { Services } from '../chapters/Services';
import { Estimator } from '../chapters/Estimator';
import { Faq, Notes } from '../chapters/Notes';
import { Contact } from '../chapters/Contact';
import { Dial } from '../ui/Dial';

let opened = false;

/** First visit only: the full stop fills up like a sun, then drops behind the ridge. */
const Opening: React.FC<{ progress: number; onDone: () => void }> = ({ progress, onDone }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [least, setLeast] = useState(false);
  useEffect(() => {
    lockScroll(true);
    const min = setTimeout(() => setLeast(true), 900);
    return () => {
      clearTimeout(min);
      lockScroll(false);
    };
  }, []);
  useEffect(() => {
    gsap.to(ref.current, { '--w': 75 + progress * 50, duration: 0.6, ease: 'power2.out' });
  }, [progress]);
  useEffect(() => {
    if (!least || progress < 1) return;
    const tl = gsap
      .timeline()
      .to('.opening span', { autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, 0.25)
      .to('.opening i', { y: '60vh', duration: 0.7, ease: 'power2.in' }, 0.35)
      .add(onDone, 0.95)
      .to('.opening', { autoAlpha: 0, duration: 0.8 }, 0.95);
    return () => void tl.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [least, progress >= 1]);
  return <div ref={ref} className="opening" role="status" aria-label="Loading"><p><span>Aayush</span><i /></p></div>;
};

export const Home: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const view = useRef<World | null>(null);
  const [progress, setProgress] = useState(0);
  const [intro] = useState(() => !opened && !calm() && !location.hash);
  const [ready, setReady] = useState(!intro);

  useEffect(() => {
    // Never hold a visitor at the door for a slow image.
    const limit = setTimeout(() => setProgress(1), 3500);
    view.current = safely(
      () => new World(sky.current!, FEATURED.map((p) => ({ image: p.previewImage!, object: p.visualType, glow: SCENES[p.id].accent === '#0d1407' ? '#c6ee1e' : SCENES[p.id].accent })), setProgress),
    );
    if (!view.current) setProgress(1);
    document.documentElement.classList.toggle('no-world', !view.current);
    return () => {
      clearTimeout(limit);
      view.current?.dispose();
      view.current = null;
    };
  }, []);

  useScene(root, (el) => {
    const track = (q: string, start = 'top top', end = 'bottom bottom') => ScrollTrigger.create({ trigger: el.querySelector(q), start, end });
    const hero = track('.hero');
    const intro = track('.intro', 'top bottom', 'bottom top');
    const works = track('.works');
    const contact = track('.contact', 'top bottom');
    const finale = track('.finale', 'top 45%');
    const sea = ScrollTrigger.create({ trigger: el.querySelector('.services'), start: 'top bottom', endTrigger: el.querySelector('.contact'), end: 'top bottom' });
    const visible = ['.hero', '.intro', '.works', '.more', '.services', '.estimator', '.notes', '.faq', '.contact', '.finale'].map((q) => track(q, 'top bottom', 'bottom top'));

    // One place decides where the camera and the sun are, so jumping around always lands right.
    const place = () => {
      const h = hero.progress, i = intro.progress, w = works.progress, c = contact.progress;
      const s = sea.progress;
      const e = finale.progress;
      if (e > 0) {
        // Blue to gold to dark. The sun is gone by the time the name lights its own.
        const down = smooth(clamp(e / 0.5)), dark = smooth(clamp((e - 0.4) / 0.42));
        Object.assign(world, { path: FEATURED.length + 5, day: mix(mix(1, 0.42, down), 0, dark), sunR: mix(0.24, isPhone() ? 0.12 : 0.17, down), sunY: mix(mix(0.34, 0.06, down), -0.24, dark) });
      } else if (s > 0) {
        Object.assign(world, { path: FEATURED.length + 2 + s * 2 + c, day: mix(0.86, 1, s), sunR: mix(mix(0.08, 0.13, s), 0.24, c), sunY: mix(mix(0.05, 0.17, s), 0.34, c) });
      } else if (w > 0) {
        Object.assign(world, { path: worksPath(w), day: mix(0.33, 0.62, w), sunR: mix(0.07, 0.05, w), sunY: mix(0.05, 0.1, w) });
      } else {
        const k = clamp(h * 0.45 + i * 0.55);
        // The visitor can pull the sun by hand: up towards noon, down into the night.
        const pull = world.pull * clamp(1 - h * 3);
        const day = mix(0.26, 0.33, k);
        Object.assign(world, { path: k, day: pull > 0 ? mix(day, 0.8, pull) : mix(day, 0, -pull), sunR: mix(0.2, 0.07, k), sunY: mix(0.185, 0.05, k) + pull * 0.2 });
      }
      view.current?.setActive(visible.some((v) => scrollY >= v.start && scrollY <= v.end));
    };
    // Scrolling back updates the triggers above in reverse, so wait until all of them have been told.
    let moved = false;
    const settle = () => {
      if (!moved) return;
      moved = false;
      place();
    };
    ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: () => (moved = true) });
    gsap.ticker.add(settle);
    // After a re-measure every section is settled only once the whole refresh is over.
    ScrollTrigger.addEventListener('refresh', place);
    world.replace = place;
    place();
    return () => {
      world.replace = undefined;
      gsap.ticker.remove(settle);
      ScrollTrigger.removeEventListener('refresh', place);
    };
  });

  return (
    <main ref={root} className="home">
      <div ref={sky} className="sky" />
      <Hero ready={ready} />
      <Intro />
      <Works />
      <More />
      <Process />
      <Lab />
      <Skills />
      <Services />
      <Estimator />
      <Notes />
      <Faq />
      <Contact />
      <Finale />
      <Dial />
      {intro && !(ready && opened) && (
        <Opening progress={progress} onDone={() => { opened = true; view.current?.splash(0, 6, 1.8); lockScroll(false); setReady(true); }} />
      )}
    </main>
  );
};
