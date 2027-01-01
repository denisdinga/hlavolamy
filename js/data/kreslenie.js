// Spoločné kreslenie vlastných obrázkov (tiene, skladačka…). Zvieratá sú z hladkých kriviek a majú prirodzené tvary
// (pripomienka 1. 1. 2027: „škaredé, neprirodzené“), nie poskladané z kruhov a trojuholníkov.
export const O = '#2B1F33';
const c1 = (v) => Math.round(v * 10) / 10;
/** Hladká krivka cez body „x,y x,y …“; bod s výkričníkom je ostrý roh. */
export function krivka(t, zavri = true) {
  const b = t.trim().split(/\s+/).map((q) => { const [x, y] = q.replace('!', '').split(',').map(Number); return { x, y, roh: q.endsWith('!') }; }), n = b.length;
  let d = `M${b[0].x} ${b[0].y}`;
  for (let i = 0; i < (zavri ? n : n - 1); i++) {
    const p = b[i], q = b[(i + 1) % n], a = p.roh || (!zavri && !i) ? p : b[(i - 1 + n) % n], z = q.roh || (!zavri && i === n - 2) ? q : b[(i + 2) % n];
    const f = 0.36 * Math.hypot(q.x - p.x, q.y - p.y), m = f / (Math.hypot(q.x - a.x, q.y - a.y) || 1), v = f / (Math.hypot(z.x - p.x, z.y - p.y) || 1);
    d += `C${c1(p.x + (q.x - a.x) * m)} ${c1(p.y + (q.y - a.y) * m)} ${c1(q.x - (z.x - p.x) * v)} ${c1(q.y - (z.y - p.y) * v)} ${q.x} ${q.y}`;
  }
  return d + (zavri ? 'Z' : '');
}
// Posledný údaj `w` je hrúbka obrysu: 0 = bez obrysu, nič = ako celá kresba.
const ob = (w) => (w === 0 ? ' stroke="none"' : w ? ` stroke-width="${w}"` : '');
export const p = (d, f, w) => `<path d="${d}" fill="${f}"${ob(w)}/>`;
export const s = (body, f, w) => p(krivka(body), f, w); // hladká plocha
export const h = (body, f) => s(body, f, 0); // svetlo, tieň alebo srsť vnútri, bez obrysu
export const c = (body, w = 2, f = '') => `<path d="${krivka(body, false)}" fill="none" stroke-width="${w}"${f ? ` stroke="${f}"` : ''}/>`; // hladká čiara
export const g = (farba, w, obsah) => `<g stroke="${farba}" stroke-width="${w}">${obsah}</g>`; // farba a hrúbka obrysu celého zvieraťa
export const k = (x, y, r, f, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${ob(w)}/>`;
export const e = (x, y, rx, ry, f, u = 0, w) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${u ? ` transform="rotate(${u} ${x} ${y})"` : ''}${ob(w)}/>`;
export const r = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
export const l = (d, w = 2.4, f = O) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}"/>`;
/** Hrubá čiara s obrysom: ucho hrnčeka, rám bicykla. */
export const rura = (d, w, f) => l(d, w + 4.8) + l(d, w, f);
export const oko = (x, y, m = 2.6) => k(x, y, m, '#1E120B', 0) + k(x - m * 0.32, y - m * 0.36, m * 0.36, '#fff', 0);
