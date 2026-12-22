// Piezas, materiales de cómic y constructor que lo funde todo en pocas mallas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const RUTA = import.meta.env.BASE_URL;
export const cargador = new GLTFLoader();
export const lee = (f) => cargador.loadAsync(`${RUTA}modelos/${f}.glb`);

const tramos = new THREE.DataTexture(new Uint8Array([120, 120, 185, 255]), 4, 1, THREE.RedFormat);
tramos.minFilter = tramos.magFilter = THREE.NearestFilter; tramos.needsUpdate = true;
export const comic = (op = {}) => new THREE.MeshToonMaterial({ gradientMap: tramos, ...op });

const texturas = new THREE.TextureLoader();
const tex = (n) => {
  const t = texturas.load(`${RUTA}texturas/${n}.webp`);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; t.anisotropy = 4; return t;
};
export const M = {};
export function creaMateriales() {
  const de = (n, op = {}) => comic({ map: tex(n), vertexColors: true, ...op });
  Object.assign(M, {
    ladrillo: de('Brick'), cal: de('Plaster'), canto: de('RockTrim'), teja: de('RoundTiles'), piedra: de('UnevenBrick'), madera: de('WoodTrim'),
    tela: de('Trim_Cloth', { side: THREE.DoubleSide }), mueble: de('Trim_Furniture'), metal: de('Trim_Metal'), trasto: de('Trim_Props'),
    liso: comic({ vertexColors: true }), lona: comic({ vertexColors: true, side: THREE.DoubleSide }),
    hoja: comic({ vertexColors: true }), parra: comic({ vertexColors: true, side: THREE.DoubleSide, alphaMap: tex('VineLeaf'), alphaTest: .4 }),
    luz: new THREE.MeshBasicMaterial({ vertexColors: true }), cristal: new THREE.MeshBasicMaterial({ color: 0x3a4560 }),
  });
  M.parra.alphaMap.colorSpace = THREE.NoColorSpace;
}
const MAT = {
  MI_Banner: 'tela', MI_Brick: 'ladrillo', MI_MetalOrnaments: 'metal', MI_Page_Empty: 'liso', MI_Plaster: 'cal', MI_RockTrim: 'canto', MI_RoundTiles: 'teja',
  MI_Trim_Cloth: 'tela', MI_Trim_Furniture: 'mueble', MI_Trim_Metal: 'metal', MI_Trim_Metal_Vertex: 'metal', MI_Trim_Props: 'trasto', MI_Trim_Props_Vertex: 'trasto',
  MI_UnevenBrick: 'piedra', MI_Vine: 'parra', MI_WindowGlass: 'cristal', MI_WoodTrim: 'madera', MI_WoodTrim_Wear: 'madera',
};
const CLARO = { cal: 1.75, piedra: 1.95, canto: 1.35, teja: 1.35, madera: 1.25, mueble: 1.3, metal: 1.3, trasto: 1.3 }; // las texturas vienen oscuras
const TINTE = { MI_UnevenBrick: 0xfff0d2, MI_Vine: 0x86b83c, MI_Plaster: 0xfff3dc, MI_RockTrim: 0xffecca, MI_Brick: 0xffe6c4 };

const piezas = new Map(); // nombre → [{geo, mat, tinte}]
export async function cargaKit() {
  const { scene } = await lee('kit'); scene.updateMatrixWorld(true);
  for (const n of scene.children) {
    const ps = []; n.traverse((m) => { if (m.isMesh) ps.push({ geo: m.geometry.clone().applyMatrix4(m.matrixWorld), mat: MAT[m.material.name], tinte: TINTE[m.material.name] ?? 0xffffff }); });
    piezas.set(n.name, ps);
  }
}

const color = new THREE.Color(), c2 = new THREE.Color(), m4 = new THREE.Matrix4(), eu = new THREE.Euler();
const semilla = (s) => () => ((s = (s * 48271) % 2147483647) / 2147483647);

export class Obra {
  constructor(azar = 7) { this.lotes = new Map(); this.azar = semilla(azar); this.pila = [new THREE.Matrix4()]; }
  /** Todo lo que se ponga dentro queda en el sistema local (x, y, z, giro, escala). */
  en(x, y, z, ry, fn, s = 1) {
    this.pila.push(this.pila.at(-1).clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3().setScalar(s)))); fn(); this.pila.pop();
  }
  geo(g, mat, tinte = 0xffffff, matriz = null, conserva = false) {
    const b = conserva ? g.clone() : g; if (matriz) b.applyMatrix4(matriz); b.applyMatrix4(this.pila.at(-1));
    const n = b.attributes.position.count, cs = new Float32Array(n * 3), v = 1 + (this.azar() - .5) * .1;
    color.set(tinte).multiplyScalar(v * (CLARO[mat] ?? 1)); for (let i = 0; i < n; i++) color.toArray(cs, i * 3);
    b.setAttribute('color', new THREE.BufferAttribute(cs, 3));
    if (!b.attributes.uv) b.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    if (!b.index) b.setIndex([...Array(n).keys()]);
    for (const k of Object.keys(b.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) b.deleteAttribute(k);
    if (!this.lotes.has(mat)) this.lotes.set(mat, []); this.lotes.get(mat).push(b); return this;
  }
  pon(nombre, x = 0, y = 0, z = 0, ry = 0, s = 1, tinte = null, rx = 0, rz = 0) {
    const ps = piezas.get(nombre); if (!ps) throw new Error(`No existe la pieza ${nombre}`);
    const e = Array.isArray(s) ? s : [s, s, s];
    const m = m4.clone().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(eu.set(rx, ry, rz)), new THREE.Vector3(...e));
    for (const p of ps) this.geo(p.geo, p.mat, tinte ? c2.set(p.tinte).multiply(color.set(tinte)).getHex() : p.tinte, m, true); return this;
  }
  caja(w, h, d, x, y, z, mat, tinte, ry = 0, rx = 0, rz = 0, escala = .35) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, no = g.attributes.normal, po = g.attributes.position;
    for (let i = 0; i < uv.count; i++) {
      const ax = Math.abs(no.getX(i)) > .5 ? [po.getZ(i), po.getY(i)] : Math.abs(no.getY(i)) > .5 ? [po.getX(i), po.getZ(i)] : [po.getX(i), po.getY(i)];
      uv.setXY(i, ax[0] * escala, ax[1] * escala);
    }
    return this.geo(g, mat, tinte, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
  }
  cil(r1, r2, h, x, y, z, mat, tinte, lados = 10, rx = 0, rz = 0, ry = 0) {
    const g = new THREE.CylinderGeometry(r1, r2, h, lados), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(r2 * 2)), uv.getY(i) * h * .35);
    return this.geo(g, mat, tinte, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
  }
  bola(r, x, y, z, mat, tinte, ey = 1, det = 1) {
    return this.geo(new THREE.IcosahedronGeometry(r, det), mat, tinte, new THREE.Matrix4().makeScale(1, ey, 1).setPosition(x, y, z));
  }
  viga(a, b, r, mat = 'madera', tinte = 0x9a6a45) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length();
    const g = new THREE.BoxGeometry(r, l, r); return this.geo(g, mat, tinte, new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
  }
  /** Una malla por material. */
  acaba() {
    const g = new THREE.Group();
    for (const [mat, gs] of this.lotes) {
      const m = new THREE.Mesh(mergeGeometries(gs), M[mat]); gs.forEach((x) => x.dispose());
      m.castShadow = !['luz', 'cristal'].includes(mat); m.receiveShadow = true; g.add(m);
    }
    this.lotes.clear(); return g;
  }
}

/** Objeto suelto (para moverlo o esconderlo). */
export function suelto(fn, x = 0, y = 0, z = 0, ry = 0) { const o = new Obra(3); fn(o); const g = o.acaba(); g.position.set(x, y, z); g.rotation.y = ry; return g; }

// ───────── Edificios y grandes piezas ─────────
const PLANTAS = { 4: 4, 6: 6, 8: 6, 10: 6 }; // fondo de tejado que hay para cada ancho de fachada
/** Casa riojana: piedra abajo, cal y entramado arriba, alero a la calle (hacia +z). */
export function casa(o, x, z, ry, { ancho = 6, pisos = 2, puerta = 1, balcon = -1, arco = false, tinte = 0xffffff, contraventanas = true, parra = false, y = 0, chimenea = true } = {}) {
  const fondo = PLANTAS[ancho], n = ancho / 2, r = o.azar;
  o.en(x, y, z, ry, () => {
    for (let p = 0; p < pisos; p++) {
      const Y = p * 3, tipo = p === 0 ? 'UnevenBrick' : 'Plaster', sal = p ? .22 : 0;
      for (let i = 0; i < n; i++) {
        const X = -ancho / 2 + 1 + i * 2, Z = fondo / 2 + sal;
        if (p === 0 && i === puerta) {
          if (!arco) { o.pon('Wall_UnevenBrick_Door_Round', X, Y, Z, 0, 1, tinte); o.pon('DoorFrame_Round_WoodDark', X, Y, Z); o.pon('Door_1_Round', X - .52, Y, Z - .1); }
        } else if (p > 0 && i === balcon) {
          o.pon('Wall_Plaster_Door_Round', X, Y, Z, 0, 1, tinte); o.pon('Door_1_Round', X - .52, Y, Z - .1); o.pon('Balcony_Cross_Straight', X, Y, Z); o.caja(2, .12, 1.1, X, Y - .06, Z + .55, 'madera', 0xa87850);
          for (const q of [-.8, .8]) o.viga([X + q, Y - 1, Z], [X + q, Y - .1, Z + .9], .14);
        } else {
          const v = r();
          if (v < .62 || p === 0) { o.pon(`Wall_${tipo}_Window_Wide_Round`, X, Y, Z, 0, 1, tinte); o.pon('Window_Wide_Round1', X, Y, Z); if (contraventanas) o.pon('WindowShutters_Wide_Round_Open', X, Y, Z, 0, 1, r() < .5 ? 0xffffff : 0xd8b890); if (r() < .5) flores(o, X, Y + .98, Z + .28); }
          else o.pon('Wall_Plaster_WoodGrid', X, Y, Z, 0, 1, tinte);
        }
        o.pon(`Wall_${tipo}_Straight`, X, Y, -fondo / 2, Math.PI, 1, tinte);
      }
      for (let i = 0; i < fondo / 2; i++) for (const s of [-1, 1]) o.pon(p && i % 2 ? 'Wall_Plaster_WoodGrid' : `Wall_${tipo}_Straight`, s * ancho / 2, Y, -fondo / 2 + 1 + i * 2, s * Math.PI / 2, 1, tinte);
      for (const sx of [-1, 1]) { o.pon(p ? 'Corner_Exterior_Wood' : 'Corner_Exterior_Brick', sx * ancho / 2, Y, fondo / 2 + sal, 0, p ? [2, 1, 2] : 1); }
      if (p) { o.caja(ancho + .3, .22, .3, 0, Y, fondo / 2 + .2, 'madera', 0xa87850); for (let q = -ancho / 2 + .5; q < ancho / 2; q += 1) o.caja(.2, .2, .5, q, Y - .2, fondo / 2 + .1, 'madera', 0x8a5c3c); }
    }
    const Y = pisos * 3; // tejado a dos aguas, más tendido que el original
    o.pon(`Roof_RoundTiles_${fondo}x${ancho}`, 0, Y, .1, Math.PI / 2, [1.06, .56, 1.02], 0xffc9a0);
    for (const s of [-1, 1]) o.pon(`Roof_Front_Brick${fondo}`, s * ancho / 2, Y, .1, s * Math.PI / 2, [1, .56, 1]);
    for (let q = -ancho / 2 + .4; q <= ancho / 2; q += .9) o.caja(.16, .2, .9, q, Y - .12, fondo / 2 + .55, 'madera', 0x7c5236);
    if (chimenea && r() < .8) o.pon(r() < .5 ? 'Prop_Chimney' : 'Prop_Chimney2', (r() - .5) * ancho * .6, Y + .8, -.8, 0, .8);
    if (parra) for (let i = 0; i < n + 1; i++) o.pon(['Prop_Vine1', 'Prop_Vine4', 'Prop_Vine6', 'Prop_Vine2'][i % 4], -ancho / 2 + i * 1.7, 3.1 + r() * .5, fondo / 2 + .32);
  });
}
export function flores(o, x, y, z) {
  o.caja(1.2, .2, .26, x, y, z, 'madera', 0x8a5c3c);
  for (let i = 0; i < 9; i++) o.bola(.1 + o.azar() * .06, x - .5 + o.azar(), y + .16 + o.azar() * .14, z + (o.azar() - .4) * .24, 'hoja', i % 3 ? 0x4f8f3a : 0xe2432f, 1, 0);
}
export function almenas(o, x0, x1, y, z, d = .9, tinte = 0xfff0d2) { for (let x = x0 + .5; x < x1; x += 1.7) o.caja(1, .9, d, x, y + .45, z, 'piedra', tinte); }
export function muralla(o, x0, x1, z, alto = 6, fondo = 1.6, tinte = 0xfff0d2) {
  const n = Math.ceil((x1 - x0) / 4), a = (x1 - x0) / n; for (let i = 0; i < n; i++) o.caja(a, alto, fondo, x0 + a * (i + .5), alto / 2, z, 'piedra', tinte);
  o.caja(x1 - x0, .3, fondo + .3, (x0 + x1) / 2, alto - .3, z, 'canto', 0xffe2ae); almenas(o, x0, x1, alto, z + fondo / 2 - .3, .55, tinte);
}
export function torre(o, x, z, { a = 5, alto = 11, almenada = true, y = 0, tinte = 0xfff0d2, tejado = false } = {}) {
  o.caja(a, alto, a, x, y + alto / 2, z, 'piedra', tinte); o.caja(a + .5, .4, a + .5, x, y + alto - .8, z, 'canto', 0xffe2ae);
  for (const Y of [alto * .45, alto * .72]) for (const [dx, dz, r] of [[0, a / 2, 0], [a / 2, 0, 1], [-a / 2, 0, 1]]) { o.caja(r ? .1 : .5, 1.3, r ? .5 : .1, x + dx, y + Y, z + dz, 'liso', 0x3b2a3a); }
  if (tejado) o.pon('Roof_Tower_RoundTiles', x, y + alto, z, 0, [a / 4, .55, a / 4], 0xffc9a0);
  if (almenada) for (const s of [-1, 1]) { for (let q = -a / 2 + .4; q <= a / 2; q += 1.4) { o.caja(.9, 1, .5, x + q, y + alto + .4, z + s * a / 2, 'piedra', tinte); o.caja(.5, 1, .9, x + s * a / 2, y + alto + .4, z + q, 'piedra', tinte); } }
}
/** La aguja calada de Santa María de Palacio. */
export function aguja(o, x, y, z, s = 1) {
  o.en(x, y, z, 0, () => {
    const c = 0xffecc4;
    o.cil(3, 3.1, 7, 0, 3.5, 0, 'canto', c, 8); o.cil(3.4, 3.4, .5, 0, 7, 0, 'canto', c, 8); o.cil(3.3, 3.3, .4, 0, 3.4, 0, 'canto', c, 8);
    o.cil(.3, 2.5, 11, 0, 12.6, 0, 'liso', 0x5a4a60, 8);
    for (let i = 0; i < 8; i++) {
      const a = (i + .5) * Math.PI / 4, C = Math.cos(a), S = Math.sin(a);
      o.viga([C * 2.75, 7, S * 2.75], [C * .28, 18.4, S * .28], .38, 'canto', c);
      o.cil(.3, .36, 3, C * 3.3, 8, S * 3.3, 'canto', c, 6); o.cil(0, .42, 1.8, C * 3.3, 10.4, S * 3.3, 'canto', c, 6);
      const b = i * Math.PI / 4; o.en(0, 0, 0, -b, () => { o.caja(.1, 2.6, 1, 2.86, 4.9, 0, 'liso', 0x4a3850); o.cil(.5, .5, .1, 2.86, 6.2, 0, 'liso', 0x4a3850, 10, 0, Math.PI / 2); });
    }
    for (let k = 0; k < 6; k++) { const q = k / 6, r = 2.6 * (1 - q) + .35; o.geo(new THREE.TorusGeometry(r, .14, 4, 8), 'canto', c, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 7.6 + q * 10.4, 0)); }
    o.caja(.14, 1.5, .14, 0, 19.3, 0, 'liso', 0x5a4a50); o.caja(.8, .14, .14, 0, 19.5, 0, 'liso', 0x5a4a50);
  }, s);
}
export function arbol(o, x, z, s = 1, tono = 0x5f9a3c, alto = false) {
  o.cil(.16 * s, .28 * s, 2.2 * s, x, 1.1 * s, z, 'madera', 0x8a5f40, 7);
  if (alto) { for (let i = 0; i < 5; i++) o.bola((1.05 - i * .16) * s, x, (2 + i * 1.15) * s, z, 'hoja', i % 2 ? tono : 0x4d8534, 1.25, 1); return; }
  for (let i = 0; i < 7; i++) { const a = i * 2.4; o.bola((.8 + o.azar() * .5) * s, x + Math.cos(a) * .8 * s * (i ? 1 : 0), (2.7 + o.azar() * 1.1) * s, z + Math.sin(a) * .8 * s * (i ? 1 : 0), 'hoja', [tono, 0x7db548, 0x4d8534][i % 3], .85, 1); }
}
export function mata(o, x, z, s = 1, tono = 0x6fa53f) {
  for (let i = 0; i < 6; i++) { const a = o.azar() * 6.3; o.geo(new THREE.ConeGeometry(.05 * s, (.4 + o.azar() * .4) * s, 3), 'hoja', i % 2 ? tono : 0x4d8534, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((o.azar() - .5) * .8, a, (o.azar() - .5) * .8)).setPosition(x + Math.cos(a) * .18 * s, .22 * s, z + Math.sin(a) * .18 * s)); }
}
export function suelo(o, x0, x1, z0, z1, mat, tinte, escala = .28, y = 0) {
  const w = x1 - x0, d = z1 - z0, g = new THREE.PlaneGeometry(w, d, Math.ceil(w / 2), Math.ceil(d / 2)).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * escala, p.getZ(i) * escala); o.geo(g, mat, tinte);
}
export function carpa(o, x, y, z, a = 2.4, d = 1.3, c1 = 0xd8402f, c2 = 0xfbe9cc) {
  const n = 7; for (let i = 0; i < n; i++) { const w = a / n; o.caja(w, .05, d, x - a / 2 + w * (i + .5), y, z, 'lona', i % 2 ? c2 : c1, 0, .38); o.caja(w, .28, .04, x - a / 2 + w * (i + .5), y - .36, z + d / 2 * .93, 'lona', i % 2 ? c2 : c1); }
}
export function tela(o, x, y, z, w, h, tinte, ry = 0) {
  const g = new THREE.PlaneGeometry(w, h, 8, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 5 + o.azar()) * .08 * (.5 - p.getY(i) / h)); g.computeVertexNormals();
  o.geo(g, 'lona', tinte, new THREE.Matrix4().makeRotationY(ry).setPosition(x, y - h / 2, z));
}
/** Muro con un arco: la forma se recorta y se le da fondo. */
export function arco(o, x, y, z, { w = 6, h = 5, luz = 3, imposta = 1.6, fondo = 1.2, apuntado = false, mat = 'piedra', tinte = 0xfff0d2, ry = 0, dovelas = true } = {}) {
  const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map((p) => new THREE.Vector2(...p))), a = new THREE.Path(), r = luz / 2;
  a.moveTo(-r, 0); a.lineTo(-r, imposta); if (apuntado) { a.absarc(r, imposta, luz, Math.PI, Math.PI * 2 / 3, true); a.absarc(-r, imposta, luz, Math.PI / 3, 0, true); } else a.absarc(0, imposta, r, Math.PI, 0, true); a.lineTo(r, 0); s.holes.push(a);
  const g = new THREE.ExtrudeGeometry(s, { depth: fondo, bevelEnabled: false, curveSegments: 12 }); g.translate(0, 0, -fondo / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .35, uv.getY(i) * .35);
  o.en(x, y, z, ry, () => {
    o.geo(g, mat, tinte);
    if (dovelas && !apuntado) { const n = Math.round(r * 4) | 1; for (let i = 0; i < n; i++) { const t = Math.PI * (i + .5) / n, l = Math.PI * r / n * 1.12; o.caja(l * 1.1, .62, fondo + .22, Math.cos(t) * (r + .3), imposta + Math.sin(t) * (r + .3), 0, 'canto', i % 2 ? 0xffd68c : 0xffe6b4, 0, 0, t - Math.PI / 2); }
      for (const q of [-1, 1]) for (let k = 0; k * .8 < imposta; k++) o.caja(k % 2 ? .7 : .95, .76, fondo + .22, q * (r + (k % 2 ? .3 : .42)), .4 + k * .8, 0, 'canto', k % 2 ? 0xffd68c : 0xffe6b4); }
  });
}
export function tonel(o, x, y, z, s = 1, ry = 0) {
  o.en(x, y, z, ry, () => { o.pon('Barrel', 0, .62, .62, 0, [1.6, 1.5, 1.6], null, Math.PI / 2 * -1); o.caja(1.3, .3, .2, 0, .15, -.4, 'madera', 0x9a6a45); o.caja(1.3, .3, .2, 0, .15, .35, 'madera', 0x9a6a45); }, s);
}
export function escalera(o, x, z, alto, ry = 0, incl = .22) {
  o.en(x, 0, z, ry, () => { for (const s of [-.3, .3]) o.viga([s, 0, alto * incl], [s, alto, 0], .11); for (let k = .4; k < alto; k += .42) o.viga([-.38, k, alto * incl * (1 - k / alto)], [.38, k, alto * incl * (1 - k / alto)], .08); });
}
