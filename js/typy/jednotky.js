// Typ úlohy: Premena jednotiek (dĺžka, hmotnosť, objem, plocha). Pribudla 1. 1. 2027 na želanie vnuka.
// Otázka je vždy celou vetou („Koľko centimetrov sú 3 metre?“), pod ňou zápis značkami (3 m = ▢ cm), aby netreba poznať skratky.
//
// Úrovne:
//  1  jedna jednotka, výber z troch            (Ceruzka je dlhá asi 18 … · Koľko centimetrov má 1 meter? · 100 centimetrov je to isté ako…)
//  2  niekoľko celých na menšie                (3 m = ▢ cm · ktorá jednotka chýba: 5 kg = 5 000 ▢)
//  3  z menších na väčšie                      (700 cm = ▢ m · 4 000 g = 4 ▢)
//  4  menej bežné jednotky a väčšie čísla      (12 hl = ▢ l, 4 500 cm = ▢ m, 25 deka = ▢ g)
//  5  dve jednotky naraz                       (2 kg 50 g = ▢ g · 235 cm = 2 m + ▢ cm)
//  6  porovnanie v rôznych jednotkách          (Čo je najdlhšie? 3 m, 28 dm, 295 cm · Čo je to isté ako 2 kg 50 g?)
//  7  desatinné čísla oboma smermi             (1,5 km = ▢ m, 250 g = ▢ kg)
//  8  plocha                                   (3 ha = ▢ árov, 500 m² = ▢ árov, 2 m² = ▢ cm²)
//  9  počítanie s rôznymi jednotkami           (stuha, poháre, záhrada, koláče, kroky, vrecia, súčet, rozdiel)
// 10  mikro a nano, kubické metre a preskočené jednotky  (0,4 mm = ▢ µm, 1,5 m³ = ▢ l, 0,02 km = ▢ cm)
import { zobrazCiselnuUlohu, POLICKO } from '../klavesnica.js';
import { zobrazVyber } from '../vyber.js';
import { jazyk, formatCislo } from '../memo-ui.js';

// jednotka: [základ, predpona, mocnina desiatky oproti základu, značka]. Bez značky sa píše slovom: „á“ ani „dag“ pozná málokto.
export const JEDNOTKY = {
  nm: ['m', 'nano', -9, 'nm'], um: ['m', 'mikro', -6, 'µm'], mm: ['m', 'mili', -3, 'mm'], cm: ['m', 'centi', -2, 'cm'], dm: ['m', 'deci', -1, 'dm'], m: ['m', '', 0, 'm'], km: ['m', 'kilo', 3, 'km'],
  ug: ['g', 'mikro', -6, 'µg'], mg: ['g', 'mili', -3, 'mg'], g: ['g', '', 0, 'g'], dag: ['dag', '', 1, ''], kg: ['g', 'kilo', 3, 'kg'], t: ['t', '', 6, 't'],
  ml: ['l', 'mili', -3, 'ml'], cl: ['l', 'centi', -2, 'cl'], dl: ['l', 'deci', -1, 'dl'], l: ['l', '', 0, 'l'], hl: ['l', 'hekto', 2, 'hl'], m3: ['m', '', 3, 'm³'],
  mm2: ['m', 'mili', -6, 'mm²'], cm2: ['m', 'centi', -4, 'cm²'], dm2: ['m', 'deci', -2, 'dm²'], m2: ['m', '', 0, 'm²'], a: ['a', '', 2, ''], ha: ['ha', '', 4, 'ha'], km2: ['m', 'kilo', 6, 'km²'],
};
// [1, 2 až 4, 5 a viac (aj za „koľko“), desatinné číslo]; 2 = štvorcový, 3 = kubický
const SLOVA = {
  sk: { m: ['meter', 'metre', 'metrov', 'metra'], g: ['gram', 'gramy', 'gramov', 'gramu'], l: ['liter', 'litre', 'litrov', 'litra'], dag: ['deko', 'deká', 'deka', 'deka'], t: ['tona', 'tony', 'ton', 'tony'],
    a: ['ár', 'áre', 'árov', 'ára'], ha: ['hektár', 'hektáre', 'hektárov', 'hektára'], 2: ['štvorcový', 'štvorcové', 'štvorcových', 'štvorcového'], 3: ['kubický', 'kubické', 'kubických', 'kubického'] },
  cs: { m: ['metr', 'metry', 'metrů', 'metru'], g: ['gram', 'gramy', 'gramů', 'gramu'], l: ['litr', 'litry', 'litrů', 'litru'], dag: ['deko', 'deka', 'deka', 'deka'], t: ['tuna', 'tuny', 'tun', 'tuny'],
    a: ['ar', 'ary', 'arů', 'aru'], ha: ['hektar', 'hektary', 'hektarů', 'hektaru'], 2: ['čtvereční', 'čtvereční', 'čtverečních', 'čtverečního'], 3: ['krychlový', 'krychlové', 'krychlových', 'krychlového'] },
  en: { m: ['metre', 'metres'], g: ['gram', 'grams'], l: ['litre', 'litres'], t: ['tonne', 'tonnes'], ha: ['hectare', 'hectares'], 2: ['square'], 3: ['cubic'] },
};
const PREDPONY_EN = { mili: 'milli', mikro: 'micro', hekto: 'hecto' };

/** Číslo tak, ako sa píše: 1 500 · 0,25 (po anglicky 0.25). Medzery sú pevné, číslo sa na konci riadku neroztrhne. */
const cislo = (j, n) => { const [c, d] = String(n).split('.'); return formatCislo(Number(c)).replace(/ /g, '\u00a0') + (d ? (j === 'en' ? '.' : ',') + d : ''); };
const tvar = (j, n) => (n === 1 ? 0 : j === 'en' ? 1 : !Number.isInteger(n) ? 3 : n >= 2 && n <= 4 ? 1 : 2);
/** Názov jednotky v tvare k číslu `n`; bez čísla tvar za „koľko“ (centimetrov). */
export function slovo(j, x, n = 5) {
  const [zaklad, predpona] = JEDNOTKY[x], i = tvar(j, n), moc = /[23]$/.exec(x)?.[0];
  const meno = (j === 'en' ? PREDPONY_EN[predpona] ?? predpona : predpona) + SLOVA[j][zaklad][i];
  return !moc ? meno : j === 'en' ? `${SLOVA.en[moc][0]} ${meno}` : `${meno} ${SLOVA[j][moc][i]}`;
}
const slovom = (j, n, x) => `${cislo(j, n)}\u00a0${slovo(j, x, n)}`; // 3 metre; číslo a jednotka sa na konci riadku neroztrhnú
const znackou = (j, n, x) => `${cislo(j, n)}\u00a0${JEDNOTKY[x][3] || slovo(j, x, n)}`; // 3 m, 25 deka
const jednotkou = (j, x) => JEDNOTKY[x][3] || slovo(j, x);
const presne = (n) => Number(n.toPrecision(12)); // 0,07 × 100 je 7, nie 7,000000000000001
const krat = (v, m) => presne(10 ** (JEDNOTKY[v][2] - JEDNOTKY[m][2])); // koľko menších je v jednej väčšej

// Dvojice [väčšia, menšia] podľa úrovne. Po anglicky bez deka, hektolitrov a árov, tam sa nepoužívajú.
const DEKA = [['m', 'cm'], ['km', 'm'], ['cm', 'mm'], ['m', 'dm'], ['kg', 'g'], ['kg', 'dag'], ['l', 'dl'], ['l', 'ml']];
const BEZ_DEKA = [['m', 'cm'], ['km', 'm'], ['cm', 'mm'], ['m', 'mm'], ['kg', 'g'], ['l', 'ml'], ['l', 'cl']];
const DVOJICE = {
  sk: {
    1: [...DEKA, ['t', 'kg'], ['hl', 'l']], 2: DEKA, 3: DEKA, 4: [['t', 'kg'], ['hl', 'l'], ['dl', 'ml'], ['dm', 'cm'], ['m', 'mm'], ['dag', 'g'], ['kg', 'dag'], ['m', 'cm'], ['km', 'm']],
    5: [['m', 'cm'], ['km', 'm'], ['kg', 'g'], ['kg', 'dag'], ['l', 'ml'], ['hl', 'l'], ['t', 'kg']], 7: [['km', 'm'], ['kg', 'g'], ['m', 'cm'], ['l', 'ml'], ['l', 'dl'], ['kg', 'dag'], ['t', 'kg']], 8: [['ha', 'a'], ['a', 'm2'], ['ha', 'm2'], ['km2', 'ha'], ['m2', 'dm2'], ['dm2', 'cm2'], ['m2', 'cm2']],
    naj: [['m', 'dm', 'cm'], ['m', 'cm', 'mm'], ['dm', 'cm', 'mm'], ['kg', 'dag', 'g'], ['l', 'dl', 'ml'], ['hl', 'l', 'dl']],
  },
  en: {
    1: [...BEZ_DEKA, ['t', 'kg'], ['g', 'mg']], 2: BEZ_DEKA, 3: BEZ_DEKA, 4: [['t', 'kg'], ['l', 'cl'], ['cl', 'ml'], ['m', 'mm'], ['g', 'mg'], ['km', 'm'], ['kg', 'g'], ['m', 'cm']],
    5: [['m', 'cm'], ['km', 'm'], ['m', 'mm'], ['kg', 'g'], ['l', 'ml'], ['l', 'cl'], ['t', 'kg']], 7: [['km', 'm'], ['kg', 'g'], ['m', 'cm'], ['l', 'ml'], ['cm', 'mm'], ['l', 'cl'], ['t', 'kg']], 8: [['ha', 'm2'], ['km2', 'ha'], ['m2', 'cm2'], ['cm2', 'mm2']],
    naj: [['m', 'cm', 'mm'], ['l', 'cl', 'ml']],
  },
};
DVOJICE.cs = DVOJICE.sk;
const ZLOZENE = [['km', 'm'], ['kg', 'g'], ['t', 'kg'], ['l', 'ml'], ['m', 'cm']]; // „2 km 80 m“ pri porovnávaní
// Z čoho sa berú nesprávne jednotky: tie, ktoré človek pozná. Poradie od najväčšej.
const RODINY = {
  sk: [['km', 'm', 'dm', 'cm', 'mm'], ['t', 'kg', 'dag', 'g'], ['hl', 'l', 'dl', 'ml'], ['km2', 'ha', 'a', 'm2', 'dm2', 'cm2']],
  en: [['km', 'm', 'cm', 'mm'], ['t', 'kg', 'g', 'mg'], ['l', 'dl', 'cl', 'ml'], ['km2', 'ha', 'm2', 'cm2', 'mm2']],
};
RODINY.cs = RODINY.sk;
const rodina = (j, x) => RODINY[j].find((r) => r.includes(x));
const DRUH_NAJ = { m: 0, g: 1, dag: 1, t: 1, l: 2 }; // dĺžka, hmotnosť, objem

// Ktorá jednotka sa hodí k bežnej veci: [jednotka, číslo, dve celkom nemožné, sk, cs, en]. Iba to, o čom sa nedá hádať.
const BEZNE = [
  ['cm', 18, ['m', 'km'], 'Ceruzka je dlhá asi', 'Tužka je dlouhá asi', 'The length of a pencil is about'], ['mm', 2, ['cm', 'm'], 'Minca je hrubá asi', 'Mince je silná asi', 'The thickness of a coin is about'],
  ['cm', 170, ['mm', 'm'], 'Dospelý človek meria asi', 'Dospělý člověk měří asi', 'The height of an adult is about'], ['m', 2, ['cm', 'km'], 'Dvere sú vysoké asi', 'Dveře jsou vysoké asi', 'The height of a door is about'],
  ['m', 12, ['cm', 'km'], 'Autobus je dlhý asi', 'Autobus je dlouhý asi', 'The length of a bus is about'], ['km', 200, ['m', 'cm'], 'Z Prahy do Brna je to asi', 'Z Prahy do Brna je to asi', 'From Prague to Brno it is about'],
  ['km', 4, ['m', 'cm'], 'Za hodinu prejde chodec asi', 'Za hodinu ujde chodec asi', 'In one hour a person walks about'],
  ['g', 200, ['kg', 't'], 'Jablko váži asi', 'Jablko váží asi', 'An apple weighs about'], ['g', 4, ['kg', 't'], 'Kocka cukru váži asi', 'Kostka cukru váží asi', 'A sugar cube weighs about'],
  ['kg', 20, ['g', 't'], 'Vrece zemiakov váži asi', 'Pytel brambor váží asi', 'A sack of potatoes weighs about'], ['kg', 3, ['g', 't'], 'Novorodenec váži asi', 'Novorozenec váží asi', 'A newborn baby weighs about'],
  ['t', 5, ['g', 'kg'], 'Slon váži asi', 'Slon váží asi', 'An elephant weighs about'],
  ['ml', 5, ['dl', 'l'], 'Do lyžičky sa zmestí asi', 'Do lžičky se vejde asi', 'A teaspoon holds about'],
];
const NADOBY = {
  sk: [['dl', 2, ['ml', 'l'], 'Do pohára sa zmestia asi', 'Do sklenice se vejdou asi'], ['l', 10, ['ml', 'hl'], 'Do vedra sa zmestí asi', 'Do kbelíku se vejde asi'], ['l', 150, ['ml', 'hl'], 'Do vane sa zmestí asi', 'Do vany se vejde asi']],
  en: [['ml', 200, ['cl', 'l'], '', '', 'A glass holds about'], ['l', 10, ['ml', 'cl'], '', '', 'A bucket holds about'], ['l', 150, ['ml', 'cl'], '', '', 'A bathtub holds about']],
};
NADOBY.cs = NADOBY.sk;

const T = {
  sk: {
    malo: ['má', 'sú', 'je', 'je'], kolko: 'Koľko {c} {je} {co}?', to: '{co} je to isté ako…', chyba: 'Ktorá jednotka chýba?', policko: 'Koľko {c} patrí do políčka?', rovnake: 'Čo je to isté ako {co}?',
    naj: [['Čo je najdlhšie?', 'Čo je najkratšie?'], ['Čo je najťažšie?', 'Čo je najľahšie?'], ['Čoho je najviac?', 'Čoho je najmenej?']], spolu: 'Koľko {c} je to spolu?', ostane: 'Koľko {c} ostane?',
    predpona: { kilo: 'Kilo znamená tisíc.', hekto: 'Hekto znamená sto.', deci: 'Deci znamená desatina.', centi: 'Centi znamená stotina.', mili: 'Mili znamená tisícina.' },
    deko: 'Deko je desať gramov.', tona: 'Menšie auto váži asi jednu tonu.', fakt: '{a} má {b}.', jeto: '{a} je {b}.', kolkokrat: 'Koľkokrát sa zmestí {a} do {b}?', teda: '{a}, teda {b}.', lebo: '{a}, lebo {b}.', k: '{a}, k tomu ešte {b}.',
    stuha: ['Zo stuhy dlhej {a} sa odstrihne {n} kusov po {b}. Koľko {c} ostane?', 'Ostane:', 'Odstrihne sa {n} × {b} = {x}.'],
    pohare: ['V džbáne {je} {a} džúsu. Koľko pohárov po {b} sa z neho naplní?', 'Pohárov:'], kolace: ['Doma {je} {a} múky. Na jeden koláč jej treba {b}. Koľko koláčov z nej bude?', 'Koláčov:'],
    kroky: ['Jeden krok meria {b}. Koľko krokov {je} {a}?', 'Krokov:'], vrecia: ['Vrece cementu váži {b}. Koľko vriec {je} {a}?', 'Vriec:'],
    pravitko: 'Milimeter je najmenší dielik na pravítku.', bezne: [['Veľký krok meria asi 1 meter.', 'Ceruzka meria asi 18 centimetrov.'], ['Balík múky váži 1 kilogram.', 'Jablko váži asi 200 gramov.'], ['V krabici mlieka je 1 liter.', 'Do pohára sa zmestia asi 2 decilitre.']],
    plocha: { a: 'Záhrada je dlhá {a} a široká {b}. Koľko {c} má?', ha: 'Pole je dlhé {a} a široké {b}. Koľko {c} má?' }, krat: 'Plocha je dĺžka krát šírka.', ar: 'Ár je štvorec so stranou 10 metrov.', hektar: 'Hektár je štvorec so stranou 100 metrov.', vysledok: 'Výmera:',
  },
  cs: {
    malo: ['má', 'jsou', 'je', 'je'], kolko: 'Kolik {c} {je} {co}?', to: '{co} je totéž jako…', chyba: 'Která jednotka chybí?', policko: 'Kolik {c} patří do políčka?', rovnake: 'Co je totéž jako {co}?',
    naj: [['Co je nejdelší?', 'Co je nejkratší?'], ['Co je nejtěžší?', 'Co je nejlehčí?'], ['Čeho je nejvíc?', 'Čeho je nejméně?']], spolu: 'Kolik {c} je to dohromady?', ostane: 'Kolik {c} zbude?',
    predpona: { kilo: 'Kilo znamená tisíc.', hekto: 'Hekto znamená sto.', deci: 'Deci znamená desetina.', centi: 'Centi znamená setina.', mili: 'Mili znamená tisícina.' },
    deko: 'Deko je deset gramů.', tona: 'Menší auto váží asi jednu tunu.', fakt: '{a} má {b}.', jeto: '{a} je {b}.', kolkokrat: 'Kolikrát se vejde {a} do {b}?', teda: '{a}, tedy {b}.', lebo: '{a}, protože {b}.', k: '{a}, k tomu ještě {b}.',
    stuha: ['Ze stuhy dlouhé {a} se odstřihne {n} kusů po {b}. Kolik {c} zbude?', 'Zbude:', 'Odstřihne se {n} × {b} = {x}.'],
    pohare: ['Ve džbánu {je} {a} džusu. Kolik sklenic po {b} se z něj naplní?', 'Sklenic:'], kolace: ['Doma {je} {a} mouky. Na jeden koláč je jí potřeba {b}. Kolik koláčů z ní bude?', 'Koláčů:'],
    kroky: ['Jeden krok měří {b}. Kolik kroků {je} {a}?', 'Kroků:'], vrecia: ['Pytel cementu váží {b}. Kolik pytlů {je} {a}?', 'Pytlů:'],
    pravitko: 'Milimetr je nejmenší dílek na pravítku.', bezne: [['Velký krok měří asi 1 metr.', 'Tužka měří asi 18 centimetrů.'], ['Balík mouky váží 1 kilogram.', 'Jablko váží asi 200 gramů.'], ['V krabici mléka je 1 litr.', 'Do sklenice se vejdou asi 2 decilitry.']],
    plocha: { a: 'Zahrada je dlouhá {a} a široká {b}. Kolik {c} má?', ha: 'Pole je dlouhé {a} a široké {b}. Kolik {c} má?' }, krat: 'Plocha je délka krát šířka.', ar: 'Ar je čtverec o straně 10 metrů.', hektar: 'Hektar je čtverec o straně 100 metrů.', vysledok: 'Výměra:',
  },
  en: {
    malo: ['is', 'are'], kolko: 'How many {c} are there in {co}?', to: '{co} is the same as…', chyba: 'Which unit is missing?', policko: 'How many {c} go in the box?', rovnake: 'Which is the same as {co}?',
    naj: [['Which is the longest?', 'Which is the shortest?'], ['Which is the heaviest?', 'Which is the lightest?'], ['Which is the largest amount?', 'Which is the smallest amount?']], spolu: 'How many {c} is that altogether?', ostane: 'How many {c} are left?',
    predpona: { kilo: 'Kilo means a thousand.', deci: 'Deci means a tenth.', centi: 'Centi means a hundredth.', mili: 'Milli means a thousandth.' },
    tona: 'A small car weighs about one tonne.', fakt: '{a} has {b}.', jeto: '{a} is {b}.', kolkokrat: 'How many times does {a} go into {b}?', teda: '{a}, so {b}.', lebo: '{a}, because {b}.', k: '{a}, plus another {b}.',
    stuha: ['A ribbon is {a} long. {n} pieces of {b} each are cut off. How many {c} are left?', 'Left:', 'The pieces make {n} × {b} = {x}.'],
    pohare: ['A jug holds {a} of juice. How many glasses of {b} can be filled from it?', 'Glasses:'], kolace: ['There {je} {a} of flour at home. One cake needs {b}. How many cakes will it make?', 'Cakes:'],
    kroky: ['One step is {b} long. How many steps are there in {a}?', 'Steps:'], vrecia: ['A bag of cement weighs {b}. How many bags make {a}?', 'Bags:'],
    pravitko: 'A millimetre is the smallest mark on a ruler.', bezne: [['A big step is about 1 metre.', 'A pencil is about 18 centimetres long.'], ['A bag of flour weighs 1 kilogram.', 'An apple weighs about 200 grams.'], ['A carton of milk holds 1 litre.', 'A glass holds about 200 millilitres.']],
    plocha: { ha: 'A field is {a} long and {b} wide. How many {c} is that?' }, krat: 'Area is length times width.', hektar: 'A hectare is a square with sides of 100 metres.', vysledok: 'Area:',
  },
};
const veta = (s, p) => s.replace(/\{(\w+)\}/g, (_, k) => p[k]);
const velke = (s) => s[0].toUpperCase() + s.slice(1);
const fakt = (j, v, m) => veta(T[j].fakt, { a: slovom(j, 1, v), b: slovom(j, krat(v, m), m) }); // 1 meter má 100 centimetrov.
const rovnica = (j, n, v, m) => `${znackou(j, n, v)}\u00a0=\u00a0${znackou(j, presne(n * krat(v, m)), m)}`; // 3 m = 300 cm

/** Číselná otázka: zápis s políčkom (□), jednotka za ním. */
const pis = (j, u, zadanie, pred, odpoved, za, napoveda, vysvetlenie, data) => ({
  zadanie, odpoved, odpovedText: cislo(j, odpoved), napoveda, vysvetlenie,
  data: { r: `${pred} □ ${za}`.trim(), ...data }, extra: u === 7 || u === 10 ? (j === 'en' ? '.' : ',') : null,
});
/** Otázka s výberom z troch možností. */
const vyber = (zadanie, r, moznosti, spravna, napoveda, vysvetlenie, data) => ({
  zadanie, odpoved: moznosti.indexOf(spravna), odpovedText: spravna, napoveda, vysvetlenie, data: { r, moznosti, ...data }, extra: null,
});

/** Premena n väčších na menšie (dole) alebo naopak. */
function premena(j, u, n, v, m, dole) {
  const t = T[j], f = krat(v, m), x = presne(n * f), [zn, z, d] = dole ? [n, v, m] : [x, m, v];
  const krat1 = `${cislo(j, n)} × ${cislo(j, f)} = ${cislo(j, x)}`, rov = dole ? rovnica(j, n, v, m) : `${znackou(j, x, m)}\u00a0=\u00a0${znackou(j, n, v)}`;
  const desatina = veta(t.jeto, { a: slovom(j, f / 10, m), b: slovom(j, 0.1, v) });
  const nap = dole ? fakt(j, v, m) : Number.isInteger(n) ? `${fakt(j, v, m)} ${veta(t.kolkokrat, { a: cislo(j, f), b: cislo(j, x) })}` : `${fakt(j, v, m)} ${desatina}`;
  return pis(j, u, veta(t.kolko, { c: slovo(j, d), je: t.malo[tvar(j, zn)], co: slovom(j, zn, z) }), `${znackou(j, zn, z)} =`, dole ? x : n, jednotkou(j, d),
    nap, veta(dole ? t.teda : t.lebo, dole ? { a: krat1, b: rov } : { a: rov, b: krat1 }), { k: 'premena', v, m, n, dole });
}

/** Ktorá jednotka chýba: 5 kg = 5 000 ? */
function ktora(r, j, n, v, m, dole) {
  const t = T[j], x = presne(n * krat(v, m)), [zn, z, cn, c] = dole ? [n, v, x, m] : [x, m, n, v];
  const meno = (y) => slovo(j, y, cn), ine = r.zamiesaj(rodina(j, c).filter((y) => y !== c && y !== z)).slice(0, 2);
  const dlzka = { a: t.ar, ha: t.hektar }[[v, m].find((y) => y === 'a' || y === 'ha')] || /2$/.test(v) && fakt(j, v.slice(0, -1), m.slice(0, -1)); // plocha: nápoveda cez stranu štvorca
  const nap = dlzka || [...new Set([v, m].map((y) => t.predpona[JEDNOTKY[y][1]] || { dag: t.deko, t: t.tona }[y]).filter(Boolean))].join(' ');
  return vyber(t.chyba, `${znackou(j, zn, z)} = ${cislo(j, cn)} ?`, r.zamiesaj([c, ...ine]).map(meno), meno(c), nap, veta(t.lebo, { a: `${znackou(j, zn, z)} = ${slovom(j, cn, c)}`, b: rovnica(j, 1, v, m) }), { k: 'ktora', v, m, n, dole });
}

const PREDPONA = (j, v, m) => { const t = T[j], p = (x) => t.predpona[JEDNOTKY[x][1]]; return v === 't' ? t.tona : m === 'dag' ? `${p(v)} ${t.deko}` : v === 'cm' ? t.pravitko : p(m) || p(v); };
function bezna(r, j) { // ktorá jednotka sa hodí
  const [x, n, ine, sk, cs, en] = r.vyber([...BEZNE, ...NADOBY[j]]), veta = `${{ sk, cs, en }[j]} ${cislo(j, n)}`, meno = (y) => slovo(j, y, n);
  const kotva = T[j].bezne[DRUH_NAJ[JEDNOTKY[x][0]]][['m', 'kg', 'l'].includes(x) ? 1 : 0]; // pripomenie inú vec v inej jednotke
  return vyber(`${veta}\u00a0…`, '', r.zamiesaj([x, ...ine]).map(meno), meno(x), kotva, `${veta} ${meno(x)}.`, { k: 'bezna', v: x, n });
}
function jedna(r, j) { // úroveň 1
  const druh = r.cislo(1, 10);
  if (druh <= 4) return bezna(r, j);
  const t = T[j], [v, m] = r.vyber(DVOJICE[j][1]), f = krat(v, m), vys = `${rovnica(j, 1, v, m)}.`;
  if (druh <= 7) return vyber(veta(t.kolko, { c: slovo(j, m), je: t.malo[0], co: slovom(j, 1, v) }), '', [10, 100, 1000].map((x) => cislo(j, x)), cislo(j, f), PREDPONA(j, v, m), vys, { k: 'kolko', v, m });
  const ine = r.zamiesaj(rodina(j, v).filter((x) => x !== v && x !== m)).slice(0, 2);
  return vyber(velke(veta(t.to, { co: slovom(j, f, m) })), '', r.zamiesaj([v, ...ine]).map((x) => slovom(j, 1, x)), slovom(j, 1, v), PREDPONA(j, v, m), vys, { k: 'coje', v, m });
}

/** Koľko menších k celým väčším: pri tisícoch po päťdesiat, často aj také, kde treba nulu navyše (2 kg 50 g = 2 050 g). */
function zvysok(r, f) {
  const malo = r.cislo(1, 5) <= 2;
  return f === 10 ? r.cislo(1, 9) : f === 100 ? (malo ? r.cislo(2, 9) : r.cislo(11, 95)) : malo ? r.vyber([20, 25, 40, 50, 60, 75, 80]) : r.cislo(3, 19) * 50;
}
function dve(r, j, u) { // úroveň 5
  const t = T[j], [v, m] = r.vyber(DVOJICE[j][5]), f = krat(v, m), a = r.cislo(2, 9);
  let b; do { b = zvysok(r, f); } while (b === a); // 505 cm = 5 m + 5 cm by vyšlo aj tomu, kto iba opíše číslo
  const x = a * f + b;
  const spolu = `${znackou(j, a, v)}\u00a0${znackou(j, b, m)}`, kroky = `${rovnica(j, a, v, m)}, ${cislo(j, a * f)} + ${cislo(j, b)} = ${cislo(j, x)}.`;
  if (r.cislo(1, 5) <= 3) {
    return pis(j, u, veta(t.kolko, { c: slovo(j, m), je: t.malo[t.malo.length - 1], co: spolu }), `${spolu} =`, x, jednotkou(j, m), veta(t.k, { a: rovnica(j, a, v, m), b: znackou(j, b, m) }), kroky, { k: 'dve', v, m, a, b });
  }
  return pis(j, u, veta(t.policko, { c: slovo(j, m) }), `${znackou(j, x, m)} = ${znackou(j, a, v)} +`, b, jednotkou(j, m), `${rovnica(j, a, v, m)}.`, kroky, { k: 'zvysok', v, m, a, b });
}

/** Tri množstvá blízko seba: [[číslo, jednotka], …] a ich hodnota v najmenšej jednotke. */
function triMnozstva(r, j) {
  if (r.cislo(0, 1)) {
    const [v, s, m] = r.vyber(DVOJICE[j].naj), f = krat(v, m), fs = krat(s, m), a = r.cislo(2, 9) * f;
    const b = a + r.vyber([-3, -2, -1, 1, 2, 3]) * fs, c = a + r.vyber([-1, 1]) * r.cislo(1, 9) * (fs > 10 ? fs / 20 : 1) * (fs > 10 ? r.cislo(1, 5) : r.cislo(1, 3));
    return [[[[a / f, v]], a], [[[b / fs, s]], b], [[[c, m]], c]].map(([cleny, h]) => ({ cleny, h, m }));
  }
  const [v, m] = r.vyber(ZLOZENE), f = krat(v, m), a = r.cislo(2, 6), d = f / 100; // 2 km 80 m, 2 100 m, 1 km 950 m
  const [b1, b2, b3] = [r.cislo(2, 9) * d, r.cislo(11, 30) * d, r.cislo(85, 98) * d];
  const male = { cleny: [[a * f + b2, m]], h: a * f + b2 }, velkeK = { cleny: [[a, v], [b1, m]], h: a * f + b1 }, menej = { cleny: [[a - 1, v], [b3, m]], h: (a - 1) * f + b3 };
  if (r.cislo(0, 1)) { male.h = a * f + r.cislo(1, 2) * d * (b1 > 2 * d ? 1 : 0.5); male.cleny = [[male.h, m]]; }
  return [male, velkeK, menej].map((x) => ({ ...x, m }));
}
function porovnaj(r, j) { // úroveň 6
  const t = T[j], text = ({ cleny }) => cleny.map(([n, x]) => znackou(j, n, x)).join('\u00a0');
  if (r.cislo(1, 5) <= 3) {
    let tri; do { tri = triMnozstva(r, j); } while (new Set(tri.map((x) => x.h)).size < 3 || tri.some((x) => x.h <= 0 || x.cleny.some(([n]) => !Number.isInteger(n))));
    const malo = r.cislo(0, 1), { m } = tri[0], spravne = [...tri].sort((a, b) => (malo ? a.h - b.h : b.h - a.h))[0];
    const v = [...new Set(tri.flatMap((x) => x.cleny.map((c) => c[1])))].filter((x) => x !== m);
    const prepis = tri.filter((x) => x.cleny.length > 1 || x.cleny[0][1] !== m).map((x) => `${text(x)} = ${znackou(j, x.h, m)}`).join(', ');
    return vyber(t.naj[DRUH_NAJ[JEDNOTKY[m][0]]][malo], '', r.zamiesaj(tri.map(text)), text(spravne), `${v.map((x) => rovnica(j, 1, x, m)).join(', ')}.`, `${prepis}.`, { k: 'naj', malo, m, h: tri.map((x) => x.h) });
  }
  const [v, m] = r.vyber(ZLOZENE), f = krat(v, m), a = r.cislo(2, 9), c = r.cislo(1, 9), nula = r.cislo(0, 1), b = (c * f) / (nula ? 100 : 10); // 2 kg 50 g: nie 2 500 ani 250
  const x = a * f + b, ine = [a * f + (nula ? b * 10 : b / 10), nula ? a * (f / 10) + b : a * f * 10 + b], co = text({ cleny: [[a, v], [b, m]] });
  return vyber(veta(t.rovnake, { co }), '', r.zamiesaj([x, ...ine]).map((y) => znackou(j, y, m)), znackou(j, x, m), `${rovnica(j, a, v, m)}.`, `${rovnica(j, a, v, m)}, ${cislo(j, a * f)} + ${cislo(j, b)} = ${cislo(j, x)}.`, { k: 'rovnake', v, m, a, b });
}

function desatinne(r, j, u) { // úroveň 7
  const [v, m] = r.vyber(DVOJICE[j][7]), miest = krat(v, m) >= 100 && r.cislo(0, 1) ? 100 : 10;
  let n; do { n = miest === 100 ? r.cislo(1, 39) / 20 + r.cislo(0, 3) : r.cislo(2, 95) / 10; n = presne(n); } while (Number.isInteger(n)); // nie 0,1: tú povie nápoveda
  return premena(j, u, n, v, m, r.cislo(0, 1) === 0);
}

function plocha(r, j, u) { // úroveň 8
  const [v, m] = r.vyber(DVOJICE[j][8]), n = r.cislo(0, 2) ? r.cislo(2, 9) : r.vyber([12, 15, 20, 25, 30, 40, 50]), dole = r.cislo(0, 1) === 0;
  return r.cislo(1, 4) === 1 ? ktora(r, j, n, v, m, dole) : premena(j, u, n, v, m, dole);
}

// Úroveň 9: [druh, väčšia, menšia, dvojice [koľko väčších, koľko menších]], delí sa vždy bez zvyšku.
const DELENIE = {
  sk: [['pohare', 'l', 'dl', [[2, 4], [3, 2], [3, 3], [3, 5], [4, 2], [4, 4], [4, 5], [5, 2]]], ['pohare', 'l', 'ml', [[2, 250], [3, 250], [4, 250], [2, 200], [3, 200], [5, 250]]],
    ['kolace', 'kg', 'dag', [[1, 20], [1, 25], [2, 20], [2, 25], [2, 40], [3, 20], [3, 25], [3, 30], [3, 50]]]],
  en: [['pohare', 'l', 'ml', [[2, 250], [3, 250], [4, 250], [2, 200], [3, 200], [5, 250], [3, 150], [6, 400]]], ['kolace', 'kg', 'g', [[1, 200], [1, 250], [2, 200], [2, 250], [2, 400], [3, 200], [3, 250], [3, 300], [3, 500]]]],
};
DELENIE.cs = DELENIE.sk;
const SPOLOCNE = [['kroky', 'km', 'cm', [[1, 50], [2, 50], [3, 50], [1, 80], [2, 80], [4, 80], [3, 60], [3, 75]]], ['vrecia', 't', 'kg', [[1, 20], [1, 25], [1, 40], [1, 50], [2, 20], [2, 25], [2, 40], [2, 50], [3, 20], [3, 25], [3, 40], [3, 50], [4, 25]]]];
const ZAHRADY = [[40, 25], [50, 20], [30, 20], [50, 30], [40, 20], [60, 25], [50, 40], [40, 30], [25, 20], [60, 20], [80, 25], [50, 50]], POLIA = [[200, 100], [300, 100], [200, 150], [300, 200], [400, 100], [400, 200], [250, 200], [400, 250], [500, 200], [500, 300], [600, 150]];
function pocitanie(r, j, u) {
  const t = T[j], druh = r.vyber(['sucet', 'ostane', 'stuha', 'plocha', 'delenie', 'delenie', 'delenie']);
  if (druh === 'plocha') {
    const ary = j !== 'en' && r.cislo(0, 1), c = ary ? 'a' : 'ha', [a, b] = r.vyber(ary ? ZAHRADY : POLIA), m2 = a * b, x = m2 / krat(c, 'm2');
    return pis(j, u, veta(t.plocha[c], { a: znackou(j, a, 'm'), b: znackou(j, b, 'm'), c: slovo(j, c) }), t.vysledok, x, jednotkou(j, c), `${t.krat} ${fakt(j, c, 'm2')}`, veta(t.teda, { a: `${a} × ${b} = ${znackou(j, m2, 'm2')}`, b: slovom(j, x, c) }), { k: druh, a, b, v: c });
  }
  if (druh === 'delenie') {
    const [k, v, m, dvojice] = r.vyber([...DELENIE[j], ...SPOLOCNE]), [a, b] = r.vyber(dvojice), [text, stitok] = t[k], x = a * krat(v, m);
    return pis(j, u, veta(text, { a: slovom(j, a, v), b: znackou(j, b, m), je: a === 1 && k !== 'kroky' ? { en: 'is' }[j] || 'je' : t.malo[tvar(j, a)] }), stitok, x / b, '', `${rovnica(j, a, v, m)}. ${veta(t.kolkokrat, { a: cislo(j, b), b: cislo(j, x) })}`,
      `${rovnica(j, a, v, m)}, ${cislo(j, x)} ÷ ${cislo(j, b)} = ${cislo(j, x / b)}.`, { k, v, m, a, b });
  }
  if (druh === 'stuha') {
    const a = r.cislo(2, 5), n = r.cislo(5, 8), [text, stitok, kusy] = t.stuha;
    let b, x; do { b = r.cislo(3, Math.floor((a * 100 - 15) / n / 5)) * 5; x = a * 100 - n * b; } while (x === b || x === n * b); // výsledok nie je číslo zo zadania ani z rady
    return pis(j, u, veta(text, { a: slovom(j, a, 'm'), n, b: znackou(j, b, 'cm'), c: slovo(j, 'cm') }), stitok, x, 'cm', `${rovnica(j, a, 'm', 'cm')}. ${veta(kusy, { n, b: cislo(j, b), x: cislo(j, n * b) })}`,
      `${rovnica(j, a, 'm', 'cm')}, ${n} × ${b} = ${cislo(j, n * b)}, ${cislo(j, a * 100)} − ${cislo(j, n * b)} = ${cislo(j, x)}.`, { k: druh, a, n, b });
  }
  // súčet alebo rozdiel troch množstiev, každé v inej jednotke: 2 m + 45 cm + 8 dm
  const [v, s, m] = r.vyber(DVOJICE[j].naj.filter((x) => x[0] !== 'hl')), [f, fs] = [krat(v, m), krat(s, m)], a = r.cislo(2, 6), ostane = druh === 'ostane';
  const b = r.cislo(2, 9) * (f / fs >= 100 ? 5 : 1), c = m === 'ml' ? r.cislo(2, 9) * 50 : f >= 1000 ? r.cislo(2, 30) * 10 : f === 100 ? r.cislo(3, 19) * 5 : r.cislo(11, 95), cleny = [[a, v], ...r.zamiesaj([[b, s], [c, m]])];
  const hodnoty = cleny.map(([n, y]) => n * krat(y, m)), zn = ostane ? ' − ' : ' + ', x = hodnoty.slice(1).reduce((p, h) => (ostane ? p - h : p + h), hodnoty[0]);
  return pis(j, u, veta(ostane ? t.ostane : t.spolu, { c: slovo(j, m) }), `${cleny.map(([n, y]) => znackou(j, n, y)).join(zn)} =`, x, jednotkou(j, m), `${[v, s].map((y) => rovnica(j, 1, y, m)).join(', ')}.`,
    `${cleny.filter(([, y]) => y !== m).map(([n, y]) => rovnica(j, n, y, m)).join(', ')}, ${hodnoty.map((h) => cislo(j, h)).join(zn)} = ${cislo(j, x)}.`, { k: druh, cleny, m });
}

// Úroveň 10: [väčšia, menšia, jednotka medzi nimi (pri preskočených)], n sú hodnoty väčšej jednotky.
const MALE = [['mm', 'um'], ['um', 'nm'], ['g', 'mg'], ['mg', 'ug']], SKOKY = [['km', 'cm', 'm'], ['kg', 'mg', 'g'], ['t', 'g', 'kg'], ['m', 'um', 'mm']];
function drobne(r, j, u) {
  const druh = r.cislo(1, 5), dole = r.cislo(0, 1) === 0;
  if (druh <= 2) return premena(j, u, r.vyber([r.cislo(2, 9) / 10, r.vyber([1, 2, 3, 4, 5, 6, 7, 8, 9]) + r.cislo(1, 9) / 10, presne((2 * r.cislo(0, 29) + 1) / 20), presne((2 * r.cislo(0, 9) + 1) / 200)]), ...r.vyber(MALE), dole);
  if (druh === 3) return premena(j, u, r.vyber([0.5, 1.5, 2.5, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 1.2, 1.8, 3.5, 4.5]), 'm3', j !== 'en' && r.cislo(0, 1) ? 'hl' : 'l', dole);
  const [v, m, stred] = r.vyber(SKOKY), f = krat(v, m), n = presne(((f === 1e5 ? r.cislo(2, 90) : r.cislo(1, 95)) * 1000) / f);
  const x = premena(j, u, n, v, m, true);
  return { ...x, napoveda: `${fakt(j, v, stred)} ${fakt(j, stred, m)}`, vysvetlenie: `${rovnica(j, n, v, stred)}, ${rovnica(j, presne(n * krat(v, stred)), stred, m)}.`, data: { ...x.data, k: 'skok' } };
}

const URCITE = (r, j, u, dole) => { const [v, m] = r.vyber(DVOJICE[j][u]), n = r.cislo(2, 9); return r.cislo(1, 10) <= 3 ? ktora(r, j, n, v, m, dole) : premena(j, u, n, v, m, dole); };
const UROVNE = [
  (r, j) => jedna(r, j),
  (r, j, u) => URCITE(r, j, u, true),
  (r, j, u) => URCITE(r, j, u, false),
  (r, j, u) => { const [v, m] = r.vyber(DVOJICE[j][4]); return premena(j, u, r.vyber([12, 15, 18, 20, 24, 25, 30, 35, 40, 45, 50, 60, 75, 80, 90]), v, m, r.cislo(0, 1) === 0); },
  dve, (r, j) => porovnaj(r, j), desatinne, plocha, pocitanie, drobne,
];

export default {
  id: 'jednotky',
  nazov: 'Premena jednotiek',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    return UROVNE[u - 1](rng, jazyk(kontext), u);
  },

  // Píše sa číslo: 3,5 je to isté ako 3.5 aj 3,50. Pri výbere je to poradie možnosti.
  over(uloha, vstup) {
    if (uloha.data.moznosti) return String(vstup) === String(uloha.odpoved);
    const t = String(vstup ?? '').replace(/\s/g, '').replace(',', '.');
    return /^\d+\.?\d*$/.test(t) && Math.abs(Number(t) - uloha.odpoved) < 1e-9;
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { r, moznosti } = uloha.data;
    if (moznosti) return zobrazVyber(kontajner, { popis: r ? uloha.zadanie : '', zadanieHtml: r ? `<span class="vyraz">${r}</span>` : uloha.zadanie, moznosti, spravna: uloha.odpoved }, priOdpovedi);
    const [pred, za] = r.split('□').map((x) => x.trim());
    return zobrazCiselnuUlohu(kontajner, { popis: uloha.zadanie, zadanieHtml: `<span class="vyraz">${pred}</span> <span class="vyraz">${POLICKO}${za ? ` ${za}` : ''}</span>`, extra: uloha.extra, sirka: 5 }, priOdpovedi);
  },
};
