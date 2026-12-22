// Todo el sonido se sintetiza: voces de gato, golpes, campana y una melodía de laúd.
let c, sal, musica, mudo = localStorage.getItem('michis.mudo') === '1';
const TONO = { champi: 330, urraca: 520, pulgas: 660, parda: 260, fray: 190, raposo: 300, buho: 170, argamasa: 210, garras: 150, fromage: 235, brioche: 140, guardias: 280, ovillos: 740 };
export function despierta() { if (c) { c.resume(); return; } c = new AudioContext(); sal = c.createGain(); sal.gain.value = mudo ? 0 : .5; sal.connect(c.destination); toca(); }
export const estaMudo = () => mudo;
export function cambiaMudo() { mudo = !mudo; localStorage.setItem('michis.mudo', mudo ? '1' : '0'); if (sal) sal.gain.value = mudo ? 0 : .5; return mudo; }
function nota(f, d, { v = .2, tipo = 'triangle', t = 0, a = f } = {}) { if (!c) return; const o = c.createOscillator(), g = c.createGain(), i = c.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, i); o.frequency.exponentialRampToValueAtTime(a, i + d); g.gain.setValueAtTime(.0001, i); g.gain.exponentialRampToValueAtTime(v, i + .012); g.gain.exponentialRampToValueAtTime(.0001, i + d); o.connect(g).connect(sal); o.start(i); o.stop(i + d + .02); }
export const voz = (q) => { const f = TONO[q]; if (f) nota(f * (.88 + Math.random() * .3), .07, { v: .07, tipo: 'sawtooth', a: f * (.8 + Math.random() * .5) }); };
export const objeto = () => [523, 659, 784, 1047].forEach((f, i) => nota(f, .22, { t: i * .07 }));
export const toque = () => nota(420, .06, { v: .08 });
export const mal = () => { nota(210, .16, { v: .12 }); nota(160, .2, { v: .12, t: .12 }); };
export const campana = () => { for (const [f, v, d] of [[110, .4, 3], [221, .25, 2.4], [277, .16, 1.8], [331, .12, 1.4], [447, .08, 1]]) nota(f, d, { v, tipo: 'sine' }); };
export const maullido = () => { nota(520, .5, { v: .2, tipo: 'sawtooth', a: 880 }); nota(880, .9, { v: .2, tipo: 'sawtooth', a: 380, t: .45 }); };
let noche = false; export const ambiente = (h) => { noche = h === 'noche' || h === 'cueva'; };
function toca() {
  const DIA = [0, 7, 12, 10, 7, 5, 3, 5, 7, -1, 3, 5, 0, -1, -2, 0, 3, 7, 10, 12, 14, 12, 10, 7, 5, 3, 2, -2, 0, -1, -1, -1], BAJO = [0, 0, -2, -2, -4, -4, -2, 0]; let i = 0;
  musica = setInterval(() => { if (mudo || document.hidden) return; const lento = noche ? 2 : 1; if (i % lento === 0) { const k = (i / lento) % DIA.length, n = DIA[k]; if (n !== -1) nota(293.7 * 2 ** ((n - (noche ? 12 : 0)) / 12), .55, { v: .045 }); if (k % 4 === 0) nota(146.8 * 2 ** (BAJO[k / 4] / 12) / 1, 1.1, { v: .06 }); } i++; }, 270);
}
