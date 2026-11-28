// Denná dávka: ktoré typy úloh prídu v daný deň, ich poradie a seed.
import { vytvorRng } from './rng.js';
import priklady from './typy/priklady.js';
import postupnosti from './typy/postupnosti.js';
import bludisko from './typy/bludisko.js';
import pamat from './typy/pamat.js';
import znamienka from './typy/znamienka.js';
import pyramida from './typy/pyramida.js';
import kazdodenne from './typy/kazdodenne.js';
import tvary from './typy/tvary.js';
import hodiny from './typy/hodiny.js';
import vahy from './typy/vahy.js';
import pexeso from './typy/pexeso.js';
import prislovia from './typy/prislovia.js';

export const TYPY = { priklady, postupnosti, bludisko, pamat, znamienka, pyramida, kazdodenne, tvary, hodiny, vahy, pexeso, prislovia };

// Prvé úrovne, kým backend nepošle iné. Musia sa zhodovať s backend/Logika.gs.
export const ZACIATOCNE_UROVNE = {
  priklady: 4, postupnosti: 5, bludisko: 5, pamat: 2, znamienka: 4, pyramida: 3, kazdodenne: 4, tvary: 4,
  hodiny: 4, vahy: 3, pexeso: 3, prislovia: 3,
};

// Od tohto dňa platí striedaná dávka v1.6 (15 úloh). Skoršie dni majú pôvodnú pevnú dávku (14 úloh),
// aby sa nikomu nezmenila rozrobená dávka a staré výsledky sedeli. Musí sa zhodovať s backend/Logika.gs.
export const ZACIATOK_V16 = '2026-11-29';

// do v1.5: 3 príklady, 2 postupnosti, 2 pamäť, 1 znamienka, 2 každodenné počty, 2 tvary, 1 pyramída, 1 bludisko
const DAVKA_STARA = [
  'priklady', 'pamat', 'tvary', 'postupnosti', 'znamienka', 'kazdodenne', 'pyramida',
  'priklady', 'pamat', 'tvary', 'postupnosti', 'kazdodenne', 'priklady', 'bludisko',
];

// v1.6 (vnuk 2026-11-28): 7 úloh každý deň, 8 sa strieda podľa dátumu.
export const PEVNE = ['priklady', 'priklady', 'postupnosti', 'kazdodenne', 'pamat', 'tvary', 'hodiny'];
export const STRIEDANE = ['znamienka', 'pyramida', 'bludisko', 'pexeso', 'vahy', 'prislovia', 'postupnosti'];
const STRIEDANYCH_DENNE = 5;                                // z balíka STRIEDANE → každý typ ~5× za týždeň
const DOPLNKY = ['priklady', 'kazdodenne', 'tvary', 'pamat']; // dopĺňajú do 8 striedaných miest
export const DLHE = ['bludisko', 'pexeso', 'pyramida'];     // najviac 2 za deň
const MAX_ROVNAKYCH = { priklady: 3 };                      // ostatné najviac 2× za deň
export const POCET_V16 = 15;

const pamatDavok = new Map();

export function davkaDna(datum) {
  if (datum < ZACIATOK_V16) return DAVKA_STARA;
  if (pamatDavok.has(datum)) return pamatDavok.get(datum);
  const rng = vytvorRng(`davka|${datum}`);
  const pocet = {};
  const pridaj = (t, zoznam) => { zoznam.push(t); pocet[t] = (pocet[t] || 0) + 1; };
  const vsetky = [];
  PEVNE.forEach(t => pridaj(t, vsetky));

  let dlhych = 0, striedanych = 0;
  for (const t of rng.zamiesaj(STRIEDANE)) {
    if (striedanych >= STRIEDANYCH_DENNE) break;
    if (DLHE.includes(t)) { if (dlhych >= 2) continue; dlhych++; }
    pridaj(t, vsetky); striedanych++;
  }
  const volne = (t) => (pocet[t] || 0) < (MAX_ROVNAKYCH[t] || 2);
  while (vsetky.length < POCET_V16) {
    const t = rng.zamiesaj(DOPLNKY).find(volne);
    pridaj(t, vsetky);
  }

  // poradie: zamiešané, nikdy dva rovnaké typy ani dve dlhé úlohy za sebou
  let poradie = vsetky;
  for (let pokus = 0; pokus < 200; pokus++) {
    poradie = rng.zamiesaj(vsetky);
    const zle = poradie.some((t, i) => i > 0 && (t === poradie[i - 1] || (DLHE.includes(t) && DLHE.includes(poradie[i - 1]))));
    if (!zle) break;
  }
  pamatDavok.set(datum, poradie);
  return poradie;
}

export const pocetUloh = (datum) => davkaDna(datum).length;

// Poradové číslo dňa (na striedanie obsahu bez opakovania, napr. príslovia).
export function cisloDna(datum) {
  const [r, m, d] = datum.split('-').map(Number);
  return Math.round(Date.UTC(r, m - 1, d) / 86400000);
}

export function ulohaDna(datum, poradie, urovne) {
  const davka = davkaDna(datum);
  const typId = davka[poradie];
  const kolkaty = davka.slice(0, poradie).filter(t => t === typId).length;
  return vytvorUlohu(typId, `${datum}|${typId}|${poradie}`, urovne[typId] ?? 1, { den: cisloDna(datum), k: kolkaty });
}

// „Ešte jedna úloha“ po dávke — typy sa striedajú.
export function extraUloha(datum, k, urovne) {
  const poradieTypov = ['priklady', 'hodiny', 'tvary', 'vahy', 'pamat', 'prislovia', 'postupnosti', 'znamienka', 'kazdodenne', 'pexeso', 'pyramida', 'bludisko'];
  const typId = poradieTypov[k % poradieTypov.length];
  return vytvorUlohu(typId, `${datum}|extra|${k}`, urovne[typId] ?? 1, { den: cisloDna(datum), k: 10 + k });
}

function vytvorUlohu(typId, seed, uroven, kontext) {
  const typ = TYPY[typId];
  return { typId, typ, uroven, uloha: typ.vytvor(vytvorRng(seed), uroven, kontext) };
}
