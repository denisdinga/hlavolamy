// Typ úlohy: Obleč sa podľa počasia. Vyberajú sa veci do dažďa, na svadbu, na túru…, potom Hotovo.
// Od 30. 12. 2026 šesť druhov otázok, nech to nie je iba vyklikávanie, ale aj na zamyslenie:
//   VYBER   čo sa hodí                                   NIE      čo sa vôbec nehodí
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

const S = (e, sk, cs, en, dobre, zle, mozno = []) => ({ e, sk, cs, en, dobre, zle, mozno });
// Situácie (poradie nemeniť, číslo je vo výsledkoch). „Plavky na oslavu? Záleží, kde je“ (testovanie 31. 12. 2026): o ničom, čo sa tu ponúkne, sa nesmie dať hádať.
//   veta   povie, kde a kedy to je (leto, k jazeru, zeleninová polievka), nie iba „ideš na túru“
//   dobre  nikto nepovie, že sa to nehodí         zle   nikto nepovie, že by si to vzal
//   mozno  dá sa to obhájiť: neponúkne sa ako správne ani ako nesprávne (tu iba veci, ktoré sú správne inde, kvôli otázke ROBIT; celý zoznam je v teste)
export const SITUACIE = [
  S('🌧️', 'Je zima, prší a ideš na prechádzku. Čo si vezmeš?', 'Je zima, prší a jdeš na procházku. Co si vezmeš?', 'It is cold and raining, and you are going for a walk. What will you take?',
    [35, 127, 100, 104], [130, 131, 105, 45, 108, 110, 118, 112, 91, 40, 46, 106, 107, 115, 116]),
  S('❄️', 'Sneží, mrzne a ideš na prechádzku. Čo si vezmeš?', 'Sněží, mrzne a jdeš na procházku. Co si vezmeš?', 'It is snowing and freezing, and you are going for a walk. What will you take?',
    [100, 103, 104, 127, 102], [130, 131, 105, 45, 108, 110, 118, 112, 91, 40, 46, 106, 115, 116]),
  S('☀️', 'Je horúco, svieti slnko a ideš na prechádzku. Čo si vezmeš?', 'Je horko, svítí slunce a jdeš na procházku. Co si vezmeš?', 'It is hot and sunny, and you are going for a walk. What will you take?',
    [105, 129, 133, 134, 130], [103, 104, 100, 142, 143, 45, 108, 110, 118, 112, 91, 40, 46, 106, 107, 116]),
  S('🏖️', 'Je leto a ideš sa kúpať k jazeru. Čo si zbalíš?', 'Je léto a jdeš se koupat k jezeru. Co si sbalíš?', 'It is summer and you are going swimming in the lake. What will you pack?',
    [131, 133, 105, 134, 129, 130], [103, 104, 100, 142, 136, 108, 91, 93, 46, 106, 107],
    [132, 128, 141, 135, 127, 101, 47, 139, 150, 102, 113, 7, 140, 45, 63, 34, 35, 159, 143]),
  S('⛰️', 'Je leto a ideš na túru do hôr. Čo si zbalíš?', 'Je léto a jdeš na túru do hor. Co si sbalíš?', 'It is summer and you are going hiking in the mountains. What will you pack?',
    [127, 128, 135, 134, 132, 129, 133], [136, 142, 143, 144, 93, 46, 106, 108, 45, 115, 116],
    [102, 100, 103, 104, 130, 105, 47, 139, 150, 113, 7, 131, 141, 101, 140, 35, 34, 159, 137]),
  S('💒', 'Je leto a ideš s rodinou na svadbu. Čo sa hodí?', 'Je léto a jdeš s rodinou na svatbu. Co se hodí?', 'It is summer and you are going to a wedding with your family. What fits?',
    [101, 136, 137, 138, 47], [142, 143, 144, 45, 108, 107, 106, 118, 46, 115, 116],
    [139, 141, 150, 63, 105, 129, 133, 134, 135, 100, 104, 103, 102, 127, 130, 132, 131, 128, 140, 35, 159, 113]),
  S('🌱', 'Je leto a ideš pracovať do záhrady. Čo si vezmeš?', 'Je léto a jdeš pracovat na zahradu. Co si vezmeš?', 'It is summer and you are going to work in the garden. What will you take?',
    [103, 105, 134, 133], [136, 142, 143, 144, 138, 110, 91, 92, 93, 40, 46],
    [127, 129, 130, 131, 132, 101, 102, 137, 47, 45, 108, 113, 7, 76, 77, 80, 81, 100, 104, 141, 140, 128, 35, 34]),
  S('🛒', 'Ideš nakúpiť potraviny. Čo si vezmeš?', 'Jdeš nakoupit potraviny. Co si vezmeš?', 'You are going food shopping. What will you take?',
    [139, 140, 141], [45, 107, 109, 106, 110, 118, 91, 92, 93, 40, 112, 115, 116, 143],
    [35, 100, 101, 102, 103, 104, 105, 127, 128, 129, 130, 131, 132, 133, 134, 136, 137, 138, 47, 7, 76, 77, 80, 81, 150, 159, 63, 142, 34, 108]),
  S('🎿', 'Mrzne, svieti slnko a ideš lyžovať. Čo si vezmeš?', 'Mrzne, svítí slunce a jdeš lyžovat. Co si vezmeš?', 'It is freezing and sunny, and you are going skiing. What will you take?',
    [143, 103, 104, 102, 129], [130, 105, 136, 45, 91, 92, 93, 46, 115, 116],
    [100, 127, 128, 133, 134, 135, 132, 139, 47, 150, 131, 141, 140, 142, 108, 137]), // 8
  S('🚲', 'Je leto a ideš na výlet na bicykli. Čo si vezmeš?', 'Je léto a jedeš na výlet na kole. Co si vezmeš?', 'It is summer and you are going on a bike trip. What will you take?',
    [34, 134, 128, 135, 129, 130], [142, 143, 136, 116, 93, 118, 107, 115],
    [132, 133, 127, 102, 103, 105, 47, 139, 108, 45, 150, 7, 101, 131, 141, 113, 140, 100, 104, 35, 137]),
  S('🛷', 'Mrzne a ideš sa sánkovať. Čo si vezmeš?', 'Mrzne a jdeš sáňkovat. Co si vezmeš?', 'It is freezing and you are going sledging. What will you take?',
    [142, 103, 104, 100, 127, 102], [130, 131, 105, 136, 91, 92, 93, 45, 108, 115, 118, 46, 40, 106],
    [129, 133, 128, 134, 139, 47, 150, 132, 135, 141, 143]),
  S('🏡', 'Ideš opraviť drevený plot. Čo si vezmeš?', 'Jdeš opravit dřevěný plot. Co si vezmeš?', 'You are going to mend a wooden fence. What will you take?',
    [45, 108, 103], [136, 137, 138, 142, 143, 144, 159, 91, 92, 93, 110, 112, 40, 46, 115, 116],
    [127, 105, 129, 130, 131, 132, 133, 134, 100, 102, 104, 139, 141, 128, 47, 101, 140, 35]),
  S('🍲', 'Ideš variť zeleninovú polievku. Čo budeš potrebovať?', 'Jdeš vařit zeleninovou polévku. Co budeš potřebovat?', 'You are going to make vegetable soup. What will you need?',
    [113, 7, 76, 77, 80, 81], [4, 150, 151, 64, 45, 108, 35, 91, 143, 142, 144, 116, 127, 128, 107, 46, 106, 138, 131, 115],
    [134, 140, 103, 101, 102, 130, 129, 136, 139, 141, 137, 159]),
  S('🎂', 'Ideš k priateľom na narodeniny. Čo sa hodí?', 'Jdeš k přátelům na narozeniny. Co se hodí?', 'You are going to a friend’s birthday party. What fits?',
    [138, 137, 159, 63, 150], [45, 108, 107, 106, 118, 46, 115, 116],
    [101, 136, 47, 134, 128, 141, 139, 100, 104, 103, 102, 129, 131, 130, 105, 132, 127, 133, 140, 142, 143, 34, 35, 113]), // 13
];
const POCASIE = 3, NAKUP = 7; // situácie 0 až 2 sú počasie, ostatné činnosti
// Činnosť [sk, cs, en]: ako odpoveď na „Čo sa chystáš robiť?“, vo vete po slove „Ráno“ alebo po počasí, a ako druhý plán po slove „potom“ (v angličtine oba plány).
const ROBOTA = {
  3: [['kúpať sa', 'koupat se', 'go swimming'], ['sa ideš kúpať k jazeru', 'se jdeš koupat k jezeru', 'you are going swimming in the lake'], ['sa kúpať k jazeru', 'se koupat k jezeru', 'a swim in the lake']],
  4: [['ísť na túru', 'jít na túru', 'go hiking'], ['ideš na túru do hôr', 'jdeš na túru do hor', 'you are going hiking in the mountains'], ['na túru do hôr', 'na túru do hor', 'a hike in the mountains']],
  5: [['ísť na svadbu', 'jít na svatbu', 'go to a wedding'], ['ideš s rodinou na svadbu', 'jdeš s rodinou na svatbu', 'you are going to a wedding with your family'], ['s rodinou na svadbu', 's rodinou na svatbu', 'a wedding with your family']],
  6: [['pracovať v záhrade', 'pracovat na zahradě', 'work in the garden'], ['ideš pracovať do záhrady', 'jdeš pracovat na zahradu', 'you are going to work in the garden'], ['pracovať do záhrady', 'pracovat na zahradu', 'work in the garden']],
  7: [['nakupovať', 'nakupovat', 'go shopping'], ['ideš nakúpiť potraviny', 'jdeš nakoupit potraviny', 'you are going food shopping'], ['nakúpiť potraviny', 'nakoupit potraviny', 'food shopping']],
  8: [['lyžovať', 'lyžovat', 'go skiing'], ['ideš lyžovať', 'jdeš lyžovat', 'you are going skiing'], ['lyžovať', 'lyžovat', 'skiing']],
  9: [['ísť na bicykel', 'projet se na kole', 'go cycling'], ['ideš na výlet na bicykli', 'jedeš na výlet na kole', 'you are going on a bike trip'], ['na výlet na bicykli', 'na výlet na kole', 'a bike trip']],
  10: [['sánkovať sa', 'sáňkovat', 'go sledging'], ['sa ideš sánkovať', 'jdeš sáňkovat', 'you are going sledging'], ['sa sánkovať', 'sáňkovat', 'sledging']],
  11: [['opraviť plot', 'opravit plot', 'mend the fence'], ['ideš opraviť drevený plot', 'jdeš opravit dřevěný plot', 'you are going to mend a wooden fence'], ['opraviť drevený plot', 'opravit dřevěný plot', 'mending a wooden fence']],
  12: [['variť polievku', 'vařit polévku', 'make soup'], ['ideš variť zeleninovú polievku', 'jdeš vařit zeleninovou polévku', 'you are going to make vegetable soup'], ['varíš zeleninovú polievku', 'vaříš zeleninovou polévku', 'making vegetable soup']],
  13: [['ísť na oslavu', 'jít na oslavu', 'go to a party'], ['ideš k priateľom na narodeniny', 'jdeš k přátelům na narozeniny', 'you are going to a friend’s birthday party'], ['k priateľom na narodeniny', 'k přátelům na narozeniny', 'a friend’s birthday party']],
};
const VONKU = [['Je zima, prší a', 'Je zima, prší a', 'It is cold and raining, and'], ['Sneží, mrzne a', 'Sněží, mrzne a', 'It is snowing and freezing, and'], ['Je horúco, svieti slnko a', 'Je horko, svítí slunce a', 'It is hot and sunny, and']];
// Kedy to je, keď od toho závisí, čo sa hodí (krátke nohavice na bicykel, slnečné okuliare na lyže). Pri dvoch plánoch stojí na začiatku vety.
const LETO = ['Je leto. ', 'Je léto. ', 'It is summer. '], KEDY = { 4: LETO, 5: LETO, 6: LETO, 9: LETO, 8: ['Mrzne a svieti slnko. ', 'Mrzne a svítí slunce. ', 'It is freezing and sunny. '] };
// Dva plány v jeden deň: počasie a činnosť, alebo dve činnosti, ktoré sa dajú stihnúť za sebou.
export const DVOJICE_P = [[0, 5], [7, 12], [2, 9], [11, 13], [1, 7], [9, 3], [4, 13], [2, 11], [6, 5], [0, 13], [8, 13], [6, 12], [1, 5], [7, 3], [10, 12], [2, 7], [7, 4], [0, 7], [11, 3], [1, 13],
  [6, 3], [8, 12], [7, 13], [11, 5], [10, 13], [4, 3], [9, 13], [3, 12], [7, 5], [9, 12], [3, 13], [4, 12]];
// Počasie a činnosť naraz: čo v tom počasí nedáva zmysel nikde, a čo je sporné v tom počasí (opaľovací krém v zime, rukavice do záhrady v horúčave) alebo pri tej činnosti (pevné topánky na svadbu).
const PROTI = [[130, 105], [130, 105], [100, 104, 142, 143]];
const SPORNE_V = [[129, 133], [129, 133], [103]], SPORNE_NA = { 5: [127, 102], 7: [133, 134], 9: [105], 11: [130], 13: [127, 102] };
// Ceny v eurách [od, do]; v češtine ×10 Kč, v angličtine libry. Čo tu nie je, v úlohách s nákupom nepríde (klavír, jedna skrutka…).
const CENY = { 35: [8, 20], 39: [3, 8], 40: [10, 20], 45: [8, 18], 46: [3, 8], 63: [2, 4], 100: [50, 90], 101: [30, 70], 102: [3, 8], 103: [8, 20], 104: [8, 20], 105: [10, 20], 106: [6, 15], 107: [20, 35],
  92: [30, 60], 109: [20, 40], 110: [15, 35], 112: [4, 10], 115: [15, 35], 118: [2, 4], 127: [45, 80], 128: [25, 50], 129: [10, 30], 130: [12, 30], 131: [15, 35], 132: [8, 20], 133: [6, 15], 134: [2, 4], 135: [5, 12], 136: [30, 50],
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
const dvoje = (a, b) => { // [správne, nesprávne] pre dva plány naraz
  const A = SITUACIE[a], B = SITUACIE[b], dobre = [...new Set([...A.dobre, ...B.dobre])], obom = A.zle.filter((v) => B.zle.includes(v));
  if (a >= POCASIE) return [dobre, obom];
  return [dobre.filter((v) => ![PROTI[a], B.zle, SPORNE_V[a], SPORNE_NA[b]].some((z) => z.includes(v))), [...new Set([...PROTI[a].filter((v) => !B.dobre.includes(v)), ...obom])]];
};
const veciTemy = (t) => (Array.isArray(t) ? dvoje(...t) : [SITUACIE[t].dobre, SITUACIE[t].zle]);
const maCenu = (v, krok = 1) => CENY[v] && Math.floor(CENY[v][1] / krok) * krok >= CENY[v][0];
const rad = (n) => Array.from({ length: n }, (_, i) => i);
const nepatri = (p, v) => !SITUACIE[p].dobre.includes(v) && !SITUACIE[p].mozno.includes(v);
/** Ktoré iné činnosti pripravené veci vylučujú: aspoň s jednou z nich by tam nikto nešiel. */
const vylucene = (veci, s) => rad(SITUACIE.length).filter((p) => p >= POCASIE && p !== s && veci.some((v) => nepatri(p, v)));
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
      if (dva && !t.every((x, i) => dobre.some((v) => maCenu(v) && SITUACIE[x].dobre.includes(v) && !SITUACIE[t[1 - i]].dobre.includes(v)))) return false; // kupuje sa na oba plány
      const n = dobre.filter((v) => maCenu(v, sp.krok)).length; // aspoň o jednu menej, ako je v predpise: svadba, lyže a bicykel majú štyri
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
      for (let c = Math.ceil(od / krok) * krok; c <= po; c += krok) if (!dobre.includes(v) || !pouzite.has(c)) moz.push(c);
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
  sk: { hotovo: 'Hotovo', vyber: (n) => `Vyber ${n}\u00a0${vec.sk(n)}.`, vsetko: 'Vyber všetko, čo sa hodí.', nie: 'Vyber všetko, čo sa vôbec nehodí.', dva: 'Vyber všetko, čo sa hodí aspoň na jedno.', aniJedno: 'Vyber všetko, čo sa nehodí ani na jedno.',
    robit: 'Toto máš pripravené. Čo sa chystáš robiť?', cena: (n, c) => `Kúp ${n ? `${n}\u00a0${vec.sk(n)}` : 'veci'}, ktoré sa hodia, presne za ${c}.`, najviac: (c) => `Máš ${c}. Kúp čo najviac vecí, ktoré sa hodia.`,
    den: (a, b) => `Ráno ${a}, potom ${b}.`,
    nap: (n) => `${n === 1 ? 'Správna vec je len 1' : n < 5 ? `Správne veci sú ${n}` : `Správnych vecí je ${n}`}. Predstav si, že tam stojíš.`,
    napNie: (n) => `Nehodí sa ${n}\u00a0${vec.sk(n)}. Predstav si, že tam stojíš.`, napRobit: (s) => `Pomôže ti toto: ${s}.`, napDva: (n) => `${n < 5 ? `Správne veci sú ${n}` : `Správnych vecí je ${n}`}. Prejdi si najprv jedno, potom druhé.`,
    napCena: (s) => `Nehodí sa: ${s}. Zvyšné ceny skús sčítať.`, napNajviac: (s) => `Nehodí sa: ${s}. Zo zvyšku začni najlacnejšími.`,
    vys: (s) => `Hodí sa: ${s}.`, vysNie: (s) => `Nehodí sa: ${s}.`, vysRobit: (s) => `Správne je: ${s}.`, vysCena: (s) => `${s}.`, vysNajviac: (s, m) => `${s}. Viac vecí sa za ${m} kúpiť nedá.` },
  cs: { hotovo: 'Hotovo', vyber: (n) => `Vyber ${n}\u00a0${vec.cs(n)}.`, vsetko: 'Vyber všechno, co se hodí.', nie: 'Vyber všechno, co se vůbec nehodí.', dva: 'Vyber všechno, co se hodí aspoň na jedno.', aniJedno: 'Vyber všechno, co se nehodí ani na jedno.',
    robit: 'Tohle máš připravené. Co se chystáš dělat?', cena: (n, c) => `Kup ${n ? `${n}\u00a0${vec.cs(n)}` : 'věci'}, které se hodí, přesně za ${c}.`, najviac: (c) => `Máš ${c}. Kup co nejvíc věcí, které se hodí.`,
    den: (a, b) => `Ráno ${a}, potom ${b}.`,
    nap: (n) => `${n === 1 ? 'Správná věc je jen 1' : n < 5 ? `Správné věci jsou ${n}` : `Správných věcí je ${n}`}. Představ si, že tam stojíš.`,
    napNie: (n) => `Nehodí se ${n}\u00a0${vec.cs(n)}. Představ si, že tam stojíš.`, napRobit: (s) => `Pomůže ti tohle: ${s}.`, napDva: (n) => `${n < 5 ? `Správné věci jsou ${n}` : `Správných věcí je ${n}`}. Projdi si nejdřív jedno, potom druhé.`,
    napCena: (s) => `Nehodí se: ${s}. Zbylé ceny zkus sečíst.`, napNajviac: (s) => `Nehodí se: ${s}. Ze zbytku začni nejlevnějšími.`,
    vys: (s) => `Hodí se: ${s}.`, vysNie: (s) => `Nehodí se: ${s}.`, vysRobit: (s) => `Správně je: ${s}.`, vysCena: (s) => `${s}.`, vysNajviac: (s, m) => `${s}. Víc věcí se za ${m} koupit nedá.` },
  en: { hotovo: 'Done', vyber: (n) => `Pick ${n}\u00a0${vec.en(n)}.`, vsetko: 'Pick everything that fits.', nie: 'Pick everything that does not fit at all.', dva: 'Pick everything that fits at least one.', aniJedno: 'Pick everything that fits neither.',
    robit: 'This is what you have ready. What are you going to do?', cena: (n, c) => `Buy ${n ? `${n}\u00a0${vec.en(n)}` : 'things'} that fit, for exactly ${c}.`, najviac: (c) => `You have ${c}. Buy as many things that fit as you can.`,
    den: (a, b) => `First ${a}, then ${b}.`,
    nap: (n) => `${n === 1 ? 'There is 1 right thing' : `There are ${n} right things`}. Imagine you are there.`,
    napNie: (n) => `${n}\u00a0${vec.en(n)} do not fit. Imagine you are there.`, napRobit: (s) => `This is the clue: ${s}.`, napDva: (n) => `There are ${n} right things. Go through one plan first, then the other.`,
    napCena: (s) => `These do not fit: ${s}. Try adding up the other prices.`, napNajviac: (s) => `These do not fit: ${s}. Start with the cheapest of the rest.`,
    vys: (s) => `These fit: ${s}.`, vysNie: (s) => `These do not fit: ${s}.`, vysRobit: (s) => `The answer is: ${s}.`, vysCena: (s) => `${s}.`, vysNajviac: (s, m) => `${s}. You cannot buy more things for ${m}.` },
};
const PORADIE_J = { sk: 0, cs: 1, en: 2 };
const peniaze = (c, j) => (j === 'cs' ? `${formatuj(c * 10)}\u00a0Kč` : j === 'en' ? `£${c}` : `${c}\u00a0€`);
const robota = (s, j) => ROBOTA[s][0][PORADIE_J[j]];
const oznam = (t, j) => {
  const i = PORADIE_J[j];
  if (!Array.isArray(t)) return SITUACIE[t][j].slice(0, SITUACIE[t][j].indexOf('. ') + 1);
  const [a, b] = t;
  return a < POCASIE ? `${VONKU[a][i]} ${ROBOTA[b][1][i]}.` : `${(KEDY[a] || KEDY[b])?.[i] ?? ''}${T[j].den(ROBOTA[a][j === 'en' ? 2 : 1][i], ROBOTA[b][2][i])}`;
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
      const podobne = ([v, ine]) => [...ine].sort((x, y) => spolocne(v, y) - spolocne(v, x)).slice(0, sp.z);
      const kolkoSpolu = (x) => podobne(x).reduce((a, p) => a + spolocne(x[0], p), 0);
      const vybraty = sp.podobne ? moznostiVeci.slice(0, 3).reduce((a, x) => (kolkoSpolu(x) > kolkoSpolu(a) ? x : a)) : moznostiVeci[0];
      const [veci, ine] = vybraty, vybrane = sp.podobne ? podobne(vybraty) : ine.slice(0, sp.z);
      const stopa = [...veci].sort((x, y) => vybrane.filter((p) => nepatri(p, y)).length - vybrane.filter((p) => nepatri(p, x)).length)[0];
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
    const zaSebou = b >= 0 && s >= POCASIE, coVybrat = sp.q === NIE ? (zaSebou ? t.aniJedno : t.nie) : zaSebou ? t.dva : t.vsetko;
    const zadanie = sp.pocet ? `${SITUACIE[s][j]} ${t.vyber(sp.d)}` : `${oznam(tema, j)} ${coVybrat}`;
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
