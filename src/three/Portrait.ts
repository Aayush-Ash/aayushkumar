import * as THREE from 'three';
import { Stage } from './Stage';
import { isPhone, mix, tier } from '../lib/env';

const UNIT = 100;

/** Shared shape of the burn: which part of the picture catches first. */
const FIELD = /* glsl */ `
  uniform sampler2D uNoise; uniform float uForm, uLeave, uTime;
  float grainy(vec2 uv){ return texture2D(uNoise, uv * .9 + .13).r * .7 + texture2D(uNoise, uv * 2.7).r * .3; }
  float arrives(vec2 uv){ return length((uv - vec2(.5, .62)) * vec2(1., .8)) * .9 + (grainy(uv) - .5) * .7; }
  float departs(vec2 uv){ return (1. - uv.x) * .55 + (1. - uv.y) * .3 + (grainy(uv + .4) - .5) * .75; }`;

function noiseTexture() {
  const n = 128;
  const data = new Uint8Array(n * n * 4);
  const cell = (p: number) => Array.from({ length: p * p }, Math.random);
  const layers = [4, 8, 16, 32].map((p) => ({ p, v: cell(p) }));
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let s = 0, a = 0.53;
      for (const { p, v } of layers) {
        const x = (i / n) * p, y = (j / n) * p;
        const xi = Math.floor(x), yi = Math.floor(y);
        const u = (x - xi) ** 2 * (3 - 2 * (x - xi)), w = (y - yi) ** 2 * (3 - 2 * (y - yi));
        const at = (q: number, r: number) => v[(r % p) * p + (q % p)];
        s += mix(mix(at(xi, yi), at(xi + 1, yi), u), mix(at(xi, yi + 1), at(xi + 1, yi + 1), u), w) * a;
        a *= 0.5;
      }
      const k = (j * n + i) * 4;
      data[k] = data[k + 1] = data[k + 2] = s * 255;
      data[k + 3] = 255;
    }
  const tex = new THREE.DataTexture(data, n, n);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * The photograph, lit by the sun behind it. It gathers out of sparks when the
 * film opens and burns away on the wind as the camera moves on.
 */
export class Portrait {
  /** 0 is empty air, 1 is the finished picture. */
  form = 0;
  /** 0 is whole, 1 has blown away. */
  leave = 0;
  stage: Stage;
  private uniforms: Record<string, THREE.IUniform>;
  private quad: THREE.Mesh;
  private dust: THREE.Points | null = null;
  private pointer = new THREE.Vector2(-9, -9);
  private touch = 0;
  private lastTouch = 0;

  constructor(private host: HTMLElement, private slot: HTMLImageElement, onFail: () => void) {
    this.stage = new Stage(host, { fov: 35, maxRatio: tier() === 'high' ? 1.75 : 1.25, onFrame: this.frame, onResize: this.fit });
    this.stage.renderer.toneMapping = THREE.NoToneMapping;
    this.uniforms = {
      uMap: { value: null },
      uSoft: { value: null },
      uNoise: { value: noiseTexture() },
      uForm: { value: 0 },
      uLeave: { value: 0 },
      uTime: { value: 0 },
      uTouch: { value: new THREE.Vector3(-9, -9, 0) },
      uSize: { value: new THREE.Vector2(1, 1) },
      uTall: { value: 1 },
      uBottom: { value: isPhone() ? 0.4 : 0.008 },
    };
    this.quad = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        transparent: true,
        depthTest: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: this.uniforms,
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
        fragmentShader: `${FIELD}
          varying vec2 vUv; uniform sampler2D uMap, uSoft; uniform vec3 uTouch; uniform float uBottom;
          void main(){
            vec4 t = texture2D(uMap, vUv);
            float edgeIn = uForm * 1.75 - .45 - arrives(vUv);
            float edgeOut = departs(vUv) - (uLeave * 1.75 - .42);
            float shown = smoothstep(0., .05, edgeIn) * smoothstep(0., .03, edgeOut);
            float a = t.a * shown * smoothstep(0., uBottom, vUv.y);

            // Backlight: the sun wraps around whatever edge it can reach.
            float inside = texture2D(uSoft, vUv).a;
            float above = texture2D(uSoft, vUv + vec2(0., .035)).a;
            float rim = pow(1. - smoothstep(.45, 1., inside), 1.3) * (.45 + .55 * smoothstep(.15, .85, vUv.y));
            rim += pow(1. - smoothstep(.3, .95, above), 2.) * .45;
            float l = dot(t.rgb, vec3(.3, .6, .1));
            vec3 c = t.rgb * mix(vec3(.62, .52, .6), vec3(.98, .93, .88), smoothstep(.05, .75, vUv.y));
            c = mix(c, c * vec3(1.06, .98, .9), .6);
            c += vec3(1., .4, .12) * rim * (.35 + l * 1.5) * .95;
            // He stands in the last of the night.
            c = mix(vec3(.055, .025, .06), c, .12 + .88 * smoothstep(0., .34, vUv.y));
            float held = exp(-dot((vUv - uTouch.xy) * vec2(1., .96), (vUv - uTouch.xy)) * 70.) * uTouch.z;
            c += vec3(1., .5, .2) * held * (.06 + l * .22);

            vec3 fire = vec3(1.5, .52, .12);
            float burn = exp(-max(edgeIn, 0.) * 16.) * step(uForm, .999) + exp(-max(edgeOut, 0.) * 22.) * step(.001, uLeave);
            c = mix(c, fire, clamp(burn, 0., 1.));
            gl_FragColor = vec4(c * a, a);
          }`,
      }),
    );
    this.quad.frustumCulled = false;
    this.stage.scene.add(this.quad);
    this.stage.camera.near = 1;
    // Reading pixels needs a copy fetched with permission, even when the page itself is embedded elsewhere.
    const photo = new Image();
    photo.crossOrigin = 'anonymous';
    photo.onload = () => {
      if (this.gone) return;
      try {
        this.load(photo);
      } catch (error) {
        console.warn('Portrait effect unavailable', error);
        onFail();
      }
    };
    photo.onerror = () => this.gone || onFail();
    photo.src = slot.src;
    addEventListener('pointermove', this.move, { passive: true });
  }

  private gone = false;

  private load(photo: HTMLImageElement) {
    const tex = new THREE.Texture(photo);
    tex.colorSpace = THREE.NoColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    this.uniforms.uMap.value = tex;

    // A small, blurred copy of the outline gives the backlight something to wrap around.
    const w = 256, h = Math.round((256 * photo.naturalHeight) / photo.naturalWidth);
    const soft = document.createElement('canvas');
    soft.width = w;
    soft.height = h;
    const s = soft.getContext('2d')!;
    s.filter = 'blur(7px)';
    s.drawImage(photo, 0, 0, w, h);
    // Below the frame counts as solid, or the light would leak in along the bottom.
    s.filter = 'none';
    const softTex = new THREE.CanvasTexture(soft);
    softTex.colorSpace = THREE.NoColorSpace;
    this.uniforms.uSoft.value = softTex;

    const small = document.createElement('canvas');
    small.width = w;
    small.height = h;
    const c = small.getContext('2d', { willReadFrequently: true })!;
    c.drawImage(photo, 0, 0, w, h);
    const px = c.getImageData(0, 0, w, h).data;
    const want = { low: 14000, mid: 28000, high: 48000 }[tier()];
    const spots: number[] = [];
    for (let i = 0; i < w * h; i++) if (px[i * 4 + 3] > 130) spots.push(i);
    const home = new Float32Array(want * 2), color = new Float32Array(want * 3), seed = new Float32Array(want * 3);
    for (let k = 0; k < want; k++) {
      const i = spots[Math.floor(Math.random() * spots.length)];
      home[k * 2] = ((i % w) + Math.random()) / w;
      home[k * 2 + 1] = 1 - (Math.floor(i / w) + Math.random()) / h;
      for (let q = 0; q < 3; q++) {
        color[k * 3 + q] = px[i * 4 + q] / 255;
        seed[k * 3 + q] = Math.random();
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(want * 3), 3));
    geo.setAttribute('home', new THREE.BufferAttribute(home, 2));
    geo.setAttribute('tone', new THREE.BufferAttribute(color, 3));
    geo.setAttribute('seed', new THREE.BufferAttribute(seed, 3));
    this.dust = new THREE.Points(
      geo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthTest: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: this.uniforms,
        vertexShader: `${FIELD}
          attribute vec2 home; attribute vec3 tone, seed; varying vec4 vC; varying float vHot;
          uniform vec2 uSize; uniform vec3 uTouch; uniform float uTall, uBottom;
          vec3 curl(vec3 p){ return vec3(sin(p.y * 1.7 + p.z) + sin(p.z * 2.3), sin(p.z * 1.9 + p.x) + sin(p.x * 2.1), sin(p.x * 1.6 + p.y) + sin(p.y * 2.5)) * .5; }
          void main(){
            vec3 rest = vec3((home - .5) * uSize, 0.);
            vec3 p = rest;
            float unit = uSize.y / 8.;
            // Gathering: out of the sun, round once, and into place.
            float turn = clamp((uForm * 2.1 - arrives(home) * .55 - seed.x * .45) / .8, 0., 1.);
            float e = 1. - pow(1. - turn, 3.);
            float ang = seed.y * 6.283 + (1. - e) * (2.6 + seed.z * 2.);
            float far = (1. - e) * (3. + seed.z * 9.) * unit;
            vec3 from = vec3(cos(ang) * far * 1.5, sin(ang) * far * .8 + (1. - e) * uSize.y * .3, (seed.x - .4) * far * 1.4);
            p = mix(from, rest, e) + curl(rest / unit * .6 + uTime * .3) * (1. - e) * unit * .8;
            float covered = smoothstep(.02, .2, uForm * 1.75 - .45 - arrives(home));
            float alive = smoothstep(0., .12, turn) * (1. - covered);
            float hot = 1. - e * .75;

            // Leaving: each speck lifts off as the burn reaches it.
            float out1 = (uLeave * 1.75 - .42 - departs(home)) / .75;
            float gone = clamp(out1, 0., 1.);
            if (out1 > -.03 && uLeave > .001) {
              float g = gone * (.5 + seed.x);
              vec3 wind = vec3(5.5 * g + 3. * g * g, 1.6 * g + 2.6 * g * g * (seed.y - .2), (seed.z - .35) * 9. * g);
              p = rest + (wind + curl(rest / unit * .55 + vec3(0., uTime * .35, g * 3.)) * g * 2.6) * unit;
              alive = smoothstep(-.03, .02, out1) * (1. - smoothstep(.45, 1., gone)) * (.45 + .55 * seed.y);
              hot = 1. - gone * .4;
            }

            // The pointer lifts a few sparks off the surface.
            vec2 d = home - uTouch.xy;
            float held = exp(-dot(d, d) * 110.) * uTouch.z * step(.72, seed.z) * step(uLeave, .02) * step(.98, uForm);
            if (held > .02) {
              float life = fract(uTime * (.35 + seed.x * .5) + seed.y);
              p = rest + vec3((seed.x - .5) * 1.3 * life, life * 1.5, life * 1.2) * unit + curl(rest * 2. + uTime * .5) * life * .5 * unit;
              alive = held * sin(life * 3.1416) * .9;
              hot = 1.;
            }
            alive *= smoothstep(0., uBottom, home.y);
            vHot = hot;
            vec3 fire = mix(vec3(1., .34, .08), vec3(1., .78, .42), seed.y);
            vC = vec4(mix(tone * 1.15, fire * 1.5, clamp(hot, 0., 1.)), alive);
            vec4 mv = modelViewMatrix * vec4(p, 1.);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = alive < .01 ? 0. : clamp((.018 + .03 * seed.x * seed.x) * unit * uTall / -mv.z * (1. + hot * .6), 1., 34.);
          }`,
        fragmentShader: `varying vec4 vC; varying float vHot;
          void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = (1. - smoothstep(.55, 1., d)) * vC.a; if (a < .01) discard;
          gl_FragColor = vec4(vC.rgb * a, a * mix(.9, .12, clamp(vHot, 0., 1.))); }`,
      }),
    );
    this.dust.frustumCulled = false;
    this.stage.scene.add(this.dust);
  }

  private fit = () => {
    const cam = this.stage?.camera;
    if (!cam || !this.uniforms) return;
    cam.position.z = this.stage.height / UNIT / (2 * Math.tan((cam.fov * Math.PI) / 360));
    const px = this.stage.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.uniforms.uTall.value = px.y / (2 * Math.tan((cam.fov * Math.PI) / 360));
  };

  private move = (e: PointerEvent) => {
    this.pointer.set(e.clientX, e.clientY);
    this.lastTouch = performance.now();
  };

  private frame = (time: number, dt: number) => {
    if (!this.uniforms.uMap.value) return;
    this.fit();
    const view = this.host.getBoundingClientRect();
    const box = this.slot.getBoundingClientRect();
    const w = box.width / UNIT, h = box.height / UNIT;
    const x = (box.left + box.width / 2 - view.left - view.width / 2) / UNIT;
    const y = -(box.top + box.height / 2 - view.top - view.height / 2) / UNIT;
    this.quad.position.set(x, y, 0);
    this.quad.scale.set(w, h, 1);
    this.dust?.position.set(x, y, 0);
    const u = this.uniforms;
    u.uSize.value.set(w, h);
    u.uForm.value = this.form;
    u.uLeave.value = this.leave;
    u.uTime.value = time;
    const active = performance.now() - this.lastTouch < 900 ? 1 : 0;
    this.touch = mix(this.touch, active, 1 - Math.exp(-dt * 5));
    const touch = u.uTouch.value as THREE.Vector3;
    const k = 1 - Math.exp(-dt * 9);
    touch.set(mix(touch.x, (this.pointer.x - box.left) / box.width, k), mix(touch.y, 1 - (this.pointer.y - box.top) / box.height, k), this.touch);
  };

  dispose() {
    this.gone = true;
    removeEventListener('pointermove', this.move);
    this.stage.dispose();
  }
}
