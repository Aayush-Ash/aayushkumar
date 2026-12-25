import * as THREE from 'three';
import { gsap } from '../lib/motion';

export interface StageOptions {
  fov?: number;
  maxRatio?: number;
  /** Most pixels to draw, however large the window gets. */
  maxPixels?: number;
  environment?: boolean;
  onFrame: (time: number, dt: number) => void;
  onResize?: (w: number, h: number) => void;
  /** Take over drawing, for example to add post-processing. */
  render?: (time: number) => void;
  antialias?: boolean;
}

/** Soft studio light used to give props real reflections. */
export function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x2a211d);
  const panel = (color: number, power: number, w: number, h: number, p: [number, number, number]) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(power),
        side: THREE.DoubleSide,
      }),
    );
    mesh.position.set(...p);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  panel(0xfff0dc, 7, 8, 3, [0, 8, 2]);
  panel(0xffa35c, 5, 2, 9, [8, 1, 1]);
  panel(0xbcd2ff, 3.5, 2, 9, [-8, 1, 2]);
  panel(0xffffff, 3, 5, 2, [0, 1, 9]);
  panel(0xff6a2e, 2.5, 9, 2, [0, -2, -9]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const map = pmrem.fromScene(scene, 0.03).texture;
  pmrem.dispose();
  scene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
  return map;
}

/**
 * One canvas inside a host element. It draws only while on screen, and lowers
 * its own resolution when a device cannot keep up, then tries again once it can.
 */
export class Stage {
  scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  width = 1;
  height = 1;
  /** Set false to stop drawing when something else covers the canvas. */
  enabled = true;
  private visible = false;
  private ratio: number;
  private slow = 0;
  private quick = 0;
  private best: number;
  /** How often resolution may still climb back after a slow spell. */
  private climbs = 3;
  private last = 0;
  private resizer: ResizeObserver;
  private watcher: IntersectionObserver;

  constructor(private host: HTMLElement, private opts: StageOptions) {
    this.camera = new THREE.PerspectiveCamera(opts.fov ?? 35, 1, 0.1, 900);
    this.renderer = new THREE.WebGLRenderer({ antialias: opts.antialias ?? true, alpha: true, powerPreference: 'high-performance' });
    this.ratio = Math.min(devicePixelRatio || 1, opts.maxRatio ?? 1.75);
    this.best = this.ratio;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(this.renderer.domElement);
    if (opts.environment) this.scene.environment = studioEnvironment(this.renderer);

    this.resizer = new ResizeObserver(() => {
      this.resize();
      // Resizing wipes the canvas after this frame was drawn, so draw it again before it is shown.
      if (this.visible && this.enabled) this.draw(gsap.ticker.time);
    });
    this.resizer.observe(host);
    this.watcher = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
    }, { rootMargin: '10%' });
    this.watcher.observe(host);
    this.resize();
    gsap.ticker.add(this.tick);
  }

  private resize() {
    this.width = Math.max(2, this.host.clientWidth);
    this.height = Math.max(2, this.host.clientHeight);
    this.renderer.setPixelRatio(Math.max(0.7, Math.min(this.ratio, Math.sqrt((this.opts.maxPixels ?? 1e9) / (this.width * this.height)))));
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
    this.opts.onResize?.(this.width, this.height);
  }

  private draw(time: number) {
    if (this.opts.render) this.opts.render(time);
    else this.renderer.render(this.scene, this.camera);
  }

  private sharpen(ratio: number) {
    this.ratio = ratio;
    this.slow = this.quick = 0;
    this.resize();
  }

  private tick = (time: number) => {
    if (!this.visible || !this.enabled) {
      this.last = 0;
      return;
    }
    const raw = this.last ? time - this.last : 1 / 60;
    this.last = time;
    this.slow = raw > 0.024 && raw < 0.4 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    this.quick = raw < 0.02 ? this.quick + 1 : Math.max(0, this.quick - 4);
    if (this.slow > 45 && this.ratio > 0.8) this.sharpen(Math.max(0.8, this.ratio * 0.8));
    else if (this.quick > 240 && this.ratio < this.best && this.climbs > 0) {
      this.climbs--;
      this.sharpen(Math.min(this.best, this.ratio * 1.25));
    }
    this.opts.onFrame(time, Math.min(raw, 0.05));
    this.draw(time);
  };

  dispose() {
    gsap.ticker.remove(this.tick);
    this.resizer.disconnect();
    this.watcher.disconnect();
    this.scene.environment?.dispose();
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
      mats.forEach((m) => {
        Object.values(m).forEach((v) => v instanceof THREE.Texture && v.dispose());
        const uniforms = (m as THREE.ShaderMaterial).uniforms;
        if (uniforms) Object.values(uniforms).forEach((u) => u.value instanceof THREE.Texture && u.value.dispose());
        m.dispose();
      });
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

/** Create a WebGL view, or leave the host empty when the browser has no WebGL. */
export function safely<T>(make: () => T): T | null {
  try {
    return make();
  } catch (error) {
    console.warn('3D view unavailable', error);
    return null;
  }
}
