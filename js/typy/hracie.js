// Typ úlohy: Hracie kocky. Počítanie bodiek; od 5. úrovne aj s pravidlom: spodné a skryté strany, párne kocky
// (na hracej kocke dávajú protiľahlé strany spolu 7, všetky strany 21).
//
// Úrovne: 1 dve kocky (výber)  2 tri (výber)  3 štyri (výber)  4 päť  5 spodky dvoch  6 iba párne zo šiestich
//         7 o koľko viac je vľavo  8 spodky troch  9 neviditeľné bodky dvoch  10 neviditeľné bodky troch
import { zobrazCiselnuUlohu, POLICKO } from '../klavesnica.js';
import { zobrazMriezku, jazyk } from '../memo-ui.js';
import { cele, celePole } from '../karta.js';

const BODKY = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
export const kockaSvg = (n) => `<svg class="t-svg hk" viewBox="0 0 66 66" role="img" aria-label="${n}">
  <rect x="3" y="3" width="60" height="60" rx="13" fill="#fff" stroke="#2B1F33" stroke-width="3.5"/>
  ${BODKY[n].map((p) => `<circle cx="${15 + (p % 3) * 18}" cy="${15 + Math.floor(p / 3) * 18}" r="6.2" fill="#2B1F33"/>`).join('')}</svg>`;
const rad = (k, delenie) => `<span class="hk-rad">${delenie
  ? `<span class="hk-kopka">${k.slice(0, 3).map(kockaSvg).join('')}</span><span class="hk-kopka">${k.slice(3).map(kockaSvg).join('')}</span>`
  : k.map(kockaSvg).join('')}</span>`;

const T = {
  sk: {
    sucet: 'Koľko bodiek padlo spolu?',
    spodok: 'Protiľahlé strany kocky dávajú spolu 7. Koľko bodiek je spolu na spodných stranách?',
    parne: 'Sčítaj iba kocky s párnym počtom bodiek.', viac: 'O koľko bodiek je vľavo viac ako vpravo?',
    skryte: 'Na jednej kocke je spolu 21 bodiek. Koľko bodiek na týchto kockách nevidíš?',
    napSucet: 'Sčítaj po dvoch kockách a výsledky potom spoj.', napSpodok: 'Naspodku je toľko, koľko chýba do 7.',
    napParne: 'Párny počet je 2, 4 alebo 6.', napViac: 'Najprv spočítaj každú kôpku zvlášť.', napSkryte: 'Od 21 za každú kocku odčítaj to, čo vidíš hore.',
  },
  cs: {
    sucet: 'Kolik teček padlo dohromady?',
    spodok: 'Protilehlé strany kostky dávají dohromady 7. Kolik teček je dohromady na spodních stranách?',
    parne: 'Sečti jen kostky se sudým počtem teček.', viac: 'O kolik teček je vlevo víc než vpravo?',
    skryte: 'Na jedné kostce je dohromady 21 teček. Kolik teček na těchto kostkách nevidíš?',
    napSucet: 'Sčítej po dvou kostkách a výsledky pak spoj.', napSpodok: 'Naspodu je tolik, kolik chybí do 7.',
    napParne: 'Sudý počet je 2, 4 nebo 6.', napViac: 'Nejdřív spočítej každou hromádku zvlášť.', napSkryte: 'Od 21 za každou kostku odečti to, co vidíš nahoře.',
  },
  en: {
    sucet: 'How many dots are there altogether?',
    spodok: 'Opposite sides of a die add up to 7. How many dots are on the bottom sides altogether?',
    parne: 'Add up only the dice with an even number of dots.', viac: 'How many more dots are on the left than on the right?',
    skryte: 'One die has 21 dots altogether. How many dots on these dice can you not see?',
    napSucet: 'Add them two dice at a time, then join the results.', napSpodok: 'The bottom has as many dots as are missing up to 7.',
    napParne: 'Even means 2, 4 or 6.', napViac: 'Count each group on its own first.', napSkryte: 'From 21 for each die, take away what you see on top.',
  },
};
const sucet = (k) => k.reduce((a, b) => a + b, 0);

export default {
  id: 'hracie',
  nazov: 'Hracie kocky',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const hod = (n) => Array.from({ length: n }, () => rng.cislo(1, 6));
    let k, druh = 'sucet', popis = t.sucet, nap = t.napSucet, hodnota, vys;
    if (u <= 4) {
      k = hod(u + 1); hodnota = sucet(k); vys = `${k.join(' + ')} = ${hodnota}`;
    } else if (u === 5 || u === 8) {
      k = hod(u === 5 ? 2 : 3); druh = 'spodok'; popis = t.spodok; nap = t.napSpodok;
      const s = k.map((x) => 7 - x); hodnota = sucet(s);
      vys = `${s.join(' + ')} = ${hodnota}`;
    } else if (u === 6) {
      const parnych = () => k.filter((x) => x % 2 === 0).length;
      do { k = hod(6); } while (parnych() < 3 || parnych() > 4); // je čo sčítať aj čo vynechať
      druh = 'parne'; popis = t.parne; nap = t.napParne;
      const p = k.filter((x) => x % 2 === 0); hodnota = sucet(p); vys = `${p.join(' + ')} = ${hodnota}`;
    } else if (u === 7) {
      let a, b;
      do { a = hod(3); b = hod(3); } while (sucet(a) <= sucet(b));
      k = [...a, ...b]; druh = 'viac'; popis = t.viac; nap = t.napViac; hodnota = sucet(a) - sucet(b);
      vys = `${sucet(a)} − ${sucet(b)} = ${hodnota}`;
    } else {
      k = hod(u === 9 ? 2 : 3); druh = 'skryte'; popis = t.skryte; nap = t.napSkryte;
      hodnota = 21 * k.length - sucet(k); vys = `${21 * k.length} − ${sucet(k)} = ${hodnota}`;
    }
    let moznosti = null;
    if (u <= 3) {
      const zle = rng.zamiesaj([-2, -1, 1, 2].map((d) => hodnota + d).filter((x) => x > 0)).slice(0, 2);
      moznosti = rng.zamiesaj([hodnota, ...zle]);
    }
    return {
      zadanie: popis,
      odpoved: moznosti ? moznosti.indexOf(hodnota) : hodnota,
      odpovedText: String(hodnota),
      napoveda: nap,
      vysvetlenie: vys,
      data: { k, druh, ...(moznosti ? { moznosti } : {}) },
    };
  },

  over(uloha, vstup) {
    return uloha.data.moznosti ? vstup === uloha.odpoved : Number(String(vstup).replace(/\s/g, '')) === uloha.odpoved;
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { k, druh, moznosti } = uloha.data;
    const kocky = rad(k, druh === 'viac');
    if (moznosti) {
      return zobrazMriezku(kontajner, { popis: uloha.zadanie, zadanieHtml: kocky, bunky: moznosti.map(String), stlpce: 3, spravna: uloha.odpoved }, priOdpovedi);
    }
    return zobrazCiselnuUlohu(kontajner, { popis: uloha.zadanie, zadanieHtml: `${kocky}<span class="sp-odp">${POLICKO}</span>`, maxZnakov: 2 }, priOdpovedi);
  },

  obrazok: (uloha) => ({ k: uloha.data.k, v: uloha.data.druh === 'viac' }),
  nahlad: (u) => (celePole(u.k, 1, 6, 6) && u.k.length ? rad(u.k, u.v === true && cele(u.k.length, 6, 6) !== null) : ''),
};
