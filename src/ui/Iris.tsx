import React, { useEffect, useRef } from 'react';
import { gsap, lockScroll, scrollTo } from '../lib/motion';
import { calm } from '../lib/env';
import { commit, getRoute, href, type Route } from '../lib/router';

/**
 * Page changes happen inside the sun: the disc grows from where you clicked,
 * covers the screen, then shrinks away into the full stop of the logo.
 */
let disc: HTMLDivElement | null = null;
let busy = false;

export function go(route: Route, color = '#ee5a24', from?: { x: number; y: number }) {
  const here = getRoute();
  if (busy) return;
  if (route.page === 'home' && here.page === 'home') {
    scrollTo(route.section ?? 0);
    return;
  }
  const swap = () => {
    commit(route);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (route.page === 'home' && route.section) scrollTo(route.section, true);
        else scrollTo(0, true);
      }),
    );
  };
  if (!disc || calm()) {
    swap();
    return;
  }
  busy = true;
  lockScroll(true);
  const w = innerWidth;
  const h = innerHeight;
  const x = from?.x ?? w / 2;
  const y = from?.y ?? h / 2;
  const cover = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) / 50 + 0.2;
  gsap
    .timeline({
      onComplete: () => {
        busy = false;
      },
    })
    .set(disc, { x, y, scale: 0, backgroundColor: color, autoAlpha: 1 })
    .to(disc, { scale: cover, duration: 0.75, ease: 'power3.inOut' })
    .add(() => {
      lockScroll(false);
      swap();
    })
    .to({}, { duration: 0.35 })
    .add(() => {
      const dot = document.querySelector('.logo i')?.getBoundingClientRect();
      const tx = dot ? dot.left + dot.width / 2 : 40;
      const ty = dot ? dot.top + dot.height / 2 : 40;
      const s = Math.hypot(Math.max(tx, w - tx), Math.max(ty, h - ty)) / 50 + 0.2;
      gsap.fromTo(
        disc,
        { x: tx, y: ty, scale: s },
        { scale: 0, duration: 1, ease: 'expo.inOut', onComplete: () => void gsap.set(disc, { autoAlpha: 0 }) },
      );
    });
}

export const Iris: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    disc = ref.current;
    gsap.set(disc, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 });
    return () => {
      disc = null;
      busy = false;
    };
  }, []);
  return <div ref={ref} className="iris" aria-hidden="true" />;
};

interface GoLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: Route;
  color?: string;
}

export const GoLink: React.FC<GoLinkProps> = ({ to, color, onClick, ...rest }) => (
  <a
    {...rest}
    href={href(to)}
    onClick={(e) => {
      onClick?.(e);
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      const box = e.currentTarget.getBoundingClientRect();
      const keyboard = e.clientX === 0 && e.clientY === 0;
      go(to, color, {
        x: keyboard ? box.left + box.width / 2 : e.clientX,
        y: keyboard ? box.top + box.height / 2 : e.clientY,
      });
    }}
  />
);
