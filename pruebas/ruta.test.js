import test from 'node:test'; import assert from 'node:assert/strict';
import { rejilla, camino, cercana } from '../src/logica/ruta.js';
const g = rejilla({ x0: -5, x1: 5, z0: -3, z1: 3 }, [[0, 0, 1, 4]]);
test('rodea los obstáculos y llega', () => {
  const c = camino(g, -4, 0, 4, 0), [x, z] = c.at(-1); assert.ok(Math.hypot(x - 4, z) < .4); assert.ok(c.length > 1);
  let a = [-4, 0]; for (const b of c) { for (let t = 0; t <= 1; t += .05) { const px = a[0] + (b[0] - a[0]) * t, pz = a[1] + (b[1] - a[1]) * t; assert.ok(!(Math.abs(px) < .5 && Math.abs(pz) < 2), 'atraviesa el muro'); } a = b; }
});
test('un destino tapado lleva al borde, y quedarse quieto no falla', () => {
  assert.ok(g.zona[cercana(g, 0, 0)]); const c = camino(g, -4, 0, 0, 0); assert.ok(Math.abs(c.at(-1)[0]) >= .5); assert.deepEqual(camino(g, -4, 0, -4, 0), []);
});
