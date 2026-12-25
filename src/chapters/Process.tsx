import React, { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';
import { SCENES } from '../data/scenes';
import { calm, clamp } from '../lib/env';
import { gsap, ScrollTrigger, useScene } from '../lib/motion';
import { Forge } from '../three/Forge';
import { safely } from '../three/Stage';
import { GoLink } from '../ui/Iris';

const STEPS = [
  { title: 'Map the brand, routes and architecture', text: 'We begin by clarifying your positioning, user flows, technical SEO and edge architecture, whether that is a flagship studio subpath like incubr.com/build or a clinical wellness platform.', id: 'incubr-build' },
  { title: 'Shape the AI and the 3D craft', text: 'From Three.js voice cores behind secure Gemini proxies to real-time YOLOv8 reticles and tactile 3D keyboards, every motion curve is tuned frame by frame.', id: 'happy-ai' },
  { title: 'Ship payments, SEO and a clean handover', text: 'Production TypeScript, server-verified Razorpay checkout, legal and FAQ trust layers, analytics, and handover guides so your team launches without friction.', id: 'mugwort' },
];

export const Process: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  useScene(ref, (root) => {
    const forge = safely(() => new Forge(host.current!));
    const steps = gsap.utils.toArray<HTMLElement>('.process-step');
    // The blocks finish moving just as each step's words settle, then hold.
    ScrollTrigger.create({
      trigger: root,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: ({ progress }) => {
        const raw = progress * (steps.length + 0.35);
        const at = Math.floor(raw);
        if (forge) forge.value = calm() ? Math.min(3, Math.round(raw)) : Math.min(3, at + clamp((raw - at - 0.12) / 0.66));
      },
    });
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: true } });
    tl.to('.process-open b:first-child', { xPercent: -60, duration: 0.55, ease: 'power1.in' }, 0.1)
      .to('.process-open b:last-child', { xPercent: 60, duration: 0.55, ease: 'power1.in' }, 0.1)
      .to('.process-open', { autoAlpha: 0, duration: 0.2 }, 0.5);
    steps.forEach((step, i) => {
      const parts = step.querySelectorAll('h3, .process-text');
      tl.fromTo(step, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, i + 0.58).fromTo(parts, { x: '22vw' }, { x: 0, duration: 0.34, ease: 'power3.out', stagger: 0.05 }, i + 0.58);
      if (i < steps.length - 1) tl.to(parts, { x: '-18vw', duration: 0.26, ease: 'power2.in', stagger: 0.03 }, i + 1.26).to(step, { autoAlpha: 0, duration: 0.12 }, i + 1.42);
    });
    tl.to({}, { duration: 0.01 }, 3.34);
    gsap.fromTo('.process-open', { '--w': 75 }, { '--w': 125, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'top top', scrub: true } });
    const move = (e: PointerEvent) => void (forge && (forge.mx = (e.clientX / innerWidth) * 2 - 1));
    addEventListener('pointermove', move, { passive: true });
    return () => {
      removeEventListener('pointermove', move);
      forge?.dispose();
    };
  });

  return (
    <section ref={ref} id="process" className="process" data-tone="light">
      <div className="sticky">
        <h2 className="process-open" aria-label="How a build moves"><b aria-hidden="true">How a</b><b aria-hidden="true">build moves</b></h2>
        <div ref={host} className="process-stage" aria-hidden="true" />
        {STEPS.map(({ title, text, id }) => (
          <article key={id} className="process-step">
            <h3>{title}</h3>
            <div className="process-text">
              <p>{text}</p>
              <GoLink to={{ page: 'work', id }} color={SCENES[id].bg} className="text-button">See it in {PROJECTS.find((p) => p.id === id)!.title} <ArrowUpRight size={18} /></GoLink>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
