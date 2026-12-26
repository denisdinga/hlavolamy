// Typ úlohy: Domino. Ktorý kameň patrí do radu? Na každej polovici je 0 až 6 bodiek.
//
// Úrovne: 1 kamene sa dotýkajú rovnakým číslom (2 kamene, 2 možnosti)  2 to isté (3 kamene, 3 možnosti)  3 jedna sa nemení, druhá +1
//         4 obe polovice +1  5 jedna +1, druhá −1  6 obe +1, po 6 príde 0  7 +2 a +1
//         8 chýba kameň v strede (+1 a +2)  9 +2 a −1  10 všetkých bodiek o 1 viac
import { zobrazMriezku, sDoplnenim, jazyk } from '../memo-ui.js';
import { cele, celePole } from '../karta.js';

const BODKY = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const pol = (n, x0) => BODKY[n].map((p) => `<circle cx="${x0 + 17 + (p % 3) * 16}" cy="${17 + Math.floor(p / 3) * 16}" r="5.4" fill="#2B1F33"/>`).join('');
export const dominoSvg = ([a, b]) => `<svg class="t-svg dm" viewBox="0 0 132 66" role="img" aria-label="${a}|${b}">
  <rect x="2.5" y="2.5" width="127" height="61" rx="11" fill="#fff" stroke="#2B1F33" stroke-width="3"/>
  <line x1="66" y1="10" x2="66" y2="56" stroke="#2B1F33" stroke-width="3"/>${pol(a, 0)}${pol(b, 66)}</svg>`;
const radHtml = (rad) => `<div class="dm-rad${rad.length === 4 ? ' dm-4' : ''}">${rad.map((k) => (k ? dominoSvg(k) : '<span class="dm-otaznik">?</span>')).join('')}</div>`;

const T = {
  sk: {
    nadvaz: 'Kamene sa dotýkajú rovnakými číslami. Ktorý príde na miesto s otáznikom?', rad: 'Ktorý kameň patrí na miesto s otáznikom?',
    napNadvaz: 'Nový kameň sa musí začínať tým istým, čím sa rad končí.', napRast: 'Sleduj zvlášť ľavé a zvlášť pravé polovice.',
    napDoNuly: 'Po šiestich bodkách prichádza znova prázdna polovica.', napSpolu: 'Spočítaj všetky bodky na každom kameni.',
    vysNadvaz: 'Rad končí číslom {x}, ďalší kameň ním začína.', vysPolky: 'Vľavo: {l}. Vpravo: {r}.', vysSpolu: 'Bodky spolu: {s}.',
  },
  cs: {
    nadvaz: 'Kameny se dotýkají stejnými čísly. Který přijde na místo s otazníkem?', rad: 'Který kámen patří na místo s otazníkem?',
    napNadvaz: 'Nový kámen musí začínat tím samým, čím řada končí.', napRast: 'Sleduj zvlášť levé a zvlášť pravé poloviny.',
    napDoNuly: 'Po šesti tečkách přichází znovu prázdná polovina.', napSpolu: 'Spočítej všechny tečky na každém kameni.',
    vysNadvaz: 'Řada končí číslem {x}, další kámen jím začíná.', vysPolky: 'Vlevo: {l}. Vpravo: {r}.', vysSpolu: 'Tečky dohromady: {s}.',
  },
  en: {
    nadvaz: 'The tiles touch with matching numbers. Which one goes where the question mark is?', rad: 'Which tile goes where the question mark is?',
    napNadvaz: 'The new tile has to start with the number the row ends with.', napRast: 'Look at the left halves and the right halves separately.',
    napDoNuly: 'After six dots comes an empty half again.', napSpolu: 'Count all the dots on each tile.',
    vysNadvaz: 'The row ends with {x}, so the next tile starts with it.', vysPolky: 'Left: {l}. Right: {r}.', vysSpolu: 'Dots altogether: {s}.',
  },
};
const mod7 = (x) => ((x % 7) + 7) % 7;
const rovnaky = (a, b) => a[0] === b[0] && a[1] === b[1];
const otoceny = (a, b) => a[0] === b[1] && a[1] === b[0];
// Kameň je v rade ešte raz (hoci otočený): správny kameň taký byť nesmie, v skutočnom domine je každý iba raz.
const vRade = (rad, i) => rad.some((k, x) => x !== i && (rovnaky(k, rad[i]) || otoceny(k, rad[i])));
const rovnomerne = (cisla) => cisla.every((v, i) => i < 2 || v - cisla[i - 1] === cisla[1] - cisla[0]);

export default {
  id: 'domino',
  nazov: 'Domino',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    let rad, chyba, popis = t.rad, nap = t.napRast, vys;
    const polky = () => t.vysPolky.replace('{l}', rad.map((k) => k[0]).join(', ')).replace('{r}', rad.map((k) => k[1]).join(', '));
    if (u <= 2) {
      const pocet = u === 1 ? 3 : 4;
      let cisla;
      do {
        cisla = Array.from({ length: pocet + 1 }, () => rng.cislo(0, 6));
        rad = Array.from({ length: pocet }, (_, i) => [cisla[i], cisla[i + 1]]);
      } while (rad.some((_, i) => vRade(rad, i)));
      chyba = pocet - 1; popis = t.nadvaz; nap = t.napNadvaz; vys = t.vysNadvaz.replace('{x}', cisla[pocet - 1]);
    } else if (u <= 5) {
      chyba = 3;
      do {
        const a = rng.cislo(0, 3), b = rng.cislo(0, 3), k = rng.cislo(0, 6), naopak = rng.cislo(0, 1);
        rad = Array.from({ length: 4 }, (_, i) => (u === 3 ? [k, a + i] : u === 4 ? [a + i, b + i] : naopak ? [6 - b - i, a + i] : [a + i, 6 - b - i]));
      } while (vRade(rad, chyba));
      vys = polky();
    } else if (u <= 9) {
      const kroky = { 6: [1, 1], 7: [2, 1], 8: [1, 2], 9: [2, -1] }[u];
      let a, b;
      chyba = u === 8 ? 2 : 3;
      do {
        a = rng.cislo(0, 6); b = rng.cislo(0, 6);
        rad = Array.from({ length: 4 }, (_, i) => [mod7(a + kroky[0] * i), mod7(b + kroky[1] * i)]);
      } while ((u === 6 && Math.max(a, b) < 4) || vRade(rad, chyba)); // nech sa 6 → 0 naozaj stane
      nap = u === 6 ? t.napDoNuly : `${t.napRast} ${t.napDoNuly}`; vys = polky();
    } else {
      const s = rng.cislo(2, 8);
      do {
        rad = Array.from({ length: 4 }, (_, i) => { const x = rng.cislo(Math.max(0, s + i - 6), Math.min(6, s + i)); return [x, s + i - x]; });
      } while (rovnomerne(rad.slice(0, 3).map((k) => k[0])) || rovnomerne(rad.slice(0, 3).map((k) => k[1])));
      chyba = 3; nap = t.napSpolu; vys = t.vysSpolu.replace('{s}', rad.map((k) => k[0] + k[1]).join(', '));
    }
    const spravny = rad[chyba];
    const pocetM = u === 1 ? 2 : u <= 6 ? 3 : 4;
    const moznosti = [spravny];
    const vhodny = (k) => !moznosti.some((m) => rovnaky(m, k) || otoceny(m, k))
      // nadväznosť: skutočný kameň sa dá otočiť, preto zlé možnosti to číslo nemajú vôbec
      && (u > 2 || !k.includes(rad[chyba - 1][1]))
      // rad: zlá možnosť nesmie sedieť ani na súčet bodiek, ani byť kameň, ktorý v rade už je (testovanie 26. 12.: 4|4 pri súčte 8)
      && (u <= 2 || (k[0] + k[1] !== spravny[0] + spravny[1] && !rad.some((r) => rovnaky(r, k) || otoceny(r, k))));
    for (let pokus = 0; moznosti.length < pocetM; pokus++) {
      const blizky = pokus < 40 && u > 2;
      const k = blizky
        ? [mod7(spravny[0] + rng.cislo(-1, 1)), mod7(spravny[1] + rng.cislo(-1, 1))]
        : [rng.cislo(0, 6), rng.cislo(0, 6)];
      if (vhodny(k)) moznosti.push(k);
    }
    const volby = rng.zamiesaj(moznosti);
    return {
      zadanie: popis,
      odpoved: volby.findIndex((k) => rovnaky(k, spravny)),
      odpovedText: `${spravny[0]}|${spravny[1]}`,
      napoveda: nap,
      vysvetlenie: vys,
      data: { rad: rad.map((k, i) => (i === chyba ? null : k)), moznosti: volby },
    };
  },

  over(uloha, vstup) { return vstup === uloha.odpoved; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { rad, moznosti } = uloha.data;
    return sDoplnenim(kontajner, '.dm-otaznik', dominoSvg(moznosti[uloha.odpoved]), zobrazMriezku(kontajner, {
      popis: uloha.zadanie, zadanieHtml: radHtml(rad), bunky: moznosti.map(dominoSvg),
      stlpce: moznosti.length === 3 ? 3 : 2, spravna: uloha.odpoved, velkost: 'domino',
    }, priOdpovedi));
  },

  popisOdpovede: (vstup, uloha) => uloha.data.moznosti[vstup]?.join('|') ?? '',
  obrazok: (uloha, vstupy) => ({ r: uloha.data.rad, m: uloha.data.moznosti, ok: uloha.odpoved, tl: vstupy.filter(Number.isInteger).slice(0, 4) }),
  nahlad(x) {
    const kamen = (k) => celePole(k, 0, 6, 2) && k.length === 2;
    if (!Array.isArray(x.r) || x.r.length > 4 || !x.r.every((k) => k === null || kamen(k)) || !Array.isArray(x.m) || x.m.length > 4 || !x.m.every(kamen)) return '';
    const ok = cele(x.ok, 0, x.m.length - 1);
    const zle = (i) => i !== ok && Array.isArray(x.tl) && x.tl.includes(i);
    return `${radHtml(x.r)}<div class="nh-volby">${x.m.map((k, i) => `<span class="nh-m ${i === ok ? 'ok' : zle(i) ? 'zle' : ''}">${dominoSvg(k)}<b>${i === ok ? '✓' : zle(i) ? '✗' : ''}</b></span>`).join('')}</div>`;
  },
};
