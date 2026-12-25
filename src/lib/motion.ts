import { useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { calm } from './env';

gsap.registerPlugin(Flip, ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

export { Flip, gsap, ScrollTrigger, SplitText };

let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (calm()) return () => {};
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollTo(target: string | number, instant = false) {
  const el = typeof target === 'string' ? document.getElementById(target) : null;
  if (typeof target === 'string' && !el) return;
  const top = el ? el.getBoundingClientRect().top + window.scrollY : (target as number);
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(top, { immediate: instant, force: true, duration: 1.6 });
  } else {
    window.scrollTo({ top, behavior: 'auto' });
  }
}

export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.classList.toggle('locked', locked);
}

/** Run GSAP set-up scoped to an element and revert all of it on unmount. */
export function useScene(
  ref: RefObject<HTMLElement | null>,
  build: (root: HTMLElement) => void | (() => void),
  deps: unknown[] = [],
) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let extra: void | (() => void);
    const ctx = gsap.context(() => {
      extra = build(root);
    }, root);
    return () => {
      extra?.();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Shared entrances: headings rise line by line, everything else lifts in. */
export function useReveals(ref: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useScene(
    ref,
    (root) => {
      if (calm()) return;
      root.querySelectorAll<HTMLElement>('[data-rise]').forEach((el) => {
        SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'line',
          autoSplit: true,
          onSplit: (split) =>
            gsap.from(split.lines, {
              yPercent: 110,
              rotate: 4,
              transformOrigin: '0% 100%',
              duration: 1.1,
              ease: 'expo.out',
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            }),
        });
      });
      root.querySelectorAll<HTMLElement>('[data-lift]').forEach((el) => {
        gsap.from(el, {
          y: 60,
          autoAlpha: 0,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        });
      });
    },
    deps,
  );
}
