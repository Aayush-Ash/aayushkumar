import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Stage } from './Stage';

export const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

interface Cap {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material[]>;
  y: number;
  v: number;
  hold: number;
}

/** A playable keyboard: each cap is on its own spring, and each press shakes loose some petals. */
export class Keyboard {
  private stage: Stage;
  private caps = new Map<string, Cap>();
  private board = new THREE.Group();
  private petals: THREE.InstancedMesh;
  private bits: { p: THREE.Vector3; v: THREE.Vector3; r: THREE.Vector3; life: number }[] = [];
  private nextBit = 0;
  private next = 'B';
  private glow = new THREE.Color('#ff6a2e');
  private tilt = { x: 0, y: 0 };
  private dummy = new THREE.Object3D();
  private host: HTMLElement;

  constructor(host: HTMLElement, private onKey: (char: string) => void) {
    this.host = host;
    this.stage = new Stage(host, { fov: 30, environment: true, onFrame: this.frame, onResize: this.size });
    const { scene } = this.stage;
    const key = new THREE.DirectionalLight('#ffd9b0', 2.4);
    key.position.set(-4, 8, 5);
    scene.add(key, this.board);

    const caseMesh = new THREE.Mesh(
      new RoundedBoxGeometry(11.4, 0.9, 5, 5, 0.32),
      new THREE.MeshPhysicalMaterial({ color: '#c93a4f', roughness: 0.32, clearcoat: 0.9 }),
    );
    caseMesh.position.y = -0.62;
    const well = new THREE.Mesh(new RoundedBoxGeometry(10.7, 0.2, 4.35, 4, 0.1), new THREE.MeshStandardMaterial({ color: '#3b0f1e', roughness: 0.8 }));
    well.position.y = -0.2;
    this.board.add(caseMesh, well);

    KEY_ROWS.forEach((row, r) =>
      [...row].forEach((char, c) => this.addCap(char, (c - (row.length - 1) / 2) * 1.03 - (r === 2 ? 0.25 : 0), (r - 1.5) * 1.03, 0.94, (r * 3 + c) % 7 === 2)),
    );
    this.addCap(' ', 0, 1.545, 5.6, true);

    const shape = new THREE.Shape();
    shape.moveTo(0, -0.17);
    shape.bezierCurveTo(0.2, -0.06, 0.15, 0.16, 0.02, 0.16);
    shape.lineTo(0, 0.11);
    shape.lineTo(-0.02, 0.16);
    shape.bezierCurveTo(-0.15, 0.16, -0.2, -0.06, 0, -0.17);
    this.petals = new THREE.InstancedMesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ color: '#ffadc0', side: THREE.DoubleSide, roughness: 0.7 }), 90);
    this.petals.frustumCulled = false;
    this.dummy.scale.setScalar(0);
    this.dummy.updateMatrix();
    for (let i = 0; i < 90; i++) {
      this.bits.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), life: 0 });
      this.petals.setMatrixAt(i, this.dummy.matrix);
    }
    scene.add(this.petals);

    host.addEventListener('pointerdown', this.pointerDown);
    host.addEventListener('pointermove', this.pointerMove);
    this.size(this.stage.width, this.stage.height);
  }

  private face(char: string, bg: string, ink: string) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d')!;
    x.fillStyle = bg;
    x.fillRect(0, 0, 128, 128);
    x.fillStyle = ink;
    x.font = '700 54px "Mona Sans Variable", sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(char, 64, 68);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  private addCap(char: string, x: number, z: number, w: number, tinted: boolean) {
    const bg = tinted ? '#ffa3b4' : '#fff1e4';
    const geo = new THREE.CylinderGeometry(0.5, 0.64, 0.62, 4, 1);
    geo.rotateY(Math.PI / 4);
    geo.scale(1.36 * w * 0.78, 1, 1.36 * 0.94 * 0.78);
    const g = geo.toNonIndexed();
    g.computeVertexNormals();
    const side = new THREE.MeshPhysicalMaterial({ color: bg, roughness: 0.45, clearcoat: 0.3 });
    // The top is a separate plane so letters stay square whatever the cap's width.
    const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.Material[]>(g, [side, side, side]);
    g.clearGroups();
    g.addGroup(0, g.attributes.position.count, 0);
    const top = new THREE.Mesh(
      new THREE.PlaneGeometry(char === ' ' ? 4 : 0.68, 0.66).rotateX(-Math.PI / 2),
      new THREE.MeshPhysicalMaterial({ color: '#fff', map: char === ' ' ? null : this.face(char, bg, '#3b0f1e'), roughness: 0.5 }),
    );
    if (char === ' ') (top.material as THREE.MeshPhysicalMaterial).color.set(bg);
    top.position.y = 0.314;
    mesh.add(top);
    mesh.position.set(x, 0.2, z);
    mesh.userData.char = char;
    top.userData.char = char;
    this.board.add(mesh);
    this.caps.set(char, { mesh, y: 0, v: 0, hold: 0 });
  }

  press(char: string) {
    const cap = this.caps.get(char.toUpperCase());
    if (!cap) return;
    cap.v = -5.5;
    cap.hold = 0.07;
    const origin = cap.mesh.getWorldPosition(new THREE.Vector3());
    for (let i = 0; i < 5; i++) {
      const b = this.bits[this.nextBit++ % this.bits.length];
      b.p.copy(origin).add(new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.4, (Math.random() - 0.5) * 0.5));
      b.v.set((Math.random() - 0.5) * 2.4, 2.4 + Math.random() * 2.4, (Math.random() - 0.3) * 2);
      b.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      b.life = 2.6;
    }
  }

  setNext(char: string) {
    this.next = char.toUpperCase();
  }

  private ray = new THREE.Raycaster();
  private hit(e: PointerEvent) {
    const r = this.host.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), this.stage.camera);
    return this.ray.intersectObjects([...this.caps.values()].map((c) => c.mesh), true)[0]?.object.userData.char as string | undefined;
  }
  private pointerDown = (e: PointerEvent) => {
    const char = this.hit(e);
    if (char) this.onKey(char);
  };
  private pointerMove = (e: PointerEvent) => {
    const r = this.host.getBoundingClientRect();
    this.tilt.x = (e.clientX - r.left) / r.width - 0.5;
    this.tilt.y = (e.clientY - r.top) / r.height - 0.5;
    if (e.pointerType === 'mouse') this.host.style.cursor = this.hit(e) ? 'pointer' : '';
  };

  private size = (w: number, h: number) => {
    if (!this.stage) return;
    const dist = Math.max(14.5, 13.4 / (2 * Math.tan((15 * Math.PI) / 180) * (w / h)));
    this.stage.camera.position.set(0, dist * 0.72, dist * 0.7);
    this.stage.camera.lookAt(0, -0.1, 0.1);
  };

  private frame = (time: number, dt: number) => {
    this.board.rotation.y += (this.tilt.x * 0.28 - this.board.rotation.y) * 0.08;
    this.board.rotation.x += (this.tilt.y * 0.16 - this.board.rotation.x) * 0.08;
    this.caps.forEach((cap, char) => {
      cap.hold -= dt;
      const to = cap.hold > 0 ? -0.26 : 0;
      cap.v += (to - cap.y) * 620 * dt - cap.v * 30 * dt;
      cap.y = Math.max(-0.28, cap.y + cap.v * dt);
      cap.mesh.position.y = 0.2 + cap.y;
      const side = cap.mesh.material[0] as THREE.MeshPhysicalMaterial;
      side.emissive.copy(this.glow).multiplyScalar(char === this.next ? 0.42 + Math.sin(time * 4) * 0.22 : 0);
    });
    this.bits.forEach((b, i) => {
      if (b.life <= 0) return;
      b.life -= dt;
      b.v.y -= 4.2 * dt;
      b.v.multiplyScalar(1 - dt * 0.9);
      b.p.addScaledVector(b.v, dt);
      b.p.x += Math.sin(time * 3 + i) * dt * 0.5;
      this.dummy.position.copy(b.p);
      this.dummy.rotation.set(b.r.x + time * 2, b.r.y + time * 1.6, b.r.z);
      this.dummy.scale.setScalar(Math.max(0, Math.min(1, b.life)) * 1.3);
      this.dummy.updateMatrix();
      this.petals.setMatrixAt(i, this.dummy.matrix);
    });
    this.petals.instanceMatrix.needsUpdate = true;
  };

  dispose() {
    this.host.removeEventListener('pointerdown', this.pointerDown);
    this.host.removeEventListener('pointermove', this.pointerMove);
    this.stage.dispose();
  }
}
