// Typ úlohy: Domino. Jediné pravidlo je to zo skutočného domina: k sebe idú rovnaké bodky.
//
// Na každej úrovni sa striedajú tri druhy úloh (vnuk 31. 12. 2026):
//   CHYBA  v rade je medzera (alebo viac medzier) a z ponuky sa vyberie, čo do nej patrí
//   RAD    kamene sa ťukaním ukladajú do radu a samy sa otočia; keď už žiadny nesedí, treba kameň vrátiť
//   SUCET  vybrať kamene, ktoré majú spolu daný počet bodiek (vyššie aj také, ktoré sa dajú uložiť do radu)
//
// Úrovne: 1 medzera na konci · pri ukladaní sedí vždy iba jeden kameň · súčet dvoch zo štyroch  2 medzera v strede  3 prvá slepá cesta
//         4 kamene na výber sú otočené  5 dve medzery · súčet troch  6 dlhší rad  7 dve medzery vedľa seba · súčet a zároveň rad
//         8 tri medzery · jeden kameň zvýši  9 tri medzery vedľa seba  10 štyri medzery vedľa seba · súčet štyroch
//
// Predošlé domino (dva rady čísel počítané dookola) sa nedalo pochopiť ani s vysvetlením v zadaní. Jeho výsledky nemajú `q` a kreslia sa ďalej.
import { jazyk } from '../memo-ui.js';
import { karta, vyberViac, cele, celePole } from '../karta.js';
import { priTuknuti } from '../klavesnica.js';
import { poRade } from '../kolobeh.js';

const CHYBA = 'chyba', RAD = 'rad', SUCET = 'sucet';
// CHYBA: n kameňov v rade, `kde` sú medzery (žreb), m na výber. RAD: n sa ukladá, `sanca` = ako často sa nezasekne ten, kto ťuká na hociktorý sediaci
// kameň. SUCET: vybrať n z m, súčet s; `rad` = musia sa dať uložiť do radu a toľko iných skupín má rovnaký súčet, ale uložiť sa nedá.
const UROVNE = [
  [{ q: CHYBA, n: 3, kde: [[2]], m: 3 }, { q: RAD, n: 3, sanca: [1, 1] }, { q: SUCET, n: 2, m: 4, s: [5, 9] }],
  [{ q: CHYBA, n: 3, kde: [[1]], m: 3 }, { q: RAD, n: 4, sanca: [1, 1] }, { q: SUCET, n: 2, m: 5, s: [7, 12] }],
  [{ q: CHYBA, n: 4, kde: [[1], [2]], m: 4 }, { q: RAD, n: 4, sanca: [.6, .9] }, { q: SUCET, n: 2, m: 6, s: [9, 16] }],
  [{ q: CHYBA, n: 4, kde: [[1], [2]], m: 4 }, { q: RAD, n: 5, sanca: [.5, .74] }, { q: SUCET, n: 2, m: 7, s: [10, 18] }],
  [{ q: CHYBA, n: 5, kde: [[1, 3]], m: 5 }, { q: RAD, n: 5, sanca: [.33, .49] }, { q: SUCET, n: 3, m: 6, s: [12, 20] }],
  [{ q: CHYBA, n: 7, kde: [[1, 4], [2, 5], [1, 5]], m: 6 }, { q: RAD, n: 6, sanca: [.22, .32] }, { q: SUCET, n: 3, m: 7, s: [14, 25] }],
  [{ q: CHYBA, n: 4, kde: [[1, 2]], m: 6 }, { q: RAD, n: 6, sanca: [.14, .22] }, { q: SUCET, n: 3, m: 7, s: [14, 25], rad: 1 }],
  [{ q: CHYBA, n: 7, kde: [[1, 4, 5], [1, 2, 5]], m: 7 }, { q: RAD, n: 6, zvysi: 1, sanca: [.1, .18] }, { q: SUCET, n: 3, m: 8, s: [14, 26], rad: 1 }],
  [{ q: CHYBA, n: 5, kde: [[1, 2, 3]], m: 7 }, { q: RAD, n: 7, zvysi: 1, sanca: [.06, .12] }, { q: SUCET, n: 3, m: 8, s: [14, 26], rad: 3 }],
  [{ q: CHYBA, n: 6, kde: [[1, 2, 3, 4]], m: 8 }, { q: RAD, n: 7, zvysi: 1, sanca: [.03, .06] }, { q: SUCET, n: 4, m: 8, s: [18, 34], rad: 3 }],
];
// Po ktorú úroveň v rade nie sú dvojité kamene (3|3), prázdne polovice, a po ktorú stoja kamene na výber tak, ako patria do radu.
const BEZ_DVOJITYCH = 2, BEZ_NULY = 4, NEOTOCENE = { [CHYBA]: 3, [RAD]: 2 };

const T = {
  sk: {
    pravidlo: 'K\u00a0sebe idú rovnaké bodky.', koniec: 'Ktorý kameň patrí na koniec?', medzera: 'Ktorý kameň patrí do medzery?', chybaju: 'Vyber {n} kamene, ktoré chýbajú.',
    uloz: 'Ulož všetky kamene do radu.', zapln: 'Zaplň celý rad, jeden kameň zvýši.',
    sucet: 'Vyber {n} kamene, ktoré majú spolu {s}\u00a0bodiek.', sucetRad: 'Vyber {n} kamene, ktoré majú spolu {s}\u00a0bodiek a dajú sa uložiť do radu.', pocty: ['', '', 'dva', 'tri', 'štyri'],
    napKoniec: 'Rad sa končí číslom {a}. Nájdi kameň, ktorý má {a}.', napMedzera: 'Vľavo je {a}, vpravo {b}. Nájdi kameň, ktorý má {a} aj {b}.', napRovnake: 'Vľavo aj vpravo je {a}. Nájdi kameň, ktorý má {a} dvakrát.',
    napChybaju: 'Pozri, aké bodky susedia s medzerou. Kameň sa dá otočiť.', napVedla: 'Aj chýbajúce kamene sa navzájom dotýkajú rovnakými bodkami.',
    napRad: 'Sem už žiadny kameň nesedí. Vráť pár kameňov a skús to inak.', vrat: 'Vráť kameň a skús to inak.', nesedi: 'Tento kameň sem nesedí.',
    je: 'Spolu je to {x}, treba {s}.', nedaSa: 'Spolu je to {s}, ale do radu sa uložiť nedajú.',
    vysKoniec: 'Rad sa končí číslom {a}, patrí tam kameň {z}.', vysMedzera: 'Vľavo je {a}, vpravo {b}, patrí tam kameň {z}.', vysChybaju: 'Chýbajú kamene {z}.', vysRad: 'Takto sa dajú uložiť.',
    vysSucet: '{x} = {s} bodiek.', vysSucetRad: '{x} = {s} bodiek. V rade: {z}.', vratit: 'Vrátiť kameň', hotovo: 'Hotovo',
  },
  cs: {
    pravidlo: 'K\u00a0sobě patří stejné tečky.', koniec: 'Který kámen patří na konec?', medzera: 'Který kámen patří do mezery?', chybaju: 'Vyber {n} kameny, které chybí.',
    uloz: 'Ulož všechny kameny do řady.', zapln: 'Zaplň celou řadu, jeden kámen zbude.',
    sucet: 'Vyber {n} kameny, které mají dohromady {s}\u00a0teček.', sucetRad: 'Vyber {n} kameny, které mají dohromady {s}\u00a0teček a dají se uložit do řady.', pocty: ['', '', 'dva', 'tři', 'čtyři'],
    napKoniec: 'Řada končí číslem {a}. Najdi kámen, který má {a}.', napMedzera: 'Vlevo je {a}, vpravo {b}. Najdi kámen, který má {a} i {b}.', napRovnake: 'Vlevo i vpravo je {a}. Najdi kámen, který má {a} dvakrát.',
    napChybaju: 'Podívej se, které tečky sousedí s mezerou. Kámen se dá otočit.', napVedla: 'I chybějící kameny se navzájem dotýkají stejnými tečkami.',
    napRad: 'Sem už žádný kámen nepasuje. Vrať pár kamenů a zkus to jinak.', vrat: 'Vrať kámen a zkus to jinak.', nesedi: 'Tenhle kámen sem nepasuje.',
    je: 'Dohromady je to {x}, má být {s}.', nedaSa: 'Dohromady je to {s}, ale do řady se uložit nedají.',
    vysKoniec: 'Řada končí číslem {a}, patří tam kámen {z}.', vysMedzera: 'Vlevo je {a}, vpravo {b}, patří tam kámen {z}.', vysChybaju: 'Chybí kameny {z}.', vysRad: 'Takhle se dají uložit.',
    vysSucet: '{x} = {s} teček.', vysSucetRad: '{x} = {s} teček. V řadě: {z}.', vratit: 'Vrátit kámen', hotovo: 'Hotovo',
  },
  en: {
    pravidlo: 'Matching dots go together.', koniec: 'Which tile goes at the end?', medzera: 'Which tile fits the gap?', chybaju: 'Choose the {n} missing tiles.',
    uloz: 'Put all the tiles in a row.', zapln: 'Fill the whole row, one tile will be left over.',
    sucet: 'Choose {n} tiles with {s}\u00a0dots in total.', sucetRad: 'Choose {n} tiles that have {s}\u00a0dots in total and can go in a row.', pocty: ['', '', 'two', 'three', 'four'],
    napKoniec: 'The row ends with {a}. Find the tile that has {a}.', napMedzera: '{a} on the left, {b} on the right. Find the tile that has both.', napRovnake: 'There is {a} on both sides. Find the tile that has {a} twice.',
    napChybaju: 'Look at the dots next to each gap. A tile can be turned round.', napVedla: 'The missing tiles must match each other, too.',
    napRad: 'No tile fits here any more. Take a few back and try another way.', vrat: 'Take one back and try again.', nesedi: 'That tile doesn’t fit here.',
    je: 'That makes {x}, you need {s}.', nedaSa: 'That makes {s}, but they can’t go in a row.',
    vysKoniec: 'The row ends with {a}, so {z} fits.', vysMedzera: '{a} on the left, {b} on the right, so {z} fits.', vysChybaju: 'The missing tiles are {z}.', vysRad: 'This is how they fit.',
    vysSucet: '{x} = {s} dots.', vysSucetRad: '{x} = {s} dots. In a row: {z}.', vratit: 'Take one back', hotovo: 'Done',
  },
};
/** Každá veta zadania drží pokope, na telefóne je potom na vlastnom riadku. */
const poVetach = (z) => z.replace(/[^.?]+[.?]/g, (v) => `<span class="dm-veta">${v.trim()}</span> `);
const dopln = (text, co) => text.replace(/\{(\w)\}/g, (_, k) => co[k]);

/* ---------- Kamene ---------- */
const otoc = ([a, b]) => [b, a];
const kluc = ([a, b]) => (a < b ? `${a}${b}` : `${b}${a}`); // ten istý kameň, hoci otočený
const bodiek = ([a, b]) => a + b;
const spolu = (kamene) => kamene.reduce((x, k) => x + bodiek(k), 0);
const slovom = (kamene) => kamene.map(([a, b]) => `${a}|${b}`).join(', ');
const priloz = (koniec, k) => (k[0] === koniec ? k : k[1] === koniec ? otoc(k) : null); // kameň otočený tak, aby sadol na koniec radu
const VSETKY = Array.from({ length: 49 }, (_, i) => [Math.floor(i / 7), i % 7]).filter(([a, b]) => b >= a && b); // bez úplne prázdneho 0|0
/** Kamene, z ktorých sa na úrovni skladajú rady. */
const sada = (u) => VSETKY.filter(([a, b]) => (a > 0 || u > BEZ_NULY) && (a !== b || u > BEZ_DVOJITYCH));
const hociako = (rng, k) => (rng.cislo(0, 1) ? otoc(k) : k);
const vzostupne = (p) => [...p].sort((a, b) => a - b);
/** Rad z kameňov `zas` v poradí `poradie` za kameňom `zac`; null, keď niektorý nesadne. */
function uloz(zac, zas, poradie) {
  const r = [zac];
  for (const i of poradie) {
    const k = zas[i] && priloz(r[r.length - 1][1], zas[i]);
    if (!k) return null;
    r.push(k);
  }
  return r;
}
/** Dajú sa tieto kamene uložiť do radu? Vráti ich v rade, inak null. */
function doRadu(kamene, rad = []) {
  if (!kamene.length) return rad;
  for (const [i, k] of kamene.entries()) for (const x of rad.length ? [priloz(rad[rad.length - 1][1], k)] : [k, otoc(k)]) {
    const r = x && doRadu(kamene.filter((_, y) => y !== i), [...rad, x]);
    if (r) return r;
  }
  return null;
}
function nahodnyRad(rng, n, kamene) {
  for (;;) {
    const r = [hociako(rng, rng.vyber(kamene))];
    while (r.length < n) {
      const x = r[r.length - 1][1], dalsie = kamene.filter((k) => k.includes(x) && !r.some((y) => kluc(y) === kluc(k)));
      if (!dalsie.length) break;
      r.push(priloz(x, rng.vyber(dalsie)));
    }
    if (r.length === n) return r;
  }
}

/* ---------- Ktorý kameň chýba ---------- */
/** Skupiny kameňov z ponuky, ktoré vyplnia všetky medzery (null v rade). */
function vyplnenia(rad, ponuka, i = 1, koniec = rad[0][1], pouzite = [], von = new Set()) {
  if (i === rad.length) return von.add(vzostupne(pouzite).join());
  if (rad[i]) return rad[i][0] === koniec ? vyplnenia(rad, ponuka, i + 1, rad[i][1], pouzite, von) : von;
  ponuka.forEach((k, y) => { const x = !pouzite.includes(y) && priloz(koniec, k); if (x) vyplnenia(rad, ponuka, i + 1, x[1], [...pouzite, y], von); });
  return von;
}
function sMedzerami(rng, { n, kde, m }, kamene, otocene) {
  for (;;) {
    const cely = nahodnyRad(rng, n, kamene), medzery = rng.vyber(kde), treba = medzery.map((i) => cely[i]), rad = cely.map((k, i) => (medzery.includes(i) ? null : k));
    const volne = rng.zamiesaj(kamene.filter((k) => !cely.some((r) => kluc(r) === kluc(k))));
    // Čísla na krajoch medzier: zlé kamene majú sedieť na jednej strane, inak sa správny uhádne na prvý pohľad.
    const kraje = medzery.flatMap((i) => [rad[i - 1] && [cely[i - 1][1], 0], rad[i + 1] && [cely[i + 1][0], 1]]).filter(Boolean), zle = [];
    if (medzery[0] === n - 1) zle.push(...volne.filter((k) => !k.includes(kraje[0][0])).slice(0, m - 1)); // na konci radu by sedel každý kameň s tým číslom
    else for (let i = 0; i < 4 * m && zle.length < m - treba.length; i++) {
      const [x, strana] = kraje[i % kraje.length], k = volne.find((v) => v.includes(x) && !zle.some((z) => kluc(z) === kluc(v)));
      if (k) zle.push(strana ? otoc(priloz(x, k)) : priloz(x, k));
    }
    if (zle.length < m - treba.length) continue;
    const ponuka = rng.zamiesaj([...treba, ...zle]);
    if (vyplnenia(rad, ponuka).size !== 1) continue;
    return { rad, treba, ponuka: otocene ? ponuka.map((k) => hociako(rng, k)) : ponuka, spravne: treba.map((k) => ponuka.indexOf(k)), kraje, vedla: medzery.some((i) => medzery.includes(i + 1)) };
  }
}

/* ---------- Ulož kamene do radu ---------- */
/** Šanca, že sa rad naplní bez zaseknutia, keď sa vždy ťukne na hociktorý kameň, čo práve sedí. `vyber` = niekde sedel viac ako jeden. */
function bezZaseknutia(zas, koniec, n, stav, pouzite = []) {
  if (!n) return 1;
  const sedia = zas.flatMap((k, i) => { const x = !pouzite.includes(i) && priloz(koniec, k); return x ? [[i, x[1]]] : []; });
  if (sedia.length > 1) stav.vyber = true;
  return sedia.length ? sedia.reduce((a, [i, x]) => a + bezZaseknutia(zas, x, n - 1, stav, [...pouzite, i]), 0) / sedia.length : 0;
}
function rozsypany(rng, { n, zvysi = 0, sanca: [od, po] }, kamene, otocene) {
  for (;;) {
    const [zac, ...rad] = nahodnyRad(rng, n + 1, kamene), navyse = rng.zamiesaj(kamene.filter((k) => ![zac, ...rad].some((r) => kluc(r) === kluc(k)))).slice(0, zvysi);
    const zas = rng.zamiesaj([...rad, ...navyse]), poradie = rad.map((k) => zas.indexOf(k)), stav = {}, p = bezZaseknutia(zas, zac[1], n, stav);
    if (p < od - 1e-9 || p > po + 1e-9 || (n === 3 && stav.vyber) || poradie.every((x, i) => x === i)) continue; // kamene nesmú ležať už v správnom poradí
    return { zac, zas: otocene ? zas.map((k) => hociako(rng, k)) : zas, poradie };
  }
}

/* ---------- Vyber kamene podľa súčtu ---------- */
const skupiny = (n, m, od = 0) => (n ? Array.from({ length: m - od }, (_, i) => od + i).flatMap((i) => skupiny(n - 1, m, i + 1).map((s) => [i, ...s])) : [[]]);
function podlaSuctu(rng, { n, m, s: [od, po], rad: klamu = 0 }) {
  for (;;) {
    const zas = rng.zamiesaj(VSETKY).slice(0, m).map((k) => hociako(rng, k)), moznosti = skupiny(n, m), spravne = rng.vyber(moznosti), vyber = (i) => i.map((x) => zas[x]), s = spolu(vyber(spravne));
    if (s < od || s > po) continue;
    const sucty = moznosti.map((x) => spolu(vyber(x))), rovnake = moznosti.filter((_, i) => sucty[i] === s), sedia = klamu ? rovnake.filter((x) => doRadu(vyber(x))) : rovnake;
    // práve jedna skupina; nie tá najväčšia ani najmenšia; keď je v zadaní aj rad, samotný súčet stačiť nesmie
    if (sedia.length !== 1 || sedia[0] !== spravne || rovnake.length < 1 + klamu || sucty.filter((x) => x > s).length < 2 || sucty.filter((x) => x < s).length < 2) continue;
    return { zas, spravne, s, rad: klamu ? doRadu(vyber(spravne)) : null };
  }
}

/* ---------- Kresba ---------- */
const U = 40; // strana polovice
const BODKY = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const ZELENA = '#BFE6CD', ORANZOVA = '#FFD9B0'; // polovice, ktoré k sebe sedia, a tie, ku ktorým sa hľadá sused
const ROHY = { L: [1, 0, 0, 1], P: [0, 1, 1, 0], H: [1, 1, 0, 0], D: [0, 0, 1, 1] }; // zaoblené rohy polovice podľa toho, na ktorej strane kameňa je
/** Polovica kameňa: [x, y] v polovičkách, `strana` = kde v kameni je (vľavo, vpravo, hore, dole). */
function polovica(n, [x, y, strana], farba) {
  const [a, b, c, d] = ROHY[strana].map((r) => 7 * r), z = U - 3, X = x * U + 1.5, Y = y * U + 1.5;
  const tvar = farba ? `<path fill="${farba}" d="M${X + a} ${Y}h${z - a - b}q${b} 0 ${b} ${b}v${z - b - c}q0 ${c} ${-c} ${c}h${-(z - c - d)}q${-d} 0 ${-d} ${-d}v${-(z - d - a)}q0 ${-a} ${a} ${-a}z"/>` : '';
  return tvar + BODKY[n].map((p) => `<circle cx="${(x + .24 + (p % 3) * .26) * U}" cy="${(y + .24 + Math.floor(p / 3) * .26) * U}" r="3.7" fill="#2B1F33"/>`).join('');
}
const obrys = (x, y, w, h, ostatne) => `<rect x="${x * U + 1.5}" y="${y * U + 1.5}" width="${w * U - 3}" height="${h * U - 3}" rx="7" ${ostatne}/>`;
function kamen([a, b], x, y, smer, farby = [], ciara = '#2B1F33') {
  const stoji = smer === 'D', [p, d] = stoji ? [[x, y, 'H'], [x, y + 1, 'D']] : smer === 'L' ? [[x + 1, y, 'P'], [x, y, 'L']] : [[x, y, 'L'], [x + 1, y, 'P']], [w, h] = stoji ? [1, 2] : [2, 1];
  const deli = stoji ? `M${x * U + 7} ${(y + 1) * U}h${U - 14}` : `M${(x + 1) * U} ${y * U + 7}v${U - 14}`;
  return `${obrys(x, y, w, h, 'fill="#fff"')}${polovica(a, p, farby[0])}${polovica(b, d, farby[1])}<path d="${deli}" stroke="${ciara}" stroke-width="2"/>${obrys(x, y, w, h, `fill="none" stroke="${ciara}" stroke-width="2.4"`)}`;
}
export const kamenSvg = (k) => `<svg class="dm-k" viewBox="0 0 ${2 * U} ${U}" role="img" aria-label="${k[0]}|${k[1]}">${kamen(k, 0, 0, 'R')}</svg>`;
/** Do štyroch kameňov leží rad rovno, dlhší sa na konci stočí ako pri skutočnom domine. */
const miesta = (n) => { const t = n <= 4 ? n : Math.ceil((n - 1) / 2); return Array.from({ length: n }, (_, i) => (i < t ? [2 * i, 0, 'R'] : i === t ? [2 * t - 1, 1, 'D'] : [2 * t - 3 - 2 * (i - t - 1), 2, 'L'])); };
/** Rad: kameň, '?' = hľadaný kameň, null = miesto, ktoré ešte len príde na rad. `nove` = poradia kameňov, ktoré doplnila odpoveď. */
export function radSvg(rad, nove = []) {
  const m = miesta(rad.length), x0 = Math.min(...m.map((p) => p[0])), w = Math.max(...m.map((p) => p[0] + (p[2] === 'D' ? 1 : 2))) - x0, h = Math.max(...m.map((p) => p[1] + (p[2] === 'D' ? 2 : 1)));
  const farba = (sused) => (Array.isArray(sused) ? ZELENA : sused === '?' ? ORANZOVA : '');
  const kresba = rad.map((k, i) => {
    const [x, y, smer] = m[i], X = x - x0;
    if (Array.isArray(k)) return kamen(k, X, y, smer, [farba(rad[i - 1]), farba(rad[i + 1])], nove.includes(i) ? '#1E6B45' : undefined);
    const [W, H] = smer === 'D' ? [1, 2] : [2, 1];
    return obrys(X, y, W, H, k ? 'fill="#FFF1E2" stroke="#C2601C" stroke-width="2.4" stroke-dasharray="6 4"' : 'fill="#FFFFFF" stroke="#8F7C99" stroke-width="1.8" stroke-dasharray="5 5"')
      + (k ? `<text x="${(X + W / 2) * U}" y="${(y + H / 2) * U + 8.5}" text-anchor="middle" font-size="24" font-weight="800" fill="#7A3208">?</text>` : '');
  }).join('');
  return `<svg class="dm-r" style="--w:${w}" viewBox="0 0 ${w * U} ${h * U}" role="img" aria-label="${rad.map((k) => (Array.isArray(k) ? k.join('|') : '?')).join(' ')}">${kresba}</svg>`;
}
const volbyHtml = (kamene, viac) => `<div class="dm-volby dm-${kamene.length}">${kamene.map((k, i) => `<button type="button" class="dm-b" data-v="${i}"${viac ? ' aria-pressed="false"' : ''}>${kamenSvg(k)}</button>`).join('')}</div>`;

export default {
  id: 'domino',
  nazov: 'Domino',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven)), j = jazyk(kontext), t = T[j], sp = poRade(rng, UROVNE[u - 1], kontext), otocene = u > NEOTOCENE[sp.q];
    if (sp.q === CHYBA) {
      const { rad, treba, ponuka, spravne, kraje: [[a], [b] = []], vedla } = sMedzerami(rng, sp, sada(u), otocene);
      const jedna = treba.length === 1, naKonci = jedna && b === undefined, co = { a, b, n: t.pocty[treba.length], z: slovom(treba) };
      return {
        zadanie: `${t.pravidlo} ${jedna ? (naKonci ? t.koniec : t.medzera) : dopln(t.chybaju, co)}`,
        odpoved: jedna ? spravne[0] : vzostupne(spravne).join(),
        odpovedText: slovom(treba),
        napoveda: jedna ? dopln(naKonci ? t.napKoniec : a === b ? t.napRovnake : t.napMedzera, co) : vedla ? t.napVedla : t.napChybaju,
        vysvetlenie: dopln(!jedna ? t.vysChybaju : naKonci ? t.vysKoniec : t.vysMedzera, co),
        data: { q: CHYBA, rad, zas: ponuka, spravne, obraz: [rad.map((k) => (k ? k.join('') : '?')).join(' '), treba.map(kluc).sort()], j },
      };
    }
    if (sp.q === RAD) {
      const { zac, zas, poradie } = rozsypany(rng, sp, sada(u), otocene);
      return {
        zadanie: `${sp.zvysi ? t.zapln : t.uloz} ${t.pravidlo}`,
        odpoved: poradie.join(),
        odpovedText: slovom(uloz(zac, zas, poradie)),
        napoveda: t.napRad,
        vysvetlenie: t.vysRad,
        data: { q: RAD, zac, zas, n: sp.n, obraz: [kluc(zac), ...zas.map(kluc).sort()], j },
      };
    }
    const { zas, spravne, s, rad } = podlaSuctu(rng, sp), treba = rad ?? spravne.map((i) => zas[i]), co = { n: t.pocty[sp.n], s, x: treba.map(bodiek).join(' + '), z: slovom(treba) };
    return {
      zadanie: rad ? `${dopln(t.sucetRad, co)} ${t.pravidlo}` : dopln(t.sucet, co),
      odpoved: spravne.join(),
      odpovedText: slovom(treba),
      napoveda: dopln(t.je, { x: 0, s }),
      vysvetlenie: dopln(rad ? t.vysSucetRad : t.vysSucet, co),
      data: { q: SUCET, zas, spravne, s, doRadu: !!rad, obraz: zas.map(kluc).sort(), j },
    };
  },

  over(uloha, vstup) {
    const { q, zac, zas, n } = uloha.data;
    if (!Array.isArray(vstup)) return vstup === uloha.odpoved;
    return q === RAD ? vstup.length === n && new Set(vstup).size === n && !!uloz(zac, zas, vstup) : vzostupne(vstup).join() === uloha.odpoved; // uzná sa každý rad, ktorý sedí
  },

  zobraz: (kontajner, uloha, priOdpovedi) => (uloha.data.q === RAD ? zobrazRad : zobrazVyber)(kontajner, uloha, priOdpovedi),

  /** Najdlhšia rada, aká môže prísť po omyle (hlavny.js jej drží miesto). */
  rada: ({ napoveda, data: { q, s, doRadu: aj, j } }) => (q === SUCET ? dopln(aj ? T[j].nedaSa : T[j].je, { x: 20, s }) : napoveda),

  popisOdpovede(vstup, { data: { q, zac, zas } }) {
    return slovom(q === RAD ? uloz(zac, zas, vstup) ?? [] : [vstup].flat().map((i) => zas[i]).filter(Boolean));
  },
  obrazok({ data: d }, vstupy) {
    const posledny = vstupy.filter(Array.isArray).pop() ?? [];
    if (d.q === RAD) return { q: RAD, n: d.n + 1, r: uloz(d.zac, d.zas, posledny) ?? [d.zac] };
    return { q: d.q, ...(d.rad ? { r: d.rad } : {}), m: d.zas, ok: d.spravne, v: d.spravne.length > 1 ? posledny : vstupy.filter(Number.isInteger) };
  },
  nahlad(x) {
    const jeKamen = (k) => celePole(k, 0, 6, 2) && k.length === 2, kamene = (p, n) => Array.isArray(p) && p.length > 0 && p.length <= n && p.every(jeKamen);
    if (x.q === RAD) return cele(x.n, 2, 8) && kamene(x.r, x.n) ? radSvg(Array.from({ length: x.n }, (_, i) => x.r[i] ?? null)) : '';
    if (x.r !== undefined && (!Array.isArray(x.r) || x.r.length > 8 || !x.r.length || !x.r.every((k) => k === null || jeKamen(k))) || !kamene(x.m, 8)) return '';
    const ok = [x.ok].flat(), zle = [x.q ? x.v : x.tl].flat(); // bez `q` je to výsledok predošlého domina
    const rad = !x.r ? '' : x.q ? radSvg(x.r.map((k) => k ?? '?')) : `<div class="dm-rad">${x.r.map((k) => (k ? kamenSvg(k) : '<span class="dm-otaznik">?</span>')).join('')}</div>`;
    return `${rad}<div class="nh-volby">${x.m.map((k, i) => `<span class="nh-m ${ok.includes(i) ? 'ok' : zle.includes(i) ? 'zle' : ''}">${kamenSvg(k)}<b>${ok.includes(i) ? '✓' : zle.includes(i) ? '✗' : ''}</b></span>`).join('')}</div>`;
  },
};

/** Čo chýba v rade a výber podľa súčtu. Jeden kameň = ťuknutie rovno odpovie, viac = označiť a „Hotovo“. */
function zobrazVyber(kontajner, uloha, priOdpovedi) {
  const { q, rad, zas, spravne, s, j } = uloha.data, t = T[j], jeden = spravne.length === 1;
  const k = karta(kontajner, { popis: poVetach(uloha.zadanie), trieda: `t-dm${rad ? ' t-dm-r' : ''}${rad?.length > 4 ? ' t-dm-u' : ''}`, html: `${rad ? `<div class="dm-stol">${radSvg(rad.map((x) => x ?? '?'))}</div>` : ''}${volbyHtml(zas, !jeden)}`, hotovo: jeden ? '' : t.hotovo });
  const doplnRad = () => { // medzery vyplnia správne kamene
    if (!rad) return;
    let i = 0;
    const cely = rad.reduce((r, x) => [...r, x ?? priloz(r[r.length - 1][1], zas[spravne[i++]])], []);
    k.$('.dm-stol').innerHTML = radSvg(cely, rad.flatMap((x, y) => (x ? [] : [y])));
  };
  let ovl, posledny = [];
  if (jeden) {
    const tl = k.$$('.dm-b');
    let zamknute = false;
    k.$('.dm-volby').addEventListener('click', (e) => {
      const b = e.target.closest('.dm-b');
      if (!b || b.disabled || zamknute) return;
      zamknute = true;
      posledny = Number(b.dataset.v);
      priOdpovedi(posledny);
    });
    const koniec = () => tl.forEach((b, i) => { b.disabled = true; b.classList.toggle('ok', i === spravne[0]); });
    ovl = {
      napoveda(veta, text) { tl[posledny].disabled = true; tl[posledny].classList.add('vyradena'); k.rada(veta, text); zamknute = false; },
      spravne(veta) { koniec(); k.dobre(veta); },
      ukazOdpoved(_t, vysvetlenie) { koniec(); k.riesenie(vysvetlenie); },
    };
  } else ovl = vyberViac(k, '.dm-volby', '.dm-b', spravne, (v) => { posledny = v; priOdpovedi(v); }, { pocet: spravne.length });
  const naSucet = () => { const x = spolu(posledny.map((i) => zas[i])); return dopln(x === s ? t.nedaSa : t.je, { x, s }); };
  return {
    napoveda: (veta, text) => ovl.napoveda(veta, text && q === SUCET ? naSucet() : text),
    spravne(veta) { ovl.spravne(veta); doplnRad(); },
    ukazOdpoved(text, vysvetlenie) { ovl.ukazOdpoved(text, vysvetlenie); doplnRad(); },
  };
}

/** Ukladanie do radu. Omyl je až rad, za ktorým už žiadny kameň nesedí; ťuknutie na nesprávny kameň sa nepočíta. */
function zobrazRad(kontajner, uloha, priOdpovedi) {
  const { zac, zas, n, j } = uloha.data, t = T[j];
  const k = karta(kontajner, {
    popis: poVetach(uloha.zadanie), trieda: `t-dm t-dm-r${n >= 4 ? ' t-dm-u' : ''}`,
    html: `<div class="dm-stol"></div>${volbyHtml(zas)}<div class="dalej-obal"><button type="button" class="tl tl-druhotne dm-spat" disabled>${t.vratit}</button></div>`,
  });
  const stol = k.$('.dm-stol'), spat = k.$('.dm-spat'), tl = k.$$('.dm-b');
  let polozene = [], zamknute = false;
  const kresli = (hotovo) => {
    const rad = uloz(zac, zas, polozene);
    stol.innerHTML = radSvg(Array.from({ length: n + 1 }, (_, i) => rad[i] ?? (i === rad.length ? '?' : null)));
    tl.forEach((b, i) => { b.classList.toggle('polozeny', polozene.includes(i)); b.disabled = hotovo || polozene.includes(i); });
    spat.disabled = zamknute || !polozene.length;
  };
  const koniec = () => { const rad = uloz(zac, zas, polozene); return rad[rad.length - 1][1]; };
  const sedi = (i) => !polozene.includes(i) && !!priloz(koniec(), zas[i]);
  kresli();
  priTuknuti(k.$('.dm-volby'), '.dm-b', (e) => {
    const b = e.target.closest('.dm-b'), i = Number(b?.dataset.v);
    if (!b || b.disabled || zamknute) return;
    if (!sedi(i)) { // „Tento kameň sem nesedí“; keď už nesedí nič, ostáva rada, že treba kameň vrátiť
      if (zas.some((_, x) => sedi(x))) k.rada(t.nesedi);
      b.classList.remove('dm-nie'); void b.offsetWidth; b.classList.add('dm-nie');
      return;
    }
    polozene.push(i);
    k.sprava('', '');
    zamknute = polozene.length === n || !zas.some((_, x) => sedi(x)); // rad je plný, alebo sa zasekol
    kresli();
    if (zamknute) priOdpovedi([...polozene]);
  });
  priTuknuti(spat, 'button', () => { if (zamknute || !polozene.length) return; polozene.pop(); k.sprava('', ''); kresli(); });
  const hotove = () => { kresli(true); k.zhasni(spat.parentElement); };
  return {
    napoveda(veta, text) { k.rada(text ? veta : t.vrat, text); zamknute = false; kresli(); },
    spravne(veta) { hotove(); k.dobre(veta); },
    ukazOdpoved(_t, vysvetlenie) { polozene = uloha.odpoved.split(',').map(Number); hotove(); k.riesenie(vysvetlenie); },
  };
}
