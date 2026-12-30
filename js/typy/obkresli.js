// Typ úlohy: Zamotané čiary (id `obkresli`; do 27. 12. 2026 sa prstom obkresľovala cesta, bez otázky a bez cieľa). Veci a písmená (zástrčky, psy, vlaky…) spájajú zamotané čiary.
// Otázka: „Ktorá zástrčka patrí k lampe?“, od 8. úrovne striedavo aj „Ktorá zástrčka nevedie nikam?“. Prstom alebo myšou sa dá ísť po čiare, ostáva za ním stopa
// ako po zvýrazňovači. Odpovedá sa ťuknutím na písmeno, alebo sa k nemu prst po čiare od krúžku dovedie.
//
// Úrovne (od 30. 12. 2026 idú čiary aj do kruhov, hore aj dole a niektoré sa končia naslepo):
//  1–3 čiary idú zhora nadol a iba sa preplietajú (2, 3, 4 čiary)
//  4 tri voľné čiary, idú všetkými smermi a jedna robí slučku   5 štyri   6 veci a písmená sú hore aj dole, dve slučky   7 aj písmeno, ktorého čiara nevedie nikam
//  8 viac krížení; striedavo sa pýta, ktorá čiara nevedie nikam   9 aj voľný kus, ktorý nepatrí k ničomu   10 dve písmená, ktoré nevedú nikam, najviac krížení
import { jazyk } from '../memo-ui.js';
import { podlaKola } from '../kolobeh.js';
import { karta, cele, celePole } from '../karta.js';
import * as volne from '../ciary.js';

// 1–3: [čiar, krížení od, do, z toho na hľadanej čiare aspoň]. Pri dvoch čiarach sa počet strieda, inak by odpoveď bola vždy na tej istej strane.
// Od 4: ešte [zákrut od, do, slučiek, písmen, ktoré nevedú nikam, voľných kusov, či sú veci a písmená premiešané hore aj dole].
export const UROVNE = [[2, 1, 2, 1], [3, 3, 4, 2], [4, 5, 6, 3],
  [3, 5, 8, 4, 4, 7, 1, 0, 0, false], [4, 7, 11, 5, 4, 7, 1, 0, 0, false], [4, 9, 13, 5, 4, 8, 2, 0, 0, true], [4, 11, 15, 6, 4, 8, 2, 1, 0, true],
  [4, 12, 17, 6, 5, 9, 2, 1, 0, true], [4, 14, 20, 7, 5, 9, 2, 1, 1, true], [4, 15, 24, 7, 5, 9, 2, 2, 0, true]];
const VOLNE_OD = 4, SLEPA_OD = 8;

const PISMENA = 'ABCDEF';
const JAZYK_I = { sk: 0, cs: 1, en: 2 };
// Témy (poradie nemeniť, ide do náhľadu): [čo je pri písmene, otázky, vety s odpoveďou, veci: [obrázok, sk, cs, en], otázky na čiaru, ktorá nevedie nikam, vety o nej]
export const TEMY = [
  ['🔌', ['Ktorá zástrčka patrí {x}?', 'Která zástrčka patří {x}?', 'Which plug belongs to {x}?'],
    ['Zástrčka {p} patrí {x}.', 'Zástrčka {p} patří {x}.', 'Plug {p} belongs to {x}.'],
    [['💡', 'k lampe', 'k lampě', 'the lamp'], ['📺', 'k televízoru', 'k televizi', 'the TV'], ['📻', 'k rádiu', 'k rádiu', 'the radio'],
      ['☎️', 'k telefónu', 'k telefonu', 'the telephone'], ['💻', 'k počítaču', 'k počítači', 'the computer']],
    ['Ktorá zástrčka nevedie nikam?', 'Která zástrčka nevede nikam?', 'Which plug leads nowhere?'], ['Zástrčka {p} nevedie nikam.', 'Zástrčka {p} nevede nikam.', 'Plug {p} leads nowhere.']],
  ['🚰', ['Ktorý kohútik polieva {x}?', 'Který kohoutek zalévá {x}?', 'Which tap waters {x}?'],
    ['Kohútik {p} polieva {x}.', 'Kohoutek {p} zalévá {x}.', 'Tap {p} waters {x}.'],
    [['🌻', 'slnečnicu', 'slunečnici', 'the sunflower'], ['🌹', 'ružu', 'růži', 'the rose'], ['🌷', 'tulipán', 'tulipán', 'the tulip'],
      ['🌳', 'strom', 'strom', 'the tree'], ['🌵', 'kaktus', 'kaktus', 'the cactus']],
    ['Ktorý kohútik nepolieva nič?', 'Který kohoutek nezalévá nic?', 'Which tap waters nothing?'], ['Kohútik {p} nepolieva nič.', 'Kohoutek {p} nezalévá nic.', 'Tap {p} waters nothing.']],
  ['🚂', ['Ktorý vlak ide {x}?', 'Který vlak jede {x}?', 'Which train goes {x}?'],
    ['Vlak {p} ide {x}.', 'Vlak {p} jede {x}.', 'Train {p} goes {x}.'],
    [['🏖️', 'k moru', 'k moři', 'to the seaside'], ['🏔️', 'do hôr', 'do hor', 'to the mountains'], ['🏙️', 'do mesta', 'do města', 'to the city'],
      ['🌲', 'do lesa', 'do lesa', 'to the forest'], ['🏭', 'do továrne', 'do továrny', 'to the factory']],
    ['Ktorý vlak nikam nedôjde?', 'Který vlak nikam nedojede?', 'Which train gets nowhere?'], ['Vlak {p} nikam nedôjde.', 'Vlak {p} nikam nedojede.', 'Train {p} gets nowhere.']],
  ['🧶', ['Z ktorého klbka {x}?', 'Ze kterého klubka {x}?', 'Which ball of wool made {x}?'],
    ['Z klbka {p} {x}.', 'Z klubka {p} {x}.', 'Ball {p} made {x}.'],
    [['🧣', 'je šál', 'je šála', 'the scarf'], ['🧤', 'sú rukavice', 'jsou rukavice', 'the gloves'], ['🧦', 'sú ponožky', 'jsou ponožky', 'the socks'],
      ['🧸', 'je macko', 'je medvídek', 'the teddy bear'], ['👒', 'je klobúk', 'je klobouk', 'the hat']],
    ['Z ktorého klbka nie je nič?', 'Ze kterého klubka není nic?', 'Which ball of wool made nothing?'], ['Z klbka {p} nie je nič.', 'Z klubka {p} není nic.', 'Ball {p} made nothing.']],
  ['🚶', ['Ktorá cesta vedie {x}?', 'Která cesta vede {x}?', 'Which path leads {x}?'],
    ['Cesta {p} vedie {x}.', 'Cesta {p} vede {x}.', 'Path {p} leads {x}.'],
    [['🏰', 'na hrad', 'na hrad', 'to the castle'], ['⛪', 'ku kostolu', 'ke kostelu', 'to the church'], ['🏫', 'do školy', 'do školy', 'to the school'],
      ['🏠', 'k domu', 'k domu', 'to the house'], ['⛲', 'k fontáne', 'k fontáně', 'to the fountain']],
    ['Ktorá cesta nevedie nikam?', 'Která cesta nevede nikam?', 'Which path leads nowhere?'], ['Cesta {p} nevedie nikam.', 'Cesta {p} nevede nikam.', 'Path {p} leads nowhere.']],
  ['⛵', ['Ktorá loď pláva {x}?', 'Která loď pluje {x}?', 'Which boat sails {x}?'],
    ['Loď {p} pláva {x}.', 'Loď {p} pluje {x}.', 'Boat {p} sails {x}.'],
    [['🏝️', 'na ostrov', 'na ostrov', 'to the island'], ['🌋', 'k sopke', 'k sopce', 'to the volcano'], ['🐳', 'k veľrybe', 'k velrybě', 'to the whale'],
      ['🌉', 'k mostu', 'k mostu', 'to the bridge'], ['⚓', 'do prístavu', 'do přístavu', 'to the harbour']],
    ['Ktorá loď nikam nedopláva?', 'Která loď nikam nedopluje?', 'Which boat gets nowhere?'], ['Loď {p} nikam nedopláva.', 'Loď {p} nikam nedopluje.', 'Boat {p} gets nowhere.']],
  ['🐕', ['Ktorý pes patrí {x}?', 'Který pes patří {x}?', 'Which dog belongs to {x}?'],
    ['Pes {p} patrí {x}.', 'Pes {p} patří {x}.', 'Dog {p} belongs to {x}.'],
    [['👵', 'starej pani', 'staré paní', 'the old lady'], ['👴', 'starému pánovi', 'starému pánovi', 'the old man'], ['👮', 'policajtovi', 'policistovi', 'the police officer'],
      ['👦', 'chlapcovi', 'chlapci', 'the boy'], ['👧', 'dievčaťu', 'dívce', 'the girl']],
    ['Ktorý pes sa odtrhol z vôdzky?', 'Který pes se utrhl z vodítka?', 'Which dog broke loose?'], ['Pes {p} sa odtrhol z vôdzky.', 'Pes {p} se utrhl z vodítka.', 'Dog {p} broke loose.']],
  ['🐝', ['Ktorá včela letí {x}?', 'Která včela letí {x}?', 'Which bee flies {x}?'],
    ['Včela {p} letí {x}.', 'Včela {p} letí {x}.', 'Bee {p} flies {x}.'],
    [['🌻', 'k slnečnici', 'ke slunečnici', 'to the sunflower'], ['🌹', 'k ruži', 'k růži', 'to the rose'], ['🍯', 'k medu', 'k medu', 'to the honey'],
      ['🌳', 'k stromu', 'ke stromu', 'to the tree'], ['🍓', 'k jahode', 'k jahodě', 'to the strawberry']],
    ['Ktorá včela nikam nedoletí?', 'Která včela nikam nedoletí?', 'Which bee gets nowhere?'], ['Včela {p} nikam nedoletí.', 'Včela {p} nikam nedoletí.', 'Bee {p} gets nowhere.']],
];
const PONUKA = [0, 1, 2, 4, 5, 6, 7]; // klbká (3) sa od 30. 12. 2026 neponúkajú: zelené rukavice nemôžu byť z hnedého klbka; staré výsledky sa zobrazia

const T = {
  sk: { ako: 'Choď po čiare a ťukni na písmeno.', slepa: 'Jedna čiara sa končí uprostred. Ťukni na jej písmeno.', dole: 'Začni pri krúžku a choď po čiare prstom až dole.',
    koniec: 'Začni pri krúžku a choď po čiare prstom až na koniec.', pismeno: 'Začni pri písmene a choď po čiare až na koniec.' },
  cs: { ako: 'Jdi po čáře a ťukni na písmeno.', slepa: 'Jedna čára končí uprostřed. Ťukni na její písmeno.', dole: 'Začni u kroužku a jdi po čáře prstem až dolů.',
    koniec: 'Začni u kroužku a jdi po čáře prstem až na konec.', pismeno: 'Začni u písmene a jdi po čáře až na konec.' },
  en: { ako: 'Follow the line and tap the letter.', slepa: 'One line ends in the middle. Tap its letter.', dole: 'Start at the circle and follow the line with your finger all the way down.',
    koniec: 'Start at the circle and follow the line with your finger to the end.', pismeno: 'Start at a letter and follow its line to the end.' },
};
const otazka = (t, c, j) => (c === undefined ? TEMY[t][4][JAZYK_I[j]] : TEMY[t][1][JAZYK_I[j]].replace('{x}', TEMY[t][3][c][1 + JAZYK_I[j]]));
/** Kam vedie čiara od písmena p: k veci c, alebo (c = undefined) nikam. */
const veta = (t, c, p, j) => (c === undefined ? TEMY[t][5][JAZYK_I[j]] : TEMY[t][2][JAZYK_I[j]].replace('{x}', TEMY[t][3][c][1 + JAZYK_I[j]])).replace('{p}', PISMENA[p]);

/** Dráhy čiar: pre každú čiaru jej miesto (0 = vľavo) na začiatku a po každom rade krížení. Rad = [s, …]: vymení sa s a s + 1. */
export function drahy(n, rady) {
  const kto = Array.from({ length: n }, (_, i) => i);
  const von = kto.map((i) => [i]);
  for (const rad of rady) {
    for (const s of rad) [kto[s], kto[s + 1]] = [kto[s + 1], kto[s]];
    kto.forEach((c, d) => von[c].push(d));
  }
  return von;
}

/** Náhodné kríženia po radoch. V jednom rade sa môžu krížiť aj dve dvojice naraz, inak by bol obrázok samé tesné kľučky. Tie isté dve čiary
 *  sa hneď znova krížia iba občas (pri dvoch čiarach vždy). */
function vrkoc(rng, n, krizeni) {
  const vsetky = Array.from({ length: n - 1 }, (_, s) => s);
  const dvojice = vsetky.flatMap((a) => vsetky.filter((b) => b > a + 1).map((b) => [a, b]));
  const rady = [];
  for (let zostava = krizeni; zostava > 0;) {
    const predosly = rady[rady.length - 1] || [];
    const znova = (rad) => rad.filter((s) => predosly.includes(s)).length;
    const smie = n === 2 || rng.cislo(1, 4) === 1 ? 1 : 0;
    const vyber = zostava > 1 && dvojice.length && rng.cislo(1, 5) > 1 ? dvojice : vsetky.map((s) => [s]);
    const dobre = vyber.filter((rad) => znova(rad) <= smie);
    const rad = rng.vyber(dobre.length ? dobre : vsetky.map((s) => [s]).filter((x) => !znova(x)));
    rady.push(rad); zostava -= rad.length;
  }
  return rady;
}
const krizeniNa = (draha) => draha.slice(1).filter((d, i) => d !== draha[i]).length;

/** Úloha s vrkočom (úrovne 1–3): { rady, h, ok }. */
function uplet(rng, [n, od, po, naHladanej]) {
  for (;;) {
    const rady = vrkoc(rng, n, rng.cislo(od, po)), cesty = drahy(n, rady);
    const vhodne = cesty.map((d, c) => [c, krizeniNa(d)]).filter(([, k]) => k >= naHladanej).map(([c]) => c);
    if (vhodne.length) { const h = rng.vyber(vhodne); return { rady, h, ok: cesty[h].at(-1) }; }
  }
}
const PISMENO = 10; // v zozname koncov: 0 až 4 = vec, 10 až 15 = písmeno A až F
/** Úloha s voľnými čiarami: { konce: [hore, dole], ciary: [[vec, písmeno, x, y, x, y…], …], h, ok }; −1 = čiara tam končí naslepo. `slepa` = hľadá sa čiara, ktorá nevedie nikam. */
function volna(rng, [n, od, po, naHladanej, krokOd, krokDo, sluciek, slepych, kusov, premiesane], slepa) {
  const bez = slepa ? 1 : slepych, kusy = slepa ? 0 : kusov, spolu = 2 * n + bez, hore = premiesane ? Math.ceil(spolu / 2) : n;
  const konce = Array.from({ length: spolu }, (_, i) => { const r = i < hore ? [i, hore, 0] : [i - hore, spolu - hore, volne.VYSKA]; return { x: Math.round(((r[0] + 0.5) * volne.SIRKA) / r[1]), y: r[2] }; });
  for (let pokus = 0; pokus < 40; pokus++) {
    const m = konce.map((_, i) => i), miesta = premiesane ? rng.zamiesaj(m) : [...rng.zamiesaj(m.slice(0, n)), ...rng.zamiesaj(m.slice(n))];
    const veci = miesta.slice(0, n), pismena = miesta.slice(n), poRadu = [veci, pismena].map((x) => [...x].sort((a, b) => a - b)); // číslujú sa zľava doprava, najprv hore
    // hľadaná čiara naslepo ide prvá (má najviac miesta a ostatné cez ňu prechádzajú), potom voľné kusy, čiary medzi vecou a písmenom a nakoniec písmená bez cieľa
    const naslepo = pismena.slice(n).map((p) => [p, -1, slepa ? rng.cislo(krokOd + 2, krokDo + 2) : rng.cislo(4, 6), slepa ? 1 : 0]);
    const spoje = [...(slepa ? naslepo : []), ...Array.from({ length: kusy }, () => [-1, -1, rng.cislo(2, 4), 0]),
      ...veci.map((v, i) => [v, pismena[i], rng.cislo(krokOd, krokDo), i < sluciek - (slepa ? 1 : 0) ? 1 : 0]), ...(slepa ? [] : naslepo)];
    const pocet = (k, c) => k.reduce((s, x) => s + (x.a === c || x.b === c), 0), mozne = spoje.map((_, c) => c).filter((c) => (slepa ? c === 0 : c >= kusy && c < kusy + n));
    const lahsie = Math.floor(pokus / 8), treba = naHladanej - lahsie - (slepa ? 2 : 0); // keby sa dlho nedarilo, stačí o kríženie menej; čiara naslepo nemá druhý koniec, preto ich má menej
    const hotove = volne.zamotaj(rng, konce, spoje, (k) => k.length >= od - lahsie && k.length <= po && mozne.some((c) => pocet(k, c) >= treba));
    if (!hotove) continue;
    const k = hotove.flatMap((x) => x.k), c = rng.vyber(mozne.filter((x) => pocet(k, x) >= treba));
    const ciary = hotove.map(({ b }, i) => { const [x, y] = spoje[i], v = poRadu[0].indexOf(x); return [v, poRadu[1].indexOf(v < 0 ? x : y), ...b.flat()]; });
    const kody = konce.map((_, i) => (poRadu[0].includes(i) ? poRadu[0].indexOf(i) : PISMENO + poRadu[1].indexOf(i)));
    return { konce: [kody.slice(0, hore), kody.slice(hore)], ciary, h: ciary[c][0], ok: ciary[c][1] };
  }
  return null;
}

// ---------- Kresba (100 × 100, na výšku aj šírku sa natiahne podľa miesta) ----------
const chvenie = (a, b, c) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return 2 * (x - Math.floor(x)) - 1; }; // „náhoda“, ktorá je vždy rovnaká
const KRAJ = 5;
/** Kde je dráha d na hranici radu r (z R radov). */
const bod = (n, R, r, d) => {
  const s = 100 / n, vnutri = r > 0 && r < R ? 1 : 0;
  return [(d + 0.5) * s + vnutri * chvenie(r, d, n) * s * 0.2, KRAJ + ((100 - 2 * KRAJ) * (r + vnutri * chvenie(d, r, 7) * 0.15)) / R];
};
const c1 = (n) => n.toFixed(1);
/** Hladká čiara: úseky [rad, a, b, sklon v a, sklon v b]. Bod má iba tam, kde mení dráhu, a kde pokračuje tým istým smerom, tam sa nezalomí. */
function useky(n, draha) {
  const R = draha.length - 1;
  const b = draha.map((d, r) => [r, d]).filter(([r, d]) => r === 0 || r === R || draha[r - 1] !== d || draha[r + 1] !== d).map(([r, d]) => [r, bod(n, R, r, d)]);
  const smer = b.slice(1).map(([, [x, y]], i) => (x - b[i][1][0]) / (y - b[i][1][1]));
  const sklon = b.map((_, i) => (i && i < smer.length && smer[i - 1] * smer[i] > 0 ? (2 * smer[i - 1] * smer[i]) / (smer[i - 1] + smer[i]) : 0));
  return smer.map((_, i) => [b[i][0], b[i][1], b[i + 1][1], sklon[i], sklon[i + 1]]);
}
const riadiace = ([, [x0, y0], [x1, y1], s0, s1]) => { const v = (y1 - y0) / 3; return [[x0, y0], [x0 + s0 * v, y0 + v], [x1 - s1 * v, y1 - v], [x1, y1]]; };
const naUseku = (u, t) => {
  const k = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3], r = riadiace(u);
  return [0, 1].map((o) => r.reduce((s, x, i) => s + x[o] * k[i], 0));
};
const ciaraD = (n, draha) => {
  const u = useky(n, draha), [x0, y0] = u[0][1], [x1] = u[u.length - 1][2];
  return `M${c1(x0)} 0 L${c1(x0)} ${c1(y0)}${u.map((x) => ` C${riadiace(x).slice(1).map((b) => b.map(c1).join(' ')).join(' ')}`).join('')} L${c1(x1)} 100`;
};
/** Všetky čiary. V každom krížení jedna čiara prechádza ponad druhú (okolo nej je medzera), nech vidno, kadiaľ ktorá pokračuje. */
function siet(n, rady) {
  const cesty = drahy(n, rady), kusy = cesty.map((d) => useky(n, d));
  const von = cesty.map((d, c) => `<path class="ob-ciara" data-c="${c}" d="${ciaraD(n, d)}"/>`);
  rady.forEach((rad, r) => rad.forEach((s) => {
    const dve = [s, s + 1].map((d) => cesty.findIndex((x) => x[r] === d));
    if (chvenie(r, s, 3) > 0) dve.reverse();
    const [hore, dole] = dve.map((c) => kusy[c].find((u) => u[0] === r));
    let t = 0.5; // miesto kríženia (v rovnakej výške majú obe čiary rovnaké x)
    for (let k = 1, d = 1; k < 40; k++) {
      const [x, y] = naUseku(hore, k / 40), naDole = Math.min(1, Math.max(0, (y - dole[1][1]) / (dole[2][1] - dole[1][1])));
      const o = Math.abs(x - naUseku(dole, naDole)[0]) / Math.abs(hore[2][0] - hore[1][0]);
      if (o < d) { d = o; t = k / 40; }
    }
    const kus = (od, po) => `M${Array.from({ length: 11 }, (_, i) => naUseku(hore, od + ((po - od) * i) / 10).map(c1).join(' ')).join(' L')}`;
    von.push(`<path class="ob-medzera" d="${kus(Math.max(0.05, t - 0.24), Math.min(0.95, t + 0.24))}"/><path class="ob-ciara" data-c="${dve[0]}" d="${kus(Math.max(0, t - 0.3), Math.min(1, t + 0.3))}"/>`);
  }));
  return von.join('');
}
const svg = (obsah, sirka, trieda = '') => `<svg class="ob-svg ${trieda}" viewBox="0 0 ${sirka} 100" preserveAspectRatio="none" aria-hidden="true">${obsah}</svg>`;
const vec = (e) => `<span class="t-emoji">${e}</span>`;

/** Čo a kam nakresliť, spoločné pre vrkoč aj voľné čiary: konce hore a dole, kam ktorá čiara vedie ([vec, písmeno], −1 = nikam), kresba a dráha jednej čiary. */
function vykres({ veci, rady, konce, ciary }) {
  if (rady) {
    const n = veci.length, cesty = drahy(n, rady);
    return { sirka: 100, konce: [cesty.map((_, i) => i), cesty.map((_, i) => PISMENO + i)], spoje: cesty.map((d, c) => [c, d.at(-1)]), siet: () => siet(n, rady), draha: (c) => ciaraD(n, cesty[c]) };
  }
  const b = ciary.map((c) => Array.from({ length: (c.length - 2) / 2 }, (_, i) => [c[2 + 2 * i], c[3 + 2 * i]]));
  const slepe = ciary.map(([v, p], c) => (v >= 0 ? [] : p >= 0 ? [b[c].at(-1)] : [b[c][0], b[c].at(-1)]));
  return { sirka: volne.SIRKA, konce, spoje: ciary.map(([v, p]) => [v, p]), siet: () => volne.siet(b, slepe), draha: (c) => volne.krivka(b[c]) };
}
/** Kam vedie písmeno p: index veci v zozname `veci`, alebo undefined (nikam). */
const kamVedie = (v, veci, p) => veci[v.spoje.find((x) => x[1] === p)[0]];

export default {
  id: 'obkresli',
  nazov: 'Zamotané čiary',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven)), z = UROVNE[u - 1];
    const j = jazyk(kontext), poRade = Number.isInteger(kontext?.kolo) || Number.isInteger(kontext?.den);
    const t = poRade ? podlaKola(PONUKA, kontext) : rng.vyber(PONUKA);
    const slepa = u >= SLEPA_OD && (poRade ? podlaKola([false, true], kontext) : rng.cislo(0, 1) === 1);
    const o = (u >= VOLNE_OD && volna(rng, z, slepa)) || uplet(rng, UROVNE[Math.min(u, VOLNE_OD - 1) - 1]), nikam = o.h < 0;
    const veci = rng.zamiesaj(TEMY[t][3].map((_, i) => i)).slice(0, u >= VOLNE_OD && o.rady ? UROVNE[VOLNE_OD - 2][0] : z[0]);
    return {
      zadanie: `<strong>${otazka(t, veci[o.h], j)}</strong><br>${nikam ? T[j].slepa : T[j].ako}`,
      odpoved: o.ok,
      odpovedText: PISMENA[o.ok],
      napoveda: nikam ? T[j].pismeno : o.rady ? T[j].dole : T[j].koniec,
      vysvetlenie: veta(t, veci[o.h], o.ok, j),
      data: { t, veci, h: o.h, ...(o.rady ? { rady: o.rady } : { konce: o.konce, ciary: o.ciary }), j },
    };
  },

  over(uloha, vstup) { return vstup === uloha.odpoved; },

  /** Najdlhšia rada (spodok.js jej drží miesto). */
  rada: (uloha) => {
    const { t, veci, j } = uloha.data, v = vykres(uloha.data);
    return `${v.spoje.map(([, p]) => (p < 0 || p === uloha.odpoved ? '' : veta(t, kamVedie(v, veci, p), p, j))).sort((a, b) => b.length - a.length)[0]} ${uloha.napoveda}`;
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { t, veci, h, j } = uloha.data, v = vykres(uloha.data), [hore, dole] = v.konce;
    const bunka = (x) => (x < PISMENO ? `<span class="ob-vec${x === h ? ' ob-hladana' : ''}">${vec(TEMY[t][3][veci[x]][0])}</span>`
      : `<button type="button" class="ob-b" data-i="${x - PISMENO}">${vec(TEMY[t][0])}<b>${PISMENA[x - PISMENO]}</b></button>`);
    const rad = (x, trieda) => `<div class="ob-rad ${trieda}" style="--r:${x.length}">${x.map(bunka).join('')}</div>`;
    const spravna = v.spoje.findIndex((x) => x[1] === uloha.odpoved);
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: 't-ob',
      html: `<div class="ob-obal${hore.some((x) => x >= PISMENO) ? ' ob-miesane' : ''}" style="--n:${Math.max(hore.length, dole.length)}">
          ${rad(hore, 'ob-hore')}
          <div class="ob-siet">${svg(v.siet(), v.sirka)}${svg(`<polyline class="ob-stopa"/><path class="ob-spravna" d="${v.draha(spravna)}"/>`, v.sirka, 'ob-nad')}</div>
          ${rad(dole, 'ob-dole')}
        </div>`,
    });
    const plocha = k.$('.ob-siet'), stopa = k.$('.ob-stopa'), tl = k.$$('.ob-b'); // písmená idú zľava doprava, najprv hore, preto tl[p] = písmeno p
    let hotovo = false, zle = null, kreslim = false, body = [];
    const odpovedz = (p) => { if (!hotovo && !tl[p].disabled) { zle = p; priOdpovedi(p); } };
    k.$('.ob-obal').addEventListener('click', (e) => { const b = e.target.closest('.ob-b'); if (b) odpovedz(Number(b.dataset.i)); });

    // Stopa prsta: nič nehodnotí, iba ukazuje, kade už človek išiel. Kto prst zdvihne a pokračuje, stopa sa nestratí. Súradnice sú v percentách plochy.
    const poloha = (e) => { const r = plocha.getBoundingClientRect(); return [(100 * (e.clientX - r.left)) / r.width, (100 * (e.clientY - r.top)) / r.height]; };
    const kresli = () => stopa.setAttribute('points', body.map(([x, y]) => `${c1((x * v.sirka) / 100)},${c1(y)}`).join(' '));
    /** Čo je na okraji, pri ktorom je prst (vec alebo písmeno), keď je od neho najviac `blizko` % výšky. */
    const priKraji = ([x, y], blizko) => { const r = y < blizko ? hore : y > 100 - blizko ? dole : []; return x >= 0 && x < 100 ? r[Math.floor((x * r.length) / 100)] : undefined; };
    plocha.addEventListener('pointerdown', (e) => {
      if (hotovo) return;
      e.preventDefault();
      plocha.setPointerCapture(e.pointerId);
      const b = poloha(e), o = body[body.length - 1];
      if (!o || Math.hypot(b[0] - o[0], b[1] - o[1]) > 14) body = [];
      body.push(b); kreslim = true; kresli();
    });
    plocha.addEventListener('pointermove', (e) => {
      if (!kreslim || hotovo) return;
      const b = poloha(e), o = body[body.length - 1];
      if (Math.hypot(b[0] - o[0], b[1] - o[1]) < 1) return;
      body.push([Math.min(100, Math.max(0, b[0])), Math.min(100, Math.max(0, b[1]))]); kresli();
    });
    plocha.addEventListener('pointerup', (e) => { // prst dovedený od krúžku až k písmenu = odpoveď; kto skúša inú čiaru alebo ide od písmena, iba kreslí
      if (!kreslim) return;
      kreslim = false;
      const kde = poloha(e), ciel = kde[1] > -60 && kde[1] < 160 ? priKraji(kde, (100 * 24) / plocha.clientHeight) : undefined;
      if (h >= 0 && priKraji(body[0], 30) === h && ciel >= PISMENO) odpovedz(ciel - PISMENO);
    });
    plocha.addEventListener('pointercancel', () => { kreslim = false; });

    const koniec = (trieda) => {
      hotovo = true;
      body = []; kresli();
      k.el.classList.add('ob-hotove');
      tl.forEach((b) => { b.disabled = true; });
      tl[uloha.odpoved].classList.add(trieda);
    };
    return {
      napoveda(s, text) { // vyskúšaná čiara zbledne a povie sa, kam vedie: ostane menej možností
        tl[zle].disabled = true;
        k.$$(`.ob-ciara[data-c="${v.spoje.findIndex((x) => x[1] === zle)}"]`).forEach((x) => x.classList.add('ob-bleda'));
        k.rada(s, text ? `${veta(t, kamVedie(v, veci, zle), zle, j)} ${text}` : '');
      },
      spravne(s) { koniec('ok'); k.sprava('spravne', `<strong>${s}</strong>`); },
      ukazOdpoved() { koniec('ukazana'); k.riesenie(uloha.vysvetlenie); },
    };
  },

  popisOdpovede: (vstup) => PISMENA[vstup] ?? '',
  obrazok: ({ data: d }, vstupy) => ({ t: d.t, c: d.veci, h: d.h, ...(d.rady ? { r: d.rady } : { k: [d.konce[0].length, ...d.konce.flat()], b: d.ciary }), tl: vstupy.filter(Number.isInteger).slice(0, 4) }),
  nahlad(x) { // úlohy spred 27. 12. 2026 (obkresľovanie cesty) náhľad nemajú
    if (cele(x.t, 0, TEMY.length - 1) === null || !celePole(x.c, 0, 4, 5) || x.c.length < 2) return '';
    const n = x.c.length, h = cele(x.h, -1, n - 1);
    if (h === null) return '';
    let v;
    if (Array.isArray(x.r)) { // vrkoč
      if (h < 0 || x.r.length > 20 || !x.r.every((r) => celePole(r, 0, n - 2, 2))) return '';
      v = vykres({ veci: x.c, rady: x.r });
    } else {
      if (!celePole(x.k, 0, PISMENO + 5, 13) || !Array.isArray(x.b) || !x.b.length || x.b.length > 9 || !x.b.every((c) => celePole(c, -1, volne.SIRKA, 64) && c.length >= 8 && c.length % 2 === 0 && c[0] < n && c[1] < 6)) return '';
      const konce = [x.k.slice(1, 1 + x.k[0]), x.k.slice(1 + x.k[0])];
      if (konce.flat().some((y) => y >= n && (y < PISMENO || !x.b.some((c) => c[1] === y - PISMENO)))) return '';
      v = vykres({ veci: x.c, konce, ciary: x.b });
    }
    const c = v.spoje.findIndex(([a, p]) => (h < 0 ? a < 0 && p >= 0 : a === h));
    if (c < 0) return '';
    const ok = v.spoje[c][1], stav = (p) => (p === ok ? 'ok' : Array.isArray(x.tl) && x.tl.includes(p) ? 'zle' : '');
    const bunka = (y) => (y < PISMENO ? `<span${y === h ? ' class="nh-ob-h"' : ''}>${vec(TEMY[x.t][3][x.c[y]][0])}</span>`
      : `<span class="nh-m ${stav(y - PISMENO)}">${vec(TEMY[x.t][0])}<b>${PISMENA[y - PISMENO]}${{ ok: ' ✓', zle: ' ✗', '': '' }[stav(y - PISMENO)]}</b></span>`);
    return `<div class="nh-ob">${v.konce.map((r) => `<div class="nh-ob-r">${r.map(bunka).join('')}</div>`).join(svg(`${v.siet()}<path class="ob-spravna" d="${v.draha(c)}"/>`, v.sirka))}</div>`;
  },
};
