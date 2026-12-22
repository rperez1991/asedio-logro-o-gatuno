// Motor de la aventura. Sin DOM ni 3D: se prueba con node.
// Una regla es { con?, si?, di?, da?, quita?, marca?, ir?, elige?, fin? }.
// Se aplica la primera regla del punto cuyo objeto y condiciones encajan.

export const nuevo = (lugar = 'rua') => ({ lugar, mochila: [], marcas: [], visitados: [lugar] });

const lista = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

/** Condiciones: 'marca', '!marca' o '#objeto' (lo llevas encima), también '!#objeto'. Con «|», basta una. */
export function cumple(e, si) {
  return lista(si).every((c) => {
    return c.split('|').some((d) => {
      const no = d[0] === '!'; const k = no ? d.slice(1) : d;
      return (k[0] === '#' ? e.mochila.includes(k.slice(1)) : e.marcas.includes(k)) !== no;
    });
  });
}

/** «quien: frase» por línea. */
export const guion = (t) => (t ?? '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
  const i = l.indexOf(':'); return { quien: l.slice(0, i), texto: l.slice(i + 1).trim() };
});

export const regla = (e, punto, objeto = null) => {
  const r = punto.reglas.filter((x) => cumple(e, x.si));
  return (objeto ? r.find((x) => lista(x.con).includes(objeto)) : r.find((x) => !x.con)) ?? null;
};

export function aplica(e, r) {
  const quita = [...lista(r.quita)], da = lista(r.da).filter((o) => !e.mochila.includes(o) || quita.includes(o));
  const lugar = r.ir ?? e.lugar;
  return {
    lugar,
    mochila: [...e.mochila.filter((o) => !quita.includes(o)), ...da],
    marcas: [...new Set([...e.marcas, ...lista(r.marca)])],
    visitados: [...new Set([...e.visitados, lugar])],
  };
}

export const combina = (e, mezclas, a, b) => mezclas.find((m) => cumple(e, m.si)
  && [...m.une].sort().join() === [a, b].sort().join() && e.mochila.includes(a) && e.mochila.includes(b)) ?? null;

export const puntosDe = (e, puntos) => Object.entries(puntos).filter(([id, p]) => id.startsWith(e.lugar + '.') && cumple(e, p.ver)).map(([id]) => id);

/** Temas de conversación disponibles de un personaje. */
export const temas = (e, punto) => (punto.temas ?? []).filter((t) => cumple(e, t.si));

/** Lo que pasa solo al llegar a un sitio. */
export const alEntrar = (e, entradas) => (entradas[e.lugar] ?? []).find((r) => cumple(e, r.si) && !lista(r.marca).every((m) => e.marcas.includes(m))) ?? null;

/** Primera pista sin resolver que ya se puede hacer. */
export const pista = (e, pistas) => pistas.find(([hecho, , si]) => !cumple(e, hecho) && cumple(e, si)) ?? null;
