import React, { useEffect, useRef, useState } from 'react';
import { DEVELOPER_PROFILE } from '../data/portfolioData';
import { asset, calm, clamp } from '../lib/env';
import { bell } from '../lib/score';
import { gsap, ScrollTrigger, scrollTo, useScene } from '../lib/motion';
import { Portrait } from '../three/Portrait';
import { safely } from '../three/Stage';
import { world } from '../three/World';
import { Signature } from '../ui/Signature';

export const Hero: React.FC<{ ready: boolean }> = ({ ready }) => {
  const ref = useRef<HTMLElement>(null);
  const view = useRef<Portrait | null>(null);
  const [alive, setAlive] = useState(false);

  // The photo stays a plain image without WebGL or when the visitor asked for less motion.
  useEffect(() => {
    if (calm()) return;
    const q = <T extends Element>(s: string) => ref.current!.querySelector<T>(s)!;
    view.current = safely(() => new Portrait(q('.hero-sparks'), q('.hero-man img'), () => {
      view.current?.dispose();
      view.current = null;
      setAlive(false);
    }));
    setAlive(!!view.current);
    return () => {
      view.current?.dispose();
      view.current = null;
    };
  }, []);


  useScene(
    ref,
    () => {
      if (!ready || calm()) return;
      const tl = gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from('.hero-name span', { yPercent: 70, '--w': 75, autoAlpha: 0, duration: 2, stagger: 0.14 }, 0.3)
        .from('.hero-foot > *', { y: 40, autoAlpha: 0, duration: 1.1, stagger: 0.14 }, 1.1);
      if (view.current) tl.fromTo(view.current, { form: 0 }, { form: 1, duration: 3.6, ease: 'power1.inOut' }, 0.1);
    },
    [ready, alive],
  );

  useScene(ref, (root) => {
    const scroll = { trigger: root, start: 'top top', end: 'bottom bottom', scrub: true };
    // Animate the wrappers here, so the scroll never fights the entrance above.
    gsap
      .timeline({ scrollTrigger: scroll, defaults: { ease: 'none' } })
      .to('.hero-name b:first-child', { xPercent: -46, '--w': 125, duration: 1 }, 0)
      .to('.hero-name b:last-child', { xPercent: 46, '--w': 125, duration: 1 }, 0)
      .to('.hero-name', { yPercent: -30, autoAlpha: 0, duration: 0.45 }, 0.5)
      .to('.hero-sun', { autoAlpha: 0, duration: 0.25 }, 0)
      .to('.hero-foot', { y: -60, autoAlpha: 0, duration: 0.3 }, 0)
      .to('.hero-man', { scale: 1.2, yPercent: 8, duration: 1 }, 0);
    ScrollTrigger.create({
      ...scroll,
      onUpdate: (st) => view.current && (view.current.leave = clamp((st.progress - 0.14) / 0.8)),
    });
    if (!alive) gsap.to('.hero-man', { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: root, start: '35% top', end: 'bottom bottom', scrub: true } });

    if (calm() || matchMedia('(hover: none)').matches) return;
    const man = gsap.quickTo('.hero-man-tilt', 'x', { duration: 0.9, ease: 'power3' });
    const name = gsap.quickTo('.hero-name', 'x', { duration: 1.2, ease: 'power3' });
    const move = (e: PointerEvent) => {
      const x = (e.clientX / innerWidth) * 2 - 1;
      world.mx = x;
      world.my = (e.clientY / innerHeight) * 2 - 1;
      man(x * -16);
      name(x * 14);
    };
    addEventListener('pointermove', move);
    return () => removeEventListener('pointermove', move);
  }, [alive]);

  // Take hold of the sun and the whole valley changes hour. Let go and it swings back.
  useEffect(() => {
    if (matchMedia('(hover: none)').matches) return;
    const grip = ref.current!.querySelector<HTMLElement>('.hero-sun')!;
    let from = 0;
    const set = () => world.replace?.();
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      grip.setPointerCapture(e.pointerId);
      gsap.killTweensOf(world, 'pull');
      from = e.clientY + world.pull * innerHeight * 0.36;
      grip.classList.add('is-held', 'is-known');
      bell(1, 0.7);
    };
    const move = (e: PointerEvent) => {
      if (!grip.hasPointerCapture(e.pointerId)) return;
      const raw = (from - e.clientY) / (innerHeight * 0.36);
      gsap.to(world, { pull: Math.tanh(raw * 1.15), duration: 0.35, ease: 'power2.out', overwrite: true, onUpdate: set });
    };
    const up = () => {
      if (!grip.classList.contains('is-held')) return;
      grip.classList.remove('is-held');
      bell(5, 0.7);
      gsap.to(world, { pull: 0, duration: calm() ? 0.3 : 2.4, delay: 0.25, ease: calm() ? 'none' : 'elastic.out(1, 0.55)', overwrite: true, onUpdate: set });
    };
    grip.addEventListener('pointerdown', down);
    grip.addEventListener('pointermove', move);
    grip.addEventListener('lostpointercapture', up);
    return () => {
      gsap.killTweensOf(world, 'pull');
      world.pull = 0;
      grip.removeEventListener('pointerdown', down);
      grip.removeEventListener('pointermove', move);
      grip.removeEventListener('lostpointercapture', up);
    };
  }, []);

  return (
    <section ref={ref} className={`hero ${alive ? 'is-alive' : ''}`} id="top" data-tone="dark">
      <div className="sticky">
        <h1 className="hero-name" aria-label={`${DEVELOPER_PROFILE.name}, ${DEVELOPER_PROFILE.role}`}>
          <b aria-hidden="true"><span>Aayush</span></b>
          <b aria-hidden="true"><span>Kumar</span></b>
        </h1>
        <div className="hero-sun" aria-hidden="true"><span>Pull the sun</span></div>
        <div className="hero-man">
          <div className="hero-man-tilt">
            <img src={asset('media/portrait.webp')} width={1278} height={1230} alt="Aayush Kumar in a navy blazer, looking off to the side" fetchPriority="high" />
          </div>
        </div>
        <div className="hero-sparks" aria-hidden="true" />
        <div className="hero-foot">
          <div>
            <p className="lead">Agentic AI &amp; creative engineer</p>
            <p>{DEVELOPER_PROFILE.location.split(' · ')[0]}. Taking on new projects, two spots open.</p>
            <div className="row">
              <button type="button" className="button" onClick={() => scrollTo('estimator')}>Begin a project</button>
              <button type="button" className="text-button" onClick={() => scrollTo('projects')}>See the work</button>
            </div>
          </div>
          <div className="hero-quote">
            <blockquote>I help founders who care about the people they serve to build intelligent AI and calm, unforgettable web apps, not more noise.</blockquote>
            <Signature delay={1.4} />
          </div>
        </div>
      </div>
    </section>
  );
};
