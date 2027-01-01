// Denná dávka: ktoré typy úloh prídu v daný deň, ich poradie a seed.
import { odtlacok } from './opakovanie.js';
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
import { prisloviaAj } from './typy/prislovia.js';
import { PRISLOVIA as PRISLOVIA_EN } from './data/prislovia-en.js';
import triedenie from './typy/triedenie.js';
import vymalovanka from './typy/vymalovanka.js';
import tiene from './typy/tiene.js';
import hracie from './typy/hracie.js';
import kytica from './typy/kytica.js';
import dvojice from './typy/dvojice.js';
import osemsmerovka from './typy/osemsmerovka.js';
import stol from './typy/stol.js';
import sumernost from './typy/sumernost.js';
import postup from './typy/postup.js';
import bodky from './typy/bodky.js';
import obrpamat from './typy/obrpamat.js';
import skladacka from './typy/skladacka.js';
import domino from './typy/domino.js';
import rozdiel from './typy/rozdiel.js';
import mandala from './typy/mandala.js';
import obkresli from './typy/obkresli.js';
import pocasie from './typy/pocasie.js';
import starodavne from './typy/starodavne.js';
import snehuliak from './typy/snehuliak.js';
import vzor from './typy/vzor.js';
import mapa from './typy/mapa.js';
import sedenie from './typy/sedenie.js';
import kjedlu from './typy/kjedlu.js';
import chybastol from './typy/chybastol.js';
import jednotky from './typy/jednotky.js';

const prislovia = prisloviaAj({ en: PRISLOVIA_EN });

export const TYPY = {
  priklady, postupnosti, bludisko, pamat, znamienka, pyramida, kazdodenne, tvary, hodiny, vahy, pexeso, prislovia,
  triedenie, vymalovanka, tiene, hracie, kytica, dvojice, osemsmerovka, stol, sumernost, postup, bodky, obrpamat,
  skladacka, domino, rozdiel, mandala, obkresli, pocasie, starodavne, snehuliak, vzor, mapa,
  sedenie, kjedlu, chybastol, jednotky,
};

// Prvé úrovne, kým backend nepošle iné. Musia sa zhodovať s backend/Logika.gs.
export const ZACIATOCNE_UROVNE = {
  priklady: 4, postupnosti: 5, bludisko: 5, pamat: 2, znamienka: 4, pyramida: 3, kazdodenne: 4, tvary: 4,
  hodiny: 4, vahy: 3, pexeso: 3, prislovia: 3,
  triedenie: 3, vymalovanka: 1, tiene: 3, hracie: 3, kytica: 1, dvojice: 3, osemsmerovka: 3, stol: 3, sumernost: 3,
  postup: 3, bodky: 3, obrpamat: 3, skladacka: 3, domino: 3, rozdiel: 3, mandala: 1, obkresli: 3, pocasie: 3,
  starodavne: 3, snehuliak: 1, vzor: 3, mapa: 3, sedenie: 3, kjedlu: 3, chybastol: 3, jednotky: 3,
};

// Od tohto dňa platí striedaná dávka v1.6 (15 úloh). Skoršie dni majú pôvodnú pevnú dávku (14 úloh),
// aby sa nikomu nezmenila rozrobená dávka a staré výsledky sedeli. Musí sa zhodovať s backend/Logika.gs.
export const ZACIATOK_V16 = '2026-11-29';

// do v1.5: 3 príklady, 2 postupnosti, 2 pamäť, 1 znamienka, 2 každodenné počty, 2 tvary, 1 pyramída, 1 bludisko
const DAVKA_STARA = [
  'priklady', 'pamat', 'tvary', 'postupnosti', 'znamienka', 'kazdodenne', 'pyramida',
  'priklady', 'pamat', 'tvary', 'postupnosti', 'kazdodenne', 'priklady', 'bludisko',
];

// v1.6 (2026-11-28): 7 úloh každý deň, 8 sa strieda podľa dátumu.
export const PEVNE = ['priklady', 'priklady', 'postupnosti', 'kazdodenne', 'pamat', 'tvary', 'hodiny'];
export const STRIEDANE = ['znamienka', 'pyramida', 'bludisko', 'pexeso', 'vahy', 'prislovia', 'postupnosti'];
const STRIEDANYCH_DENNE = 5;                                // z balíka STRIEDANE → každý typ ~5× za týždeň
const DOPLNKY = ['priklady', 'kazdodenne', 'tvary', 'pamat']; // dopĺňajú do 8 striedaných miest
export const DLHE = ['bludisko', 'pexeso', 'pyramida'];     // najviac 2 za deň
const MAX_ROVNAKYCH = { priklady: 3 };                      // ostatné najviac 2× za deň
export const POCET_V16 = 15;

// v1.8 (2026-12-24): stále 15 úloh, pribudli obrázkové a tvorivé. Každý deň 5 pevných, 4 zo skorších typov (dve skupiny
// sa striedajú po dňoch) a 6 nových z kolotoča. Musí sa zhodovať s backend/Logika.gs.
export const ZACIATOK_V18 = '2026-12-25';
export const PEVNE_V18 = ['priklady', 'priklady', 'postupnosti', 'kazdodenne', 'pamat'];
export const SKUPINY_V18 = [['bludisko', 'hodiny', 'vahy', 'prislovia'], ['tvary', 'znamienka', 'pexeso', 'pyramida']];
// Kolotoč: po rade 6 denne. V tomto poradí idú aj úrovne v odkaze (&n=, backend/Logika.gs → NOVE_TYPY), preto sa druhy
// iba dopĺňajú na koniec. V akom poradí sa otáčajú, je v otacanie().
export const KOLOTOC = [
  'triedenie', 'vymalovanka', 'tiene', 'hracie', 'kytica', 'dvojice', 'osemsmerovka', 'stol', 'sumernost', 'postup', 'bodky',
  'obrpamat', 'skladacka', 'domino', 'rozdiel', 'mandala', 'obkresli', 'pocasie', 'starodavne', 'snehuliak', 'vzor', 'mapa',
  'sedenie', 'kjedlu', 'chybastol', 'jednotky',
];
const NOVYCH_DENNE = 6;
// v1.18: pribudli tri druhy pri stole (Kto kde sedí, Čo patrí k jedlu, Nájdi chybu na stole). Skoršie dni ostávajú, ako boli.
export const ZACIATOK_V118 = '2027-01-01';
// Poradie je zvolené tak, aby bol každý deň pestrý (najviac jedna dlhá, 1–3 tvorivé), preto sa v ňom nič nepresúva bez testu. Nové druhy sú
// ďaleko od seba aj od podobných (Nájdi rozdiel, Obleč sa podľa počasia). „stol“ je vyradený, na jeho mieste príde vždy iný druh.
const OTACANIE_V18 = KOLOTOC.slice(0, 22);
const OTACANIE_V118 = [
  'triedenie', 'vymalovanka', 'tiene', 'hracie', 'chybastol', 'kytica', 'dvojice', 'osemsmerovka', 'stol', 'sumernost', 'postup', 'bodky', 'obrpamat',
  'kjedlu', 'skladacka', 'domino', 'rozdiel', 'mandala', 'obkresli', 'sedenie', 'pocasie', 'starodavne', 'snehuliak', 'vzor', 'mapa',
];
// v1.25: pribudla premena jednotiek. Počíta sa v nej, preto je ďaleko od hracích kociek aj domina.
export const ZACIATOK_V125 = '2027-01-04';
const OTACANIE_V125 = OTACANIE_V118.flatMap((t) => (t === 'starodavne' ? [t, 'jednotky'] : [t]));
// Podobné druhy: v jeden deň iba jeden z nich, aj keď zaskakuje za oddychujúci alebo vyradený.
export const PODOBNE = [['sedenie', 'kjedlu', 'chybastol'], ['chybastol', 'rozdiel'], ['kjedlu', 'pocasie']];
const podobna = (t, den) => PODOBNE.some((s) => s.includes(t) && den.some((x) => x !== t && s.includes(x)));
// Kolotoče po sebe: odkedy platia, v akom poradí sa druhy otáčajú a na ktorom mieste začnú (prvý obkresľovaním a snehuliakom). Každý ďalší
// nadväzuje: jeho prvý deň sa začne druhom, ktorý by v ten deň prišiel aj po starom. Skoršie dni sa tak nikdy nezmenia.
const KOLOTOCE = [{ od: ZACIATOK_V18, poradie: OTACANIE_V18, posun: 16 }];
const miesto = (k, datum) => (cisloDna(datum) - cisloDna(k.od)) * NOVYCH_DENNE + k.posun;
for (const [od, poradie] of [[ZACIATOK_V118, OTACANIE_V118], [ZACIATOK_V125, OTACANIE_V125]]) {
  const stary = KOLOTOCE[KOLOTOCE.length - 1];
  KOLOTOCE.push({ od, poradie, posun: poradie.indexOf(stary.poradie[miesto(stary, od) % stary.poradie.length]) });
}
const kolotocDna = (datum) => KOLOTOCE.filter((k) => datum >= k.od).pop() || KOLOTOCE[0];
export const otacanie = (datum) => kolotocDna(datum).poradie;
// Vyradené druhy a od ktorého dňa: namiesto nich príde iný, ako keď si druh oddychuje. Z kolotoča ani z TYPY sa nemažú, lebo podľa
// poradia v kolotoči sú úrovne v odkaze (&n=) a staršie dni ich ešte obsahujú.
// Prestri stôl: na väčšine úrovní má jediné riešenie, mení sa iba poradie vecí, takže chodilo stále to isté (vnuk 30. 12. 2026).
export const VYRADENE = { stol: '2026-12-30' };
/** Čo v ten deň nepríde: oddychujúce, vyradené a tie, ktoré vtedy ešte neboli. */
const bezVyradenych = (datum, oddych) => [...new Set([...oddych, ...Object.keys(VYRADENE).filter((t) => datum >= VYRADENE[t]), ...KOLOTOC.filter((t) => !otacanie(datum).includes(t))])];
export const TVORIVE = ['snehuliak', 'kytica', 'mandala', 'vymalovanka', 'stol', 'skladacka', 'bodky'];
export const DLHE_V18 = ['bludisko', 'osemsmerovka', 'skladacka', 'vymalovanka']; // podľa nameraných časov; najviac 2 za deň

const pamatDavok = new Map();

// Kto má viac úloh denne, má to v odkaze (&p= počet, &po= od ktorého dňa; backend/Logika.gs → VIAC_ULOH).
export const NAJVIAC_ULOH = 20;
const pocetNaDen = (datum, viac) => (viac && datum >= viac.od && datum >= ZACIATOK_V18
  ? Math.min(NAJVIAC_ULOH, Math.max(POCET_V16, viac.pocet)) : POCET_V16);

/** Typy úloh na deň v poradí. `oddych` = typy, ktoré si práve oddychujú (z odkazu, &x=): namiesto nich prídu iné.
 *  `viac` = { pocet, od }: od toho dňa toľko úloh namiesto 15. */
export function davkaDna(datum, oddych = [], viac = null) {
  if (datum < ZACIATOK_V16) return DAVKA_STARA;
  const pocet = pocetNaDen(datum, viac), kluc = `${datum}|${oddych.join('.')}|${pocet}`;
  if (pamatDavok.has(kluc)) return pamatDavok.get(kluc);
  const poradie = datum < ZACIATOK_V18 ? davkaV16(datum) : davkaV18(datum, bezVyradenych(datum, oddych), pocet);
  pamatDavok.set(kluc, poradie);
  return poradie;
}

function davkaV16(datum) {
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
  return zamiesajBezSusedov(rng, vsetky, (a, b) => a === b || (DLHE.includes(a) && DLHE.includes(b)));
}

const dniOdV18 = (datum) => cisloDna(datum) - cisloDna(ZACIATOK_V18);
const miestoVKolotoci = (datum, i) => i + miesto(kolotocDna(datum), datum);

export const noveDna = (datum) => Array.from({ length: NOVYCH_DENNE }, (_, i) => otacanie(datum)[miestoVKolotoci(datum, i) % otacanie(datum).length]);

// Typy z kolotoča od tých, ktoré boli najdávnejšie a ešte chvíľu neprídu.
function vzdialene(datum) {
  const n = otacanie(datum).length, zaciatok = miestoVKolotoci(datum, 0), stred = (n + NOVYCH_DENNE - 1) / 2;
  const daleko = otacanie(datum).map((t, i) => [t, Math.abs((((i - zaciatok) % n) + n) % n - stred)]).sort((a, b) => a[1] - b[1]).map(([t]) => t);
  daleko.unshift(...daleko.splice(dniOdV18(datum) % 4, 1)); // prvé štyri sú rovnako ďaleko: striedajú sa, aby nezaskakoval stále ten istý typ
  return daleko;
}

// Úlohy nad bežných 15: tretie príklady a štyri z druhej štvorice (počty a logika). Keby niektoré z nich oddychovali,
// doplnia sa obrázkové, ktoré dnes nie sú. Ani tu nie viac ako 2 dlhé za deň.
function navyseDna(datum, dnesne, kolko, oddych) {
  const von = [];
  for (const t of ['priklady', ...SKUPINY_V18[(dniOdV18(datum) + 1) % 2], ...vzdialene(datum)]) {
    if (von.length >= kolko) break;
    const spolu = [...dnesne, ...von];
    if (oddych.includes(t) || (t !== 'priklady' && spolu.includes(t)) || podobna(t, spolu)) continue;
    if (DLHE_V18.includes(t) && spolu.filter(x => DLHE_V18.includes(x)).length >= 2) continue;
    von.push(t);
  }
  return von;
}

// Náhrady za oddychujúce typy: najprv skoršie typy z druhej skupiny, potom z kolotoča tie, ktoré boli najdávnejšie a ešte
// chvíľu neprídu, nakoniec druhý (pri príkladoch tretí) výskyt bežného typu. Druhá dlhá úloha sa nepridáva, iba ak by inak
// deň neskončil ničím tvorivým.
function nahrad(datum, stare, nove, oddych) {
  const smie = (t) => !oddych.includes(t);
  const skorsie = stare.filter(smie), obrazkove = nove.filter(smie);
  const den = () => [...skorsie, ...obrazkove];
  const pridaj = (kam, kolko, ponuka, dlhych = 1) => {
    for (const ajPodobne of [false, true]) for (const t of ponuka) { // podobné iba vtedy, keď už iné nie sú
      if (kam.length >= kolko) return;
      if (smie(t) && !den().includes(t) && (ajPodobne || !podobna(t, den())) && !(DLHE_V18.includes(t) && den().filter(x => DLHE_V18.includes(x)).length >= dlhych)) kam.push(t);
    }
  };
  const daleko = vzdialene(datum);
  if (!obrazkove.some(t => TVORIVE.includes(t))) pridaj(obrazkove, obrazkove.length + 1, daleko.filter(t => TVORIVE.includes(t)), 2);
  pridaj(obrazkove, nove.length, daleko);
  const spolu = stare.length + nove.length;
  pridaj(skorsie, spolu - obrazkove.length, [...SKUPINY_V18.flat(), ...PEVNE_V18, ...daleko]);
  const najviac = (t) => (t === PEVNE_V18[0] ? 3 : 2);
  const bezne = [...DOPLNKY, 'hodiny', 'znamienka', 'prislovia', ...otacanie(datum)].filter(t => smie(t) && !DLHE_V18.includes(t));
  for (let kolo = 2; den().length < spolu; kolo++) { // iba keď oddychuje veľa typov naraz
    for (const t of bezne) if (den().length < spolu && den().filter(x => x === t).length < Math.max(kolo, najviac(t))) skorsie.push(t);
  }
  return [skorsie, obrazkove];
}

function davkaV18(datum, oddych, pocet) {
  const rng = vytvorRng(`davka|${datum}`);
  let stare = [...PEVNE_V18, ...SKUPINY_V18[dniOdV18(datum) % 2]], nove = noveDna(datum);
  if (oddych.length) [stare, nove] = nahrad(datum, stare, nove, oddych);
  // Deň sa začína známym príkladom a končí niečím tvorivým, čo sa takmer nedá pokaziť.
  const tvorive = nove.filter(t => TVORIVE.includes(t));
  const prva = stare[0], posledna = rng.vyber(tvorive.length ? tvorive : nove);
  const navyse = navyseDna(datum, [...stare, ...nove], pocet - stare.length - nove.length, oddych);
  const stred = [...stare.slice(1), ...navyse, ...nove.filter(t => t !== posledna)];
  // poradie: nikdy dva rovnaké typy, dve dlhé ani tri nové úlohy za sebou
  const nova = (t) => KOLOTOC.includes(t);
  return zamiesajBezSusedov(rng, stred, (a, b, c) => a === b || (DLHE_V18.includes(a) && DLHE_V18.includes(b)) || (nova(a) && nova(b) && nova(c)),
    (pole) => [prva, ...pole, posledna]);
}

// zamiešané poradie, v ktorom žiadne susedné úlohy nie sú „zle“ (zle(predošlá, táto, predpredošlá))
function zamiesajBezSusedov(rng, vsetky, zle, obal = (pole) => pole) {
  let poradie = vsetky;
  for (let pokus = 0; pokus < 200; pokus++) {
    poradie = obal(rng.zamiesaj(vsetky));
    if (!poradie.some((t, i) => i > 0 && zle(poradie[i - 1], t, poradie[i - 2]))) break;
  }
  return poradie;
}

export const pocetUloh = (datum) => davkaDna(datum).length;

// Poradové číslo dňa (na striedanie obsahu bez opakovania, napr. príslovia).
export function cisloDna(datum) {
  const [r, m, d] = datum.split('-').map(Number);
  return Math.round(Date.UTC(r, m - 1, d) / 86400000);
}

/** Koľkýkrát príde typ z kolotoča (0, 1, 2…): podľa toho sa po rade strieda obrázok či téma. Ostatné typy = číslo dňa. */
export function koloTypu(typId, datum) {
  if (!KOLOTOC.includes(typId) || datum < ZACIATOK_V18) return cisloDna(datum);
  const navstev = (poradie, po) => { const i = poradie.indexOf(typId); return i < 0 ? 0 : Math.max(0, Math.ceil((po - i) / poradie.length)); };
  return KOLOTOCE.reduce((spolu, k, i) => { // v každom kolotoči od jeho začiatku po tento deň alebo po začiatok ďalšieho
    if (datum < k.od) return spolu;
    const dalsi = KOLOTOCE[i + 1], koniec = dalsi && datum >= dalsi.od ? dalsi.od : datum;
    return spolu + navstev(k.poradie, miesto(k, koniec)) - (i ? navstev(k.poradie, k.posun) : 0);
  }, 0);
}

const kontext = (typId, datum, k, jazyk) => ({ den: cisloDna(datum), k, jazyk, kolo: koloTypu(typId, datum) });
// Typ z kolotoča, ktorý dnes iba zaskakuje: obsah berie o dva ďalej, aby ho o pár dní nezopakovala jeho riadna návšteva.
const zaskok = (typId, datum) => (KOLOTOC.includes(typId) && !noveDna(datum).includes(typId) ? 2 : 0);

// V jeden deň nesmie prísť úloha, ktorú človek vníma ako rovnakú: rovnaká otázka a správna odpoveď.
// Pri odpovedi „A/B“ alebo bez odpovede rozhoduje obrázok. (Rovnaké pravidlo má spoločná sada úloh.)
const OBRAZ = {
  tvary: (d) => [d.druh, d.vzor, d.doska], tiene: (d) => d.o ?? [d.s, d.f, ...[...d.c].sort()], pexeso: (d) => [...d.karty].sort(), bludisko: (d) => d.bl,
  sumernost: (d) => { const f = [...new Set(d.v)].filter(Boolean); return [d.os, d.v.map((x) => f.indexOf(x) + 1)]; }, prislovia: (d) => d.index, vymalovanka: (d) => d.o, stol: (d) => [d.poradie, d.obsah],
  kytica: (d) => d.obraz, domino: (d) => d.obraz, mandala: () => '',
  skladacka: (d) => d.o, bodky: (d) => d.s, triedenie: (d) => d.skupiny, dvojice: (d) => [...d.lave].sort(), pocasie: (d) => (d.q ? [d.q, d.s, d.b ?? -1] : d.s),
  starodavne: (d) => d.v, obkresli: (d) => [d.t, d.veci[d.h]], snehuliak: (d) => d.ciel,
  sedenie: (d) => [...d.texty].sort(), kjedlu: (d) => [[...d.riadky].sort(), d.texty], chybastol: (d) => [d.s, d.chyby.map(String).sort()],
  jednotky: (d) => (d.k === 'ktora' ? [d.v, d.m, d.dole] : d.k === 'naj' ? [...d.moznosti].sort() : d.r), // „3 km = 3 000 ?“ a „5 km = 5 000 ?“ sú pre človeka to isté
};
const akoVidi = (typId, u) => (OBRAZ[typId]
  ? `${typId}|${u.zadanie}|${JSON.stringify(OBRAZ[typId](u.data))}${typId === 'mandala' ? `|${u.odpoved}` : ''}`
  : `${typId}|${u.zadanie}|${u.odpovedText || (u.odpoved === 'volne' ? '' : u.odpoved)}`);

// Ďalší výskyt typu sa žrebuje znova, kým nie je iný ako dnešné predošlé (videne) aj ako úlohy z posledných dní
// (nedavne: odtlačok → dátum, opakovanie.js). Keď už videl všetky, príde tá, ktorú videl najdávnejšie.
function vytvorInu(typId, seed, uroven, kon, videne, nedavne) {
  let prva = null, najstarsia = null;
  // Kto si dáva veľa úloh navyše, minie na svojej úrovni všetky obrázky: potom príde úloha zo susednej (najprv ľahšej).
  for (const u of [0, -1, 1, -2, 2].map((r) => uroven + r).filter((x) => x >= 1 && x <= 10)) {
    for (let pokus = 0; pokus < (u === uroven ? 40 : 12); pokus++) {
      const s = u === uroven ? (pokus ? `${seed}|${pokus}` : seed) : `${seed}|u${u}|${pokus}`;
      const v = vytvorUlohu(typId, s, u, pokus ? { ...kon, k: kon.k + 100 + pokus } : kon);
      v.kluc = odtlacok(akoVidi(typId, v.uloha));
      prva ||= v;
      if (videne.has(v.kluc)) continue;
      const kedy = nedavne?.get(v.kluc);
      if (!kedy) return v;
      if (!najstarsia || kedy < najstarsia.kedy) najstarsia = { v, kedy };
    }
  }
  return najstarsia?.v || prva;
}

/** `jazyk` = sk alebo en (každý hráč má svoj): mení iba texty, druhy úloh a ich poradie v daný deň ostávajú. */
export function ulohaDna(datum, poradie, urovne, nedavne = null, davka = davkaDna(datum), jazyk = 'sk') {
  const typId = davka[poradie];
  const uroven = urovne[typId] ?? 1;
  if (datum < ZACIATOK_V18) { // staršie dni presne ako predtým
    const kolkaty = davka.slice(0, poradie).filter(t => t === typId).length;
    return vytvorUlohu(typId, `${datum}|${typId}|${poradie}`, uroven, { den: cisloDna(datum), k: kolkaty });
  }
  const videne = new Set();
  let k = zaskok(typId, datum), vysledok;
  for (let i = 0; i <= poradie; i++) { // aj skoršie úlohy toho istého typu (rovnaký deň = rovnaké úlohy)
    if (davka[i] !== typId) continue;
    vysledok = vytvorInu(typId, `${datum}|${typId}|${i}`, uroven, kontext(typId, datum, k++, jazyk), videne, nedavne);
    videne.add(vysledok.kluc);
  }
  return vysledok;
}

// „Ešte jedna úloha“ po dávke: najprv typy, ktoré dnes v dávke neboli, potom ostatné. Zadanie z dávky sa nezopakuje.
// Od 30. 12. 2026 je poradie každý deň zamiešané: predtým sa posúvalo iba o jeden typ a navyše začínalo každý deň skoro rovnako.
const EXTRA_ZAMIESANE = '2026-12-30';
const EXTRA_STARE = ['priklady', 'hodiny', 'tvary', 'vahy', 'pamat', 'prislovia', 'postupnosti', 'znamienka', 'kazdodenne', 'pexeso', 'pyramida', 'bludisko'];
export function poradieExtra(datum, davka = davkaDna(datum), oddych = []) {
  if (datum < ZACIATOK_V18) return EXTRA_STARE;
  if (datum >= EXTRA_ZAMIESANE) {
    const rng = vytvorRng(`navyse|${datum}`), bez = bezVyradenych(datum, oddych), typy = Object.keys(TYPY).filter(t => !bez.includes(t));
    const cast = (z) => zamiesajBezSusedov(rng, z, (a, b) => DLHE_V18.includes(a) && DLHE_V18.includes(b));
    return [...cast(typy.filter(t => !davka.includes(t))), ...cast(typy.filter(t => davka.includes(t)))];
  }
  const striedavo = otacanie(datum).flatMap((t, i) => (EXTRA_STARE[i] ? [EXTRA_STARE[i], t] : [t]));
  const od = dniOdV18(datum) % striedavo.length;
  const bez = bezVyradenych(datum, oddych), zoznam = [...striedavo.slice(od), ...striedavo.slice(0, od)].filter(t => !bez.includes(t));
  return [...zoznam.filter(t => !davka.includes(t)), ...zoznam.filter(t => davka.includes(t))];
}

export function extraUloha(datum, k, urovne, nedavne = null, davka = davkaDna(datum), oddych = [], jazyk = 'sk') {
  const vsetky = poradieExtra(datum, davka, oddych);
  if (datum < ZACIATOK_V18) return vytvorUlohu(vsetky[k % vsetky.length], `${datum}|extra|${k}`, urovne[vsetky[k % vsetky.length]] ?? 1, { den: cisloDna(datum), k: 10 + k });
  const dnesne = (typId) => new Set(davka.flatMap((t, i) => (t === typId ? [ulohaDna(datum, i, urovne, nedavne, davka, jazyk).kluc] : [])));
  const vytvor = (typId, j, videne) => vytvorInu(typId, `${datum}|extra|${j}`, urovne[typId] ?? 1, kontext(typId, datum, 10 + j, jazyk), videne, nedavne);
  // Druh, z ktorého už za posledných 10 dní videl všetko (napr. skladačka má 8 obrázkov), sa medzi úlohami navyše vynechá.
  const nove = nedavne?.size ? vsetky.filter((t, j) => { const v = dnesne(t), x = vytvor(t, j, v).kluc; return !nedavne.has(x) && !v.has(x); }) : vsetky;
  const typy = nove.length ? nove : vsetky, typId = typy[k % typy.length], videne = dnesne(typId);
  let vysledok;
  for (let j = k % typy.length; j <= k; j += typy.length) {
    vysledok = vytvor(typId, j, videne);
    videne.add(vysledok.kluc);
  }
  return vysledok;
}

function vytvorUlohu(typId, seed, uroven, kon) {
  const typ = TYPY[typId];
  return { typId, typ, uroven, uloha: typ.vytvor(vytvorRng(seed), uroven, kon) };
}
