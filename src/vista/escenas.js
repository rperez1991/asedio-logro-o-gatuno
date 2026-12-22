// Los doce decorados. El público mira desde +z; se anda por una franja delante de los edificios.
// p: punto → [x, y, z, radio]. gatos: punto → { c: clave, en: [x, z], giro, ... }. S: ayudantes de mundo.js.
import * as THREE from 'three';
import { casa, muralla, torre, aguja, arbol, mata, suelo, carpa, tela, arco, tonel, escalera, almenas, flores, barrica, testa, bandera, prenda, saco } from './kit.js';

const PI = Math.PI, ROJO = 0xc93a2c, AZUL = 0x2f57b5, CREMA = 0xf8e8c8, ORO = 0xfff0d2;

// ───────── Fondos y muebles repetidos ─────────
function montes(o, z = -90, y = 0) {
  for (const [x, a, h, c] of [[-70, 60, 13, 0x8fa9a0], [-15, 70, 10, 0x9cb39c], [45, 60, 15, 0x8aa39f], [90, 50, 11, 0x9cb39c]]) o.bola(1, 0, 0, 0, 'hoja', c, 1, 2), o.lotes.get('hoja').at(-1).scale(a, h, 18).translate(x, y, z);
}
function ciudad(o, x0, x1, z, y = 0) { // tejados del fondo
  for (let x = x0; x < x1; x += 5.5 + o.azar() * 1.5) { const h = 4 + o.azar() * 4, w = 5 + o.azar() * 2; o.caja(w, h, 6, x, y + h / 2, z, 'cal', [0xfff0d4, 0xf3dcb4, 0xffe6c0][Math.floor(o.azar() * 3)]);
    for (const s of [-1, 1]) o.caja(w + .7, .3, 4, x, y + h + .75, z + s * 1.6, 'teja', 0xffd2b8, 0, s * .45);
    for (let q = 0; q < 2; q++) o.caja(.7, 1, .1, x - 1.2 + q * 2.4, y + h * .6, z + 3.05, 'cristal'); }
}
function puenteLejos(o, x, y, z, ry = 0, n = 12, s = 1) {
  o.en(x, y, z, ry, () => {
    const c = 0xfff0d2; for (let i = 0; i < n; i++) { arco(o, (i - (n - 1) / 2) * 5, 0, 0, { w: 5, h: 4.6, luz: 3.7, imposta: 1.6, fondo: 3, dovelas: false, tinte: c }); o.cil(.8, 1.1, 2.4, (i - n / 2) * 5, 1, 1.7, 'piedra', c, 6); }
    o.caja(n * 5, .5, .3, 0, 5, 1.4, 'canto', c); torre(o, -n * 1.3, 0, { a: 3.6, alto: 11, tinte: c }); torre(o, n * 1.3, 0, { a: 3.6, alto: 11, tinte: c });
  }, s);
}
function tienda(o, x, z, r = 2, c1 = 0x4a72c4, c2 = 0xf6ecd8, alto = 1.5) {
  for (let i = 0; i < 12; i++) { const g = new THREE.CylinderGeometry(r, r * 1.08, alto, 2, 1, true, i * PI / 6, PI / 6), t = new THREE.CylinderGeometry(.05, r * 1.15, alto * 1.1, 2, 1, true, i * PI / 6, PI / 6), m = (h) => new THREE.Matrix4().setPosition(x, h, z); o.geo(g, 'lona', i % 2 ? c1 : c2, m(alto / 2)); o.geo(t, 'lona', i % 2 ? c1 : c2, m(alto * 1.53)); }
  o.cil(.05, .05, 1, x, alto * 2.2, z, 'madera'); bandera(o, x + .04, alto * 2.2 + .52, z, 1, .5, 'lirio');
}
function canon(o, x, y, z, ry, s = 1, c = 0x6b6f7c) {
  o.en(x, y, z, ry, () => { // la boca mira a +x
    for (const t of [-.95, -.2, .5, 1.2]) o.cil(.4 - t * .035, .41 - t * .035, .12, .4 + t * .99, 1.15 + t * .12, 0, 'metal', new THREE.Color(c).multiplyScalar(1.25).getHex(), 28, 0, -PI / 2 + .12); o.cil(.3, .42, 3, .4, 1.15, 0, 'metal', c, 28, 0, -PI / 2 + .12); o.cil(.4, .4, .3, 1.82, 1.32, 0, 'metal', c, 28, 0, -PI / 2 + .12); o.cil(.27, .27, .04, 1.985, 1.34, 0, 'liso', 0x15121c, 28, 0, -PI / 2 + .12);
    o.bola(.22, -1.25, .95, 0, 'metal', c); for (const q of [-1, 1]) { o.geo(new THREE.TorusGeometry(.72, .09, 8, 40), 'madera', 0x9a6a45, new THREE.Matrix4().setPosition(0, .8, q * .58)); for (let k = 0; k < 4; k++) o.caja(1.36, .1, .08, 0, .8, q * .58, 'madera', 0x9a6a45, 0, 0, k * PI / 4); o.cil(.16, .16, .22, 0, .8, q * .58, 'metal', c, 24, PI / 2); }
    o.caja(2.3, .3, .5, -.7, .7, 0, 'madera', 0x9a6a45, 0, 0, .16);
  }, s);
}
const rueda = (o, x, y, z, r, ejeZ = true) => o.en(x, y, z, ejeZ ? 0 : PI / 2, () => { o.geo(new THREE.TorusGeometry(r, r * .1, 8, 40), 'madera', 0xa87850); for (let k = 0; k < 4; k++) o.caja(r * 1.9, r * .12, r * .1, 0, 0, 0, 'madera', 0xa87850, 0, 0, k * PI / 4); o.cil(r * .2, r * .2, r * .3, 0, 0, 0, 'metal', 0x8a8f9c, 24, PI / 2); });
function andamio(o, x0, x1, z, pisos, d = 1.6) {
  for (let x = x0; x <= x1 + .01; x += 2.2) for (const q of [0, d]) o.viga([x, 0, z + q], [x, pisos * 2.4 + .8, z + q], .15);
  for (let p = 1; p <= pisos; p++) { o.caja(x1 - x0 + .6, .1, d + .3, (x0 + x1) / 2, p * 2.4, z + d / 2, 'madera', 0xb98a5c); o.viga([x0 - .3, p * 2.4 + .8, z + d], [x1 + .3, p * 2.4 + .8, z + d], .1); if (p % 2) o.viga([x0, (p - 1) * 2.4, z + d + .08], [x0 + 2.2, p * 2.4, z + d + .08], .1); }
}
function cuarto(o, x0, x1, zf, alto, { pared = 'cal', tinte = 0xfff0d8, vigas = true } = {}) {
  for (let x = Math.floor(x0) - 1; x < x1 + 1; x += 2) for (let z = zf + 1; z < 10; z += 2) o.pon('Floor_WoodDark', x, 0, z, 0, 1, 0xffd8b0); o.caja(x1 - x0 + 4, .2, 16, (x0 + x1) / 2, alto + .2, zf + 7, 'madera', 0x5a3a2a); o.caja(x1 - x0 + 4, alto, .5, (x0 + x1) / 2, alto / 2, zf - .25, pared, tinte); for (const [x, s] of [[x0, -1], [x1, 1]]) o.caja(.5, alto, 14, x + s * .25, alto / 2, zf + 6, pared, tinte);
  o.caja(x1 - x0, .9, .12, (x0 + x1) / 2, .45, zf + .06, 'madera', 0x9a6a45);
  if (vigas) { for (let x = x0 + .2; x <= x1; x += (x1 - x0 - .4) / 5) { o.caja(.28, alto, .2, x, alto / 2, zf + .1, 'madera', 0x8a5c3c); o.caja(.3, .34, 9, x, alto - .1, zf + 4.5, 'madera', 0x7c5236); } o.caja(x1 - x0, .3, .3, (x0 + x1) / 2, alto - .3, zf + .15, 'madera', 0x7c5236); }
}
const puerta = (o, x, y, z, ry = 0, s = 1) => { o.en(x, y, z, ry, () => { o.pon('DoorFrame_Round_WoodDark'); o.pon('Door_1_Round', -.52, 0, -.02); o.caja(1.2, 2.2, .05, 0, 1.1, -.12, 'liso', 0x2a1f2c); }, s); };
/** Tumba lo que se modele de pie: su altura pasa a crecer hacia el público (+z). */
const tumbada = (o, x, y, z, fn) => { o.pila.push(o.pila.at(-1).clone().multiply(new THREE.Matrix4().makeRotationX(PI / 2).setPosition(x, y, z))); fn(); o.pila.pop(); };
const sacos = (o, x, z, n = 3) => { for (let i = 0; i < n; i++) saco(o, x + i * .72, z + (i % 2) * .35, .85 + (i % 2) * .1, .3 - i * .5); };
function empedrado(o, w = 46) { suelo(o, -w, w, -40, 14, 'piedra', 0xf6ead6, .2); }

export const ESCENAS = {
  rua: {
    zona: [-14.5, 14.5, -2.6, 4], inicio: [-1, 2.4], techo: 3.2,
    p: { pozo: [5.2, .8, -.6, .9], carro: [10.6, .8, 1, 1.3], tendedero: [8.6, 2.5, -3.2, 1.3], cartel: [-4.7, 1.7, -3.8, .7], taberna: [-.1, 1.3, -3.6, 1.2], plaza: [-14.3, 1, .5, 1], castillo: [14.3, 1, .5, 1], michi: [11.8, 5.2, -3.9, .5] },
    gatos: { urraca: { c: 'urraca', en: [-3.2, .2], talla: 1.05 }, pulgas: { c: 'pulgas', en: [2.6, 1.6], talla: .72 }, michi: { c: 'negro', en: [11.8, -3.75], y: 5.02, pose: 'sleep', talla: .7 } },
    monta(o, S) {
      empedrado(o); aguja(o, -8.6, 0, -34, .92); casa(o, -12.2, -14, PI / 2, { ancho: 8, pisos: 2, balcon: 2 }); casa(o, -1.6, -14.5, -PI / 2, { ancho: 8, pisos: 2, balcon: 1, tinte: 0xffe9c4 }); casa(o, -13, -23, PI / 2, { ancho: 8, pisos: 2 }); ciudad(o, -44, -16, -22); ciudad(o, 2, 44, -22); montes(o);
      casa(o, -12, -7, 0, { ancho: 6, pisos: 2, balcon: 1, tinte: 0xffe9c4 });
      casa(o, 0, -7, 0, { ancho: 8, pisos: 2, puerta: 9, balcon: 2, tinte: 0xfff2da, parra: true });
      arco(o, -.1, 0, -3.72, { w: 3.6, h: 2.95, luz: 2.2, imposta: 1.15, fondo: .5 }); o.caja(2.2, 2.4, .1, -.1, 1.2, -3.85, 'liso', 0x3a2430); S.brillo(-.1, 1.5, -3.5, 2.2, 0xffa040);
      o.viga([2.7, 3.35, -3.9], [2.7, 3.35, -2.5], .12); o.caja(.08, .9, .8, 2.7, 2.65, -2.9, 'madera', 0xb98a5c); for (let i = 0; i < 6; i++) o.bola(.11, 2.76, 2.9 - Math.floor(i / 2) * .16, -3.06 + (i % 2) * .22 + (i > 3 ? .1 : 0), 'liso', 0x6d3a8a);
      casa(o, 7.2, -7, 0, { ancho: 6, pisos: 2, puerta: 0, tinte: 0xffe0b0 }); casa(o, 13.4, -7, 0, { ancho: 6, pisos: 1, balcon: -1, tinte: 0xffeccc }); casa(o, -21, -3, PI / 2, { ancho: 8, pisos: 2, balcon: 1 }); casa(o, 22, -3, -PI / 2, { ancho: 8, pisos: 2, balcon: 2, tinte: 0xffe0b0 });
      // pozo
      o.cil(.85, .95, .9, 5.2, .45, -.6, 'piedra', ORO, 14); o.cil(.68, .68, .05, 5.2, .9, -.6, 'liso', 0x1d2438, 14); for (const s of [-1, 1]) o.viga([5.2 + s * .85, 0, -.6], [5.2 + s * .85, 2.3, -.6], .14); for (const s of [-1, 1]) o.caja(2.3, .1, .9, 5.2, 2.45, -.6 + s * .36, 'teja', 0xffc9a0, 0, s * .5); o.cil(.09, .09, 1.9, 5.2, 1.95, -.6, 'madera', 0x9a6a45, 14, 0, PI / 2); for (let i = 0; i < 7; i++) o.geo(new THREE.TorusGeometry(.105, .025, 6, 16).rotateY(PI / 2), 'liso', 0xd8b46c, new THREE.Matrix4().setPosition(5.0 + i * .05, 1.95, -.6)); o.viga([6.15, 1.95, -.6], [6.3, 1.65, -.45], .06); o.geo(new THREE.TorusGeometry(.8, .13, 8, 28).rotateX(PI / 2), 'liso', 0xe2cda2, new THREE.Matrix4().setPosition(5.2, .92, -.6)); S.bloque(5.2, -.6, 1.9, 1.9);
      S.si('pozoListo', (q) => { q.cil(.035, .035, 1.4, 5.2, 1.35, -.6, 'liso', 0xd8b46c, 6); q.pon('Rope_1', 6.2, .02, -.1, 0, .8); });
      // carro volcado
      o.pon('Prop_Wagon', 10.8, .95, 1.2, PI / 2 + .3, 1, null, 0, PI / 2 * .82); S.bloque(10.6, 1, 4, 1.8); S.si('!cuerdaCogida', (q) => q.pon('Rope_2', 9.3, .05, 2.2, .4, 1.1)); sacos(o, 11.8, 2.6, 2);
      // tendedero
      o.viga([6.9, 2.95, -3.2], [10.4, 2.95, -3.2], .04, 'liso', 0xd8b46c); for (const x of [6.9, 10.4]) o.viga([x, 2.95, -4], [x, 2.95, -3.1], .09); S.si('!traposCogidos', (q) => { tela(q, 7.6, 2.95, -3.2, .9, 1.3, 0xfffaf0); tela(q, 8.7, 2.95, -3.2, .8, 1.1, 0xf6ead4); tela(q, 9.7, 2.95, -3.2, .9, 1.4, 0xffd9cc); });
      for (const q of [-.4, .4]) o.viga([-4.7 + q, 0, -3.5], [-4.7 + q, 2.4, -3.5], .1); o.caja(.95, 1.2, .08, -4.7, 1.75, -3.45, 'madera', 0xb98a5c); o.caja(.72, .95, .04, -4.7, 1.75, -3.39, 'liso', 0xfbeecb); for (let i = 0; i < 5; i++) o.caja(.5, .035, .02, -4.7, 2.05 - i * .14, -3.36, 'liso', 0x5a4030);
      // puesto
      o.pon('Stall_Cart_Empty', -9.6, 0, -1.6, 0, 1.2); carpa(o, -9.6, 2.75, -1.5, 3, 1.7); o.pon('FarmCrate_Apple', -10.9, 0, -.2, .3); o.pon('Barrel_Apples', -8, 0, -1.6); o.pon('Vase_2', -7.4, 0, -2.4, 0, 1.2); S.bloque(-9.6, -1.4, 4, 1.6);
      tonel(o, 2.9, 0, -3.2, .85); o.pon('Barrel', 1.9, 0, -3.3); o.pon('Vase_4', 4, 0, -3.4, 0, 1.2); S.bloque(2.9, -3.1, 2.6, .8); escalera(o, 12.6, -3.7, 3, 0, .3); o.pon('Crate_Wooden', -13.6, 0, -2.9, .3, 1.1); o.pon('Lantern_Wall', -2.4, 2, -3.9);
      for (let i = 0; i < 14; i++) mata(o, -14 + i * 2.1, -3.7 + o.azar() * .2, .8); S.brillo(-2.4, 2.6, -2.9, 1.6, 0xffb050);
    },
  },

  taberna: {
    dentro: true, zona: [-7.2, 7.2, -2.7, 3.4], inicio: [-4, 2], techo: 2.4,
    p: { pizarra: [.6, 2.7, -4.1, .9], mesa: [-2.2, .9, 1, 1], barril: [5.2, .5, 1.4, .7], estante: [4.4, 2.6, -3.9, .9], vela: [-3.9, 1.1, -3.5, .5], chimenea: [-5.9, 1, -3.6, 1.1], cancion: [-2.4, 2.4, -4.1, .7], rua: [-7, 1.2, .8, 1], calado: [6.8, 1.2, -1.6, 1], michi: [2.9, .8, 3.3, .5] },
    gatos: { parda: { c: 'parda', en: [1.2, -2.75], y: .75, talla: 1.12, manda: [1.2, -1.2] }, michi: { c: 'blanco', en: [2.9, 3.3], y: .42, pose: 'sit', talla: .55 } },
    monta(o, S) {
      cuarto(o, -7.8, 7.8, -4.3, 4.6);
      // chimenea
      o.caja(2.6, 1.5, 1, -5.9, 2.3, -3.9, 'piedra', ORO); for (const s of [-1, 1]) o.caja(.5, 1.7, 1, -5.9 + s * 1.05, .85, -3.9, 'piedra', ORO); o.caja(3, .22, 1.3, -5.9, 1.62, -3.8, 'madera', 0x8a5c3c); o.caja(1.7, 1.6, .1, -5.9, .8, -4.2, 'liso', 0x241720); o.caja(1.8, 1.6, .8, -5.9, 3.8, -4, 'piedra', ORO); for (const [x, y, z, r] of [[-6.1, .13, -3.6, .1], [-5.7, .13, -3.75, -.12], [-5.9, .33, -3.66, .3]]) o.cil(.12, .13, 1.05, x, y, z, 'madera', 0x7a5236, 9, 0, PI / 2 + (y > .2 ? .12 : 0), r); S.fuego(-5.9, .16, -3.5, .74, 14); S.bloque(-5.9, -3.7, 3, 1.4);
      // barra
      o.caja(4.4, 1.1, .8, 1.4, .55, -1.9, 'madera', 0xb07a4e); o.caja(4.7, .12, 1, 1.4, 1.14, -1.9, 'madera', 0xd29c68); S.bloque(1.4, -2.4, 4.6, 1.9); o.caja(1.4, .7, .8, 1.2, .35, -2.8, 'madera', 0x8a5c3c); for (const [n, x] of [['Mug', -.4], ['Bottle_1', 3.2], ['Mug', 2.6], ['Table_Plate', .1]]) o.pon(n, x, 1.2, -1.8, x, 1.3);
      // pizarra
      o.caja(1.7, 1.15, .08, .6, 2.75, -4.18, 'madera', 0xb98a5c); o.caja(1.5, .95, .06, .6, 2.75, -4.13, 'liso', 0x2a3a38); S.si('!deudaBorrada', (q) => { for (let i = 0; i < 5; i++) q.caja(1.2 - (i % 3) * .2, .06, .02, .55 - (i % 3) * .08, 3.05 - i * .16, -4.08, 'liso', 0xf4ead6); });
      // estante y barril
      for (const y of [2.15, 3]) { o.caja(2.4, .1, .6, 4.4, y, -3.95, 'madera', 0xb07a4e); } for (const [n, x, y] of [['Bottle_1', 3.6, 3.05], ['SmallBottle', 4, 3.05], ['Vase_4', 5.2, 3.05], ['Pot_1', 3.7, 2.2], ['Bottle_1', 5.2, 2.2]]) o.pon(n, x, y, -3.9); S.si('!sardinaCogida', (q) => pez(q, 4.5, 2.32, -3.75, .9));
      S.si('!barrilMovido', (q) => q.pon('Barrel', 5.2, 0, 1.4, 0, 1.15)); S.si('barrilMovido', (q) => q.pon('Barrel', 4.4, 0, -3.2, 0, 1.15)); S.bloque(4.4, -3.3, 2.2, 1);
      // mesas
      for (const [x, z, r] of [[-2.2, 1, 0], [4.6, 3.8, .2]]) { o.pon('Table_Large', x, 0, z, r); S.bloque(x, z, 2.7, 1); for (const s of [-1, 1]) o.pon('Stool', x + s * .7, 0, z + .95 * (s > 0 ? -1 : 1)); } o.pon('Mug', -1.5, .82, .9); o.pon('Table_Plate', -2.9, .82, 1); S.si('!trapoCogido', (q) => q.caja(.55, .05, .4, -2.2, .85, 1.1, 'lona', 0xf4d6c4, .4)); S.si(['cap4', '!trapo2'], (q) => q.caja(.55, .05, .4, -2.2, .85, 1.1, 'lona', 0xf4d6c4, .4));
      o.pon('Crate_Wooden', -3.9, 0, -3.6, 0, .95); o.pon('CandleStick_Triple', -3.9, .72, -3.6, 0, 1.1); S.brillo(-3.9, 1.5, -3.4, 1.4, 0xffb050); S.bloque(-3.9, -3.6, .9, .9);
      o.caja(1.3, 1, .08, -2.4, 2.45, -4.18, 'madera', 0xc99a66); for (let i = 0; i < 5; i++) o.caja(.95, .05, .02, -2.4, 2.75 - i * .15, -4.12, 'liso', 0x4a2c22);
      puerta(o, -7.55, 0, .8, PI / 2, 1.1); puerta(o, 7.55, 0, -1.6, -PI / 2, 1.1); o.pon('Chandelier', -1, 3.5, -.6, 0, .95); S.brillo(-1, 3.9, -.6, 2.4, 0xffb050); S.lampara(0, 3, 1.4, 11);
      tonel(o, 6.3, 0, -3.6, .9); o.pon('Barrel_Holder', 2.9, 0, 3.3, PI / 2, .9); S.bloque(2.9, 3.3, 1.2, 1);
    },
  },

  calado: {
    dentro: true, cueva: true, zona: [-7, 7, -1.7, 3.2], inicio: [-4, 1], techo: 2.4,
    p: { toneles: [-1.9, 1.4, -3, 1.4], arco: [0, 4.1, -.6, .8], botellas: [5.6, .8, -1.9, .9], taberna: [-7, 1.2, -.4, 1], tunel: [1.8, 1.1, -3, 1.1], michi: [6.5, .5, 1.9, .5] },
    gatos: { michi: { c: 'crouton', ropa: '', en: [6.5, 1.9], pose: 'sit', talla: .65 } },
    monta(o, S) {
      suelo(o, -11, 11, -9, 9, 'piedra', 0xc79c78, .3); o.caja(20, 7, .6, 0, 3.5, -5, 'piedra', 0xd9a878); for (const s of [-1, 1]) o.caja(.6, 7, 14, s * 8.2, 3.5, 2, 'piedra', 0xd9a878);
      for (const z of [-4.3, -.6]) { arco(o, 0, 0, z, { w: 16.6, h: 7.4, luz: 13.4, imposta: .1, fondo: .7, tinte: 0xe8b884, dovelas: false }); }
      for (let i = 1; i < 12; i++) { const a = i * PI / 12; o.caja(1.98, .4, 9, Math.cos(a) * 7.4, -.6 + Math.sin(a) * 6.4, -1, 'piedra', 0xd9b494, 0, 0, a - PI / 2); }
      [-5.5, -1.9, 1.8, 5.4].forEach((x, i) => { const f = (q) => { tumbada(q, x, 1.5, -4.4, () => barrica(q, 1.3, 1.95)); q.caja(1.75, .2, .1, x, 1.2, -2.53, 'liso', 0x8a5428); q.cil(.07, .1, .34, x, .78, -2.4, 'liso', 0xd9a531, 16, PI / 2); q.cil(.045, .045, .16, x, .7, -2.28, 'liso', 0xd9a531, 12); q.caja(.24, .06, .06, x, .9, -2.32, 'liso', 0xb07d1c); q.caja(.95, .56, .06, x, 1.85, -2.53, 'liso', 0x6e4220); for (let k = 0; k <= i; k++) q.caja(.07, .36, .04, x + (k - i / 2) * .17, 1.85, -2.49, 'liso', 0xf4ead6); }; if (i === 2) S.si('!tunelAbierto', f); else f(o); for (const d of [-4, -2.85]) { o.caja(2.3, .26, .26, x, .13, d, 'madera', 0x9a6a45); for (const s of [-1, 1]) o.caja(.5, .3, .24, x + s * .85, .4, d, 'madera', 0xb07a4e, 0, 0, s * .6); } });
      S.si('tunelAbierto', (q) => { q.cil(1.25, 1.25, .1, 1.8, 1.45, -4.3, 'liso', 0x0f1626, 20, PI / 2); tumbada(q, 1.8, 1.5, -4.4, () => barrica(q, 1.3, 1.95, { tapas: false })); q.en(3.35, 1.08, -2.3, -.25, () => { testa(q, 1.05, new THREE.Matrix4()); q.geo(new THREE.TorusGeometry(1.05, .04, 6, 36), 'liso', 0x8a5428, new THREE.Matrix4()); }); }); S.brillo(1.8, 1.4, -3.9, 2.6, 0x7fb2ff, 'tunelAbierto');
      o.pon('Shelf_Small_Bottles', 5.6, 0, -2.1, 0, 1.2); o.pon('Bottle_1', 4.9, 0, -1.3); o.pon('Bottle_1', 5.3, .08, -1.1, .5, 1, null, PI / 2); S.bloque(5.6, -1.9, 1.8, .8); o.pon('Crate_Wooden', 6.6, 0, -1.2, .3); o.pon('Barrel', -6.8, 0, 2.2); o.pon('Barrel', -6.2, 0, 2.9);
      for (let i = 0; i < 5; i++) o.caja(.5, .3 * (i + 1), 1.8, -6.7 - i * .4, .15 * (i + 1), -.4, 'canto', ORO); puerta(o, -8, 1.4, -.4, PI / 2, 1);
      S.antorcha(-3.7, 2.6, -4); S.antorcha(3.6, 2.6, -4); S.lampara(-3.6, 2.6, -1.6, 14); S.lampara(3.6, 2.6, -1.6, 14);
    },
  },

  plaza: {
    zona: [-14.5, 14.5, -3, 4.2], inicio: [-11, 1], techo: 3.2,
    p: { horno: [-8.7, 1.1, -2.7, 1.3], pedestal: [.5, 1, .6, 1], redonda: [2, 5.2, -7, 1.6], fruta: [-4.2, 1.1, -2.7, 1], rua: [-14.3, 1, .8, 1], obra: [14.3, 1, .8, 1], palacio: [11.6, 1.2, -3.3, 1], michi: [-10.9, .7, -2.3, .5] },
    gatos: { raposo: { especie: 'fox', c: 'raposo', en: [5, .1], talla: 1.1 }, ovillos: [{ c: 'champi', ropa: '', en: [-3.7, 2.2], talla: .45 }, { c: 'negro', en: [-2.9, 2.8], talla: .45 }, { c: 'blanco', en: [-2.6, 1.9], talla: .45 }], michi: { c: 'baguette', ropa: '', en: [-10.9, -2.3], pose: 'sit', talla: .65 } },
    monta(o, S) {
      empedrado(o); montes(o); ciudad(o, -44, 44, -24); aguja(o, 20, 0, -26, 1.3);
      // la Redonda, en obras
      o.caja(13, 9, 5, 2, 4.5, -9.5, 'piedra', ORO); for (const s of [-1, 1]) o.caja(14, .4, 3.8, 2, 10.1, -9.5 + s * 1.6, 'teja', 0xffd2b8, 0, s * .5); arco(o, 2, 0, -6.8, { w: 5, h: 6.6, luz: 2.4, imposta: 2, fondo: .9 }); o.caja(2.4, 3.2, .1, 2, 1.6, -7, 'madera', 0x8a5c3c); o.cil(.95, .95, .2, 2, 5.4, -6.4, 'canto', 0xffecc4, 20, PI / 2); o.cil(.72, .72, .24, 2, 5.4, -6.38, 'cristal', 0xffffff, 32, PI / 2); for (let k = 0; k < 8; k++) o.caja(.07, .7, .1, 2 + Math.sin(k * PI / 4) * .4, 5.4 + Math.cos(k * PI / 4) * .4, -6.24, 'liso', 0xe8d2a4, 0, 0, -k * PI / 4); for (const [r, g] of [[.2, .05], [.74, .07], [.46, .03]]) o.geo(new THREE.TorusGeometry(r, g, 8, 32), 'liso', 0xe8d2a4, new THREE.Matrix4().setPosition(2, 5.4, -6.24)); for (const x of [-4.6, -2, 6, 8.6]) { o.caja(.9, 8, 1, x, 4, -6.8, 'canto', 0xffe6b4); o.cil(0, .6, 1.6, x, 8.8, -6.8, 'canto', 0xffe6b4, 4, 0, 0, PI / 4); } andamio(o, 5.8, 8, -6, 3, 1.3); torre(o, -7, -10, { a: 4, alto: 12, almenada: false, tejado: true });
      casa(o, -13.4, -7, 0, { ancho: 6, pisos: 2, tinte: 0xffe0b0 }); casa(o, 16.2, -8, 0, { ancho: 6, pisos: 2, balcon: 1 }); casa(o, -21.5, -3, PI / 2, { ancho: 8, pisos: 2, balcon: 1, tinte: 0xffe9c4 }); casa(o, 22, -4, -PI / 2, { ancho: 8, pisos: 2, balcon: 1 });
      // horno
      o.bola(1.5, -8.7, .9, -3.2, 'piedra', 0xf2b98a, .95, 2); o.cil(1.55, 1.7, 1, -8.7, .5, -3.2, 'piedra', ORO, 16); o.caja(.5, 2, .5, -8.7, 2.6, -3.6, 'ladrillo', 0xffc9a0); arco(o, -8.7, .4, -1.85, { w: 1.7, h: 1.5, luz: .9, imposta: .45, fondo: .5, dovelas: false, mat: 'canto' }); o.caja(.9, .95, .1, -8.7, .85, -1.98, 'liso', 0x241720); S.bloque(-8.7, -2.9, 3.4, 2.4); S.fuego(-8.7, .5, -1.95, .4, 8, 'hornoEncendido'); S.si('panHecho', (q) => pan(q, -7.6, 1, -1.8, 1)); sacos(o, -7, -2.6, 2);
      // puesto de Raposo
      o.pon('Stall_Empty', 6.6, 0, -1.2, 0, [1.8, 1.1, 1.2]); carpa(o, 6.6, 2.95, -1.2, 3.6, 1.8, 0x7a3a8a, 0xf6d76a); S.bloque(6.6, -1.5, 3.4, 1.7); o.pon('Chest_Wood', 8.6, 0, -1.9, -.3); o.pon('Coin_Pile', 7.2, 1.05, -.95); o.pon('Chalice', 6, 1.05, -.95); o.pon('Book_Stack_1', 5.4, 1.05, -1); o.pon('Vase_2', 8.9, 0, -.9, 0, 1.2); S.si('!harinaDada', (q) => sacos(q, 4, -1.8, 2));
      // pedestal
      o.caja(1.9, .3, 1.9, .5, .15, .6, 'canto', 0xffe6b4); o.caja(1.4, 1.1, 1.4, .5, .85, .6, 'canto', 0xffefcf); o.caja(1.7, .2, 1.7, .5, 1.45, .6, 'canto', 0xffe6b4); o.caja(.9, .4, .03, .5, .85, 1.32, 'liso', 0xc9973c); S.bloque(.5, .6, 1.9, 1.9);
      o.pon('Stall_Cart_Empty', -4.2, 0, -2.9, 0, 1.1); carpa(o, -4.2, 2.55, -2.8, 2.8, 1.6, 0x3f8a4a); S.bloque(-4.2, -2.8, 3, 1.4); o.pon('FarmCrate_Apple', -5.3, 0, -1.6, .2); o.pon('FarmCrate_Carrot', -3.2, 0, -1.7, -.2); S.si('!ovilloDado', (q) => { q.bola(.24, -3.2, .24, 2.4, 'liso', 0xd84a5a, 1, 2); for (let i = 0; i < 3; i++) q.geo(new THREE.TorusGeometry(.24, .02, 5, 16), 'liso', 0xb33448, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(i, i * 1.3, 0)).setPosition(-3.2, .24, 2.4)); });
      o.pon('Bench', -.5, 0, -2.6); arbol(o, 11, -1.8 - 4, 1.2); o.pon('Prop_Wagon', 12.2, 0, 2.4, 1.2); S.bloque(12.4, 2.4, 3.6, 1.8); for (let i = 0; i < 10; i++) mata(o, -13 + i * 2.8, -4 + o.azar() * .4, .8);
    },
  },

  obra: {
    zona: [-14.5, 14.5, -2.8, 4.2], inicio: [-11, 1], techo: 3.4,
    p: { grua: [3.4, 2.4, -2.6, 1.6], piedra: [7.6, .8, -.3, .9], pala: [-4.4, .8, -2.6, .7], cubo: [-2.6, .4, 2.4, .5], fragua: [-8.4, 1, -2.5, 1.2], palos: [-.6, 2.6, -3.6, 1.1], plaza: [-14.3, 1, .8, 1], muralla: [14.3, 1, .8, 1], michi: [-1.6, 5.4, -3.8, .5] },
    gatos: { argamasa: { c: 'argamasa', en: [-.6, .2], talla: 1.12 }, michi: { c: 'pulgas', en: [-1.6, -3.7], y: 4.86, pose: 'sit', talla: .65 } },
    monta(o, S) {
      suelo(o, -46, 46, -40, 14, 'cal', 0xe0c49c, .1); montes(o); ciudad(o, -44, -14, -24); ciudad(o, 20, 44, -26);
      // Santiago a medio hacer
      for (let i = 0; i < 4; i++) { const h = [11, 10, 8, 5.5][i], x = -6 + i * 5.4; if (i < 3) { arco(o, x, 0, -7, { w: 5.4, h, luz: 2.9, imposta: h * .45, fondo: 1.2, apuntado: true }); o.viga([x, h * .45, -6.9], [x, h * .74, -6.9], .16, 'canto', 0xffecc4); for (const q of [-.75, .75]) o.viga([x + q, 0, -6.9], [x + q, h * .55, -6.9], .16, 'canto', 0xffecc4); } else o.caja(5, h - 2, 1.2, x, (h - 2) / 2, -7, 'piedra', ORO); o.caja(1.3, h + .8, 2.4, x - 2.7, (h + .8) / 2, -6.6, 'canto', 0xffe6b4); o.cil(0, .85, 2, x - 2.7, h + 1.8, -6.6, 'canto', 0xffe6b4, 4, 0, 0, PI / 4); }
      o.caja(20, 7, 1, 0, 3.5, -13, 'piedra', 0xeac58c); andamio(o, -3.4, 1, -5, 3, 1.6); S.si('!palosCogidos', (q) => { for (let i = 0; i < 7; i++) q.caja(2.4, .11, .11, -.6, 2.52 + (i % 3) * .12, -3.9 + i * .08, 'madera', 0xc99a66, .1 * (i % 3)); }); escalera(o, 1.8, -3.6, 3, 0, .3);
      // grúa de rueda
      const gx = 3.4, gz = -2.9; for (const s of [-1, 1]) { o.viga([gx - 1.4, 0, gz + s * .8], [gx, 3, gz + s * .8], .22); o.viga([gx + 1.4, 0, gz + s * .8], [gx, 3, gz + s * .8], .22); } o.caja(3.4, .2, 2.1, gx, .1, gz, 'madera', 0x8a5c3c); S.gira('gruaLista', (q) => { rueda(q, 0, 0, 0, 1.45); rueda(q, 0, 0, -.35, 1.45); for (let i = 0; i < 16; i++) { const a = i * PI / 8; q.caja(.08, .3, .5, Math.cos(a) * 1.4, Math.sin(a) * 1.4, -.17, 'madera', 0xc99a66, 0, 0, a); } }, gx, 1.75, gz + 1.15); o.viga([gx - .6, 2.6, gz], [gx + 4.3, 6.4, gz + 1.6], .28); o.viga([gx, 3, gz], [gx + 2.4, 4.9, gz + 1], .16); S.bloque(gx, gz, 3.6, 2.6);
      const bloque = (y) => (q) => { q.caja(1.5, 1, 1.2, 7.6, y + .5, -1.3, 'canto', 0xffecc4); q.cil(.04, .04, 5.9 - y - 1, 7.6, (y + 1 + 5.9) / 2, -1.3, 'liso', 0xd8b46c, 6); }; S.si('!gruaLista', bloque(0)); S.si('gruaLista', bloque(2.6)); o.caja(1.6, .05, 1.3, 7.6, .02, -1.3, 'liso', 0x6a4530); S.si('!huesoCogido', (q) => hueso(q, 7.7, .12, -.62, .8)); S.bloque(7.6, -1.3, 1.6, 1.2);
      // fragua
      o.caja(2.2, .9, 1.4, -8.4, .45, -3, 'piedra', ORO); o.caja(1.7, .12, 1, -8.4, .92, -3, 'liso', 0x3a2020); S.fuego(-8.4, .95, -3, .65, 12); o.caja(1.9, 1.5, .4, -8.4, 1.6, -3.9, 'piedra', ORO); for (const [x, z] of [[-10.4, -3.9], [-6.4, -3.9], [-10.4, -1.3], [-6.4, -1.3]]) o.viga([x, 0, z], [x, 2.9, z], .2); o.caja(5, .14, 3.8, -8.4, 3.1, -2.6, 'teja', 0xffd2b8, 0, .16); o.pon('Anvil_Log', -6.9, 0, -2.2, .4); o.pon('Bucket_Wooden_1', -9.9, 0, -1.9); S.bloque(-8.4, -3, 4, 1.8);
      S.si('!palaCogida', (q) => pala(q, -4.4, 0, -2.8, 1)); S.si('!cuboCogido', (q) => q.pon('Bucket_Wooden_1', -2.6, 0, 2.4, 0, 1.2));
      for (const [x, z, r] of [[10.4, -2.4, .2], [11.4, -1.6, -.3], [10.8, -2.1, .5]]) o.caja(1.1, .7, .9, x, .35 + (r === .5 ? .7 : 0), z, 'canto', 0xffecc4, r); S.bloque(10.9, -2, 2.4, 1.8); o.pon('Prop_Wagon', 11.2, 0, 3.2, 1.8); S.bloque(11.2, 3.2, 4, 1.6); for (let i = 0; i < 4; i++) saco(o, 10.4 + (i % 2) * .8, 2.8 + Math.floor(i / 2) * .7, .7, .4 - i * .3, .72); o.pon('Workbench', -11.6, 0, -2.5, .1); S.bloque(-11.6, -2.5, 2, 1); muralla(o, 13, 34, -9, 5); torre(o, 17, -9, { a: 4.5, alto: 9 });
    },
  },

  palacio: {
    camara: [3, 13], zona: [-9.5, 11, -2.8, 4], inicio: [-7, 1.4], techo: 3.4,
    p: { campana: [5.6, 2, -.9, 1.3], bandeja: [2.9, 1, 1.4, .6], escritorio: [-1.4, 1, .2, 1], aguja: [1.4, 11.5, -33, 4], plaza: [-9.3, 1, 1, 1], michi: [9.5, .8, -2.6, .5] },
    gatos: { buho: { especie: 'owl', c: 'buho', ropa: '', en: [-1.4, -.95], y: .55, talla: 1.15, manda: [-.6, 1.6] }, michi: { c: 'garras', ropa: '', en: [9.5, -2.6], y: .62, pose: 'sleep', talla: .65 } },
    monta(o, S) {
      suelo(o, -46, 46, -40, 14, 'piedra', 0xf6ead6, .22); montes(o); ciudad(o, -44, -16, -22); ciudad(o, 20, 44, -24);
      o.caja(9, 8, 8, -10.5, 4, -11.5, 'piedra', ORO); o.caja(10, 6.5, 6, 11.6, 3.2, -10.5, 'piedra', ORO); for (const s of [-1, 1]) { o.caja(9.8, .4, 5, -10.5, 9, -11.5 + s * 2.1, 'teja', 0xffd2b8, 0, s * .45); o.caja(10.8, .4, 4, 11.6, 7.4, -10.5 + s * 1.7, 'teja', 0xffd2b8, 0, s * .45); }
      o.caja(8, 5.8, 7.5, 1.4, 2.9, -11, 'piedra', 0xffecc4); aguja(o, 1.4, 0, -36, 1); arco(o, 1.4, 0, -6.9, { w: 4.6, h: 6.2, luz: 2.2, imposta: 1.9, fondo: .8 }); o.caja(2.2, 3, .1, 1.4, 1.5, -7.1, 'madera', 0x8a5c3c); for (const x of [-9.5, -6.8, 9.4, 12.4]) arco(o, x, 0, -7.2, { w: 2.7, h: 4, luz: 1.8, imposta: 1.7, fondo: .6 }); o.caja(5.6, .4, 2.8, -8.1, 4.2, -6.4, 'teja', 0xffd2b8, 0, .3); o.caja(6, .4, 2.8, 11, 4.2, -6.4, 'teja', 0xffd2b8, 0, .3);
      // campana
      for (const s of [-1, 1]) { o.viga([5.6 + s * 1.5, 0, -1.5], [5.6 + s * 1.3, 3.5, -1], .26); o.viga([5.6 + s * 1.5, 0, -.5], [5.6 + s * 1.3, 3.5, -1], .26); } o.viga([3.9, 3.5, -1], [7.3, 3.5, -1], .3);
      const perfil = [[.16, 1.5], [.5, 1.42], [.62, 1.1], [.68, .6], [.85, .2], [1.05, 0], [.95, 0], [.6, .5]].map((q) => new THREE.Vector2(...q)); o.geo(new THREE.LatheGeometry(perfil, 48), 'lona', 0xd9983a, new THREE.Matrix4().setPosition(5.6, 1.75, -1)); for (const [r, y] of [[.93, .14], [.79, .33], [.65, .98], [.61, 1.12]]) o.geo(new THREE.TorusGeometry(r, .028, 8, 48).rotateX(PI / 2), 'liso', 0xf2c25a, new THREE.Matrix4().setPosition(5.6, 1.75 + y, -1)); o.caja(.3, .3, .3, 5.6, 3.3, -1, 'liso', 0xb87d28); for (const [w, h] of [[.08, .36], [.26, .08]]) o.caja(w, h, .06, 5.6, 2.42 + (w > .1 ? .06 : 0), -.31, 'liso', 0xf2c25a); S.bloque(5.6, -1, 3.4, 1.4); S.si('ruido', (q) => { q.bola(.26, 5.6, 1.5, -1, 'metal', 0x3a3c48, 1, 2); q.cil(.05, .05, 1.2, 5.6, 2.2, -1, 'metal', 0x6b6f7c, 6); });
      // escritorio
      o.pon('Table_Large', -1.4, 0, .1); S.bloque(-1.4, -.3, 2.8, 1.8); o.caja(1, .5, .7, -1.4, .25, -1, 'madera', 0x8a5c3c); o.pon('Book_Stack_1', -2.4, .82, .1, .4); o.pon('BookGroup_Medium_1', -2.6, .82, -.2); o.pon('CandleStick_Triple', -.35, .82, -.1); o.pon('Scroll_2', -1.7, .84, .35); S.si('!pergaminoCogido', (q) => q.pon('Scroll_1', -1, .84, .3, .3, 1.3)); S.brillo(-.35, 1.5, 0, 1.3, 0xffb050); o.pon('Bookcase_2', -4.6, 0, -2.6, .15); S.bloque(-4.6, -2.6, 1.8, .9); o.pon('BookStand', -3.4, 0, -2.3, .3);
      o.pon('Stool', 2.9, 0, 1.4, 0, 1.3); S.bloque(2.9, 1.4, .6, .6); S.si('!bandejaCogida', (q) => q.cil(.42, .36, .07, 2.9, .8, 1.4, 'metal', 0x857a66, 32).geo(new THREE.TorusGeometry(.41, .03, 8, 32).rotateX(PI / 2), 'liso', 0x9a8d74, new THREE.Matrix4().setPosition(2.9, .84, 1.4))); o.pon('Bench', 9.5, 0, -2.6, 0, 1.2); S.bloque(9.5, -2.6, 2, .8);
      for (const x of [-7.4, 8.4]) arbol(o, x, -4.6, 1, 0x3f7a3c, true); for (let i = 0; i < 10; i++) mata(o, -8 + i * 2, -4 + o.azar(), .9); flores(o, 3.2, .2, -5.8); flores(o, -.4, .2, -5.8);
    },
  },

  muralla: {
    zona: [-12.5, 10.5, -2.4, 3.2], inicio: [-10, 1], techo: 3,
    p: { farol: [-5, 1.9, -2.8, .7], canon: [4.6, 1, -1.9, 1.4], vista: [.4, 1.2, -3.2, 1.1], obra: [-12.3, 1, .8, 1], michi: [8.6, 1.35, -3.2, .5] },
    gatos: { garras: { c: 'garras', en: [-1.6, .4], talla: 1.1 }, michi: { c: 'blanco', en: [8.6, -3.1], y: 1.1, pose: 'sleep', talla: .7 } },
    monta(o, S) {
      suelo(o, -30, 30, -3.6, 12, 'piedra', 0xf8ead0, .25); o.caja(60, 1.1, .7, 0, .5, -3.3, 'piedra', ORO); for (let x = -28; x < 28; x += 2.3) if (Math.abs(x - .4) > 1.2) o.caja(1.35, 1, .7, x, 1.55, -3.3, 'canto', 0xffe6b4); o.caja(60, 12, 1, 0, -6.1, -3.6, 'piedra', ORO);
      suelo(o, -120, 120, -34, -4, 'hoja', 0xa9c25a, .1, -9); S.agua(-120, 120, -52, -32, -9); suelo(o, -120, 120, -130, -50, 'hoja', 0xb4c768, .1, -9); montes(o, -120, -9);
      o.en(0, -9, 0, 0, () => { for (let i = 0; i < 16; i++) tienda(o, -34 + (i % 8) * 8 + o.azar() * 3, -62 - Math.floor(i / 8) * 9, 2.4); puenteLejos(o, 44, 0, -42, PI / 2 - .25, 7, 1.1); canon(o, -6, 0, -56, -PI / 2, 2.4); for (let i = 0; i < 12; i++) arbol(o, -44 + i * 7.5, -29 - o.azar() * 2, 1.5, 0x6aa544, i % 2 === 0); });
      for (const x of [-18, 2, 20]) S.brillo(x, -6.5, -58, 5, 0xff9a40);
      torre(o, 12.4, -1.6, { a: 5, alto: 7.5 }); puerta(o, 12.4, 0, .95, 0, 1.2); torre(o, -17, -2, { a: 5, alto: 7.5 });
      canon(o, 4.6, 0, -1.6, PI / 2, .95); S.bloque(4.6, -1.8, 1.8, 2.6); for (let i = 0; i < 6; i++) if (i < 5) o.bola(.24, 6.4 + (i % 3) * .48 + (i > 2 ? .24 : 0), .24 + (i > 2 ? .4 : 0), -2.2, 'metal', 0x5a5e6c); S.si('!balaCogida', (q) => q.bola(.24, 6.9, .24, -1.7, 'metal', 0x5a5e6c)); S.bloque(6.9, -2.1, 1.6, .8);
      o.viga([-5, 0, -2.75], [-5, 2.6, -2.75], .14); o.viga([-5, 2.5, -2.75], [-4.4, 2.5, -2.75], .1); S.si('!farolCogido', (q) => farol(q, -4.4, 1.75, -2.75, 1));
      o.pon('WeaponStand', -8.6, 0, -2.3); S.bloque(-8.6, -2.4, 2, .8); o.pon('Crate_Wooden', 9.6, 0, -2.3, .2, 1.1); o.pon('Barrel', 8.9, 0, -1.4); S.bloque(9.2, -1.9, 1.6, 1.8); o.pon('Dummy', -10.6, 0, -2.4, .5); S.antorcha(-2.9, 1.5, -2.75, 'cap4'); for (const x of [-11.2, 2.6]) { o.viga([x, 0, -3], [x, 4.6, -3], .1); bandera(o, x + .05, 4.55, -3, 1.9, 1.3); }
    },
  },

  soto: {
    noche: true, zona: [-11.5, 11.5, -2.2, 4], inicio: [-8, 1.4], techo: 3,
    p: { barca: [2.4, .7, -3.4, 1.4], rio: [-2.2, .1, -4.6, 1.3], toneles: [6.6, .7, -2.5, 1.1], junco: [-6, .8, -3, 1], calado: [-10.6, 1, -1, 1.1], campamento: [11.3, 1, .8, 1], michi: [9.7, .6, -2.8, .5] },
    gatos: { fray: { c: 'fray', en: [.4, -.6], talla: 1.1, pose: 'sit' }, michi: { c: 'pulgas', en: [9.7, -2.6], giro: PI, pose: 'sit', talla: .6 }, _urraca: { c: 'urraca', en: [-4.6, 1.2], si: '!cap2', talla: 1.05 } },
    monta(o, S) {
      suelo(o, -40, 40, -3.4, 14, 'cal', 0x8a9a58, .1); for (let i = 0; i < 26; i++) o.bola(.7 + o.azar() * .5, -16 + i * 1.35, -.45, -3.4 + o.azar() * .5, 'canto', 0xc9ab80, .7); S.agua(-90, 90, -44, -3.2, -.35); suelo(o, -90, 90, -90, -42, 'hoja', 0x7a9a4c, .1, -.2); montes(o, -90, -1);
      puenteLejos(o, 26, -1.2, -34, -.5, 10, 1); for (let i = 0; i < 9; i++) tienda(o, -30 + i * 6.2, -48 - (i % 3) * 3, 2.2); for (let i = 0; i < 7; i++) S.brillo(-29 + i * 7, 1.4, -46, 3.6, 0xff9a40); for (let i = 0; i < 8; i++) arbol(o, -36 + i * 9, -43, 1.5, 0x4d8534, i % 2 === 0);
      S.luna(-14, 21, -80);
      // barca
      const s = new THREE.Shape(); s.moveTo(-1.9, 0); s.quadraticCurveTo(-1.2, .95, 0, .95); s.quadraticCurveTo(1.2, .95, 1.9, 0); s.quadraticCurveTo(1.2, -.95, 0, -.95); s.quadraticCurveTo(-1.2, -.95, -1.9, 0); const g = new THREE.ExtrudeGeometry(s, { depth: .55, bevelEnabled: false }); g.rotateX(-PI / 2); o.geo(g, 'madera', 0xb07a4e, new THREE.Matrix4().setPosition(2.4, -.1, -4)); const g2 = new THREE.ShapeGeometry(s); g2.rotateX(-PI / 2).scale(.86, 1, .8); o.geo(g2, 'liso', 0x5a3a2c, new THREE.Matrix4().setPosition(2.4, .47, -4)); for (const x of [1.7, 3.1]) o.caja(.3, .08, 1.5, x, .55, -4, 'madera', 0xd29c68); o.viga([1.2, .5, -3.4], [3.6, .75, -4.7], .08); o.viga([.75, .4, -4], [.75, 1.6, -4], .08); S.si(['luzRio', '!farolVuelto'], (q) => farol(q, .75, 1.45, -4, .9, true)); S.fuego(.75, 1.62, -4, .12, 14, ['luzRio', '!farolVuelto']); S.brillo(.75, 1.65, -3.9, 2.4, 0xffc060, ['luzRio', '!farolVuelto']); S.bloque(2.4, -3.6, 4, 1.4);
      S.si('vinoRio', (q) => { tonel(q, 5.9, -.1, -3, 1); tonel(q, 7.5, -.1, -2.7, 1, .5); q.pon('Barrel', 6.7, -.1, -3.9, 0, 1.2, null, 1.2); }); S.bloque(6.7, -2.9, 3, 1);
      for (let i = 0; i < 46; i++) { const x = (i < 26 ? -7.8 + o.azar() * 3.4 : 8.8 + o.azar() * 3.6), z = -3.3 + o.azar() * .9, h = 1.1 + o.azar() * .9; o.viga([x, 0, z], [x + (o.azar() - .5) * .3, h, z], .045, 'hoja', 0x7da548); if (i % 2) o.cil(.06, .06, .26, x, h, z, 'liso', 0x7a4a30, 6); } S.bloque(-6, -2.9, 3.2, 1); S.bloque(10.2, -2.9, 2.4, 1);
      // boca del túnel
      for (let i = 0; i < 12; i++) o.bola(1.1 + o.azar() * .8, -14 + o.azar() * 5, .5 + o.azar() * 2.2, -4.6 - o.azar() * 1.4, 'canto', 0xcfae7c, .9); arco(o, -10.8, 0, -2, { w: 3.4, h: 2.7, luz: 1.6, imposta: 1, fondo: .8, ry: .35 }); o.en(-10.8, 0, -2.1, .35, () => o.caja(1.7, 2, .1, 0, .95, -.1, 'liso', 0x120f1c)); S.bloque(-11.6, -2.6, 4, 1.4); o.pon('Rope_2', -.9, .02, -1.8); o.pon('FarmCrate_Empty', 1.7, 0, -1.4, .3); o.pon('Bag', -.6, 0, -1.2);
      for (const [x, z, k] of [[-13, 2, 1.3], [13.6, -1.6, 1.4], [15, 2, 1.2]]) arbol(o, x, z, k); for (let i = 0; i < 30; i++) mata(o, -14 + o.azar() * 28, -2.4 + o.azar() * 8, .9, 0x7aa548); S.lampara(-1, 2.6, 2.4, 9); S.brillos(26, [-13, 13], [.4, 3], [-5, 3], 0xd8f77a);
    },
  },

  campamento: {
    zona: [-14.5, 14.5, -2.8, 4.4], inicio: [-12, 1.4], techo: 3.2,
    p: { hoguera: [-5.6, .6, .6, .9], tendal: [-8.4, 1.6, -3.2, 1.2], marquesa: [5.2, 1.6, -2.7, 1.8], arsenal: [9.8, .6, -2.4, .9], carro: [11.8, 1.3, .6, 1.5], marmita: [-3.4, .8, -1.4, .7], soto: [-14.3, 1, .8, 1], tienda: [0, 1.4, -4, 1.3], michi: [7.2, .5, 3.6, .5] },
    gatos: { fromage: { c: 'fromage', en: [-7.8, 1.9], talla: 1.18 }, guardias: [{ c: 'baguette', en: [2.4, .9], talla: 1, giro: PI / 2 }, { c: 'crouton', en: [4.6, .9], talla: 1.05, giro: -PI / 2 }], michi: { c: 'blanco', en: [7.2, 3.6], pose: 'sleep', talla: .65 } },
    monta(o, S) {
      suelo(o, -60, 60, -30, 14, 'cal', 0xb4b878, .1); S.agua(-120, 120, -52, -29, -1.2); suelo(o, -120, 120, -100, -50, 'hoja', 0xa9b75a, .1, -1); montes(o, -110, -1);
      // Logroño al fondo
      o.en(-6, -1, -54, 0, () => { muralla(o, -40, 34, 0, 7, 2); ciudad(o, -38, 32, -8, 2); ciudad(o, -36, 30, -15, 5); aguja(o, 14, 3, -12, 1.35); torre(o, 34, 0, { a: 7, alto: 13 }); torre(o, -16, 0, { a: 5, alto: 11 }); }); puenteLejos(o, 36, -1.4, -38, PI / 2 - .3, 8, 1);
      for (const [x, z, r, c] of [[-13.5, -7, 2.2], [-6.4, -8, 2], [7, -9, 2.4], [13, -7.4, 2.2], [18.6, -5, 2.4], [-19, -4, 2.4], [-1, -16, 2.2], [11, -17, 2.2], [-11, -17, 2.2]]) tienda(o, x, z, r);
      tienda(o, 0, -6.6, 3, ROJO, 0xf8d77a, 2.2); o.caja(1.5, 2, .1, 0, 1, -3.45, 'liso', 0x2a1420); for (const s of [-1, 1]) { tela(o, s * .95, 2.1, -3.4, .7, 2.1, 0xf8d77a); S.antorcha(s * 1.7, 1.7, -3.2); o.viga([s * 1.7, 0, -3.2], [s * 1.7, 1.7, -3.2], .1); }
      S.fuego(-5.6, .12, .6, .8, 15); for (let i = 0; i < 7; i++) { const a = i * .9; o.viga([-5.6 + Math.cos(a) * .62, .06, .6 + Math.sin(a) * .5], [-5.6 - Math.cos(a) * .12, .5, .5 - Math.sin(a) * .1], .13, 'madera', i % 2 ? 0x7a5236 : 0x9a6a45); } for (let i = 0; i < 8; i++) o.bola(.24, -5.6 + Math.cos(i * .785) * .8, .12, .6 + Math.sin(i * .785) * .8, 'canto', 0xb8a088, .7); S.bloque(-5.6, .6, 1.8, 1.8); S.si('!carbonCogido', (q) => q.bola(.13, -4.7, .1, 1.2, 'liso', 0x24202c)); for (const [x, z, r] of [[-6.9, -.3, .7], [-4.3, -.4, -.7]]) o.cil(.22, .22, 1.4, x, .22, z, 'madera', 0x9a6a45, 8, 0, PI / 2, r);
      for (const s of [-.6, .6]) o.viga([-3.4 + s, 0, -1.6], [-3.4, 1.7, -1.6], .08); o.pon('Cauldron', -3.4, .25, -1.6, 0, 1.1); S.bloque(-3.4, -1.6, 1.3, 1);
      for (const x of [-10.2, -6.6]) o.viga([x, 0, -3.2], [x, 2.5, -3.2], .12); o.viga([-10.2, 2.4, -3.2], [-6.6, 2.4, -3.2], .04, 'liso', 0xd8b46c); for (const x of [-9.6, -8.1]) { prenda(o, x - .1, 2.38, -3.2, 'casaca', AZUL); } S.si('!boinaCogida', (q) => q.geo(new THREE.SphereGeometry(.32, 12, 8), 'liso', AZUL, new THREE.Matrix4().makeScale(1, .4, 1).setPosition(-7.1, 2.42, -3.15))); prenda(o, -8.9, 2.38, -3.2, 'calzas', CREMA); prenda(o, -7.45, 2.38, -3.2, 'calzas', CREMA); S.si('!botonCogido', (q) => q.bola(.08, -8.1, 1.9, -3.05, 'liso', 0xf2c23c)); S.bloque(-8.4, -3.2, 4, .5);
      canon(o, 5.8, 0, -2.9, PI, 1.75, 0xc4934a); S.bloque(5.6, -2.8, 6.4, 1.9); S.si('taponado', (q) => { q.bola(.62, 2.25, 2.35, -2.9, 'liso', 0xf0c487, .9, 2); q.bola(.4, 1.85, 2.6, -2.7, 'liso', 0xf6d49c, .9, 2); });
      S.si('!ruedaCogida', (q) => { q.en(3.5, .62, .9, 0, () => { q.geo(new THREE.TorusGeometry(.62, .07, 6, 20).rotateX(PI / 2), 'madera', 0xa87850); for (let k = 0; k < 4; k++) q.caja(1.2, .06, .1, 0, 0, 0, 'madera', 0xa87850, k * PI / 4); }); q.pon('Barrel', 3.5, 0, .9, 0, [.8, .62, .8]); q.caja(.13, .13, .13, 3.6, .76, 1, 'liso', 0xfffaf0, .4); }); S.bloque(3.5, .9, 1.3, 1);
      o.en(1.2, 0, 0, 0, () => { for (let i = 0; i < 9; i++) o.viga([7.8 + i * .2, .1 + (i % 3) * .12, -2.9 + (i % 2) * .7], [9.4 - i * .16, .3 + (i % 4) * .14, -2.4 - (i % 3) * .3], .07); o.pon('Shield_Wooden', 8.4, .35, -2, 0, 1, null, -1.1); o.pon('Sword_Bronze', 9, .4, -2.1, 1, 1, null, 1.5); }); S.bloque(9.8, -2.6, 2, 1); S.si('!palancaCogida', (q) => q.viga([9, .5, -1.9], [10.8, .7, -1.9], .09, 'madera', 0xd29c68));
      S.si('!vinoRio', (q) => { q.pon('Prop_Wagon', 11.8, .25, -.4, PI / 2, 1.15); for (let i = 0; i < 3; i++) q.pon('Barrel', 10.9 + i * .85, 1, -.2, 0, 1); q.caja(.4, .3, .4, 13.4, .15, .9, 'madera', 0xc99a66, .3); }); S.si(['carroRueda', '!vinoRio'], (q) => rueda(q, 11, .62, .95, .6)); S.bloque(12, 0, 4, 1.8, '!vinoRio'); S.si('vinoRio', (q) => { for (const d of [-.5, .5]) q.caja(9, .03, .2, 16, .02, d, 'liso', 0x8a7440, -.1); });
      for (let i = 0; i < 22; i++) mata(o, -15 + o.azar() * 30, -4.4 + o.azar() * 9, .8, 0x9aa548); for (const x of [-15.6, 15.8]) arbol(o, x, -3.4, 1.2);
    },
  },

  tienda: {
    dentro: true, zona: [-5.6, 5.6, -2, 3.2], inicio: [-3, 2], techo: 2.4,
    p: { mesa: [3.6, 1, -.8, 1.1], cama: [-1.2, .5, -2.4, 1.1], retrato: [.6, 2.8, -3.8, .9], campamento: [-5.4, 1.2, 1.2, 1], michi: [4.8, .8, -3, .5] },
    gatos: { brioche: { c: 'brioche', en: [-1.2, -2.3], y: .55, talla: 1.32, pose: 'sit', manda: [-1.2, -.4] }, michi: { c: 'blanco', en: [4.8, -3], y: .5, pose: 'sleep', talla: .7 } },
    monta(o, S) {
      suelo(o, -9, 9, -5, 9, 'liso', 0xa87a4c); for (let i = 0; i < 24; i++) { const a = -PI / 2 + (i - 11.5) * .165, c = i % 2 ? ROJO : 0xf8d77a, x = Math.cos(a) * 6.7, z = 2 + Math.sin(a) * 6; o.caja(1.14, 3.6, .08, x, 1.8, z, 'lona', c, -a - PI / 2); o.en(x, 3.5, z, -a - PI / 2, () => o.caja(1.14, 6, .06, 0, 1.6, 2.5, 'lona', c, 0, .98)); }
      o.geo(new THREE.CylinderGeometry(3.6, 3.6, .04, 72), 'liso', 0x7a2230, new THREE.Matrix4().makeScale(1.2, 1, .72).setPosition(0, .02, 1)); o.geo(new THREE.CylinderGeometry(3.1, 3.1, .05, 72), 'liso', 0xc93a2c, new THREE.Matrix4().makeScale(1.2, 1, .72).setPosition(0, .03, 1)); for (const [r, h, c] of [[2.75, .056, 0xf2c23c], [2.62, .062, 0xc93a2c], [1.45, .068, 0xf2c23c], [1.3, .074, 0x2f57b5]]) o.geo(new THREE.CylinderGeometry(r, r, h, 64), 'liso', c, new THREE.Matrix4().makeScale(1.2, 1, .72).setPosition(0, .035, 1)); for (let i = 0; i < 16; i++) { const a = i * PI / 8; o.geo(new THREE.SphereGeometry(.2, 12, 8), 'liso', i % 2 ? 0xf2c23c : 0xf8e8c8, new THREE.Matrix4().makeRotationY(-a).scale(new THREE.Vector3(1.5, .12, .7)).setPosition(Math.cos(a) * 2.05 * 1.2, .07, 1 + Math.sin(a) * 2.05 * .72)); } for (const [a, d] of [[0, -.18], [-.7, .32], [.7, -.32]]) o.geo(new THREE.SphereGeometry(.3, 16, 8), 'liso', 0xf2c23c, new THREE.Matrix4().makeRotationY(-a).scale(new THREE.Vector3(.5, .1, a ? 1 : 1.5)).setPosition(a ? -d * 1.2 : 0, .08, a ? 1 : .82)); o.caja(.8, .03, .12, 0, .085, 1.28, 'liso', 0xf2c23c);
      o.geo(new THREE.SphereGeometry(1.3, 20, 12), 'liso', 0x7a3a8a, new THREE.Matrix4().makeScale(1.1, .4, .75).setPosition(-1.2, .3, -2.5)); for (const s of [-1, 1]) { o.bola(.13, -1.2 + s * 1.4, .3, -2.4, 'liso', 0xf2c23c); o.bola(.5, -1.2 + s * .8, .75, -3.2, 'liso', 0xd84a7a, .8, 2); } S.bloque(-1.2, -2.4, 3, 1.5);
      o.pon('Table_Large', 3.6, 0, -.9); S.bloque(3.6, -.9, 2.9, 1.1); S.si('!planCogido', (q) => { q.caja(1.4, .02, .8, 3.5, .83, -.9, 'liso', 0xf6e3b4, .12); q.caja(.5, .02, .05, 3.4, .85, -.8, 'liso', ROJO, .4); q.caja(.4, .02, .05, 3.7, .85, -1, 'liso', AZUL, -.5); q.cil(.07, .1, .22, 4.4, .92, -.8, 'liso', ROJO, 8); }); o.pon('CandleStick', 2.5, .82, -1.1); S.brillo(2.5, 1.35, -1, 1.2, 0xffb050);
      o.caja(1.5, 1.8, .1, .6, 2.8, -3.65, 'liso', 0xd9a531); o.caja(1.25, 1.55, .06, .6, 2.8, -3.6, 'liso', 0x3a5a8a); o.bola(.32, .6, 2.95, -3.56, 'liso', 0xf3ddb4, 1, 2); for (const s of [-1, 1]) o.geo(new THREE.ConeGeometry(.13, .26, 4), 'liso', 0xf3ddb4, new THREE.Matrix4().setPosition(.6 + s * .2, 3.28, -3.5)); o.geo(new THREE.CylinderGeometry(.24, .42, .6, 12), 'liso', AZUL, new THREE.Matrix4().makeScale(1, 1, .3).setPosition(.6, 2.35, -3.55)); for (const s of [-1, 1]) { o.geo(new THREE.SphereGeometry(.06, 12, 8), 'liso', 0x24202c, new THREE.Matrix4().makeScale(.8, 1.1, .5).setPosition(.6 + s * .12, 2.98, -3.25)); o.geo(new THREE.SphereGeometry(.075, 12, 8), 'liso', 0xfff9ec, new THREE.Matrix4().makeScale(1, .75, .6).setPosition(.6 + s * .055, 2.83, -3.24)); o.bola(.045, .6 + s * .2, 2.42, -3.4, 'liso', 0xf2c23c); } o.bola(.035, .6, 2.88, -3.18, 'liso', 0xd8697a); o.cil(.2, .17, .1, .6, 3.27, -3.4, 'liso', 0xf2c23c, 20); for (let i = -2; i <= 2; i++) o.geo(new THREE.ConeGeometry(.05, .15, 8), 'liso', 0xf2c23c, new THREE.Matrix4().setPosition(.6 + i * .085, 3.38, -3.3));
      o.pon('Chest_Wood', -4.2, 0, -1.9, .6, 1.1); S.bloque(-4.2, -1.9, 1.5, 1); o.pon('Banner_2', 2.4, 0, -3.1, 0, 1.1); o.pon('Dummy', -3.4, 0, -3, .4); o.geo(new THREE.SphereGeometry(.7, 16, 10), 'liso', AZUL, new THREE.Matrix4().makeScale(1, .5, .8).setPosition(4.8, .3, -3)); o.cil(.09, .09, 7, 1.9, 3.5, -2.8, 'madera', 0x9a6a45, 8); o.caja(1.5, 2.6, .05, -6.45, 1.3, 1.2, 'liso', 0x26406a, PI / 2); S.brillo(-5.7, 1.2, 1.2, 2.4, 0x8fb8ff);
      S.lampara(0, 3, 1.6, 7); S.lampara(-1.4, 2.6, .2, 3);
    },
  },

  castillo: {
    noche: true, camara: [3, 13], zona: [-11, 11.5, -2.8, 4], inicio: [-8, 1.6], techo: 4,
    p: { cadena: [8.4, 2.4, -3.6, 1], foco: [.4, .8, .8, 1.1], muro: [.4, 4.6, -5.6, 2], arqueros: [-7.4, 1.2, -3.1, 1.2], rua: [-10.8, 1, .8, 1], puente: [8.4, .8, -3.4, 1.1], michi: [-3.8, .5, -3.4, .5] },
    gatos: { michi: { c: 'crouton', ropa: '', en: [-3.8, -3.2], pose: 'sit', talla: .6 } },
    monta(o, S) {
      suelo(o, -40, 40, -30, 14, 'piedra', 0xe6dac6, .22); o.caja(13, 10, 1.4, .4, 5, -6.5, 'cal', 0xffe9c4); almenas(o, -6, 7, 10, -6.4, 1.3); torre(o, -8.6, -7, { a: 5.4, alto: 13 }); torre(o, 13.6, -7, { a: 5, alto: 13 }); o.caja(5, 6, 1.6, 8.9 + .1, 6, -6, 'piedra', ORO); almenas(o, 6.8, 11.4, 9, -5.4, 1); arco(o, 8.4, 0, -4.9, { w: 5, h: 4.6, luz: 2.5, imposta: 1.7, fondo: 1.4 }); o.caja(2.5, 3.2, .1, 8.4, 1.6, -5.8, 'liso', 0x1a2036); for (let i = 0; i < 5; i++) o.caja(.12, 1.3, .12, 7.4 + i * .5, 2.7, -4.8, 'metal', 0x6b6f7c); for (const y of [2.4, 3]) o.caja(2.5, .1, .1, 8.4, y, -4.8, 'metal', 0x6b6f7c); S.si('!cadenaCogida', (q) => { for (let i = 0; i < 6; i++) q.geo(new THREE.TorusGeometry(.1, .03, 5, 10), 'metal', 0x9aa0b0, new THREE.Matrix4().makeRotationY(i % 2 * 1.57).setPosition(9.9, 2.9 - i * .17, -4.05)); }); S.antorcha(6.4, 2.2, -4.1); S.antorcha(10.5, 2.2, -4.1); muralla(o, -40, -11, -8, 7); muralla(o, 16, 40, -8, 7);
      o.caja(3, .4, 1.8, .4, .2, .8, 'madera', 0xc99a66); S.bloque(.4, .8, 3, 1.8); S.si(['focoLuz', '!cap5hecho'], (q) => farol(q, .2, .42, 1.1, 1.1, true)); S.brillo(.2, .8, 1.1, 2.4, 0xffc060, 'focoLuz'); S.si('focoEspejo', (q) => q.cil(.55, .55, .05, .2, .95, 1.6, 'metal', 0xf2f6ff, 20, PI / 2 - .1)); S.si('focoCasco', (q) => casco(q, 1.3, .62, .7, 1.4)); S.foco(.4, 4.6, -5.74, 5.8, 'focoLuz'); S.sombraGato(.4, .1, -5.6, 7.8, 'sombra');
      for (const x of [-8.4, -6.3]) { o.cil(.75, .75, .16, x, 1.3, -3.4, 'liso', 0xf4ead6, 20, PI / 2); o.cil(.5, .5, .18, x, 1.3, -3.39, 'liso', ROJO, 20, PI / 2); o.cil(.22, .22, .2, x, 1.3, -3.38, 'liso', 0xf2c23c, 16, PI / 2); for (const s of [-.4, .4]) o.viga([x + s, 0, -3.3], [x, 1.9, -3.6], .1); } for (let i = 0; i < 6; i++) o.viga([-9.4 + i * .8, .05 + (i % 2) * 1, -3], [-9.3 + i * .8, .5 + (i % 2) * 1.1, -3.7], .035); S.bloque(-7.4, -3.4, 4, .8);
      o.pon('WeaponStand', 4.6, 0, -4.6); o.pon('Barrel', -4.6, 0, -4.9); o.pon('Crate_Wooden', -5.3, 0, -4.3, .3); o.pon('Prop_Wagon', -10.2, 0, 4.4, 1.4); S.lampara(0, 3.4, 3.4, 10); S.luna(-26, 25, -80); montes(o, -100);
    },
  },

  puente: {
    noche: true, zona: [-9.5, 10.5, -1.6, 3.2], inicio: [-6, 1.2], techo: 3.6,
    p: { torre: [5.4, 4.2, -2.6, 1.6], rio: [1.8, .6, -2.6, 1.1], castillo: [-9.3, 1, .8, 1], michi: [-3.6, 1.3, -2.3, .5] },
    gatos: { urraca: { c: 'urraca', en: [-1, .3], talla: 1.05 }, pulgas: { c: 'pulgas', en: [2.2, 1.4], talla: .72 }, michi: { c: 'negro', en: [-3.6, -2.25], y: 1.12, pose: 'sit', talla: .6 } },
    monta(o, S) {
      suelo(o, -30, 30, -2.6, 8, 'piedra', 0xf0e0c4, .25); o.caja(60, 1.1, .5, 0, .55, -2.5, 'piedra', ORO); o.caja(60, .2, .7, 0, 1.1, -2.5, 'canto', 0xffe6b4); o.caja(60, 8, .5, 0, -4, -2.7, 'piedra', ORO); S.agua(-120, 120, -60, -2.8, -6);
      torre(o, 7.4, -4.2, { a: 5, alto: 10 }); torre(o, -13.6, -4.6, { a: 5, alto: 10 }); arco(o, 12.4, 0, .6, { w: 7, h: 7, luz: 3.4, imposta: 2.4, fondo: 1.6, ry: PI / 2 });
      // el muro del castillo, donde caerá la sombra
      o.caja(16, 17, 2, -3.4, 2.5, -24, 'cal', 0xffe9c4); almenas(o, -11.4, 4.6, 11, -23.4, 1.6); torre(o, -14, -25, { a: 6, alto: 22, y: -6 }); torre(o, 7.4, -25, { a: 6, alto: 22, y: -6 }); o.en(0, -6, 0, 0, () => { muralla(o, -70, -16, -27, 8); muralla(o, 10, 24, -27, 8); }); ciudad(o, -60, -18, -40, 0); aguja(o, -32, 0, -44, 1.3);
      suelo(o, 24, 120, -80, -10, 'hoja', 0x6f8a48, .1, -5.6); o.en(0, -5.6, 0, 0, () => { for (let i = 0; i < 9; i++) tienda(o, 28 + (i % 5) * 7, -22 - Math.floor(i / 5) * 8 - (i % 2) * 3, 2.2); }); for (let i = 0; i < 6; i++) S.brillo(28 + i * 6, -4, -20 - (i % 3) * 5, 3.4, 0xff9a40);
      S.foco(-3.4, 4, -22.9, 11, 'v3'); S.sombraGato(-3.2, -5.6, -22.9, 14.5, 'cap5hecho'); S.antorchas('v3'); for (const x of [-7, 4.2]) { o.viga([x, 0, -2.1], [x, 2.2, -2.1], .1); S.antorcha(x, 2.2, -2.1); } S.lampara(-1, 3.4, 3.4, 12); S.luna(17, 27, -90); montes(o, -110, -6);
      for (const x of [-8.6, 9]) { o.viga([x, 1, -2.5], [x, 5, -2.5], .1); bandera(o, x + .05, 4.95, -2.5, 1.9, 1.3); } tambor(o, 4, 0, -1.2, 1.1); S.bloque(4, -1.4, 1.2, .8);
    },
  },
};

// ───────── Objetos pequeños: sirven en el decorado y como iconos de la mochila ─────────
export function pez(o, x, y, z, s = 1, c = 0x9fb4c8) { o.en(x, y, z, 0, () => { const e = (r, a, b, d, X, Y, Z, t, rz = 0) => o.geo(new THREE.SphereGeometry(r, 20, 12), 'liso', t, new THREE.Matrix4().makeRotationZ(rz).scale(new THREE.Vector3(a, b, d)).setPosition(X, Y, Z)); e(.2, 1.6, .75, .45, 0, 0, 0, c); e(.19, 1.45, .5, .46, .01, -.045, .004, 0xf2f4f2); for (const q of [-1, 1]) e(.1, 1.5, .55, .25, -.39, q * .07, 0, c, q * -.65); e(.08, 1.6, .7, .3, -.02, .15, 0, c, -.25); e(.05, 1.4, .6, .4, .02, -.03, .09, c, -.5); e(.04, 1, 1, .5, .2, .03, .072, 0xffffff); e(.022, 1, 1, .6, .205, .03, .09, 0x1d1a24); }, s); }
export function pan(o, x, y, z, s = 1) { o.en(x, y, z, 0, () => { o.geo(new THREE.SphereGeometry(.3, 14, 8), 'liso', 0xd9924a, new THREE.Matrix4().makeScale(1.35, .62, .85)); for (const q of [-.18, 0, .18]) o.caja(.06, .05, .34, q, .17, 0, 'liso', 0xf6d49c, .5); }, s); }
export function hueso(o, x, y, z, s = 1) { o.en(x, y, z, .4, () => { o.cil(.055, .055, .55, 0, 0, 0, 'liso', 0xf6ecd0, 8, 0, PI / 2); for (const a of [-1, 1]) for (const b of [-1, 1]) o.bola(.085, a * .29, b * .06, 0, 'liso', 0xf6ecd0); }, s); }
export function pala(o, x, y, z, s = 1, ascua = false) { o.en(x, y, z, 0, () => { o.viga([0, .3, .15], [0, 1.5, -.1], .06, 'madera', 0xc99a66); o.caja(.36, .46, .05, 0, .2, .17, 'metal', 0x9aa3b2, 0, -.2); if (ascua) for (let i = 0; i < 6; i++) o.bola(.08, -.1 + (i % 3) * .1, .14 + Math.floor(i / 3) * .12, .24, 'luz', i % 2 ? 0xff8a2a : 0xffc04a); }, s); }
export function farol(o, x, y, z, s = 1, luz = false) { o.en(x, y, z, 0, () => { o.cil(.17, .2, .06, 0, .03, 0, 'metal', 0x6b6f7c, 8); o.cil(.13, .13, .32, 0, .22, 0, luz ? 'luz' : 'liso', luz ? 0xffd268 : 0x7f92a8, 8); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .78; o.cil(.018, .018, .34, Math.cos(a) * .16, .22, Math.sin(a) * .16, 'metal', 0x6b6f7c, 5); } o.cil(.03, .2, .16, 0, .47, 0, 'metal', 0x6b6f7c, 8); o.geo(new THREE.TorusGeometry(.08, .015, 5, 12), 'metal', 0x6b6f7c, new THREE.Matrix4().setPosition(0, .62, 0)); }, s); }
export function casco(o, x, y, z, s = 1) { o.en(x, y, z, 0, () => { const e = (r, a, b, d, X, Y, Z, t, rx = 0) => o.geo(new THREE.SphereGeometry(r, 24, 14), 'liso', t, new THREE.Matrix4().makeRotationX(rx).scale(new THREE.Vector3(a, b, d)).setPosition(X, Y, Z)); o.geo(new THREE.SphereGeometry(.26, 28, 14, 0, 6.3, 0, 1.6), 'liso', 0xaab4c4); o.cil(.27, .36, .05, 0, 0, 0, 'liso', 0x8790a3, 32); o.geo(new THREE.TorusGeometry(.27, .025, 8, 32).rotateX(PI / 2), 'liso', 0xd9a531, new THREE.Matrix4().setPosition(0, .04, 0)); o.geo(new THREE.TorusGeometry(.255, .03, 8, 24, PI).rotateY(PI / 2), 'liso', 0x8790a3); for (let i = 0; i < 6; i++) o.bola(.02, Math.sin(i * 1.05) * .27, .045, Math.cos(i * 1.05) * .27, 'liso', 0xfff0b0); o.cil(.035, .045, .08, 0, .29, .02, 'liso', 0xd9a531, 14); e(.12, .75, 1.5, .8, 0, .45, 0, ROJO, -.35); e(.11, .7, 1.3, .8, 0, .47, -.12, 0xe2583f, -.9); e(.09, .7, 1.3, .7, 0, .38, -.23, ROJO, -1.7); }, s); }
export function tambor(o, x, y, z, s = 1) { o.en(x, y, z, 0, () => { o.cil(.45, .45, .7, 0, .38, 0, 'liso', ROJO, 18); for (const h of [.06, .7]) o.cil(.48, .48, .08, 0, h, 0, 'liso', 0xf2c23c, 18); o.cil(.44, .44, .02, 0, .75, 0, 'liso', 0xfbf1dc, 18); for (let i = 0; i < 10; i++) { const a = i * .628, b = a + .314; o.viga([Math.cos(a) * .47, .1, Math.sin(a) * .47], [Math.cos(b) * .47, .66, Math.sin(b) * .47], .025, 'liso', 0xf6ecd8); } }, s); }
