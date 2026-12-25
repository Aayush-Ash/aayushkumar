import * as THREE from 'three';

const QUAD = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

/**
 * The film look: light blooms off anything brighter than paper, shafts fan out
 * from the sun, and fast flight pulls the colours apart at the edges.
 */
export class Post {
  /** Sun on screen, 0 to 1, and how much of it is in view. */
  sun = new THREE.Vector3(0.5, 0.5, 0);
  speed = 0;
  bloom = 0.62;
  rays = 0.5;
  /** Darkening toward the corners. */
  edge = 0.5;

  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private full: THREE.WebGLRenderTarget;
  private down: THREE.WebGLRenderTarget[] = [];
  private shafts: THREE.WebGLRenderTarget;
  private pick: THREE.ShaderMaterial;
  private shrink: THREE.ShaderMaterial;
  private grow: THREE.ShaderMaterial;
  private radial: THREE.ShaderMaterial;
  private mixer: THREE.ShaderMaterial;

  constructor(private renderer: THREE.WebGLRenderer, level: 'low' | 'mid' | 'high') {
    const light = level !== 'high';
    const target = (samples = 0, depth = false) =>
      new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples, depthBuffer: depth, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.full = target(light ? 0 : 4, true);
    for (let i = 0; i < 5; i++) this.down.push(target());
    this.shafts = target();

    const material = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>, extra: THREE.ShaderMaterialParameters = {}) =>
      new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...extra });

    this.pick = material(
      `varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uPx;
       void main(){
         vec3 c = (texture2D(uMap, vUv + uPx * vec2(-1.,-1.)).rgb + texture2D(uMap, vUv + uPx * vec2(1.,-1.)).rgb + texture2D(uMap, vUv + uPx * vec2(-1.,1.)).rgb + texture2D(uMap, vUv + uPx).rgb) * .25;
         float l = max(c.r, max(c.g, c.b));
         gl_FragColor = vec4(min(c, vec3(3.)) * smoothstep(.94, 1.3, l), 1.);
       }`,
      { uMap: { value: null }, uPx: { value: new THREE.Vector2() } },
    );
    this.shrink = material(
      `varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uPx;
       void main(){ gl_FragColor = vec4((texture2D(uMap, vUv).rgb * 4. + texture2D(uMap, vUv - uPx).rgb + texture2D(uMap, vUv + uPx).rgb + texture2D(uMap, vUv + vec2(uPx.x, -uPx.y)).rgb + texture2D(uMap, vUv - vec2(uPx.x, -uPx.y)).rgb) / 8., 1.); }`,
      { uMap: { value: null }, uPx: { value: new THREE.Vector2() } },
    );
    this.grow = material(
      `varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uPx;
       void main(){ vec3 c = vec3(0.);
         c += texture2D(uMap, vUv + uPx * vec2(-2., 0.)).rgb + texture2D(uMap, vUv + uPx * vec2(2., 0.)).rgb + texture2D(uMap, vUv + uPx * vec2(0., 2.)).rgb + texture2D(uMap, vUv + uPx * vec2(0., -2.)).rgb;
         c += 2. * (texture2D(uMap, vUv + uPx * vec2(-1., 1.)).rgb + texture2D(uMap, vUv + uPx).rgb + texture2D(uMap, vUv + uPx * vec2(1., -1.)).rgb + texture2D(uMap, vUv - uPx).rgb);
         gl_FragColor = vec4(c / 12., 1.); }`,
      { uMap: { value: null }, uPx: { value: new THREE.Vector2() } },
      { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true },
    );
    this.radial = material(
      `varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uSun; uniform float uSeed;
       void main(){
         vec2 d = (uSun - vUv) / ${light ? '14.' : '26.'} * .92;
         vec2 p = vUv + d * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uSeed) * 43758.5453);
         vec3 c = vec3(0.); float w = 1.;
         for (int i = 0; i < ${light ? 14 : 26}; i++) { c += texture2D(uMap, p).rgb * w; w *= .93; p += d; }
         gl_FragColor = vec4(c / ${light ? '9.' : '12.'}, 1.);
       }`,
      { uMap: { value: null }, uSun: { value: new THREE.Vector2() }, uSeed: { value: 0 } },
    );
    this.mixer = material(
      `varying vec2 vUv; uniform sampler2D uMap, uGlow, uRays; uniform float uBloom, uRayK, uSpeed, uSeed, uEdge;
       vec3 shoulder(vec3 c){ vec3 o = max(c - .78, 0.); return min(c, .78) + .22 * (1. - exp(-o / .3)); }
       void main(){
         vec2 q = vUv - .5; float r = dot(q, q);
         vec2 pull = q * r * (.012 + abs(uSpeed) * .055);
         vec3 c = vec3(texture2D(uMap, vUv - pull).r, texture2D(uMap, vUv).g, texture2D(uMap, vUv + pull).b);
         c += texture2D(uGlow, vUv).rgb * uBloom;
         c += texture2D(uRays, vUv).rgb * uRayK;
         c *= 1. - smoothstep(.16, .62, r) * uEdge;
         c = shoulder(c);
         float n = fract(sin(dot(gl_FragCoord.xy + uSeed * 97., vec2(12.9898, 78.233))) * 43758.5453) - .5;
         c += n * .045 * (1. - .6 * dot(c, vec3(.33)));
         gl_FragColor = vec4(c, 1.);
       }`,
      { uMap: { value: null }, uGlow: { value: null }, uRays: { value: null }, uBloom: { value: 0 }, uRayK: { value: 0 }, uSpeed: { value: 0 }, uSeed: { value: 0 }, uEdge: { value: 0.5 } },
    );
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mixer);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  resize(size: THREE.Vector2) {
    this.full.setSize(size.x, size.y);
    this.down.forEach((t, i) => t.setSize(Math.max(2, size.x >> (i + 1)), Math.max(2, size.y >> (i + 1))));
    this.shafts.setSize(Math.max(2, size.x >> 2), Math.max(2, size.y >> 2));
  }

  private pass(material: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null, from?: THREE.WebGLRenderTarget) {
    if (from) {
      material.uniforms.uMap.value = from.texture;
      material.uniforms.uPx?.value.set(1 / from.width, 1 / from.height);
    }
    this.quad.material = material;
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.scene, this.camera);
  }

  render(scene: THREE.Scene, camera: THREE.Camera, time: number) {
    const r = this.renderer;
    r.setRenderTarget(this.full);
    r.render(scene, camera);
    const auto = r.autoClear;
    r.autoClear = false;
    this.pass(this.pick, this.down[0], this.full);
    for (let i = 1; i < this.down.length; i++) this.pass(this.shrink, this.down[i], this.down[i - 1]);
    const lit = this.sun.z > 0.01;
    if (lit) {
      this.radial.uniforms.uSun.value.set(this.sun.x, this.sun.y);
      this.radial.uniforms.uSeed.value = time % 7;
      this.pass(this.radial, this.shafts, this.down[1]);
    }
    for (let i = this.down.length - 1; i > 0; i--) this.pass(this.grow, this.down[i - 1], this.down[i]);
    const u = this.mixer.uniforms;
    u.uMap.value = this.full.texture;
    u.uGlow.value = this.down[0].texture;
    u.uRays.value = this.shafts.texture;
    u.uBloom.value = this.bloom / 2.4;
    u.uRayK.value = lit ? this.rays * this.sun.z : 0;
    u.uSpeed.value = this.speed;
    u.uEdge.value = this.edge;
    u.uSeed.value = time % 11;
    this.pass(this.mixer, null);
    r.autoClear = auto;
  }

  dispose() {
    [this.full, this.shafts, ...this.down].forEach((t) => t.dispose());
    [this.pick, this.shrink, this.grow, this.radial, this.mixer].forEach((m) => m.dispose());
    this.quad.geometry.dispose();
  }
}
