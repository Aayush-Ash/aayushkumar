import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { ProjectVisualType } from '../data/portfolioData';

/** One hand-built object per project. Each fits a sphere of about radius 1.6. */
export interface Prop {
  group: THREE.Group;
  update: (time: number) => void;
}

type Mat = THREE.MeshPhysicalMaterialParameters;
const mat = (color: string | number, o: Mat = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, ...o });
const metal = (color: string, roughness = 0.18) => mat(color, { metalness: 1, roughness });
const glass = (color: string, hq: boolean, o: Mat = {}) =>
  hq
    ? mat(color, { transmission: 1, thickness: 0.4, ior: 1.5, roughness: 0.02, side: THREE.DoubleSide, ...o })
    : mat(color, { transparent: true, opacity: 0.3, roughness: 0.02, side: THREE.DoubleSide, depthWrite: false, ...o });

const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0]) => {
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(...p);
  mesh.rotation.set(...r);
  g.add(mesh);
  return mesh;
};
const lathe = (pts: [number, number][], seg = 72) =>
  new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

/** Brilliant-cut stone. */
function gem(r: number) {
  const n = 8;
  const ring = (rad: number, y: number, off: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i + off) / n) * Math.PI * 2;
      return [Math.cos(a) * rad, y, Math.sin(a) * rad];
    });
  const table = ring(r * 0.56, r * 0.36, 0), crown = ring(r * 0.84, r * 0.2, 0.5), girdle = ring(r, 0, 0), pav = ring(r * 0.5, -r * 0.44, 0.5);
  const top = [0, r * 0.36, 0], tip = [0, -r * 0.86, 0];
  const v: number[] = [];
  const tri = (...p: number[][]) => p.forEach((q) => v.push(...q));
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    tri(top, table[j], table[i]);
    tri(table[i], table[j], crown[i]);
    tri(crown[i], table[j], crown[j]);
    tri(crown[i], crown[j], girdle[j]);
    tri(table[i], crown[i], girdle[i]);
    tri(crown[i], girdle[j], girdle[i]);
    tri(girdle[i], girdle[j], pav[i]);
    tri(pav[i], girdle[j], pav[j]);
    tri(pav[i], pav[j], tip);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Silver ring for the jewellery house. */
const luxury = (hq: boolean): Prop => {
  const g = new THREE.Group();
  const silver = metal('#f1ece6', 0.12);
  add(g, new THREE.TorusGeometry(1.05, 0.11, 32, 120), silver, [0, -0.35, 0]);
  add(g, new THREE.TorusGeometry(1.05, 0.035, 16, 120), metal('#e0a45a', 0.2), [0, -0.35, 0.1]);
  add(g, new THREE.TorusGeometry(1.05, 0.035, 16, 120), metal('#e0a45a', 0.2), [0, -0.35, -0.1]);
  const stone = add(g, gem(0.52), mat('#fff6ea', hq
    ? { transmission: 0.85, thickness: 0.7, ior: 2.2, dispersion: 4, roughness: 0, flatShading: true, envMapIntensity: 2.2, side: THREE.DoubleSide }
    : { metalness: 0.35, roughness: 0.02, flatShading: true, envMapIntensity: 2.4, side: THREE.DoubleSide }), [0, 1.17, 0]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    add(g, new THREE.CapsuleGeometry(0.035, 0.42, 6, 12), silver, [Math.cos(a) * 0.42, 1.03, Math.sin(a) * 0.42], [Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45]);
  }
  for (let s = -1; s <= 1; s += 2)
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 2 + s * (0.42 + i * 0.16);
      add(g, gem(0.09 - i * 0.006), stone.material as THREE.Material, [Math.cos(a) * 1.17, Math.sin(a) * 1.17 - 0.35, 0], [0, 0, a - Math.PI / 2]);
    }
  return { group: g, update: (t) => void (stone.rotation.y = t * 0.3) };
};

/** A pair of mugwort muscle tappers. */
const commerce = (): Prop => {
  const g = new THREE.Group();
  const wood = mat('#cfa468', { roughness: 0.6, sheen: 0.4 });
  const make = (color: string, x: number, tilt: number) => {
    const s = new THREE.Group();
    add(s, new THREE.CapsuleGeometry(0.085, 1.9, 12, 32), wood, [0, -0.55, 0]);
    add(s, new THREE.CylinderGeometry(0.11, 0.11, 0.5, 32), mat('#3a2a1c', { roughness: 0.7 }), [0, -1.25, 0]);
    add(s, new THREE.SphereGeometry(0.52, 64, 48), mat(color, { roughness: 0.95, sheen: 1, sheenColor: new THREE.Color('#e9f0c8') }), [0, 0.75, 0]);
    for (let i = 0; i < 7; i++) add(s, new THREE.TorusGeometry(0.525, 0.012, 8, 64), mat('#f3ead2', { roughness: 0.9 }), [0, 0.75, 0], [0.4 + i * 0.45, i * 0.8, 0]);
    s.position.x = x;
    s.rotation.z = tilt;
    g.add(s);
    return s;
  };
  const a = make('#6d7f3a', -0.42, 0.34), b = make('#7a4470', 0.42, -0.34);
  return {
    group: g,
    update: (t) => {
      a.rotation.z = 0.34 + Math.max(0, Math.sin(t * 2.6)) ** 6 * 0.22;
      b.rotation.z = -0.34 - Math.max(0, Math.sin(t * 2.6 + Math.PI)) ** 6 * 0.22;
    },
  };
};

/** A sliced avocado, for the nutrition practice. */
const wellness = (): Prop => {
  const g = new THREE.Group();
  const outline = (k: number) => {
    const s = new THREE.Shape();
    for (let i = 0; i <= 90; i++) {
      const a = (i / 90) * Math.PI * 2;
      const r = (0.98 - 0.2 * Math.sin(a) + 0.05 * Math.cos(2 * a)) * k;
      const x = Math.cos(a) * r * 0.98, y = Math.sin(a) * r * 1.32;
      if (i) s.lineTo(x, y);
      else s.moveTo(x, y);
    }
    return s;
  };
  const halfShell = (side: 1 | -1) => {
    const h = new THREE.Group();
    const skin = new THREE.SphereGeometry(1, 72, 48, 0, Math.PI);
    const p = skin.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const a = Math.atan2(y, x);
      const k = 0.98 - 0.2 * Math.sin(a) * Math.hypot(x, y) + 0.05 * Math.cos(2 * a) * Math.hypot(x, y);
      const bump = 1 + Math.sin(x * 21) * Math.sin(y * 19) * Math.sin(z * 23) * 0.012;
      p.setXYZ(i, x * k * 0.98 * bump, y * k * 1.32 * bump, -z * 0.62 * bump);
    }
    skin.computeVertexNormals();
    add(h, skin, mat('#1d3a1a', { roughness: 0.55, side: THREE.DoubleSide, clearcoat: 0.4 }));
    add(h, new THREE.ShapeGeometry(outline(1), 90), mat('#7fa63a', { roughness: 0.6 }), [0, 0, 0.002]);
    add(h, new THREE.ShapeGeometry(outline(0.93), 90), mat('#c9d96a', { roughness: 0.5, clearcoat: 0.5 }), [0, 0, 0.006]);
    add(h, new THREE.ShapeGeometry(outline(0.72), 90), mat('#eff0a6', { roughness: 0.45, clearcoat: 0.6 }), [0, 0, 0.01]);
    if (side > 0) add(h, new THREE.SphereGeometry(0.4, 48, 32), mat('#6b3a1c', { roughness: 0.3, clearcoat: 1 }), [0, -0.3, 0.06]);
    else add(h, new THREE.CircleGeometry(0.39, 48), mat('#b9bf5c', { roughness: 0.7 }), [0, -0.3, 0.014]);
    h.scale.setScalar(0.92);
    g.add(h);
    return h;
  };
  const a = halfShell(1), b = halfShell(-1);
  a.position.set(-0.72, -0.05, 0.35);
  a.rotation.set(-0.1, 0.35, 0.22);
  b.position.set(0.82, 0.12, -0.35);
  b.rotation.set(-0.05, -0.4, -0.28);
  return {
    group: g,
    update: (t) => {
      a.position.y = -0.05 + Math.sin(t * 0.9) * 0.05;
      b.position.y = 0.12 + Math.sin(t * 0.9 + 1.7) * 0.06;
    },
  };
};

/** Neural sphere that breathes like a voice. */
const hologram = (): Prop => {
  const g = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(1.35, 7);
  const base = geo.attributes.position.array.slice() as Float32Array;
  const wire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.35, 5)), new THREE.LineBasicMaterial({ color: '#35d5e2', transparent: true, opacity: 0.22 }));
  const dots = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#8ff4fb', size: 0.034, transparent: true, opacity: 0.95 }));
  const core = add(g, new THREE.IcosahedronGeometry(0.62, 12), mat('#062a33', { metalness: 0.6, roughness: 0.15, emissive: '#0e8f9c', emissiveIntensity: 0.6 }));
  const rings = [0, 1, 2].map((i) => add(g, new THREE.TorusGeometry(1.52 + i * 0.09, 0.008, 8, 160), new THREE.MeshBasicMaterial({ color: i === 1 ? '#ffb27a' : '#35d5e2' }), [0, 0, 0], [1.1 + i * 0.5, i, 0]));
  g.add(wire, dots);
  return {
    group: g,
    update: (t) => {
      const p = geo.attributes.position;
      const voice = 0.5 + 0.5 * Math.sin(t * 2.1) * Math.sin(t * 5.3);
      for (let i = 0; i < p.count; i++) {
        const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
        const k = 1 + Math.sin(y * 7 + t * 4) * Math.sin(x * 5 - t * 2) * 0.05 * voice;
        p.setXYZ(i, x * k, y * k, z * k);
      }
      p.needsUpdate = true;
      core.scale.setScalar(0.9 + voice * 0.16);
      rings.forEach((r, i) => (r.rotation.z = t * (0.3 + i * 0.2)));
    },
  };
};

/** Orbiting studio emblem. */
const studio = (): Prop => {
  const g = new THREE.Group();
  const core = add(g, new THREE.OctahedronGeometry(0.62), mat('#f2481a', { roughness: 0.25, clearcoat: 1, flatShading: true }));
  const cage = add(g, new THREE.OctahedronGeometry(0.86), mat('#181410', { wireframe: true }));
  const orbits = [0, 1, 2].map((i) => {
    const o = new THREE.Group();
    add(o, new THREE.TorusGeometry(1.15 + i * 0.22, 0.02, 12, 160), metal('#2a241e', 0.3), [0, 0, 0], [Math.PI / 2, 0, 0]);
    for (let k = 0; k <= i; k++) {
      const a = (k / (i + 1)) * Math.PI * 2;
      add(o, new THREE.SphereGeometry(0.13 - i * 0.015, 32, 24), i === 1 ? metal('#f6efe2') : mat('#f2481a', { clearcoat: 1, roughness: 0.2 }), [Math.cos(a) * (1.15 + i * 0.22), 0, Math.sin(a) * (1.15 + i * 0.22)]);
    }
    const tilt = new THREE.Group();
    tilt.rotation.set(0.35 - i * 0.4, 0, 0.25 * (i - 1) * 1.6);
    tilt.add(o);
    g.add(tilt);
    return o;
  });
  return {
    group: g,
    update: (t) => {
      core.rotation.y = t * 0.6;
      cage.rotation.y = -t * 0.35;
      orbits.forEach((o, i) => (o.rotation.y = t * (i % 2 ? -0.4 : 0.35)));
    },
  };
};

/** Lead cards moving through a seven-stage pipeline. */
const crm = (): Prop => {
  const g = new THREE.Group();
  const cards = Array.from({ length: 7 }, (_, i) => {
    const c = new THREE.Group();
    add(c, new RoundedBoxGeometry(1.7, 1.05, 0.07, 4, 0.05), mat(i === 3 ? '#ff3d9a' : '#6a1a46', { roughness: 0.3, clearcoat: 1 }));
    const line = (w: number, x: number, y: number, col: string) => add(c, new RoundedBoxGeometry(w, 0.07, 0.02, 2, 0.01), mat(col, { roughness: 0.5 }), [x, y, 0.045]);
    line(0.7, -0.35, 0.28, i === 3 ? '#19060f' : '#ff3d9a');
    line(1.2, -0.1, 0.08, i === 3 ? '#6d1140' : '#c9799f');
    line(0.95, -0.22, -0.08, i === 3 ? '#6d1140' : '#c9799f');
    add(c, new THREE.CylinderGeometry(0.1, 0.1, 0.03, 32), mat('#fde8f2'), [0.62, 0.3, 0.045], [Math.PI / 2, 0, 0]);
    g.add(c);
    return c;
  });
  return {
    group: g,
    update: (t) => {
      cards.forEach((c, i) => {
        const u = ((i + t * 0.22) % 7) - 3;
        c.position.set(u * 0.2, u * 0.36, -u * 0.36);
        c.rotation.set(-0.35, 0.35, 0);
        c.scale.setScalar(Math.min(1, Math.max(0.001, (3.4 - Math.abs(u)) * 1.4)));
      });
    },
  };
};

/** Dumbbell for the training lab. */
const fitness = (): Prop => {
  const g = new THREE.Group();
  const d = new THREE.Group();
  add(d, new THREE.CylinderGeometry(0.1, 0.1, 3, 48), metal('#d9dfe0', 0.25), [0, 0, 0], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 9; i++) add(d, new THREE.TorusGeometry(0.103, 0.012, 8, 40), metal('#9aa3a3', 0.4), [-0.4 + i * 0.1, 0, 0], [0, Math.PI / 2, 0]);
  const rubber = mat('#12180e', { roughness: 0.45, clearcoat: 0.6 });
  for (const s of [-1, 1]) {
    [0.78, 0.68, 0.5].forEach((r, i) => {
      const x = s * (0.72 + i * 0.24);
      const plate = add(d, new THREE.CylinderGeometry(r, r, 0.21, 6), rubber, [x, 0, 0], [0, 0, Math.PI / 2]);
      plate.rotation.x = Math.PI / 6;
      add(d, new THREE.TorusGeometry(r * 0.62, 0.02, 8, 64), mat('#f5ffd0', { roughness: 0.3 }), [x + s * 0.108, 0, 0], [0, Math.PI / 2, 0]);
    });
    add(d, new THREE.CylinderGeometry(0.16, 0.16, 0.14, 6), metal('#d9dfe0'), [s * 1.4, 0, 0], [0, 0, Math.PI / 2]);
  }
  d.rotation.z = 0.42;
  g.add(d);
  return { group: g, update: (t) => void (d.rotation.x = Math.sin(t * 0.8) * 0.4) };
};

/** A slice of the 3D keyboard. */
const keys = (): Prop => {
  const g = new THREE.Group();
  add(g, new RoundedBoxGeometry(3.1, 0.34, 1.9, 4, 0.12), mat('#c4204b', { roughness: 0.3, clearcoat: 0.8 }), [0, -0.3, 0]);
  const caps: THREE.Mesh[] = [];
  const cap = new RoundedBoxGeometry(0.42, 0.34, 0.42, 4, 0.08);
  const cream = mat('#fff4ea', { roughness: 0.45 }), pink = mat('#ff9db4', { roughness: 0.45 }), dark = mat('#4a1024', { roughness: 0.45 });
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 6; c++) {
      const m = (r === 0 && c === 5) || (r === 2 && c === 0) ? dark : (r + c) % 5 === 0 ? pink : cream;
      caps.push(add(g, cap, m, [-1.2 + c * 0.48, 0.02, -0.6 + r * 0.48]));
    }
  caps.push(add(g, new RoundedBoxGeometry(1.86, 0.34, 0.38, 4, 0.08), pink, [0, 0.02, 0.8]));
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, -0.14);
  petalShape.bezierCurveTo(0.16, -0.05, 0.12, 0.13, 0.02, 0.13);
  petalShape.lineTo(0, 0.09);
  petalShape.lineTo(-0.02, 0.13);
  petalShape.bezierCurveTo(-0.12, 0.13, -0.16, -0.05, 0, -0.14);
  const petals = Array.from({ length: 16 }, (_, i) => add(g, new THREE.ShapeGeometry(petalShape), mat('#ff7f9f', { side: THREE.DoubleSide, roughness: 0.6 }), [0, 0, 0], [i, i * 2, i * 3]));
  return {
    group: g,
    update: (t) => {
      caps.forEach((c, i) => {
        const hit = Math.max(0, Math.sin(t * 3.1 + i * 2.399)) ** 24;
        c.position.y = 0.02 - hit * 0.13;
      });
      petals.forEach((p, i) => {
        const u = (t * 0.09 + i / 16) % 1;
        p.position.set(Math.sin(i * 5.1 + u * 5) * 1.7, 1.7 - u * 3.2, Math.cos(i * 3.7 + u * 3) * 1.1 + 0.3);
        p.rotation.x = i + t * 0.8;
        p.rotation.y = i * 2 + t * 0.6;
      });
    },
  };
};

/** Helmet with a live target reticle. */
const vision = (): Prop => {
  const g = new THREE.Group();
  const shell = mat('#1d3644', { metalness: 0.75, roughness: 0.28, clearcoat: 1 });
  const dome = new THREE.SphereGeometry(1.05, 72, 56);
  const p = dome.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), z = p.getZ(i), x = p.getX(i);
    const jaw = y < 0 ? 1 + y * 0.16 : 1;
    p.setXYZ(i, x * 0.86 * jaw, y * 1.08, z * (y < -0.2 && z > 0 ? 1.12 : 1.02));
  }
  dome.computeVertexNormals();
  add(g, dome, shell);
  add(g, new THREE.SphereGeometry(1.1, 64, 32, Math.PI * 0.17, Math.PI * 0.66, Math.PI * 0.32, Math.PI * 0.23), mat('#ffb648', { metalness: 0.9, roughness: 0.06, side: THREE.DoubleSide, emissive: '#ff8a1e', emissiveIntensity: 0.25 }), [0, 0.02, 0.05]).scale.x = 0.88;
  add(g, new RoundedBoxGeometry(0.12, 0.5, 1.5, 4, 0.05), metal('#ffb648', 0.3), [0, 0.95, -0.08]);
  for (const s of [-1, 1]) {
    add(g, new THREE.CylinderGeometry(0.3, 0.34, 0.16, 40), metal('#0c1a22', 0.35), [s * 0.92, -0.05, -0.05], [0, 0, Math.PI / 2]);
    add(g, new THREE.TorusGeometry(0.2, 0.025, 10, 48), new THREE.MeshBasicMaterial({ color: '#ffb648' }), [s * 1.01, -0.05, -0.05], [0, Math.PI / 2, 0]);
    for (let i = 0; i < 3; i++) add(g, new RoundedBoxGeometry(0.2, 0.035, 0.06, 2, 0.015), metal('#0a1218', 0.5), [s * 0.24, -0.72 - i * 0.075, 0.86 - i * 0.05], [0.4, s * 0.25, 0]);
  }
  const hud = new THREE.Group();
  const glow = new THREE.MeshBasicMaterial({ color: '#7fe3ff', transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  add(hud, new THREE.RingGeometry(0.5, 0.515, 80), glow);
  const dash = Array.from({ length: 16 }, (_, i) => add(hud, new THREE.RingGeometry(0.6, 0.64, 12, 1, (i / 16) * Math.PI * 2, 0.2), glow));
  for (const [x, y, r] of [[-0.85, 0.6, 0], [0.85, 0.6, -Math.PI / 2], [0.85, -0.6, Math.PI], [-0.85, -0.6, Math.PI / 2]] as const) {
    const c = new THREE.Group();
    add(c, new THREE.PlaneGeometry(0.24, 0.018), glow, [0.12, 0, 0]);
    add(c, new THREE.PlaneGeometry(0.018, 0.24), glow, [0, -0.12, 0]);
    c.position.set(x, y, 0);
    c.rotation.z = r;
    hud.add(c);
  }
  hud.position.set(0, 0.15, 1.65);
  g.add(hud);
  return {
    group: g,
    update: (t) => {
      dash.forEach((d) => (d.rotation.z = t * 0.5));
      hud.position.x = Math.sin(t * 0.7) * 0.18;
      hud.position.y = 0.15 + Math.cos(t * 0.9) * 0.1;
    },
  };
};

/** The mojito, poured. */
const mojito = (hq: boolean): Prop => {
  const g = new THREE.Group();
  g.scale.setScalar(0.9);
  // A thin clear shell with a bright lip, so the drink inside does the talking.
  const clear = mat('#eafff0', { transparent: true, opacity: hq ? 0.2 : 0.16, roughness: 0.02, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 });
  const cup = lathe([[0.05, -0.35], [0.1, -0.24], [1.22, 0.92]]);
  add(g, cup, clear).renderOrder = 3;
  add(g, new THREE.TorusGeometry(1.21, 0.014, 12, 120), mat('#f6fff8', { transparent: true, opacity: 0.85, roughness: 0.05 }), [0, 0.92, 0], [Math.PI / 2, 0, 0]);
  add(g, lathe([[0, -1.55], [0.72, -1.55], [0.75, -1.52], [0.72, -1.49], [0.14, -1.43], [0.06, -1.32], [0.045, -0.9], [0.05, -0.35], [0, -0.3]]), mat('#dff5e6', { transparent: true, opacity: 0.5, roughness: 0.03, clearcoat: 1, envMapIntensity: 1.5 }));
  const pour = lathe([[0, -0.2], [0.09, -0.2], [0.3, 0.02], [0.52, 0.25], [0.73, 0.46], [0.94, 0.67], [0, 0.67]]);
  const tones = new Float32Array(pour.attributes.position.count * 3);
  const low = new THREE.Color('#0d7a45'), high = new THREE.Color('#c9f25a'), tone = new THREE.Color();
  for (let i = 0; i < pour.attributes.position.count; i++) tone.lerpColors(low, high, THREE.MathUtils.smoothstep(pour.attributes.position.getY(i), -0.2, 0.6)).toArray(tones, i * 3);
  pour.setAttribute('color', new THREE.BufferAttribute(tones, 3));
  add(g, pour, mat('#ffffff', { vertexColors: true, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.94, emissive: '#2c7a1c', emissiveIntensity: 0.25 }));
  const top = add(g, new THREE.CylinderGeometry(0.94, 0.94, 0.012, 64), mat('#dcff8a', { roughness: 0.03, clearcoat: 1 }), [0, 0.675, 0]);
  const fizz = Array.from({ length: 16 }, (_, i) => add(g, new THREE.SphereGeometry(0.014 + (i % 4) * 0.006, 10, 8), mat('#f6ffe0', { roughness: 0.05 }), [Math.cos(i * 2.4) * (0.25 + (i % 5) * 0.12), 0.68, Math.sin(i * 2.4) * (0.25 + (i % 5) * 0.12)]));
  const lime = new THREE.Group();
  add(lime, new THREE.CylinderGeometry(0.36, 0.36, 0.06, 64), mat('#4d9a2a', { roughness: 0.5 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
  add(lime, new THREE.CylinderGeometry(0.325, 0.325, 0.064, 64), mat('#f4f7c4', { roughness: 0.5 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    add(lime, new THREE.CircleGeometry(0.285, 10, a + 0.05, Math.PI / 4 - 0.1), mat('#b9dc4a', { side: THREE.DoubleSide, clearcoat: 1, roughness: 0.2 }), [Math.cos(a + 0.39) * 0.015, Math.sin(a + 0.39) * 0.015, 0.034]);
  }
  lime.position.set(0.98, 0.98, 0.18);
  lime.rotation.set(0.05, -0.3, 0.2);
  g.add(lime);
  add(g, new THREE.CylinderGeometry(0.032, 0.032, 2.1, 24), mat('#f4d44d', { roughness: 0.3 }), [-0.42, 1.05, 0], [0, 0, 0.42]);
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.24, 0.12, 0.2, 0.46, 0, 0.6);
  leafShape.bezierCurveTo(-0.2, 0.46, -0.24, 0.12, 0, 0);
  const leafMat = mat('#2f9e48', { side: THREE.DoubleSide, roughness: 0.55 });
  for (let i = 0; i < 6; i++) add(g, new THREE.ShapeGeometry(leafShape, 16), leafMat, [-0.12, 0.68, 0.1], [-0.6 + (i % 3) * 0.2, i * 1.05, (i % 2 ? 1 : -1) * 0.35]);
  const ice = [0, 1, 2].map((i) => add(g, new RoundedBoxGeometry(0.3, 0.3, 0.3, 3, 0.05), glass('#f4fff6', false, { opacity: 0.5 }), [0.25 - i * 0.05, 0.68, -0.35 + i * 0.35], [i, i * 2, 0.4]));
  return {
    group: g,
    update: (t) => {
      ice.forEach((c, i) => {
        c.position.y = 0.67 + Math.sin(t * 1.4 + i * 2) * 0.035;
        c.rotation.y = i * 2 + t * 0.1;
      });
      top.rotation.y = t * 0.2;
      fizz.forEach((b, i) => b.scale.setScalar(0.4 + Math.abs(Math.sin(t * 1.6 + i * 1.7))));
    },
  };
};

const builders: Record<ProjectVisualType, (hq: boolean) => Prop> = {
  luxury, commerce, wellness, hologram, studio, crm, fitness, keys, vision, mojito,
};

export const buildProp = (type: ProjectVisualType, hq: boolean) => builders[type](hq);
