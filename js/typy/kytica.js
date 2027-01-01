// Typ úlohy: Kytica. Prvá úroveň je voľná, potom sa pri nej rozmýšľa. Od 30. 12. 2026 sa striedajú tri druhy otázok:
//   KTORA    kytice sú hotové, vyberá sa tá, ktorú si zákazník želá (jedno ťuknutie, ale treba porovnávať)
//   CENA     rovnice s kvetmi: koľko stojí posledná kytica
//   SKLADAJ  poskladať kyticu na objednávku. Do úrovne 6 sa ✓ ukazuje hneď, od úrovne 7 až po „Hotovo“, aby sa neskúšalo naslepo.
//
// Úrovne: 1 voľná (aspoň 3 kvety)
//   2  KTORA najviac, najmenej (3 kytice)      CENA jeden druh
//   3  KTORA jedna podmienka (4 kytice)        CENA dva druhy, jeden je sám v riadku
//   4  KTORA dve podmienky                     CENA dva druhy, treba aj deliť        SKLADAJ cena a aspoň dva druhy
//   5  KTORA tri podmienky                     CENA rozdiel dvoch riadkov            SKLADAJ počet a cena
//   6  KTORA tri, aj „dvakrát toľko“           CENA súčet alebo rozdiel riadkov      SKLADAJ počet, cena a jedna podmienka
//   7  KTORA presná cena a dve podmienky       CENA tri druhy po poradí              SKLADAJ to isté bez priebežných ✓
//   8  KTORA najlacnejšia z vyhovujúcich       CENA tri druhy, rozdiely riadkov      SKLADAJ štyri podmienky
//   9  KTORA čo najviac kvetov za peniaze      CENA tri druhy po dvojiciach          SKLADAJ z každého druhu aspoň jeden
//   10 KTORA čo najviac a dve podmienky        CENA tri druhy po trojiciach          SKLADAJ štyri podmienky, jediné riešenie
import { jazyk, zobrazMriezku } from '../memo-ui.js';
import { poRade } from '../kolobeh.js';
import { formatuj } from '../rng.js';
import { karta, cele, celePole } from '../karta.js';
import { priTuknuti, zobrazCiselnuUlohu, POLICKO } from '../klavesnica.js';

const DRUHOV = 6; // 0 ruža 1 slnečnica 2 margarétka 3 tulipán 4 fialka 5 nezábudka
const MENA = {
  sk: [['ruža', 'ružu', 'ruže', 'ruží'], ['slnečnica', 'slnečnicu', 'slnečnice', 'slnečníc'], ['margarétka', 'margarétku', 'margarétky', 'margarétok'],
    ['tulipán', 'tulipán', 'tulipány', 'tulipánov'], ['fialka', 'fialku', 'fialky', 'fialiek'], ['nezábudka', 'nezábudku', 'nezábudky', 'nezábudiek']],
  cs: [['růže', 'růži', 'růže', 'růží'], ['slunečnice', 'slunečnici', 'slunečnice', 'slunečnic'], ['kopretina', 'kopretinu', 'kopretiny', 'kopretin'],
    ['tulipán', 'tulipán', 'tulipány', 'tulipánů'], ['fialka', 'fialku', 'fialky', 'fialek'], ['pomněnka', 'pomněnku', 'pomněnky', 'pomněnek']],
  en: [['rose', 'rose', 'roses', 'roses'], ['sunflower', 'sunflower', 'sunflowers', 'sunflowers'], ['daisy', 'daisy', 'daisies', 'daisies'],
    ['tulip', 'tulip', 'tulips', 'tulips'], ['violet', 'violet', 'violets', 'violets'], ['forget-me-not', 'forget-me-not', 'forget-me-nots', 'forget-me-nots']],
};
// „3 ruže“, „1 ružu“, „5 ruží“ (po „chce“ a „daj do vázy“)
const kus = (j, d, n, prvy = 1) => `${n}\u00a0${MENA[j][d][j === 'en' ? (n === 1 ? 1 : 2) : n === 1 ? prvy : n < 5 ? 2 : 3]}`;
const veci = (j, d) => MENA[j][d][j === 'en' ? 2 : 3]; // „ruží“ (po „viac“)
const spojA = { sk: ' a ', cs: ' a ', en: ' and ' };
const vymenuj = (j, c) => (c.length > 1 ? `${c.slice(0, -1).join(', ')}${spojA[j]}${c[c.length - 1]}` : c[0] || '');
// `prvy`: 1 = „1 ružu“ (daj do vázy), 0 = „1 ruža“ (správne je)
const zoznam = (j, pocty, prvy = 1) => vymenuj(j, pocty.map((n, d) => (n ? kus(j, d, n, prvy) : null)).filter(Boolean));
const velke = (s) => s[0].toUpperCase() + s.slice(1);
const sMenou = (cislo, j) => (j === 'en' ? `£${cislo}` : `${cislo}\u00a0${j === 'cs' ? 'Kč' : '€'}`);
const peniaze = (c, j) => sMenou(j === 'cs' ? formatuj(c * 10) : c, j); // v CS desaťnásobok, 30 Kč za ružu
const kvetov = {
  sk: (n) => `${n}\u00a0${n === 1 ? 'kvet' : n < 5 ? 'kvety' : 'kvetov'}`, cs: (n) => `${n}\u00a0${n === 1 ? 'květinu' : n < 5 ? 'květiny' : 'květin'}`, en: (n) => `${n}\u00a0flower${n === 1 ? '' : 's'}`,
};

// Úroveň 1 je vždy voľná, zakaždým s inou príležitosťou (inak by prišla stále tá istá úloha).
const NAMETY = {
  sk: ['podľa chuti', 'na nedeľný stôl', 'k narodeninám', 'ako z lúky', 'pre milú susedku', 'do kuchyne', 'na privítanie návštevy', 'k meninám', 'pre dobrú priateľku',
    'do predsiene', 'na poďakovanie', 'len tak, pre radosť'],
  cs: ['podle chuti', 'na nedělní stůl', 'k narozeninám', 'jako z louky', 'pro milou sousedku', 'do kuchyně', 'na uvítání návštěvy', 'ke svátku', 'pro dobrou přítelkyni',
    'do předsíně', 'na poděkování', 'jen tak, pro radost'],
  en: ['any way you like', 'for the Sunday table', 'for a birthday', 'like one from the meadow', 'for a kind neighbour', 'for the kitchen', 'to welcome visitors', 'for the window sill',
    'for a good friend', 'for the hallway', 'to say thank you', 'just for joy'],
};

/** Podmienky slovami, v tvare po „Zákazník chce…“. Čísla a, b sú druhy kvetov. */
const SLOVAMI = {
  sk: {
    pocet: (n) => kvetov.sk(n), viac: (a, b) => `viac ${veci('sk', a)} ako ${veci('sk', b)}`, rovnako: (a, b) => `rovnaký počet ${veci('sk', a)} a ${veci('sk', b)}`,
    dvakrat: (a, b) => `dvakrát toľko ${veci('sk', a)} ako ${veci('sk', b)}`, oviac: (a, b, n) => `o ${kus('sk', a, n)} viac ako ${veci('sk', b)}`, ziadna: (a) => `žiadne ${MENA.sk[a][2]}`,
    aspon: (a, n) => `aspoň ${kus('sk', a, n)}`, druhov: (n) => `presne ${n}\u00a0druhy kvetov`, asponDruhov: (n) => `aspoň ${n}\u00a0druhy kvetov`, kazdy: () => 'z každého druhu aspoň 1\u00a0kvet',
    rozne: (n) => `${n}\u00a0druhy, z každého iný počet`, najmenej: (a) => `${veci('sk', a)} je najmenej`, cena: (c) => `presne za ${peniaze(c, 'sk')}`,
  },
  cs: {
    pocet: (n) => kvetov.cs(n), viac: (a, b) => `víc ${veci('cs', a)} než ${veci('cs', b)}`, rovnako: (a, b) => `stejný počet ${veci('cs', a)} a ${veci('cs', b)}`,
    dvakrat: (a, b) => `dvakrát tolik ${veci('cs', a)} jako ${veci('cs', b)}`, oviac: (a, b, n) => `o ${kus('cs', a, n)} víc než ${veci('cs', b)}`, ziadna: (a) => `žádné ${MENA.cs[a][2]}`,
    aspon: (a, n) => `aspoň ${kus('cs', a, n)}`, druhov: (n) => `přesně ${n}\u00a0druhy květin`, asponDruhov: (n) => `aspoň ${n}\u00a0druhy květin`, kazdy: () => 'od každého druhu aspoň 1\u00a0květinu',
    rozne: (n) => `${n}\u00a0druhy, od každého jiný počet`, najmenej: (a) => `${veci('cs', a)} je nejmíň`, cena: (c) => `přesně za ${peniaze(c, 'cs')}`,
  },
  en: {
    pocet: (n) => kvetov.en(n), viac: (a, b) => `more ${veci('en', a)} than ${veci('en', b)}`, rovnako: (a, b) => `the same number of ${veci('en', a)} and ${veci('en', b)}`,
    dvakrat: (a, b) => `twice as many ${veci('en', a)} as ${veci('en', b)}`, oviac: (a, b, n) => `${n}\u00a0more ${veci('en', a)} than ${veci('en', b)}`, ziadna: (a) => `no ${veci('en', a)}`,
    aspon: (a, n) => `at least ${kus('en', a, n)}`, druhov: (n) => `exactly ${n}\u00a0kinds of flowers`, asponDruhov: (n) => `at least ${n}\u00a0kinds of flowers`, kazdy: () => 'at least 1\u00a0flower of each kind',
    rozne: (n) => `${n}\u00a0kinds, a different number of each`, najmenej: (a) => `fewer ${veci('en', a)} than any other flower`, cena: (c) => `for exactly ${peniaze(c, 'en')}`,
  },
};
const slovami = ([kod, ...x], j) => SLOVAMI[j][kod](...x);

const T = {
  sk: {
    volne: 'Poskladaj kyticu {n}: daj do vázy aspoň 3 kvety.', hotovo: 'Hotovo', vybrat: 'Vybrať posledný', mas: 'Vo váze máš: {z}.', pekne: 'Pekná kytica!', prazdna: 'nič',
    najviac: (x) => `V ktorej kytici je najviac ${x}?`, najmenej: (x) => `V ktorej kytici je najmenej ${x}?`, vKtorej: (x) => `V ktorej kytici je ${x}?`,
    chce: (kto, x) => `${kto} chce ${x}.`, kto: ['Zákazník', 'Zákazníčka'], kyticu: 'kyticu ', najlacnejsiu: 'čo najlacnejšiu kyticu',
    ma: (kto, c, x) => `${kto} má ${c}. Chce ${x}.`, coNajviac: 'čo najviac kvetov',
    malo: (x, n) => `${velke(x)} je tu ${n}, inde je ich viac.`, vela: (x, n) => `${velke(x)} je tu ${n}, inde je ich menej.`, nesedi: (x) => `V tejto kytici nesedí: ${x}.`,
    stoji: (c) => `Táto kytica stojí ${c}.`, privela: (c) => `Táto kytica stojí ${c}, to je priveľa.`, drahsia: (c) => `Táto kytica vyhovuje, ale stojí ${c}. Iná je lacnejšia.`, mensia: 'Táto kytica vyhovuje, ale iná má viac kvetov.',
    spravna: (z, c) => `Správna kytica: ${z}${c ? `, spolu ${c}` : ''}.`, napKtora: 'Prejdi si kytice jednu po druhej.',
    kolko: (x) => `Koľko stoja ${x}?`, posledna: 'Koľko stojí posledná kytica?', spolu: (z, c) => `${velke(z)}. Spolu\u00a0${c}.`,
    zacni: (x, c) => `Začni prvým riadkom: ${x} stojí ${c}.`, porovnaj: (x) => `Porovnaj prvé dva riadky. Líšia sa iba o ${x}.`,
    scitaj: (r, n) => `Sčítaj prvé ${{ 2: 'dva', 3: 'tri' }[r]} riadky. Každý kvet je v nich ${{ 2: 'dvakrát', 3: 'trikrát', 4: 'štyrikrát' }[n]}.`,
    objednavka: 'Poskladaj kyticu na objednávku:', vaza: (n, c) => `Vo váze máš ${kvetov.sk(n)} za ${c}. Čo nemá\u00a0✓, ešte nesedí.`, jedine: 'Správne je: {z}.', jedno: 'Jedno z riešení: {z}.',
  },
  cs: {
    volne: 'Poskládej kytici {n}: dej do vázy aspoň 3 květiny.', hotovo: 'Hotovo', vybrat: 'Vyndat poslední', mas: 'Ve váze máš: {z}.', pekne: 'Pěkná kytice!', prazdna: 'nic',
    najviac: (x) => `Ve které kytici je nejvíc ${x}?`, najmenej: (x) => `Ve které kytici je nejmíň ${x}?`, vKtorej: (x) => `Ve které kytici je ${x}?`,
    chce: (kto, x) => `${kto} chce ${x}.`, kto: ['Zákazník', 'Zákaznice'], kyticu: 'kytici ', najlacnejsiu: 'co nejlevnější kytici',
    ma: (kto, c, x) => `${kto} má ${c}. Chce ${x}.`, coNajviac: 'co nejvíc květin',
    malo: (x, n) => `${velke(x)} je tu ${n}, jinde je jich víc.`, vela: (x, n) => `${velke(x)} je tu ${n}, jinde je jich míň.`, nesedi: (x) => `V téhle kytici nesedí: ${x}.`,
    stoji: (c) => `Tahle kytice stojí ${c}.`, privela: (c) => `Tahle kytice stojí ${c}, to je moc.`, drahsia: (c) => `Tahle kytice vyhovuje, ale stojí ${c}. Jiná je levnější.`, mensia: 'Tahle kytice vyhovuje, ale jiná má víc květin.',
    spravna: (z, c) => `Správná kytice: ${z}${c ? `, celkem ${c}` : ''}.`, napKtora: 'Projdi si kytice jednu po druhé.',
    kolko: (x) => `Kolik stojí ${x}?`, posledna: 'Kolik stojí poslední kytice?', spolu: (z, c) => `${velke(z)}. Celkem\u00a0${c}.`,
    zacni: (x, c) => `Začni prvním řádkem: ${x} stojí ${c}.`, porovnaj: (x) => `Porovnej první dva řádky. Liší se jen o ${x}.`,
    scitaj: (r, n) => `Sečti první ${{ 2: 'dva', 3: 'tři' }[r]} řádky. Každá květina je v nich ${{ 2: 'dvakrát', 3: 'třikrát', 4: 'čtyřikrát' }[n]}.`,
    objednavka: 'Poskládej kytici na objednávku:', vaza: (n, c) => `Ve váze máš ${kvetov.cs(n)} za ${c}. Co nemá\u00a0✓, ještě nesedí.`, jedine: 'Správně je: {z}.', jedno: 'Jedno z řešení: {z}.',
  },
  en: {
    volne: 'Make a bouquet {n}: put at least 3 flowers in the vase.', hotovo: 'Done', vybrat: 'Take the last one out', mas: 'In the vase: {z}.', pekne: 'A lovely bouquet!', prazdna: 'nothing',
    najviac: (x) => `Which bouquet has the most ${x}?`, najmenej: (x) => `Which bouquet has the fewest ${x}?`, vKtorej: (x) => `Which bouquet has ${x}?`,
    chce: (kto, x) => `${kto} wants ${x}.`, kto: ['The customer', 'The customer'], kyticu: 'a bouquet ', najlacnejsiu: 'the cheapest bouquet possible',
    ma: (kto, c, x) => `${kto} has ${c} and wants ${x}.`, coNajviac: 'as many flowers as possible',
    malo: (x, n) => `Number of ${x} here: ${n}. Another bouquet has more.`, vela: (x, n) => `Number of ${x} here: ${n}. Another bouquet has fewer.`, nesedi: (x) => `Not right in this bouquet: ${x}.`,
    stoji: (c) => `This bouquet costs ${c}.`, privela: (c) => `This bouquet costs ${c}, that is too much.`, drahsia: (c) => `This bouquet fits, but it costs ${c}. Another one is cheaper.`, mensia: 'This bouquet fits, but another one has more flowers.',
    spravna: (z, c) => `The right bouquet: ${z}${c ? `, ${c} altogether` : ''}.`, napKtora: 'Go through the bouquets one by one.',
    kolko: (x) => `How much are ${x}?`, posledna: 'How much is the last bouquet?', spolu: (z, c) => `${velke(z)}. Altogether\u00a0${c}.`,
    zacni: (x, c) => `Start with the first row: ${x} costs ${c}.`, porovnaj: (x) => `Compare the first two rows. The only difference is ${x}.`,
    scitaj: (r, n) => `Add up the first ${{ 2: 'two', 3: 'three' }[r]} rows. Every flower is there ${{ 2: 'twice', 3: 'three times', 4: 'four times' }[n]}.`,
    objednavka: 'Make a bouquet to order:', vaza: (n, c) => `In the vase: ${kvetov.en(n)}, ${c} altogether. Anything without a\u00a0✓ is not right yet.`, jedine: 'The answer: {z}.', jedno: 'One of the solutions: {z}.',
  },
};

/* ---------- Kresby ---------- */
const HLAVY = [
  () => `<g stroke="#8E2318" stroke-width="1.1" stroke-linecap="round">${[0, 72, 144, 216, 288].map((u) => `<path d="M30 27C18 24 17 9 30 9.4 43 9 42 24 30 27z" fill="#B23226" transform="rotate(${u} 30 26)"/>`).join('')}${[36, 108, 180, 252, 324].map((u) => `<path d="M30 27C21 25 21 14.6 30 15 39 14.6 39 25 30 27z" fill="#CB4034" transform="rotate(${u} 30 26)"/>`).join('')}<circle cx="30" cy="26" r="6" fill="#DB5A4C"/><path d="M26.2 27.6c-.6-4.4 6-5.6 7.2-1.8.8 3-3.4 4.6-4.6 2.2-.6-1.4.8-2.4 1.8-1.8" fill="none"/></g>`,
  () => `${Array.from({ length: 14 }, (_, i) => `<ellipse cx="30" cy="10" rx="4.5" ry="10" fill="#F2C14E" transform="rotate(${(i * 360) / 14} 30 26)"/>`).join('')}<circle cx="30" cy="26" r="9" fill="#6B4226"/>`,
  () => `${Array.from({ length: 10 }, (_, i) => `<ellipse cx="30" cy="12" rx="4" ry="9" fill="#fff" stroke="#8A8494" stroke-width="1" transform="rotate(${i * 36} 30 26)"/>`).join('')}<circle cx="30" cy="26" r="6.5" fill="#F2C14E"/>`,
  () => '<path d="M15 14c4 6 8 8 10 2 2-6 8-6 10 0 2 6 6 4 10-2 3 16-1 27-15 27s-18-11-15-27z" fill="#E8894A"/>',
  () => `<g fill="#65399A"><ellipse cx="22.5" cy="16" rx="8.6" ry="10" transform="rotate(-22 22.5 16)"/><ellipse cx="37.5" cy="16" rx="8.6" ry="10" transform="rotate(22 37.5 16)"/></g><g fill="#8A55B8"><ellipse cx="19" cy="29" rx="9.6" ry="7.6" transform="rotate(-14 19 29)"/><ellipse cx="41" cy="29" rx="9.6" ry="7.6" transform="rotate(14 41 29)"/><ellipse cx="30" cy="36" rx="9.4" ry="8.6"/></g>
    <path d="M24 28.4l-7 1M24.6 30.4l-5 3M36 28.4l7 1M35.4 30.4l5 3M30 32v8M27.6 32l-2 6M32.4 32l2 6" stroke="#42235F" stroke-width="1.3" stroke-linecap="round"/><path d="M30 23.4c3.4 0 5.4 2.2 4.6 5-1 3-8.2 3-9.2 0-.8-2.8 1.2-5 4.6-5z" fill="#F7C948"/>`,
  () => `${[0, 72, 144, 216, 288].map((u) => `<circle cx="30" cy="19" r="6.5" fill="#63A9E8" transform="rotate(${u} 30 26)"/>`).join('')}<circle cx="30" cy="26" r="3.6" fill="#F7D154" stroke="#fff" stroke-width="1.2"/>`,
];
const stonka = '<path d="M30 30v58" stroke="#3E7D46" stroke-width="4" fill="none"/><path d="M30 62c-12-2-16-10-16-16 12 0 16 8 16 16z" fill="#4E9E62"/>';
export const kvetSvg = (d, j = 'sk', trieda = 'kv') => `<svg class="t-svg ${trieda}" viewBox="0 0 60 92" role="img" aria-label="${MENA[j][d][0]}">${stonka}${HLAVY[d]()}</svg>`;
/** Iba hlava kvetu: do rovníc (s menom pre čítačku) a k menám kvetov v zadaní, nech každý vie, ktorý je ktorý. Výrez je podľa kvetu: aj drobná nezábudka je dosť veľká. */
const VYREZ = ['9 5 42 42', '3 -1 54 54', '5 1 50 50', '10 7 40 40', '8 4 44 44', '14 10 32 32'];
const hlavaSvg = (d, meno = '') => `<svg class="t-svg kt-hl" viewBox="${VYREZ[d]}" ${meno ? `role="img" aria-label="${meno}"` : 'aria-hidden="true"'}>${HLAVY[d]()}</svg>`;
// Hranica slova je „začiatok alebo iné ako písmeno“, nie pohľad dozadu: ten Safari pred 16.4 nepozná a nenačítala by sa celá appka.
const TVARY_MIEN = Object.fromEntries(Object.entries(MENA).map(([j, druhy]) => {
  const tvary = new Map(druhy.flatMap((m, d) => m.map((x) => [x, d])));
  return [j, { tvary, re: new RegExp(`(^|[^\\p{L}])(${[...tvary.keys()].sort((a, b) => b.length - a.length).join('|')})(?!\\p{L})`, 'gu') }];
}));
const sKvetmi = (text, j) => text.replace(TVARY_MIEN[j].re, (_, pred, x) => pred + x.replace(/^[^-]+-?/, (zac) => `<span class="kt-slovo">${hlavaSvg(TVARY_MIEN[j].tvary.get(x))}${zac}</span>`)); // „forget-me-not“ sa smie zalomiť

// Rady kvetov odzadu dopredu (výška hláv): do 3 kvetov jeden rad, do 12 dva, potom tri.
const RADY = [[52], [18, 60], [6, 46, 86]];
const HRDLO = 40; // stonky vchádzajú do vázy najviac takto ďaleko od stredu (hrdlo má polovicu šírky 52)
/** Kde je hlava každého kvetu a kde jeho stonka vchádza do vázy. Kvet pri pridávaní ďalších ostáva vo svojom rade. */
export function miestaVoVaze(n) {
  const vysky = RADY[n <= 3 ? 0 : n <= 12 ? 1 : 2], r = vysky.length;
  return Array.from({ length: n }, (_, i) => {
    const rad = i % r, vRade = Math.ceil((n - rad) / r), krok = Math.min(50, 240 / Math.max(1, vRade - 1));
    // rovnako dlhé rady by stáli presne nad sebou: každý je o kúsok posunutý
    const posun = n % r ? 0 : (rad - (r - 1) / 2) * Math.min(22, krok / 2);
    const x = Math.min(274, Math.max(26, 150 + (Math.floor(i / r) - (vRade - 1) / 2) * krok + posun));
    return { x, y: vysky[rad] + Math.abs(x - 150) * 0.06, dole: 150 + ((x - 150) / 135) * HRDLO, rad };
  });
}
// Farba vázy a jej hrdla: v každej úlohe iná (do náhľadu výsledku ide číslo, preto iba dopĺňať na konci).
const VAZY = [['#4A2C5A', '#3A2247'], ['#2B6CB0', '#1F5088'], ['#C2622F', '#9A4A20'], ['#1F7A80', '#155B60']];
/** Váza s kyticou: všetky stonky sa zbiehajú do hrdla. `cedula` = cena napísaná na váze. */
export function vazaSvg(kvety, trieda = 'kt-vaza', ktora = 0, cedula = '') {
  const [vaza, hrdlo] = VAZY[ktora] || VAZY[0];
  const miesta = miestaVoVaze(kvety.length).map((m, i) => ({ ...m, d: kvety[i] })).sort((a, b) => a.rad - b.rad);
  const stonky = miesta.map(({ x, y, dole }) => `<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${(dole + (x - dole) * 0.35).toFixed(1)} ${((y + 140) / 2).toFixed(1)} ${dole.toFixed(1)} 140"/>`);
  const hlavy = miesta.map(({ d, x, y }) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(((x - 150) / 150) * 18).toFixed(1)}) translate(-30 -26)">${HLAVY[d]()}</g>`);
  return `<svg class="t-svg ${trieda}" viewBox="0 -22 300 262" aria-hidden="true"><g stroke="#3E7D46" stroke-width="4" fill="none">${stonky.join('')}</g>${hlavy.join('')}
    <path d="M104 138h92l-12 88c-2 8-8 12-16 12h-36c-8 0-14-4-16-12z" fill="${vaza}"/><rect x="98" y="128" width="104" height="14" rx="7" fill="${hrdlo}"/>
    ${cedula ? `<rect x="92" y="160" width="116" height="46" rx="10" fill="#FFFDF8" stroke="${hrdlo}" stroke-width="3"/><text x="150" y="194" text-anchor="middle" font-size="31" font-weight="800" fill="#2B1F33">${cedula}</text>`
      : '<path d="M118 160c14 10 50 10 64 0" stroke="#F7D154" stroke-width="4" fill="none"/>'}</svg>`;
}

// Kytice na výber: hlavy čo najväčšie a od seba aspoň 45, aby sa dali ľahko spočítať. Koľko kvetov je v ktorom rade (odzadu).
const ROZLOZENIE = [[], [1], [2], [3], [2, 2], [2, 3], [3, 3], [2, 3, 2], [3, 2, 3], [3, 3, 3], [3, 4, 3]];
export const NAJVIAC_V_KYTICI = ROZLOZENIE.length - 1;
/** Miesta hláv v kytici na výber; [0, 0] je stred predného radu. */
export function miestaVKytici(n) {
  const rady = ROZLOZENIE[n];
  return rady.flatMap((k, r) => Array.from({ length: k }, (_, i) => {
    const sused = rady[r - 1] ?? rady[r + 1], posun = sused === k ? (r % 2 ? 12 : -12) : 0; // rovnako dlhé rady nestoja presne nad sebou
    return { x: (i - (k - 1) / 2) * 48 + posun, y: (r - rady.length + 1) * 42 };
  }));
}
const MIERKA = [1.14, 0.92, 1, 1.12, 1.04, 1.36]; // kvety v kytici na výber sú približne rovnako veľké, počítajú sa ľahšie
/** Rozmer obrázka spoločný pre všetky kytice jednej úlohy, inak by menšia kytica mala väčšie kvety. */
const rozmerKytic = (kytice) => {
  const m = kytice.flatMap((k) => miestaVKytici(k.length));
  return [Math.max(...m.map((q) => Math.abs(q.x))) + 28, -Math.min(...m.map((q) => q.y)) + 28];
};
export function kyticaSvg(kvety, ktora, [sirka, vyska], meno, trieda = 'kt-k') {
  const [vaza, hrdlo] = VAZY[ktora] || VAZY[0], miesta = miestaVKytici(kvety.length), f = (x) => x.toFixed(1);
  const stonky = miesta.map(({ x, y }) => { const dole = (x / 96) * 24; return `<path d="M${f(x)} ${f(y)}Q${f(dole + (x - dole) * 0.4)} ${f((y + 52) / 2)} ${f(dole)} 54"/>`; });
  const hlavy = miesta.map(({ x, y }, i) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(x / 7)}) scale(${MIERKA[kvety[i]]}) translate(-30 -26)">${HLAVY[kvety[i]]()}</g>`);
  return `<svg class="t-svg ${trieda}" viewBox="${-sirka} ${-vyska} ${2 * sirka} ${vyska + 112}" role="img" aria-label="${meno}"><g stroke="#3E7D46" stroke-width="4" fill="none">${stonky.join('')}</g>${hlavy.join('')}
    <path d="M-34 52h68l-8 50c-1 6-5 8-10 8h-32c-5 0-9-2-10-8z" fill="${vaza}"/><rect x="-39" y="44" width="78" height="12" rx="6" fill="${hrdlo}"/></svg>`;
}

/* ---------- Podmienky ---------- */
const sucet = (p) => p.reduce((a, b) => a + b, 0), druhov = (p) => p.filter(Boolean).length;
const cenaZa = (p, ceny) => p.reduce((s, n, d) => s + (n ? n * ceny[d] : 0), 0);
const naPocty = (kvety) => { const p = Array(DRUHOV).fill(0); kvety.forEach((d) => { p[d]++; }); return p; };
const naKvety = (p) => p.flatMap((n, d) => Array(n).fill(d));
// Platí podmienka? p = koľko je z ktorého druhu
const PLATI = {
  pocet: (p, _c, n) => sucet(p) === n, cena: (p, ceny, s) => cenaZa(p, ceny) === s, viac: (p, _c, a, b) => p[a] > p[b], rovnako: (p, _c, a, b) => p[a] === p[b],
  dvakrat: (p, _c, a, b) => p[a] === 2 * p[b], oviac: (p, _c, a, b, n) => p[a] === p[b] + n, ziadna: (p, _c, a) => !p[a], aspon: (p, _c, a, n) => p[a] >= n,
  druhov: (p, _c, n) => druhov(p) === n, asponDruhov: (p, _c, n) => druhov(p) >= n, kazdy: (p, _c, ...d) => d.every((x) => p[x] > 0),
  rozne: (p, _c, n) => druhov(p) === n && new Set(p.filter(Boolean)).size === n, najmenej: (p, _c, a) => p[a] > 0 && p.every((n, d) => d === a || !n || n > p[a]),
};
const plati = ([kod, ...x], p, ceny) => PLATI[kod](p, ceny, ...x);
// O koľko podmienka nesedí. Nesprávne kytice sú „tesne vedľa“, preto sa treba pozrieť na všetko.
const VEDLA = {
  pocet: (p, _c, n) => Math.abs(sucet(p) - n), cena: (p, ceny, s) => Math.abs(cenaZa(p, ceny) - s), viac: (p, _c, a, b) => p[b] - p[a] + 1, rovnako: (p, _c, a, b) => Math.abs(p[a] - p[b]),
  dvakrat: (p, _c, a, b) => Math.abs(p[a] - 2 * p[b]), oviac: (p, _c, a, b, n) => Math.abs(p[a] - p[b] - n), ziadna: (p, _c, a) => p[a], aspon: (p, _c, a, n) => n - p[a], druhov: (p, _c, n) => Math.abs(n - druhov(p)),
};
const vedla = ([kod, ...x], p, ceny) => VEDLA[kod](p, ceny, ...x);

const pamatKytic = new Map();
/** Všetky kytice z daných druhov, ktoré majú od `od` do `po` kvetov. */
function vsetkyKytice(druhy, od, po) {
  const d = [...druhy].sort(), kluc = `${d}|${od}|${po}`;
  if (!pamatKytic.has(kluc)) {
    const von = [], p = Array(DRUHOV).fill(0);
    const dalej = (i, ostava) => {
      if (i === d.length) { if (po - ostava >= od) von.push([...p]); return; }
      for (let n = 0; n <= ostava; n++) { p[d[i]] = n; dalej(i + 1, ostava - n); }
      p[d[i]] = 0;
    };
    dalej(0, po);
    pamatKytic.set(kluc, von);
  }
  return pamatKytic.get(kluc);
}
/** Druhy do jednej úlohy. Fialka a nezábudka sú obe drobné a podobné, nikdy nejdú spolu. */
const vyberDruhy = (rng, n) => { const z = rng.zamiesaj([0, 1, 2, 3, 4, 5]), jedna = z.find((d) => d >= 4); return z.filter((d) => d < 4 || d === jedna).slice(0, n); };
/** Každý druh má inú cenu [od, do]. */
const dajCeny = (rng, druhy, [od, po]) => { const c = rng.zamiesaj(Array.from({ length: po - od + 1 }, (_, i) => od + i)), ceny = Array(DRUHOV).fill(0); druhy.forEach((d, i) => { ceny[d] = c[i]; }); return ceny; };

/* ---------- Úrovne ---------- */
export const [VOLNA, KTORA, CENA, SKLADAJ] = [0, 1, 2, 3];
// KTORA: kvetov = koľko ich má kytica, podm = podmienky (jedna z možností), ceny, peniaze = koľko má zákazník, lacna = hľadá sa najlacnejšia
// CENA: r = kytice v riadkoch, písmeno je druh kvetu, na cenu poslednej sa pýtame; ceny jedného kvetu
// SKLADAJ: riesenia = koľko ich smie byť
export const UROVNE = [
  [{ q: VOLNA }],
  [{ q: KTORA, kvetov: [4, 6] }, { q: CENA, ceny: [2, 6], r: ['aa|aaa', 'aaa|aa', 'aaa|aaaa', 'aaaa|aa', 'aaaa|aaa'] }],
  [{ q: KTORA, kvetov: [4, 6], podm: [['viac'], ['rovnako'], ['oviac']] }, { q: CENA, ceny: [2, 6], r: ['aa|ab|bb', 'aa|ab|abb', 'aaa|ab|bb', 'aa|bb|abb', 'aaa|bb|ab'] }],
  [{ q: KTORA, kvetov: [5, 7], podm: [['pocet', 'viac'], ['pocet', 'rovnako'], ['pocet', 'oviac']] }, { q: CENA, ceny: [2, 7], r: ['aa|abb|ab', 'aaa|abb|aab', 'aa|aabb|abb', 'aaa|abbb|ab', 'aa|abbb|aab'] },
    { q: SKLADAJ, kvetov: [3, 5], podm: [['cena', 'asponDruhov']], riesenia: [3, 40] }],
  [{ q: KTORA, kvetov: [6, 8], podm: [['pocet', 'viac', 'ziadna'], ['pocet', 'viac', 'aspon'], ['pocet', 'rovnako', 'ziadna']] }, { q: CENA, ceny: [2, 8], r: ['aab|ab|abb', 'aabb|aab|abb', 'aaab|aab|bb', 'aabb|abb|aab', 'aabb|aab|bbb'] },
    { q: SKLADAJ, kvetov: [4, 5], podm: [['pocet', 'cena']], riesenia: [2, 5] }],
  [{ q: KTORA, kvetov: [7, 9], podm: [['pocet', 'dvakrat', 'aspon'], ['pocet', 'dvakrat', 'ziadna'], ['pocet', 'oviac', 'druhov'], ['pocet', 'rovnako', 'druhov']] },
    { q: CENA, ceny: [2, 9], r: ['aab|abb|ab', 'aab|abb|aaa', 'aaab|ab|abb', 'aaab|ab|bbb', 'aaabb|abb|ab'] }, { q: SKLADAJ, kvetov: [5, 6], podm: [['pocet', 'cena', 'aspon'], ['pocet', 'cena', 'rovnako'], ['pocet', 'cena', 'druhov']], riesenia: [1, 4] }],
  [{ q: KTORA, kvetov: [5, 7], ceny: [2, 6], podm: [['cena', 'viac', 'ziadna'], ['cena', 'viac', 'druhov'], ['cena', 'rovnako', 'aspon']] }, { q: CENA, ceny: [2, 9], r: ['aa|abb|bcc|abc', 'aaa|aab|bbc|acc', 'aa|abbb|bcc|aac', 'aaa|abb|bbc|bcc'] },
    { q: SKLADAJ, kvetov: [5, 7], podm: [['pocet', 'cena', 'viac'], ['pocet', 'cena', 'oviac'], ['pocet', 'cena', 'dvakrat']], riesenia: [1, 3] }],
  [{ q: KTORA, kvetov: [5, 8], ceny: [2, 6], lacna: true, podm: [['aspon', 'druhov'], ['viac', 'druhov'], ['aspon', 'viac']] }, { q: CENA, ceny: [2, 9], r: ['abc|ab|ac|aab', 'abc|bc|ab|acc', 'aabc|abc|abb|bcc', 'abcc|abc|aac|abb'] },
    { q: SKLADAJ, kvetov: [6, 7], podm: [['pocet', 'cena', 'druhov', 'viac'], ['pocet', 'cena', 'druhov', 'rovnako']], riesenia: [1, 2] }],
  [{ q: KTORA, kvetov: [7, 10], ceny: [2, 5], peniaze: [20, 25, 30], podm: [['aspon'], ['viac'], ['druhov']] }, { q: CENA, ceny: [2, 9], r: ['ab|bc|ac|abc', 'ab|bc|ac|aab', 'ab|ac|bc|bbc'] },
    { q: SKLADAJ, kvetov: [6, 8], podm: [['pocet', 'cena', 'kazdy', 'rovnako'], ['pocet', 'cena', 'kazdy', 'viac']], riesenia: [1, 2] }],
  [{ q: KTORA, kvetov: [7, 10], ceny: [2, 6], peniaze: [25, 30, 35], podm: [['druhov', 'viac'], ['druhov', 'aspon'], ['aspon', 'viac']] }, { q: CENA, ceny: [2, 9], r: ['aab|bbc|acc|abc', 'abb|bcc|aac|abc', 'aaab|bbbc|accc|abc', 'aab|bbc|acc|aabc'] },
    { q: SKLADAJ, kvetov: [6, 9], podm: [['pocet', 'cena', 'rozne', 'najmenej']], riesenia: [1, 1] }],
];
const OKAMZITE = 6; // do tejto úrovne sa pri skladaní hneď vidí, čo už sedí, aj koľko kytica stojí

/** Podmienky z predpisu: a, b porovnávané druhy, c tretí. Počet a cenu dostanú až podľa správnej kytice. */
const doplnPodmienky = (predpis, [a, b, c], vsetky, p, ceny) => predpis.map((x) => ({
  pocet: () => ['pocet', sucet(p)], cena: () => ['cena', cenaZa(p, ceny)], viac: () => ['viac', a, b], rovnako: () => ['rovnako', a, b], dvakrat: () => ['dvakrat', a, b], oviac: () => ['oviac', a, b, 2],
  ziadna: () => ['ziadna', c], aspon: () => ['aspon', c, 2], druhov: () => ['druhov', 3], asponDruhov: () => ['asponDruhov', 2], kazdy: () => ['kazdy', ...vsetky], rozne: () => ['rozne', 3], najmenej: () => ['najmenej', a],
})[x]());
const VZTAHY = ['viac', 'rovnako', 'dvakrat', 'oviac'];
/** Správna kytica, z ktorej sa podmienky odvodia: porovnávané kvety v nej naozaj sú. */
const smieByt = (predpis, [a, b], p) => druhov(p) >= 2 && (!predpis.some((x) => VZTAHY.includes(x)) || (p[a] && p[b])) && (!predpis.includes('najmenej') || p[a]);

/* ---------- Ktorú kyticu si želá ---------- */
/** Najviac alebo najmenej z jedného druhu. Aspoň jedna nesprávna kytica je rovnako veľká alebo väčšia, takže nestačí pozrieť na veľkosť. */
function najKytica(rng, druhy, { kvetov: [od, po] }) {
  const [a] = druhy, najviac = rng.cislo(0, 1) === 1, V = vsetkyKytice(druhy, od, po).filter((p) => druhov(p) >= 2);
  const pocty = rng.vyber(najviac ? [[3, 2, 1], [4, 3, 2], [4, 3, 1], [4, 2, 1]] : [[1, 2, 3], [2, 3, 4], [1, 3, 4], [1, 2, 4]]);
  for (;;) {
    const kytice = pocty.map((n) => rng.vyber(V.filter((p) => p[a] === n)));
    if (Math.max(...kytice.slice(1).map(sucet)) >= sucet(kytice[0]) && Math.max(...kytice.slice(1).map((p) => Math.max(...p.filter((_, d) => d !== a)))) >= 2) return { kytice, kod: najviac ? 'najviac' : 'najmenej', a };
  }
}
/** Každá nesprávna kytica nespĺňa práve jednu podmienku, a to iba o kúsok. */
function podlaPodmienok(rng, druhy, sp, ceny) {
  const [od, po] = sp.kvetov, V = vsetkyKytice(druhy, od - 1, Math.min(po + 1, NAJVIAC_V_KYTICI));
  for (let pokus = 0; ; pokus++) {
    const predpis = rng.vyber(sp.podm), cisla = ['pocet', 'cena'], bezCisel = doplnPodmienky(predpis.filter((x) => !cisla.includes(x)), druhy, druhy, null, ceny);
    const dobre = V.filter((p) => sucet(p) >= od && sucet(p) <= po && smieByt(predpis, druhy, p) && bezCisel.every((x) => plati(x, p, ceny)));
    const spravna = rng.vyber(dobre), podm = doplnPodmienky(predpis, druhy, druhy, spravna, ceny), kytice = [spravna];
    const vztah = predpis.some((x) => VZTAHY.includes(x)), [a, b] = druhy;
    const zle = (i, blizko) => V.filter((p) => druhov(p) >= 2 && (!vztah || p[a] || p[b]) && (!predpis.includes('druhov') || druhov(p) <= 3) && podm.every((x, k) => plati(x, p, ceny) === (k !== i))
      && vedla(podm[i], p, ceny) <= blizko && (predpis.includes('pocet') || Math.abs(sucet(p) - sucet(spravna)) <= 1) && !kytice.some((q) => q.join() === p.join()));
    const poradie = rng.zamiesaj(podm.map((_, i) => i));
    for (let k = 0; k < 3; k++) {
      const i = poradie[k % poradie.length], moznosti = [zle(i, 1), zle(i, 2), pokus > 30 ? zle(i, 9) : []].find((m) => m.length);
      if (moznosti) kytice.push(rng.vyber(moznosti));
    }
    if (kytice.length === 4) return { kytice, podm };
  }
}
/** Vyhovujú aspoň dve, správna je najlacnejšia alebo má za peniaze zákazníka najviac kvetov. Ostatné sú lákadlá: lepšie, ale nevyhovujú. */
function najlepsia(rng, druhy, sp, ceny) {
  const V = vsetkyKytice(druhy, ...sp.kvetov).filter((p) => druhov(p) >= 2 && Math.max(...p) <= 6), za = (p) => cenaZa(p, ceny);
  const [a, b] = druhy;
  for (;;) {
    const predpis = rng.vyber(sp.podm), podm = doplnPodmienky(predpis, druhy, druhy, null, ceny), suma = sp.peniaze ? rng.vyber(sp.peniaze) : 0;
    const vztah = predpis.includes('viac'), W = V.filter((p) => (!vztah || p[a] || p[b]) && (!predpis.includes('druhov') || druhov(p) <= 3));
    const sedi = (p, okrem = -1) => podm.every((x, i) => plati(x, p, ceny) === (i !== okrem)), lepsia = (p, q) => (suma ? sucet(p) > sucet(q) : za(p) < za(q)), zmesti = (p) => !suma || za(p) <= suma;
    const dobre = W.filter((p) => sedi(p) && smieByt(predpis, druhy, p) && zmesti(p) && za(p) >= suma - 3);
    if (!dobre.length) continue;
    const spravna = rng.vyber(dobre);
    const horsie = W.filter((p) => sedi(p) && zmesti(p) && lepsia(spravna, p) && (suma ? sucet(spravna) - sucet(p) <= 1 && za(p) >= suma - 5 : za(p) - za(spravna) <= 3));
    const lakadla = podm.map((_, i) => W.filter((p) => sedi(p, i) && vedla(podm[i], p, ceny) <= 1 && zmesti(p) && lepsia(p, spravna) && (suma ? sucet(p) - sucet(spravna) <= 2 : za(spravna) - za(p) <= 4)));
    const drahe = suma ? W.filter((p) => sedi(p) && !zmesti(p) && za(p) <= suma + 3 && lepsia(p, spravna) && sucet(p) - sucet(spravna) <= 2) : null;
    const zdroje = [horsie, ...(drahe ? [drahe, rng.vyber(lakadla)] : lakadla)];
    if (zdroje.some((z) => !z.length)) continue;
    return { kytice: [spravna, ...zdroje.map((z) => rng.vyber(z))], podm, suma };
  }
}

/* ---------- Rovnice s cenami ---------- */
/** Prvý krok riešenia: druh, ktorý je v prvom riadku sám, rozdiel prvých dvoch riadkov, alebo súčet riadkov, kde je každý kvet rovnako veľa ráz. */
export function prvyKrok(riadky) {
  const p = riadky.map(naPocty), [x, y] = p;
  if (druhov(x) === 1) return ['zacni', x.findIndex(Boolean)];
  const rozdiel = x.map((n, d) => n - y[d]);
  if (rozdiel.filter(Boolean).length === 1 && Math.max(...rozdiel) > 0) { const d = rozdiel.findIndex(Boolean); return ['porovnaj', d, rozdiel[d]]; }
  const spolu = p.slice(0, -1).reduce((s, r) => s.map((n, d) => n + r[d]), Array(DRUHOV).fill(0)).filter(Boolean);
  return new Set(spolu).size === 1 ? ['scitaj', riadky.length - 1, spolu[0]] : null;
}

/* ---------- Kytica na objednávku ---------- */
function objednavka(rng, sp) {
  let zaloha = null;
  for (let pokus = 0; ; pokus++) {
    const druhy = vyberDruhy(rng, 4), ceny = dajCeny(rng, druhy, [2, 6]), predpis = rng.vyber(sp.podm), V = vsetkyKytice(druhy, 1, 10), cisla = ['pocet', 'cena'];
    const bezCisel = doplnPodmienky(predpis.filter((x) => !cisla.includes(x)), druhy, druhy, null, ceny);
    const dobre = V.filter((p) => sucet(p) >= sp.kvetov[0] && sucet(p) <= sp.kvetov[1] && smieByt(predpis, druhy, p) && bezCisel.every((x) => plati(x, p, ceny)));
    const vzor = rng.vyber(dobre), podm = doplnPodmienky(predpis, druhy, druhy, vzor, ceny);
    if (!predpis.includes('pocet') && cenaZa(vzor, ceny) > 18) continue; // bez počtu: najlacnejší kvet za 2 €, viac ako 9 kvetov sa teda nezmestí
    const vyhovuje = (bez) => V.filter((p) => podm.every((x, i) => i === bez || plati(x, p, ceny)));
    const riesenia = vyhovuje(-1), n = riesenia.length;
    const v = { druhy, ceny, podm, vzor, riesenia: n };
    if (n >= sp.riesenia[0] && n <= sp.riesenia[1] && podm.every((_, i) => vyhovuje(i).length > n)) return v; // každá podmienka je potrebná
    if (!zaloha || n < zaloha.riesenia) zaloha = v;
    if (pokus > 400) return zaloha;
  }
}

const zoradDruhy = (druhy, ceny) => [...druhy].sort((a, b) => ceny[b] - ceny[a]); // od najdrahšieho
const cennik = (druhy, ceny, j) => `<div class="kt-ceny">${druhy.map((d) => `<span>${hlavaSvg(d, MENA[j][d][0])}${peniaze(ceny[d], j)}</span>`).join('')}</div>`;

export default {
  id: 'kytica',
  nazov: 'Kytica',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven)), j = jazyk(kontext), t = T[j];
    const namet = poRade(rng, NAMETY[j], kontext), sp = poRade(rng, UROVNE[u - 1], kontext), vaza = rng.cislo(0, VAZY.length - 1);
    if (sp.q === VOLNA) {
      return { zadanie: t.volne.replace('{n}', namet), odpoved: 'volne', odpovedText: '', napoveda: '', vysvetlenie: t.pekne, data: { q: VOLNA, ponuka: rng.zamiesaj([0, 1, 2, 3, 4, 5]), vaza, j } };
    }

    if (sp.q === CENA) {
      const vzorec = rng.vyber(sp.r).split('|'), pismena = [...new Set(vzorec.join(''))].sort(), druhy = vyberDruhy(rng, pismena.length), ceny = dajCeny(rng, druhy, sp.ceny);
      const riadky = vzorec.map((r) => [...r].map((x) => druhy[pismena.indexOf(x)])), sumy = riadky.map((r) => cenaZa(naPocty(r), ceny)), posledna = riadky[riadky.length - 1];
      const [krok, x, y] = prvyKrok(riadky), vysledok = sumy[sumy.length - 1] * (j === 'cs' ? 10 : 1);
      const rada = krok === 'zacni' ? t.zacni(kus(j, x, 1, 0), peniaze(ceny[x], j)) : krok === 'porovnaj' ? t.porovnaj(kus(j, x, y)) : t.scitaj(x, y);
      return {
        zadanie: pismena.length === 1 ? t.kolko(kus(j, druhy[0], posledna.length)) : t.posledna,
        odpoved: vysledok,
        odpovedText: formatuj(vysledok),
        napoveda: rada,
        vysvetlenie: t.spolu(druhy.map((d) => `${kus(j, d, 1, 0)} ${peniaze(ceny[d], j)}`).join(', '), peniaze(sumy[sumy.length - 1], j)),
        data: { q: CENA, riadky, sumy: sumy.slice(0, -1), obraz: [riadky.map((r) => [...r].sort().join('')), sumy], j },
      };
    }

    if (sp.q === SKLADAJ) {
      const o = objednavka(rng, sp), texty = o.podm.map((x) => slovami(x, j)), riesenie = zoznam(j, o.vzor, 0), druhy = zoradDruhy(o.druhy, o.ceny);
      return {
        zadanie: `${t.objednavka} ${texty.join(', ')}.`,
        odpoved: o.vzor.join(','),
        odpovedText: riesenie,
        napoveda: t.vaza(5, peniaze(20, j)),
        vysvetlenie: (o.riesenia > 1 ? t.jedno : t.jedine).replace('{z}', riesenie),
        data: { q: SKLADAJ, ponuka: druhy, ceny: o.ceny, podm: o.podm, texty, hned: u <= OKAMZITE, vaza, obraz: druhy.map((d) => [d, o.ceny[d]]), j },
      };
    }

    // Ktorú kyticu si želá: správna je vždy prvá, potom sa premiešajú.
    const druhy = vyberDruhy(rng, sp.podm ? 4 : 3), ceny = sp.ceny ? dajCeny(rng, druhy, sp.ceny) : null;
    const { kytice, podm = [], suma = 0, kod, a } = !sp.podm ? najKytica(rng, druhy, sp) : sp.lacna || sp.peniaze ? najlepsia(rng, druhy, sp, ceny) : podlaPodmienok(rng, druhy, sp, ceny);
    const kto = rng.vyber(t.kto), chce = podm.map((x) => `${x[0] === 'cena' ? t.kyticu : ''}${slovami(x, j)}`), stoji = (p) => peniaze(cenaZa(p, ceny), j);
    const preco = (p) => { // prečo je táto kytica nesprávna
      if (kod) return t[kod === 'najviac' ? 'malo' : 'vela'](veci(j, a), p[a]);
      const nesedi = podm.find((x) => !plati(x, p, ceny));
      if (nesedi) return nesedi[0] === 'cena' ? t.stoji(stoji(p)) : t.nesedi(slovami(nesedi, j));
      return suma ? (cenaZa(p, ceny) > suma ? t.privela(stoji(p)) : t.mensia) : t.drahsia(stoji(p));
    };
    const poradie = rng.zamiesaj(kytice.map((_, i) => i)), zmiesane = poradie.map((i) => kytice[i]), farby = rng.zamiesaj(VAZY.map((_, i) => i));
    const zadanie = kod ? t[kod](veci(j, a)) : u === 3 ? t.vKtorej(chce[0]) : suma ? t.ma(kto, peniaze(suma, j), vymenuj(j, [...chce, t.coNajviac])) : t.chce(kto, vymenuj(j, sp.lacna ? [...chce, t.najlacnejsiu] : chce));
    const pouzite = ceny ? zoradDruhy(druhy.filter((d) => kytice.some((p) => p[d])), ceny) : [], obsah = zoznam(j, kytice[0], 0);
    return {
      zadanie,
      odpoved: poradie.indexOf(0),
      odpovedText: obsah,
      napoveda: t.napKtora,
      vysvetlenie: t.spravna(obsah, ceny ? stoji(kytice[0]) : ''),
      data: { q: KTORA, kytice: zmiesane.map((p) => rng.zamiesaj(naKvety(p))), farby: farby.slice(0, kytice.length), preco: zmiesane.map((p, i) => (poradie[i] ? preco(p) : '')), ...(ceny ? { ceny, cennik: pouzite } : {}),
        obraz: [zmiesane.map((p) => p.join('')).sort(), pouzite.map((d) => ceny[d])], j },
    };
  },

  over(uloha, vstup) {
    const { q, podm, ceny } = uloha.data;
    if (q === VOLNA) return vstup.length >= 3;
    if (q === KTORA) return vstup === uloha.odpoved;
    if (q === CENA) return Number(String(vstup).replace(/\s/g, '')) === uloha.odpoved;
    return Array.isArray(vstup) && podm.every((x) => plati(x, naPocty(vstup), ceny)); // uzná sa každá kytica, ktorá sedí s objednávkou
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { q, j } = uloha.data;
    if (q === KTORA) return zobrazKytice(kontajner, uloha, priOdpovedi);
    if (q === CENA) {
      const { riadky, sumy } = uloha.data;
      const riadok = (r, i) => `<span class="kt-rada">${r.map((d) => hlavaSvg(d, MENA[j][d][0])).join('')}</span><span class="kt-suma">=\u00a0${i < sumy.length ? peniaze(sumy[i], j) : sMenou(POLICKO, j)}</span>`;
      return zobrazCiselnuUlohu(kontajner, { popis: sKvetmi(uloha.zadanie, j), zadanieHtml: `<span class="kt-rovnice" style="--r:${riadky.length};--n:${Math.max(...riadky.map((r) => r.length))}">${riadky.map(riadok).join('')}</span>`, maxZnakov: 3 }, priOdpovedi);
    }
    return zobrazVazu(kontajner, uloha, priOdpovedi);
  },

  /** Najdlhšia rada, aká môže prísť po omyle (hlavny.js jej drží miesto). Voľná kytica je vždy správna. */
  rada({ napoveda, data: { q, preco } }) {
    return q === VOLNA ? '' : q === KTORA ? preco.reduce((a, b) => (b.length > a.length ? b : a)) : napoveda;
  },

  popisOdpovede(vstup, uloha) {
    const { q, kytice, j } = uloha.data;
    if (q === CENA) return sMenou(vstup, j);
    return zoznam(j, naPocty(q === KTORA ? kytice[vstup] ?? [] : vstup), 0) || T[j].prazdna;
  },
  popisSpravnej: ({ odpovedText, data: { q, j } }) => (q === CENA ? sMenou(odpovedText, j) : odpovedText),
  obrazok(uloha, vstupy) {
    const { q, kytice, farby, ceny, cennik: c, ponuka, riadky, sumy, vaza, j } = uloha.data;
    if (q === KTORA) return { q, k: kytice, f: farby, ok: uloha.odpoved, t: vstupy.filter(Number.isInteger), ...(c ? { c: c.map((d) => [d, ceny[d]]) } : {}), j };
    if (q === CENA) return { q, r: riadky, s: sumy, j };
    return { v: vstupy.filter(Array.isArray).pop() || [], z: vaza, volna: q === VOLNA, ...(q === SKLADAJ ? { c: ponuka.map((d) => [d, ceny[d]]), j } : {}) };
  },
  nahlad(x) {
    const j = Object.hasOwn(T, x.j) ? x.j : 'sk', druhy = (p, n) => celePole(p, 0, DRUHOV - 1, n);
    const ceny = Array.isArray(x.c) && x.c.length <= 5 && x.c.every((r) => celePole(r, 0, 999, 2) && r.length === 2 && r[0] < DRUHOV);
    const cenovky = () => (ceny ? cennik(x.c.map(([d]) => d), Object.fromEntries(x.c), j) : '');
    if (x.q === KTORA) {
      if (!Array.isArray(x.k) || x.k.length < 2 || x.k.length > 4 || !x.k.every((p) => druhy(p, NAJVIAC_V_KYTICI) && p.length) || cele(x.ok, 0, x.k.length - 1) === null) return '';
      const rozmer = rozmerKytic(x.k), stav = (i) => (i === x.ok ? 'ok' : Array.isArray(x.t) && x.t.includes(i) ? 'zle' : '');
      return `<div class="nh-kt-k">${cenovky()}<div class="nh-volby">${x.k.map((p, i) => `<span class="nh-m ${stav(i)}">${kyticaSvg(p, cele(x.f?.[i], 0, VAZY.length - 1) ?? 0, rozmer, zoznam(j, naPocty(p), 0), 'nh-ktk')}<b>${{ ok: '✓', zle: '✗', '': '' }[stav(i)]}</b></span>`).join('')}</div></div>`;
    }
    if (x.q === CENA) {
      if (!Array.isArray(x.r) || x.r.length < 2 || x.r.length > 4 || !x.r.every((p) => druhy(p, 8) && p.length) || !celePole(x.s, 0, 999, 3) || x.s.length !== x.r.length - 1) return '';
      return `<div class="kt-rovnice nh-ktr">${x.r.map((r, i) => `<span class="kt-rada">${r.map((d) => hlavaSvg(d, MENA[j][d][0])).join('')}</span><span class="kt-suma">=\u00a0${i < x.s.length ? peniaze(x.s[i], j) : '?'}</span>`).join('')}</div>`;
    }
    if (!druhy(x.v, 18)) return '';
    return `${cenovky()}${vazaSvg(x.v, 'nh-kt', cele(x.z, 0, VAZY.length - 1) ?? 0)}`;
  },
};

/** Hotové kytice: ťuknutie na jednu je odpoveď. Rada povie, prečo to nie je tá, na ktorú človek ťukol. */
function zobrazKytice(kontajner, uloha, priOdpovedi) {
  const { kytice, farby, preco, ceny, cennik: c, j } = uloha.data, rozmer = rozmerKytic(kytice);
  let posledna = 0;
  const ovl = zobrazMriezku(kontajner, {
    popis: sKvetmi(uloha.zadanie, j), zadanieHtml: c ? cennik(c, ceny, j) : '', stlpce: kytice.length, spravna: uloha.odpoved, velkost: 'kytice',
    bunky: kytice.map((p, i) => kyticaSvg(p, farby[i], rozmer, zoznam(j, naPocty(p), 0))),
  }, (i) => { posledna = i; priOdpovedi(i); });
  return { ...ovl, napoveda: (veta, text) => ovl.napoveda(veta, text && preco[posledna]) };
}

/** Voľná kytica a kytica na objednávku: kvety sa ťukaním dávajú do vázy, vedľa nej je, čo má sedieť. */
function zobrazVazu(kontajner, uloha, priOdpovedi) {
  const { q, ponuka, vaza: ktora, ceny, podm = [], texty = [], hned, j } = uloha.data, t = T[j], volne = q === VOLNA, najviac = volne ? 18 : 12;
  const k = karta(kontajner, {
    popis: volne ? uloha.zadanie : uloha.zadanie.slice(0, uloha.zadanie.indexOf(':') + 1), trieda: `t-kt${volne ? '' : ' t-kt-obj'}`,
    html: `<div class="kt-plocha"><div class="kt-obr" role="img"></div>${volne ? '' : `<ul class="kt-podm">${texty.map((x) => `<li>${sKvetmi(x, j)}</li>`).join('')}</ul>`}</div>
      <div class="kt-ponuka">${ponuka.map((d) => `<button type="button" class="kt-kvet" data-d="${d}">${kvetSvg(d, j)}<span>${MENA[j][d][0]}${ceny ? `<b class="kt-cena">${peniaze(ceny[d], j)}</b>` : ''}</span></button>`).join('')}</div>
      <div class="t-pomoc"><button type="button" class="tl tl-druhotne kt-spat" disabled>${t.vybrat}</button></div>`,
    hotovo: t.hotovo,
  });
  const obr = k.$('.kt-obr'), spat = k.$('.kt-spat'), riadky = k.$$('.kt-podm li'), vaza = [];
  let zamknute = false;
  const obsah = () => zoznam(j, naPocty(vaza)) || t.prazdna;
  /** Ktoré podmienky už sedia. Pri prázdnej váze žiadna (aj „žiadne ruže“ by inak bolo hneď splnené). */
  const oznac = (ano) => riadky.forEach((li, i) => li.classList.toggle('plati', ano && vaza.length > 0 && plati(podm[i], naPocty(vaza), ceny)));
  const kresli = () => {
    obr.innerHTML = vazaSvg(vaza, 'kt-vaza', ktora, hned ? peniaze(cenaZa(naPocty(vaza), ceny), j) : '');
    obr.setAttribute('aria-label', t.mas.replace('{z}', obsah()));
    spat.disabled = !vaza.length || zamknute;
    k.tlacidlo.disabled = zamknute || vaza.length < (volne ? 3 : 1);
  };
  const zmena = () => { kresli(); oznac(!!hned); };
  zmena();
  priTuknuti(k.$('.kt-ponuka'), '.kt-kvet', (e) => {
    const b = e.target.closest('.kt-kvet');
    if (!b || zamknute || vaza.length >= najviac) return;
    vaza.push(Number(b.dataset.d));
    zmena();
  });
  priTuknuti(spat, 'button', () => { if (zamknute) return; vaza.pop(); zmena(); });
  k.tlacidlo.addEventListener('click', () => {
    if (zamknute) return;
    zamknute = true; kresli();
    priOdpovedi([...vaza]);
  });
  const hotove = () => { oznac(true); k.skryHotovo(); k.zhasni(spat.parentElement); k.$$('.kt-kvet').forEach((x) => { x.disabled = true; }); };
  return {
    napoveda(veta, text) {
      k.rada(veta, text && t.vaza(vaza.length, peniaze(cenaZa(naPocty(vaza), ceny), j)));
      zamknute = false; kresli();
      if (text) oznac(true); // bez povolených rád sa neprezradí nič
    },
    spravne(veta) { hotove(); k.dobre(volne ? t.pekne : veta); },
    ukazOdpoved(_t, vysvetlenie) {
      vaza.length = 0; vaza.push(...naKvety(uloha.odpoved.split(',').map(Number)));
      kresli(); hotove(); k.riesenie(vysvetlenie);
    },
  };
}
