import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Stage } from './Stage';
import { clamp, mix, smooth, tier } from '../lib/env';

const COLS = 15, ROWS = 10, N = COLS * ROWS;
const INK = '#2b0f1d', CREAM = '#fff0dc', DAWN = '#ffc489', WHITE = '#fffaf2', EMBER = '#d9430f';

interface Block {
  p: THREE.Vector3;
  s: THREE.Vector3;
  q: THREE.Quaternion;
  c: THREE.Color;
}
const block = (p: [number, number, number], s: [number, number, number], c: string, r: [number, number, number] = [0, 0, 0]): Block => ({
  p: new THREE.Vector3(...p), s: new THREE.Vector3(...s), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), c: new THREE.Color(c),
});
const rnd = (i: number) => {
  const s = Math.sin(i * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

/** Loose blocks: everything a project starts with, in no order at all. */
const loose = () =>
  Array.from({ length: N }, (_, i) => {
    const s = 0.24 + rnd(i) * 0.42;
    const high = rnd(i + 9) > 0.72;
    return block([(rnd(i + 1) - 0.5) * 19, high ? 1 + rnd(i + 5) * 4.4 : s / 2, (rnd(i + 2) - 0.5) * 9], [s, s, s], [INK, CREAM, DAWN, WHITE, EMBER][i % 5], [high ? rnd(i + 3) * 6 : 0, rnd(i + 4) * 6, high ? rnd(i + 6) * 6 : 0]);
  });

/** A route map: five places and the ways between them. */
const plan = () => {
  const out: Block[] = [];
  const at: [number, number][] = [[-4.4, 0.2], [-0.7, 0], [3.9, -2.7], [4.4, 0], [3.9, 2.7]];
  at.forEach(([x, z], k) => {
    for (let i = 0; i < 9; i++) {
      const h = k === 1 ? 0.8 + rnd(i * 3 + 1) * 1.5 : 0.25 + rnd(i * 7 + k) * 0.7;
      out.push(block([x + ((i % 3) - 1) * 0.52, h / 2, z + (Math.floor(i / 3) - 1) * 0.52], [0.48, h, 0.48], k === 1 ? INK : i % 4 === k % 4 ? WHITE : CREAM));
    }
  });
  const roads: [number, number][] = [[0, 1], [1, 2], [1, 3], [1, 4]];
  const per = Math.floor((N - out.length) / roads.length);
  roads.forEach(([a, b]) => {
    const A = at[a], B = at[b];
    for (let i = 0; i < per; i++) {
      const t = 0.17 + ((i + 0.5) / per) * 0.66, u = smooth(t);
      const x = mix(A[0], B[0], t), z = mix(A[1], B[1], u);
      out.push(block([x, 0.06, z], [0.13, 0.12, 0.34], i % 3 ? DAWN : WHITE, [0, Math.atan2(-(B[1] - A[1]) * 1.6, B[0] - A[0]) * (Math.sin(t * Math.PI)), 0]));
    }
  });
  while (out.length < N) out.push(block([-6 + rnd(out.length) * 1.2, 0.1, 2.4 + rnd(out.length + 2)], [0.2, 0.2, 0.2], DAWN));
  return out;
};

/** A field of columns that the frame loop turns into a moving wave. */
const wave = () =>
  Array.from({ length: N }, (_, i) => {
    const x = i % COLS, z = Math.floor(i / COLS);
    return block([(x - 7) * 0.62, 0.5, (z - 4.5) * 0.62], [0.52, 1, 0.52], x === 7 ? WHITE : z % 3 === 1 ? DAWN : (x + z) % 4 ? CREAM : INK);
  });

/** The finished page, standing up. */
const page = () =>
  Array.from({ length: N }, (_, i) => {
    const x = i % COLS, y = Math.floor(i / COLS);
    let c = WHITE, d = 0.16;
    if (y === 9) [c, d] = [x < 3 ? [EMBER, DAWN, CREAM][x] : INK, 0.24];
    else if (y >= 5) {
      const sun = Math.hypot(x - 11, y - 6.5) < 2.2;
      if (x > 7) [c, d] = [sun ? DAWN : EMBER, sun ? 0.5 : 0.2];
      else if ((y === 8 && x > 0 && x < 7) || (y === 7 && x > 0 && x < 5)) [c, d] = [INK, 0.34];
      else if (y === 5 && x > 0 && x < 3) [c, d] = [EMBER, 0.4];
    } else if (y >= 1 && y <= 3 && x % 5 !== 4) [c, d] = [y === 3 || y === 2 ? DAWN : CREAM, 0.34];
    else if (y === 0) [c, d] = [INK, 0.2];
    return block([(x - 7) * 0.5, 0.42 + y * 0.5, d / 2], [0.485, 0.485, d], c);
  });

/** The same hundred and fifty blocks, rearranged into every stage of a build. */
export class Forge {
  /** 0 loose, 1 mapped, 2 in motion, 3 shipped. */
  value = 0;
  mx = 0;
  private stage: Stage;
  private mesh: THREE.InstancedMesh;
  private root = new THREE.Group();
  private sets = [loose(), plan(), wave(), page()];
  private eye = { v: 0, mx: 0 };

  constructor(host: HTMLElement) {
    this.stage = new Stage(host, { fov: 26, environment: true, maxRatio: tier() === 'high' ? 1.75 : 1.25, onFrame: this.frame, onResize: this.fit });
    const { renderer, scene } = this.stage;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.NoToneMapping;
    scene.environmentIntensity = 0.55;
    const sun = new THREE.DirectionalLight('#fff2de', 2.5);
    sun.position.set(-6, 11, 7);
    sun.castShadow = true;
    const map = tier() === 'high' ? 2048 : 1024;
    sun.shadow.mapSize.set(map, map);
    sun.shadow.radius = 5;
    sun.shadow.normalBias = 0.04;
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -9, near: 1, far: 34 });
    this.mesh = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 3, 0.07), new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.35 }), N);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.sets[0].forEach((b, i) => this.mesh.setColorAt(i, b.c));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 50).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#6b1406', opacity: 0.55 }));
    floor.receiveShadow = true;
    this.root.add(this.mesh);
    scene.add(sun, floor, this.root);
    this.fit();
  }

  private fit = () => {
    if (!this.stage) return;
    const cam = this.stage.camera;
    const tall = cam.aspect < 0.9;
    const far = Math.max(21, 11 / Math.tan((cam.fov * Math.PI) / 360) / cam.aspect / (tall ? 1.9 : 1.15));
    cam.position.set(0, far * 0.36, far * 0.93);
    cam.lookAt(0, tall ? -far * 0.045 : -far * 0.005, 0);
  };

  private m = new THREE.Matrix4();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  private q = new THREE.Quaternion();
  private e = new THREE.Quaternion();
  private c = new THREE.Color();

  private frame = (time: number, dt: number) => {
    const k = 1 - Math.exp(-dt * 6);
    this.eye.v = mix(this.eye.v, this.value, k);
    this.eye.mx = mix(this.eye.mx, this.mx, k * 0.5);
    const v = clamp(this.eye.v, 0, 2.999);
    const a = Math.floor(v), f = v - a;
    const from = this.sets[a], to = this.sets[a + 1];
    const { m, p, s, q, e, c } = this;
    const bar = (i: number) => {
      const x = (i % COLS) - 7, z = Math.floor(i / COLS) - 4.5;
      return 0.25 + 1.15 * (1 + Math.sin(x * 0.55 + time * 1.7) * Math.cos(z * 0.6 - time * 1.1)) * Math.exp(-(x * x) / 60);
    };
    for (let i = 0; i < N; i++) {
      const A = from[i], B = to[i];
      const t = smooth(clamp((f - rnd(i + 31) * 0.42) / 0.55));
      p.lerpVectors(A.p, B.p, t);
      s.lerpVectors(A.s, B.s, t);
      q.slerpQuaternions(A.q, B.q, t);
      // The wave stage has living heights.
      const w = a === 1 ? t : a === 2 ? 1 - t : 0;
      if (w > 0) {
        const h = bar(i);
        s.y = mix(s.y, h, w);
        p.y = mix(p.y, h / 2, w);
      }
      const hop = Math.sin(t * Math.PI);
      p.y += hop * (1.4 + rnd(i + 3) * 2.4);
      e.setFromEuler(this.spin.set(hop * (rnd(i) - 0.5) * 4, hop * (rnd(i + 1) - 0.5) * 4, 0));
      q.multiply(e);
      if (a === 0 && A.p.y > 0.6) p.y += Math.sin(time * 0.8 + i) * 0.16 * (1 - t);
      this.mesh.setMatrixAt(i, m.compose(p, q, s));
      this.mesh.setColorAt(i, c.lerpColors(A.c, B.c, t));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.instanceColor!.needsUpdate = true;
    const up = smooth(clamp((v - 2.6) / 0.4));
    this.root.rotation.y = mix(-0.32 + v * 0.16, -0.26, up) + this.eye.mx * 0.12 + Math.sin(time * 0.35) * 0.05;
    this.root.scale.setScalar(1 - up * 0.17);
    this.root.position.y = up * (0.35 + Math.sin(time * 0.9) * 0.12);
  };
  private spin = new THREE.Euler();

  dispose() {
    this.mesh.dispose();
    this.stage.dispose();
  }
}
