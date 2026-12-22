import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../src/logica/aventura.js';
import * as H from '../src/datos/historia.js';
import { jugadas, hace, resuelve } from './solucion.js';

test('la historia se puede terminar', () => {
  const pasos = [];
  const e = resuelve(A.nuevo(), (p) => pasos.push(p));
  assert.ok(e.marcas.includes('fin'), `atascado en ${e.lugar}: lleva ${e.mochila}; le falta ${H.PISTAS.find(([m]) => !e.marcas.includes(m))}`);
  assert.ok(e.marcas.filter((m) => m.startsWith('michi.')).length >= 11);
  console.log(`# ${pasos.length} pasos con efecto`);
});

test('juegues como juegues, nunca te quedas atascado', () => {
  let s = 1521; const azar = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  for (let partida = 0; partida < 12; partida++) {
    let e = A.nuevo();
    const largo = 100 + partida * 150;
    for (let i = 0; i < largo; i++) { const j = jugadas(e); e = hace(e, j[Math.floor(azar() * j.length)][1]); }
    const f = resuelve(e);
    assert.ok(f.marcas.includes('fin'), `partida ${partida}: mochila ${f.mochila}, falta ${H.PISTAS.find(([m]) => !f.marcas.includes(m))}`);
  }
});

test('siempre hay una pista mientras no acabe', () => {
  resuelve(A.nuevo(), (p, e) => assert.ok(A.pista(e, H.PISTAS), `sin pista antes de ${p}`));
});

test('los datos están completos', () => {
  const reglas = []; const mete = (r) => { reglas.push(r); r.elige?.forEach(([, x]) => mete(x)); };
  for (const p of Object.values(H.PUNTOS)) { p.reglas.forEach(mete); p.temas?.forEach(mete); if (p.quien) assert.ok(H.PERSONAJES[p.quien]); }
  [...H.MEZCLAS, ...H.HITOS, ...Object.values(H.ENTRADAS).flat()].forEach(mete);
  const marcas = new Set(reglas.flatMap((r) => [r.marca].flat())); let palabras = 0;
  for (const r of reglas) {
    for (const o of [r.con, r.da, r.quita].flat()) if (o) assert.ok(H.OBJETOS[o], `objeto ${o}`);
    if (r.ir) assert.ok(H.LUGARES[r.ir]);
    for (const c of [r.si].flat()) if (c) { const k = c.replace('!', ''); assert.ok(k[0] === '#' ? H.OBJETOS[k.slice(1)] : marcas.has(k) || k === 'pardaFuera', `condición ${c}`); }
    for (const { quien, texto } of A.guion(r.di)) { assert.ok(H.PERSONAJES[quien], `habla «${quien}»: ${texto}`); palabras += texto.split(/\s+/).length; }
  }
  for (const [m] of H.PISTAS) assert.ok(marcas.has(m), `pista ${m}`);
  console.log(`# ${palabras} palabras, ${reglas.length} reglas, ${Object.keys(H.PUNTOS).length} puntos`);
});
