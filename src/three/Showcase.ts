import * as THREE from 'three';
import type { ProjectVisualType } from '../data/portfolioData';
import { clamp, mix, smooth, tier } from '../lib/env';
import { buildProp, type Prop } from './props';
import { Stage } from './Stage';

/** One object at a time over the service cards; each card spins the last one away. */
export class Showcase {
  value = 0;
  /** 0 hidden, 1 on stage. */
  show = 0;
  /** Where each object hangs: x and y from -1 to 1, and its reach as a share of half the width. */
  spots: { x: number; y: number; reach: number }[] = [];
  private stage: Stage;
  private items: { prop: Prop; holder: THREE.Group }[];
  private eye = { v: 0, show: 0 };

  constructor(host: HTMLElement, types: ProjectVisualType[]) {
    this.stage = new Stage(host, { fov: 30, environment: true, maxRatio: tier() === 'high' ? 1.5 : 1, onFrame: this.frame });
    this.stage.camera.position.z = 8.4;
    const key = new THREE.DirectionalLight('#fff1dc', 2.6);
    key.position.set(-3, 5, 6);
    this.stage.scene.add(key);
    this.items = types.map((t) => {
      const prop = buildProp(t, false);
      const holder = new THREE.Group();
      holder.add(prop.group);
      this.stage.scene.add(holder);
      return { prop, holder };
    });
  }

  private frame = (time: number, dt: number) => {
    if (!this.items) return;
    const k = 1 - Math.exp(-dt * 6);
    this.eye.v = mix(this.eye.v, this.value, k);
    this.eye.show = mix(this.eye.show, this.show, k);
    const halfV = Math.tan(Math.PI / 12) * 8.4, halfH = halfV * this.stage.camera.aspect;
    this.items.forEach(({ prop, holder }, i) => {
      const d = this.eye.v - i;
      const on = smooth(clamp(1.35 - Math.abs(d) * 1.9)) * this.eye.show;
      holder.visible = on > 0.004;
      const spot = this.spots[i];
      if (!holder.visible || !spot) return;
      const gone = Math.max(0, d);
      const size = (spot.reach * halfH) / 1.6;
      holder.position.set(spot.x * halfH - gone * 0.6, spot.y * halfV + Math.sin(time * 0.9 + i) * 0.05 + gone * 2.4, 0);
      holder.scale.setScalar(size * mix(0.3, 1, on) * Math.min(1, on * 3));
      holder.rotation.set(0.18, Math.sin(time * 0.4) * 0.45 + d * 4.5 - 0.3, d * -0.5);
      prop.update(time);
    });
  };

  dispose() {
    this.stage.dispose();
  }
}
