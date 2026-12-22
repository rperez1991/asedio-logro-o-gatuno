// Resuelve la historia sin 3D. Lo usan las pruebas de node y el robot del navegador.
import * as A from '../src/logica/aventura.js';
import * as H from '../src/datos/historia.js';

// Todas las reglas finales a las que se puede llegar tocando una (abre los menús).
export const hojas = (r) => (r.elige ? r.elige.flatMap(([l, x]) => hojas(x).map((h) => ({ ...h, camino: [r, ...(h.camino ?? [])], elegido: [l, ...(h.elegido ?? [])] }))) : [r]);
const aplicaHoja = (e, h) => A.aplica((h.camino ?? []).reduce((s, r) => A.aplica(s, r), e), h);
const hitos = (e) => H.HITOS.reduce((s, h) => (A.cumple(s, h.si) ? A.aplica(s, h) : s), e);

export function jugadas(e) {
  const sal = [];
  for (const id of A.puntosDe(e, H.PUNTOS)) {
    const p = H.PUNTOS[id];
    for (const o of [null, ...e.mochila]) { const r = A.regla(e, p, o); if (r) for (const h of hojas(r)) sal.push([`${id}${o ? '+' + o : ''}`, h]); }
    for (const t of A.temas(e, p)) for (const h of hojas(t)) sal.push([`${id}?${t.p}`, h]);
  }
  for (let i = 0; i < e.mochila.length; i++) for (let j = i + 1; j < e.mochila.length; j++) {
    const m = A.combina(e, H.MEZCLAS, e.mochila[i], e.mochila[j]); if (m) sal.push([`${e.mochila[i]}&${e.mochila[j]}`, m]);
  }
  return sal;
}
export function hace(e, h) {
  let n = aplicaHoja(e, h);
  const en = A.alEntrar(n, H.ENTRADAS); if (en) n = A.aplica(n, en);
  return hitos(n);
}
const progreso = (e) => e.marcas.length;
const alcanzaTodo = (e) => { // lugares a los que se llega andando
  const vistos = new Map([[e.lugar, e]]);
  for (const [, x] of vistos) for (const [, h] of jugadas(x)) if (h.ir && !vistos.has(h.ir)) vistos.set(h.ir, hace(x, h));
  return [...vistos.values()];
};

/** Juega con avidez: en cada vuelta hace lo primero que cambia algo. */
export function resuelve(e, anota = () => {}) {
  for (let i = 0; i < 400 && !e.marcas.includes('fin'); i++) {
    let hecho = false;
    for (const x of alcanzaTodo(e)) {
      if (progreso(x) > progreso(e)) { e = x; hecho = true; break; }
      const j = jugadas(x).find(([, h]) => { const n = hace(x, h); return !h.ir && (progreso(n) > progreso(x) || (n.mochila.join() !== x.mochila.join())); });
      if (j) { anota(j[0], x, j[1]); e = hace(x, j[1]); hecho = true; break; }
    }
    if (!hecho) break;
  }
  return e;
}
