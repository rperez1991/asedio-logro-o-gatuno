// Música por zonas, ambientes en bucle y efectos. Las grabaciones están en public/sonidos (ver LICENCIAS.txt); la campana, el búho, el tambor y el laúd se sintetizan.
const RUTA = `${import.meta.env.BASE_URL}sonidos/`, lee = (k) => { try { return localStorage.getItem(k) === '1'; } catch { return false; } }, pon = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch { /* en privado: no se recuerda */ } };
let c, sal, efectos, eco, mMusica, mAmbiente, mudo = lee('michis.mudo'), sinMusica = lee('michis.sinMusica'), bajo = false;

// ───────── Dónde suena qué ─────────
const MUSICA = { rua: 'mercado', plaza: 'mercado', obra: 'ciudad', palacio: 'ciudad', muralla: 'ciudad', taberna: 'taberna', calado: 'noche', soto: 'noche', campamento: 'campamento', tienda: 'general', castillo: 'noche', puente: 'batalla' };
const AMBIENTE = { rua: { pajaros: .5, gentio: .1 }, plaza: { gentio: .22, pajaros: .35 }, obra: { pajaros: .4, viento: .25 }, palacio: { pajaros: .55 }, muralla: { viento: .6, pajaros: .2 }, taberna: { pub: .35, fuego: .5 }, calado: { cueva: .8 }, soto: { rio: .4, grillos: .5 }, campamento: { fuego: .55, pajaros: .25 }, tienda: { viento: .2 }, castillo: { grillos: .4, viento: .3 }, puente: { rio: .4, viento: .3 } };
const LARGO = { pajaros: 27, grillos: 10, fuego: 26, pub: 30, cueva: 30, gentio: 24, rio: 30, viento: 5 }; // segundos de cada bucle: el archivo repite un poco de más
const DENTRO = ['taberna', 'calado', 'tienda'];

// ───────── Arranque: el navegador exige un toque ─────────
export function despierta() {
  if (c) { if (!document.hidden) c.resume(); return; }
  c = new (window.AudioContext ?? window.webkitAudioContext)(); const nudo = (v, a) => { const g = c.createGain(); g.gain.value = v; g.connect(a); return g; }, tope = c.createDynamicsCompressor(); tope.threshold.value = -10; tope.ratio.value = 6; tope.connect(c.destination);
  sal = nudo(mudo ? 0 : 1, tope); efectos = nudo(.8, sal); mMusica = nudo(sinMusica ? 0 : nivel(), sal); mAmbiente = nudo(.5, sal);
  const sala = c.createConvolver(), n = c.sampleRate * 2.2, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4; } sala.buffer = b; sala.connect(sal); eco = nudo(.05, sala); efectos.connect(eco);
  for (const p of platos) { p.g = nudo(0, mMusica); c.createMediaElementSource(p.a).connect(p.g); } // dos platos: uno se va mientras entra el otro
  ['toque', 'blando', 'paso0', 'paso1', 'paso2', 'paso3', 'paso4', 'paso5', 'miau1', 'miau2', 'miau4', 'miau6'].forEach(trae);
  aplicaMusica(); aplicaAmbiente();
}
document.addEventListener('visibilitychange', () => { if (!c) return; if (document.hidden) { platos.forEach((p) => p.a.pause()); c.suspend(); } else { c.resume(); suena(); } });
const nivel = () => (bajo ? .3 : .62), va = (g, v, t) => { const i = c.currentTime; g.gain.cancelScheduledValues(i); g.gain.setTargetAtTime(v, i, t); };
export const estaMudo = () => mudo, sinMusicaYa = () => sinMusica;
export function cambiaMudo() { mudo = !mudo; pon('michis.mudo', mudo); if (c) { va(sal, mudo ? 0 : 1, .05); suena(); } }
export function cambiaMusica() { sinMusica = !sinMusica; pon('michis.sinMusica', sinMusica); if (c) { va(mMusica, sinMusica ? 0 : nivel(), .15); suena(); } }
/** Baja la música mientras se habla. */
export function baja(v) { if (bajo === v) return; bajo = v; if (c && !sinMusica) va(mMusica, nivel(), .3); }

// ───────── Música ─────────
const platos = [0, 1].map(() => { const a = new Audio(); a.preload = 'none'; a.loop = true; return { a }; }); let plato = 0, tema = null, sonando = null, cambio;
const suena = () => { const p = platos[plato]; if (mudo || sinMusica || document.hidden || !sonando) platos.forEach((x) => x.a.pause()); else p.a.play().catch(() => { /* aún sin permiso o sin archivo: se juega en silencio */ }); };
export function musica(n, { luego } = {}) { tema = n; if (c) aplicaMusica(); platos[plato].a.loop = !luego; platos[plato].a.onended = luego ? () => musica(luego) : null; }
function aplicaMusica() {
  if (!tema || tema === sonando) return; const viejo = platos[plato]; viejo.a.onended = null; plato = 1 - plato; const p = platos[plato]; sonando = tema; p.a.src = `${RUTA}musica-${tema}.mp3`; p.a.loop = true;
  va(viejo.g, 0, .5); va(p.g, 1, .6); clearTimeout(cambio); cambio = setTimeout(() => viejo.a.pause(), 2500); suena();
}

// ───────── Grabaciones cortas y ambientes ─────────
const cintas = new Map();
const trae = (n) => { if (!cintas.has(n)) cintas.set(n, fetch(`${RUTA}${n}.mp3`).then((r) => { if (!r.ok) throw new Error(`${n}: ${r.status}`); return r.arrayBuffer(); }).then((b) => c.decodeAudioData(b)).catch((x) => { console.warn('Sonido no disponible:', x.message); return null; })); return cintas.get(n); };
async function pincha(n, { v = 1, tono = 1, t = 0, grave } = {}) {
  if (!c || mudo) return; const pedido = c.currentTime, b = await trae(n); if (!b || c.currentTime - pedido > 1.5) return; // si tarda en bajar, mejor callar que sonar a destiempo
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = tono; g.gain.value = v; let fin = g; if (grave) { fin = c.createBiquadFilter(); fin.type = 'lowpass'; fin.frequency.value = grave; g.connect(fin); } s.connect(g); fin.connect(efectos); s.start(c.currentTime + t);
}
let quiero = {}; const lechos = {};
async function aplicaAmbiente() {
  for (const [n, l] of Object.entries(lechos)) if (!quiero[n]) { delete lechos[n]; va(l.g, 0, .5); l.s?.stop(c.currentTime + 3); }
  for (const [n, v] of Object.entries(quiero)) {
    if (lechos[n]) { va(lechos[n].g, v, .6); continue; }
    const l = lechos[n] = { g: c.createGain() }; l.g.gain.value = 0; l.g.connect(mAmbiente); const b = await trae(`bucle-${n}`); if (!b || lechos[n] !== l) continue;
    l.s = c.createBufferSource(); Object.assign(l.s, { buffer: b, loop: true, loopStart: .1, loopEnd: .1 + LARGO[n] }); l.s.connect(l.g); l.s.start(0, .1); va(l.g, quiero[n] ?? 0, .8);
  }
}
let sitio = null;
export function ambiente(l, hora) {
  sitio = l; const noche = hora === 'noche'; quiero = { ...AMBIENTE[l] }; if (noche && quiero.pajaros) { delete quiero.pajaros; delete quiero.gentio; quiero.grillos = .45; }
  musica(noche && ['mercado', 'ciudad'].includes(MUSICA[l]) ? 'noche' : MUSICA[l]); if (c) { va(eco, l === 'calado' ? .5 : DENTRO.includes(l) ? .1 : .05, .2); aplicaAmbiente(); }
}

// ───────── Instrumentos sintetizados ─────────
function nota(f, d, { v = .2, tipo = 'sine', t = 0, a = f } = {}) { if (!c || mudo) return; const o = c.createOscillator(), g = c.createGain(), i = c.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, i); o.frequency.exponentialRampToValueAtTime(a, i + d); g.gain.setValueAtTime(.0001, i); g.gain.exponentialRampToValueAtTime(v, i + .008); g.gain.exponentialRampToValueAtTime(.0001, i + d); o.connect(g).connect(efectos); o.start(i); o.stop(i + d + .02); }
const cuerdas = new Map();
function laud(f, t = 0, v = .35) { // cuerda pulsada (Karplus-Strong)
  if (!c || mudo) return; if (!cuerdas.has(f)) { const R = c.sampleRate, n = Math.round(R / f), b = c.createBuffer(1, R * 1.6, R), d = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) d[i] = y += ((Math.random() * 2 - 1) - y) * .55; for (let i = n; i < d.length; i++) d[i] = (d[i - n] + d[i - n + 1]) * .4985; for (let i = 0; i < d.length; i++) d[i] *= 1 - i / d.length; cuerdas.set(f, b); }
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = cuerdas.get(f); g.gain.value = v; s.connect(g).connect(efectos); s.start(c.currentTime + t);
}
export const campana = (n = 1) => { for (let k = 0; k < n; k++) for (const [r, v, d] of [[.5, .2, 6], [1, .22, 4.5], [1.003, .1, 4.5], [1.19, .16, 3.4], [1.5, .07, 2.4], [2, .15, 2.6], [2.006, .06, 2.4], [2.67, .06, 1.5], [3.01, .05, 1.1], [4.17, .035, .7], [5.43, .025, .4]]) nota(174 * r, d, { v, t: k * 1.3 }); };
const tambor = () => { for (let i = 0; i < 14; i++) nota(120 + Math.random() * 25, .22, { v: .3 + i * .02, a: 48, t: i * .12 + (i % 2) * .03 }); };

// ───────── Voces ─────────
const VOZ = { champi: ['miau1', 1], urraca: ['miau2', .86], pulgas: ['miau5', 1.35], parda: ['miau4', .85], fray: ['miau4', .7], raposo: ['miau6', .72], argamasa: ['miau2', .7], garras: ['miau1', .68], fromage: ['miau6', .95], brioche: ['miau4', 1.05], guardias: ['miau6', 1.2], ovillos: ['miau5', 1.6] };
const TONO = { champi: 330, urraca: 245, pulgas: 560, parda: 260, fray: 190, raposo: 290, buho: 175, argamasa: 210, garras: 160, fromage: 235, brioche: 270, guardias: 300, ovillos: 620 };
/** Un maullido propio al tomar la palabra. */
export function saluda(q) { if (q === 'buho') { nota(330, .22, { v: .16, a: 300 }); nota(345, .5, { v: .2, a: 285, t: .3 }); } else if (VOZ[q]) pincha(VOZ[q][0], { v: .3, tono: VOZ[q][1] * (.95 + Math.random() * .1) }); }
/** El murmullo mientras sale el texto. */
export const voz = (q) => { const f = TONO[q]; if (f) nota(f * (.9 + Math.random() * .25), .08, { v: .035, tipo: 'triangle', a: f * (.8 + Math.random() * .35) }); };
export const maullido = () => { pincha('miau3', { v: 1.1, tono: .8 }); pincha('miau4', { v: 1, tono: .72, t: 1.7 }); };
export const ronroneo = () => pincha('ronroneo', { v: .7 });
/** Lo que cuenta el narrador se oye. */
export function narra(quien, t) {
  if (quien === 'voz' && t.includes('DOOO')) campana(Math.min(3, t.split('DOOO').length - 1)); else if (t.includes('MIAAA')) maullido(); else if (t.includes('dispara un bollo')) pincha('canon', { v: 1.1 }); else if (t.includes('llamas se encienden')) { pincha('llamarada', { v: .8 }); pincha('llamarada', { v: .7, tono: .8, t: .35 }); } else if (t.includes('Se oye la caballería')) tambor(); else return false; return true;
}

// ───────── Manos, puertas y pasos ─────────
const TACTO = { metal: ['llave', 'cascabel', 'pala', 'palaBrasa', 'farol', 'farolEncendido', 'boton', 'palanca', 'casco', 'sello'], cadena: ['cadena', 'badajo'], papel: ['certificado', 'plan', 'pergamino', 'carta', 'cartaSinSello'], tela: ['trapo', 'trapoMojado', 'trapos', 'boina', 'disfraz', 'cuerda', 'red', 'redRota', 'ovillo', 'harina'], cacharro: ['bandejaSucia', 'espejo', 'jarra', 'jarraVino', 'brea', 'tinta', 'manteca'], madera: ['cubo', 'cuboAgua', 'palos', 'antorchasSecas', 'antorchas', 'rueda', 'dados', 'reliquia', 'vela', 'velaEncendida'], piedra: ['bala', 'carbon', 'hollin', 'concha', 'hueso'] };
export const tacto = (o) => pincha(Object.keys(TACTO).find((k) => TACTO[k].includes(o)) ?? 'blando', { v: .55, tono: .95 + Math.random() * .1 });
export const objeto = (os) => { tacto(os[0]); [293.7, 370, 440, 587.3].forEach((f, i) => laud(f, .1 + i * .085, .3)); };
export const toque = () => pincha('toque', { v: .3, tono: 1.25 });
export const mal = () => { pincha('madera', { v: .35, tono: .7 }); laud(146.8, .02, .25); laud(155.6, .1, .22); };
export const hoja = () => pincha('papel', { v: .7 });
export const estandarte = () => { pincha('tela', { v: .8, tono: .8 }); [146.8, 220, 293.7].forEach((f, i) => laud(f, .12 + i * .05, .28)); };
export function puerta(de, a) { if (de === 'tienda' || a === 'tienda') pincha('tela', { v: .7, tono: .75 }); else if (DENTRO.includes(de) || DENTRO.includes(a)) { pincha('abre', { v: .55 }); pincha('cierra', { v: .5, t: .55 }); } }
let ultimo = 0; export const paso = (corre) => { ultimo = (ultimo + 1 + Math.floor(Math.random() * 5)) % 6; pincha(`paso${ultimo}`, { v: corre ? .2 : .13, tono: 1.35 + Math.random() * .2, grave: ['soto', 'campamento', 'tienda', 'obra'].includes(sitio) ? 900 : 3200 }); };
