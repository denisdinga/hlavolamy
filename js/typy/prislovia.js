// Typ úlohy: Doplň príslovie. Slovenské príslovia, výber z možností.
// Zoznam a nesprávne konce sú ručne v ../data/prislovia.js.
//
// Úrovne:
//  1–2  veľmi známe, 3 možnosti            6–7  aj menej známe, 4 možnosti
//  3    známe, 3 možnosti                  8–10 opačne: k známemu koncu vyber správny začiatok (4 možnosti)
//  4–5  známe, 4 možnosti
// Výber príslovia: podľa poradového čísla dňa (kontext.den), takže sa dlho neopakuje. Bez kontextu náhodne.

import { PRISLOVIA } from '../data/prislovia.js';
import { vytvorRng } from '../rng.js';
import { zobrazVyber } from '../vyber.js';

const NASTAVENIE = [ // [najvyššia známosť, počet možností, opačne]
  [1, 3, false], [1, 3, false], [2, 3, false], [2, 4, false], [2, 4, false],
  [3, 4, false], [3, 4, false], [2, 4, true], [3, 4, true], [3, 4, true],
];
// pevné premiešané poradie, aby za sebou nešli príslovia podľa abecedy či témy
const PORADIE = vytvorRng('prislovia|poradie').zamiesaj(PRISLOVIA.map((_, i) => i));
export const zoznamPreUroven = (u) => {
  const [zn] = NASTAVENIE[u - 1];
  return PORADIE.filter(i => PRISLOVIA[i][3] <= zn);
};
const cele = (p) => `${p[0]} ${p[1]}`;
const bezCiarky = (s) => s.replace(/,$/, '');

export default {
  id: 'prislovia',
  nazov: 'Príslovia',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const [, pocet, opacne] = NASTAVENIE[u - 1];
    const zoznam = zoznamPreUroven(u);
    const idx = kontext && Number.isInteger(kontext.den)
      ? zoznam[((kontext.den + (kontext.k || 0) * 7) % zoznam.length + zoznam.length) % zoznam.length]
      : rng.vyber(zoznam);
    const p = PRISLOVIA[idx];

    let spravny, nespravne, zadanie, popis;
    if (!opacne) {
      spravny = p[1];
      nespravne = rng.zamiesaj(p[2]).slice(0, pocet - 1);
      popis = 'Dokonči príslovie:';
      zadanie = `${p[0]} …`;
    } else {
      // začiatky iných prísloví (iné príslovie = určite nesprávny začiatok)
      spravny = bezCiarky(p[0]);
      // bez začiatkov s rovnakými prvými dvoma slovami („Kto nič nemá“ / „Kto nič nerobí“), aby sa nepliedli
      const prve2 = (s) => s.toLowerCase().split(' ').slice(0, 2).join(' ');
      nespravne = rng.zamiesaj(PRISLOVIA.filter((x, i) => i !== idx && prve2(x[0]) !== prve2(p[0])).map(x => bezCiarky(x[0]))).slice(0, pocet - 1);
      popis = 'Ako sa toto príslovie začína?';
      zadanie = `… ${p[1]}`;
    }
    const moznosti = rng.zamiesaj([spravny, ...nespravne]);
    const odpoved = moznosti.indexOf(spravny);
    return {
      zadanie,
      odpoved,
      odpovedText: spravny,
      napoveda: 'Skús si príslovie povedať nahlas celé, tak ako sa hovorí.',
      vysvetlenie: `Celé príslovie znie: „${cele(p)}“`,
      data: { popis, moznosti, index: idx, opacne },
    };
  },

  over(uloha, vstup) { return Number(vstup) === uloha.odpoved; },

  zobraz(kontajner, uloha, priOdpovedi) {
    return zobrazVyber(kontajner, {
      popis: uloha.data.popis,
      zadanieHtml: uloha.zadanie,
      moznosti: uloha.data.moznosti,
      spravna: uloha.odpoved,
    }, priOdpovedi);
  },
};
