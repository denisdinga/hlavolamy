// Typ úlohy: Obleč sa podľa počasia. Vyberajú sa veci do dažďa, na svadbu, na túru…, potom Hotovo.
// Od 30. 12. 2026 šesť druhov otázok, nech to nie je iba vyklikávanie, ale aj na zamyslenie:
//   VYBER   čo sa hodí                                   NIE      čo nebudeš potrebovať
//   ROBIT   z pripravených vecí zistiť, čo sa chystá     DVA      dva plány v jeden deň, treba veci na oba
//   CENA    vhodné veci, ktoré stoja spolu presne toľko  NAJVIAC  čo najviac vhodných vecí za peniaze, ktoré máš
//
// Úrovne (na väčšine sa striedajú dva druhy, nech nepríde dva dni po sebe to isté):
//   1 VYBER 1+2 s počtom        2 VYBER 2+3 s počtom           3 VYBER 3+4 / ROBIT z 3 možností   4 NIE 3+4 / ROBIT zo 4 podobných
//   5 DVA 4+3 / NIE na dva plány 3+4   6 CENA 2 z 3 po 5 € / DVA 5+4                               7 CENA 2 zo 4 / NAJVIAC 2 zo 4
//   8 CENA 3 z 5 / NAJVIAC 3 z 5     9 CENA bez počtu / CENA na dva plány     10 CENA na dva plány bez počtu / NAJVIAC na dva plány
import { jazyk } from '../memo-ui.js';
import { formatuj } from '../rng.js';
import { karta, cele, celePole, vyberViac } from '../karta.js';
import { emoji, nazov, obr, platnyObrazok } from '../obrazky.js';

const S = (e, sk, cs, en, dobre, zle) => ({ e, sk, cs, en, dobre, zle });
// Situácie (poradie nemeniť, číslo je vo výsledkoch). Iba veci, o ktorých nie je spor: nejasné sa neponúkajú vôbec.
export const SITUACIE = [
  S('🌧️', 'Vonku prší. Čo si vezmeš so sebou?', 'Venku prší. Co si vezmeš s sebou?', 'It is raining. What will you take?',
    [35, 127, 100], [129, 130, 131, 105, 133, 45, 110, 118, 112]),
  S('❄️', 'Sneží a mrzne. Čo si oblečieš?', 'Sněží a mrzne. Co si oblečeš?', 'It is snowing and freezing. What will you wear?',
    [100, 103, 104, 127, 102], [130, 131, 105, 45, 91, 110, 118, 112, 40]),
  S('☀️', 'Je horúci slnečný deň. Čo si vezmeš?', 'Je horký slunečný den. Co si vezmeš?', 'It is a hot sunny day. What will you take?',
    [105, 129, 133, 134, 130], [103, 104, 100, 45, 91, 107, 108, 142, 143, 144, 110, 118]),
  S('🏖️', 'Ideš sa kúpať k vode. Čo si zbalíš?', 'Jdeš se koupat k vodě. Co si sbalíš?', 'You are going swimming. What will you pack?',
    [131, 133, 105, 134, 129], [103, 104, 100, 45, 108, 91, 93, 142, 143, 144, 110, 40, 106]),
  S('⛰️', 'Ideš na túru do hôr. Čo si zbalíš?', 'Jdeš na túru do hor. Co si sbalíš?', 'You are going hiking. What will you pack?',
    [127, 128, 135, 134, 100], [101, 136, 131, 93, 91, 46, 39, 118, 137, 106]),
  S('💒', 'Ideš na svadbu. Čo sa hodí?', 'Jdeš na svatbu. Co se hodí?', 'You are going to a wedding. What fits?',
    [101, 136, 137, 138, 44], [131, 130, 127, 45, 109, 108, 107, 142, 143, 118, 106, 110]),
  S('🌱', 'Ideš pracovať do záhrady. Čo si vezmeš?', 'Jdeš pracovat na zahradu. Co si vezmeš?', 'You are going gardening. What will you take?',
    [103, 105, 127, 134], [136, 101, 131, 91, 93, 40, 143, 142, 144, 110, 137, 138, 46]),
  S('🛒', 'Ideš na nákup. Čo si vezmeš?', 'Jdeš na nákup. Co si vezmeš?', 'You are going shopping. What will you take?',
    [139, 140, 141], [131, 45, 93, 91, 108, 143, 142, 110, 118, 107, 109, 133]),
  S('🎿', 'Ideš si zalyžovať. Čo si vezmeš?', 'Jdeš si zalyžovat. Co si vezmeš?', 'You are going skiing. What will you take?',
    [143, 103, 104, 100, 102], [130, 131, 105, 45, 91, 110, 93, 137, 118, 108, 112]), // 8
  S('🚲', 'Ideš na výlet na bicykli. Čo si vezmeš?', 'Jedeš na výlet na kole. Co si vezmeš?', 'You are going on a bike trip. What will you take?',
    [34, 132, 134, 128, 135], [110, 116, 93, 109, 92, 142, 39, 101, 143, 118, 136, 40, 46]),
  S('🛷', 'Ideš sa sánkovať. Čo si vezmeš?', 'Jdeš sáňkovat. Co si vezmeš?', 'You are going sledging. What will you take?',
    [142, 103, 104, 100, 127], [130, 131, 105, 92, 108, 112, 115, 110, 45, 118, 101]),
  S('🏡', 'Ideš opraviť plot. Čo si vezmeš?', 'Jdeš opravit plot. Co si vezmeš?', 'You are going to mend the fence. What will you take?',
    [45, 108, 106, 103], [131, 101, 137, 91, 93, 110, 144, 143, 142, 138, 112, 159]),
  S('🍲', 'Ideš variť obed. Čo budeš potrebovať?', 'Jdeš vařit oběd. Co budeš potřebovat?', 'You are going to cook lunch. What will you need?',
    [110, 77, 7, 10, 76], [45, 108, 131, 35, 91, 143, 116, 142, 127, 129, 128, 107, 137]),
  S('🎂', 'Ideš na narodeninovú oslavu. Čo sa hodí?', 'Jdeš na oslavu narozenin. Co se hodí?', 'You are going to a birthday party. What fits?',
    [138, 137, 159, 63, 150], [45, 108, 107, 109, 110, 106, 118, 142, 143, 131]), // 13
];
const POCASIE = 3, NAKUP = 7; // situácie 0 až 2 sú počasie, ostatné činnosti
// Činnosť ako odpoveď na „Čo sa chystáš robiť?“ [sk, cs, en] a ako časť dňa po slove „Ráno“ alebo „potom“.
const ROBOTA = {
  3: [['kúpať sa', 'koupat se', 'go swimming'], ['sa ideš kúpať k vode', 'se jdeš koupat k vodě', 'you are going swimming']],
  4: [['ísť na túru', 'jít na túru', 'go hiking'], ['ideš na túru', 'jdeš na túru', 'you are going hiking']],
  5: [['ísť na svadbu', 'jít na svatbu', 'go to a wedding'], ['ideš na svadbu', 'jdeš na svatbu', 'you are going to a wedding']],
  6: [['pracovať v záhrade', 'pracovat na zahradě', 'work in the garden'], ['pracuješ v záhrade', 'pracuješ na zahradě', 'you are working in the garden']],
  7: [['nakupovať', 'nakupovat', 'go shopping'], ['ideš na nákup', 'jdeš na nákup', 'you are going shopping']],
  8: [['lyžovať', 'lyžovat', 'go skiing'], ['ideš lyžovať', 'jdeš lyžovat', 'you are going skiing']],
  9: [['ísť na bicykel', 'projet se na kole', 'go cycling'], ['ideš na výlet na bicykli', 'jedeš na výlet na kole', 'you are going on a bike trip']],
  10: [['sánkovať sa', 'sáňkovat', 'go sledging'], ['sa ideš sánkovať', 'jdeš sáňkovat', 'you are going sledging']],
  11: [['opraviť plot', 'opravit plot', 'mend the fence'], ['opravuješ plot', 'opravuješ plot', 'you are mending the fence']],
  12: [['variť obed', 'vařit oběd', 'cook lunch'], ['varíš obed', 'vaříš oběd', 'you are cooking lunch']],
  13: [['ísť na oslavu', 'jít na oslavu', 'go to a party'], ['ideš na oslavu narodenín', 'jdeš na oslavu narozenin', 'you are going to a birthday party']],
};
const VONKU = [['Vonku prší a', 'Venku prší a', 'It is raining and'], ['Sneží, mrzne a', 'Sněží, mrzne a', 'It is snowing and'], ['Je horúco a', 'Je horko a', 'It is hot and']];
// Dva plány v jeden deň: počasie a činnosť, alebo dve činnosti, ktoré sa dajú stihnúť za sebou.
export const DVOJICE_P = [[0, 5], [7, 12], [2, 9], [6, 5], [1, 7], [11, 13], [4, 13], [2, 11], [9, 3], [0, 13], [8, 13], [6, 12], [1, 5], [7, 3], [10, 12], [2, 6], [7, 4], [0, 7], [11, 3], [1, 13],
  [6, 13], [2, 5], [7, 13], [10, 13], [2, 7], [9, 13], [3, 12], [7, 5]];
// Ceny v eurách [od, do]; v češtine ×10 Kč, v angličtine libry. Čo tu nie je, v úlohách s nákupom nepríde (klavír, jedna skrutka…).
const CENY = { 35: [8, 20], 39: [3, 8], 40: [10, 20], 45: [8, 18], 46: [3, 8], 63: [2, 4], 100: [50, 90], 101: [30, 70], 102: [3, 8], 103: [8, 20], 104: [8, 20], 105: [10, 20], 106: [6, 15], 107: [20, 35],
  109: [20, 40], 110: [15, 35], 112: [4, 10], 118: [2, 4], 127: [45, 80], 128: [25, 50], 129: [10, 30], 130: [12, 30], 131: [15, 35], 132: [8, 20], 133: [6, 15], 134: [2, 4], 135: [5, 12], 136: [30, 50],
  137: [10, 30], 138: [10, 40], 139: [15, 35], 141: [10, 30], 142: [25, 50], 144: [40, 70], 150: [3, 8], 159: [18, 35] };

export const [VYBER, NIE, ROBIT, DVA, CENA, NAJVIAC] = [0, 1, 2, 3, 4, 5];
// d = koľko vecí je správnych, z = koľko nesprávnych (pri ROBIT vecí a iných možností); zo = z koľkých vhodných sa vyberá; dva = na dva plány
export const UROVNE = [
  [{ q: VYBER, d: 1, z: 2, pocet: true }],
  [{ q: VYBER, d: 2, z: 3, pocet: true }],
  [{ q: VYBER, d: 3, z: 4 }, { q: ROBIT, d: 3, z: 2 }],
  [{ q: NIE, d: 3, z: 4 }, { q: ROBIT, d: 3, z: 3, podobne: true }],
  [{ q: DVA, d: 4, z: 3 }, { q: NIE, d: 3, z: 4, dva: true }],
  [{ q: CENA, d: 2, z: 2, zo: 3, krok: 5 }, { q: DVA, d: 5, z: 4 }],
  [{ q: CENA, d: 2, z: 2, zo: 4 }, { q: NAJVIAC, z: 2, zo: 4 }],
  [{ q: CENA, d: 3, z: 2, zo: 5 }, { q: NAJVIAC, z: 2, zo: 5 }],
  [{ q: CENA, d: 0, z: 3, zo: 5 }, { q: CENA, d: 3, z: 3, zo: 6, dva: true }],
  [{ q: CENA, d: 0, z: 3, zo: 6, dva: true }, { q: NAJVIAC, z: 3, zo: 6, dva: true }],
];

/* ---------- Čo sa kam hodí ---------- */
const dvoje = (a, b) => { // [správne, nesprávne] pre dva plány naraz; v počasí nesmie prekážať ani vec na činnosť (kabát v horúčave)
  const A = SITUACIE[a], B = SITUACIE[b];
  const dobre = [...new Set([...A.dobre, ...B.dobre])].filter((v) => a >= POCASIE || !(A.zle.includes(v) || B.zle.includes(v)));
  return [dobre, A.zle.filter((v) => B.zle.includes(v))];
};
const veciTemy = (t) => (Array.isArray(t) ? dvoje(...t) : [SITUACIE[t].dobre, SITUACIE[t].zle]);
const maCenu = (v, krok = 1) => CENY[v] && Math.floor(CENY[v][1] / krok) * krok >= CENY[v][0];
const rad = (n) => Array.from({ length: n }, (_, i) => i);
/** Ktoré iné činnosti pripravené veci vylučujú (a koľkými vecami). */
const vylucene = (veci, s) => rad(SITUACIE.length).filter((p) => p >= POCASIE && p !== s)
  .map((p) => [p, veci.filter((v) => SITUACIE[p].zle.includes(v)).length]).filter(([, n]) => n > 0);
const vyberN = (p, n) => (n === 0 ? [[]] : p.flatMap((x, i) => vyberN(p.slice(i + 1), n - 1).map((r) => [x, ...r])));

/** Pri otázke „Čo sa chystáš robiť?“ sa neukáže vec, ktorá odpoveď rovno prezradí (sánky pri sánkovaní, lyže pri lyžovaní, torta pri oslave). */
const bezPrezradenia = (s, veci) => veci.filter((v) => emoji(v) !== SITUACIE[s].e);

/** Témy, z ktorých sa dá úloha tohto druhu postaviť. */
export function temy(sp) {
  const dva = sp.q === DVA || sp.dva;
  const vsetky = (dva ? DVOJICE_P : rad(SITUACIE.length)).filter((t) => sp.q < CENA || ![t].flat().includes(NAKUP)); // na nákupe sa dá kúpiť čokoľvek
  return vsetky.filter((t) => {
    const [dobre, zle] = veciTemy(t);
    if (sp.q === ROBIT) return t >= POCASIE && vyberN(bezPrezradenia(t, dobre), sp.d).some((v) => vylucene(v, t).length >= sp.z);
    if (sp.q === NIE) return zle.length >= sp.d && dobre.length >= sp.z;
    if (sp.q === CENA || sp.q === NAJVIAC) {
      const n = dobre.filter((v) => maCenu(v, sp.krok)).length; // aspoň o jednu menej, ako je v predpise: svadba a lyže majú štyri
      return n >= Math.max(3, dva ? sp.zo : Math.min(sp.zo, 4)) && zle.filter((v) => maCenu(v, sp.krok)).length >= sp.z;
    }
    return dobre.length >= sp.d && zle.length >= sp.z;
  });
}
/** Čo príde v ktorom kole: druhy otázok sa striedajú, téma je vždy tá najdlhšie nepoužitá a nemá nič spoločné s predošlými úlohami. */
const KOLA = 240, PLANY = [];
const plan = (u) => (PLANY[u] ??= (() => {
  const druhy = UROVNE[u].map(temy), naposledy = druhy.map((d) => d.map((_, x) => x - 1000)), von = [];
  for (let i = 0; i < KOLA; i++) {
    const k = i % druhy.length, situacie = (x) => [druhy[k][x]].flat();
    const poRade = druhy[k].map((_, x) => x).sort((a, b) => naposledy[k][a] - naposledy[k][b]).filter((x, n) => n === 0 || i - naposledy[k][x] >= 14);
    const volna = (kol) => { const bolo = von.slice(-kol).flatMap(([, t]) => t); return poRade.find((x) => !situacie(x).some((s) => bolo.includes(s))); };
    const x = volna(3) ?? volna(2) ?? volna(1) ?? poRade[0];
    naposledy[k][x] = i;
    von.push([k, druhy[k][x]]);
  }
  return von;
})());

/* ---------- Nákup: ceny, pri ktorých je správny výber práve jeden ---------- */
const sucet = (p) => p.reduce((a, b) => a + b, 0);
function nakup(rng, dobre, zle, { q, d, krok = 1 }) {
  let zaloha = null;
  for (let pokus = 0; pokus < 300; pokus++) {
    const cena = new Map(), pouzite = new Set();
    for (const v of [...dobre, ...zle]) { // vhodné veci majú každá inú cenu, nevhodná môže stáť toľko čo vhodná
      const [od, po] = CENY[v], moz = [];
      for (let c = Math.ceil(od / krok) * krok; c <= po; c += krok) if (!pouzite.has(c)) moz.push(c);
      if (!moz.length) break;
      const c = rng.vyber(moz);
      cena.set(v, c);
      if (dobre.includes(v)) pouzite.add(c);
    }
    if (cena.size < dobre.length + zle.length) continue;
    const za = (p) => sucet(p.map((v) => cena.get(v)));
    if (q === NAJVIAC) {
      const poradie = [...dobre].sort((a, b) => cena.get(a) - cena.get(b)), n = dobre.length - 2; // dve najdrahšie sa už nezmestia
      const spolu = za(poradie.slice(0, n)), dalsia = cena.get(poradie[n]), posledna = cena.get(poradie[n - 1]);
      const sumy = rad(dalsia - posledna).map((i) => spolu + i).filter((x) => x % 5 === 0);
      if (!sumy.length) continue;
      const v = { cena, spravne: poradie.slice(0, n), suma: rng.vyber(sumy) };
      // lákadlo: vec, čo sa nehodí, je lacnejšia ako niektorá správna
      if (zle.some((x) => cena.get(x) < posledna)) return v;
      zaloha ??= v;
      continue;
    }
    const velkosti = d ? [d] : rad(dobre.length).map((i) => i + 1);
    const skupiny = velkosti.flatMap((n) => vyberN(dobre, n)), sumy = skupiny.map(za);
    const jedine = skupiny.filter((p, i) => p.length >= 2 && p.length < dobre.length && sumy.filter((s) => s === sumy[i]).length === 1);
    if (!jedine.length) continue;
    const spravne = rng.vyber(jedine), suma = za(spravne), v = { cena, spravne, suma };
    if (krok > 1) return v;
    // lákadlo: s jednou nevhodnou vecou vyjde tá istá suma, preto sa treba pozerať aj na to, čo sa hodí
    const lakadla = zle.flatMap((x) => (d ? vyberN(dobre, d - 1) : [1, 2].flatMap((n) => vyberN(dobre, n))).map((p) => [x, suma - za(p)]))
      .filter(([x, c]) => c >= CENY[x][0] && c <= CENY[x][1]);
    if (lakadla.length) { const [x, c] = rng.vyber(lakadla); cena.set(x, c); return v; }
    zaloha ??= v;
  }
  return zaloha;
}

/* ---------- Texty ---------- */
const vec = { sk: (n) => (n === 1 ? 'vec' : n < 5 ? 'veci' : 'vecí'), cs: (n) => (n === 1 ? 'věc' : n < 5 ? 'věci' : 'věcí'), en: (n) => `thing${n === 1 ? '' : 's'}` };
const T = {
  sk: { hotovo: 'Hotovo', vyber: (n) => `Vyber ${n}\u00a0${vec.sk(n)}.`, vsetko: 'Vyber všetko, čo sa hodí.', nie: 'Vyber všetko, čo nebudeš potrebovať.', dva: 'Vyber všetko, čo budeš potrebovať.',
    robit: 'Toto máš pripravené. Čo sa chystáš robiť?', cena: (n, c) => `Kúp ${n ? `${n}\u00a0${vec.sk(n)}` : 'veci'}, ktoré sa hodia, presne za ${c}.`, najviac: (c) => `Máš ${c}. Kúp čo najviac vecí, ktoré sa hodia.`,
    den: (a, b) => `Ráno ${a}, potom ${b}.`,
    nap: (n) => `${n === 1 ? 'Správna vec je len 1' : n < 5 ? `Správne veci sú ${n}` : `Správnych vecí je ${n}`}. Predstav si, že tam stojíš.`,
    napNie: (n) => `Zbytočné veci sú ${n}. Predstav si, že tam stojíš.`, napRobit: (s) => `Pomôže ti toto: ${s}.`, napDva: (n) => `${n < 5 ? `Správne veci sú ${n}` : `Správnych vecí je ${n}`}. Prejdi si najprv jedno, potom druhé.`,
    napCena: (s) => `Nehodí sa: ${s}. Zvyšné ceny skús sčítať.`, napNajviac: (s) => `Nehodí sa: ${s}. Zo zvyšku začni najlacnejšími.`,
    vys: (s) => `Hodí sa: ${s}.`, vysNie: (s) => `Netreba: ${s}.`, vysRobit: (s) => `Správne je: ${s}.`, vysCena: (s) => `${s}.`, vysNajviac: (s, m) => `${s}. Viac vecí sa za ${m} kúpiť nedá.` },
  cs: { hotovo: 'Hotovo', vyber: (n) => `Vyber ${n}\u00a0${vec.cs(n)}.`, vsetko: 'Vyber všechno, co se hodí.', nie: 'Vyber všechno, co nebudeš potřebovat.', dva: 'Vyber všechno, co budeš potřebovat.',
    robit: 'Tohle máš připravené. Co se chystáš dělat?', cena: (n, c) => `Kup ${n ? `${n}\u00a0${vec.cs(n)}` : 'věci'}, které se hodí, přesně za ${c}.`, najviac: (c) => `Máš ${c}. Kup co nejvíc věcí, které se hodí.`,
    den: (a, b) => `Ráno ${a}, potom ${b}.`,
    nap: (n) => `${n === 1 ? 'Správná věc je jen 1' : n < 5 ? `Správné věci jsou ${n}` : `Správných věcí je ${n}`}. Představ si, že tam stojíš.`,
    napNie: (n) => `Zbytečné věci jsou ${n}. Představ si, že tam stojíš.`, napRobit: (s) => `Pomůže ti tohle: ${s}.`, napDva: (n) => `${n < 5 ? `Správné věci jsou ${n}` : `Správných věcí je ${n}`}. Projdi si nejdřív jedno, potom druhé.`,
    napCena: (s) => `Nehodí se: ${s}. Zbylé ceny zkus sečíst.`, napNajviac: (s) => `Nehodí se: ${s}. Ze zbytku začni nejlevnějšími.`,
    vys: (s) => `Hodí se: ${s}.`, vysNie: (s) => `Netřeba: ${s}.`, vysRobit: (s) => `Správně je: ${s}.`, vysCena: (s) => `${s}.`, vysNajviac: (s, m) => `${s}. Víc věcí se za ${m} koupit nedá.` },
  en: { hotovo: 'Done', vyber: (n) => `Pick ${n}\u00a0${vec.en(n)}.`, vsetko: 'Pick everything that fits.', nie: 'Pick everything you will not need.', dva: 'Pick everything you will need.',
    robit: 'This is what you have ready. What are you going to do?', cena: (n, c) => `Buy ${n ? `${n}\u00a0${vec.en(n)}` : 'things'} that fit, for exactly ${c}.`, najviac: (c) => `You have ${c}. Buy as many things that fit as you can.`,
    den: (a, b) => `In the morning ${a}, then ${b}.`,
    nap: (n) => `${n === 1 ? 'There is 1 right thing' : `There are ${n} right things`}. Imagine you are there.`,
    napNie: (n) => `There are ${n} things you do not need. Imagine you are there.`, napRobit: (s) => `This is the clue: ${s}.`, napDva: (n) => `There are ${n} right things. Go through one plan first, then the other.`,
    napCena: (s) => `These do not fit: ${s}. Try adding up the other prices.`, napNajviac: (s) => `These do not fit: ${s}. Start with the cheapest of the rest.`,
    vys: (s) => `These fit: ${s}.`, vysNie: (s) => `Not needed: ${s}.`, vysRobit: (s) => `The answer is: ${s}.`, vysCena: (s) => `${s}.`, vysNajviac: (s, m) => `${s}. You cannot buy more things for ${m}.` },
};
const PORADIE_J = { sk: 0, cs: 1, en: 2 };
const peniaze = (c, j) => (j === 'cs' ? `${formatuj(c * 10)}\u00a0Kč` : j === 'en' ? `£${c}` : `${c}\u00a0€`);
const robota = (s, j) => ROBOTA[s][0][PORADIE_J[j]];
const oznam = (t, j) => {
  const i = PORADIE_J[j];
  if (!Array.isArray(t)) return SITUACIE[t][j].slice(0, SITUACIE[t][j].indexOf('. ') + 1);
  const [a, b] = t;
  return a < POCASIE ? `${VONKU[a][i]} ${ROBOTA[b][1][i]}.` : T[j].den(ROBOTA[a][1][i], ROBOTA[b][1][i]);
};
const veta = (s, j) => s.map((i) => `${emoji(i)}\u00a0${nazov(i, j)}`).join(', ');
/** „6 + 20 + 9 = 35 €“ v poradí, v akom sú veci na obrazovke. Tie správne sú zvýraznené aj s cenou, s názvami by bola veta pridlhá. */
const sucetCien = (ceny, j) => `${ceny.map((c) => (j === 'en' ? peniaze(c, j) : formatuj(j === 'cs' ? c * 10 : c))).join(' + ')} = ${peniaze(sucet(ceny), j)}`;
const vzostupne = (p) => [...p].sort((a, b) => a - b);

export default {
  id: 'pocasie',
  nazov: 'Obleč sa podľa počasia',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven)) - 1;
    const j = jazyk(kontext), t = T[j];
    const zreb = rng.cislo(0, KOLA - 1);
    const [ktory, tema] = plan(u)[(Number.isInteger(kontext?.kolo) ? kontext.kolo + (kontext?.k || 0) : zreb) % KOLA];
    const sp = UROVNE[u][ktory], [s, b] = Array.isArray(tema) ? tema : [tema, -1];
    const [dobre, zle] = veciTemy(tema);
    const zaklad = { q: sp.q, s, ...(b >= 0 ? { b } : {}), j };
    const vhodne = (n, zCoho = dobre) => {
      if (b < 0) return rng.zamiesaj(zCoho).slice(0, n);
      // dva plány: z každého dve veci, ktoré na ten druhý netreba, ak ich toľko je
      const iba = (x, y) => rng.zamiesaj(SITUACIE[x].dobre.filter((v) => zCoho.includes(v) && !SITUACIE[y].dobre.includes(v))).slice(0, 2);
      const zaciatok = [...iba(s, b), ...iba(b, s)];
      return [...zaciatok, ...rng.zamiesaj(zCoho.filter((v) => !zaciatok.includes(v)))].slice(0, n);
    };
    const nevhodne = (n, zCoho = zle) => rng.zamiesaj(zCoho).slice(0, n);

    if (sp.q === ROBIT) {
      const moznostiVeci = rng.zamiesaj(vyberN(bezPrezradenia(s, dobre), sp.d)).map((v) => [v, rng.zamiesaj(vylucene(v, s))]).filter(([, p]) => p.length >= sp.z);
      // ťažšie: iné možnosti sú také, na ktoré by sa časť vecí tiež hodila (rukavice a topánky aj na sánky)
      const spolocne = (veci, p) => veci.filter((v) => SITUACIE[p].dobre.includes(v)).length;
      const podobne = ([v, ine]) => [...ine].sort((x, y) => spolocne(v, y[0]) - spolocne(v, x[0])).slice(0, sp.z).map(([p]) => p);
      const kolkoSpolu = (x) => podobne(x).reduce((a, p) => a + spolocne(x[0], p), 0);
      const vybraty = sp.podobne ? moznostiVeci.slice(0, 3).reduce((a, x) => (kolkoSpolu(x) > kolkoSpolu(a) ? x : a)) : moznostiVeci[0];
      const [veci, ine] = vybraty, vybrane = sp.podobne ? podobne(vybraty) : ine.slice(0, sp.z).map(([p]) => p);
      const stopa = [...veci].sort((x, y) => vybrane.filter((p) => SITUACIE[p].zle.includes(y)).length - vybrane.filter((p) => SITUACIE[p].zle.includes(x)).length)[0];
      const moznosti = rng.zamiesaj([s, ...vybrane]);
      return { zadanie: t.robit, odpoved: String(s), odpovedText: robota(s, j), napoveda: t.napRobit(veta([stopa], j)), vysvetlenie: t.vysRobit(robota(s, j)), data: { ...zaklad, moznosti, spravne: [s], c: rng.zamiesaj(veci) } };
    }

    if (sp.q === CENA || sp.q === NAJVIAC) {
      const sCenou = (v) => maCenu(v, sp.krok), ano = vhodne(sp.zo, dobre.filter(sCenou)), nie = nevhodne(sp.z, zle.filter(sCenou));
      const n = nakup(rng, ano, nie, sp);
      const moznosti = rng.zamiesaj([...ano, ...nie]), spravne = vzostupne(n.spravne), ceny = Object.fromEntries(n.cena);
      const mam = peniaze(n.suma, j), ako = sucetCien(moznosti.filter((v) => spravne.includes(v)).map((v) => ceny[v]), j);
      return {
        zadanie: `${oznam(tema, j)} ${sp.q === CENA ? t.cena(sp.d, mam) : t.najviac(mam)}`,
        odpoved: spravne.join(','),
        odpovedText: veta(spravne, j),
        napoveda: (sp.q === CENA ? t.napCena : t.napNajviac)(nie.map((v) => nazov(v, j)).join(', ')),
        vysvetlenie: sp.q === CENA ? t.vysCena(ako) : t.vysNajviac(ako, mam),
        data: { ...zaklad, moznosti, spravne, c: moznosti.map((v) => ceny[v]), suma: n.suma },
      };
    }

    const [hladane, ostatne] = sp.q === NIE ? [nevhodne, vhodne] : [vhodne, nevhodne];
    const spravne = vzostupne(hladane(sp.d)), moznosti = rng.zamiesaj([...spravne, ...ostatne(sp.z)]);
    const zadanie = sp.q === NIE ? `${oznam(tema, j)} ${t.nie}` : sp.q === DVA ? `${oznam(tema, j)} ${t.dva}` : sp.pocet ? `${SITUACIE[s][j]} ${t.vyber(sp.d)}` : `${oznam(tema, j)} ${t.vsetko}`;
    return {
      zadanie,
      odpoved: spravne.join(','),
      odpovedText: veta(spravne, j),
      napoveda: { [VYBER]: t.nap, [NIE]: t.napNie, [DVA]: t.napDva }[sp.q](spravne.length),
      vysvetlenie: (sp.q === NIE ? t.vysNie : t.vys)(veta(spravne, j)),
      data: { ...zaklad, moznosti, spravne },
    };
  },

  over(uloha, vstup) { return Array.isArray(vstup) && vzostupne(vstup).join(',') === uloha.odpoved; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { q, s, b, moznosti, spravne, c, j } = uloha.data;
    const hore = q === ROBIT ? `<div class="pc-balik">${c.map((v) => `<span class="pc-vec">${obr(v, j)}<span class="mp-meno">${nazov(v, j)}</span></span>`).join('')}</div>`
      : `<div class="pc-obr" role="presentation"><span class="t-emoji">${SITUACIE[s].e}</span>${b >= 0 ? `<span class="t-emoji">${SITUACIE[b].e}</span>` : ''}</div>`;
    const volby = moznosti.map((v, i) => `<button type="button" class="pc-b" data-v="${v}" aria-pressed="false">${q === ROBIT ? `<span class="t-emoji" aria-hidden="true">${SITUACIE[v].e}</span><span class="mp-meno">${robota(v, j)}</span>`
      : `${obr(v, j)}<span class="mp-meno">${nazov(v, j)}</span>${q >= CENA ? `<span class="pc-cena">${peniaze(c[i], j)}</span>` : ''}`}</button>`).join('');
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: `t-pc${q === ROBIT ? ' pc-robit' : q >= CENA ? ' pc-nakup' : ''}`,
      html: `${hore}<div class="pc-volby">${volby}</div>`,
      hotovo: T[j].hotovo,
    });
    return vyberViac(k, '.pc-volby', '.pc-b', spravne, priOdpovedi, { pocet: q === ROBIT ? 1 : 0 });
  },

  popisOdpovede: (vstup, uloha) => (uloha.data.q === ROBIT ? vstup.filter((v) => ROBOTA[v]).map((v) => robota(v, uloha.data.j)).join(', ') : veta(vstup.filter(platnyObrazok), uloha.data.j)),
  popisSpravnej: (uloha) => uloha.odpovedText,
  obrazok: (uloha, vstupy) => {
    const { q, s, b, moznosti, spravne, c, j } = uloha.data;
    return { s, m: moznosti, ok: spravne, v: vstupy.filter(Array.isArray).pop() || [], j, ...(q ? { q } : {}), ...(b >= 0 ? { b } : {}), ...(c ? { c } : {}) };
  },
  nahlad(x) {
    const q = x.q === undefined ? VYBER : cele(x.q, 0, NAJVIAC), posledna = SITUACIE.length - 1; // výsledky spred 30. 12. 2026 druh otázky nemajú
    if (q === null || cele(x.s, 0, posledna) === null || (x.b !== undefined && cele(x.b, 0, posledna) === null)) return '';
    if (![x.m, x.ok, x.v].every((p) => celePole(p, 0, 999, 12))) return '';
    if (q === ROBIT ? !x.m.every((v) => ROBOTA[v]) || !celePole(x.c, 0, 999, 6) || !x.c.every(platnyObrazok) : !x.m.every(platnyObrazok)) return '';
    if (q >= CENA && (!celePole(x.c, 0, 999, 12) || x.c.length !== x.m.length)) return '';
    const j = Object.hasOwn(T, x.j) ? x.j : 'sk';
    const stav = (i) => (x.ok.includes(i) ? 'ok' : x.v.includes(i) ? 'zle' : '');
    const polozka = (v, i) => (q === ROBIT ? `${SITUACIE[v].e} ${robota(v, j)}` : `${obr(v, j)}${q >= CENA ? peniaze(x.c[i], j) : ''}`);
    const hore = q === ROBIT ? x.c.map((v) => obr(v, j)).join('') : [x.s, ...(x.b !== undefined ? [x.b] : [])].map((s) => `<span class="t-emoji">${SITUACIE[s].e}</span>`).join('');
    return `<div class="nh-pc">${hore}<div class="nh-volby">${x.m.map((v, i) => `<span class="nh-m ${stav(v)}">${polozka(v, i)}<b>${{ ok: '✓', zle: '✗', '': '' }[stav(v)]}</b></span>`).join('')}</div></div>`;
  },
};
