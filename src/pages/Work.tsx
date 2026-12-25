import React, { useEffect, useRef, useState } from 'react';
import { DirectionalLight, Group } from 'three';
import { ArrowUpRight } from 'lucide-react';
import { FEATURED, MORE, type Project } from '../data/portfolioData';
import { SCENES } from '../data/scenes';
import { Demo, type Room } from '../chapters/Lab';
import { describe } from '../lib/page';
import { asset, calm, isPhone, mix, tier } from '../lib/env';
import { gsap, ScrollTrigger, useReveals, useScene } from '../lib/motion';
import { HASH_ROUTES } from '../lib/router';
import { setInquiry } from '../lib/inquiry';
import { Aura } from '../three/Aura';
import { buildProp } from '../three/props';
import { safely, Stage } from '../three/Stage';
import { GoLink } from '../ui/Iris';

/** The project's object. It follows the reader down the page and can be spun by hand. */
function usePropStage(host: React.RefObject<HTMLDivElement | null>, root: React.RefObject<HTMLElement | null>, project: Project) {
  useScene(root, (el) => {
    // x and y are shares of half the visible frame, so the object lands in the same spot on any screen.
    const pose = { x: 0, y: 0.02, s: 1, turn: 0 };
    const drag = { vx: 0, x: 0, y: 0, down: false, px: 0, py: 0 };
    const enter = { v: calm() ? 1 : 0 };
    const phone = isPhone();
    const stage = safely(() => {
      const prop = buildProp(project.visualType, tier() === 'high');
      const holder = new Group();
      const s: Stage = new Stage(host.current!, {
        fov: 30,
        environment: true,
        onFrame: (t, dt) => {
          const halfV = Math.tan((15 * Math.PI) / 180) * s.camera.position.z;
          const halfH = halfV * s.camera.aspect;
          const fit = Math.min(1, halfH / 1.75);
          if (!drag.down) {
            drag.x += drag.vx * dt * 60;
            drag.vx *= 0.94;
            drag.y *= 0.96;
          }
          holder.position.set(pose.x * halfH, pose.y * halfV + Math.sin(t * 0.8) * 0.05 - (1 - enter.v) * 5, 0);
          holder.scale.setScalar(pose.s * fit * mix(0.4, 1, enter.v));
          holder.rotation.set(0.16 + drag.y, Math.sin(t * 0.35) * 0.3 + pose.turn + drag.x + (1 - enter.v) * -5, 0);
          prop.update(t);
        },
      });
      s.camera.position.z = 8.4;
      const key = new DirectionalLight('#fff1dc', 2.6);
      key.position.set(-3, 5, 6);
      holder.add(prop.group);
      s.scene.add(key, holder);
      return s;
    });
    gsap.to(enter, { v: 1, duration: 1.9, ease: 'expo.out', delay: 0.1 });

    const hero = el.querySelector<HTMLElement>('.case-hero')!;
    const down = (e: PointerEvent) => {
      Object.assign(drag, { down: true, px: e.clientX, py: e.clientY });
      hero.classList.add('grabbing');
    };
    const move = (e: PointerEvent) => {
      if (!drag.down) return;
      drag.vx = (e.clientX - drag.px) * 0.008;
      drag.x += drag.vx;
      drag.y = Math.max(-0.7, Math.min(0.7, drag.y + (e.clientY - drag.py) * 0.005));
      drag.px = e.clientX;
      drag.py = e.clientY;
    };
    const up = () => {
      drag.down = false;
      hero.classList.remove('grabbing');
    };
    hero.addEventListener('pointerdown', down);
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);

    // Steps aside for the screen, joins the story on the right, and bows out before the next case.
    gsap
      .timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.case-hero', start: 'top top', end: 'bottom top', scrub: true } })
      .to(pose, { y: 1.9, turn: 2.2, s: 0.8, duration: 1 });
    gsap
      .timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.case-story', start: 'top 90%', end: 'bottom 30%', scrub: true } })
      .fromTo(pose, { x: phone ? 0 : 0.55, y: -1.9, s: phone ? 0.46 : 0.86, turn: 2.2 }, { y: phone ? 0.64 : 0, turn: 4, duration: 0.3, immediateRender: false })
      .to(pose, { turn: 7.4, duration: 0.5 })
      .to(pose, { y: 1.9, turn: 8.6, duration: 0.2 });

    return () => {
      hero.removeEventListener('pointerdown', down);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
      stage?.dispose();
    };
  });
}

/** Builds a visitor can try without leaving the case. */
const DEMOS: Record<string, { room: Room; title: string }> = {
  xtremis: { room: 'helmet', title: 'Look through the visor' },
  sakurakeys: { room: 'keys', title: 'Go on, type something' },
};

export const Work: React.FC<{ project: Project }> = ({ project }) => {
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const c = SCENES[project.id];
  const order = [...FEATURED, ...MORE];
  const next = order[(order.indexOf(project) + 1) % order.length];
  const nc = SCENES[next.id];
  const demo = DEMOS[project.id];

  usePropStage(host, root, project);
  useScene(root, (el) => {
    const aura = safely(() => new Aura(el.querySelector<HTMLElement>('.case-aura')!, c.bg, c.accent));
    return () => aura?.dispose();
  });
  useReveals(root);
  useScene(root, () => {
    if (!calm()) {
      gsap.from('.case-title span', { yPercent: 115, '--w': 75, duration: 1.5, ease: 'expo.out', stagger: 0.09, delay: 0.15 });
      gsap.from('.case-meta > *', { y: 30, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.1, delay: 0.7 });
    }
    gsap.to('.case-title', { '--shift': 1, ease: 'none', scrollTrigger: { trigger: '.case-hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('.case-screen', { rotateX: 52, scale: 0.72, y: 60 }, { rotateX: 0, scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: '.case-screen-wrap', start: 'top bottom', end: 'top 14%', scrub: true } });
    gsap.utils.toArray<HTMLElement>('.case-story p').forEach((p) => {
      gsap.fromTo(p.querySelectorAll('span'), { opacity: 0.18 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 52%', scrub: true } });
    });
    gsap.fromTo('.case-next-title', { '--w': 75 }, { '--w': 122, ease: 'none', scrollTrigger: { trigger: '.case-next', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  });
  useEffect(() => {
    describe(`${project.title}, a case by Aayush Kumar`, project.tagline);
    const root = document.documentElement.style;
    root.setProperty('--case-bg', c.bg);
    root.setProperty('--case-ink', c.ink);
  }, [project, c]);

  const words = (t: string) => t.split(' ').map((w, i) => <React.Fragment key={i}><span>{w}</span> </React.Fragment>);

  return (
    <main ref={root} className="case" style={{ '--bg': c.bg, '--ink': c.ink, '--accent': c.accent, '--on-accent': c.onAccent } as React.CSSProperties} data-tone="case">
      <div ref={host} className="case-stage" />
      <div className="case-aura" aria-hidden="true" />
      <header className="case-hero">
        <h1 className="case-title" aria-label={project.title} style={{ '--len': Math.max(...c.lines.map((l) => l.length), 6) } as React.CSSProperties}>
          {c.lines.map((l) => <b key={l} aria-hidden="true"><span>{l}</span></b>)}
        </h1>
        <div className="case-meta">
          <p className="lead">{project.tagline}</p>
          <p>{project.categoryLabel}, {project.year}<br />{project.role}</p>
        </div>
      </header>

      <section className="case-screen-wrap">
        <div className="case-screen" style={{ aspectRatio: c.ratio }}>
          {live && project.liveUrl
            ? <iframe src={project.liveUrl} title={`${project.title}, live site`} sandbox="allow-scripts allow-same-origin allow-forms allow-popups" />
            : <img src={asset(project.previewImage!)} alt={`${project.title} on screen`} />}
        </div>
        <div className="row case-links">
          {project.liveUrl && <a className="button" href={project.liveUrl} target="_blank" rel="noreferrer">Visit the live site <ArrowUpRight size={18} /></a>}
          {project.liveUrl && project.embeddable && !HASH_ROUTES && (
            <button type="button" className="text-button" onClick={() => { setLive(!live); requestAnimationFrame(() => ScrollTrigger.refresh()); }}>{live ? 'Back to the still' : 'Run it right here'}</button>
          )}
          {project.githubUrl && <a className="text-button" href={project.githubUrl} target="_blank" rel="noreferrer">Source on GitHub</a>}
        </div>
      </section>

      <section className="case-story wrap" data-tone="case">
        <div><h2 data-rise>The problem</h2><p>{words(project.problem)}</p></div>
        <div><h2 data-rise>What I built</h2><p>{words(project.solution)}</p></div>
      </section>

      {demo && (
        <section className="lab case-demo" data-tone="dark">
          <div className="wrap lab-head"><h2 data-rise>{demo.title}</h2></div>
          <Demo room={demo.room} />
        </section>
      )}

      <section className="case-facts" data-tone="case">
        <div className="wrap">
          <dl>{project.metrics.map((m) => <div key={m.label} data-lift><dd>{m.value}</dd><dt>{m.label}</dt></div>)}</dl>
          <div className="case-detail">
            <p data-lift>{project.description}</p>
            <ul>{project.highlights.map((h) => <li key={h} data-lift>{h}</li>)}</ul>
          </div>
          <p className="case-stack" data-lift>Made with {project.techStack.slice(0, -1).join(', ')} and {project.techStack.at(-1)}.</p>
          <div className="row">
            <GoLink to={{ page: 'home', section: 'contact' }} className="button" onClick={() => setInquiry(`A build like ${project.title}`)}>Start a build like this</GoLink>
            <GoLink to={{ page: 'home', section: 'projects' }} className="text-button">Back to all projects</GoLink>
          </div>
        </div>
      </section>

      <GoLink to={{ page: 'work', id: next.id }} color={nc.bg} className="case-next" style={{ background: nc.bg, color: nc.ink }}>
        <span>Next case</span>
        <b className="case-next-title">{next.title}</b>
        <img src={asset(next.previewImage!)} alt="" loading="lazy" />
      </GoLink>
    </main>
  );
};
