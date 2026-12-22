// Caminos por el suelo de una escena: rejilla, búsqueda en anchura y atajos en línea recta.
export const CELDA = .4;

/** zona: { x0, x1, z0, z1 }; bloques: [x, z, ancho, fondo] (cajas con margen de medio gato). */
export function rejilla(zona, bloques, margen = .35) {
  const nx = Math.round((zona.x1 - zona.x0) / CELDA) + 1, nz = Math.round((zona.z1 - zona.z0) / CELDA) + 1, libre = new Uint8Array(nx * nz).fill(1);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = zona.x0 + i * CELDA, z = zona.z0 + j * CELDA;
    if (bloques.some(([bx, bz, w, d]) => Math.abs(x - bx) < w / 2 + margen && Math.abs(z - bz) < d / 2 + margen)) libre[j * nx + i] = 0;
  }
  const g = { ...zona, nx, nz, libre }; g.zona = mayorZona(g); return g;
}

const vecinos = (g, k) => {
  const i = k % g.nx, j = (k - i) / g.nx, v = [];
  if (i) v.push(k - 1); if (i < g.nx - 1) v.push(k + 1); if (j) v.push(k - g.nx); if (j < g.nz - 1) v.push(k + g.nx); return v;
};

/** Solo cuenta el trozo de suelo más grande: así nadie se queda en un rincón cerrado. */
function mayorZona(g) {
  const de = new Int32Array(g.libre.length).fill(-1); let mejor = -1, max = 0;
  for (let s = 0; s < de.length; s++) if (g.libre[s] && de[s] < 0) {
    const cola = [s]; de[s] = s; for (let q = 0; q < cola.length; q++) for (const v of vecinos(g, cola[q])) if (g.libre[v] && de[v] < 0) { de[v] = s; cola.push(v); }
    if (cola.length > max) { max = cola.length; mejor = s; }
  }
  return de.map((v) => (v === mejor && v >= 0 ? 1 : 0));
}

const punto = (g, k) => [g.x0 + (k % g.nx) * CELDA, g.z0 + Math.floor(k / g.nx) * CELDA];

export function cercana(g, x, z) {
  let m = 0, d = Infinity; for (let k = 0; k < g.zona.length; k++) if (g.zona[k]) { const [a, b] = punto(g, k), q = (a - x) ** 2 + (b - z) ** 2; if (q < d) { d = q; m = k; } }
  return m;
}

const recta = (g, a, b) => {
  const [ax, az] = punto(g, a), [bx, bz] = punto(g, b), n = Math.ceil(Math.hypot(bx - ax, bz - az) / (CELDA / 3));
  for (let i = 0; i <= n; i++) { const t = i / (n || 1), k = Math.round((az + (bz - az) * t - g.z0) / CELDA) * g.nx + Math.round((ax + (bx - ax) * t - g.x0) / CELDA); if (!g.zona[k]) return false; }
  return true;
};

/** Lista de puntos [x, z] hasta el sitio libre más cercano al destino. */
export function camino(g, x, z, dx, dz) {
  const s = cercana(g, x, z), f = cercana(g, dx, dz), de = new Int32Array(g.zona.length).fill(-1), cola = [s]; de[s] = s;
  for (let q = 0; q < cola.length && de[f] < 0; q++) for (const v of vecinos(g, cola[q])) if (g.zona[v] && de[v] < 0) { de[v] = cola[q]; cola.push(v); }
  const ks = [f]; while (ks[0] !== s) ks.unshift(de[ks[0]]);
  const r = [s]; for (let i = 0; i < ks.length - 1;) { let j = ks.length - 1; while (j > i + 1 && !recta(g, ks[i], ks[j])) j--; r.push(ks[j]); i = j; }
  return r.slice(1).map((k) => punto(g, k));
}
