import { useSyncExternalStore } from 'react';

/**
 * A very small router.
 * Normal builds use clean URLs (/work/mojito). Set VITE_HASH_ROUTES=1 for hosts
 * that cannot rewrite URLs; the same pages then live at #work-mojito.
 */
export type Route =
  | { page: 'home'; section?: string }
  | { page: 'work'; id: string }
  | { page: 'note'; id: string }
  | { page: 'missing' };

export const HASH_ROUTES = import.meta.env.VITE_HASH_ROUTES === '1';
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export function href(route: Route): string {
  if (route.page === 'home') {
    if (route.section) return HASH_ROUTES ? `#${route.section}` : `${base}/#${route.section}`;
    return HASH_ROUTES ? '#' : `${base}/`;
  }
  if (route.page === 'missing') return href({ page: 'home' });
  const dir = route.page === 'work' ? 'work' : 'notes';
  return HASH_ROUTES ? `#${dir}-${route.id}` : `${base}/${dir}/${route.id}`;
}

function parse(): Route {
  const hash = location.hash.slice(1);
  const source = HASH_ROUTES
    ? hash.replace(/^(work|notes)-/, '/$1/')
    : location.pathname.slice(base.length) || '/';
  const match = source.match(/^\/(work|notes)\/([\w-]+)\/?$/);
  if (match) return { page: match[1] === 'work' ? 'work' : 'note', id: match[2] };
  if (HASH_ROUTES || /^\/(index\.html)?$/.test(source)) {
    return { page: 'home', section: hash || undefined };
  }
  return { page: 'missing' };
}

let current = parse();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const getRoute = () => current;

/** Going back returns you to where you were, not to the top. */
const positions = new Map<string, number>();
let resume = 0;
export const resumeAt = () => resume;

export function commit(route: Route) {
  positions.set(href(current), scrollY);
  resume = 0;
  current = route;
  try {
    history.pushState(null, '', href(route));
  } catch {
    // Some embedded previews do not allow history changes; the page still switches.
  }
  emit();
}

const onPop = () => {
  const y = scrollY;
  const from = href(current);
  current = parse();
  if (href(current) !== from) {
    positions.set(from, y);
    resume = positions.get(href(current)) ?? 0;
  }
  emit();
};
window.addEventListener('popstate', onPop);
if (HASH_ROUTES) window.addEventListener('hashchange', onPop);

export const useRoute = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getRoute,
  );
