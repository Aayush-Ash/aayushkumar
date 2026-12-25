import * as THREE from 'three';
import { Stage } from './Stage';
import { mix } from '../lib/env';

/** Slow coloured light behind a case title. It leans toward the pointer. */
export class Aura {
  private stage: Stage;
  private u: Record<string, THREE.IUniform>;
  private aim = new THREE.Vector2(0.5, 0.5);

  constructor(host: HTMLElement, bg: string, accent: string) {
    this.stage = new Stage(host, { maxRatio: 0.5, antialias: false, onFrame: this.frame });
    this.stage.renderer.toneMapping = THREE.NoToneMapping;
    const color = (c: string) => new THREE.Color().setStyle(c, THREE.LinearSRGBColorSpace);
    this.u = { uA: { value: color(bg) }, uB: { value: color(accent) }, uT: { value: 0 }, uP: { value: new THREE.Vector2(0.5, 0.5) }, uR: { value: 1 } };
    const quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        depthTest: false,
        uniforms: this.u,
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
        fragmentShader: `varying vec2 vUv; uniform vec3 uA, uB; uniform float uT, uR; uniform vec2 uP;
          float wave(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * sin(p.x + sin(p.y * 1.3 + uT * .3)) * cos(p.y * .9 - uT * .2); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 1.7; a *= .55; } return s; }
          void main(){
            vec2 p = (vUv - .5) * vec2(uR, 1.);
            vec2 m = (uP - .5) * vec2(uR, 1.);
            vec2 q = p * 2.2; q += .7 * vec2(wave(q + uT * .1), wave(q + 4.3 - uT * .08));
            float n = wave(q * 1.3);
            float folds = pow(clamp(.5 + n * .75, 0., 1.), 2.);
            float light = exp(-dot(p - m * .7, p - m * .7) * 2.6);
            float bright = dot(uA, vec3(.3, .6, .1));
            // Pale pages get shade and glow, dark pages get colour.
            vec3 hi = mix(mix(uA, uB, .34), min(uA * 1.12 + .06, 1.), step(.45, bright));
            vec3 lo = uA * mix(.45, .84, step(.45, bright));
            vec3 c = mix(lo, uA, clamp(light * 1.1 + .25, 0., 1.));
            c = mix(c, hi, folds * (.18 + light * .82));
            c = mix(c, uA, smoothstep(.34, .0, vUv.y));
            float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
            gl_FragColor = vec4(c + g * .014, 1.);
          }`,
      }),
    );
    quad.frustumCulled = false;
    this.stage.scene.add(quad);
    addEventListener('pointermove', this.move, { passive: true });
  }

  private move = (e: PointerEvent) => void this.aim.set(e.clientX / innerWidth, 1 - e.clientY / innerHeight);

  private frame = (time: number, dt: number) => {
    if (!this.u) return;
    const k = 1 - Math.exp(-dt * 2.5);
    const p = this.u.uP.value as THREE.Vector2;
    p.set(mix(p.x, this.aim.x, k), mix(p.y, this.aim.y, k));
    this.u.uT.value = time;
    this.u.uR.value = this.stage.width / this.stage.height;
  };

  dispose() {
    removeEventListener('pointermove', this.move);
    this.stage.dispose();
  }
}
