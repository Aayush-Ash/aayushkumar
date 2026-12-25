import * as THREE from 'three';
import { Stage } from './Stage';
import { clamp, isPhone, smooth } from '../lib/env';

/** Four point-built figures that turn into one another: agent graph, eye, layered screens, data stack. */
type Vec = [number, number, number];
const TAU = Math.PI * 2;
const rnd = (a = 1) => (Math.random() * 2 - 1) * a;

const ball = (c: Vec, r: number): Vec => {
  const y = rnd(), t = Math.random() * TAU, k = Math.sqrt(1 - y * y) * r;
  return [c[0] + Math.cos(t) * k, c[1] + y * r, c[2] + Math.sin(t) * k];
};

function graph(): () => Vec {
  const nodes: Vec[] = [[0, 0, 0], [-1.6, 1.1, 0.3], [1.5, 1.2, -0.4], [-1.7, -0.9, -0.5], [1.7, -0.8, 0.5], [0, 1.9, 0.2], [0.1, -1.8, -0.2], [2.5, 0.2, -0.2], [-2.5, 0.2, 0.1]];
  const links = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 5], [2, 5], [2, 7], [4, 7], [1, 8], [3, 8], [3, 6], [4, 6]];
  return () => {
    if (Math.random() < 0.62) {
      const i = Math.random() < 0.3 ? 0 : 1 + Math.floor(Math.random() * 8);
      return ball(nodes[i], i ? 0.27 : 0.55);
    }
    const [a, b] = links[Math.floor(Math.random() * links.length)];
    const t = Math.random();
    return [0, 1, 2].map((k) => nodes[a][k] + (nodes[b][k] - nodes[a][k]) * t + rnd(0.018)) as Vec;
  };
}

const eye = (): Vec => {
  const r = Math.random();
  if (r < 0.3) {
    const x = rnd(2.6), k = 1.35 * (1 - (x / 2.6) ** 2);
    return [x, (Math.random() < 0.5 ? 1 : -1) * k + rnd(0.02), 0.3 - Math.abs(x) * 0.2];
  }
  if (r < 0.72) {
    const a = Math.floor(Math.random() * 72) / 72 * TAU, d = 0.52 + Math.random() * 0.58;
    return [Math.cos(a) * d, Math.sin(a) * d, 0.35 - d * 0.16 + rnd(0.02)];
  }
  if (r < 0.86) {
    const a = Math.random() * TAU;
    return [Math.cos(a) * 1.14, Math.sin(a) * 1.14, 0.2 + rnd(0.03)];
  }
  const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 0.42;
  return [Math.cos(a) * d, Math.sin(a) * d, 0.42];
};

const screens = (): Vec => {
  const n = Math.floor(Math.random() * 3), w = 1.75, h = 1.08;
  const c: Vec = [(n - 1) * 0.62, (n - 1) * 0.5, (1 - n) * 0.95];
  const r = Math.random();
  let x: number, y: number;
  if (r < 0.42) {
    if (Math.random() < 0.6) [x, y] = [rnd(w), (Math.random() < 0.5 ? 1 : -1) * h];
    else [x, y] = [(Math.random() < 0.5 ? 1 : -1) * w, rnd(h)];
  } else if (r < 0.52) [x, y] = [rnd(w), h - 0.26];
  else if (n === 0 || r < 0.7) {
    const row = Math.floor(Math.random() * 4);
    [x, y] = [-w + 0.25 + Math.random() * (1.9 - row * 0.35), 0.4 - row * 0.3 + rnd(0.03)];
  } else [x, y] = [0.5 + Math.random() * 1, -0.75 + Math.random() * 1.25];
  return [c[0] + x, c[1] + y, c[2] + rnd(0.015)];
};

const stack = (): Vec => {
  const n = Math.floor(Math.random() * 3), a = Math.random() * TAU, y0 = (n - 1) * 1.15;
  const r = Math.random(), R = 1.35;
  if (r < 0.5) return [Math.cos(a) * R, y0 + rnd(0.4), Math.sin(a) * R];
  if (r < 0.72) return [Math.cos(a) * R, y0 + (Math.random() < 0.5 ? 0.42 : -0.42), Math.sin(a) * R];
  if (r < 0.86) {
    const d = Math.sqrt(Math.random()) * R;
    return [Math.cos(a) * d, y0 + 0.42, Math.sin(a) * d];
  }
  return [Math.cos(a) * 2.25, Math.sin(a * 3) * 0.12 + (n - 1) * 0.1, Math.sin(a) * 2.25];
};

export class Morph {
  /** 0 to 3, set by scroll. */
  value = 0;
  private stage: Stage;
  private uniforms = { uA: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 }, uFrom: { value: 0 }, uCam: { value: 10 } };
  private pts: THREE.Points;
  private shown = 0;

  constructor(host: HTMLElement) {
    this.stage = new Stage(host, { fov: 34, maxRatio: 1.75, onFrame: this.frame, onResize: this.size });
    this.stage.renderer.toneMapping = THREE.NoToneMapping;
    const n = isPhone() ? 9000 : 17000;
    const geo = new THREE.BufferGeometry();
    [graph(), eye, screens, stack].forEach((make, i) => {
      const a = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) a.set(make(), k * 3);
      geo.setAttribute(i ? `p${i}` : 'position', new THREE.BufferAttribute(a, 3));
    });
    const seed = new Float32Array(n);
    for (let k = 0; k < n; k++) seed[k] = Math.random();
    geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    this.uniforms.uPx.value = this.stage.renderer.getPixelRatio();
    this.pts = new THREE.Points(
      geo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: this.uniforms,
        vertexShader: `attribute vec3 p1, p2, p3; attribute float seed; uniform float uA, uFrom, uTime, uPx; varying float vS, vZ;
          vec3 pick(float i){ return i < .5 ? position : i < 1.5 ? p1 : i < 2.5 ? p2 : p3; }
          void main(){
            float t = smoothstep(seed * .35, .65 + seed * .35, uA);
            vec3 a = pick(uFrom), b = pick(uFrom + 1.);
            vec3 p = mix(a, b, t);
            float arc = sin(t * 3.14159);
            float w = arc * (1.1 + seed * 1.4);
            p.xz = mat2(cos(w), -sin(w), sin(w), cos(w)) * p.xz;
            p *= 1. + arc * .32 * (seed + .3);
            p += sin(vec3(uTime * .7 + seed * 40., uTime * .6 + seed * 70., uTime * .8 + seed * 20.)) * .014;
            vS = seed;
            vec4 mv = modelViewMatrix * vec4(p, 1.); vZ = -mv.z;
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (seed > .95 ? 5.5 : 2.1 + seed * 1.5) * uPx * (vZ > 13. ? .8 : 9. / vZ);
          }`,
        fragmentShader: `varying float vS, vZ; uniform float uCam; void main(){
            float d = length(gl_PointCoord - .5); if (d > .5) discard;
            vec3 ink = vS > .84 ? vec3(.80, .20, .06) : vec3(.17, .05, .06);
            gl_FragColor = vec4(ink, smoothstep(.5, .38, d) * clamp(1.75 - (vZ - uCam + 9.6) * .11, .25, 1.));
          }`,
      }),
    );
    this.pts.frustumCulled = false;
    this.stage.scene.add(this.pts);
    this.size(this.stage.width, this.stage.height);
  }

  private size = (w: number, h: number) => {
    if (!this.stage) return;
    const tall = w / h < 0.9;
    this.stage.camera.position.set(0, 0, tall ? 19.5 : 10.6);
    this.uniforms.uCam.value = this.stage.camera.position.z;
    // On wide screens the figure lives in the right half, on phones in the upper half.
    this.stage.camera.setViewOffset(w, h, tall ? 0 : -w * 0.22, tall ? h * 0.13 : 0, w, h);
  };

  private frame = (time: number, dt: number) => {
    this.shown += (this.value - this.shown) * (1 - Math.exp(-dt * 6));
    const from = clamp(Math.floor(this.shown), 0, 2);
    this.uniforms.uFrom.value = from;
    this.uniforms.uA.value = smooth(clamp((this.shown - from - 0.15) / 0.7));
    this.uniforms.uTime.value = time;
    this.pts.rotation.y = Math.sin(time * 0.25) * 0.4;
    this.pts.rotation.x = 0.12 + Math.sin(time * 0.31) * 0.08;
  };

  dispose() {
    this.stage.dispose();
  }
}
