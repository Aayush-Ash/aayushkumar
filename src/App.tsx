import React, { lazy, Suspense, useEffect } from 'react';
import { FIELD_NOTES, PROJECTS } from './data/portfolioData';
import { ScrollTrigger, scrollTo, startSmoothScroll } from './lib/motion';
import { resumeAt, useRoute } from './lib/router';
import { describe } from './lib/page';
import { GoLink, Iris } from './ui/Iris';
import { Nav } from './ui/Nav';

const Home = lazy(() => import('./pages/Home').then((m) => ({ default: m.Home })));
const Work = lazy(() => import('./pages/Work').then((m) => ({ default: m.Work })));
const Note = lazy(() => import('./pages/Note').then((m) => ({ default: m.Note })));

const Missing = () => (
  <main className="missing" data-tone="dark">
    <h1>The sun hasn't reached this page</h1>
    <GoLink to={{ page: 'home' }} className="button">Back to the start</GoLink>
  </main>
);

/** Runs after a page is on screen: nav colour, measurements, deep links. */
const Settle: React.FC<{ children: React.ReactNode; section?: string }> = ({ children, section }) => {
  useEffect(() => {
    const root = document.documentElement;
    const marks = [...document.querySelectorAll<HTMLElement>('main[data-tone], section[data-tone]')].map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 40px',
        end: 'bottom 40px',
        onToggle: (st) => st.isActive && (root.dataset.tone = el.dataset.tone),
      }),
    );
    const first = document.querySelector<HTMLElement>('[data-tone]:not(html)');
    if (first && !marks.some((m) => m.isActive)) root.dataset.tone = first.dataset.tone;
    let gone = false;
    void document.fonts.ready.then(() => {
      if (gone) return;
      ScrollTrigger.refresh();
      if (section && !resumeAt()) scrollTo(section, true);
      else scrollTo(resumeAt(), true);
    });
    // Images, tabs and answers change the page height; scroll scenes must be measured again.
    let height = document.body.offsetHeight;
    let timer = 0;
    const sizes = new ResizeObserver(() => {
      if (Math.abs(document.body.offsetHeight - height) < 2) return;
      height = document.body.offsetHeight;
      clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 180);
    });
    sizes.observe(document.body);
    return () => {
      gone = true;
      clearTimeout(timer);
      sizes.disconnect();
      marks.forEach((m) => m.kill());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return children;
};

export default function App() {
  const route = useRoute();
  useEffect(startSmoothScroll, []);
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }, []);
  useEffect(() => {
    if (route.page === 'home') describe('Aayush Kumar, agentic AI and creative engineer', 'Aayush Kumar builds agentic AI, computer vision and interactive 3D web products. Ten builds, a playable lab and a live estimate, told as one film from night to sunrise.');
  }, [route]);

  const project = route.page === 'work' && PROJECTS.find((p) => p.id === route.id);
  const note = route.page === 'note' && FIELD_NOTES.find((n) => n.slug === route.id);
  const key = route.page === 'work' || route.page === 'note' ? `${route.page}-${route.id}` : route.page;

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); const main = document.querySelector<HTMLElement>('main'); if (main) { main.tabIndex = -1; main.focus({ preventScroll: true }); } }}>Skip to content</a>
      <Nav />
      <Suspense fallback={<div className="waiting" />}>
        <Settle key={key} section={route.page === 'home' ? route.section : undefined}>
          {route.page === 'home' ? <Home /> : project ? <Work project={project} /> : note ? <Note note={note} /> : <Missing />}
        </Settle>
      </Suspense>
      <Iris />
    </>
  );
}
