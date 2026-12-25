import * as THREE from 'three';
import type { ProjectVisualType } from '../data/portfolioData';
import { calm, clamp, mix, smooth } from '../lib/env';
import type { Prop } from './props';
import { studioEnvironment } from './Stage';

interface Relic extends Prop {
  up: number;
}

/**
 * Each project's own object, hauled out of the river beside its screen. The
 * objects use real lit materials, so they are taught this world's colour space,
 * mist and water line.
 */
export class Relics {
  private list: Relic[] = [];
  private env: THREE.Texture;
  private sun = new THREE.DirectionalLight(0xffffff, 5);
  private key = new THREE.DirectionalLight(0xffe2c4, 1.6);
  private gone = false;
  private homes: { at: THREE.Vector3; size: number }[] = [];

  constructor(
    private scene: THREE.Scene,
    private renderer: THREE.WebGLRenderer,
    private camera: THREE.Camera,
    private common: Record<string, THREE.IUniform>,
    private types: ProjectVisualType[],
    private onSurface: (x: number, z: number) => void,
  ) {
    this.env = studioEnvironment(renderer);
    scene.environment = this.env;
    this.sun.position.set(-6, 12, -40);
    this.key.position.set(-10, 10, 20);
    scene.add(this.sun, this.key);
    void this.build();
  }

  /** One object at a time, compiled off to the side, so scrolling never catches on it. */
  private async build() {
    const { buildProp } = await import('./props');
    for (const type of this.types) {
      if (this.gone) return;
      const prop = buildProp(type, false);
      prop.group.traverse((o) => {
        const m = (o as THREE.Mesh).material;
        (Array.isArray(m) ? m : m ? [m] : []).forEach((one) => this.adapt(one));
        o.renderOrder = 4;
      });
      const holder = new THREE.Group();
      holder.add(prop.group);
      prop.update(0);
      // Compiled against the full scene, or the lights would not match.
      this.scene.add(holder);
      await this.renderer.compileAsync(holder, this.camera, this.scene).catch(() => undefined);
      if (this.gone) return;
      holder.visible = false;
      this.list.push({ group: holder, update: prop.update, up: 0 });
      await new Promise((r) => setTimeout(r, 60));
    }
  }

  private adapt(material: THREE.Material) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uClip = this.common.uClip;
      shader.uniforms.uMist = this.common.uMist;
      shader.vertexShader = shader.vertexShader
        .replace('void main() {', 'varying float vWaterY; varying float vFar;\nvoid main() {')
        .replace('#include <project_vertex>', '#include <project_vertex>\n vWaterY = (modelMatrix * vec4(transformed, 1.)).y; vFar = -mvPosition.z;');
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', 'varying float vWaterY; varying float vFar; uniform float uClip; uniform vec3 uMist;\nvoid main() {\n if (vWaterY < uClip) discard;')
        .replace(
          '#include <colorspace_fragment>',
          `vec3 lit = max(gl_FragColor.rgb, 0.) * .95;
           lit = (lit * (2.51 * lit + .03)) / (lit * (2.43 * lit + .59) + .14);
           lit = pow(clamp(lit, 0., 1.), vec3(1. / 2.2));
           gl_FragColor.rgb = mix(lit, uMist, smoothstep(26., 80., vFar) * .85);`,
        );
    };
  }

  /** Where an object hangs once it has risen, and how large it is. */
  place(i: number, at: THREE.Vector3, size: number) {
    this.homes[i] = { at, size };
  }

  /** `path` counts screens: 0 is the first one, held dead centre. `spin` is what the visitor's hand has added. */
  update(time: number, dt: number, path: number, mx: number, my: number, spin: number) {
    const still = calm();
    (this.common.uSun.value as THREE.Color).getRGB(this.sun.color, THREE.LinearSRGBColorSpace);
    this.list.forEach((r, i) => {
      const { at, size } = this.homes[i];
      const d = path - i;
      const want = d > -0.62 && d < 0.6 ? 1 : 0;
      const before = r.up;
      r.up = still ? want : mix(r.up, want, 1 - Math.exp(-dt * (want ? 2.1 : 3.4)));
      if (before < 0.12 && r.up >= 0.12 && want) this.onSurface(at.x, at.z);
      r.group.visible = r.up > 0.02 && Math.abs(d) < 1.4;
      if (!r.group.visible) return;
      const k = smooth(clamp(r.up * 1.04));
      r.group.position.copy(at);
      r.group.position.y = mix(-2.4 * size, at.y, k) + (still ? 0 : Math.sin(time * 0.8 + i) * 0.12);
      r.group.scale.setScalar(size * mix(0.7, 1, k));
      r.group.rotation.set(my * 0.35 + (1 - k) * 0.9, still ? -0.3 : Math.sin(time * 0.45 + i) * 0.62 + mx * 0.6 + (1 - k) * 3 + d * 1.4 + spin, 0.08);
      r.update(still ? 0 : time);
    });
  }

  dispose() {
    this.gone = true;
    this.env.dispose();
  }
}
