import React, { useEffect, useRef, useState } from 'react';
import { FEATURED } from '../data/portfolioData';
import { SCENES } from '../data/scenes';
import { asset, calm, clamp, isPhone } from '../lib/env';
import { gsap, ScrollTrigger, scrollTo, useScene } from '../lib/motion';
import { bell } from '../lib/score';
import { world } from '../three/World';
import { GoLink } from '../ui/Iris';

const N = FEATURED.length;

/** Section progress → camera path. Holds still in front of each screen, then flies on. */
export function worksPath(progress: number) {
  const raw = progress * (N + 1);
  const i = Math.floor(raw);
  const f = clamp((raw - i - 0.16) / 0.68);
  return 1 + i + f * f * (3 - 2 * f);
}

export const Works: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const project = FEATURED[index];
  const colors = SCENES[project.id];

  useScene(ref, (root) => {
    ScrollTrigger.create({
      trigger: root,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (st) => setIndex(clamp(Math.round(worksPath(st.progress)) - 2, 0, N - 1)),
    });
    // Words leave with the last screen instead of hanging over an empty lake.
    const at = (p: number) => () => root.getBoundingClientRect().top + scrollY + p * (root.offsetHeight - innerHeight);
    gsap.to('.sticky', { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: root, start: at((N + 0.12) / (N + 1)), end: at((N + 0.34) / (N + 1)), scrub: true } });
    gsap.from('.works-ui', { autoAlpha: 0, duration: 0.5, scrollTrigger: { trigger: root, start: 'top -45%', toggleActions: 'play none none reverse' } });
    gsap.to('.works-title', { yPercent: -40, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'top -55%', scrub: true } });
  });

  useEffect(() => {
    if (calm() || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.works-caption > *', { y: 46, autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06 });
    }, ref);
    return () => ctx.revert();
  }, [index]);

  const jump = (i: number) => {
    const root = ref.current!;
    const top = root.getBoundingClientRect().top + scrollY;
    const run = root.offsetHeight - innerHeight;
    scrollTo(top + (run * (i + 1)) / (N + 1));
  };

  return (
    <section ref={ref} id="projects" className="works" style={{ height: `${(N + 1) * (isPhone() ? 85 : 105) + 100}vh` }} data-tone="dark">
      <div className="sticky">
        <h2 className="works-title">Five builds, one river</h2>
        <div className="works-ui">
          <GoLink to={{ page: 'work', id: project.id }} color={colors.bg} className="works-hit" aria-hidden="true" tabIndex={-1}>
            {/* Only seen where the browser has no 3D. */}
            <img className="flat" src={asset(project.previewImage!)} alt="" loading="lazy" />
          </GoLink>
          <div
            className="works-spin"
            aria-hidden="true"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              world.spin += Math.PI * 2;
              bell(index, 0.8);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) world.spin += e.movementX * 0.02;
            }}
          />
          <div className="works-caption" key={project.id}>
            <p>{project.categoryLabel}, {project.year}</p>
            <h3>{project.title}</h3>
            <p className="works-tag">{project.tagline}</p>
            <GoLink to={{ page: 'work', id: project.id }} color={colors.bg} className="button" style={{ background: colors.accent, color: colors.onAccent }}>
              Open the case
            </GoLink>
          </div>
          <ol className="works-index">
            {FEATURED.map((p, i) => (
              <li key={p.id}>
                <button type="button" aria-current={i === index} onClick={() => jump(i)}>{p.title}</button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
