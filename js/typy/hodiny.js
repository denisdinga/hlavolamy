// Typ úlohy: Hodiny (ciferník s ručičkami).
// Čítanie času a počítanie s časom. Ciferník je 12-hodinový, preto sa uznáva aj 24-hodinový zápis (11:05 aj 23:05).
//
// Úrovne:
//  1 Koľko je hodín? celé hodiny          6 Koľko bude o 10–55 min (aj cez celú hodinu)
//  2 celé a pol                           7 Koľko bude o 1 h a 5–55 min
//  3 štvrťhodiny                          8 Koľko bolo pred 10–55 min
//  4 po 5 minútach                        9 Koľko minút zostáva do HH:MM (najviac 2 hodiny)
//  5 Koľko bude o 15, 30 alebo 45 min    10 o / pred 1–2 h a 5–55 min
// Odpoveď sa píše na klávesnici s dvojbodkou, pri úrovni 9 je to počet minút.

import { zobrazCiselnuUlohu, POLICKO } from '../klavesnica.js';
import { naMinuty } from './kazdodenne.js';

const CIFERNIK = 720; // 12 hodín v minútach
export const naCiferniku = (min) => ((min % CIFERNIK) + CIFERNIK) % CIFERNIK;
export function casText(min) {
  const t = naCiferniku(min);
  const h = Math.floor(t / 60) || 12;
  return `${h}:${String(t % 60).padStart(2, '0')}`;
}

const hodinyTvar = (n, pad) => (n === 1 ? (pad === 'o' ? 'hodinu' : 'hodinou') : (pad === 'o' ? 'hodiny' : 'hodinami'));
function trvanie(min, pad) { // pad 'o' = „o 1 hodinu a 20 minút“, 'pred' = „pred 1 hodinou a 20 minútami“
  const h = Math.floor(min / 60), m = min % 60;
  const minuty = m ? `${m} ${pad === 'o' ? 'minút' : 'minútami'}` : '';
  if (!h) return minuty;
  return `${h} ${hodinyTvar(h, pad)}${m ? ' a ' + minuty : ''}`;
}

export default {
  id: 'hodiny',
  nazov: 'Hodiny',
  urovne: 10,

  vytvor(rng, uroven) {
    const u = Math.min(10, Math.max(1, uroven));
    const krok = [60, 30, 15, 5, 5, 5, 5, 5, 5, 5][u - 1];
    const cas = rng.cislo(0, CIFERNIK / krok - 1) * krok; // minúty od 12:00
    let druh = 'citaj', posun = 0;
    if (u === 5) { druh = 'o'; posun = rng.vyber([15, 30, 45]); }
    if (u === 6) { druh = 'o'; posun = rng.cislo(2, 11) * 5; }
    if (u === 7) { druh = 'o'; posun = 60 + rng.cislo(1, 11) * 5; }
    if (u === 8) { druh = 'pred'; posun = rng.cislo(2, 11) * 5; }
    if (u === 9) { druh = 'zostava'; posun = rng.cislo(2, 23) * 5; }
    if (u === 10) { druh = rng.vyber(['o', 'pred']); posun = rng.cislo(1, 2) * 60 + rng.cislo(1, 11) * 5; }

    const ukazuje = casText(cas);
    let zadanie, odpoved, odpovedText, vysvetlenie, napoveda;
    if (druh === 'citaj') {
      zadanie = 'Koľko je hodín?';
      odpoved = cas; odpovedText = ukazuje;
      vysvetlenie = `Malá ručička ukazuje ${Math.floor(cas / 60) || 12}, veľká ${cas % 60 ? `na ${cas % 60 / 5}, to je ${cas % 60} minút` : 'presne na 12'}.`;
      napoveda = 'Malá ručička ukazuje hodiny, veľká minúty. Každé číslo na ciferníku je 5 minút.';
    } else if (druh === 'zostava') {
      const ciel = casText(cas + posun);
      zadanie = `Koľko minút zostáva do ${ciel}?`;
      odpoved = posun; odpovedText = String(posun);
      vysvetlenie = `Hodiny ukazujú ${ukazuje}. Do ${ciel} zostáva ${posun} minút${posun >= 60 ? ` (${trvanie(posun, 'o')})` : ''}.`;
      napoveda = 'Najprv dopočítaj do celej hodiny, potom pridaj zvyšok.';
      return { zadanie, odpoved, odpovedText, napoveda, vysvetlenie, data: { cas, druh, posun, ciel } };
    } else {
      const vysledok = druh === 'o' ? cas + posun : cas - posun;
      zadanie = druh === 'o' ? `Koľko hodín bude o ${trvanie(posun, 'o')}?` : `Koľko hodín bolo pred ${trvanie(posun, 'pred')}?`;
      odpoved = naCiferniku(vysledok); odpovedText = casText(vysledok);
      vysvetlenie = `Hodiny ukazujú ${ukazuje}. ${druh === 'o' ? `O ${trvanie(posun, 'o')} bude` : `Pred ${trvanie(posun, 'pred')} bolo`} ${odpovedText}.`;
      napoveda = druh === 'o'
        ? 'Najprv pripočítaj celé hodiny, potom minúty. 60 minút je jedna hodina.'
        : 'Najprv odpočítaj celé hodiny, potom minúty. 60 minút je jedna hodina.';
    }
    return { zadanie, odpoved, odpovedText, napoveda, vysvetlenie, data: { cas, druh, posun } };
  },

  over(uloha, vstup) {
    if (uloha.data.druh === 'zostava') return String(vstup ?? '').replace(/\s/g, '').replace(/^0+(?=\d)/, '') === String(uloha.odpoved);
    const m = naMinuty(vstup);
    return m !== null && naCiferniku(m) === uloha.odpoved;
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const minuty = uloha.data.druh === 'zostava';
    const ovl = zobrazCiselnuUlohu(kontajner, {
      popis: uloha.zadanie,
      zadanieHtml: `${cifernikSvg(uloha.data.cas)}<span class="vyraz">${POLICKO}${minuty ? ' min' : ''}</span>`,
      extra: minuty ? null : ':',
      maxZnakov: minuty ? 3 : 5,
    }, priOdpovedi);
    kontajner.querySelector('.ciselna').classList.add('hodiny');
    return ovl;
  },
};

export function cifernikSvg(cas) {
  const h = Math.floor(cas / 60), m = cas % 60;
  let s = '<svg class="cifernik" viewBox="-110 -110 220 220" role="img" aria-label="Hodiny s ručičkami">'
    + '<circle r="102" fill="#fff" stroke="#14233C" stroke-width="6"/>';
  for (let i = 0; i < 60; i++) {
    const a = i * Math.PI / 30, velka = i % 5 === 0;
    const r1 = velka ? 84 : 92;
    s += `<line x1="${(r1 * Math.sin(a)).toFixed(1)}" y1="${(-r1 * Math.cos(a)).toFixed(1)}" x2="${(97 * Math.sin(a)).toFixed(1)}" y2="${(-97 * Math.cos(a)).toFixed(1)}" stroke="#14233C" stroke-width="${velka ? 4 : 1.5}"/>`;
    if (velka) s += `<text x="${(68 * Math.sin(a)).toFixed(1)}" y="${(-68 * Math.cos(a) + 9).toFixed(1)}" font-size="26" font-weight="600" text-anchor="middle" fill="#14233C">${i / 5 || 12}</text>`;
  }
  const ah = ((h % 12) * 30 + m * 0.5) * Math.PI / 180, am = m * 6 * Math.PI / 180;
  s += `<line x1="0" y1="0" x2="${(48 * Math.sin(ah)).toFixed(1)}" y2="${(-48 * Math.cos(ah)).toFixed(1)}" stroke="#14233C" stroke-width="10" stroke-linecap="round"/>`;
  s += `<line x1="0" y1="0" x2="${(82 * Math.sin(am)).toFixed(1)}" y2="${(-82 * Math.cos(am)).toFixed(1)}" stroke="#1F4E8C" stroke-width="6" stroke-linecap="round"/>`;
  return s + '<circle r="8" fill="#14233C"/></svg>';
}
