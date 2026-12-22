// Un gato con esqueleto, muchos pelajes, y cada uno con su ropa.
import * as THREE from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { lee, comic, suelto } from './kit.js';

export const ESCALA = 1.75;
const PELAJE = { // base, rayas, claro, ojos
  champi: ['#f0922f', '#c9551a', '#ffeed2', '#58b04a'], urraca: ['#f6f1ee', '#c3b6c8', '#ffffff', '#4aa6e0'], pulgas: ['#a9a39c', '#6e6660', '#efe9df', '#e5b63a'],
  parda: ['#8a5a3a', '#5e3924', '#ecd2b0', '#d9a531'], fray: ['#8e93a6', '#646a80', '#dfe2ea', '#e3b23c'], argamasa: ['#d8c6a4', '#a78f68', '#fff6e4', '#7a9a3a'],
  garras: ['#5d5a62', '#37343d', '#c9c3bd', '#e8842e'], fromage: ['#35313f', '#211e29', '#f7f1ea', '#e8c53a'], brioche: ['#f3ddb4', '#d9b87e', '#fff9ec', '#e07a2e'],
  baguette: ['#c98d52', '#95602f', '#f9e6c8', '#4aa6e0'], crouton: ['#6b4b3a', '#432c20', '#e9cfb3', '#6bbf59'], negro: ['#2b2833', '#1b1922', '#4a4656', '#f0cd3a'], blanco: ['#faf6f0', '#ddd2c6', '#ffffff', '#67b85a'],
};
const bruto = {}, pieles = new Map();
export async function cargaGatos() { for (const k of ['cat', 'owl', 'fox']) bruto[k] = await lee(k); }

function piel(clave) {
  if (pieles.has(clave)) return pieles.get(clave);
  let malla; bruto.cat.scene.traverse((m) => { if (m.isMesh) malla ??= m; });
  const img = malla.material.map.image, l = document.createElement('canvas'); l.width = l.height = 1024;
  const c = l.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0, 1024, 1024);
  const d = c.getImageData(0, 0, 1024, 1024), p = d.data, [b, r, cl, o] = PELAJE[clave].map((x) => new THREE.Color(x).convertLinearToSRGB().toArray().map((v) => v * 255));
  for (let i = 0; i < p.length; i += 4) {
    const R = p[i], G = p[i + 1], B = p[i + 2]; let t = null, k = 1;
    if (R > 190 && G > 110 && G < 185 && B < 125 && R - B > 100) { t = b; k = G / 158; }               // pelo
    else if (R > 170 && G > 70 && G <= 112 && B < 90) { t = r; }                                       // rayas
    else if (R > 225 && G > 205 && B > 185) { t = cl; if (R > 252 && G > 252 && B > 252) t = null; }   // pecho y hocico
    else if (G > R + 12 && G > 50 && B > 40) { t = o; k = Math.min(1.15, G / 120); }                   // iris
    if (t) for (let j = 0; j < 3; j++) p[i + j] = Math.min(255, t[j] * k);
  }
  c.putImageData(d, 0, 0); const x = new THREE.CanvasTexture(l); x.flipY = false; x.colorSpace = THREE.SRGBColorSpace; pieles.set(clave, x); return x;
}

// La ropa se modela en la pose original (gato de 0,56 de alto mirando a +z) y se cuelga del hueso.
const aro = (o, r, g, x, y, z, c, rx = Math.PI / 2, mat = 'liso') => o.geo(new THREE.TorusGeometry(r, g, 7, 20), mat, c, new THREE.Matrix4().makeRotationX(rx).setPosition(x, y, z));
const ROPA = {
  panuelo: ['Neck', (o, c = 0xd8322c) => { aro(o, .118, .03, 0, .215, .035, c, 1.35); o.geo(new THREE.ConeGeometry(.075, .13, 4), 'liso', c, new THREE.Matrix4().makeRotationX(Math.PI + .2).setPosition(0, .145, .165)); }],
  golilla: ['Neck', (o) => { for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; o.bola(.045, Math.sin(a) * .155, .225 + (i % 2) * .016 - Math.cos(a) * .02, .035 + Math.cos(a) * .155, 'liso', 0xfffaf0, .8, 1); } }],
  perla: ['Neck', (o) => o.bola(.034, 0, .16, .2, 'liso', 0xb3304a)],
  delantal: ['Neck', (o) => { aro(o, .118, .022, 0, .215, .035, 0xf4ead6, 1.35); o.caja(.17, .15, .02, 0, .125, .165, 'liso', 0xf4ead6, 0, -.25); }],
  capucha: ['Neck', (o) => { aro(o, .125, .055, 0, .215, .015, 0x7a4f30, 1.35); o.bola(.035, 0, .15, .185, 'liso', 0xfff0dc, 1.2); }],
  tonsura: ['Head', (o) => o.bola(.075, 0, .505, 0, 'liso', 0xf0b9a2, .35, 2)],
  gorroObra: ['Head', (o) => { o.cil(.1, .125, .07, 0, .535, 0, 'liso', 0xe9ddc6, 12); o.cil(.125, .125, .02, 0, .505, 0, 'liso', 0xc9b48c, 12); }],
  casco: ['Head', (o) => { o.geo(new THREE.SphereGeometry(.145, 14, 8, 0, 6.3, 0, 1.5), 'liso', 0x9aa3b2, new THREE.Matrix4().setPosition(0, .465, -.005)); aro(o, .15, .016, 0, .475, 0, 0x6d7484); o.caja(.02, .09, .2, 0, .62, -.02, 'liso', 0x6d7484); for (let i = 0; i < 6; i++) o.bola(.045, 0, .665 - i * .012, .06 - i * .045, 'liso', 0xd8322c, 1.3, 1); }],
  boina: ['Head', (o, c = 0x2f57b5) => { o.geo(new THREE.SphereGeometry(.15, 14, 8), 'liso', c, new THREE.Matrix4().makeScale(1, .36, 1).setPosition(.03, .525, 0)); o.cil(.01, .012, .05, .03, .59, 0, 'liso', c, 6); }],
  bigote: ['Head', (o, c = 0x241c28) => { for (const s of [-1, 1]) o.geo(new THREE.TorusGeometry(.03, .009, 5, 10, 2.6), 'liso', c, new THREE.Matrix4().makeRotationZ(s > 0 ? -.35 : .85).setPosition(s * .035, .305, .235)); }],
  faja: ['Neck', (o, c = 0x2f57b5) => aro(o, .12, .032, 0, .215, .035, c, 1.35)],
  medallas: ['Neck', (o) => { aro(o, .125, .036, 0, .215, .035, 0x2f57b5, 1.35); for (let i = -1; i < 2; i++) o.bola(.03, i * .07, .165, .18 - Math.abs(i) * .02, 'liso', 0xf2c23c, 1); }],
  corona: ['Head', (o) => { o.cil(.1, .09, .05, 0, .53, 0, 'liso', 0xf2c23c, 12); for (let i = 0; i < 6; i++) { const a = i * 1.047; o.geo(new THREE.ConeGeometry(.026, .06, 4), 'liso', 0xf2c23c, new THREE.Matrix4().setPosition(Math.cos(a) * .09, .58, Math.sin(a) * .09)); } }],
  gafas: ['Head', (o) => { for (const s of [-1, 1]) aro(o, .055, .008, s * .075, .45, .165, 0x3a2a22, 0); }],
};
const VESTIR = {
  champi: ['panuelo'], urraca: ['golilla', 'perla'], pulgas: [], parda: ['delantal'], fray: ['capucha', 'tonsura'], argamasa: ['gorroObra', ['panuelo', 0xc98a3c]],
  garras: ['casco', ['panuelo', 0x7a2230]], fromage: ['boina', 'bigote', 'faja'], brioche: ['corona', 'medallas'], baguette: [['boina', 0x7a2230], ['faja', 0xf4ead6]], crouton: [['boina', 0x7a2230], 'bigote'],
  disfraz: ['boina', 'bigote', 'panuelo'], heroe: ['casco', 'panuelo'],
};

export class Gato {
  constructor(clave, { especie = 'cat', talla = 1, ropa = clave } = {}) {
    this.obj = new THREE.Group(); const g = bruto[especie], m = clone(g.scene); this.cuerpo = m;
    m.traverse((x) => {
      if (/LOD1/.test(x.name)) x.visible = false;
      if (x.isMesh) { const t = especie === 'cat' && PELAJE[clave] ? piel(clave) : x.material.map; x.material = comic({ map: t }); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; }
      if (x.isBone) (this.huesos ??= {})[x.name] = x;
    });
    this.obj.add(m); this.obj.scale.setScalar(ESCALA * talla); this.talla = talla;
    this.viste(ropa); this.mezclador = new THREE.AnimationMixer(m); this.clips = Object.fromEntries(g.animations.map((a) => [a.name, a]));
    this.pose = 'idle'; this.accion = this.mezclador.clipAction(this.clips.idle).play(); this.mezclador.setTime(Math.random() * 2); this.hablando = false; this.giro = 0; this.t = Math.random() * 9;
  }
  viste(ropa) {
    this.prendas?.forEach((p) => p.removeFromParent()); this.prendas = [];
    const m = this.cuerpo; for (const b of Object.values(this.huesos)) b.userData.p ??= [b.position.clone(), b.quaternion.clone()];
    for (const b of Object.values(this.huesos)) { b.position.copy(b.userData.p[0]); b.quaternion.copy(b.userData.p[1]); }
    m.removeFromParent(); m.updateMatrixWorld(true);
    for (const p of VESTIR[ropa] ?? []) { const [n, c] = Array.isArray(p) ? p : [p]; const [hueso, fn] = ROPA[n]; const x = suelto((o) => fn(o, c)); if (['tonsura', 'gorroObra', 'casco', 'boina', 'corona'].includes(n)) { x.position.set(0, -.105, .02); x.scale.setScalar(1.12); } m.add(x); x.updateMatrixWorld(true); this.huesos[hueso].attach(x); this.prendas.push(x); }
    this.obj.add(m);
  }
  hace(n, { una = false, vel = 1 } = {}) {
    if (this.pose === n && !una) return; this.pose = n; const a = this.mezclador.clipAction(this.clips[n] ?? this.clips.idle);
    a.reset().setEffectiveTimeScale(vel).setEffectiveWeight(1); a.setLoop(una ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = una; a.fadeIn(.18).play(); if (this.accion !== a) this.accion.fadeOut(.18); this.accion = a;
  }
  mira(x, z) { this.giro = Math.atan2(x - this.obj.position.x, z - this.obj.position.z); }
  paso(dt) {
    this.t += dt; let d = this.giro - this.obj.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); this.obj.rotation.y += d * Math.min(1, dt * 9);
    this.mezclador.update(dt);
    if (this.hablando) { const k = Math.abs(Math.sin(this.t * 13)) * (.6 + .4 * Math.sin(this.t * 5)); this.huesos.Jaw?.rotateX(k * .5); this.huesos.Head.rotateX(Math.sin(this.t * 6) * .05); this.huesos.Head.rotateZ(Math.sin(this.t * 3.1) * .06); }
  }
}
