// Typ úlohy: Doplň príslovie. Slovenské príslovia, výber z možností.
// Zoznam a nesprávne konce sú ručne v ../data/prislovia.js. Iné jazyky (prisloviaAj dole) majú vlastný zoznam a rovnaké pravidlá.
//
// Úrovne: viď NASTAVENIE — najprv pribúdajú možnosti a menej známe príslovia, od 6 sa čoraz častejšie
// háda začiatok podľa konca.

import { PRISLOVIA } from '../data/prislovia.js';
import { vytvorRng } from '../rng.js';
import { zobrazVyber } from '../vyber.js';
import { jazyk } from '../memo-ui.js';

const NASTAVENIE = [ // [počet možností, podiel známosti 1, 2, 3, ako často opačne]
  [2, 1, 0, 0, 0], [3, 1, 0, 0, 0], [4, 1, 0, 0, 0], [4, 0.5, 0.5, 0, 0], [4, 0, 1, 0, 0],
  [4, 0, 1, 0, 0.25], [4, 0, 1, 0, 0.5], [4, 0, 1, 0, 0.75], [4, 0, 1, 0, 1], [5, 0, 0.75, 0.25, 1],
];
// pevné premiešané poradie, aby za sebou nešli príslovia podľa abecedy či témy
const PORADIE = vytvorRng('prislovia|poradie').zamiesaj(PRISLOVIA.map((_, i) => i));
export const zoznamPreUroven = (u) => PORADIE.filter((i) => NASTAVENIE[u - 1][PRISLOVIA[i][3]] > 0);
const cele = (p) => `${p[0]} ${p[1]}`;
const bezCiarky = (s) => s.replace(/,$/, '');
// prvé dve slová: začiatky, ktoré ich majú rovnaké („Kto nič nemá“ / „Kto nič nerobí“), by sa pliedli
const prve2 = (s) => s.toLowerCase().split(' ').slice(0, 2).join(' ');

const slovensky = {
  id: 'prislovia',
  nazov: 'Príslovia',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const [pocet, p1, p2, p3, podielOpacne] = NASTAVENIE[u - 1];
    const r = rng.dalsie(), znamost = r < p1 ? 1 : r < p1 + p2 ? 2 : 3;
    const opacne = podielOpacne > 0 && rng.dalsie() < podielOpacne;
    // Ťažkých prísloví je málo: keď ich úroveň pripúšťa, berú sa spolu so známymi, nech sa neopakujú.
    const zoznam = PORADIE.filter((i) => PRISLOVIA[i][3] === znamost || (p3 > 0 && PRISLOVIA[i][3] > 1));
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

export default slovensky;

/* ---------- Iné jazyky ---------- */

const T = {
  cs: { napoveda: 'Zkus si to přísloví říct nahlas celé, jak se říká.', cele: (p) => `Celé přísloví zní: „${p}“`, zaciatok: 'Jak toto přísloví začíná?', koniec: 'Dokonči přísloví:' },
  en: { napoveda: 'Try saying the whole proverb out loud.', cele: (p) => `The whole proverb is: “${p}”`, zaciatok: 'How does this proverb begin?', koniec: 'Finish the proverb:' },
};

function vytvorInu(j, ZOZNAM, PORADIE, rng, uroven, kontext) {
  const u = Math.min(10, Math.max(1, uroven));
  const [pocet, p1, p2, p3, podielOpacne] = NASTAVENIE[u - 1];
  const r = rng.dalsie(), znamost = r < p1 ? 1 : r < p1 + p2 ? 2 : 3;
  const opacne = podielOpacne > 0 && rng.dalsie() < podielOpacne;
  const zoznam = PORADIE.filter((i) => ZOZNAM[i][3] === znamost || (p3 > 0 && ZOZNAM[i][3] > 1));
  const idx = kontext && Number.isInteger(kontext.den)
    ? zoznam[((kontext.den + (kontext.k || 0) * 7) % zoznam.length + zoznam.length) % zoznam.length]
    : rng.vyber(zoznam);
  const p = ZOZNAM[idx];
  const spravny = opacne ? bezCiarky(p[0]) : p[1];
  const nespravne = opacne
    ? rng.zamiesaj(ZOZNAM.filter((x, i) => i !== idx && prve2(x[0]) !== prve2(p[0])).map((x) => bezCiarky(x[0]))).slice(0, pocet - 1)
    : rng.zamiesaj(p[2]).slice(0, pocet - 1);
  const moznosti = rng.zamiesaj([spravny, ...nespravne]);
  return {
    zadanie: opacne ? `… ${p[1]}` : `${p[0]} …`,
    odpoved: moznosti.indexOf(spravny),
    odpovedText: spravny,
    napoveda: T[j].napoveda,
    vysvetlenie: T[j].cele(cele(p)),
    data: { popis: opacne ? T[j].zaciatok : T[j].koniec, moznosti, index: idx, opacne },
  };
}

/** Ten istý typ aj v ďalších jazykoch: `zoznamy` = { en: PRISLOVIA, … } z ../data/. Slovenčina ostáva bez zmeny. */
export function prisloviaAj(zoznamy) {
  const poradia = Object.fromEntries(Object.entries(zoznamy).map(([j, z]) => [j, vytvorRng('prislovia|poradie').zamiesaj(z.map((_, i) => i))]));
  return {
    ...slovensky,
    vytvor: (rng, uroven, kontext) => {
      const j = jazyk(kontext);
      return zoznamy[j] ? vytvorInu(j, zoznamy[j], poradia[j], rng, uroven, kontext) : slovensky.vytvor(rng, uroven, kontext);
    },
  };
}
