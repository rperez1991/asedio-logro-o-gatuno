// Une la historia, el 3D y la interfaz.
import './ui/estilo.css';
import { DefaultLoadingManager } from 'three';
import * as A from './logica/aventura.js';
import * as H from './datos/historia.js';
import { Mundo } from './vista/mundo.js';
import * as sonido from './sonido.js';
import { portada, comparte } from './ui/portada.js';

const $ = (id) => document.getElementById(id), RUTA = import.meta.env.BASE_URL, CLAVE = 'michis1521', lamina = (n) => `url(${RUTA}laminas/${n}.webp)`;
const el = (t, p = {}, ...hs) => { const n = Object.assign(document.createElement(t), p); n.append(...hs); return n; };
const mundo = new Mundo($('lienzo')); let e = A.nuevo(), ms = 0, mano = null, ocupado = true, dichos = new Set(), turno = 0;

// ───────── Guardar ─────────
const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ e, ms })); } catch { /* sin sitio o en privado: se juega sin guardar */ } };
function guardada() { try { const g = JSON.parse(localStorage.getItem(CLAVE)); return g && H.LUGARES[g.e?.lugar] && ['mochila', 'marcas', 'visitados'].every((k) => Array.isArray(g.e[k])) && g.e.mochila.every((o) => H.OBJETOS[o]) ? g : null; } catch { return null; } }
setInterval(() => { if (!document.hidden && !$('barra').hidden && !$('capa').firstChild) ms += 1000; }, 1000);

// ───────── Hablar ─────────
let toca = null; const avanza = () => toca?.();
$('globo').onclick = avanza; $('globo').onkeydown = (v) => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); avanza(); } }; $('lienzo').addEventListener('pointerdown', (v) => { sonido.despierta(); if (toca) avanza(); else if (!ocupado) paseo(v); });
// Color del estandarte de cada uno; todos aguantan letra clara encima.
const COLOR = { champi: '#a8430f', urraca: '#2f5d7c', pulgas: '#5b5470', parda: '#6b4a2b', fray: '#5a4632', raposo: '#9c3412', buho: '#3f5a3a', argamasa: '#6a5a4a', garras: '#7a1f2b', fromage: '#2f57a5', brioche: '#27408b', guardias: '#2f57a5', ovillos: '#8a2f5c' };
let hablo = null; // quién habló el último, para que solo maúlle al tomar la palabra
async function habla(texto) {
  const ls = A.guion(texto); if (!ls.length) return; sonido.baja(true); document.body.classList.add('hablando'); $('habla').hidden = false; $('opciones').replaceChildren();
  for (const { quien, texto: t } of ls) {
    mundo.habla(quien); $('quien').textContent = quien === 'voz' ? '' : H.PERSONAJES[quien]; $('quien').style.setProperty('--tela', COLOR[quien] ?? ''); $('habla').className = quien === 'voz' ? 'voz escribe' : 'escribe'; $('globo').focus({ preventScroll: true });
    if (!sonido.narra(quien, t) && quien !== hablo) sonido.saluda(quien); hablo = quien;
    let i = 0, seguir; const fin = new Promise((ok) => { seguir = ok; }), completa = () => { clearInterval(r); $('frase').textContent = t; $('habla').classList.remove('escribe'); mundo.habla(quien === 'champi' ? 'champi' : quien); mundo.heroe.hablando = false; for (const g of Object.values(mundo.gatos)) g.hablando = false; toca = seguir; };
    const r = setInterval(() => { i += 1; $('frase').textContent = t.slice(0, i); if (i % 4 === 1) sonido.voz(quien); if (i >= t.length) completa(); }, 22); toca = completa; await fin; toca = null;
  }
}
const calla = () => { hablo = null; sonido.baja(false); $('habla').hidden = true; $('opciones').replaceChildren(); document.body.classList.remove('hablando'); mundo.habla(null); };
const elige = (textos, vistos = []) => new Promise((ok) => { $('habla').hidden = false; document.body.classList.add('hablando'); $('habla').classList.add('elige'); $('opciones').replaceChildren(...textos.map((t, i) => el('button', { type: 'button', textContent: t, className: vistos[i] ? 'visto' : '', onclick: () => { sonido.toque(); $('habla').classList.remove('elige'); $('opciones').replaceChildren(); ok(i); } }))); $('opciones').firstChild.focus({ preventScroll: true }); $('habla').scrollTop = 1e4; });

// ───────── Reglas ─────────
async function aplica(r) {
  await habla(r.di); const antes = e; e = A.aplica(e, { ...r, ir: undefined }); const nuevos = e.mochila.filter((o) => !antes.mochila.includes(o));
  if (e.mochila.join() !== antes.mochila.join() || e.marcas.length !== antes.marcas.length) { mundo.refresca(e); cosas(); puntos(); guarda(); } if (nuevos.length) hallazgo(nuevos); if (e.marcas.some((m) => m.startsWith('michi.') && !antes.marcas.includes(m))) sonido.ronroneo();
  if (r.elige) await aplica(r.elige[await elige(r.elige.map((o) => o[0]))][1]);
  if (r.fin) { calla(); await final(r.fin); return; } if (r.ir) await viaja(r.ir);
}
async function cierra(antes) { // lo que pasa solo: hitos y capítulos
  for (let h; (h = H.HITOS.find((x) => A.cumple(e, x.si) && !e.marcas.includes(x.marca)));) await aplica(h);
  calla(); for (const [m, n, t] of H.CAPITULOS) if (e.marcas.includes(m) && !antes.includes(m)) { await capitulo(m, n, t); mundo.escena(e.lugar, e); sonido.ambiente(e.lugar, mundo.hora); puntos(); }
}
async function hace(fn) { if (ocupado) return; ocupado = true; const antes = e.marcas; try { await fn(); await cierra(antes); } finally { ocupado = false; } }
const EVASIVAS = ['Eso no va con esto. Y yo no voy con ninguno de los dos.', 'He visto ideas mejores en perros.', 'Lo intento con la mirada. Nada.', 'No. Y que conste que he dudado.', 'Eso ya lo probó mi primo. Ahora es alfombra.', 'Suena bien en mi cabeza. Solo ahí.'];

async function usa(id) {
  const yo = ++turno, corto = id.split('.')[1], p = H.PUNTOS[id]; sonido.toque(); if (!await mundo.vePunto(corto) || yo !== turno) return;
  hace(async () => {
    const con = mano; if (con) { mano = null; cosas(); } const r = A.regla(e, p, con); // salga bien o mal, el objeto se suelta
    if (con && !r) { sonido.mal(); return aplica({ di: `champi: ${EVASIVAS[Math.floor(Math.random() * EVASIVAS.length)]}` }); }
    if (r && (r.da || con)) mundo.heroe.hace('attack', { una: true }); if (r) await aplica(r); mundo.heroe.hace('idle'); if (con || !p.temas) return;
    for (;;) { const ts = A.temas(e, p); if (!ts.length) return; mundo.habla(p.quien); mundo.busca(p.quien) && (mundo.busca(p.quien).hablando = false); const i = await elige([...ts.map((t) => t.p), 'Me voy, que tengo prisa.'], ts.map((t) => dichos.has(id + t.p))); if (i === ts.length) return; const t = ts[i]; dichos.add(id + t.p); await habla(`champi: ${t.p}`); await aplica(t); }
  });
}
async function viaja(l) {
  calla(); const de = e.lugar; sonido.puerta(de, l); await funde(1); e = A.aplica(e, { ir: l }); mundo.escena(l, e, de); sonido.ambiente(l, mundo.hora); $('sitio').textContent = H.LUGARES[l]; puntos(); guarda(); await funde(0);
  const r = A.alEntrar(e, H.ENTRADAS); if (r) await aplica(r);
}
const funde = (a) => new Promise((ok) => { const t0 = performance.now(), i = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 220); mundo.oscuro = a ? k : 1 - k; if (k === 1) { clearInterval(i); ok(); } }, 16); });

// ───────── Puntos sobre la escena ─────────
let botones = [];
function puntos() {
  const foco = document.activeElement?.dataset?.id; $('puntos').replaceChildren(...(botones = A.puntosDe(e, H.PUNTOS).map((id) => { const p = H.PUNTOS[id], b = el('button', { type: 'button', className: p.salida ? 'salida' : p.escondido ? 'escondido' : '', onclick: () => { if (ocupado) return; b.classList.add('tocado'); setTimeout(() => b.classList.remove('tocado'), 1200); usa(id); } }, el('span', { textContent: p.nombre })); if (p.escondido) b.setAttribute('aria-label', 'Algo peludo'); b.dataset.id = id; return b; }))); if (foco) botones.find((b) => b.dataset.id === foco)?.focus({ preventScroll: true });
}
mundo.alCuadro = () => {
  if (ocupado) return; const W = innerWidth, borde = [0, 0];
  for (const b of botones) {
    let [x, y, r, bien] = mundo.proyecta(b.dataset.id.split('.')[1]); const salida = b.classList.contains('salida'), d = salida ? 56 : Math.max(48, Math.min(170, r * 2)), lejos = x < 26 || x > W - 26;
    if (salida && lejos) { const l = x < 26 ? 0 : 1; x = l ? W - 30 : 30; y = innerHeight * (mundo.vertical ? .76 : .68) + borde[l]++ * 74; bien = true; } // las salidas que no se ven, en el borde
    b.style.cssText = `width:${d}px;height:${d}px;transform:translate(${(x - d / 2).toFixed(1)}px,${(y - d / 2).toFixed(1)}px);${!bien || (!salida && (x < -20 || x > W + 20)) ? 'display:none;' : ''}z-index:${salida ? 300 : Math.round(200 - d)}`;
    const a = (b.mitad ??= b.firstChild.offsetWidth / 2) + 6; if (!b.mitad) b.mitad = null; b.firstChild.style.marginLeft = `${Math.max(a - x, Math.min(0, W - a - x)) * (a - x > 0 || W - a - x < 0)}px`;
  }
};
function paseo(v) { const s = mundo.suelo(v.clientX, v.clientY); if (s) { turno++; mundo.ve(...s); } }

// ───────── Mochila ─────────
function cosas() {
  $('cosas').replaceChildren(...e.mochila.map((o) => { const b = el('button', { type: 'button', title: H.OBJETOS[o][0], onclick: () => coge(o) }, el('img', { src: mundo.icono(o), alt: H.OBJETOS[o][0] })); b.setAttribute('aria-pressed', mano === o); b.onpointerenter = (v) => { if (v.pointerType === 'mouse' && mano !== o) $('mano').textContent = mano ? `${H.OBJETOS[mano][0]} con ${H.OBJETOS[o][0].toLowerCase()}` : H.OBJETOS[o][0]; }; b.onpointerleave = rotulo; return b; })); rotulo();
}
function rotulo() { $('mano').textContent = mano ? `${H.OBJETOS[mano][0]}: ¿con qué?` : ''; }
function coge(o) {
  if (ocupado) return; sonido.tacto(o); if (!mano) { mano = o; return cosas(); }
  if (mano === o) { mano = null; cosas(); return hace(() => aplica({ di: `champi: ${H.OBJETOS[o][1]}` })); }
  const m = A.combina(e, H.MEZCLAS, mano, o); mano = null; cosas(); hace(() => aplica(m ?? { di: `champi: ${EVASIVAS[Math.floor(Math.random() * EVASIVAS.length)]}` }));
}
let quita; function hallazgo(os) { sonido.objeto(os); clearTimeout(quita); $('hallazgo').hidden = true; $('hallazgo').replaceChildren(...os.map((o) => el('img', { src: mundo.icono(o), alt: '' })), os.map((o) => H.OBJETOS[o][0]).join(' y ')); requestAnimationFrame(() => { $('hallazgo').hidden = false; }); quita = setTimeout(() => { $('hallazgo').hidden = true; }, 2600); }

// ───────── Pantallas ─────────
let escapa = null; // qué hace Escape en la pantalla abierta
const estandarte = (...hs) => el('div', { className: 'estandarte' }, el('div', { className: 'tela' }, ...hs));
const capa = (n) => { $('capa').replaceChildren(...(n ? [n] : [])); document.body.classList.toggle('tapado', !!n); $('barra').inert = $('mochila').inert = !!n; escapa = null; n?.querySelector('button')?.focus({ preventScroll: true }); };
const FONDO = { cap1: 'rua', cap2: 'santiago', cap3: 'valle', cap4: 'plano', cap5: 'ebro' };
const capitulo = (m, n, t) => new Promise((ok) => { sonido.estandarte(); const c = el('section', { className: 'pantalla carta', onclick: () => { capa(null); ok(); } }, estandarte(el('p', { textContent: `Capítulo ${n}` }), el('h2', { textContent: t }), el('div', { className: 'botones' }, el('button', { type: 'button', className: 'fuerte', textContent: 'Seguir' })))); c.style.backgroundImage = lamina(FONDO[m]); capa(c); });
const EN = { rua: [47, 37], taberna: [57, 45], calado: [57, 53], plaza: [41, 72], obra: [19, 38], palacio: [79, 40], muralla: [9, 60], soto: [34, 23], campamento: [11, 6], tienda: [25, 13], castillo: [90, 46], puente: [88, 20] };
const LADO = { soto: 'izq', palacio: 'izq', castillo: 'abajo', puente: 'izq', obra: 'abajo' }; // hacia dónde va el rótulo, para que no se pisen
const abre = (n, alSalir) => { ocupado = true; const sal = () => { capa(null); ocupado = false; }; capa(n(sal)); escapa = alSalir ?? sal; };
$('b-mapa').onclick = () => { if (ocupado) return; sonido.hoja(); abre((sal) => el('section', { className: 'pantalla', role: 'dialog', ariaLabel: 'Mapa' }, el('div', { className: 'hoja mapa' },
  el('header', {}, el('h2', { textContent: '¿Adónde vamos?' }), el('button', { type: 'button', className: 'fuerte', textContent: 'Volver', onclick: sal })),
  el('div', { className: 'plano' }, el('img', { src: `${RUTA}laminas/plano.webp`, alt: 'Plano de Logroño en 1521' }), el('div', { className: 'sitios' }, ...e.visitados.map((l) => { const aqui = l === e.lugar, b = el('button', { type: 'button', className: `${LADO[l] ?? ''}${aqui ? ' aqui' : ''}`, disabled: aqui, onclick: () => { sal(); turno++; hace(() => viaja(l)); } }, el('span', { textContent: H.LUGARES[l] })); b.style.cssText = `left:${EN[l][0]}%;top:${EN[l][1]}%`; if (aqui) b.setAttribute('aria-current', 'location'); return b; })))))); };
$('b-pausa').onclick = () => { if (ocupado) return; sonido.estandarte(); const cap = H.CAPITULOS.findLast(([c]) => e.marcas.includes(c)), michis = e.marcas.filter((x) => x.startsWith('michi.')).length;
  const mudo = el('button', { type: 'button', onclick: () => { sonido.despierta(); sonido.cambiaMudo(); pinta(); } }), musica = el('button', { type: 'button', onclick: () => { sonido.despierta(); sonido.cambiaMusica(); pinta(); } }), pinta = () => { mudo.textContent = sonido.estaMudo() ? 'Activar sonido' : 'Quitar sonido'; musica.textContent = sonido.sinMusicaYa() ? 'Activar música' : 'Quitar solo la música'; musica.hidden = sonido.estaMudo(); }; pinta();
  abre((sal) => el('section', { className: 'pantalla pausa', role: 'dialog', ariaLabel: 'Pausa' }, estandarte(el('h2', { textContent: 'Pausa' }), el('p', { textContent: `Capítulo ${cap[1]}: ${cap[2]}` }), el('p', { textContent: `${michis} de 12 michis encontrados` }), el('div', { className: 'botones' },
    el('button', { type: 'button', className: 'fuerte', textContent: 'Seguir jugando', onclick: sal }), mudo, musica, ...(document.fullscreenEnabled ? [el('button', { type: 'button', textContent: document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa', onclick: () => { sal(); (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); } })] : []),
    el('button', { type: 'button', textContent: 'Guardar y salir', onclick: () => { guarda(); location.reload(); } }))))); };
$('b-ojo').onclick = () => { const v = $('puntos').classList.toggle('todo'); $('b-ojo').setAttribute('aria-pressed', v); };
$('b-pista').onclick = () => hace(() => aplica({ di: `champi: ${A.pista(e, H.PISTAS)?.[1] ?? 'Ni yo sé qué hacer ahora. Y eso que soy yo.'}` }));
addEventListener('keydown', (v) => {
  if (v.key === 'Escape') { if (escapa) escapa(); else if (mano) { mano = null; cosas(); } else $('b-pausa').click(); }
  else if (/^[1-9]$/.test(v.key) && !v.repeat) $('opciones').children[v.key - 1]?.click();
});

async function final(fin) {
  await funde(1); mundo.epilogo(e); sonido.ambiente('plaza', 'dia'); sonido.musica('victoria', { luego: 'final' }); $('barra').hidden = $('mochila').hidden = true; $('puntos').replaceChildren(); botones = []; await funde(0); const michis = e.marcas.filter((m) => m.startsWith('michi.')).length;
  await habla('urraca: Logroño, 11 de junio de 1521. San Bernabé. El francés se ha ido.\nchampi: ¿Y la estatua?\nurraca: No hay presupuesto. Puedes subirte tú.\nchampi: ...Acepto.'); calla(); await new Promise((ok) => setTimeout(ok, 500));
  const l = await portada((w, h) => mundo.foto(w, h), { fin, minutos: Math.round(ms / 60000), michis }); const aviso = el('p', { role: 'status' });
  capa(el('section', { className: 'pantalla' }, el('div', { className: 'hoja final' }, el('img', { src: l.toDataURL('image/jpeg', .9), alt: `Portada de El Zarpazo: ${H.FINALES[fin].titular}` }), el('div', { className: 'lado' }, el('h2', { textContent: '¡Extra, extra!' }), el('div', { className: 'botones' }, el('button', { type: 'button', className: 'fuerte', textContent: 'Compartir la portada', onclick: () => comparte(l, fin).catch(() => { aviso.textContent = 'No se ha podido compartir. Mantén pulsada la imagen para guardarla.'; }) }), el('button', { type: 'button', textContent: 'Probar otro final', onclick: () => otroFinal() }), el('button', { type: 'button', textContent: 'Empezar de nuevo', onclick: () => empieza(null) })), aviso,
    el('h3', { textContent: 'Qué es verdad y qué es cuento' }), el('ul', {}, ...['Verdad: en junio de 1521 un ejército francés, mandado por André de Foix, señor de Asparros, puso sitio a Logroño.', 'Verdad: la ciudad aguantó hasta la llegada de los refuerzos del conde de Haro, y el sitio se levantó por San Bernabé, el 11 de junio.', 'Verdad: cada año se recuerda repartiendo pan, peces y vino.', 'Verdad: el puente tenía doce arcos y tres torres, con un castillo al pie, y las bodegas subterráneas se llaman calados.', 'Cuento: los gatos. Aunque nadie ha podido demostrar lo contrario.', 'Licencia: calles, edificios y obras están simplificados y acercados para poder jugar.'].map((t) => el('li', { textContent: t })))))));
}
const otroFinal = () => { e = { ...e, marcas: e.marcas.filter((m) => m !== 'fin') }; retoma(); };
function retoma() { capa(null); mundo.plano = null; $('barra').hidden = $('mochila').hidden = false; $('sitio').textContent = H.LUGARES[e.lugar]; mundo.escena(e.lugar, e); sonido.ambiente(e.lugar, mundo.hora); mano = null; cosas(); puntos(); guarda(); ocupado = false; }
async function empieza(g) {
  sonido.despierta(); dichos = new Set(); if (g) { ({ e, ms } = g); ms = Number(ms) || 0; e.marcas = e.marcas.filter((m) => m !== 'fin'); return retoma(); }
  e = A.nuevo(); ms = 0; await capitulo(...H.CAPITULOS[0]); e = { ...e, marcas: ['cap1'] }; retoma(); ocupado = true;
  await habla(`voz: Logroño, junio de 1521. El ejército francés rodea la ciudad. Hace falta un héroe.\nchampi: Mucha suerte con eso. Yo me iba.\nurraca: ¡Michu! ¿Adónde vas con tanta prisa?\nchampi: A... comprobar que la salida sigue en su sitio.`); calla(); ocupado = false;
}

const inicio = el('section', { className: 'pantalla titulo' }, estandarte(el('h1', { textContent: 'Michis 1521' }), el('p', { textContent: 'Los franceses asedian Logroño. Solo queda un héroe disponible, y ya se estaba yendo.' }), el('div', { className: 'botones' }, el('button', { type: 'button', className: 'fuerte', textContent: 'Cargando gatos...', disabled: true }), el('progress', { max: 1, value: 0, ariaLabel: 'Carga' }))));
DefaultLoadingManager.onProgress = (_, n, t) => { const p = inicio.querySelector('progress'); if (p) p.value = Math.max(p.value, n / t); };
inicio.style.backgroundImage = lamina('ebro'); capa(inicio); sonido.musica('titulo'); mundo.alPaso = sonido.paso;
for (const v of ['pointerdown', 'keydown']) addEventListener(v, () => sonido.despierta(), { once: true });
mundo.carga().then(() => { const g = guardada(); inicio.querySelector('.botones').replaceChildren(...(g ? [el('button', { type: 'button', className: 'fuerte', textContent: 'Continuar', onclick: () => empieza(g) })] : []), el('button', { type: 'button', className: g ? '' : 'fuerte', textContent: g ? 'Empezar de cero' : 'Empezar', onclick: () => empieza(null) })); })
  .catch((x) => { console.error(x); inicio.querySelector('.botones').replaceChildren(el('p', { textContent: 'No se ha podido cargar el 3D. Recarga la página o prueba con otro navegador.' })); });
// Para las pruebas automáticas.
if (import.meta.env.DEV) window.juego = { mundo, A, H, get e() { return e; }, set e(v) { e = v; }, retoma, get ocupado() { return ocupado; }, usa, coge, get mano() { return mano; } };
