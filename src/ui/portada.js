// «El Zarpazo»: la portada que se comparte.
import { FINALES } from '../datos/historia.js';
export function parte(c, t, ancho) { const r = ['']; for (const p of t.split(' ')) { const q = r.at(-1) ? `${r.at(-1)} ${p}` : p; if (c.measureText(q).width > ancho && r.at(-1)) r.push(p); else r[r.length - 1] = q; } return r; }
export async function portada(foto, { fin, minutos, michis }) {
  await Promise.all(['700 60px Alegreya', '400 60px "Pirata One"'].map((f) => document.fonts.load(f))); const F = FINALES[fin], l = document.createElement('canvas'); l.width = 1080; l.height = 1350; const c = l.getContext('2d'), T = '#241a1e';
  c.fillStyle = '#f3e8cd'; c.fillRect(0, 0, 1080, 1350); c.fillStyle = 'rgba(120,80,40,.05)'; for (let i = 0; i < 900; i++) c.fillRect((i * 7919) % 1080, (i * 104729) % 1350, 2 + i % 3, 1);
  c.fillStyle = T; c.textAlign = 'center'; c.font = '400 128px "Pirata One"'; c.fillText('El Zarpazo', 540, 128); c.fillRect(50, 152, 980, 4); c.fillRect(50, 192, 980, 1.5); c.font = '500 24px Alegreya'; c.textAlign = 'left'; c.fillText('Logroño, 11 de junio de 1521', 52, 182); c.textAlign = 'right'; c.fillText('Precio: una sardina', 1028, 182);
  c.textAlign = 'center'; let t = 86, ls; do { t -= 2; c.font = `800 ${t}px Alegreya`; ls = parte(c, F.titular, 980); } while (ls.length > 3 || (ls.length > 2 && t > 62)); let y = 212 + t * .8; for (const s of ls) { c.fillText(s, 540, y); y += t * .98; } y -= t * .5;
  c.font = 'italic 500 31px Alegreya'; for (const s of parte(c, F.entradilla, 940)) { c.fillText(s, 540, (y += 37)); } y += 24; const h = Math.min(620, 1350 - y - 270); c.drawImage(foto(980, Math.round(h)), 50, y, 980, h); c.strokeStyle = T; c.lineWidth = 3; c.strokeRect(50, y, 980, h); y += h + 34;
  c.font = 'italic 500 23px Alegreya'; c.fillText('Champi, en su pedestal. El tamaño de la estatua sigue en discusión.', 540, y); y += 18; c.fillRect(50, y, 980, 1.5); y += 34; c.textAlign = 'left'; c.font = '500 25px Alegreya';
  const cs = ['Cien gatos con antorchas, una campana y una sombra bastaron para que el francés levantara el sitio. El conde de Haro asegura que ya estaba llegando.', `El héroe tardó ${minutos < 1 ? 'menos de un minuto' : minutos === 1 ? 'un minuto' : `${minutos} minutos`} y encontró a ${michis} de los 12 michis escondidos. La Gata Parda recuerda que aún debe una silla.`]; cs.forEach((s, i) => parte(c, s, 470).forEach((q, k) => c.fillText(q, 52 + i * 508, y + k * 30)));
  c.fillRect(50, 1296, 980, 1.5); c.textAlign = 'center'; c.font = '700 26px Alegreya'; c.fillText(`Diploma concedido: ${F.tipo}`, 540, 1328); return l;
}
export async function comparte(l, fin) {
  const b = await new Promise((ok) => l.toBlob(ok, 'image/jpeg', .92)), f = new File([b], 'el-zarpazo.jpg', { type: 'image/jpeg' });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: 'El Zarpazo', text: `${FINALES[fin].titular}. ¿Y tú, cómo salvarías Logroño?` }); } catch (e) { if (e.name !== 'AbortError') throw e; } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
