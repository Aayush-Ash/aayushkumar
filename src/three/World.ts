import * as THREE from 'three';
import type { ProjectVisualType } from '../data/portfolioData';
import { Letters } from './Letters';
import { Relics } from './Relics';
import { Post } from './Post';
import { Stage } from './Stage';
import { asset, calm, clamp, isPhone, mix, smooth, tier } from '../lib/env';
import { ending } from '../lib/ending';

/**
 * The home page's world: one flooded valley, one camera path, one sun.
 * Chapters move the camera and the time of day; nothing here knows about the DOM.
 */
export const world = {
  /** Position along the camera path. 0 hero, 1 intro, 2… one stop per screen, then the summit. */
  path: 0,
  /** 0 is before dawn, 1 is full morning. */
  day: 0.26,
  /** Sun height above the horizon and its size, in radians. */
  sunY: 0.17,
  sunR: 0.2,
  /** Pointer, -1 to 1. */
  mx: 0,
  my: 0,
  /** How fast the camera is flying, -1.6 to 1.6. Written by the world, read by the score. */
  speed: 0,
  /** Add one to send the birds up past the sun, as a thank you for a brief or an email. */
  cheer: 0,
  /** Turns to add to the project object in view, in radians. Drag or tap feeds it. */
  spin: 0,
  /** The visitor's hand on the sun, -1 to 1. Call `replace` after changing it. */
  pull: 0,
  replace: undefined as (() => void) | undefined,
};

const STOPS = [
  { t: 0, zenith: '#04060e', horizon: '#111a31', sun: '#7a2c1e', mist: '#0d1428', rock: '#03050a' },
  { t: 0.26, zenith: '#060817', horizon: '#4a1a2c', sun: '#ff5a1f', mist: '#1c1226', rock: '#04040b' },
  { t: 0.5, zenith: '#1a1433', horizon: '#c24a22', sun: '#ff8f3e', mist: '#602634', rock: '#0d0710' },
  { t: 0.75, zenith: '#6d3a4a', horizon: '#f58a43', sun: '#ffc27a', mist: '#cf7148', rock: '#331618' },
  { t: 0.88, zenith: '#d98a72', horizon: '#ffc48a', sun: '#ffe9c0', mist: '#f8c094', rock: '#7d4032' },
  { t: 0.95, zenith: '#b98aa6', horizon: '#ffd2a6', sun: '#fff0cf', mist: '#fbd3bd', rock: '#855252' },
  { t: 1, zenith: '#4f9cc4', horizon: '#ffe6c2', sun: '#fffaf0', mist: '#e6ecdf', rock: '#6f6a72' },
].map((s) => ({
  t: s.t,
  zenith: new THREE.Color().setStyle(s.zenith, THREE.LinearSRGBColorSpace),
  horizon: new THREE.Color().setStyle(s.horizon, THREE.LinearSRGBColorSpace),
  sun: new THREE.Color().setStyle(s.sun, THREE.LinearSRGBColorSpace),
  mist: new THREE.Color().setStyle(s.mist, THREE.LinearSRGBColorSpace),
  rock: new THREE.Color().setStyle(s.rock, THREE.LinearSRGBColorSpace),
}));

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  const u = smooth(x - xi), v = smooth(y - yi);
  return mix(mix(hash(xi, yi), hash(xi + 1, yi), u), mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
};
const ridge = (x: number, y: number) => {
  let sum = 0, amp = 0.55, weight = 1;
  for (let o = 0; o < 6; o++) {
    const n = 1 - Math.abs(noise(x, y) * 2 - 1);
    const r = n * n * weight;
    weight = clamp(r * 1.7);
    sum += r * amp;
    x = x * 2.03 + 11.3;
    y = y * 2.03 + 4.7;
    amp *= 0.5;
  }
  return sum;
};

/** Tiling cloud texture, so mist costs one lookup instead of live noise. */
function cloudTexture() {
  const n = 256;
  const data = new Uint8Array(n * n * 4);
  const tile = (x: number, y: number, p: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const u = smooth(x - xi), v = smooth(y - yi);
    const h = (a: number, b: number) => hash(((a % p) + p) % p, ((b % p) + p) % p);
    return mix(mix(h(xi, yi), h(xi + 1, yi), u), mix(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
  };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let s = 0, a = 0.5, f = 4;
      for (let o = 0; o < 5; o++) {
        s += tile((i / n) * f, (j / n) * f, f) * a;
        a *= 0.5;
        f *= 2;
      }
      const k = (j * n + i) * 4;
      data[k] = data[k + 1] = data[k + 2] = Math.min(255, s * 262);
      data[k + 3] = 255;
    }
  const tex = new THREE.DataTexture(data, n, n);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/** Tiling ripples as a normal map. */
function waveTexture(source: THREE.DataTexture) {
  const n = source.image.width as number;
  const from = source.image.data as unknown as Uint8Array;
  const data = new Uint8Array(n * n * 4);
  const h = (i: number, j: number) => from[(((j + n) % n) * n + ((i + n) % n)) * 4];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = (j * n + i) * 4;
      data[k] = clamp(128 + (h(i + 1, j) - h(i - 1, j)) * 5, 0, 255);
      data[k + 1] = clamp(128 + (h(i, j + 1) - h(i, j - 1)) * 5, 0, 255);
      data[k + 2] = data[k + 3] = 255;
    }
  const tex = new THREE.DataTexture(data, n, n);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

const RINGS = 6;
/** Where the river runs at a given depth into the valley. */
const bendAt = (z: number) => Math.sin(z * 0.02) * 6;

const SKY = /* glsl */ `
  uniform vec3 uZenith, uHorizon, uSun, uTint; uniform float uSunY, uSunR, uTintK, uDay;
  vec3 skyColor(vec3 d) {
    float up = clamp(d.y * 1.9 + .04, 0., 1.);
    vec3 c = mix(uHorizon, uZenith, pow(up, .62));
    vec3 s = normalize(vec3(0., uSunY, -1.));
    float a = acos(clamp(dot(d, s), -1., 1.));
    c += uSun * mix(.34, .2, smoothstep(.6, 1., uDay)) * exp(-a * 3.6) + uSun * .24 * exp(-a * 10.);
    c = mix(c, uTint * (.35 + .9 * exp(-a * 1.6)), uTintK * (1. - up * .55));
    return c;
  }`;

const SCREEN_W = 9.6;

export interface WorldScreen {
  /** Which hand-built object rises beside it. */
  object: ProjectVisualType;
  image: string;
  glow: string;
}

export class World {
  stage: Stage;
  private common: Record<string, THREE.IUniform>;
  private screens: { mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; glow: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; y: number; up: number }[] = [];
  private pos: THREE.Vector3[] = [];
  private look: THREE.Vector3[] = [];
  private eye = { path: 0, mx: 0, my: 0, speed: 0 };
  private post: Post | null = null;
  private mirror: { target: THREE.WebGLRenderTarget; camera: THREE.PerspectiveCamera; matrix: THREE.Matrix4 };
  private wet: THREE.Object3D[] = [];
  private rings = Array.from({ length: RINGS }, () => new THREE.Vector4(0, 0, -99, 0));
  private ring = 0;
  private touched = { x: 0, z: 0, t: 0 };
  private glows: THREE.Color[] = [];
  private stars: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private sky: THREE.Mesh;
  /** With reduced motion the camera cuts between stops instead of flying. */
  private still = calm();

  constructor(host: HTMLElement, items: WorldScreen[], onProgress?: (p: number) => void) {
    const level = tier();
    // Sharp in a small window, but never more pixels than the chip can fill in time on a large one.
    const [maxRatio, maxPixels] = { low: [1.3, 1.2e6], mid: [1.25, 1.5e6], high: [1.5, 3.6e6] }[level];
    this.stage = new Stage(host, { fov: 42, maxRatio, maxPixels, antialias: false, onFrame: this.frame, onResize: () => this.fit(), render: this.draw });
    this.post = new Post(this.stage.renderer, level);
    this.mirror = {
      target: new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }),
      camera: new THREE.PerspectiveCamera(),
      matrix: new THREE.Matrix4(),
    };
    this.stage.renderer.toneMapping = THREE.NoToneMapping;
    const cloud = cloudTexture();
    this.common = {
      uTint: { value: new THREE.Color() },
      uTintK: { value: 0 },
      uEmber: { value: new THREE.Color(1, 0.42, 0.12) },
      uClip: { value: -999 },
      uWaves: { value: waveTexture(cloud) },
      uPointer: { value: new THREE.Vector3(0, -99, 0) },
      uZenith: { value: new THREE.Color() },
      uHorizon: { value: new THREE.Color() },
      uSun: { value: new THREE.Color() },
      uMist: { value: new THREE.Color() },
      uRock: { value: new THREE.Color() },
      uSunY: { value: 0 },
      uSunR: { value: 0 },
      uDay: { value: 0 },
      uTime: { value: 0 },
      uCloud: { value: cloud },
    };
    this.sky = this.addSky();
    this.addTerrain();
    this.addWater();
    this.addMist(0.9, 0.5);
    this.addMist(3.4, 0.4);
    this.stars = this.addStars();
    this.addEmbers();
    this.addRiver();
    this.addLanterns();
    this.addBirds();
    this.letters = new Letters(this.common, (x, z) => this.splash(x, z, 0.9));
    this.letters.set('Aayush.');
    this.stage.scene.add(this.letters.mesh);
    this.addScreens(items, onProgress);
    this.relics = new Relics(this.stage.scene, this.stage.renderer, this.stage.camera, this.common, items.map((i) => i.object), (x, z) => this.splash(x, z, 0.8));
    this.fit();
  }

  private addSky() {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(600, 48, 24),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: this.common,
        vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
        fragmentShader: `${SKY}
          varying vec3 vD; uniform sampler2D uCloud; uniform float uTime;
          float grain(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
          void main(){
            vec3 d = normalize(vD);
            vec3 c = skyColor(d);
            vec3 s = normalize(vec3(0., uSunY, -1.));
            float a = acos(clamp(dot(d, s), -1., 1.));
            float edge = fwidth(a) * 1.4;
            float disc = 1. - smoothstep(uSunR - edge, uSunR + edge, a);
            float fall = clamp((d.y - (uSunY - uSunR)) / (2. * uSunR), 0., 1.);
            vec3 body = mix(uSun * .82, uSun * 1.12 + vec3(.06, .07, .03), fall);
            body = mix(body, uSun * 1.12, smoothstep(.65, .95, uDay));
            body *= .9 + .25 * texture2D(uCloud, vec2(atan(d.x, -d.z) * 1.2, d.y * 3.) + uTime * .006).r;
            c = mix(c, body, disc * mix(.7, 1., fall));
            // Deep night has a galaxy in it.
            float night = (1. - smoothstep(.04, .22, uDay)) * smoothstep(-.02, .22, d.y);
            if (night > 0.) {
              float off = dot(d, vec3(.8, .56, .2));
              vec2 g = vec2(dot(d, vec3(-.56, .8, .1)), off);
              float dust = texture2D(uCloud, g * vec2(.9, 2.2)).r * .6 + texture2D(uCloud, g * vec2(3.1, 5.) + .3).r * .4;
              float lane = exp(-off * off * 26.);
              c += night * lane * (vec3(.30, .20, .40) * dust * dust + vec3(.34, .16, .10) * pow(dust, 4.) * exp(-off * off * 120.) * 1.6);
            }
            vec2 q = d.xz / (abs(d.y) + .16);
            float cl = texture2D(uCloud, q * .055 + uTime * .0016).r * texture2D(uCloud, q * vec2(.02,.09) - uTime * .001).r;
            float band = smoothstep(.0, .12, d.y) * (1. - smoothstep(.35, .8, d.y));
            c = mix(c, mix(uHorizon, uSun, .45), smoothstep(.2, .55, cl) * band * .6);
            c += (grain(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * .035;
            gl_FragColor = vec4(c, 1.);
          }`,
      }),
    );
    mesh.renderOrder = -10;
    mesh.frustumCulled = false;
    this.stage.scene.add(mesh);
    return mesh;
  }

  private letters: Letters;
  private relics?: Relics;
  private brand = new THREE.Color().setStyle('#ff6a2e', THREE.LinearSRGBColorSpace);
  private hold = 0;

  private birds!: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private cheered = 0;

  /** A flock over the open sea. Every bird is two triangles a wing, flown and flapped on the graphics chip. */
  private addBirds() {
    const n = { low: 26, mid: 48, high: 80 }[tier()];
    const geo = new THREE.InstancedBufferGeometry();
    // x is the wing span, z points to the beak.
    const half = [[0, 0, 0.42, 0.34, 0, 0.16, 0, 0, -0.3], [0.34, 0, 0.16, 1, 0, -0.16, 0, 0, -0.3]].flat();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...half, ...half.map((v, i) => (i % 3 ? v : -v))]), 3));
    const seed = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const ring = Math.sqrt(hash(i, 3.1)), turn = hash(i, 7.7) * Math.PI * 2;
      seed.set([Math.cos(turn) * ring, hash(i, 1.9) - 0.5, Math.sin(turn) * ring, hash(i, 5.3)], i * 4);
    }
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 4));
    geo.instanceCount = n;
    this.birds = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        uniforms: { ...this.common, uWide: { value: 1 }, uGo: { value: 99 } },
        vertexShader: `attribute vec4 aSeed; varying float vDist; uniform float uTime, uWide, uGo;
          vec3 way(float a){ return vec3(sin(a) * 44. * uWide, 29. + (1. - uWide) * 32. + sin(a * 1.7) * 4., -394. + cos(a) * 24.); }
          vec3 place(float t){
            vec3 p = way(t * .15 - aSeed.w * .55);
            p += aSeed.xyz * vec3(11. * uWide, 9., 9.) * (.8 + .35 * sin(t * .4 + aSeed.w * 6.));
            p.y += sin(t * .9 + aSeed.w * 20.) * .7;
            float go = uGo + (t - uTime);
            float k = smoothstep(0., 1.3, go) * (1. - smoothstep(3.4, 6.5, go));
            vec3 up = vec3(aSeed.x * (10. + go * 7.) * uWide, 1. + go * go * 2.6 + aSeed.y * 7., -372. + aSeed.z * 14.);
            return mix(p, up, k);
          }
          void main(){
            vec3 at = place(uTime);
            vec3 f = normalize(place(uTime + .12) - at + vec3(0., 0., .0001));
            vec3 r = normalize(cross(vec3(0., 1., 0.), f));
            vec3 u = cross(f, r);
            float beat = uTime * (7. + aSeed.w * 3.) + aSeed.w * 40.;
            float glide = smoothstep(-.3, .5, sin(uTime * .7 + aSeed.w * 17.));
            float flap = mix(.25, sin(beat) * .75, max(glide, step(uGo, 6.)));
            float span = abs(position.x);
            vec3 p = position * 1.15; p.y += flap * span * span * 1.1;
            vec3 w = at + r * p.x + u * p.y + f * p.z;
            vDist = length(w - cameraPosition);
            gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
          }`,
        fragmentShader: `varying float vDist; uniform vec3 uRock, uHorizon;
          void main(){ gl_FragColor = vec4(mix(uRock * .22, uHorizon, smoothstep(50., 190., vDist) * .5), 1.); }`,
      }),
    );
    this.birds.frustumCulled = false;
    this.stage.scene.add(this.birds);
  }

  private addTerrain() {
    const phone = tier() === 'low';
    const w = 260, l = 460;
    const geo = new THREE.PlaneGeometry(w, l, phone ? 150 : 230, phone ? 230 : 360);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, -l / 2 + 40);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const away = Math.abs(x - bendAt(z));
      // The valley opens onto the sea where the film ends.
      const mouth = smooth(clamp((-z - 225) / 110));
      const valley = smooth(clamp((away - 9 - mouth * 34) / (58 - mouth * 12)));
      const h = ridge(x * 0.021 + 3.1, z * 0.021 + 7.7);
      p.setY(i, -3.4 + h * (3 + 44 * valley) + valley * 5);
    }
    geo.computeVertexNormals();
    this.stage.scene.add(
      new THREE.Mesh(
        geo,
        new THREE.ShaderMaterial({
          uniforms: this.common,
          vertexShader: `varying vec3 vN, vW; void main(){ vN = normal; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.); }`,
          fragmentShader: `${SKY}
            varying vec3 vN, vW; uniform vec3 uMist, uRock; uniform sampler2D uCloud; uniform float uTime, uClip;
            void main(){
              if (vW.y < uClip) discard;
              vec3 to = vW - cameraPosition; float dist = length(to); vec3 v = to / dist;
              vec3 n = normalize(vN);
              float grit = texture2D(uCloud, vW.xz * .09).r;
              n = normalize(n + (grit - .5) * .5);
              vec3 s = normalize(vec3(0., uSunY + .16, -1.));
              float lit = max(dot(n, s), 0.);
              float side = pow(1. - abs(dot(n, v)), 3.);
              vec3 c = uRock * (.75 + grit * .6);
              c += uSun * lit * lit * (.55 + uDay * .3);
              c += mix(uHorizon, uSun, .5) * side * .34;
              c *= mix(.45, 1., smoothstep(0., .7, vW.y));
              c += uZenith * max(n.y, 0.) * .22;
              float low = exp(-max(vW.y + .6, 0.) * .2);
              float swirl = texture2D(uCloud, vW.xz * .006 + uTime * .002).r;
              c = mix(c, uMist, clamp(low * (.4 + swirl * .5) * smoothstep(14., 90., dist), 0., .8));
              vec3 air = skyColor(normalize(vec3(v.x, max(v.y, .012), v.z)));
              c = mix(c, air, (1. - exp(-pow(dist * .0066, 1.45))) * .97);
              gl_FragColor = vec4(c, 1.);
            }`,
        }),
      ),
    );
  }

  private addMist(y: number, strength: number) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 460).rotateX(-Math.PI / 2).translate(0, y, -190),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { ...this.common, uK: { value: strength } },
        vertexShader: `varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.); }`,
        fragmentShader: `varying vec3 vW; uniform vec3 uMist, uSun; uniform sampler2D uCloud; uniform float uTime, uK, uDay;
          void main(){
            float dist = length(vW - cameraPosition);
            vec2 q = vW.xz * .0105;
            float a = texture2D(uCloud, q + vec2(uTime * .004, uTime * .002)).r;
            float b = texture2D(uCloud, q * 2.3 - vec2(uTime * .006, 0.)).r;
            float d = smoothstep(.34, .78, a * .68 + b * .4);
            float alpha = d * uK * smoothstep(3., 26., dist) * (1. - smoothstep(150., 330., dist));
            vec3 c = mix(uMist, uSun, (b - .4) * (.25 + uDay * .5));
            gl_FragColor = vec4(c, alpha * .9);
          }`,
      }),
    );
    mesh.renderOrder = 2;
    this.wet.push(mesh);
    this.stage.scene.add(mesh);
  }

  /** The lake: a real mirror of the scene, broken up by ripples. */
  private addWater() {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2).translate(0, 0, -400),
      new THREE.ShaderMaterial({
        uniforms: {
          ...this.common,
          uMirror: { value: this.mirror.target.texture },
          uMatrix: { value: this.mirror.matrix },
          uRings: { value: this.rings },
          uSpeed: { value: 0 },
        },
        vertexShader: `varying vec3 vW; varying vec4 vP; uniform mat4 uMatrix; void main(){ vW = position; vP = uMatrix * vec4(position, 1.); gl_Position = projectionMatrix * viewMatrix * vec4(position,1.); }`,
        fragmentShader: `${SKY}
          varying vec3 vW; varying vec4 vP; uniform sampler2D uMirror, uWaves; uniform vec3 uRock, uMist; uniform vec4 uRings[${RINGS}]; uniform float uTime, uSpeed;
          void main(){
            vec3 to = vW - cameraPosition; float dist = length(to); vec3 v = to / dist;
            vec2 w = (texture2D(uWaves, vW.xz * vec2(.035, .05) + vec2(uTime * .008, uTime * .013)).rg - .5)
                   + (texture2D(uWaves, vW.xz * vec2(.11, .085) - vec2(uTime * .017, uTime * -.011)).rg - .5) * .6
                   + (texture2D(uWaves, vW.xz * .012 + uTime * .003).rg - .5) * .8;
            w *= .5;
            for (int i = 0; i < ${RINGS}; i++) {
              vec4 g = uRings[i]; float age = uTime - g.z;
              if (age < 0. || age > 5.) continue;
              vec2 d = vW.xz - g.xy; float l = length(d) + .001;
              float front = l - age * 5.5;
              w += d / l * sin(front * 2.2) * exp(-front * front * .22) * exp(-age * .9) * g.w;
            }
            vec3 n = normalize(vec3(w.x, 1.6, w.y));
            vec2 uv = vP.xy / vP.w + vec2(w.x * .09, w.y * .16) * mix(1., .35, smoothstep(10., 120., dist));
            vec3 refl = texture2D(uMirror, clamp(uv, .002, .998)).rgb;
            float f = mix(.42, 1., pow(1. - max(dot(-v, n), 0.), 2.4));
            vec3 deep = uRock * .5 + uZenith * .22 + uTint * uTintK * .06;
            float morning = smoothstep(.7, 1., uDay);
            deep = mix(deep, mix(uMist, uZenith, smoothstep(.9, 1., uDay) * .55) * .9, morning * .85);
            f = mix(f, max(f, .6), morning);
            vec3 c = mix(deep, refl, f * .94);
            vec3 s = normalize(vec3(0., uSunY, -1.));
            vec3 nn = normalize(vec3(w.x * 1.9, 1.5, w.y * 2.6));
            float gl = pow(max(dot(reflect(v, nn), s), 0.), 90.);
            c += uSun * gl * (1. - uDay * .55);
            vec3 air = skyColor(normalize(vec3(v.x, .012, v.z)));
            c = mix(c, air, (1. - exp(-pow(dist * .0048, 1.6))) * .97);
            gl_FragColor = vec4(c, 1.);
          }`,
      }),
    );
    mesh.renderOrder = -5;
    this.wet.push(mesh);
    this.stage.scene.add(mesh);
  }

  /** Sparks that hang in the air around the camera and swirl away from the pointer. */
  private addEmbers() {
    const n = { low: 900, mid: 1700, high: 2800 }[tier()];
    const a = new Float32Array(n * 4);
    for (let i = 0; i < n * 4; i++) a[i] = Math.random();
    this.addSparks(
      a,
      `vec3 box = vec3(64., 26., 90.);
       vec3 p = seed.xyz * box + vec3(sin(uTime * .21 + seed.w * 40.) * 2.5, uTime * (.25 + seed.w * .7), cos(uTime * .17 + seed.x * 40.) * 2.5);
       vec3 o = cameraPosition + vec3(0., 6., -34.);
       p = mod(p - o + box * .5, box) - box * .5 + o;
       vec3 d = p - uPointer; float near = exp(-dot(d, d) * .06);
       p += (normalize(d + .001) * 2.4 + cross(normalize(d + .001), vec3(0., 0., 1.)) * 3.) * near;
       float glow = (.25 + .75 * pow(.5 + .5 * sin(uTime * (.8 + seed.y * 2.) + seed.w * 60.), 2.)) * (1. + near * 2.5) * smoothstep(0., 1.2, p.y);
       float size = mix(.035, .13, pow(seed.w, 4.));`,
    );
  }

  /** A stream of light over the river that leads the eye from one screen to the next. */
  private addRiver() {
    const n = { low: 2600, mid: 5000, high: 9000 }[tier()];
    const a = new Float32Array(n * 4);
    for (let i = 0; i < n * 4; i++) a[i] = Math.random();
    this.addSparks(
      a,
      `float u = fract(seed.x + uTime * .0045 * (.6 + seed.w * .8));
       float z = 6. - u * 330.;
       float ang = z * .21 + uTime * .35 + floor(seed.y * 3.) * 2.094 + (seed.z - .5) * .9;
       float rad = (1.5 + sin(z * .09 + uTime * .2) * .7) * (.75 + seed.w * .5) + pow(seed.y, 6.) * 3.;
       vec3 p = vec3(sin(z * .02) * 6. + cos(ang) * rad, 1.7 + sin(z * .05) * .5 + sin(ang) * rad * .62, z);
       float glow = (.35 + .65 * sin(uTime * 2. + seed.w * 80.)) * smoothstep(.02, .3, p.y) * uFlow * smoothstep(0., .04, u) * smoothstep(1., .9, u);
       float size = mix(.03, .085, seed.w * seed.w);`,
    );
  }

  private lift = { value: 0 };

  /** Paper lanterns set adrift on the river. Those by the open sea take off in the closing scene. */
  private addLanterns() {
    const n = { low: 50, mid: 96, high: 140 }[tier()];
    const phone = tier() === 'low';
    const quad = new THREE.PlaneGeometry(2, 2);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = quad.index;
    geo.setAttribute('position', quad.attributes.position);
    const home = new Float32Array(n * 3), seed = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const sea = i % 5 > 1;
      const z = sea ? (phone ? -354 : -306) - Math.random() ** 1.3 * 120 : -16 - (i / n) * 274 - Math.random() * 5;
      const side = Math.random() < 0.5 ? 1 : -1;
      // Always clear of the middle, where the camera flies and the letters stand.
      const x = sea ? side * (phone ? 2 + Math.random() * 20 : 13 + Math.random() * (14 + (-z - 300) * 0.5)) : bendAt(z) + side * (4.6 + Math.random() * 7);
      home.set([x, 0, z], i * 3);
      seed.set([Math.random(), sea ? 0.25 + Math.random() * 0.75 : 0], i * 2);
    }
    geo.setAttribute('aHome', new THREE.InstancedBufferAttribute(home, 3));
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 2));
    const mesh = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: { ...this.common, uLift: this.lift },
        vertexShader: `attribute vec3 aHome; attribute vec2 aSeed; varying vec2 vP; varying float vK, vFar, vY; uniform float uTime, uLift, uDay;
          void main(){
            vP = position.xy;
            float s = aSeed.x * 6.283;
            vec3 p = aHome + vec3(sin(uTime * .17 + s) * .9, .62 + sin(uTime * .8 + s * 3.) * .07, cos(uTime * .13 + s) * .9);
            float up = uLift * uLift * aSeed.y;
            p.y += up * 46.;
            p.x += sin(uTime * .3 + s) * up * 3.;
            float tilt = sin(uTime * .9 + s * 2.) * .07;
            vec2 q = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt)) * position.xy * 2.1;
            // Upright in the world, so the lake sees them the right way up too.
            p += vec3(viewMatrix[0][0], 0., viewMatrix[2][0]) * q.x + vec3(0., q.y, 0.);
            vK = (.82 + .18 * sin(uTime * (5. + aSeed.x * 4.) + s * 9.) * sin(uTime * 2.3 + s)) * (1. - smoothstep(.52, .74, uDay));
            vY = p.y;
            vec4 mv = viewMatrix * vec4(p, 1.);
            vFar = -mv.z;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `varying vec2 vP; varying float vK, vFar, vY; uniform float uClip; uniform vec3 uMist;
          void main(){
            if (vY < uClip || vK < .01) discard;
            vec2 q = vP * 2.1;
            float wide = .3 + q.y * .1;
            vec2 d = abs(q - vec2(0., .02)) - vec2(wide, .44) + .1;
            float box = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - .1;
            float e = fwidth(box) + .004;
            float body = 1. - smoothstep(-e, e, box);
            float flame = exp(-dot(q - vec2(0., -.26), q - vec2(0., -.26)) * 5.);
            vec3 paper = mix(vec3(.86, .27, .07), vec3(1.5, 1.02, .52), flame);
            paper *= 1. - .22 * smoothstep(.03, .0, abs(abs(q.x) - wide * .5));
            float halo = exp(-dot(q, q) * 1.5) * smoothstep(2.1, 1.2, length(q));
            vec3 c = paper * body + vec3(1., .42, .12) * halo * .34 * (1. - body);
            float far = 1. - smoothstep(60., 190., vFar) * .8;
            float near = smoothstep(2.5, 7., vFar);
            gl_FragColor = vec4(c * vK * far * near, body * vK * near);
          }`,
      }),
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    this.stage.scene.add(mesh);
  }

  private flow = { value: 0 };

  private addSparks(seeds: Float32Array, move: string) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((seeds.length / 4) * 3), 3));
    geo.setAttribute('seed', new THREE.BufferAttribute(seeds, 4));
    const pts = new THREE.Points(
      geo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { ...this.common, uFlow: this.flow, uTall: this.tall },
        vertexShader: `attribute vec4 seed; varying float vA; varying float vH; uniform float uTime, uTall, uFlow, uDay; uniform vec3 uPointer;
          void main(){ ${move}
            vec4 mv = viewMatrix * vec4(p, 1.); float dist = -mv.z;
            float px = size * uTall / max(dist, .1);
            vA = max(glow, 0.) * smoothstep(.6, 3., dist) * (1. - smoothstep(60., 150., dist)) * min(1., px * .6) * (1. - uDay * .35);
            vH = seed.w;
            gl_Position = projectionMatrix * mv; gl_PointSize = clamp(px, 1.6, 26.); }`,
        fragmentShader: `varying float vA; varying float vH; uniform vec3 uEmber;
          void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = exp(-d * d * 5.) * (1. - smoothstep(.8, 1., d));
          gl_FragColor = vec4(mix(uEmber, vec3(1., .86, .62), vH * .5) * 1.9, vA * a); }`,
      }),
    );
    pts.frustumCulled = false;
    pts.renderOrder = 4;
    this.stage.scene.add(pts);
  }

  /** Height of the drawing in pixels at a distance of one unit; turns world sizes into point sizes. */
  private tall = { value: 1000 };

  /** Send a ring across the lake. */
  splash(x: number, z: number, power = 1) {
    this.rings[this.ring].set(x, z, this.common.uTime.value, power);
    this.ring = (this.ring + 1) % RINGS;
  }

  private addStars() {
    const n = tier() === 'low' ? 2000 : 3600;
    const a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const th = Math.random() * Math.PI * 2, y = 0.06 + Math.random() ** 1.4 * 0.94, r = Math.sqrt(1 - y * y);
      a.set([Math.cos(th) * r * 560, y * 560, Math.sin(th) * r * 560, Math.random()], i * 4);
    }
    const buf = new THREE.InterleavedBuffer(a, 4);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.InterleavedBufferAttribute(buf, 3, 0));
    geo.setAttribute('seed', new THREE.InterleavedBufferAttribute(buf, 1, 3));
    const pts = new THREE.Points(
      geo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { ...this.common, uPx: { value: this.stage.renderer.getPixelRatio() } },
        vertexShader: `attribute float seed; varying float vA; uniform float uTime, uDay, uPx;
          void main(){ vA = (.35 + .65 * abs(sin(uTime * (.4 + seed) + seed * 40.))) * (1. - smoothstep(.2, .55, uDay)) * seed;
          // Most of them only come out once the glow has gone.
          vA *= step(fract(seed * 97.), mix(1., .3, smoothstep(.05, .24, uDay)));
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_PointSize = (1. + seed * 1.8) * uPx; }`,
        fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1.,.93,.86), vA * smoothstep(.5, .1, d)); }`,
      }),
    );
    pts.frustumCulled = false;
    pts.renderOrder = -9;
    this.stage.scene.add(pts);
    return pts;
  }

  private addScreens(items: WorldScreen[], onProgress?: (p: number) => void) {
    const manager = new THREE.LoadingManager();
    manager.onProgress = (_u, done, total) => onProgress?.(done / total);
    const loader = new THREE.TextureLoader(manager);
    const geo = new THREE.PlaneGeometry(1, 1, 40, 1);
    items.forEach((item, i) => {
      const uniforms = {
        uMap: { value: null as THREE.Texture | null },
        uOn: { value: 0 },
        uSpeed: { value: 0 },
        uRatio: { value: 1.5 },
        uTime: this.common.uTime,
        uMist: this.common.uMist,
        uClip: this.common.uClip,
        uSheen: { value: 0 },
      };
      this.glows.push(new THREE.Color().setStyle(item.glow, THREE.LinearSRGBColorSpace));
      const mesh = new THREE.Mesh(
        geo,
        new THREE.ShaderMaterial({
          transparent: true,
          side: THREE.DoubleSide,
          uniforms,
          vertexShader: `varying vec2 vUv; varying float vDist, vY; uniform float uSpeed;
            void main(){ vUv = uv; vec3 p = position;
            p.z += (p.x * p.x * 4.) * 1.1 + sin(uv.y * 3.14) * uSpeed * .5;
            vY = (modelMatrix * vec4(p, 1.)).y; vec4 mv = modelViewMatrix * vec4(p, 1.); vDist = -mv.z; gl_Position = projectionMatrix * mv; }`,
          fragmentShader: `varying vec2 vUv; varying float vDist, vY; uniform sampler2D uMap; uniform vec3 uMist; uniform float uOn, uSpeed, uRatio, uTime, uClip, uSheen;
            float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
            void main(){
              if (vY < uClip) discard;
              vec2 p = (vUv - .5) * vec2(uRatio, 1.);
              float open = max(uOn, .004);
              float d = box(p, vec2(uRatio * min(1., uOn * 3.) , open) * .5, min(.03, open * .4));
              float mask = 1. - smoothstep(0., fwidth(d) * 1.5, d);
              if (mask < .01) discard;
              float s = uSpeed * .012;
              vec3 c = vec3(texture2D(uMap, vUv + vec2(s, 0.)).r, texture2D(uMap, vUv).g, texture2D(uMap, vUv - vec2(s, 0.)).b);
              c += (1. - smoothstep(.0, .55, uOn)) * vec3(1., .72, .45);
              c *= .9;
              float band = (vUv.x + vUv.y * .35) - uSheen * 1.9 + .35;
              c += vec3(1., .9, .78) * exp(-band * band * 90.) * .28;
              float edge = 1. - smoothstep(0., .006, abs(d + .004));
              c = mix(c, vec3(1.5, 1.2, .9), edge * .5);
              c = mix(c, uMist, smoothstep(30., 90., vDist) * .85);
              gl_FragColor = vec4(c, mask);
            }`,
        }),
      );
      const z = -34 - i * (items.length > 6 ? 24 : 44);
      const side = i % 2 ? -1 : 1;
      mesh.position.set(bendAt(z) + side * 3.2, 6.4 + (i % 3) * 0.5, z);
      mesh.rotation.y = -side * 0.2;
      mesh.scale.set(SCREEN_W, SCREEN_W / 1.5, 2);
      mesh.renderOrder = 3;
      loader.load(asset(item.image), (tex) => {
        tex.colorSpace = THREE.NoColorSpace;
        tex.anisotropy = 4;
        uniforms.uMap.value = tex;
        const ratio = tex.image.width / tex.image.height;
        uniforms.uRatio.value = ratio;
        mesh.scale.y = SCREEN_W / ratio;
      });
      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(26, 15),
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: { uC: { value: new THREE.Color().setStyle(item.glow, THREE.LinearSRGBColorSpace) }, uOn: uniforms.uOn },
          vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
          fragmentShader: `varying vec2 vUv; uniform vec3 uC; uniform float uOn; void main(){ float d = length((vUv - .5) * 2.); gl_FragColor = vec4(uC * pow(max(0., 1. - d), 2.) * .42 * uOn, 1.); }`,
        }),
      );
      glow.position.copy(mesh.position).add(new THREE.Vector3(0, -0.6, -0.8));
      glow.renderOrder = 1;
      this.stage.scene.add(mesh, glow);
      this.screens.push({ mesh, glow, y: mesh.position.y, up: 0 });
    });
  }

  private fit() {
    if (!this.post) return;
    const size = this.stage.renderer.getDrawingBufferSize(new THREE.Vector2());
    const k = { low: 0.42, mid: 0.52, high: 0.62 }[tier()];
    this.mirror.target.setSize(Math.max(2, Math.round(size.x * k)), Math.max(2, Math.round(size.y * k)));
    this.tall.value = size.y / (2 * Math.tan((this.stage.camera.fov * Math.PI) / 360));
    this.post.resize(size);
    this.layout();
  }

  private v = Array.from({ length: 6 }, () => new THREE.Vector3());
  private turn = new THREE.Matrix4();

  /** Draw the scene as the lake sees it: the camera flipped below the surface. */
  private reflect() {
    const { camera, target, matrix } = this.mirror;
    const from = this.stage.camera;
    const [at, ahead, up] = this.v;
    from.updateMatrixWorld();
    at.setFromMatrixPosition(from.matrixWorld);
    this.turn.extractRotation(from.matrixWorld);
    ahead.set(0, 0, -1).applyMatrix4(this.turn).add(at);
    up.set(0, 1, 0).applyMatrix4(this.turn);
    camera.position.set(at.x, -at.y, at.z);
    camera.up.set(up.x, -up.y, up.z);
    camera.lookAt(ahead.x, -ahead.y, ahead.z);
    camera.near = from.near;
    camera.far = from.far;
    camera.updateMatrixWorld();
    camera.projectionMatrix.copy(from.projectionMatrix);
    matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse);
    this.wet.forEach((o) => (o.visible = false));
    this.common.uClip.value = 0.02;
    this.stage.renderer.setRenderTarget(target);
    this.stage.renderer.render(this.stage.scene, camera);
    this.common.uClip.value = -999;
    this.wet.forEach((o) => (o.visible = true));
  }

  private odd = false;

  private draw = (time: number) => {
    const { camera, scene } = this.stage;
    const [, , , sun] = this.v;
    // While the camera hangs still, smaller chips refresh the mirror every other frame.
    this.odd = !this.odd;
    if (this.odd || tier() === 'high' || Math.abs(this.eye.speed) > 0.01) this.reflect();
    const post = this.post!;
    sun.set(0, world.sunY, -1).normalize().multiplyScalar(500).add(camera.position).project(camera);
    const inView = 1 - smooth(clamp((Math.max(Math.abs(sun.x), Math.abs(sun.y)) - 0.9) / 0.6));
    post.sun.set(sun.x * 0.5 + 0.5, sun.y * 0.5 + 0.5, sun.z < 1 ? inView : 0);
    post.speed = this.eye.speed;
    post.edge = mix(0.5, 0.16, smooth(clamp((world.day - 0.6) / 0.35)));
    // Morning light is bright enough on its own.
    post.bloom = mix(0.6, 0.12, smooth(clamp((world.day - 0.45) / 0.5)));
    post.rays = mix(0.5, 0.1, smooth(clamp((world.day - 0.45) / 0.5)));
    post.render(scene, camera, time);
  };

  /** Camera stops. On phones the screen sits high and centred, above its caption. */
  private layout() {
    if (!this.screens.length) return;
    const tall = this.stage.camera.aspect < 0.9;
    this.pos = [new THREE.Vector3(0, 5.6, 24), new THREE.Vector3(0, 3.6, 2)];
    this.look = [new THREE.Vector3(0, 9, -40), new THREE.Vector3(0, 9, -50)];
    const halfV = Math.tan((this.stage.camera.fov * Math.PI) / 360);
    this.screens.forEach(({ mesh, y }, i) => {
      mesh.rotation.x = 0;
      mesh.updateMatrix();
      const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(mesh.quaternion);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(mesh.quaternion);
      const share = tall ? 0.92 : 0.51;
      const dist = SCREEN_W / share / (2 * halfV * this.stage.camera.aspect);
      const shiftX = tall ? 0 : -dist * halfV * this.stage.camera.aspect * 0.31;
      const shiftY = tall ? -dist * halfV * 0.3 : -dist * halfV * 0.06;
      const target = mesh.position.clone().addScaledVector(right, shiftX);
      target.y = y + shiftY;
      const from = target.clone().addScaledVector(normal, dist);
      from.y += 0.5 + (i % 2) * 0.6;
      this.pos.push(from);
      this.look.push(target);
      // The project's object hangs over its caption, a little nearer than the screen. On phones it leans on the screen's corner.
      const near = dist * (tall ? 0.7 : 0.8);
      const reach = near * halfV;
      const spot = target.clone().addScaledVector(normal, dist - near);
      spot.addScaledVector(right, tall ? reach * this.stage.camera.aspect * 0.62 : -reach * this.stage.camera.aspect * 0.6);
      spot.y += tall ? -reach * 0.02 : reach * 0.4;
      this.relics?.place(i, spot, reach * (tall ? 0.125 : 0.225));
    });
    // Past the last screen the valley opens and the camera drifts out over the morning sea.
    const drift: [number[], number[]][] = [
      [[0, 9, -292], [0, 20, -380]],
      [[-14, 6, -300], [2, 15, -390]],
      [[11, 14, -316], [-3, 21, -400]],
      [[0, 8, -330], [0, 21, -414]],
    ];
    drift.forEach(([p, l]) => {
      this.pos.push(new THREE.Vector3(...p));
      this.look.push(new THREE.Vector3(...l));
    });
  }

  private at(list: THREE.Vector3[], t: number, out: THREE.Vector3) {
    const i = clamp(Math.floor(t), 0, list.length - 1);
    const j = Math.min(list.length - 1, i + 1);
    return out.lerpVectors(list[i], list[j], t - i);
  }

  private warm = new THREE.Color();
  private hot = new THREE.Color();
  private a = new THREE.Vector3();
  private b = new THREE.Vector3();
  private c = new THREE.Vector3();

  private frame = (time: number, dt: number) => {
    const k = this.still ? 1 : 1 - Math.exp(-dt * 7);
    const before = this.eye.path;
    this.eye.path = this.still ? Math.round(world.path) : mix(this.eye.path, world.path, k);
    if (!this.still && Math.abs(world.path - this.eye.path) > 2.5) this.eye.path = world.path;
    this.eye.speed = this.still ? 0 : mix(this.eye.speed, clamp(((this.eye.path - before) / Math.max(dt, 0.001)) * 0.7, -1.6, 1.6), 0.12);
    this.eye.mx = mix(this.eye.mx, world.mx, k * 0.5);
    this.eye.my = mix(this.eye.my, world.my, k * 0.5);

    const cam = this.stage.camera;
    this.at(this.pos, this.eye.path, this.a);
    this.at(this.look, this.eye.path, this.b);
    const aim = clamp(ending.run * 9);
    // The closing scene: come down to the water and let the name tower.
    this.hold = this.still ? aim : mix(this.hold, aim, 1 - Math.exp(-dt * 2.6));
    const held = smooth(clamp(this.hold));
    if (held > 0.001) {
      this.a.lerp(this.c.set(0, 3.8, -296), held);
      // A phone on its side has little room under the horizon, so everything moves up.
      this.b.lerp(this.c.set(0, cam.aspect < 0.9 ? -4 : this.stage.height < 500 ? -2.5 : 2.6, -346), held);
    }
    this.letters.update(time, dt, this.hold, Math.min(44, cam.aspect * (cam.aspect < 0.9 ? 31.5 : 24)), cam.aspect < 0.9 ? 12 : 11.6, this.still, smooth(clamp((ending.run - 0.55) / 0.2)) * 0.8);
    this.lift.value = smooth(clamp((ending.run - 0.42) / 0.58));
    if (!this.still) this.stars.rotation.y += dt * 0.12 * ending.run;
    cam.position.copy(this.a);
    cam.position.y += Math.sin(time * 0.5) * 0.08;
    cam.position.x += this.eye.mx * 0.7;
    cam.position.y -= this.eye.my * 0.35;
    cam.lookAt(this.b);
    cam.rotateZ(-this.eye.speed * 0.045);
    cam.updateMatrixWorld();
    world.speed = this.eye.speed;

    // The pointer drags a wake over the water and parts the sparks in the air.
    if (!this.still) {
      const [, , , , ray] = this.v;
      ray.set(this.eye.mx, -this.eye.my, 0.5).unproject(cam).sub(cam.position).normalize();
      (this.common.uPointer.value as THREE.Vector3).copy(cam.position).addScaledVector(ray, 15);
      if (ray.y < -0.02) {
        const d = -cam.position.y / ray.y;
        const x = cam.position.x + ray.x * d, z = cam.position.z + ray.z * d;
        const moved = Math.hypot(x - this.touched.x, z - this.touched.z);
        if (d < 90 && moved > 1.6 && time - this.touched.t > 0.16) {
          if (moved < 30) this.splash(x, z, 0.32);
          this.touched = { x, z, t: time };
        }
      }
    }
    // The flock lives past the last screen, where the valley meets the sea.
    this.birds.visible = this.eye.path > this.glows.length + 1.35;
    const { uWide, uGo } = this.birds.material.uniforms;
    uWide.value = clamp(cam.aspect / 1.4, 0.38, 1);
    uGo.value = this.still ? 99 : Math.min(99, uGo.value + dt);
    if (this.cheered !== world.cheer) {
      this.cheered = world.cheer;
      uGo.value = 0;
      this.splash(0, -368, 1.6);
    }
    this.sky.position.copy(cam.position);
    this.stars.position.copy(cam.position);

    let n = STOPS.findIndex((s) => s.t >= world.day);
    if (n < 1) n = 1;
    const lo = STOPS[n - 1], hi = STOPS[n];
    const t = clamp((world.day - lo.t) / (hi.t - lo.t));
    (this.common.uZenith.value as THREE.Color).lerpColors(lo.zenith, hi.zenith, t);
    (this.common.uHorizon.value as THREE.Color).lerpColors(lo.horizon, hi.horizon, t);
    (this.common.uSun.value as THREE.Color).lerpColors(lo.sun, hi.sun, t);
    (this.common.uMist.value as THREE.Color).lerpColors(lo.mist, hi.mist, t);
    (this.common.uRock.value as THREE.Color).lerpColors(lo.rock, hi.rock, t);
    // Each project brings its own weather: its colour soaks the sky, the lake and the sparks.
    const k2 = this.eye.path - 2;
    const which = clamp(Math.round(k2), 0, this.glows.length - 1);
    const near = smooth(clamp(1 - Math.abs(k2 - which) * 2)) * (this.eye.path > 1 ? 1 : 0);
    const tint = this.common.uTint.value as THREE.Color;
    tint.lerp(this.glows[which], near > 0 ? 1 - Math.exp(-dt * 5) : 0);
    this.common.uTintK.value = mix(this.common.uTintK.value, near * 0.5, 1 - Math.exp(-dt * 4));
    if (held > 0.001) {
      // The name keeps the sun's own colour.
      tint.lerp(this.brand, 1 - Math.exp(-dt * 4));
      this.letters.tint(tint);
      this.common.uTintK.value = mix(this.common.uTintK.value, held * 0.12, 1 - Math.exp(-dt * 4));
    }
    const ember = this.common.uEmber.value as THREE.Color;
    this.hot.setRGB(1, 0.42, 0.12).lerp(tint, clamp(this.common.uTintK.value * 1.8));
    ember.copy(this.hot);
    this.flow.value = smooth(clamp((this.eye.path - 0.25) * 1.6)) * (1 - smooth(clamp((k2 - this.glows.length + 0.4) * 2)) * 0.6);
    (this.common.uSun.value as THREE.Color).lerp(this.warm.copy(tint).multiplyScalar(1.05), this.common.uTintK.value * 0.75);
    this.common.uSunY.value = world.sunY;
    this.common.uSunR.value = world.sunR;
    this.common.uDay.value = world.day;
    this.common.uTime.value = time;

    this.relics?.update(time, dt, this.eye.path - 2, this.eye.mx, this.eye.my, world.spin);
    world.spin *= Math.exp(-dt * 2.2);
    this.screens.forEach((screen, i) => {
      const { mesh, glow } = screen;
      // Screens already passed switch off sooner, so they never block the next one.
      const off = this.eye.path - (i + 2);
      const away = off > 0 ? off * 2.4 : -off;
      const u = mesh.material.uniforms;
      const want = u.uMap.value ? clamp(1.55 - away * 1.15) * smooth(clamp((this.eye.path - 1.02) * 4)) : 0;
      u.uOn.value = mix(u.uOn.value, want, 1 - Math.exp(-dt * 6));
      u.uSpeed.value = this.eye.speed;
      // They surface as the camera comes near and sink once it has passed.
      const rise = u.uMap.value ? smooth(clamp(off > 0 ? (1.1 - off * 1.5) / 0.75 : (0.96 + off) / 0.6)) : 0;
      const was = screen.up;
      screen.up = this.still ? 1 : mix(screen.up, rise, 1 - Math.exp(-dt * 5));
      if ((was - 0.3) * (screen.up - 0.3) < 0) this.splash(mesh.position.x, mesh.position.z, 1.1);
      mesh.position.y = screen.y - (1 - screen.up) * 11 + Math.sin(time * 0.6 + i) * 0.09;
      mesh.rotation.x = (1 - screen.up) * -0.5;
      glow.position.y = mesh.position.y - 0.6;
      u.uSheen.value = mix(u.uSheen.value, away < 0.5 ? 1 : 0, 1 - Math.exp(-dt * 1.6));
      mesh.visible = glow.visible = u.uOn.value > 0.003;
    });
  };

  /** A paused stage runs no frames, so waking it has to come from outside. */
  setActive(on: boolean) {
    this.stage.enabled = on;
  }

  dispose() {
    this.letters.dispose();
    this.relics?.dispose();
    this.post?.dispose();
    this.mirror.target.dispose();
    this.stage.dispose();
  }
}
