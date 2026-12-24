// Typ úlohy: Nájdi rozdiel. Dole je tá istá tabuľka obrázkov, jeden sa zmenil; naň sa ťukne.
//
// Úrovne (tabuľka, obrázky): 1 2×2  2 2×3  3 3×3  4 3×3 zvieratá  5 3×4 zvieratá  6 4×4  7 4×4 zvieratá
//                            8 4×4, zmenil sa na podobný  9 3×4 obrázok otočený na druhú stranu  10 4×4 otočený
import { zobrazMriezku, jazyk } from '../memo-ui.js';
import { ROZNE, ZVIERATA, VECI, BOKOM, DVOJICE, emoji, nazov, platnyObrazok } from '../obrazky.js';
import { cele } from '../karta.js';

const UROVNE = [[2, 2], [2, 3], [3, 3], [3, 3], [3, 4], [4, 4], [4, 4], [4, 4], [3, 4], [4, 4]];
const T = {
  sk: { popis: 'Porovnaj obe skupiny. V druhej sa jeden obrázok zmenil, ťukni naň.', otoc: 'Porovnaj obe skupiny. V druhej sa jeden obrázok otočil na druhú stranu, ťukni naň.',
    nap: 'Porovnávaj po riadkoch, jeden obrázok za druhým.', zmena: 'Zmenil sa obrázok: {a} → {b}.', otocil: 'Otočil sa obrázok {a}.' },
  cs: { popis: 'Porovnej obě skupiny. Ve druhé se jeden obrázek změnil, ťukni na něj.', otoc: 'Porovnej obě skupiny. Ve druhé se jeden obrázek otočil na druhou stranu, ťukni na něj.',
    nap: 'Porovnávej po řádcích, jeden obrázek za druhým.', zmena: 'Změnil se obrázek: {a} → {b}.', otocil: 'Otočil se obrázek {a}.' },
  en: { popis: 'Compare the two groups. One picture in the second group has changed. Tap it.', otoc: 'Compare the two groups. One picture in the second group is facing the other way. Tap it.',
    nap: 'Compare them row by row, one picture at a time.', zmena: 'One picture changed: {a} → {b}.', otocil: 'The {a} is facing the other way.' },
};
const bunka = (i, j, zrkadlo) => `<span class="t-emoji${zrkadlo ? ' t-zrkadlo' : ''}" role="img" aria-label="${nazov(i, j)}">${emoji(i)}</span>`;
const tabulka = (pole, c, j, zrkadlo) => `<span class="rz-tab" style="--c:${c}">${pole.map((i, k) => `<span class="rz-b">${bunka(i, j, k === zrkadlo)}</span>`).join('')}</span>`;

export default {
  id: 'rozdiel',
  nazov: 'Nájdi rozdiel',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const [r, c] = UROVNE[u - 1];
    const n = r * c;
    const zmena = rng.cislo(0, n - 1);
    const otocit = u >= 9;
    let a, b;
    if (u === 8) { // podobné: meniaci sa obrázok má v dvojici „dvojníka“, ostatné sú iné
      const [x, y] = rng.zamiesaj(rng.vyber(DVOJICE));
      const ostatne = rng.zamiesaj([...new Set([...VECI, ...ROZNE, ...DVOJICE.map((d) => d[0])])].filter((i) => i !== x && i !== y)).slice(0, n - 1);
      a = [...ostatne.slice(0, zmena), x, ...ostatne.slice(zmena)];
      b = a.map((v, k) => (k === zmena ? y : v));
    } else {
      const sada = u <= 3 ? ROZNE : u === 4 || u === 5 || u === 7 ? ZVIERATA : u === 6 ? [...new Set([...ROZNE, ...VECI])] : BOKOM;
      const vyber = rng.zamiesaj(sada).slice(0, n + 1);
      a = vyber.slice(0, n);
      b = otocit ? [...a] : a.map((v, k) => (k === zmena ? vyber[n] : v));
    }
    const povodny = nazov(a[zmena], j), novy = nazov(b[zmena], j);
    return {
      zadanie: otocit ? T[j].otoc : T[j].popis,
      odpoved: zmena,
      odpovedText: otocit ? novy : `${povodny} → ${novy}`,
      napoveda: T[j].nap,
      vysvetlenie: (otocit ? T[j].otocil : T[j].zmena).replace('{a}', povodny).replace('{b}', novy),
      data: { r, c, a, b, otocit, j },
    };
  },

  over(uloha, vstup) { return vstup === uloha.odpoved; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { c, a, b, otocit, j } = uloha.data;
    return zobrazMriezku(kontajner, {
      popis: uloha.zadanie,
      zadanieHtml: `<div class="rz-hore">${tabulka(a, c, j, -1)}</div>`,
      bunky: b.map((i, k) => bunka(i, j, otocit && k === uloha.odpoved)),
      stlpce: c,
      spravna: uloha.odpoved,
      velkost: 'rozdiel',
    }, priOdpovedi);
  },

  popisOdpovede: (vstup, uloha) => nazov(uloha.data.b[vstup], uloha.data.j),
  obrazok: (uloha, vstupy) => ({ a: uloha.data.a, b: uloha.data.b, c: uloha.data.c, z: uloha.data.otocit, ok: uloha.odpoved, tl: vstupy.filter(Number.isInteger).slice(0, 4) }),
  nahlad(x) {
    const c = cele(x.c, 2, 4);
    const pole = (p) => Array.isArray(p) && p.length >= 4 && p.length <= 16 && p.every(platnyObrazok);
    if (!c || !pole(x.a) || !pole(x.b) || x.a.length !== x.b.length) return '';
    const ok = cele(x.ok, 0, x.a.length - 1);
    const stav = (k) => (k === ok ? 'ok' : Array.isArray(x.tl) && x.tl.includes(k) ? 'zle' : '');
    const dole = x.b.map((i, k) => `<span class="rz-b ${stav(k)}">${bunka(i, 'sk', x.z === true && k === ok)}</span>`).join('');
    return `<span class="nh-rz">${tabulka(x.a, c, 'sk', -1)}<span class="nh-sipka">→</span><span class="rz-tab" style="--c:${c}">${dole}</span></span>`;
  },
};
