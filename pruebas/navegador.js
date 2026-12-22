// Robot que juega en el navegador pulsando los botones de verdad. En la consola, con `npm run jugar` abierto:
//   (await import('/pruebas/navegador.js')).juega()
import * as A from '../src/logica/aventura.js';
import * as H from '../src/datos/historia.js';
import { resuelve } from './solucion.js';
const q = (s) => document.querySelector(s), duerme = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function hasta(f, que, ms = 9000) { const t = performance.now(); for (;;) { const v = f(); if (v) return v; if (performance.now() - t > ms) throw new Error(`no llega: ${que}`); await duerme(8); } }
const visible = (n) => n && !n.closest('[hidden]') && getComputedStyle(n).visibility !== 'hidden' && n.getBoundingClientRect().width > 0;

export async function juega({ hasta: fin = Infinity, alPaso = () => {} } = {}) {
  const J = window.juego, M = J.mundo, avisos = new Set(), pasos = []; let k = 0;
  resuelve(A.nuevo(), (id, x, h) => pasos.push({ id, lugar: x.lugar, elegido: h.elegido ?? [] }));
  const ve = M.ve.bind(M); M.ve = (x, z) => { const p = ve(x, z); if (M.ruta.length) { const u = M.ruta.at(-1); M.heroe.obj.position.set(u[0] + .01, 0, u[1]); M.ruta = [u]; } return p; }; // anda por el camino de verdad, pero deprisa
  const atiende = async (elegido = []) => { // pasa los diálogos y elige lo previsto
    await hasta(() => { if (visible(q('.carta button'))) q('.carta button').click(); if (visible(q('#globo')) && !q('#opciones').firstChild) q('#globo').click(); const os = [...document.querySelectorAll('#opciones button')]; if (os.length) { const b = os.find((o) => o.textContent === elegido[0]); if (b) { elegido.shift(); b.click(); } else if (os.at(-1).textContent.startsWith('Me voy')) os.at(-1).click(); else throw new Error(`no está la opción «${elegido[0]}» entre ${os.map((o) => o.textContent)}`); } return !J.ocupado || visible(q('.final')); }, `fin del diálogo (${elegido})`, 40000);
  };
  const pulsa = async (id) => {
    const b = await hasta(() => q(`#puntos button[data-id="${id}"]`), `el punto ${id}`); await duerme(30);
    if (!visible(b)) { const c = id.split('.')[1], [x, , z] = M.D.p[c] ?? M.sitio(c); M.ve(x, z + 1); await hasta(() => visible(b), `ver ${id}`); }
    const r = b.getBoundingClientRect(); let tocable = false; for (const [a, d] of [[.5, .5], [.3, .5], [.7, .5], [.5, .25], [.5, .75]]) { const X = r.left + r.width * a, Y = r.top + r.height * d; if (document.elementFromPoint(X, Y)?.closest('button') === b) tocable = true; }
    if (!tocable) avisos.add(`tapado: ${id}`); const n = J.e; b.click(); await hasta(() => J.ocupado || J.e !== n, `responde ${id}`);
  };
  const cosa = (o) => { const b = [...document.querySelectorAll('#cosas button')].find((x) => x.title === H.OBJETOS[o][0]); if (!b) throw new Error(`no lleva ${o}`); b.click(); };
  const salidas = (l) => A.puntosDe(J.e, H.PUNTOS).filter((id) => H.PUNTOS[id].salida).map((id) => [id, H.PUNTOS[id].salida]);
  await atiende();
  for (const p of pasos) {
    if (k++ >= fin) break;
    if (J.e.lugar !== p.lugar) { // si hay puerta, por la puerta; si no, por el mapa
      const s = salidas().find(([, l]) => l === p.lugar); if (s) await pulsa(s[0]); else { q('#b-mapa').click(); const b = [...document.querySelectorAll('.sitios button')].find((x) => x.textContent === H.LUGARES[p.lugar]); if (b) b.click(); else { q('.hoja .fuerte').click(); const cola = [[J.e.lugar]], vistos = new Set([J.e.lugar]); let r; while (!r) { const c = cola.shift(); if (!c) throw new Error(`sin camino a ${p.lugar}`); for (const [id, x] of Object.entries(H.PUNTOS)) if (x.salida && id.startsWith(`${c.at(-1)}.`) && !vistos.has(x.salida)) { vistos.add(x.salida); const n = [...c, x.salida]; if (x.salida === p.lugar) r = n; cola.push(n); } } for (const l of r.slice(1)) { await pulsa(salidas().find(([, d]) => d === l)[0]); await atiende(); } } }
      await atiende(); if (J.e.lugar !== p.lugar) throw new Error(`en ${J.e.lugar}, esperaba ${p.lugar}`);
    }
    await alPaso(k, p); const el = [...p.elegido]; let m;
    if (p.id.includes('&')) { p.id.split('&').forEach(cosa); } else if ((m = p.id.match(/^([^+?]+)\+(.+)$/))) { cosa(m[2]); await pulsa(m[1]); } else if (p.id.includes('?')) { const i = p.id.indexOf('?'); el.unshift(p.id.slice(i + 1)); await pulsa(p.id.slice(0, i)); } else await pulsa(p.id);
    await atiende(el); if (visible(q('.final'))) break;
  }
  return { pasos: k, fin: J.e.marcas.includes('fin') || visible(q('.final')), capitulos: J.e.marcas.filter((x) => /^cap\d$/.test(x)), michis: J.e.marcas.filter((x) => x.startsWith('michi.')).length, avisos: [...avisos] };
}
