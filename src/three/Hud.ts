import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Stage } from './Stage';

export interface Track {
  id: number;
  label: string;
  confidence: number;
  distance: number;
  /** 0 → 1 while acquiring; 1 means locked. */
  lock: number;
}

interface Target {
  id: number;
  label: string;
  base: number;
  group: THREE.Group;
  half: THREE.Vector3;
  move: (t: number, g: THREE.Group) => void;
  lock: number;
}

/**
 * The view from inside the helmet. Boxes are real projections of moving 3D objects,
 * and distances are measured from the camera. Detection itself is simulated.
 */
export class Hud {
  gate = 0.7;
  wanted = 1;
  private stage: Stage;
  private targets: Target[] = [];
  private canvas = document.createElement('canvas');
  private aim = { x: 0, y: 0 };
  private host: HTMLElement;
  private sent = 0;
  private scan: THREE.ShaderMaterial;
  private boxes: { id: number; x: number; y: number; w: number; h: number }[] = [];

  constructor(host: HTMLElement, private onTracks: (t: Track[]) => void, private onPick: (id: number) => void) {
    this.host = host;
    this.canvas.className = 'hud-lines';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.scan = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec3 vN, vW, vV; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vN, vW, vV; uniform float uTime;
        void main(){
          float rim = pow(1. - abs(dot(normalize(vN), vV)), 2.);
          float lines = smoothstep(.55, 1., sin(vW.y * 46.));
          float d = length(vW.xz - vec2(0., 5.9));
          float sweep = fract(uTime * .22) * 22.;
          float band = smoothstep(1.4, 0., abs(d - sweep));
          vec3 c = vec3(.05,.09,.13) + vec3(.36,.74,.88) * (rim * .8 + lines * .13) + vec3(1.,.55,.2) * band * (.25 + rim);
          c *= exp(-max(length(vV), 0.) * 0.) * mix(1., .35, smoothstep(6., 22., d));
          gl_FragColor = vec4(c, 1.);
        }`,
    });
    this.stage = new Stage(host, { fov: 48, onFrame: this.frame, onResize: this.size });
    this.stage.renderer.toneMapping = THREE.NoToneMapping;
    host.appendChild(this.canvas);
    this.build();
    host.addEventListener('pointermove', this.pointerMove);
    host.addEventListener('pointerdown', this.pointerDown);
    this.size(this.stage.width, this.stage.height);
  }

  private part(g: THREE.Object3D, geo: THREE.BufferGeometry, p: [number, number, number], r: [number, number, number] = [0, 0, 0]) {
    const m = new THREE.Mesh(geo, this.scan);
    m.position.set(...p);
    m.rotation.set(...r);
    g.add(m);
    return m;
  }

  private build() {
    const { scene } = this.stage;
    // Room
    const room = new THREE.Group();
    this.part(room, new THREE.PlaneGeometry(40, 40), [0, 0, -6], [-Math.PI / 2, 0, 0]);
    this.part(room, new THREE.PlaneGeometry(40, 12), [0, 6, -13]);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) this.part(room, new THREE.BoxGeometry(0.5, 9, 0.5), [s * 7.4, 4.5, 3 - i * 4]);
    for (let i = 0; i < 5; i++) this.part(room, new THREE.BoxGeometry(16, 0.35, 0.35), [0, 6.4, 3 - i * 4]);
    scene.add(room);

    const person = new THREE.Group();
    this.part(person, new THREE.SphereGeometry(0.19, 32, 24), [0, 1.66, 0]);
    this.part(person, new THREE.CapsuleGeometry(0.25, 0.5, 10, 24), [0, 1.14, 0]);
    const limbs = [-1, 1].flatMap((s) => [
      this.part(person, new THREE.CapsuleGeometry(0.075, 0.56, 8, 16).translate(0, -0.3, 0), [s * 0.33, 1.4, 0], [0, 0, s * 0.12]),
      this.part(person, new THREE.CapsuleGeometry(0.1, 0.68, 8, 16).translate(0, -0.4, 0), [s * 0.13, 0.86, 0]),
    ]);

    const drone = new THREE.Group();
    this.part(drone, new RoundedBoxGeometry(0.5, 0.18, 0.34, 4, 0.07), [0, 0, 0]);
    this.part(drone, new THREE.SphereGeometry(0.09, 20, 16), [0, -0.12, 0.14]);
    const rotors: THREE.Mesh[] = [];
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      this.part(drone, new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8), [x * 0.33, 0.03, z * 0.24], [0, x * z * 0.6, Math.PI / 2]);
      this.part(drone, new THREE.TorusGeometry(0.24, 0.018, 8, 40), [x * 0.55, 0.1, z * 0.4], [Math.PI / 2, 0, 0]);
      rotors.push(this.part(drone, new THREE.BoxGeometry(0.44, 0.012, 0.04), [x * 0.55, 0.1, z * 0.4]));
    }

    const desk = new THREE.Group();
    this.part(desk, new RoundedBoxGeometry(2.3, 0.08, 0.95, 2, 0.03), [0, 0.76, 0]);
    for (const x of [-1, 1]) this.part(desk, new THREE.BoxGeometry(0.07, 0.76, 0.8), [x * 1.02, 0.38, 0]);
    this.part(desk, new RoundedBoxGeometry(1.15, 0.66, 0.05, 2, 0.02), [-0.2, 1.3, -0.2]);
    this.part(desk, new THREE.BoxGeometry(0.08, 0.3, 0.05), [-0.2, 0.92, -0.2]);
    this.part(desk, new RoundedBoxGeometry(0.34, 0.6, 0.55, 2, 0.03), [0.82, 1.1, -0.05]);

    const rig = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      this.part(rig, new THREE.CylinderGeometry(0.03, 0.03, 1.4, 8), [Math.cos(a) * 0.28, 0.66, Math.sin(a) * 0.28], [-Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4]);
    }
    this.part(rig, new RoundedBoxGeometry(0.36, 0.32, 0.55, 3, 0.05), [0, 1.48, 0]);
    this.part(rig, new THREE.CylinderGeometry(0.12, 0.14, 0.32, 24), [0, 1.48, 0.42], [Math.PI / 2, 0, 0]);

    const list: Omit<Target, 'lock'>[] = [
      { id: 1, label: 'Person', base: 0.94, group: person, half: new THREE.Vector3(0.44, 0.94, 0.25), move: (t, g) => {
        g.position.set(Math.sin(t * 0.33) * 2.1, 0, 0.1 + Math.cos(t * 0.33) * 1.5);
        g.rotation.y = t * 0.33 + Math.PI / 2;
        limbs.forEach((l, i) => (l.rotation.x = Math.sin(t * 4) * 0.55 * (i % 2 ? 1 : -1) * (i < 2 ? 1 : -1)));
      } },
      { id: 2, label: 'Drone', base: 0.86, group: drone, half: new THREE.Vector3(0.82, 0.24, 0.66), move: (t, g) => {
        g.position.set(2.4 + Math.sin(t * 0.7) * 1.3, 2.9 + Math.sin(t * 1.3) * 0.35, -0.6 + Math.cos(t * 0.5) * 1.6);
        g.rotation.set(Math.sin(t * 0.9) * 0.16, t * 0.35, Math.cos(t * 0.7) * 0.2);
        rotors.forEach((r) => (r.rotation.y = t * 26));
      } },
      { id: 3, label: 'Workstation', base: 0.78, group: desk, half: new THREE.Vector3(1.2, 0.84, 0.5), move: (_t, g) => {
        g.position.set(-3.5, 0, -1.6);
        g.rotation.y = 0.5;
      } },
      { id: 4, label: 'Camera rig', base: 0.65, group: rig, half: new THREE.Vector3(0.5, 0.86, 0.5), move: (t, g) => {
        g.position.set(4.3, 0, -3.4);
        g.rotation.y = -0.6 + Math.sin(t * 0.5) * 0.7;
      } },
    ];
    list.forEach((x) => {
      this.targets.push({ ...x, lock: 0 });
      scene.add(x.group);
    });
  }

  private pointerMove = (e: PointerEvent) => {
    const r = this.host.getBoundingClientRect();
    this.aim.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    this.aim.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };
  private pointerDown = (e: PointerEvent) => {
    const r = this.host.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const hit = this.boxes.filter((b) => Math.abs(x - b.x) < b.w / 2 + 14 && Math.abs(y - b.y) < b.h / 2 + 14).sort((a, b) => a.w * a.h - b.w * b.h)[0];
    if (hit) this.onPick(hit.id);
  };

  private size = (w: number, h: number) => {
    const k = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = w * k;
    this.canvas.height = h * k;
    if (this.stage) this.stage.camera.fov = w / h < 1 ? 82 : 46;
    this.stage?.camera.updateProjectionMatrix();
  };

  private v = new THREE.Vector3();
  private frame = (t: number, dt: number) => {
    this.scan.uniforms.uTime.value = t;
    const cam = this.stage.camera;
    cam.position.x += (this.aim.x * 0.7 - cam.position.x) * 0.05;
    cam.position.y += (2.1 - this.aim.y * 0.35 - cam.position.y) * 0.05;
    cam.position.z = 5.9;
    cam.lookAt(this.aim.x * 0.9, 1.35 - this.aim.y * 0.3, -1);
    cam.updateMatrixWorld();

    const ctx = this.canvas.getContext('2d')!;
    const k = this.canvas.width / this.stage.width;
    const W = this.stage.width, H = this.stage.height;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, W, H);
    this.boxes = [];
    const tracks: Track[] = [];
    const seen = this.targets
      .map((x) => ({ x, c: x.base + Math.sin(t * 1.1 + x.id * 2) * 0.025 }))
      .filter(({ c }) => c >= this.gate);
    const locked = seen.find(({ x }) => x.id === this.wanted) ?? seen[0];

    this.targets.forEach((x) => {
      x.move(t, x.group);
      x.group.updateMatrixWorld();
      if (x !== locked?.x) x.lock = 0;
    });
    if (locked) locked.x.lock = Math.min(1, locked.x.lock + dt / 0.5);

    seen.forEach(({ x, c }) => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      const mid = x.id === 2 ? 0 : x.half.y;
      for (let i = 0; i < 8; i++) {
        this.v.set(i & 1 ? x.half.x : -x.half.x, mid + (i & 2 ? x.half.y : -x.half.y), i & 4 ? x.half.z : -x.half.z).applyMatrix4(x.group.matrixWorld).project(cam);
        const px = (this.v.x * 0.5 + 0.5) * W, py = (-this.v.y * 0.5 + 0.5) * H;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      const b = { id: x.id, x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
      this.boxes.push(b);
      const distance = this.v.set(0, mid, 0).applyMatrix4(x.group.matrixWorld).distanceTo(cam.position);
      tracks.push({ id: x.id, label: x.label, confidence: c, distance, lock: x.lock });
      const on = x === locked?.x;
      const pad = on ? 26 * (1 - x.lock) : 0;
      this.brackets(ctx, b.x, b.y, b.w + pad * 2, b.h + pad * 2, on ? '#ffb469' : 'rgba(196,232,245,.6)', on ? 2.5 : 1.5);
      if (on) this.reticle(ctx, b.x, b.y, Math.max(28, Math.min(b.w, b.h) * 0.36), x.lock, t);
      ctx.font = '600 13px "Mona Sans Variable", sans-serif';
      ctx.fillStyle = on ? '#ffd9b3' : 'rgba(214,240,250,.8)';
      ctx.fillText(on && x.lock >= 1 ? `${x.label}, ${distance.toFixed(1)} m` : x.label, b.x - b.w / 2 - pad, b.y - b.h / 2 - pad - 9);
    });

    if (t - this.sent > 0.12) {
      this.sent = t;
      this.onTracks(tracks);
    }
  };

  private brackets(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, lw: number) {
    const l = Math.min(18, w * 0.3, h * 0.3);
    c.strokeStyle = color;
    c.lineWidth = lw;
    c.beginPath();
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const cx = x + (sx * w) / 2, cy = y + (sy * h) / 2;
      c.moveTo(cx - sx * l, cy);
      c.lineTo(cx, cy);
      c.lineTo(cx, cy - sy * l);
    }
    c.stroke();
  }

  private reticle(c: CanvasRenderingContext2D, x: number, y: number, r: number, lock: number, t: number) {
    c.strokeStyle = '#ffb469';
    c.lineWidth = 1.5;
    const R = r * (1.9 - lock * 0.9);
    for (let i = 0; i < 4; i++) {
      const a = (1 - lock) * 3 + t * 0.4 + (i * Math.PI) / 2;
      c.beginPath();
      c.arc(x, y, R, a, a + 0.9);
      c.stroke();
    }
    c.beginPath();
    c.arc(x, y, 3, 0, 7);
    c.fillStyle = '#ffb469';
    c.fill();
  }

  dispose() {
    this.host.removeEventListener('pointermove', this.pointerMove);
    this.host.removeEventListener('pointerdown', this.pointerDown);
    this.stage.dispose();
    this.canvas.remove();
  }
}
