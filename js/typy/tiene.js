// Typ úlohy: Tiene. Ktorý čierny tieň patrí k obrázku? Možnosti majú písmená A–H.
//
// Do 1. 1. 2027 sa aj na vysokej úrovni vyberalo medzi rôznymi zvieratami, takže vyššia úroveň nebola ťažšia. Odvtedy:
//   1 tri rôzne veci   2 štyri štvornohé zvieratá   3 tri zvieratá, každé otočené na obe strany
// a od úrovne 4 je to stále TÁ ISTÁ vec (data/siluety.js), ktorej tiene sa líšia iba v niekoľkých častiach, postupne v čoraz menších:
//   4 štyri možnosti, dve veľké časti   5 šesť možností, tri veľké   6 šesť, jedna z troch je malá   7 osem, dve z troch sú malé
//   8 osem, dve malé časti a smer   9 osem, tri najmenšie (osem sliepok: hrebeň, zobák, lalok)   10 osem, štyri malé časti naraz
// Od úrovne 5 sa strieda aj opačná otázka: daný je tieň a hľadá sa obrázok.
// Každá časť je v polovici možností taká a v polovici onaká, odpoveď sa preto nedá uhádnuť podľa toho, čo sa opakuje najčastejšie.
import { zobrazMriezku, jazyk } from '../memo-ui.js';
import { emoji, nazov, platnyObrazok } from '../obrazky.js';
import { cele, celePole } from '../karta.js';
import { poRade } from '../kolobeh.js';
import { SILUETY, silueta, platnaSilueta } from '../data/siluety.js';

const ROZNE_TVARY = [14, 33, 67, 57, 36, 34, 53, 28, 2, 41, 24, 35, 43, 48, 7, 38, 45, 51, 52, 54, 59, 63, 68, 27, 95];
const STVORNOHE = [14, 15, 16, 17, 18, 19, 20, 21, 25, 26, 30, 31, 85, 90];
const BOKOM = [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 25, 26, 30, 31, 85, 90];
const ROZNE = [[ROZNE_TVARY, 3], [STVORNOHE, 4], [BOKOM, 3]]; // úrovne 1 až 3: [z čoho, koľko rôznych]; na tretej je každé aj zrkadlovo

const ZRKADLO = 64; // k číslu podoby: kresba je otočená na druhú stranu
/** Časti kresby od najväčšieho rozdielu po najmenší (čísla častí). */
const odNajvacsej = (i) => SILUETY[i].casti.map((_, b) => b).sort((a, b) => SILUETY[i].casti[b].bodov - SILUETY[i].casti[a].bodov);
const SEST = [1, 2, 3, 4, 5, 6], OSEM = [0, 1, 2, 3, 4, 5, 6, 7], DOKOLA = [0, 1, 3, 7, 15, 14, 12, 8]; // bity = ktoré časti sú v druhej podobe
// úrovne 4 až 10: ktoré časti sa porovnávajú, podoby a či sa porovnáva aj smer
const ROVNAKE = [
  { casti: (c) => c.slice(0, 2), podoby: [0, 1, 2, 3] },
  { casti: (c) => c.slice(0, 3), podoby: SEST },
  { casti: (c) => [c[0], c[1], c[3]], podoby: SEST },
  { casti: (c) => [c[0], c[2], c[3]], podoby: OSEM },
  { casti: (c) => c.slice(-2), podoby: OSEM, smer: true },
  { casti: (c) => c.slice(-3), podoby: OSEM, najviac: 200 },
  { casti: (c) => c.slice(-4), podoby: DOKOLA, najviac: 240 },
];
const priemer = (i, casti) => Math.exp(casti.reduce((s, b) => s + Math.log(SILUETY[i].casti[b].bodov), 0) / casti.length);
/** Kresby, ktoré sa na úroveň hodia: pri smere iba nesúmerné, hore iba tie, čo majú naozaj malé rozdiely. */
const KRESBY = ROVNAKE.map(({ casti, smer, najviac }) => SILUETY.map((_, i) => i).filter((i) => (!smer || SILUETY[i].smer) && (!najviac || priemer(i, casti(odNajvacsej(i))) <= najviac)));

const T = {
  sk: {
    popis: 'Ktorý tieň patrí k tomuto obrázku?', opak: 'Ktorému obrázku patrí tento tieň?', pozor: 'Pozor aj na smer.', nap: 'Všimni si, ktorým smerom sa pozerá a aké má obrysy.',
    lisia: 'Líšia sa iba v tomto: {c}.', nesedi: ['Na tieni {p} nesedí: {c}.', 'Na obrázku {p} nesedí: {c}.'], smer: 'smer', vys: ['Správny je tieň {p}.', 'Správny je obrázok {p}.'], tien: 'tieň',
  },
  cs: {
    popis: 'Který stín patří k tomuhle obrázku?', opak: 'Kterému obrázku patří tenhle stín?', pozor: 'Pozor i na směr.', nap: 'Všimni si, kterým směrem se dívá a jaké má obrysy.',
    lisia: 'Liší se jen v tomhle: {c}.', nesedi: ['Na stínu {p} nesedí: {c}.', 'Na obrázku {p} nesedí: {c}.'], smer: 'směr', vys: ['Správný je stín {p}.', 'Správný je obrázek {p}.'], tien: 'stín',
  },
  en: {
    popis: 'Which shadow matches this picture?', opak: 'Which picture does this shadow belong to?', pozor: 'Mind the direction too.', nap: 'Notice which way it faces and what its outline looks like.',
    lisia: 'They differ only in: {c}.', nesedi: ['On shadow {p} this doesn’t match: {c}.', 'On picture {p} this doesn’t match: {c}.'], smer: 'direction', vys: ['Shadow {p} is the right one.', 'Picture {p} is the right one.'], tien: 'shadow',
  },
};
const PISMENA = 'ABCDEFGH';
const JAZYKY = ['sk', 'cs', 'en'];
const tien = ([i, z]) => `<span class="t-emoji tn-tien${z ? ' t-zrkadlo' : ''}" aria-hidden="true">${emoji(i)}</span>`;
const farebny = (i, j) => `<div class="tn-obr"><span class="t-emoji" role="img" aria-label="${nazov(i, j)}">${emoji(i)}</span></div>`;
/** Kresba v danej podobe, farebná alebo ako tieň. */
const kresba = (i, v, cierna) => `<span class="tn-k${cierna ? ' tn-cierna' : ''}${v & ZRKADLO ? ' t-zrkadlo' : ''}" aria-hidden="true">${silueta(i, v)}</span>`;
const vzorKresba = ({ s, v, b }, ok, j) => `<div class="tn-obr tn-kr" role="img" aria-label="${b ? T[j].tien : SILUETY[s].meno[JAZYKY.indexOf(j)]}">${kresba(s, v[ok], b)}</div>`;
const jeKresba = (d) => d.s !== undefined;

/** Čím sa možnosť líši od správnej: názvy častí, prípadne smer. */
function coNesedi({ s, v, c, j }, k, ok) {
  const rozne = v[k] ^ v[ok];
  return [...c.filter((b) => (rozne >> b) & 1).map((b) => SILUETY[s].casti[b].co[JAZYKY.indexOf(j)]), ...(rozne & ZRKADLO ? [T[j].smer] : [])];
}
const veta = (d, k, casti) => T[d.j].nesedi[d.b].replace('{p}', PISMENA[k]).replace('{c}', casti.join(', '));

function rozne(rng, u, j) {
  const [sada, pocet] = ROZNE[u - 1];
  const veci = rng.zamiesaj(sada).slice(0, pocet), hlavny = veci[0];
  const moznosti = rng.zamiesaj([...veci.map((i) => [i, 0]), ...(u === 3 ? veci.map((i) => [i, 1]) : [])]);
  return { ok: moznosti.findIndex(([i, z]) => i === hlavny && !z), data: { o: hlavny, moznosti, j }, napoveda: T[j].nap, smer: u === 3 };
}

function rovnake(rng, u, j, kontext) {
  const { casti, podoby, smer } = ROVNAKE[u - 4];
  const s = poRade(rng, KRESBY[u - 4], kontext);
  const c = casti(odNajvacsej(s));
  // čo sa neporovnáva, je na všetkých možnostiach rovnaké, ale zakaždým môže byť iné
  const zaklad = SILUETY[s].casti.reduce((x, _, b) => (c.includes(b) ? x : x | (rng.cislo(0, 1) << b)), 0) | (smer ? 0 : rng.cislo(0, 1) * ZRKADLO);
  const miesta = smer ? [...c, 6] : c; // 6. bit = ZRKADLO
  const posun = rng.cislo(0, 2 ** miesta.length - 1);
  const v = rng.zamiesaj(podoby.map((x) => miesta.reduce((y, bit, n) => y | ((((x ^ posun) >> n) & 1) << bit), zaklad)));
  const b = u >= 5 ? rng.cislo(0, 1) : 0;
  const mena = [...c.map((x) => SILUETY[s].casti[x].co[JAZYKY.indexOf(j)]), ...(smer ? [T[j].smer] : [])];
  const ok = rng.cislo(0, v.length - 1);
  const f = v[ok] & miesta.reduce((x, bit) => x | (1 << bit), 0); // správna podoba, iba to, čo sa porovnáva: podľa nej sa pozná tá istá úloha (OBRAZ v davka.js)
  return { ok, data: { s, v, c, b, f, j }, napoveda: T[j].lisia.replace('{c}', mena.join(', ')), smer };
}

export default {
  id: 'tiene',
  nazov: 'Tiene',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven)), j = jazyk(kontext);
    const { ok, data, napoveda, smer } = u <= 3 ? rozne(rng, u, j) : rovnake(rng, u, j, kontext);
    const opak = data.b ? 1 : 0;
    return {
      zadanie: (opak ? T[j].opak : T[j].popis) + (smer ? ` ${T[j].pozor}` : ''),
      odpoved: ok,
      odpovedText: PISMENA[ok],
      napoveda,
      vysvetlenie: T[j].vys[opak].replace('{p}', PISMENA[ok]),
      data,
    };
  },

  over(uloha, vstup) { return vstup === uloha.odpoved; },
  /** Najdlhšia rada, aká môže prísť po omyle (hlavny.js jej drží miesto). */
  rada: ({ napoveda, odpoved, data }) => (jeKresba(data) ? data.v.map((_, k) => veta(data, k, coNesedi(data, k, odpoved))).sort((a, b) => b.length - a.length)[0] : napoveda),

  zobraz(kontajner, uloha, priOdpovedi) {
    const d = uloha.data, ok = uloha.odpoved, moja = jeKresba(d), pocet = (moja ? d.v : d.moznosti).length;
    const vzor = moja ? vzorKresba(d, ok, d.j) : farebny(d.o, d.j), stred = pocet === 8; // osem možností stojí okolo vzoru
    let posledna = 0;
    const mriezka = zobrazMriezku(kontajner, {
      popis: uloha.zadanie,
      zadanieHtml: stred ? '' : vzor,
      stred: stred ? vzor : '',
      bunky: Array.from({ length: pocet }, (_, k) => `${moja ? kresba(d.s, d.v[k], !d.b) : tien(d.moznosti[k])}<span class="tn-pismeno">${PISMENA[k]}</span>`),
      stlpce: pocet === 4 ? 2 : 3,
      spravna: ok,
      velkost: `tiene${moja ? ` tn-kr tn-${pocet}` : ''}`,
    }, (k) => { posledna = k; priOdpovedi(k); });
    return !moja ? mriezka : { ...mriezka, napoveda: (v, text) => mriezka.napoveda(v, text && veta(d, posledna, coNesedi(d, posledna, ok))) };
  },

  popisOdpovede: (vstup) => PISMENA[vstup] ?? '',
  obrazok: ({ data: d, odpoved: ok }, vstupy) => ({ ...(jeKresba(d) ? { s: d.s, v: d.v, b: d.b } : { o: d.o, m: d.moznosti }), ok, tl: vstupy.filter(Number.isInteger).slice(0, 4) }),
  nahlad(x) {
    const moja = x.s !== undefined, moznosti = moja ? x.v : x.m;
    if (!Array.isArray(moznosti) || !moznosti.length || moznosti.length > 8) return '';
    if (moja ? !platnaSilueta(x.s) || !celePole(x.v, 0, 127) : !platnyObrazok(x.o) || !x.m.every((m) => Array.isArray(m) && platnyObrazok(m[0]) && cele(m[1], 0, 1) !== null)) return '';
    const ok = cele(x.ok, 0, moznosti.length - 1), b = x.b ? 1 : 0;
    if (moja && ok === null) return '';
    const stav = (k) => (k === ok ? 'ok' : Array.isArray(x.tl) && x.tl.includes(k) ? 'zle' : '');
    return `${moja ? vzorKresba({ s: x.s, v: x.v, b }, ok, 'sk') : farebny(x.o, 'sk')}<div class="nh-volby">${moznosti.map((m, k) => `<span class="nh-m ${stav(k)}">${moja ? kresba(x.s, m, !b) : tien(m)}<b>${PISMENA[k]}${{ ok: ' ✓', zle: ' ✗', '': '' }[stav(k)]}</b></span>`).join('')}</div>`;
  },
};
