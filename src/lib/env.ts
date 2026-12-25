/** Resolve a file in /public for any base path. */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isPhone = () => window.matchMedia('(max-width: 820px)').matches;

let power: 'low' | 'mid' | 'high' | undefined;
/** What the graphics can carry: phones are low, built-in laptop chips mid, cards high. */
export function tier() {
  if (power) return power;
  if (isPhone()) return (power = 'low');
  const gl = document.createElement('canvas').getContext('webgl2');
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const name = gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : '';
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return (power = /nvidia|geforce|rtx|gtx|quadro|radeon (rx|pro)|apple m\d|apple gpu|arc\(tm\) a/i.test(name) ? 'high' : 'mid');
}

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
