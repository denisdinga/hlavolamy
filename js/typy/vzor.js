// Typ úlohy: Pokračuj vo vzore. Rad farebných tvarov sa opakuje podľa pravidla; čo patrí na otáznik?
//
// Úrovne: 1 AB  2 ABC  3 AAB  4 ABB  5 AABB  6 chýba v strede (po 4)  7 otáčajúca sa šípka
//         8 tvar po 2 a farba po 3  9 skupinky, ktoré rastú  10 tvar po 3, farba po 2, veľkosť po 2
//
// Rad stojí na každom displeji v jednom riadku: zalomený na 4 + 4 vyzeral ako tabuľka a opakovanie nebolo vidno (vnuk 2. 1. 2027).
// Vysvetlenie vymenuje, čo sa opakuje, a po odpovedi sa opakované kúsky striedavo podfarbia (data.blok).
import { zobrazMriezku, sDoplnenim, jazyk } from '../memo-ui.js';
import { cele, celePole } from '../karta.js';
import { hex, nazovFarby, rozneFarby } from '../farby-kresby.js';

// Prvok = [tvar, farba, malý, otočenie po 90°]. Číslo farby (ide aj do náhľadu výsledku, preto iba dopĺňať na konci) → farba z farby-kresby.js.
const FARBY = [2, 5, 7, 6, 3, 1, 4, 8];
const CESTY = ['M24 5a19 19 0 1 0 0 38a19 19 0 1 0 0-38Z', 'M9 9h30v30H9Z', 'M24 6L43 41H5Z',
  'M24 4l6 13 14 2-10 10 3 15-13-7-13 7 3-15L4 19l14-2Z', 'M24 3L43 24 24 45 5 24Z', 'M24 4L42 24H31v20H17V24H6Z'];
const TVARY = {
  sk: [['kruh', 0], ['štvorec', 0], ['trojuholník', 0], ['hviezda', 1], ['kosoštvorec', 0], ['šípka', 1]],
  cs: [['kruh', 0], ['čtverec', 0], ['trojúhelník', 0], ['hvězda', 1], ['kosočtverec', 0], ['šipka', 1]],
  en: [['circle', 0], ['square', 0], ['triangle', 0], ['star', 0], ['diamond', 0], ['arrow', 0]],
};
const SMERY = { sk: ['hore', 'doprava', 'dole', 'doľava'], cs: ['nahoru', 'doprava', 'dolů', 'doleva'], en: ['up', 'right', 'down', 'left'] };
const MALY = { sk: ['malý', 'malá'], cs: ['malý', 'malá'], en: ['small'] };
const T = {
  sk: { popis: 'Čo patrí na miesto s otáznikom?', opakuje: 'Nájdi kúsok, ktorý sa stále opakuje.', rastie: 'Skupinky sa postupne predlžujú. Spočítaj ich.',
    sipka: 'Šípka sa zakaždým otočí o štvrť kruhu.', dve: 'Sleduj zvlášť tvary a zvlášť farby.', vys: 'Stále sa opakuje: {k}. Preto tam patrí {p}.',
    vysRastie: 'Skupinky sú zakaždým o jeden dlhšie: 1, 2, 3. Preto tam patrí {p}.', vysSipka: 'Šípka sa zakaždým otočí o štvrť kruhu. Preto tam patrí {p}.', vysDve: 'Tvary sa striedajú: {t}. Farby idú dookola: {f}. Preto tam patrí {p}.',
    vysTri: 'Tvary idú dookola: {t}. Farby sa striedajú: {f}. Veľkosť po dvoch: veľké, veľké, malé, malé. Preto tam patrí {p}.' },
  cs: { popis: 'Co patří na místo s otazníkem?', opakuje: 'Najdi kousek, který se pořád opakuje.', rastie: 'Skupinky se postupně prodlužují. Spočítej je.',
    sipka: 'Šipka se pokaždé otočí o čtvrt kruhu.', dve: 'Sleduj zvlášť tvary a zvlášť barvy.', vys: 'Pořád se opakuje: {k}. Proto tam patří {p}.',
    vysRastie: 'Skupinky jsou pokaždé o jeden delší: 1, 2, 3. Proto tam patří {p}.', vysSipka: 'Šipka se pokaždé otočí o čtvrt kruhu. Proto tam patří {p}.', vysDve: 'Tvary se střídají: {t}. Barvy jdou dokola: {f}. Proto tam patří {p}.',
    vysTri: 'Tvary jdou dokola: {t}. Barvy se střídají: {f}. Velikost po dvou: velké, velké, malé, malé. Proto tam patří {p}.' },
  en: { popis: 'What goes where the question mark is?', opakuje: 'Find the part that keeps repeating.', rastie: 'The groups slowly get longer. Count them.',
    sipka: 'The arrow turns a quarter each time.', dve: 'Watch the shapes and the colours separately.', vys: 'This keeps repeating: {k}. So {p} goes there.',
    vysRastie: 'Each group is one longer: 1, 2, 3. So {p} goes there.', vysSipka: 'The arrow turns a quarter each time. So {p} goes there.', vysDve: 'The shapes take turns: {t}. The colours go round: {f}. So {p} goes there.',
    vysTri: 'The shapes go round: {t}. The colours take turns: {f}. The size goes big, big, small, small. So {p} goes there.' },
};

export function nazovPrvku([t, f, m, r], j) {
  const [meno, rod] = TVARY[j][t];
  const farba = rod || j === 'en' ? nazovFarby(FARBY[f], j) : nazovFarby(FARBY[f], j).replace(/á$/, 'ý'); // modrá šípka, modrý kruh
  const maly = m ? `${MALY[j][rod] ?? MALY[j][0]} ` : '';
  return t === 5 ? `${maly}${farba} ${meno} ${SMERY[j][r]}` : `${maly}${farba} ${meno}`;
}
export const prvokSvg = (p, j = 'sk') => {
  const [t, f, m, r] = p;
  const s = m ? 0.62 : 1;
  return `<svg class="t-svg vz" viewBox="0 0 48 48" role="img" aria-label="${nazovPrvku(p, j)}"><path d="${CESTY[t]}" fill="${hex(FARBY[f])}" stroke="#2B1F33" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke" transform="translate(24 24) rotate(${r * 90}) scale(${s}) translate(-24 -24)"/></svg>`;
};
const rovnaky = (a, b) => a.every((v, i) => v === b[i]);
const radHtml = (rad, j) => `<div class="vz-rad" style="--vz:${rad.length}">${rad.map((p) => (p ? `<span class="vz-p">${prvokSvg(p, j)}</span>` : '<span class="vz-p vz-otaznik">?</span>')).join('')}</div>`;

export default {
  id: 'vzor',
  nazov: 'Pokračuj vo vzore',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = rng.zamiesaj([0, 1, 2, 3, 4]);
    const f = rozneFarby(rng, 4).map((x) => FARBY.indexOf(x));
    const P = (i) => [t[i], f[i], 0, 0];
    let cely, chyba, blok, nap = T[j].opakuje, vys = T[j].vys;
    const mena = (prvky) => prvky.map((p) => nazovPrvku(p, j)).join(', ');
    const striedanie = (veta, tvarov, farieb) => veta.replace('{t}', t.slice(0, tvarov).map((i) => TVARY[j][i][0]).join(', '))
      .replace('{f}', f.slice(0, farieb).map((i) => nazovFarby(FARBY[i], j)).join(', '));
    const podla = (vzor, dlzka) => { // opakuje sa stále ten istý kúsok
      blok = Array.from({ length: dlzka }, (_, i) => Math.floor(i / vzor.length));
      vys = vys.replace('{k}', mena(vzor.map(P)));
      return Array.from({ length: dlzka }, (_, i) => P(vzor[i % vzor.length]));
    };
    if (u === 1) { cely = podla([0, 1], 7); }
    else if (u === 2) { cely = podla([0, 1, 2], 8); }
    else if (u === 3) { cely = podla([0, 0, 1], 8); }
    else if (u === 4) { cely = podla([0, 1, 1], 8); }
    else if (u === 5) { cely = podla([0, 0, 1, 1], 8); }
    else if (u === 6) { cely = podla([0, 1, 2, 3], 9); chyba = 5; }
    else if (u === 7) {
      const zac = rng.cislo(0, 3), smer = rng.vyber([1, 3]);
      cely = Array.from({ length: 7 }, (_, i) => [5, f[i % 2], 0, (zac + smer * i) % 4]); nap = T[j].sipka; vys = T[j].vysSipka;
    }
    else if (u === 8) { cely = Array.from({ length: 8 }, (_, i) => [t[i % 2], f[i % 3], 0, 0]); nap = T[j].dve; vys = striedanie(T[j].vysDve, 2, 3); }
    // chýba vnútri tretej skupinky a za ňou už začína ďalšia: na konci radu by sa dalo pokračovať aj inak
    else if (u === 9) { cely = [0, 1, 0, 1, 1, 0, 1, 1, 1, 0].map(P); blok = [0, 0, 1, 1, 1, 2, 2, 2, 2, 3]; chyba = 7; nap = T[j].rastie; vys = T[j].vysRastie; }
    else {
      cely = Array.from({ length: 10 }, (_, i) => [t[i % 3], f[i % 2], [0, 0, 1, 1][i % 4], 0]); nap = T[j].dve; vys = striedanie(T[j].vysTri, 3, 2);
    }
    chyba ??= cely.length - 1;
    const spravny = cely[chyba];
    const rad = cely.map((p, i) => (i === chyba ? null : p));
    // Nesprávne možnosti: ostatné prvky radu a „skoro správne“ (iná jedna vlastnosť).
    const kandidati = [...cely];
    for (const [a, hod] of [[0, t.concat(spravny[0])], [1, f], [2, [0, 1]], [3, [0, 1, 2, 3]]]) {
      if ((a === 3 && spravny[0] !== 5) || (a === 2 && u !== 10) || (a === 0 && spravny[0] === 5)) continue;
      for (const v of hod) kandidati.push(spravny.map((x, i) => (i === a ? v : x)));
    }
    const volby = [spravny];
    for (const k of rng.zamiesaj(kandidati)) {
      if (volby.length >= (u <= 5 ? 3 : 4)) break;
      if (!volby.some((x) => rovnaky(x, k))) volby.push(k);
    }
    const moznosti = rng.zamiesaj(volby);
    const ok = moznosti.findIndex((x) => rovnaky(x, spravny));
    return {
      zadanie: T[j].popis,
      odpoved: ok,
      odpovedText: nazovPrvku(spravny, j),
      napoveda: nap,
      vysvetlenie: vys.replace('{p}', nazovPrvku(spravny, j)),
      data: { rad, moznosti, j, ...(blok && { blok }) },
    };
  },

  over(uloha, vstup) { return vstup === uloha.odpoved; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { rad, moznosti, j, blok } = uloha.data;
    const ovl = sDoplnenim(kontajner, '.vz-otaznik', prvokSvg(moznosti[uloha.odpoved], j), zobrazMriezku(kontajner, {
      popis: uloha.zadanie, zadanieHtml: radHtml(rad, j), bunky: moznosti.map((p) => prvokSvg(p, j)),
      stlpce: moznosti.length, spravna: uloha.odpoved, velkost: 'vzor',
    }, priOdpovedi));
    // Po odpovedi (aj hneď správnej, pri ktorej je veta iba „Správne.“) vidno, ktoré prvky tvoria jeden kúsok.
    const kusky = () => blok && kontajner.querySelectorAll('.vz-p').forEach((e, i) => e.classList.toggle('vz-druhy', blok[i] % 2 === 1));
    return { ...ovl, spravne(veta) { ovl.spravne(veta); kusky(); }, ukazOdpoved(text, vysvetlenie) { ovl.ukazOdpoved(text, vysvetlenie); kusky(); } };
  },

  popisOdpovede: (vstup, uloha) => (uloha.data.moznosti[vstup] ? nazovPrvku(uloha.data.moznosti[vstup], uloha.data.j) : ''),
  obrazok: (uloha, vstupy) => ({ r: uloha.data.rad, m: uloha.data.moznosti, ok: uloha.odpoved, tl: vstupy.filter(Number.isInteger).slice(0, 4) }),
  nahlad(x) {
    const prvok = (p) => celePole(p, 0, 7, 4) && p.length === 4 && p[0] < TVARY.sk.length && cele(p[1], 0, FARBY.length - 1) !== null && cele(p[2], 0, 1) !== null && cele(p[3], 0, 3) !== null;
    if (!Array.isArray(x.r) || x.r.length > 10 || !x.r.every((p) => p === null || prvok(p)) || !Array.isArray(x.m) || x.m.length > 4 || !x.m.every(prvok)) return '';
    const ok = cele(x.ok, 0, x.m.length - 1);
    const stav = (k) => (k === ok ? 'ok' : Array.isArray(x.tl) && x.tl.includes(k) ? 'zle' : '');
    return `${radHtml(x.r, 'sk')}<div class="nh-volby">${x.m.map((p, k) => `<span class="nh-m ${stav(k)}">${prvokSvg(p)}<b>${{ ok: '✓', zle: '✗', '': '' }[stav(k)]}</b></span>`).join('')}</div>`;
  },
};
