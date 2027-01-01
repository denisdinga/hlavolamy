// Typ úlohy: Hracie kocky. Počíta sa iba to, čo na kockách vidno: kto nevie, ako je kocka postavená, nie je v nevýhode
// (testovanie 25. a 26. 12.: protiľahlé a skryté strany boli nejasné, preto sú preč).
// Na každej úrovni je viac druhov otázok a idú po rade, nech to nie je stále „koľko chýba do 20“ (z testovania 30. 12. 2026).
//
// Úrovne (v zátvorke koľko kociek): 1 výber: súčet (2), rozdiel, koľko chýba do 10  2 výber: súčet (3), krát (2), rozdiel, do 15 a 20
//   3 výber: súčet (4), súčet krát kocka, biele mínus červená, červená dvakrát  4 súčet (6), iba párne, počet kociek, 42 + 35, otáznik, súčet troch krát kocka
//   5 iba nepárne, rámček krát rámček (4), 64 − 35, biele mínus červené, rozdiel rámčekov (6), súčin troch  6 43 × 6, červené dvakrát, otáznik v násobení, súčin + súčin, párne mínus nepárne
//   7 červené trikrát, rámček krát rámček (5), delenie, súčin − súčin, do 1 000  8 425 + 316, 642 − 315, rámček krát rámček (6)  9 43 × súčet dvoch, súčin štyroch, súčin troch + súčin dvoch
//   10 43 × súčet troch, 43 × 25, súčin troch − súčin troch. Koľko práce ktorá úroveň dá, meria memo/testy/tvorive.mjs.
import { zobrazCiselnuUlohu, POLICKO } from '../klavesnica.js';
import { zobrazMriezku, jazyk } from '../memo-ui.js';
import { cele, celePole } from '../karta.js';
import { poRade } from '../kolobeh.js';
import { formatuj } from '../rng.js';

const BODKY = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
export const kockaSvg = (n, cervena = false) => `<svg class="t-svg hk" viewBox="0 0 66 66" role="img" aria-label="${n || '?'}">
  <rect x="3" y="3" width="60" height="60" rx="13" fill="${cervena ? '#B8322A' : '#fff'}" stroke="#2B1F33" stroke-width="3.5"/>
  ${n ? '' : '<text x="33" y="48" text-anchor="middle" font-size="42" font-weight="700" fill="#2B1F33">?</text>'}
  ${BODKY[n].map((p) => `<circle cx="${15 + (p % 3) * 18}" cy="${15 + Math.floor(p / 3) * 18}" r="6.2" fill="${cervena ? '#fff' : '#2B1F33'}"/>`).join('')}</svg>`;
/** Kocky v rade. `kopka` = koľko ich je v ľavom rámčeku (0 = bez rámčekov), `cervene` = poradia červených kociek, `otaznik` = poradie kocky, ktorú treba zistiť, `znak` = čo sa s rámčekmi robí (× alebo +). */
const rad = (k, kopka = 0, cervene = [], otaznik = -1, znak = '') => {
  const svg = k.map((n, i) => kockaSvg(i === otaznik ? 0 : n, cervene.includes(i)));
  return `<span class="hk-rad">${kopka ? `<span class="hk-kopka">${svg.slice(0, kopka).join('')}</span>${znak ? `<b class="hk-znak">${znak}</b>` : ''}<span class="hk-kopka">${svg.slice(kopka).join('')}</span>` : svg.join('')}</span>`;
};

const T = {
  sk: {
    sucet: 'Koľko bodiek padlo spolu?', chyba: 'Koľko bodiek chýba do {n}?', viac: 'O koľko bodiek je vľavo viac ako vpravo?',
    bieleCervene: ['Sčítaj bodky na bielych kockách a odčítaj bodky na červenej.', 'Sčítaj bodky na bielych kockách a odčítaj bodky na červených.'],
    dvakrat: ['Bodky na červenej kocke rátaj dvakrát. Koľko je to spolu?', 'Bodky na červených kockách rátaj dvakrát. Koľko je to spolu?'],
    trikrat: ['Bodky na červenej kocke rátaj trikrát. Koľko je to spolu?', 'Bodky na červených kockách rátaj trikrát. Koľko je to spolu?'],
    sucin: { 2: 'Vynásob bodky na oboch kockách.', 3: 'Vynásob bodky na všetkých troch kockách.', 4: 'Vynásob bodky na všetkých štyroch kockách.' },
    skryta: 'Spolu je tu {n} bodiek. Koľko ich má kocka s otáznikom?', skrytaKrat: 'Súčet bodiek vľavo krát kocka s otáznikom je {n}. Koľko bodiek má kocka s otáznikom?',
    krat: 'Sčítaj bodky vľavo a výsledok vynásob počtom bodiek vpravo.', kratKopka: 'Sčítaj bodky v každom rámčeku zvlášť a výsledky vynásob.',
    parne: 'Sčítaj bodky iba na kockách s párnym počtom bodiek.', neparne: 'Sčítaj bodky iba na kockách s nepárnym počtom bodiek.', pocet: 'Koľko kociek má párny počet bodiek?',
    parneMinus: 'Sčítaj bodky na kockách s párnym počtom a odčítaj bodky na kockách s nepárnym.', delenie: 'Sčítaj všetky bodky a výsledok vydeľ číslom {n}.',
    sucinyPlus: 'Vynásob bodky vľavo, vynásob bodky vpravo a výsledky sčítaj.', sucinyMinus: 'Vynásob bodky vľavo aj vpravo. O\u00a0koľko je výsledok vľavo väčší?',
    cisloPlus: 'Bodky čítaj ako číslice, napríklad {p}. Koľko dajú obe čísla spolu?', cisloMinus: 'Bodky čítaj ako číslice, napríklad {p}. O\u00a0koľko je číslo vľavo väčšie?',
    cisloDo: 'Bodky čítaj ako číslice, napríklad {p}. Koľko chýba do {n}?', cisloKrat: 'Bodky vľavo čítaj ako číslice, napríklad {p}. Vynásob to počtom bodiek vpravo.',
    cisloKratCislo: 'Bodky čítaj ako číslice, napríklad {p}. Vynásob obe čísla.',
    priklad: { 2: '4 a 2 je 42', 3: '4, 2 a 5 je 425' },
    nap: {
      dve: 'Spočítaj bodky na jednej kocke a pridaj bodky z\u00a0druhej.', sucet: 'Sčítaj bodky po dvoch kockách a výsledky potom spoj.', chyba: 'Najprv spočítaj všetky bodky, potom dopočítaj do {n}.', kopky: 'Najprv spočítaj bodky v každom rámčeku zvlášť.',
      farby: 'Najprv spočítaj bodky na bielych, potom na červených.', dvakrat: 'Najprv sčítaj všetky bodky, potom pridaj bodky na červených ešte raz.', trikrat: 'Najprv sčítaj všetky bodky, potom pridaj bodky na červených ešte dvakrát.',
      sucin: 'Najprv vynásob prvé dve kocky, výsledok potom ďalšou.', sucin2: 'Spočítaj bodky na každej kocke a obe čísla vynásob.', skryta: 'Sčítaj bodky, ktoré vidíš. Koľko ešte chýba do {n}?', skrytaKrat: 'Najprv sčítaj bodky vľavo. Koľkokrát sa to zmestí do {n}?',
      parne: 'Párny počet je 2, 4 alebo 6. Sčítaj všetky bodky na týchto kockách.', neparne: 'Nepárny počet je 1, 3 alebo 5. Sčítaj všetky bodky na týchto kockách.', pocet: 'Teraz počítaj kocky, nie bodky. Párny počet je 2, 4 alebo 6.',
      parneMinus: 'Párny počet je 2, 4 alebo 6, nepárny 1, 3 alebo 5. Spočítaj ich zvlášť.', delenie: 'Najprv sčítaj všetky bodky, potom výsledok vydeľ.', suciny: 'Najprv vynásob bodky v každom rámčeku zvlášť.',
      cisla: 'Vľavo je číslo {a}, vpravo {b}.', cislo: 'Na kockách je číslo {a}.', cisloKrat: 'Vľavo je číslo {a}. Vynásob ho číslom {b}.',
    },
    vysPocet: (p) => `Párne: ${p.join(', ')}. Počet kociek: ${p.length}.`,
  },
  cs: {
    sucet: 'Kolik teček padlo dohromady?', chyba: 'Kolik teček chybí do {n}?', viac: 'O kolik teček je vlevo víc než vpravo?',
    bieleCervene: ['Sečti tečky na bílých kostkách a odečti tečky na červené.', 'Sečti tečky na bílých kostkách a odečti tečky na červených.'],
    dvakrat: ['Tečky na červené kostce počítej dvakrát. Kolik je to dohromady?', 'Tečky na červených kostkách počítej dvakrát. Kolik je to dohromady?'],
    trikrat: ['Tečky na červené kostce počítej třikrát. Kolik je to dohromady?', 'Tečky na červených kostkách počítej třikrát. Kolik je to dohromady?'],
    sucin: { 2: 'Vynásob tečky na obou kostkách.', 3: 'Vynásob tečky na všech třech kostkách.', 4: 'Vynásob tečky na všech čtyřech kostkách.' },
    skryta: 'Dohromady je tu {n} teček. Kolik jich má kostka s otazníkem?', skrytaKrat: 'Součet teček vlevo krát kostka s otazníkem je {n}. Kolik teček má kostka s otazníkem?',
    krat: 'Sečti tečky vlevo a výsledek vynásob počtem teček vpravo.', kratKopka: 'Sečti tečky v každém rámečku zvlášť a výsledky vynásob.',
    parne: 'Sečti tečky jen na kostkách se sudým počtem teček.', neparne: 'Sečti tečky jen na kostkách s lichým počtem teček.', pocet: 'Kolik kostek má sudý počet teček?',
    parneMinus: 'Sečti tečky na kostkách se sudým počtem a odečti tečky na kostkách s lichým.', delenie: 'Sečti všechny tečky a výsledek vyděl číslem {n}.',
    sucinyPlus: 'Vynásob tečky vlevo, vynásob tečky vpravo a výsledky sečti.', sucinyMinus: 'Vynásob tečky vlevo i\u00a0vpravo. O\u00a0kolik je výsledek vlevo větší?',
    cisloPlus: 'Tečky čti jako číslice, například {p}. Kolik dají obě čísla dohromady?', cisloMinus: 'Tečky čti jako číslice, například {p}. O\u00a0kolik je číslo vlevo větší?',
    cisloDo: 'Tečky čti jako číslice, například {p}. Kolik chybí do {n}?', cisloKrat: 'Tečky vlevo čti jako číslice, například {p}. Vynásob to počtem teček vpravo.',
    cisloKratCislo: 'Tečky čti jako číslice, například {p}. Vynásob obě čísla.',
    priklad: { 2: '4 a 2 je 42', 3: '4, 2 a 5 je 425' },
    nap: {
      dve: 'Spočítej tečky na jedné kostce a přidej tečky z\u00a0druhé.', sucet: 'Sčítej tečky po dvou kostkách a výsledky pak spoj.', chyba: 'Nejdřív spočítej všechny tečky, potom dopočítej do {n}.', kopky: 'Nejdřív spočítej tečky v každém rámečku zvlášť.',
      farby: 'Nejdřív spočítej tečky na bílých, potom na červených.', dvakrat: 'Nejdřív sečti všechny tečky, potom přidej tečky na červených ještě jednou.', trikrat: 'Nejdřív sečti všechny tečky, potom přidej tečky na červených ještě dvakrát.',
      sucin: 'Nejdřív vynásob první dvě kostky, výsledek potom další.', sucin2: 'Spočítej tečky na každé kostce a obě čísla vynásob.', skryta: 'Sečti tečky, které vidíš. Kolik ještě chybí do {n}?', skrytaKrat: 'Nejdřív sečti tečky vlevo. Kolikrát se to vejde do {n}?',
      parne: 'Sudý počet je 2, 4 nebo 6. Sečti všechny tečky na těchto kostkách.', neparne: 'Lichý počet je 1, 3 nebo 5. Sečti všechny tečky na těchto kostkách.', pocet: 'Teď počítej kostky, ne tečky. Sudý počet je 2, 4 nebo 6.',
      parneMinus: 'Sudý počet je 2, 4 nebo 6, lichý 1, 3 nebo 5. Spočítej je zvlášť.', delenie: 'Nejdřív sečti všechny tečky, potom výsledek vyděl.', suciny: 'Nejdřív vynásob tečky v každém rámečku zvlášť.',
      cisla: 'Vlevo je číslo {a}, vpravo {b}.', cislo: 'Na kostkách je číslo {a}.', cisloKrat: 'Vlevo je číslo {a}. Vynásob ho číslem {b}.',
    },
    vysPocet: (p) => `Sudé: ${p.join(', ')}. Počet kostek: ${p.length}.`,
  },
  en: {
    sucet: 'How many dots are there altogether?', chyba: 'How many dots are missing to make {n}?', viac: 'How many more dots are on the left than on the right?',
    bieleCervene: ['Add up the dots on the white dice, then take away the dots on the red one.', 'Add up the dots on the white dice, then take away the dots on the red ones.'],
    dvakrat: ['Count the dots on the red die twice. How many is that altogether?', 'Count the dots on the red dice twice. How many is that altogether?'],
    trikrat: ['Count the dots on the red die three times. How many is that altogether?', 'Count the dots on the red dice three times. How many is that altogether?'],
    sucin: { 2: 'Multiply the dots on both dice.', 3: 'Multiply the dots on all three dice.', 4: 'Multiply the dots on all four dice.' },
    skryta: 'There are {n} dots altogether. How many are on the die with the question mark?', skrytaKrat: 'The dots on the left added up, times the die with the question mark, make {n}. How many dots are on that die?',
    krat: 'Add up the dots on the left and multiply by the number of dots on the right.', kratKopka: 'Add up the dots in each box on its own, then multiply the results.',
    parne: 'Add up the dots, but only on dice with an even number of dots.', neparne: 'Add up the dots, but only on dice with an odd number of dots.', pocet: 'How many dice have an even number of dots?',
    parneMinus: 'Add up the dots on dice with an even number, then take away the dots on dice with an odd number.', delenie: 'Add up all the dots and divide the result by {n}.',
    sucinyPlus: 'Multiply the dots on the left, multiply the dots on the right, then add the two results.', sucinyMinus: 'Multiply the dots on each side. How much bigger is the result on the left?',
    cisloPlus: 'Read the dots as digits: {p}. What do the two numbers add up to?', cisloMinus: 'Read the dots as digits: {p}. How much bigger is the number on the left?',
    cisloDo: 'Read the dots as digits: {p}. How much is missing to make {n}?', cisloKrat: 'Read the dots on the left as digits: {p}. Multiply that by the number of dots on the right.',
    cisloKratCislo: 'Read the dots as digits: {p}. Multiply the two numbers.',
    priklad: { 2: '4 and 2 make 42', 3: '4, 2 and 5 make 425' },
    nap: {
      dve: 'Count the dots on one die and add the dots on the other.', sucet: 'Add the dots two dice at a time, then join the results.', chyba: 'Count all the dots first, then count on to {n}.', kopky: 'Count the dots in each box on its own first.',
      farby: 'Count the dots on the white dice first, then on the red ones.', dvakrat: 'Add up all the dots first, then add the red ones once more.', trikrat: 'Add up all the dots first, then add the red ones two more times.',
      sucin: 'Multiply the first two dice, then multiply the result by the next one.', sucin2: 'Count the dots on each die and multiply the two numbers.', skryta: 'Add up the dots you can see. How many are still missing to make {n}?', skrytaKrat: 'Add up the dots on the left first. How many times does that fit into {n}?',
      parne: 'Even means 2, 4 or 6. Add up all the dots on those dice.', neparne: 'Odd means 1, 3 or 5. Add up all the dots on those dice.', pocet: 'This time count the dice, not the dots. Even means 2, 4 or 6.',
      parneMinus: 'Even means 2, 4 or 6, odd means 1, 3 or 5. Add up each kind on its own.', delenie: 'Add up all the dots first, then divide the result.', suciny: 'Multiply the dots in each box on its own first.',
      cisla: 'The number on the left is {a}, on the right {b}.', cislo: 'The dice show the number {a}.', cisloKrat: 'The number on the left is {a}. Multiply it by {b}.',
    },
    vysPocet: (p) => `Even: ${p.join(', ')}. Number of dice: ${p.length}.`,
  },
};

// [druh, kociek (vľavo alebo bielych), kociek vpravo alebo červených, čísla v zadaní, z ktorých sa vyberá]
export const UROVNE = [
  [['sucet', 2], ['viac', 1, 1], ['chyba', 2, 0, [10]]],
  [['sucet', 3], ['sucin', 2], ['chyba', 3, 0, [15, 20]], ['viac', 2, 1], ['bieleCervene', 2, 1]],
  [['sucet', 4], ['krat', 2, 1], ['bieleCervene', 3, 1], ['dvakrat', 2, 1], ['viac', 2, 2]],
  [['parne', 6], ['krat', 3, 1], ['cisloPlus', 2, 2], ['pocet', 6], ['skryta', 3, 1], ['sucet', 6]],
  [['sucin', 3], ['bieleCervene', 4, 2], ['cisloMinus', 2, 2], ['neparne', 6], ['kratKopka', 2, 2], ['viac', 3, 3]],
  [['cisloKrat', 2, 1], ['dvakrat', 3, 2], ['skrytaKrat', 3, 1], ['parneMinus', 6], ['sucinyPlus', 2, 2], ['skryta', 4, 1]],
  [['trikrat', 3, 2], ['kratKopka', 3, 2], ['cisloDo', 3, 0, [1000]], ['delenie', 6, 0, [2, 3, 4, 5]], ['sucinyMinus', 2, 2]],
  [['cisloPlus', 3, 3], ['kratKopka', 3, 3], ['trikrat', 4, 2], ['cisloMinus', 3, 3]],
  [['cisloKrat', 2, 2], ['sucin', 4], ['sucinyPlus', 3, 2]],
  [['cisloKrat', 2, 3], ['sucinyMinus', 3, 3], ['cisloKratCislo', 2, 2]],
];
const KOPKY = ['viac', 'krat', 'kratKopka', 'skrytaKrat', 'sucinyPlus', 'sucinyMinus', 'cisloPlus', 'cisloMinus', 'cisloKrat', 'cisloKratCislo'];
const CERVENE = ['bieleCervene', 'dvakrat', 'trikrat'];
const ZNAK = { krat: '×', kratKopka: '×', skrytaKrat: '×', cisloKrat: '×', cisloKratCislo: '×', sucinyPlus: '+', cisloPlus: '+' }; // medzi rámčekmi; iba čo hovorí aj zadanie, „o koľko viac“ si má človek premeniť na odčítanie sám
const PRIKLADY = [42, 425]; // čísla z príkladu v zadaní nesmú prísť ani v úlohe

const sucet = (k) => k.reduce((a, b) => a + b, 0), sucin = (k) => k.reduce((a, b) => a * b, 1), cislo = (k) => Number(k.join(''));
const parne = (k) => k.filter((x) => x % 2 === 0), neparne = (k) => k.filter((x) => x % 2);
const plus = (k) => (k.length > 1 ? `(${k.join(' + ')})` : String(k[0]));
const spolu = (k) => (k.length > 1 ? `${k.join(' + ')} = ${sucet(k)}, ` : ''); // jedna kocka sa nesčítava

/** Výsledok, vysvetlenie, kľúč rady a číslo do zadania. null = tieto kocky nie sú vhodné, hodí sa znova. */
function vypocitaj(druh, l, p, n, t) {
  const a = sucet(l), b = sucet(p), pl = sucin(l), pp = sucin(p), cl = cislo(l), cp = p.length ? cislo(p) : 0;
  const m = druh === 'trikrat' ? 3 : 2, zle = (podmienka, ...v) => (podmienka ? null : v);
  switch (druh) {
    case 'sucet': return [a, `${l.join(' + ')} = ${a}`, l.length > 2 ? 'sucet' : 'dve'];
    case 'chyba': return zle(a >= n, n - a, `${l.join(' + ')} = ${a}, ${n} − ${a} = ${n - a}`, 'chyba', n);
    case 'viac': return zle(a <= b, a - b, `${spolu(l)}${spolu(p)}${a} − ${b} = ${a - b}`, 'kopky');
    case 'bieleCervene': return zle(a <= b, a - b, `${spolu(l)}${spolu(p)}${a} − ${b} = ${a - b}`, 'farby');
    case 'dvakrat': case 'trikrat': return [a + m * b, `${l.join(' + ')} + ${m} × ${plus(p)} = ${a + m * b}`, druh];
    case 'sucin': return zle(Math.min(...l) < 2 || (l.length > 3 && pl < 100), pl, `${l.join(' × ')} = ${formatuj(pl)}`, l.length > 2 ? 'sucin' : 'sucin2'); // krát 1 nie je čo násobiť
    case 'skryta': return [b, `${l.join(' + ')} = ${a}, ${a + b} − ${a} = ${b}`, 'skryta', a + b];
    case 'skrytaKrat': return zle(b < 2, b, `${l.join(' + ')} = ${a}, ${a * b} ÷ ${a} = ${b}`, 'skrytaKrat', a * b);
    case 'krat': case 'kratKopka': return zle(b < 3 || a < (l.length > 1 && p.length > 1 ? 5 : 3), a * b, `${plus(l)} × ${plus(p)} = ${a} × ${b} = ${a * b}`, 'kopky');
    case 'parne': case 'neparne': { const x = druh === 'parne' ? parne(l) : neparne(l); return zle(x.length < 3 || x.length > 4, sucet(x), `${x.join(' + ')} = ${sucet(x)}`, druh); } // je čo počítať aj čo vynechať
    case 'pocet': { const x = parne(l); return zle(x.length < 2 || x.length > 5, x.length, t.vysPocet(x), 'pocet'); }
    case 'parneMinus': { const x = parne(l), y = neparne(l), v = sucet(x) - sucet(y); return zle(x.length < 2 || y.length < 2 || v < 1, v, `${spolu(x)}${spolu(y)}${sucet(x)} − ${sucet(y)} = ${v}`, 'parneMinus'); }
    case 'delenie': return zle(a % n || a / n < 4, a / n, `${l.join(' + ')} = ${a}, ${a} ÷ ${n} = ${a / n}`, 'delenie', n);
    case 'sucinyPlus': return zle(Math.min(...l, ...p) < 2 || pl + pp < 20 || (l.length > 2 && pl < 45), pl + pp, `${l.join(' × ')} = ${pl}, ${p.join(' × ')} = ${pp}, ${pl} + ${pp} = ${pl + pp}`, 'suciny');
    case 'sucinyMinus': return zle(Math.min(...l, ...p) < 2 || pl - pp < 3 || pl < 5 * 3 ** (l.length - 1) || pp < 10, pl - pp, `${l.join(' × ')} = ${pl}, ${p.join(' × ')} = ${pp}, ${pl} − ${pp} = ${pl - pp}`, 'suciny');
    // čísla z kociek: trojciferné súčty a všetky rozdiely idú aspoň raz cez desiatku, inak by to bolo iba po čísliciach
    case 'cisloPlus': return zle(l.length > 2 && !l.some((x, i) => x + p[i] > 9), cl + cp, `${cl} + ${cp} = ${formatuj(cl + cp)}`, 'cisla', cl, cp);
    case 'cisloMinus': return zle(cl - cp < (l.length > 2 ? 50 : 6) || !l.some((x, i) => i && x < p[i]), cl - cp, `${cl} − ${cp} = ${cl - cp}`, 'cisla', cl, cp);
    case 'cisloDo': return [n - cl, `${formatuj(n)} − ${cl} = ${n - cl}`, 'cislo', cl];
    case 'cisloKratCislo': return [cl * cp, `${cl} × ${cp} = ${formatuj(cl * cp)}`, 'cisla', cl, cp];
    default: return zle(b < [3, 7, 11][p.length - 1] || b === 10, cl * b, `${spolu(p)}${cl} × ${b} = ${formatuj(cl * b)}`, 'cisloKrat', cl, b); // cisloKrat
  }
}

export default {
  id: 'hracie',
  nazov: 'Hracie kocky',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext), t = T[j];
    const [druh, vlavo, vpravo = 0, ciele] = poRade(rng, UROVNE[u - 1], kontext);
    const n = ciele ? rng.vyber(ciele) : 0, hod = (x) => Array.from({ length: x }, () => rng.cislo(1, 6)), jeCislo = druh.startsWith('cislo');
    let l, p, v;
    do { l = hod(vlavo); p = hod(vpravo); v = vypocitaj(druh, l, p, n, t); } while (!v || (jeCislo && [v[0], v[3], v[4]].some((x) => PRIKLADY.includes(x))));
    const [hodnota, vysvetlenie, rada, x, y] = v;
    // červené a kocka s otáznikom stoja medzi ostatnými, nie vždy na konci
    const zvlast = CERVENE.includes(druh) || druh === 'skryta' ? rng.zamiesaj([...Array(vlavo + vpravo).keys()]).slice(0, vpravo).sort() : [];
    const biele = [...l], druhe = [...p];
    const k = zvlast.length ? Array.from({ length: vlavo + vpravo }, (_, i) => (zvlast.includes(i) ? druhe : biele).shift()) : [...l, ...p];
    const otaznik = druh === 'skryta' ? zvlast[0] : druh === 'skrytaKrat' ? vlavo : -1;
    const cisloDo = (jeCislo ? n : x) || 0, dopln = (s) => s.replaceAll('{n}', j === 'en' && cisloDo > 999 ? cisloDo.toLocaleString('en') : formatuj(cisloDo)).replace('{a}', x).replace('{b}', y).replace('{p}', t.priklad[vlavo]);
    let moznosti = null;
    if (u <= 3) {
      const o = druh === 'krat' || druh === 'sucin' ? (druh === 'krat' ? p[0] : l[0]) : 0; // pri násobení sa mýli o jednu kocku, nie o jednu bodku
      const zle = rng.zamiesaj((o ? [-o, o, -1, 1] : [-2, -1, 1, 2]).map((d) => hodnota + d).filter((z, i, s) => z > 0 && s.indexOf(z) === i)).slice(0, 2);
      moznosti = rng.zamiesaj([hodnota, ...zle]);
    }
    return {
      zadanie: dopln(Array.isArray(t[druh]) ? t[druh][vpravo - 1] : druh === 'sucin' ? t.sucin[vlavo] : t[druh]),
      odpoved: moznosti ? moznosti.indexOf(hodnota) : hodnota,
      odpovedText: formatuj(hodnota),
      napoveda: dopln(t.nap[rada]),
      vysvetlenie,
      data: { k, druh, ...(KOPKY.includes(druh) ? { kopka: vlavo } : {}), ...(CERVENE.includes(druh) ? { cervene: zvlast } : {}), ...(otaznik >= 0 ? { otaznik } : {}), ...(moznosti ? { moznosti } : {}) },
    };
  },

  over(uloha, vstup) {
    return uloha.data.moznosti ? vstup === uloha.odpoved : Number(String(vstup).replace(/\s/g, '')) === uloha.odpoved;
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { k, kopka, cervene, otaznik, moznosti, druh } = uloha.data;
    const kocky = rad(k, kopka, cervene, otaznik, ZNAK[druh]);
    if (moznosti) {
      return zobrazMriezku(kontajner, { popis: uloha.zadanie, zadanieHtml: kocky, bunky: moznosti.map(String), stlpce: 3, spravna: uloha.odpoved }, priOdpovedi);
    }
    return zobrazCiselnuUlohu(kontajner, { popis: uloha.zadanie, zadanieHtml: `${kocky}<span class="sp-odp">${POLICKO}</span>`, maxZnakov: 4 }, priOdpovedi);
  },

  obrazok: ({ data: { k, kopka, cervene, otaznik } }) => ({ k, ...(kopka ? { p: kopka } : {}), ...(cervene ? { c: cervene } : {}), ...(otaznik >= 0 ? { q: otaznik } : {}) }),
  nahlad(u) {
    if (!celePole(u.k, 1, 6, 6) || !u.k.length) return '';
    const kopka = cele(u.p, 1, u.k.length - 1) ?? (u.v === true && u.k.length === 6 ? 3 : 0); // `v` majú výsledky spred 26. 12.
    return rad(u.k, kopka, celePole(u.c, 0, 5, 6) ? u.c : [], cele(u.q, 0, 5) ?? -1);
  },
};
