import * as THREE from 'three';
import { clamp, mix, smooth, tier } from '../lib/env';

export const MAX_LETTERS = 16;
const COLS = 4;
const CELL = 256;
const SIZE = 168;
/** Height of a capital, in world units, before the word is scaled to fit. */
const TALL = 11;

interface Letter {
  char: string;
  /** Seconds since it left the water. Negative while it waits its turn. */
  age: number;
  x: number;
  want: number;
  /** Lines above the water line. */
  row: number;
  width: number;
  wet: boolean;
}

/**
 * A word standing in the lake. Every letter is the same drawing repeated in thin
 * slices, back to front, so any word in any script becomes a solid object.
 */
export class Letters {
  mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private list: Letter[] = [];
  private art = document.createElement('canvas');
  private small = document.createElement('canvas');
  private tex: THREE.CanvasTexture;
  private place = Array.from({ length: MAX_LETTERS }, () => new THREE.Vector4());
  private cell = Array.from({ length: MAX_LETTERS }, () => new THREE.Vector4());
  private fit = 1;
  private rows = 1;
  /** Raises the word so the tails of g, p and y clear the water. */
  private tail = 0;
  private color = new THREE.Color();
  private text = '';

  constructor(common: Record<string, THREE.IUniform>, private onSurface: (x: number, z: number) => void) {
    this.art.width = this.art.height = COLS * CELL;
    this.small.width = this.small.height = COLS * 32;
    this.tex = new THREE.CanvasTexture(this.art);
    this.tex.colorSpace = THREE.NoColorSpace;
    this.tex.anisotropy = 4;

    const layers = { low: 12, mid: 20, high: 30 }[tier()];
    const geo = new THREE.InstancedBufferGeometry();
    const quad = new THREE.PlaneGeometry(1, 1);
    geo.index = quad.index;
    geo.setAttribute('position', quad.attributes.position);
    geo.setAttribute('uv', quad.attributes.uv);
    const which = new Float32Array(MAX_LETTERS * layers * 2);
    // The sides run from front to back, so the depth test skips the hidden ones. The face comes last, over clean edges.
    const order = [...Array.from({ length: layers - 1 }, (_, i) => layers - 2 - i), layers - 1];
    let k = 0;
    for (const l of order) for (let c = 0; c < MAX_LETTERS; c++) which.set([c, l / (layers - 1)], 2 * k++);
    geo.setAttribute('aWhich', new THREE.InstancedBufferAttribute(which, 2));
    geo.instanceCount = MAX_LETTERS * layers;

    this.mesh = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: { ...common, uArt: { value: this.tex }, uPlace: { value: this.place }, uCell: { value: this.cell }, uFit: { value: 1 }, uColor: { value: this.color }, uSheen: { value: 0 } },
        vertexShader: `attribute vec2 aWhich; varying vec2 vUv; varying vec3 vW; varying float vLayer, vH, vHot;
          uniform vec4 uPlace[${MAX_LETTERS}], uCell[${MAX_LETTERS}]; uniform float uFit;
          void main(){
            int i = int(aWhich.x + .5); vec4 p = uPlace[i], c = uCell[i];
            vLayer = aWhich.y; vHot = p.w; vH = uv.y;
            vUv = (c.xy + vec2(mix(.5 - c.z * .5, .5 + c.z * .5, uv.x), uv.y)) / ${COLS}.;
            float unit = ${(TALL / (SIZE * 0.72)).toFixed(5)} * ${CELL}.;
            vec3 q = vec3(position.x * unit * c.z, (uv.y - .235) * unit, (aWhich.y - .5) * 2.6);
            float s = sin(p.z), k = cos(p.z);
            q.yz = vec2(q.y * k - q.z * s, q.y * s + q.z * k);
            q = (q + vec3(p.x, p.y, 0.)) * uFit;
            vec4 w = modelMatrix * vec4(q, 1.);
            vW = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
            if (c.z < .001) gl_Position = vec4(2., 2., 2., 1.);
          }`,
        fragmentShader: `varying vec2 vUv; varying vec3 vW; varying float vLayer, vH, vHot;
          uniform sampler2D uArt; uniform vec3 uColor, uSun, uHorizon, uZenith, uMist; uniform float uClip, uTime, uSheen;
          void main(){
            if (vW.y < uClip) discard;
            vec4 t = texture2D(uArt, vUv);
            float a = smoothstep(.36, .62, t.r);
            float front = smoothstep(.93, 1., vLayer);
            if (a < mix(.35, .02, front)) discard;
            vec3 side = uColor * (.1 + .16 * vLayer) + uSun * (1. - vLayer) * .75 * (.35 + .65 * vH);
            float rim = 1. - smoothstep(.5, .95, t.g);
            vec3 c = side;
            if (front > 0.) {
              float e = ${(1.5 / (COLS * 32)).toFixed(5)};
              vec2 g = vec2(texture2D(uArt, vUv + vec2(e, 0.)).g - texture2D(uArt, vUv - vec2(e, 0.)).g, texture2D(uArt, vUv + vec2(0., e)).g - texture2D(uArt, vUv - vec2(0., e)).g);
              vec3 n = normalize(vec3(-g * 1.5, .55));
              // Lit by the sky above, the sun behind and the water below.
              float up = n.y * .5 + .5;
              vec3 face = uColor * mix(.42, 1.12, up) + uHorizon * max(-n.y, 0.) * .35 + uSun * rim * (.18 + .5 * max(n.y, 0.));
              float glint = sin(vW.x * .55 + uTime * 1.3) * sin(vW.y * 1.7 - uTime * 2.1);
              face += uSun * smoothstep(.75, 1., glint) * (1. - smoothstep(0., 5., vW.y)) * .25;
              float band = vW.x * .035 + vW.y * .03 - uSheen;
              face += vec3(1., .94, .84) * exp(-band * band * 26.) * .42;
              c = mix(side, face, front);
            }
            c += vec3(1., .46, .14) * vHot * (.35 + rim);
            c = mix(c, uMist, (1. - smoothstep(-.2, 2.2, vW.y)) * .28);
            gl_FragColor = vec4(c, a);
          }`,
      }),
    );
    this.mesh.position.set(0, 0, -346);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
    this.mesh.visible = false;
  }

  /** Letters that stay keep standing; new ones wait below the surface for their turn. */
  set(text: string) {
    if (text === this.text) return;
    this.text = text;
    const seg = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? [...new Intl.Segmenter().segment(text)].map((s) => s.segment) : [...text];
    const chars = seg.slice(0, MAX_LETTERS);
    const pen = this.art.getContext('2d')!;
    pen.font = `800 ${SIZE}px "Mona Sans Variable", system-ui, sans-serif`;
    (pen as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = 'expanded';
    const widths = chars.map((c) => pen.measureText(c).width);
    let same = 0;
    while (same < chars.length && this.list[same]?.char === chars[same]) same++;
    const fresh = chars.length - same;
    this.list = chars.map((char, i) => {
      const width = char.trim() ? Math.max(8, widths[i]) : SIZE * 0.3;
      if (i < same) return Object.assign(this.list[i], { width });
      return { char, age: -(i - same) * (fresh > 2 ? 0.13 : 0), x: NaN, want: 0, row: 0, width, wet: false };
    });
    // Long names break into two lines, at the space nearest the middle.
    const px = TALL / (SIZE * 0.72);
    const gaps = chars.flatMap((c, i) => (c.trim() ? [] : [i]));
    const cut = chars.length > 9 && gaps.length ? gaps.reduce((a, b) => (Math.abs(b - chars.length / 2) < Math.abs(a - chars.length / 2) ? b : a)) : -1;
    this.rows = cut > 0 ? 2 : 1;
    const lines = cut > 0 ? [this.list.slice(0, cut), this.list.slice(cut + 1)] : [this.list];
    this.tail = /[gjpqyç\u0900-\u0dff]/.test(lines[lines.length - 1].map((l) => l.char).join('')) ? 0.2 : 0;
    this.fit = 0;
    lines.forEach((line, n) => {
      const total = line.reduce((s, l) => s + l.width * 0.965, 0) * px;
      let x = -total / 2;
      line.forEach((l) => {
        const w = l.width * 0.965 * px;
        l.want = x + w / 2;
        l.row = lines.length - 1 - n;
        if (Number.isNaN(l.x)) l.x = l.want;
        x += w;
      });
      this.fit = Math.max(this.fit, total);
    });
    this.paint();
  }

  /** Red holds the crisp shape, green a soft copy that gives the faces their bevel. */
  private paint() {
    const pen = this.art.getContext('2d')!, soft = this.small.getContext('2d')!;
    const font = pen.font;
    pen.globalCompositeOperation = 'source-over';
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, this.art.width, this.art.height);
    soft.fillStyle = '#000';
    soft.fillRect(0, 0, this.small.width, this.small.height);
    pen.textAlign = soft.textAlign = 'center';
    const draw = (to: CanvasRenderingContext2D, k: number, color: string) => {
      to.save();
      to.scale(k, k);
      to.font = font;
      (to as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = 'expanded';
      to.fillStyle = color;
      this.list.forEach((l, i) => to.fillText(l.char, ((i % COLS) + 0.5) * CELL, (Math.floor(i / COLS) + 0.765) * CELL, CELL * 0.97));
      to.restore();
    };
    draw(pen, 1, '#f00');
    draw(soft, 32 / CELL, '#0f0');
    pen.globalCompositeOperation = 'lighter';
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(this.small, 0, 0, this.art.width, this.art.height);
    this.tex.needsUpdate = true;
  }

  tint(c: THREE.Color) {
    this.color.copy(c);
  }

  /** `on` lifts the word; `room` and `high` are how wide and tall it may stand; `lamp` lights its full stop. */
  update(time: number, dt: number, on: number, room: number, high: number, still: boolean, lamp = 0) {
    this.mesh.visible = on > 0.02;
    const u = this.mesh.material.uniforms;
    if (!this.mesh.visible) {
      // Next visit starts underwater again.
      this.list.forEach((l, i) => ((l.age = still ? 9 : -i * 0.13), (l.wet = false)));
      return;
    }
    const want = Math.min(1.25, room / Math.max(this.fit, 1), high / ((this.rows + this.tail) * TALL));
    u.uFit.value = mix(u.uFit.value, want, 1 - Math.exp(-dt * 6));
    u.uSheen.value = ((time * 0.22) % 2.6) - 1.1;
    this.place.forEach((p, i) => {
      const l = this.list[i];
      const c = this.cell[i];
      if (!l || !l.char.trim()) {
        c.z = 0;
        if (l) l.age += dt;
        return;
      }
      if (on > 0.5 || l.age > 0) l.age += dt;
      l.x = mix(l.x, l.want, 1 - Math.exp(-dt * 9));
      const t = clamp(l.age / 1.5);
      // Up fast, a little over, and settle: 1 - e^-t with a wobble.
      const rise = t <= 0 ? 0 : 1 - Math.exp(-t * 5.2) * Math.cos(t * 9.5);
      const up = (l.row * 0.98 + this.tail) * TALL;
      const y = up + mix(-TALL * 1.75 - up, 0, rise) - (1 - smooth(clamp(on * 1.6))) * (TALL * 1.8 + up);
      if (!l.wet && l.age > 0.12) {
        l.wet = true;
        this.onSurface(l.x * u.uFit.value, this.mesh.position.z + 2);
      }
      p.set(l.x, y + Math.sin(time * 0.9 + i * 0.8) * 0.12, (1 - t) * (1 - t) * -0.5, Math.max(0, 1 - l.age * 0.7) * (l.age > 0 ? 1 : 0) + (l.char === '.' ? lamp * 2.4 : 0));
      c.set(i % COLS, COLS - 1 - Math.floor(i / COLS), Math.min(1, (l.width + 22) / CELL), 0);
    });
  }

  dispose() {
    this.tex.dispose();
  }
}
