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
/** Una franja limpia de un atlas (de y0 a y1), reflejada para que se repita sin costura. */
const franja = (n, y0, y1) => {
  const l = document.createElement('canvas'); l.width = 1024; l.height = Math.round((y1 - y0) * 2048); const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  texturas.load(`${RUTA}texturas/${n}.webp`, ({ image: i }) => { const c = l.getContext('2d'), h = l.height / 2, H = i.height; c.drawImage(i, 0, y0 * H, i.width, (y1 - y0) * H, 0, 0, 1024, h); c.scale(1, -1); c.drawImage(i, 0, y0 * H, i.width, (y1 - y0) * H, 0, -2 * h, 1024, h); t.needsUpdate = true; }); return t;
};
/** Banderas pintadas, con la cola partida: el aspa de Borgoña y las lises de Francia. */
const pintada = (fn) => { const l = document.createElement('canvas'); l.width = 512; l.height = 512; const c = l.getContext('2d'); c.beginPath(); for (const p of [[0, 0], [512, 0], [400, 256], [512, 512], [0, 512]]) c.lineTo(...p); c.clip(); fn(c); const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const aspa = (c) => { c.fillStyle = '#fbf3e0'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#c42f26'; for (const s of [-1, 1]) { c.save(); c.translate(215, 256); c.rotate(s * .86); c.fillRect(-400, -27, 800, 54); for (let i = -4; i < 5; i++) { c.save(); c.translate(i * 74, i % 2 ? -27 : 27); c.rotate(.5); c.fillRect(-15, -26, 30, 52); c.restore(); } c.restore(); } c.fillRect(0, 0, 512, 22); c.fillRect(0, 490, 512, 22); };
const lises = (c) => { c.fillStyle = '#2f57b5'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#f2c23c'; for (const [x, y] of [[110, 130], [290, 130], [110, 380], [290, 380], [200, 255]]) { for (const [a, dx] of [[0, 0], [-.6, -30], [.6, 30]]) { c.beginPath(); c.ellipse(x + dx, y - (a ? 4 : 18), 15, a ? 36 : 50, a, 0, 7); c.fill(); } c.fillRect(x - 38, y + 18, 76, 13); c.beginPath(); c.ellipse(x, y + 46, 13, 24, 0, 0, 7); c.fill(); } };
export const M = {};
export function creaMateriales() {
  const de = (n, op = {}) => comic({ map: tex(n), vertexColors: true, ...op });
  Object.assign(M, {
    ladrillo: de('Brick'), cal: de('Plaster'), canto: de('RockTrim'), teja: de('RoundTiles'), piedra: de('UnevenBrick'), madera: de('WoodTrim'),
    tela: de('Trim_Cloth', { side: THREE.DoubleSide }), mueble: de('Trim_Furniture'), metal: de('Trim_Metal'), trasto: de('Trim_Props'),
    tabla: comic({ map: franja('WoodTrim', .004, .3), vertexColors: true }), sillar: comic({ map: franja('RockTrim', .592, .99), vertexColors: true }), hierro: comic({ vertexColors: true }),
    bandera: comic({ map: pintada(aspa), alphaTest: .5, side: THREE.DoubleSide, vertexColors: true }), lirio: comic({ map: pintada(lises), alphaTest: .5, side: THREE.DoubleSide, vertexColors: true }),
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
const PROPIA = { madera: 'tabla', canto: 'sillar', metal: 'hierro' }; // lo que se modela aquí no usa los atlas, que mezclan materiales
const CLARO = { tabla: 1.6, sillar: 1.5, cal: 1.75, piedra: 1.95, canto: 1.35, teja: 1.35, madera: 1.25, mueble: 1.3, metal: 1.3, trasto: 1.3 }; // las texturas vienen oscuras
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
    if (!conserva) mat = PROPIA[mat] ?? mat; const b = conserva ? g.clone() : g; if (matriz) b.applyMatrix4(matriz); b.applyMatrix4(this.pila.at(-1));
    const n = b.attributes.position.count, cs = new Float32Array(n * 3), v = 1 + (this.azar() - .5) * .1;
    color.set(tinte).multiplyScalar(v * (CLARO[mat] ?? 1)); for (let i = 0; i < n; i++) color.toArray(cs, i * 3);
    b.setAttribute('color', new THREE.BufferAttribute(cs, 3));
    if (!b.attributes.uv) b.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    if (!b.index) b.setIndex([...Array(n).keys()]);
    for (const k of Object.keys(b.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) b.deleteAttribute(k);
    if (!this.lotes.has(mat)) this.lotes.set(mat, []); this.lotes.get(mat).push(b); return this;
  }
  pon(nombre, x = 0, y = 0, z = 0, ry = 0, s = 1, tinte = null, rx = 0, rz = 0) {
    if (nombre === 'Barrel') { const e = Array.isArray(s) ? s : [s, s, s]; this.pila.push(this.pila.at(-1).clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...e)))); barrica(this, .35, .9); this.pila.pop(); return this; }
    const ps = piezas.get(nombre); if (!ps) throw new Error(`No existe la pieza ${nombre}`);
    const e = Array.isArray(s) ? s : [s, s, s];
    const m = m4.clone().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(eu.set(rx, ry, rz)), new THREE.Vector3(...e));
    for (const p of ps) this.geo(p.geo, p.mat, tinte ? c2.set(p.tinte).multiply(color.set(tinte)).getHex() : p.tinte, m, true); return this;
  }
  caja(w, h, d, x, y, z, mat, tinte, ry = 0, rx = 0, rz = 0, escala = .35) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, no = g.attributes.normal, po = g.attributes.position;
    const veta = mat === 'madera', D = [w, h, d], desfase = veta ? x * .37 + y * .61 + z * .23 : 0; // la veta sigue el lado largo de cada cara
    for (let i = 0; i < uv.count; i++) {
      const P = [po.getX(i), po.getY(i), po.getZ(i)], [p, q] = Math.abs(no.getX(i)) > .5 ? [2, 1] : Math.abs(no.getY(i)) > .5 ? [0, 2] : [0, 1], ax = veta && D[q] > D[p] ? [P[q] + desfase, P[p] + desfase] : [P[p] + desfase, P[q] + desfase];
      uv.setXY(i, ax[0] * escala, ax[1] * escala);
    }
    return this.geo(g, mat, tinte, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
  }
  cil(r1, r2, h, x, y, z, mat, tinte, lados = 10, rx = 0, rz = 0, ry = 0) {
    const g = new THREE.CylinderGeometry(r1, r2, h, lados), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const a = uv.getX(i) * Math.max(1, Math.round(r2 * 2)), b = uv.getY(i) * h * .35; if (mat === 'madera') uv.setXY(i, b, a); else uv.setXY(i, a, b); }
    return this.geo(g, mat, tinte, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
  }
  bola(r, x, y, z, mat, tinte, ey = 1, det = 2) {
    if (mat === 'canto') { mat = 'liso'; det = 1; tinte = color.set(tinte).multiplyScalar(.62).getHex(); } // una piedra suelta no lleva sillares
    return this.geo(new THREE.IcosahedronGeometry(r, det), mat, tinte, new THREE.Matrix4().makeScale(1, ey, 1).setPosition(x, y, z));
  }
  viga(a, b, r, mat = 'madera', tinte = 0x9a6a45) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length();
    const g = new THREE.BoxGeometry(r, l, r), uv = g.attributes.uv, po = g.attributes.position, no = g.attributes.normal, k = a[0] * .37 + a[2] * .53; for (let i = 0; i < uv.count; i++) uv.setXY(i, po.getY(i) * .35 + k, (Math.abs(no.getX(i)) > .5 ? po.getZ(i) : po.getX(i)) * .6 + k); return this.geo(g, mat, tinte, new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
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
  for (const Y of [alto * .45, alto * .72]) for (const [dx, dz, r] of [[0, a / 2, 0], [a / 2, 0, 1], [-a / 2, 0, 1]]) { o.caja(r ? .1 : .95, 1.9, r ? .95 : .1, x + dx, y + Y, z + dz, 'canto', 0xffe2ae); for (const [w, h] of [[.2, 1.35], [.6, .2]]) o.caja(r ? .16 : w, h, r ? w : .16, x + dx, y + Y + (h < 1 ? .15 : 0), z + dz, 'liso', 0x2c1f2c); }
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
  if (alto) { for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) { const a = k * 1.57 + i * .8, r = (.95 - i * .095) * s; o.bola(r * .62, x + Math.cos(a) * r * .42, (1.5 + i * .74 - i * i * .036) * s, z + Math.sin(a) * r * .42, 'hoja', (i + k) % 3 ? tono : 0x4d8534, 1.35, 1); } return; }
  for (const [q, y1] of [[-.7, 2.5], [.75, 2.7]]) o.viga([x, 1.5 * s, z], [x + q * s, y1 * s, z + .1], .13 * s, 'madera', 0x8a5f40);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, h = i / 25, r = Math.sin(.5 + h * 2.4) * 1.35; o.bola((.5 + o.azar() * .22) * s, x + Math.cos(a) * r * s, (2.2 + h * 2.1) * s, z + Math.sin(a) * r * .85 * s, 'hoja', h > .66 ? 0x8cc452 : h > .3 ? tono : 0x4d8534, .85, 1); }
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
  const g = new THREE.PlaneGeometry(w, h, 28, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w, v = .5 - p.getY(i) / h; p.setXYZ(i, p.getX(i) * (1 - v * .06), p.getY(i) - Math.cos(u * 6.28) * .03 - Math.abs(Math.sin(u * 9.4)) * .035 * v, (Math.sin(u * 17 + x) * .07 + Math.sin(u * 7) * .05) * (.35 + v)); } g.computeVertexNormals();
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
  o.en(x, y, z, ry, () => { o.pon('Barrel', 0, .62, .62, 0, [1.6, 1.5, 1.6], null, Math.PI / 2 * -1); o.caja(1.3, .3, .2, 0, .15, -.4, 'madera', 0x9a6a45); o.caja(1.3, .3, .2, 0, .15, .35, 'madera', 0x9a6a45); o.cil(.045, .06, .2, 0, .36, .68, 'liso', 0xd9a531, 12, Math.PI / 2); o.caja(.16, .05, .05, 0, .44, .74, 'liso', 0xd9a531); }, s);
}
/** Barrica de pie, con duelas, aros y tapas de tablas. r: radio en la panza. */
export function barrica(o, r, l, { tapas = true } = {}) {
  const N = 20, R = (t) => r * (1 - .17 * (2 * t - 1) ** 2), roble = [0xb8763c, 0xa3652f, 0xc4844a, 0xae6d36], ri = R(0) * .88;
  for (let k = 0; k < N; k++) { const a0 = (k + .035) / N * 6.2832, a1 = (k + .965) / N * 6.2832, v = [], ix = []; for (let i = 0; i <= 10; i++) { const t = i / 10; for (const a of [a0, a1]) v.push(Math.sin(a) * R(t), t * l, Math.cos(a) * R(t)); if (i < 10) { const b = i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); o.geo(g, 'liso', roble[(k * 7) % 4]); }
  o.geo(new THREE.LatheGeometry(Array.from({ length: 11 }, (_, i) => new THREE.Vector2(R(i / 10) * .985, i / 10 * l)), 28), 'lona', 0x4a2a18);
  for (const t of [.05, .19, .33, .67, .81, .95]) o.geo(new THREE.TorusGeometry(R(t) * 1.005, r * .022, 6, 36).rotateX(Math.PI / 2).scale(1, 2.3, 1), 'liso', 0x7d8496, new THREE.Matrix4().setPosition(0, t * l, 0));
  for (const s of [0, 1]) o.en(0, 0, 0, 0, () => { // cada testa: canto de las duelas y, algo hundida, la tapa
    const gira = new THREE.Matrix4().makeRotationX(s ? -Math.PI / 2 : Math.PI / 2); o.geo(new THREE.RingGeometry(ri, R(0), 40), 'liso', 0xd9a066, gira.clone().setPosition(0, s * l, 0)); if (tapas) testa(o, ri, gira.clone().setPosition(0, s ? l - r * .09 : r * .09, 0)); });
}
/** Tapa redonda de tablas, mirando a +z antes de aplicar la matriz. */
export function testa(o, r, m) { const n = 6; for (let i = 0; i < n; i++) { const a = -r + i * 2 * r / n + r * .012, b = -r + (i + 1) * 2 * r / n - r * .012, p = []; for (let k = 0; k <= 8; k++) { const x = a + (b - a) * k / 8; p.push(new THREE.Vector2(x, Math.sqrt(Math.max(0, r * r - x * x)))); } for (let k = 8; k >= 0; k--) p.push(new THREE.Vector2(p[k].x, -p[k].y)); o.geo(new THREE.ShapeGeometry(new THREE.Shape(p)), 'liso', [0xd09552, 0xbd8244, 0xc98d4c][i % 3], m); } o.geo(new THREE.CircleGeometry(r, 32), 'liso', 0x4a2a18, m.clone().multiply(new THREE.Matrix4().setPosition(0, 0, -r * .015))); }
/** Bandera al viento; (x, y) es la esquina del mástil. */
export function bandera(o, x, y, z, w, h, cual = 'bandera') { const g = new THREE.PlaneGeometry(w, h, 24, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + .5; p.setXYZ(i, p.getX(i), p.getY(i) + Math.sin(u * 6) * .05 * h * u, Math.sin(u * 8 + p.getY(i) / h) * .11 * w * u); } g.computeVertexNormals(); o.geo(g, cual, 0xffffff, new THREE.Matrix4().setPosition(x + w / 2, y - h / 2, z)); }
/** Casaca o calzas tendidas, con sus pinzas. */
export function prenda(o, x, y, z, tipo, c) {
  const s = new THREE.Shape(), P = tipo === 'casaca' ? [[-.2, 0], [-.34, -.05], [-.56, -.62], [-.4, -.7], [-.27, -.36], [-.34, -1.08], [0, -1.02], [.34, -1.08], [.27, -.36], [.4, -.7], [.56, -.62], [.34, -.05], [.2, 0], [0, -.1]] : [[-.27, 0], [.27, 0], [.36, -.88], [.09, -.9], [0, -.3], [-.09, -.9], [-.36, -.88]];
  P.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); o.geo(new THREE.ExtrudeGeometry(s, { depth: .05, bevelSize: .025, bevelThickness: .025, bevelSegments: 2 }), 'liso', c, new THREE.Matrix4().setPosition(x, y, z));
  if (tipo === 'casaca') { o.viga([x, y - .12, z + .08], [x, y - 1, z + .08], .02, 'liso', 0x1f3a7a); for (const q of [-1, 1]) { for (let i = 0; i < 4; i++) o.bola(.026, x + q * .09, y - .28 - i * .17, z + .09, 'liso', 0xf2c23c, 1, 1); o.viga([x + q * .38, y - .62, z + .04], [x + q * .54, y - .55, z + .04], .1, 'liso', 0xfbf1dc); } } else o.caja(.56, .09, .11, x, y - .05, z + .025, 'liso', 0xd9b98a);
  for (const q of [-.2, .2]) o.caja(.045, .15, .12, x + q, y + .01, z + .03, 'liso', 0xc99a66);
}
/** Saco de harina atado, con su espiga. */
export function saco(o, x, z, s = 1, ry = 0, y = 0) { o.en(x, y, z, ry, () => { o.geo(new THREE.LatheGeometry([[0, 0], [.34, .02], [.47, .18], [.48, .42], [.36, .66], [.17, .8], [.2, .92], [.29, 1.02], [.22, 1], [0, .9]].map((p) => new THREE.Vector2(...p)), 24), 'lona', 0xeedcb6); o.geo(new THREE.TorusGeometry(.18, .04, 8, 20).rotateX(Math.PI / 2), 'liso', 0xa8683a, new THREE.Matrix4().setPosition(0, .8, 0)); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) o.geo(new THREE.SphereGeometry(.05, 8, 6), 'liso', 0xc98f1f, new THREE.Matrix4().makeRotationZ(q * -.6).scale(new THREE.Vector3(.7, 1.5, .5)).setPosition(q * .065, .26 + i * .11, .47)); o.viga([0, .14, .48], [0, .56, .44], .025, 'liso', 0xa8741a); }, s); }
export function escalera(o, x, z, alto, ry = 0, incl = .22) {
  o.en(x, 0, z, ry, () => { for (const s of [-.3, .3]) o.viga([s, 0, alto * incl], [s, alto, 0], .11); for (let k = .4; k < alto; k += .42) o.viga([-.38, k, alto * incl * (1 - k / alto)], [.38, k, alto * incl * (1 - k / alto)], .08); });
}
