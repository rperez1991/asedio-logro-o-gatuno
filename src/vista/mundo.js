// El 3D: carga una escena, mueve a los gatos y la cámara, y entinta el resultado. No decide reglas.
import * as THREE from 'three';
import { cargaKit, creaMateriales, Obra, M, suelto } from './kit.js';
import { cargaGatos, Gato, ESCALA } from './gatos.js';
import { ESCENAS } from './escenas.js';
import { ICONOS, INCLINA } from './iconos.js';
import { rejilla, camino } from '../logica/ruta.js';
import { cumple } from '../logica/aventura.js';

const HORAS = { // cielo arriba y abajo, niebla, sol, fuerza, ambiente cielo/suelo, fuerza, dirección, cristales
  dia: ['#2f8fe0', '#cdeefc', 0xc6e2ea, 0xfff6e6, 2.5, 0xe6f0ff, 0xd8c4b4, 1.9, [-9, 15, 12], 0x47566e],
  tarde: ['#5a5fb8', '#ffb469', 0xf0b48c, 0xffc07a, 2.8, 0xe4c8ff, 0xd98a68, 1.5, [-15, 9, 10], 0xffd27a],
  noche: ['#0e1640', '#4a5fa8', 0x34457e, 0x9fb8ff, 1.5, 0x7f94e8, 0x3c3a78, 1.55, [-8, 14, 9], 0xffc45a],
  dentro: ['#1b1320', '#1b1320', 0x1b1320, 0xffe6c8, 1.5, 0xfff0e0, 0x8a6a68, 1.35, [-4, 12, 11], 0x7fa8e8],
  cueva: ['#0f0f1c', '#0f0f1c', 0x0f0f1c, 0xffd8b0, 1, 0xc4bcff, 0x5a4668, 1.3, [-4, 12, 11], 0x7fa8e8],
};
export const horaDe = (e, l) => { const s = ESCENAS[l]; return s.cueva ? 'cueva' : s.dentro ? 'dentro' : s.noche ? 'noche' : e.marcas.includes('cap4') ? 'noche' : e.marcas.includes('cap2') && !e.marcas.includes('cap3') ? 'dia' : e.marcas.includes('cap3') ? 'tarde' : 'dia'; };

const ENTINTA = { // la segunda derivada de la profundidad es cero en los planos: solo quedan siluetas y aristas
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `varying vec2 u; uniform sampler2D c, d; uniform vec2 px; uniform float n, f, oscuro; uniform vec3 tinta;
    float z(float q){ return n * f / (f - q * (f - n)); }
    void main(){
      vec3 k = texture2D(c, u).rgb; float o = texture2D(d, u).x, l = texture2D(d, u - vec2(px.x, 0.)).x, r = texture2D(d, u + vec2(px.x, 0.)).x, a = texture2D(d, u + vec2(0., px.y)).x, b = texture2D(d, u - vec2(0., px.y)).x;
      float cerca = z(min(o, min(min(l, r), min(a, b)))), e = (abs(l + r - 2. * o) + abs(a + b - 2. * o)) * cerca / n;
      float t = smoothstep(.02, .09, e) * (1. - smoothstep(18., 75., cerca) * .8);
      k = mix(k, tinta, t * .88); float g = dot(k, vec3(.3, .59, .11)); k = mix(vec3(g), k, 1.04);
      vec2 v = u - .5; k *= 1. - dot(v, v) * .55; k *= 1. - oscuro; gl_FragColor = vec4(k, 1.);
      #include <colorspace_fragment>
    }`,
};

const CONTORNO = { // para los objetos de la mochila: silueta gruesa, aristas finas y un filo de luz
  vertexShader: ENTINTA.vertexShader,
  fragmentShader: `varying vec2 u; uniform sampler2D c, d; uniform float n, f, lado;
    float z(vec2 q){ return n * f / (f - texture2D(d, q).x * (f - n)); }
    void main(){
      vec4 k = texture2D(c, u); float a = k.a, m = a, luz = 1.;
      for (int i = 0; i < 24; i++) { float g = float(i) * .2618; vec2 v = vec2(cos(g), sin(g)); m = max(m, texture2D(c, u + v * .017).a); if (dot(v, vec2(-.6, .8)) > .5) luz = min(luz, texture2D(c, u + v * .02).a); }
      float p = .0034, o = z(u), e = max(abs(z(u + vec2(p, 0.)) + z(u - vec2(p, 0.)) - 2. * o), abs(z(u + vec2(0., p)) + z(u - vec2(0., p)) - 2. * o)) / lado;
      vec3 t = vec3(.012, .006, .014), q = a > 0. ? k.rgb / a : t; q = mix(q, vec3(1., .93, .78), (1. - luz) * .5); q = mix(q, t, smoothstep(.05, .14, e) * .85);
      q = mix(t, q, a); q = mix(q * 12.92, 1.055 * pow(max(q, 0.), vec3(1. / 2.4)) - .055, step(.0031308, q)); gl_FragColor = vec4(q, m);
    }`,
};

const halo = (() => { const l = document.createElement('canvas'); l.width = l.height = 64; const c = l.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${(.7 * (1 - i / 10) ** 2.6).toFixed(3)})`); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(l); })();
const cielo = (a, b) => { const l = document.createElement('canvas'); l.width = 4; l.height = 256; const c = l.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, a); g.addColorStop(.62, b); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; return t; };
const llama = new THREE.MeshBasicMaterial({ color: 0xff8a1e });
// Fuego dibujado: lenguas de ruido que suben, en cuatro tintas planas. Siempre mira a cámara.
const FUEGO = new THREE.ShaderMaterial({ fog: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, tintas: { value: [0xd8380f, 0xff7a14, 0xffc22e, 0xfff3b8].map((c) => new THREE.Color(c)) } },
  vertexShader: 'varying vec2 p; varying float s; void main(){ p = position.xy; vec4 o = modelMatrix * vec4(0., 0., 0., 1.); s = o.x * 3.7 + o.z * 1.9; float k = length(modelMatrix[0].xyz); vec3 d = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0])); gl_Position = projectionMatrix * viewMatrix * vec4(o.xyz + d * p.x * k + vec3(0., p.y * k, 0.), 1.); }',
  fragmentShader: `varying vec2 p; varying float s; uniform float t; uniform vec3 tintas[4];
    float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
    void main(){
      float y = p.y / 1.7, x = p.x + (n(vec2(s, p.y * 1.6 - t * 1.7)) - .5) * .42 * y; x /= mix(.5, .72, smoothstep(0., .22, y));
      float v = n(vec2(x * 2.6 + s, y * 2.6 - t * 1.9)) * .68 + n(vec2(x * 5.5 - s, y * 5. - t * 3.1)) * .32, f = (1. - x * x) * (.42 + .8 * v) - y;
      if (f < 0.) discard; gl_FragColor = vec4(f > .5 ? tintas[3] : f > .32 ? tintas[2] : f > .13 ? tintas[1] : tintas[0], 1.);
    }` }), LLAMAS = [llama, FUEGO], hojaFuego = new THREE.PlaneGeometry(1.6, 1.9).translate(0, .95, 0);
const conoLlama = new THREE.LatheGeometry([[0, 0], [.3, .05], [.47, .22], [.5, .42], [.42, .66], [.27, .92], [.13, 1.18], [.04, 1.38], [0, 1.5]].map((p) => new THREE.Vector2(...p)), 16); // una lengua de fuego, con la punta vencida
{ const p = conoLlama.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * 2.6) * .07 * y); } }

export class Mundo {
  constructor(lienzo) {
    this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' });
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.setClearColor(0x1b1320);
    this.camara = new THREE.PerspectiveCamera(40, 1, .4, 320); this.reloj = new THREE.Timer(); this.foco = new THREE.Vector3(0, 1.5, 0); this.dist = 10; this.t = 0; this.quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) });
    this.tinta = new THREE.ShaderMaterial({ ...ENTINTA, depthTest: false, depthWrite: false, uniforms: { c: { value: this.rt.texture }, d: { value: this.rt.depthTexture }, px: { value: new THREE.Vector2() }, n: { value: .4 }, f: { value: 320 }, oscuro: { value: 0 }, tinta: { value: new THREE.Color(0x1a0f1e) } } });
    this.pase = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.tinta); q.frustumCulled = false; this.pase.add(q); this.plana = new THREE.Camera();
    this.ratio = Math.min(devicePixelRatio, 2); this.lentos = 0; this.cuadros = 0; this.alCuadro = this.alPaso = () => {}; this.zancada = 0; addEventListener('resize', () => this.ajusta());
  }
  async carga() { creaMateriales(); await Promise.all([cargaKit(), cargaGatos()]); this.heroe = new Gato('champi', { talla: 1.08 }); this.ajusta(); this.r.setAnimationLoop(() => this.cuadro()); }
  ajusta() {
    const w = innerWidth, h = innerHeight; this.r.setPixelRatio(this.ratio); this.r.setSize(w, h, false); const b = this.r.getDrawingBufferSize(new THREE.Vector2()); this.rt.setSize(b.x, b.y);
    this.camara.aspect = w / h; this.vertical = w < h; this.camara.fov = this.vertical ? 56 : 44; this.camara.updateProjectionMatrix(); const g = Math.max(1, b.y / 900); this.tinta.uniforms.px.value.set(g / b.x, g / b.y); if (this.s) this.pinta(); // cambiar de tamaño vacía el lienzo: sin esto hay un fogonazo negro
  }

  escena(lugar, e, desde = null) {
    this.limpia(); const D = this.D = ESCENAS[lugar], hora = this.hora = horaDe(e, lugar), [c1, c2, niebla, sol, fs, hc, hs, fh, dir, cristal] = HORAS[hora];
    const s = this.s = new THREE.Scene(); this.lugar = lugar; this.conds = []; this.giros = []; this.gatos = {}; this.bloques = []; this.luces = 0; this.agua = null; this.polvo = null;
    s.background = cielo(c1, c2); s.fog = new THREE.Fog(niebla, D.dentro ? 30 : 26, D.dentro ? 60 : hora === 'noche' ? 150 : 170); M.cristal.color.set(cristal);
    s.add(new THREE.HemisphereLight(hc, hs, fh)); const l = this.sol = new THREE.DirectionalLight(sol, fs); this.dirSol = new THREE.Vector3(...dir); l.castShadow = true; l.shadow.mapSize.setScalar(this.vertical ? 1536 : 2048); Object.assign(l.shadow.camera, { left: -15, right: 15, top: 13, bottom: -11, near: 1, far: 60 }); l.shadow.bias = -.0006; l.shadow.normalBias = .05; s.add(l, l.target);
    const o = new Obra(lugar.length * 13 + lugar.charCodeAt(1)); D.monta(o, this.ayudas()); if (!D.dentro && hora !== 'noche') this.nubes(o); s.add(o.acaba());
    for (const [id, v] of Object.entries(D.gatos)) [v].flat().forEach((g, i) => {
      const k = new Gato(g.c, { especie: g.especie, talla: g.talla ?? 1, ropa: g.ropa ?? g.c }); k.obj.position.set(g.en[0], g.y ?? 0, g.en[1]); k.giro = k.obj.rotation.y = g.giro ?? 0; k.casa = g.pose ?? 'idle'; k.hace(k.casa); k.ojea = g.giro == null && k.casa !== 'sleep' && id !== 'michi'; s.add(k.obj);
      k.id = id; this.gatos[id + (i || '')] = k; if (id !== 'michi' && !g.si && !g.manda) this.bloques.push([g.en[0], g.en[1], .7, .7]); if (g.si) this.conds.push([k.obj, g.si]);
    });
    s.add(this.heroe.obj); const [x0, x1, z0, z1] = D.zona; this.zona = { x0, x1, z0, z1 }; this.refresca(e);
    const puerta = desde && Object.entries(D.p).find(([id]) => id === desde); let [x, z] = D.inicio; if (puerta) { const q = camino(this.g, D.inicio[0], D.inicio[1], puerta[1][0], puerta[1][2] + .4).at(-1); if (q) [x, z] = q; }
    this.heroe.obj.position.set(x, 0, z); this.heroe.giro = this.heroe.obj.rotation.y = x < 0 ? .9 : -.9; this.ruta = []; this.heroe.hace('idle'); this.habla(null); this.colocaCamara(1);
  }
  limpia() { if (!this.s) return; this.heroe.obj.removeFromParent(); const suyos = new Set(Object.values(M)); this.s.traverse((m) => { if (m.isMesh && m.userData.propia !== false && !m.isSkinnedMesh) m.geometry.dispose(); if (m.isInstancedMesh || m.isLight) m.dispose?.(); if (m.material && !suyos.has(m.material) && !LLAMAS.includes(m.material) && !m.isSkinnedMesh) m.material.dispose(); if (m.isSkinnedMesh) m.skeleton.dispose(); }); this.s.background?.dispose(); }

  ayudas() {
    const s = this.s, si = (ob, c) => { s.add(ob); if (c) this.conds.push([ob, c]); return ob; }, T = this;
    const S = {
      si: (c, fn) => si(suelto(fn), c),
      bloque: (x, z, w, d, c) => T.bloques.push([x, z, w, d, c]),
      brillo: (x, y, z, r, c, cond) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: c, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: T.hora === 'dia' ? .35 : .8 })); q.scale.setScalar(r); q.position.set(x, y, z); return si(q, cond); },
      lampara: (x, y, z, i, c) => { if (T.luces++ > 3) return; const l = new THREE.PointLight(0xffc890, i * .7, 11, 1.4); l.position.set(x, y, z); si(l, c); },
      fuego: (x, y, z, t, i, c) => { const f = new THREE.Mesh(hojaFuego, FUEGO); f.userData.propia = false; f.scale.setScalar(t); f.position.set(x, y, z); si(f, c); S.brillo(x, y + t * .7, z + .2, t * 5, 0xff9a3a, c); if (i) S.lampara(x, y + t * 1.4, z + .8, i, c); },
      antorcha: (x, y, z, c) => { S.si(c, (o) => { o.cil(.06, .04, .6, x, y - .25, z, 'madera', 0x9a6a45, 7); o.cil(.1, .07, .14, x, y + .05, z, 'liso', 0x4a3a3a, 8); }); S.fuego(x, y + .1, z, .22, 0, c); if (T.hora !== 'dia') S.lampara(x, y + .4, z + 1, 9, c); },
      agua: (x0, x1, z0, z1, y) => { const h = HORAS[T.hora], m = new THREE.ShaderMaterial({ fog: false, uniforms: { t: { value: 0 }, a: { value: new THREE.Color(T.hora === 'noche' ? 0x1d3a80 : T.hora === 'tarde' ? 0x4a78a8 : 0x2a94b4) }, b: { value: new THREE.Color(T.hora === 'noche' ? 0x6f9af0 : T.hora === 'tarde' ? 0xffcf98 : 0xb4f0ec) }, n: { value: new THREE.Color(h[2]) } }, vertexShader: 'varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `varying vec3 p; uniform float t; uniform vec3 a, b, n;
          void main(){ float o = sin(p.x * .7 + sin(p.z * 1.9 + t) * 1.4 + t * .6) * sin(p.z * 2.6 - t * .8 + sin(p.x * .45) * 2.) ; float l = distance(p, cameraPosition); float k = smoothstep(.72, .78, o) * .8 + smoothstep(.2, .24, o) * .16; gl_FragColor = vec4(mix(mix(a, b, k), n, smoothstep(30., 130., l) * .6), 1.); #include <colorspace_fragment>
          }`.replace('; #include', ';\n#include') }); const q = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), m); q.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); s.add(q); T.agua = m; },
      luna: (x, y, z) => { const q = new THREE.Mesh(new THREE.CircleGeometry(4.5, 32), new THREE.MeshBasicMaterial({ color: 0xfff3cf, fog: false })); q.position.set(x, y, z); s.add(q); S.brillo(x, y, z + 1, 30, 0xb8c8ff); const n = 160, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.sin(i * 91.7) * 43758.5, b = Math.sin(i * 47.3) * 24634.6; p.set([(a - Math.floor(a) - .5) * 260, 12 + (b - Math.floor(b)) * 80, -130], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); s.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false }))); },
      foco: (x, y, z, r, c) => { const q = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: .5, fog: false })); q.position.set(x, y, z); q.scale.set(.86, .82, 1); si(q, c); },
      sombraGato: (x, y, z, h, c) => { const f = new THREE.Shape(); f.moveTo(-.34, 0); f.quadraticCurveTo(-.42, .34, -.2, .5); f.quadraticCurveTo(-.3, .6, -.27, .74); f.lineTo(-.3, .98); f.lineTo(-.13, .85); f.quadraticCurveTo(-.1, 1.12, .12, 1.1); f.quadraticCurveTo(.3, 1.08, .34, .92); f.quadraticCurveTo(.2, .98, .1, .86); f.lineTo(.13, .85); f.lineTo(.3, .98); f.lineTo(.27, .74); f.quadraticCurveTo(.3, .6, .2, .5); f.quadraticCurveTo(.42, .34, .34, 0); const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.ShapeGeometry(f, 14), new THREE.MeshBasicMaterial({ color: 0x140d26, fog: false }))); for (const q of [-1, 1]) { const o = new THREE.Mesh(new THREE.CircleGeometry(.05, 16), new THREE.MeshBasicMaterial({ color: 0xffe14a, fog: false })); o.scale.y = .6; o.rotation.z = q * -.35; o.position.set(q * .12, .69, .01); g.add(o); } g.scale.setScalar(h); g.position.set(x, y, z + .06); si(g, c); T.sombra = g; },
      gira: (c, fn, x, y, z) => { const g = suelto(fn, x, y, z); s.add(g); T.giros.push([g, c]); },
      antorchas: (c) => { const n = 100, g = new THREE.InstancedMesh(conoLlama, llama, n), o = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffe14a, fog: false }), n * 2), m = new THREE.Matrix4(); g.userData.propia = false; g.frustumCulled = o.frustumCulled = false; for (let i = 0; i < n; i++) { const b = i < 46, x = b ? -11.2 + i * .345 : i < 74 ? 5.4 + ((i - 46) % 14) * .32 : -28 + (i - 74) * .55, y = b ? 11 + (i % 2) * .7 : i < 74 ? (i < 60 ? 10.2 : 9.6) : 2.4 + (i % 3) * .3, z = b ? -23 : i < 74 ? -2 : -25.6; g.setMatrixAt(i, m.makeScale(.3, .42, .3).setPosition(x, y + .2, z)); for (const q of [0, 1]) o.setMatrixAt(i * 2 + q, m.makeScale(1, 1, 1).setPosition(x + .1 + q * .2, y - .1, z + .1)); } si(g, c); si(o, c); for (const [x, y, z, r] of [[-7, 11, -22, 12], [1, 11, -22, 12], [7.4, 10, -2, 7], [-22, 3, -24, 9]]) S.brillo(x, y, z, r, 0xff9a3a, c); },
      brillos: (n, xs, ys, zs, c) => { const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([xs, ys, zs].map(([a, b], j) => a + (b - a) * (Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1)), i * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); T.polvo = new THREE.Points(g, new THREE.PointsMaterial({ color: c, size: .16, map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); T.polvo.userData.base = p.slice(); s.add(T.polvo); },
    };
    return S;
  }
  nubes(o) { for (let i = 0; i < 6; i++) for (let k = 0; k < 5; k++) { o.bola(3 + o.azar() * 3, -75 + i * 30 + k * 4.5, 27 + (i % 3) * 6 + o.azar() * 1.5, -105, 'luz', this.hora === 'tarde' ? 0xffd9b4 : 0xffffff, .55, 2); } }

  refresca(e) {
    this.e = e; for (const [o, c] of this.conds) o.visible = cumple(e, c);
    const parda = this.gatos.parda; if (parda) parda.obj.visible = cumple(e, '!distraida|deudaBorrada');
    const b = this.gatos.brioche; if (b) { b.casa = e.marcas.includes('dormido') ? 'sleep' : 'sit'; b.hace(b.casa); }
    this.heroe.viste(e.mochila.includes('disfraz') || (this.lugar === 'tienda' && e.marcas.includes('pase')) ? 'disfraz' : 'champi');
    this.g = rejilla(this.zona, this.bloques.filter((q) => cumple(e, q[4])));
  }

  // ───────── Moverse ─────────
  ve(x, z) { const p = this.heroe.obj.position; this.ruta = camino(this.g, p.x, p.z, x, z); this.corre = this.ruta.length && Math.hypot(x - p.x, z - p.z) > 5; if (this.llegada) this.llegada(false); return new Promise((ok) => { this.llegada = (v) => { this.llegada = null; ok(v); }; if (!this.ruta.length) this.llegada(true); }); }
  /** Anda hasta un punto de la escena y lo mira. Devuelve false si cambia de idea por el camino. */
  async vePunto(id) {
    const [x, , z] = this.D.p[id] ?? this.sitio(id), g = [this.D.gatos[id]].flat()[0], p = this.heroe.obj.position; let dx = x, dz = z + .5;
    if (g?.manda) [dx, dz] = g.manda; else if (g) { dx = g.en[0] + (p.x < g.en[0] ? -1.35 : 1.35); dz = g.en[1] + .5; if (dx < this.zona.x0 + .2 || dx > this.zona.x1 - .2) dx = 2 * g.en[0] - dx; }
    const bien = await this.ve(dx, dz); if (bien) this.heroe.mira(x, z); return bien;
  }
  sitio(id) { const g = [this.D.gatos[id]].flat()[0]; return [g.en[0], (g.y ?? 0) + .62 * ESCALA * (g.talla ?? 1) * .9, g.en[1], .62 * (g.talla ?? 1) + .15]; }
  suelo(px, py) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), this.camara); const p = r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3()); return p && [p.x, p.z]; }
  /** Posición en pantalla y radio en píxeles de un punto. */
  proyecta(id) { const [x, y, z, r] = id === 'heroe' ? [this.heroe.obj.position.x, 1, this.heroe.obj.position.z, 1] : this.D.p[id] && !(this.D.gatos[id] && id !== 'michi') ? this.D.p[id] : this.sitio(id), v = new THREE.Vector3(x, y, z), d = v.distanceTo(this.camara.position); v.project(this.camara); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, r / d / Math.tan(this.camara.fov * Math.PI / 360) * innerHeight / 2, v.z < 1]; }
  habla(quien) { this.charla = quien && quien !== 'voz' ? quien : null; const n = this.busca(quien); for (const g of [this.heroe, ...Object.values(this.gatos ?? {})]) g.hablando = false; if (quien === 'champi') this.heroe.hablando = true; else if (n) { n.hablando = true; if (n !== this.heroe) this.pareja = n; } if (quien === null) this.pareja = null; }
  busca(q) { if (!q || !this.gatos) return null; const l = Object.values(this.gatos).filter((g) => (g.id === q || g.id === `_${q}`) && g.obj.visible); return l[Math.floor(Math.random() * l.length)]; }

  colocaCamara(k) {
    const p = this.heroe.obj.position, v = this.vertical, D = this.D; let x = p.x, y = D.dentro ? 1.9 : 2.3, z = p.z * .3 - .6, d = D.dentro ? 8.8 : v ? 11.4 : 11.2, alto = D.dentro ? 1.7 : 1.4;
    if (D.camara) { [y, d] = D.camara; alto = .9; }
    if (this.plano) { [x, y, z, d, alto] = this.plano; }
    else if (this.pareja) { const q = this.pareja.obj.position; if (Math.hypot(q.x - p.x, q.z - p.z) < 6) { x = (p.x + q.x) / 2; y = (v ? .35 : -.2) + q.y * .5; z = (p.z + q.z) / 2; d = v ? 5.8 : 5; alto = 1.1; } }
    else { const m = Math.tan(this.camara.fov * Math.PI / 360) * this.camara.aspect * d * .8; const [a, b] = [this.zona.x0 - 2 + m, this.zona.x1 + 2 - m]; x = a > b ? (a + b) / 2 : Math.min(b, Math.max(a, x)); }
    if (D.dentro && !this.plano) d = Math.min(d, 8.6 - z + 1);
    this.foco.lerp(new THREE.Vector3(x, y, z), k); this.dist += (d - this.dist) * k; this.alto = (this.alto ?? alto) + (alto - (this.alto ?? alto)) * k;
    const s = this.quieto || this.plano ? 0 : Math.sin(this.t * .25) * .12; this.camara.position.set(this.foco.x + s, this.foco.y + this.alto, this.foco.z + this.dist); this.camara.lookAt(this.foco.x, this.foco.y + .1, this.foco.z);
    this.sol.target.position.set(this.foco.x, 0, 0); this.sol.position.copy(this.sol.target.position).add(this.dirSol);
  }
  cuadro() {
    this.reloj.update(); const real = this.reloj.getDelta(), dt = Math.min(.05, real); this.t += dt; if (!this.s) return; const h = this.heroe, p = h.obj.position;
    if (this.ruta.length) { this.zancada += dt; if (this.zancada > (this.corre ? .17 : .27)) { this.zancada = 0; this.alPaso(this.corre); } const [x, z] = this.ruta[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), v = (this.corre ? 5.6 : 3) * dt; h.hace(this.corre ? 'run' : 'walk', { vel: this.corre ? 1.15 : 1.3 }); if (d > .02) h.giro = Math.atan2(dx, dz); if (d <= v) { p.x = x; p.z = z; this.ruta.shift(); if (!this.ruta.length) { h.hace('idle'); this.llegada?.(true); } } else { p.x += dx / d * v; p.z += dz / d * v; } }
    h.paso(dt); for (const g of Object.values(this.gatos)) { if (!g.obj.visible) continue; if (g.ojea && Math.hypot(p.x - g.obj.position.x, p.z - g.obj.position.z) < 4.5) g.mira(p.x, p.z); else if (g.ojea) g.giro = 0; g.paso(dt); }
    FUEGO.uniforms.t.value = this.t * (this.quieto ? .35 : 1);
    for (const [g, c] of this.giros) if (cumple(this.e, c)) g.rotation.z += dt * .8; if (this.agua) this.agua.uniforms.t.value = this.t; if (this.sombra?.visible) this.sombra.rotation.z = Math.sin(this.t * 1.1) * .02;
    if (this.polvo) { const a = this.polvo.geometry.attributes.position, b = this.polvo.userData.base; for (let i = 0; i < a.count; i++) a.setXYZ(i, b[i * 3] + Math.sin(this.t * .5 + i) * .6, b[i * 3 + 1] + Math.sin(this.t * .8 + i * 2) * .3, b[i * 3 + 2]); a.needsUpdate = true; }
    this.colocaCamara(1 - Math.exp(-dt * 3.4)); this.pinta(); this.alCuadro();
    // Si el móvil no da, menos píxeles.
    if (real < .5 && !document.hidden) { this.cuadros++; if (real > .03) this.lentos++; if (this.cuadros === 60) { if (this.lentos > 40 && this.ratio > .8) { this.ratio = Math.max(.75, this.ratio - .35); this.ajusta(); } this.cuadros = this.lentos = 0; } }
  }
  pinta() { this.r.setRenderTarget(this.rt); this.r.render(this.s, this.camara); this.r.setRenderTarget(null); this.r.render(this.pase, this.plana); }
  set oscuro(v) { this.tinta.uniforms.oscuro.value = v; }

  /** Michu en su pedestal, de día, con la ciudad detrás. */
  epilogo(e) { this.escena('plaza', { ...e, marcas: e.marcas.filter((m) => m !== 'cap3' && m !== 'cap4') }); const h = this.heroe; h.viste('heroe'); h.obj.position.set(.5, 1.55, .6); h.giro = h.obj.rotation.y = .25; h.hace('sit'); this.plano = [.5, 2, .4, this.vertical ? 5.6 : 4.8, .5]; this.colocaCamara(1); }
  foto(w, h) { this.pinta(); const c = this.r.domElement, l = document.createElement('canvas'); l.width = w; l.height = h; const k = Math.min(c.width / w, c.height / h), a = w * k, b = h * k; l.getContext('2d').drawImage(c, (c.width - a) / 2, Math.max(0, (c.height - b) * .42), a, b, 0, 0, w, h); return l; }

  /** Retrato de un objeto: con sombra propia, contorno de tinta y fondo transparente. Se pinta grande y se reduce. */
  icono(id) {
    this.fotos ??= {}; if (this.fotos[id]) return this.fotos[id];
    const N = 640, R = this.r, s = new THREE.Scene(), g = suelto(ICONOS[id]); g.rotation.z = INCLINA[id] ?? 0; s.add(g, new THREE.HemisphereLight(0xfff4e4, 0x8a78a8, 1.5));
    const b = new THREE.Box3().setFromObject(g, true), m = b.getCenter(new THREE.Vector3()), dir = new THREE.Vector3(.55, .62, 2).normalize(), c = new THREE.PerspectiveCamera(24, 1, .1, 100);
    c.position.copy(m).add(dir); c.lookAt(m); c.updateMatrixWorld(); // encuadre justo: se mide el objeto visto desde la cámara
    let r = 0; const v = new THREE.Vector3(), q = new THREE.Box2(), I = c.matrixWorldInverse; g.updateMatrixWorld(true); g.traverse((x) => { const p = x.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(x.matrixWorld).applyMatrix4(I); q.expandByPoint(new THREE.Vector2(v.x, v.y)); r = Math.max(r, v.z); } });
    const t = q.getSize(new THREE.Vector2()), k = q.getCenter(new THREE.Vector2()), lado = Math.max(t.x, t.y) / 2, d = lado * 1.14 / Math.tan(c.fov * Math.PI / 360); m.add(new THREE.Vector3(k.x, k.y, 0).transformDirection(c.matrixWorld).multiplyScalar(k.length())); c.position.copy(m).addScaledVector(dir, d + Math.max(0, r + 1)); c.near = d * .4; c.far = d * 3; c.updateProjectionMatrix();
    const l = new THREE.DirectionalLight(0xfff2dc, 3.1); l.position.copy(m).add(new THREE.Vector3(-2, 3.4, 3).multiplyScalar(lado * 2)); l.target.position.copy(m); l.castShadow = true; l.shadow.mapSize.setScalar(1024); Object.assign(l.shadow.camera, { left: -lado * 2, right: lado * 2, top: lado * 2, bottom: -lado * 2, near: .01, far: lado * 20 }); l.shadow.normalBias = lado * .03; s.add(l, l.target);
    const a = new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(N, N) }), z = new THREE.WebGLRenderTarget(N, N), px = new Uint8Array(N * N * 4), antes = R.getClearColor(new THREE.Color()), alfa = R.getClearAlpha();
    const tinta = new THREE.ShaderMaterial({ ...CONTORNO, depthTest: false, depthWrite: false, uniforms: { c: { value: a.texture }, d: { value: a.depthTexture }, n: { value: c.near }, f: { value: c.far }, lado: { value: lado } } }), pase = new THREE.Scene(), hoja = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), tinta); hoja.frustumCulled = false; pase.add(hoja);
    R.setClearColor(0, 0); R.setRenderTarget(a); R.clear(); R.render(s, c); R.setRenderTarget(z); R.clear(); R.render(pase, this.plana); R.readRenderTargetPixels(z, 0, 0, N, N, px); R.setRenderTarget(null); R.setClearColor(antes, alfa);
    const lienzo = (n) => Object.assign(document.createElement('canvas'), { width: n, height: n }), G = lienzo(N), f = lienzo(192), im = new ImageData(N, N); for (let y = 0; y < N; y++) im.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4); G.getContext('2d').putImageData(im, 0, 0);
    const x = f.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(G, 0, 0, 192, 192); g.traverse((o) => o.geometry?.dispose()); l.dispose(); a.depthTexture.dispose(); a.dispose(); z.dispose(); tinta.dispose(); hoja.geometry.dispose(); return (this.fotos[id] = f.toDataURL());
  }
}
