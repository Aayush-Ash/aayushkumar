import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { gsap } from '../lib/motion';
import { Stage } from './Stage';

/** The estimate as a sculpture: a base for the build, and one piece dropped on top per module. */
export class Totem {
  private stage: Stage;
  private root = new THREE.Group();
  private parts: { id: string; mesh: THREE.Group; h: number }[] = [];
  private spin = { v: 0.25 };

  constructor(host: HTMLElement) {
    this.stage = new Stage(host, { fov: 28, environment: true, onFrame: this.frame, onResize: this.size });
    const sun = new THREE.DirectionalLight('#fff0d8', 2.2);
    sun.position.set(-3, 6, 5);
    this.stage.scene.add(sun, this.root);
    this.size(this.stage.width, this.stage.height);
  }

  private make(id: string): { mesh: THREE.Group; h: number } {
    const g = new THREE.Group();
    const m = (color: string, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 0.8, ...o });
    const put = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      g.add(mesh);
      return mesh;
    };
    switch (id) {
      case 'flagship': {
        put(new RoundedBoxGeometry(2.5, 1.5, 0.5, 5, 0.12), m('#2b0f1d'), 0, 0.75);
        put(new RoundedBoxGeometry(2.26, 1.02, 0.06, 3, 0.03), m('#ff9a52'), 0, 0.63, 0.24);
        ['#e5491d', '#ffd9a8', '#fff3e0'].forEach((c, i) => put(new THREE.SphereGeometry(0.06, 20, 16), m(c), -1.03 + i * 0.18, 1.33, 0.25));
        put(new THREE.SphereGeometry(0.3, 40, 32), m('#fff0d2'), 0.45, 0.62, 0.25).scale.z = 0.4;
        return { mesh: g, h: 1.5 };
      }
      case 'agentic': {
        put(new RoundedBoxGeometry(2.4, 0.3, 1.7, 4, 0.12), m('#2b0f1d'), 0, 0.15);
        const spots: [number, number, number][] = [[0, 0.95, 0], [-0.85, 0.62, 0.35], [0.85, 0.62, 0.35], [-0.6, 0.6, -0.5], [0.6, 0.6, -0.5]];
        spots.forEach((p, i) => {
          put(new THREE.SphereGeometry(i ? 0.27 : 0.46, 48, 32), m(i ? '#ffd9a8' : '#e5491d'), ...p);
          if (!i) return;
          const a = new THREE.Vector3(...spots[0]), b = new THREE.Vector3(...p);
          const rod = put(new THREE.CylinderGeometry(0.045, 0.045, a.distanceTo(b), 12), m('#2b0f1d'));
          rod.position.copy(a).lerp(b, 0.5);
          rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
        });
        return { mesh: g, h: 1.4 };
      }
      case 'vision': {
        put(new RoundedBoxGeometry(2.1, 1.4, 1.1, 5, 0.18), m('#2b0f1d'), 0, 0.7);
        const ring = put(new THREE.CylinderGeometry(0.58, 0.62, 0.5, 64), m('#ffd9a8', { metalness: 0.7, roughness: 0.2 }), 0, 0.7, 0.65);
        ring.rotation.x = Math.PI / 2;
        put(new THREE.SphereGeometry(0.47, 48, 32), m('#e5491d', { roughness: 0.03 }), 0, 0.7, 0.72);
        put(new THREE.SphereGeometry(0.07, 20, 16), m('#fff'), -0.17, 0.9, 1.14);
        return { mesh: g, h: 1.4 };
      }
      case 'sprint': {
        [0, 1, 2].forEach((i) => {
          put(new RoundedBoxGeometry(2.2, 0.42, 1.3, 4, 0.08), m(i === 1 ? '#e5491d' : '#2b0f1d'), 0, 0.23 + i * 0.47);
          [0, 1, 2].forEach((k) => put(new THREE.SphereGeometry(0.045, 16, 12), m('#ffd9a8', { emissive: '#ff9a52', emissiveIntensity: 0.8 }), -0.9 + k * 0.16, 0.23 + i * 0.47, 0.65));
        });
        return { mesh: g, h: 1.42 };
      }
      case 'rag':
        [0, 1].forEach((i) => put(new THREE.CylinderGeometry(0.72, 0.72, 0.3, 64), m(i ? '#ffc98c' : '#fff0d8'), 0, 0.16 + i * 0.34));
        return { mesh: g, h: 0.68 };
      case 'threejs':
        put(new THREE.IcosahedronGeometry(0.52), m('#7a2448', { flatShading: true }), 0, 0.46);
        return { mesh: g, h: 0.92 };
      case 'realtime': {
        put(new THREE.TorusGeometry(0.55, 0.17, 32, 80), m('#ff7a3a'), 0, 0.17).rotation.x = Math.PI / 2;
        return { mesh: g, h: 0.34 };
      }
      default:
        ['#2b0f1d', '#ffd9a8', '#e5491d'].forEach((c, i) => put(new RoundedBoxGeometry(0.4, 0.4, 0.8, 3, 0.05), m(c), -0.44 + i * 0.44, 0.2));
        return { mesh: g, h: 0.4 };
    }
  }

  set(base: string, addons: string[]) {
    const want = [base, ...addons];
    this.parts = this.parts.filter((p) => {
      if (want.includes(p.id)) return true;
      gsap.to(p.mesh.position, { x: 5, y: '+=1.2', duration: 0.5, ease: 'power2.in' });
      gsap.to(p.mesh.scale, {
        x: 0, y: 0, z: 0, duration: 0.5, ease: 'power2.in',
        onComplete: () => {
          this.root.remove(p.mesh);
          p.mesh.traverse((o) => {
            if (o instanceof THREE.Mesh) {
              o.geometry.dispose();
              (o.material as THREE.Material).dispose();
            }
          });
        },
      });
      return false;
    });
    want.forEach((id) => {
      if (this.parts.some((p) => p.id === id)) return;
      const part = { id, ...this.make(id) };
      part.mesh.position.y = 6;
      this.root.add(part.mesh);
      this.parts.push(part);
    });
    this.parts.sort((a, b) => want.indexOf(a.id) - want.indexOf(b.id));
    const total = this.parts.reduce((s, p) => s + p.h + 0.03, 0);
    let y = -total / 2;
    this.parts.forEach((p, i) => {
      gsap.to(p.mesh.position, { x: 0, y, duration: 0.9, delay: i * 0.05, ease: 'bounce.out', overwrite: true });
      y += p.h + 0.03;
    });
    gsap.to(this.root.scale, { x: 1, y: 1, z: 1, duration: 0.4 });
    gsap.fromTo(this.spin, { v: 3.2 }, { v: 0.25, duration: 1.4, ease: 'power2.out' });
  }

  private size = (w: number, h: number) => {
    if (!this.stage) return;
    const dist = Math.max(8.2, 3.4 / (2 * Math.tan((14 * Math.PI) / 180) * (w / h)));
    this.stage.camera.position.set(0, 1.7, dist);
    this.stage.camera.lookAt(0, 0, 0);
  };

  private frame = (_t: number, dt: number) => {
    this.root.rotation.y += this.spin.v * dt;
  };

  dispose() {
    this.stage.dispose();
  }
}
