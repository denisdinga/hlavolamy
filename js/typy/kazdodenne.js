// Typ úlohy: Každodenné počty — peniaze (eurá a centy) a čas (cestovné poriadky). Súbor majú obe appky rovnaký.
// Odpoveď sa píše s čiarkou (2,36) alebo dvojbodkou (14:25). Polovica úloh peniaze, polovica čas.
//
// Úrovne:
//  peniaze: nie je to stále „Koľko ti vrátia?“ (testovanie 23. 12.: ten istý postup dokola a na konci ,25 alebo ,35), druhov je sedem (DRUHY_PENAZI):
//           1–2 výdavok, súčet, koľko chýba · 3–4 aj koľko kusov · od 5 cena jedného, zľava (od 8 v percentách), delenie účtu, sporenie
//           Koľko vecí sa kupuje, hovorí tabuľka úrovní výdavku: rodinná appka ju má nižšie (VYDAVOK), Solmeo v typy-memo/kazdodenne.js.
//  čas:     každá úroveň iná, presne v tabuľke CAS nižšie (krok, dĺžka, cez celú hodinu, podiel „dozadu“)

import { zobrazCiselnuUlohu, POLICKO } from '../klavesnica.js';

// názov v akuzatíve („kúpiš chlieb, kávu, šunku…“)
const TOVAR = [
  ['chlieb', 120, 260], ['mlieko', 59, 129], ['maslo', 149, 289], ['jogurt', 35, 89], ['syr', 189, 399],
  ['kávu', 349, 699], ['cukor', 79, 139], ['jablká', 99, 249], ['šunku', 199, 459], ['vajcia', 179, 329],
];
// [2–4 kusy, 5 a viac kusov, cena od, cena do]
const KUSY = [['rožky', 'rožkov', 9, 19], ['žemle', 'žemlí', 12, 25], ['banány', 'banánov', 20, 45], ['pomaranče', 'pomarančov', 30, 69]];
// Každá situácia má vlastnú vetu (dopredu aj dozadu) a najdlhšie realistické trvanie v minútach.
const UDALOSTI = [
  { max: 600, dopredu: (z, d) => `Vlak odchádza o ${z} a cesta trvá ${d}. O koľkej príde do cieľa?`,
    dozadu: (k, d) => `Vlak prišiel do cieľa o ${k}. Cesta trvala ${d}. O koľkej odchádzal?` },
  { max: 600, dopredu: (z, d) => `Autobus odchádza o ${z} a cesta trvá ${d}. O koľkej prídeš?`,
    dozadu: (k, d) => `Autobus prišiel do cieľa o ${k}. Cesta trvala ${d}. O koľkej odchádzal?` },
  { max: 600, dopredu: (z, d) => `Výlet sa začína o ${z} a potrvá ${d}. O koľkej sa skončí?`,
    dozadu: (k, d) => `Výlet sa skončil o ${k} a trval ${d}. O koľkej sa začal?` },
  { max: 200, dopredu: (z, d) => `Film v televízii sa začína o ${z} a trvá ${d}. O koľkej sa skončí?`,
    dozadu: (k, d) => `Film v televízii sa skončil o ${k} a trval ${d}. O koľkej sa začal?` },
  { max: 120, dopredu: (z, d) => `Návšteva u lekára sa začína o ${z} a potrvá ${d}. O koľkej sa skončí?`,
    dozadu: (k, d) => `Návšteva u lekára sa skončila o ${k} a trvala ${d}. O koľkej sa začala?` },
  { max: 90, dopredu: (z, d) => `Omša sa začína o ${z} a trvá ${d}. O koľkej sa skončí?`,
    dozadu: (k, d) => `Omša sa skončila o ${k} a trvala ${d}. O koľkej sa začala?` },
];

export const eura = (centy) => `${Math.floor(centy / 100)},${String(centy % 100).padStart(2, '0')} €`;
export const cas = (min) => { const m = ((min % 1440) + 1440) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
const trvanie = (min) => [Math.floor(min / 60) ? `${Math.floor(min / 60)} h` : '', min % 60 ? `${min % 60} min` : ''].filter(Boolean).join(' ');

// vstup → centy / minúty (null ak sa nedá prečítať)
export function naCenty(t) {
  const s = String(t ?? '').replace(/[\s€]/g, '').replace('.', ',');
  if (!/\d/.test(s) || !/^\d*(,\d{0,2})?$/.test(s)) return null; // aj „,50“ a „5,“
  const [e, c = ''] = s.split(',');
  return parseInt(e || '0', 10) * 100 + parseInt(c.padEnd(2, '0'), 10);
}
export function naMinuty(t) {
  const s = String(t ?? '').replace(/\s/g, '').replace('.', ':');
  let h, m;
  if (/^\d{1,2}:\d{2}$/.test(s)) [h, m] = s.split(':').map(Number);
  else if (/^\d{3,4}$/.test(s)) { h = Math.floor(+s / 100); m = +s % 100; }
  else if (/^\d{1,2}$/.test(s)) { h = +s; m = 0; }
  else return null;
  return h < 24 && m < 60 ? h * 60 + m : null;
}
/** Čas dňa: 4:45 je iba iný zápis 16:45, ručičkové hodiny ukazujú to isté (testovanie 27. 12.). Naopak nie: 19:15 nie je 7:15 ráno.
 *  Polnoc je 0:00, 24:00 aj 12:00. */
export function casSedi(vstup, spravne) {
  const m = naMinuty(String(vstup ?? '').replace(/^\s*24(?=\D|\d\d|$)/, '0')), s = ((spravne % 1440) + 1440) % 1440;
  return m !== null && (m === s || (s >= 13 * 60 && m === s - 720) || (s < 60 && m === s + 720));
}

// Výdavok v rodinnej appke: najskôr málo vecí, potom pribúdajú (spätná väzba 19. 12.). [krok ceny v centoch, počet položiek, z toho kusov]
const VYDAVOK = [[100, 1, 0], [100, 2, 0], [10, 1, 0], [50, 2, 0], [10, 2, 0], [1, 2, 0], [10, 3, 0], [10, 2, 1], [1, 3, 0], [1, 3, 1]];

function vydavok(r, [krok, pocet, kusov]) {
  const polozky = [];
  const tovar = r.zamiesaj(TOVAR), kusy = r.zamiesaj(KUSY);
  for (let i = 0; i < pocet; i++) {
    if (i >= pocet - kusov) {
      const [mn24, mn5, od, po] = kusy[pocet - 1 - i];
      const ks = r.cislo(3, 8), cena = r.cislo(od, po);
      polozky.push({ text: `${ks} ${ks <= 4 ? mn24 : mn5} po ${eura(cena)}`, spolu: ks * cena });
    } else {
      const [mn, od, po] = tovar[i];
      const cena = Math.max(krok, Math.round(r.cislo(od, po) / krok) * krok);
      polozky.push({ text: `${mn} za ${eura(cena)}`, spolu: cena });
    }
  }
  const sucet = polozky.reduce((a, p) => a + p.spolu, 0);
  const bankovka = [500, 1000, 2000, 5000].find((b) => b > sucet) ?? 10000;
  const vratia = bankovka - sucet;
  const zoznam = polozky.map((p) => p.text);
  const textZoznam = zoznam.length > 1 ? `${zoznam.slice(0, -1).join(', ')} a ${zoznam.at(-1)}` : zoznam[0];
  return {
    zadanie: `V obchode kúpiš ${textZoznam}. Platíš ${eura(bankovka)}. Koľko ti vrátia?`,
    odpoved: vratia,
    odpovedText: eura(vratia).replace('\u00a0€', ''),
    napoveda: `Najprv sčítaj, koľko stojí celý nákup${kusov ? ' (kusy vynásob cenou)' : ''}. Potom to odčítaj od ${eura(bankovka)}.`,
    vysvetlenie: `Nákup stojí ${eura(sucet)}, ${eura(bankovka)} − ${eura(sucet)} = ${eura(vratia)}.`,
    data: { druh: 'peniaze', polozky: polozky.map((p) => p.spolu), bankovka },
    extra: ',',
  };
}

// [názov v akuzatíve, cena od, cena do] v Kč
export const TOVAR_CS = [
  ['chléb', 35, 70], ['mléko', 20, 35], ['máslo', 40, 75], ['jogurt', 10, 25], ['sýr', 40, 100],
  ['kávu', 90, 180], ['cukr', 20, 40], ['jablka', 30, 60], ['šunku', 50, 110], ['vejce', 40, 80],
];
// Tovar pre „Koľko zaplatíš spolu“ (slovensky a anglicky; po česky TOVAR_CS). [názov, cena od, cena do] v centoch
const TOVAR_SPOLU = {
  sk: [['chlieb', 120, 260], ['mlieko', 59, 129], ['maslo', 149, 289], ['jogurt', 35, 89], ['syr', 189, 399],
    ['kávu', 349, 699], ['cukor', 79, 139], ['jablká', 99, 249], ['šunku', 199, 459], ['vajcia', 179, 329]],
};

// [name, price from, price to] in cents
export const TOVAR_EN = [
  ['bread', 120, 260], ['milk', 59, 129], ['butter', 149, 289], ['a yoghurt', 35, 89], ['cheese', 189, 399],
  ['coffee', 349, 699], ['sugar', 79, 139], ['apples', 99, 249], ['ham', 199, 459], ['eggs', 179, 329],
];
const eur = (c) => `€${(c / 100).toFixed(2)}`;
TOVAR_SPOLU.en = TOVAR_EN;

const KUSY_EN = [['rolls', 9, 19], ['buns', 12, 25], ['bananas', 20, 45], ['oranges', 30, 69]];
/** Výdavok po anglicky (v eurách) podľa tej istej tabuľky úrovní ako slovenský. */
const vydavokEn = (tabulka) => (r, u) => {
  const [krok, pocet, kusov] = tabulka[u - 1];
  const tovar = r.zamiesaj(TOVAR_EN), kusy = r.zamiesaj(KUSY_EN);
  const polozky = [];
  for (let i = 0; i < pocet; i++) {
    if (i >= pocet - kusov) {
      const [nazov, od, po] = kusy[pocet - 1 - i];
      const ks = r.cislo(3, 8), cena = r.cislo(od, po);
      polozky.push({ text: `${ks} ${nazov} at ${eur(cena)} each`, spolu: ks * cena });
    } else {
      const [nazov, od, po] = tovar[i];
      const cena = Math.round(r.cislo(od, po) / krok) * krok || krok;
      polozky.push({ text: `${nazov} for ${eur(cena)}`, spolu: cena });
    }
  }
  const sucet = polozky.reduce((a, p) => a + p.spolu, 0);
  const bankovka = [500, 1000, 2000, 5000].find((b) => b > sucet) ?? 10000;
  const vratia = bankovka - sucet;
  const texty = polozky.map((p) => p.text);
  const zoznam = texty.length > 1 ? `${texty.slice(0, -1).join(', ')} and ${texty.at(-1)}` : texty[0];
  return {
    zadanie: `In the shop you buy ${zoznam}. You pay ${eur(bankovka)}. How much change do you get?`,
    odpoved: vratia,
    odpovedText: (vratia / 100).toFixed(2),
    napoveda: `First add up what the whole shopping costs${kusov ? ' (multiply the pieces by their price)' : ''}. Then take it away from ${eur(bankovka)}.`,
    vysvetlenie: `The shopping costs ${eur(sucet)}, ${eur(bankovka)} − ${eur(sucet)} = ${eur(vratia)}.`,
    data: { druh: 'peniaze', polozky: polozky.map((p) => p.spolu), bankovka },
    extra: '.',
  };
};

/* ---------- Iné úlohy s peniazmi ---------- */

// [ceny v centoch / korunách]; „kusy“: [1. tvar, 2–4 tvar, 5+ tvar, „Jeden/Jedna“, cena od, cena do]
const SLOVA = {
  sk: {
    kusy: [['rožok', 'rožky', 'rožkov', 'Jeden', 'jeden', 15, 30], ['žemľa', 'žemle', 'žemlí', 'Jedna', 'jedna', 20, 40],
      ['banán', 'banány', 'banánov', 'Jeden', 'jeden', 20, 45], ['pomaranč', 'pomaranče', 'pomarančov', 'Jeden', 'jeden', 30, 70],
      ['jogurt', 'jogurty', 'jogurtov', 'Jeden', 'jeden', 35, 90]],
    zlava: [['Káva', 450, 900], ['Syr', 250, 450], ['Šunka', 250, 500], ['Maslo', 200, 320], ['Čokoláda', 150, 350], ['Knižka', 900, 2000], ['Tričko', 900, 2500],
      ['Deka', 1500, 3500], ['Hrniec', 1800, 4500], ['Lampa', 1800, 4500], ['Sveter', 2500, 5500], ['Topánky', 3500, 8000]],
    stitok: { spolu: 'Spolu:', chyba: 'Chýba:', kus: 'Kusov:', jeden: 'Jeden:', zlava: 'Cena:', rozdel: 'Každý:', sporenie: 'Týždňov:' },
  },
  cs: {
    kusy: [['rohlík', 'rohlíky', 'rohlíků', 'Jeden', 'jeden', 3, 5], ['houska', 'housky', 'housek', 'Jedna', 'jedna', 4, 7],
      ['banán', 'banány', 'banánů', 'Jeden', 'jeden', 5, 12], ['pomeranč', 'pomeranče', 'pomerančů', 'Jeden', 'jeden', 8, 16],
      ['jogurt', 'jogurty', 'jogurtů', 'Jeden', 'jeden', 10, 25]],
    zlava: [['Káva', 120, 250], ['Sýr', 60, 140], ['Šunka', 60, 150], ['Máslo', 50, 90], ['Čokoláda', 40, 90], ['Knížka', 200, 450], ['Tričko', 200, 500],
      ['Deka', 400, 900], ['Hrnec', 450, 1100], ['Lampa', 400, 1000], ['Svetr', 600, 1400], ['Boty', 900, 2000]],
    stitok: { spolu: 'Dohromady:', chyba: 'Chybí:', kus: 'Kusů:', jeden: 'Jeden:', zlava: 'Cena:', rozdel: 'Každý:', sporenie: 'Týdnů:' },
  },
  en: {
    kusy: [['roll', 'rolls', 'rolls', 'One', 'one', 15, 30], ['bun', 'buns', 'buns', 'One', 'one', 20, 40],
      ['banana', 'bananas', 'bananas', 'One', 'one', 20, 45], ['orange', 'oranges', 'oranges', 'One', 'one', 30, 70],
      ['yoghurt', 'yoghurts', 'yoghurts', 'One', 'one', 35, 90]],
    zlava: [['Coffee', 450, 900], ['Cheese', 250, 450], ['Ham', 250, 500], ['Butter', 200, 320], ['Chocolate', 150, 350], ['Book', 900, 2000], ['T-shirt', 900, 2500],
      ['Blanket', 1500, 3500], ['Cooking pot', 1800, 4500], ['Lamp', 1800, 4500], ['Sweater', 2500, 5500], ['Shoes', 3500, 8000]],
    stitok: { spolu: 'Total:', chyba: 'Missing:', kus: 'Pieces:', jeden: 'One:', zlava: 'Price:', rozdel: 'Each:', sporenie: 'Weeks:' },
  },
};
export const DRUHY_PENAZI = (u) => (u <= 2 ? ['peniaze', 'spolu', 'chyba']
  : u <= 4 ? ['peniaze', 'spolu', 'chyba', 'kus'] : ['peniaze', 'chyba', 'kus', 'jeden', 'zlava', 'rozdel', 'sporenie']);

const POCTY = ['kus', 'sporenie']; // odpoveď je počet, nie suma

/** Jedna z ďalších úloh s peniazmi. Sumy sa počítajú v centoch (po česky v korunách). */
function inaUloha(r, u, j, druh) {
  const kc = j === 'cs';
  const S = SLOVA[j];
  const jednotka = kc ? 1 : 100; // 1 Kč alebo 1 € v drobných
  const krok = kc ? (u <= 2 ? 10 : u <= 5 ? 5 : 1) : [100, 100, 50, 10, 10, 5, 1, 1, 1, 1][u - 1];
  const nahodne = (od, po, k = krok) => Math.max(k, Math.round(r.cislo(od, po) / k) * k);
  const m = (x) => (kc ? `${x} Kč` : j === 'en' ? eur(x) : eura(x));
  let zadanie, vysledok, napoveda, vysvetlenie;
  if (druh === 'spolu') {
    const tovar = r.zamiesaj(kc ? TOVAR_CS : TOVAR_SPOLU[j]);
    const pocet = u <= 2 ? 2 : u <= 6 ? 3 : 4;
    const polozky = tovar.slice(0, pocet).map(([nazov, od, po]) => ({ nazov, cena: nahodne(od, po) }));
    vysledok = polozky.reduce((a, p) => a + p.cena, 0);
    const texty = polozky.map((p) => (j === 'en' ? `${p.nazov} for ${m(p.cena)}` : `${p.nazov} za ${m(p.cena)}`));
    const a = j === 'en' ? ' and ' : ' a ';
    const zoznam = `${texty.slice(0, -1).join(', ')}${a}${texty.at(-1)}`;
    zadanie = { sk: `V obchode kúpiš ${zoznam}. Koľko zaplatíš spolu?`, cs: `V obchodě koupíš ${zoznam}. Kolik zaplatíš dohromady?`,
      en: `In the shop you buy ${zoznam}. How much do you pay altogether?` }[j];
    napoveda = { sk: 'Sčítaj ceny jednu po druhej.', cs: 'Sečti ceny jednu po druhé.', en: 'Add the prices one after another.' }[j];
    vysvetlenie = `${polozky.map((p) => m(p.cena)).join(' + ')} = ${m(vysledok)}.`;
  } else if (druh === 'chyba') {
    const nakup = kc ? nahodne(40 + u * 20, 150 + u * 80) : nahodne(300 + u * 100, 1000 + u * 500);
    const chyba = nahodne(jednotka * (kc ? 5 : 1), Math.max(jednotka * (kc ? 20 : 2), Math.round(nakup / 3)));
    const mas = nakup - chyba;
    vysledok = chyba;
    zadanie = { sk: `Nákup stojí ${m(nakup)}. V peňaženke máš ${m(mas)}. Koľko ti chýba?`, cs: `Nákup stojí ${m(nakup)}. V peněžence máš ${m(mas)}. Kolik ti chybí?`,
      en: `Your shopping costs ${m(nakup)}. You have ${m(mas)} in your purse. How much more do you need?` }[j];
    napoveda = { sk: 'Od ceny nákupu odčítaj to, čo už máš.', cs: 'Od ceny nákupu odečti to, co už máš.', en: 'Take away what you have from the price.' }[j];
    vysvetlenie = `${m(nakup)} − ${m(mas)} = ${m(chyba)}.`;
  } else if (druh === 'kus' || druh === 'jeden') {
    const [sg, mn24, mn5, Jeden, jeden, od, po] = r.vyber(S.kusy);
    const cena = kc ? r.cislo(od, po) : Math.max(5, Math.round(r.cislo(od, po) / (u <= 6 ? 5 : 1)) * (u <= 6 ? 5 : 1));
    const n = druh === 'kus' ? r.cislo(3, u <= 4 ? 6 : 12) : r.cislo(2, u <= 6 ? 6 : 9);
    const spolu = n * cena;
    const tvar = n <= 4 ? mn24 : mn5;
    if (druh === 'kus') {
      vysledok = n;
      zadanie = { sk: `${Jeden} ${sg} stojí ${m(cena)}. Koľko ${mn5} kúpiš za ${m(spolu)}?`, cs: `${Jeden} ${sg} stojí ${m(cena)}. Kolik ${mn5} koupíš za ${m(spolu)}?`,
        en: `${Jeden} ${sg} costs ${m(cena)}. How many ${mn5} can you buy for ${m(spolu)}?` }[j];
      napoveda = { sk: 'Skús, koľkokrát sa cena jedného zmestí do sumy.', cs: 'Zkus, kolikrát se cena jednoho vejde do částky.', en: 'How many times does the price of one go into the amount?' }[j];
      vysvetlenie = `${n} × ${m(cena)} = ${m(spolu)}.`;
    } else {
      vysledok = cena;
      zadanie = { sk: `${n} ${tvar} ${n <= 4 ? 'stoja' : 'stojí'} ${m(spolu)}. Koľko stojí ${jeden} ${sg}?`, cs: `${n} ${tvar} stojí ${m(spolu)}. Kolik stojí ${jeden} ${sg}?`,
        en: `${n} ${tvar} cost ${m(spolu)}. How much is ${jeden} ${sg}?` }[j];
      napoveda = { sk: `Sumu rozdeľ na ${n} rovnakých častí.`, cs: `Částku rozděl na ${n} stejných částí.`, en: `Split the amount into ${n} equal parts.` }[j];
      vysvetlenie = `${m(spolu)} ÷ ${n} = ${m(cena)}.`;
    }
  } else if (druh === 'zlava') {
    const [nazov, od, po] = r.vyber(S.zlava); // ceny ako v obchode: mlieko za 5,50 € by bolo na smiech
    const percento = u >= 8 ? r.vyber([10, 20, 50]) : 0;
    const povodna = percento ? nahodne(od, po, kc ? 10 : 50) : nahodne(od, po);
    const zlava = percento ? (povodna * percento) / 100 : Math.min(povodna - krok, nahodne(Math.round(povodna / 10), Math.round(povodna * .4)));
    vysledok = povodna - zlava;
    const lacnejsie = percento ? (j === 'en' ? `${percento}% cheaper` : `o ${percento} % ${kc ? 'levněji' : 'lacnejšie'}`)
      : (j === 'en' ? `${m(zlava)} cheaper` : `o ${m(zlava)} ${kc ? 'levněji' : 'lacnejšie'}`);
    zadanie = { sk: `${nazov}: bežná cena ${m(povodna)}, dnes ${lacnejsie}. Koľko zaplatíš?`, cs: `${nazov}: běžná cena ${m(povodna)}, dnes ${lacnejsie}. Kolik zaplatíš?`,
      en: `${nazov}: usual price ${m(povodna)}, today ${lacnejsie}. How much do you pay?` }[j];
    napoveda = percento
      ? { sk: `${percento} % je ${percento === 50 ? 'polovica' : percento === 10 ? 'desatina' : 'pätina'} ceny.`, cs: `${percento} % je ${percento === 50 ? 'polovina' : percento === 10 ? 'desetina' : 'pětina'} ceny.`,
        en: `${percento}% is ${percento === 50 ? 'half' : percento === 10 ? 'a tenth' : 'a fifth'} of the price.` }[j]
      : { sk: 'Od bežnej ceny odčítaj zľavu.', cs: 'Od běžné ceny odečti slevu.', en: 'Take the discount away from the usual price.' }[j];
    vysvetlenie = `${m(povodna)} − ${m(zlava)} = ${m(vysledok)}.`;
  } else if (druh === 'rozdel') {
    const n = r.cislo(2, 4);
    const kazdy = kc ? r.cislo(4, 25) * 10 : nahodne(150 + u * 50, 300 + u * 200);
    const ucet = n * kazdy;
    vysledok = kazdy;
    zadanie = { sk: `Účet v kaviarni je ${m(ucet)}. Rozdelíte ho rovnako medzi ${n} ľudí. Koľko zaplatí každý?`, cs: `Účet v kavárně je ${m(ucet)}. Rozdělíte ho stejně mezi ${n} lidi. Kolik zaplatí každý?`,
      en: `The café bill is ${m(ucet)}. ${n} people share it equally. How much does each person pay?` }[j];
    napoveda = { sk: `Sumu rozdeľ na ${n} rovnakých častí.`, cs: `Částku rozděl na ${n} stejných částí.`, en: `Split the amount into ${n} equal parts.` }[j];
    vysvetlenie = `${m(ucet)} ÷ ${n} = ${m(kazdy)}.`;
  } else { // sporenie
    // od úrovne 7 nie celé eurá (2,50 €, 7,50 €…), od 9 väčšie: „po 2 €, koľko týždňov do 12 €“ by tam bolo na smiech
    const tyzdne = u <= 6 ? r.cislo(4, 10) : r.cislo(6, u <= 8 ? 12 : 18);
    const tyzdenne = u <= 6 ? r.cislo(2, 10) * (kc ? 10 : 100) : (2 * r.cislo(u <= 8 ? 2 : 6, u <= 8 ? 9 : 19) + 1) * (kc ? 5 : 50);
    const ciel = tyzdne * tyzdenne;
    vysledok = tyzdne;
    zadanie = { sk: `Každý týždeň odložíš ${m(tyzdenne)}. Za koľko týždňov našetríš ${m(ciel)}?`, cs: `Každý týden odložíš ${m(tyzdenne)}. Za kolik týdnů našetříš ${m(ciel)}?`,
      en: `You put aside ${m(tyzdenne)} every week. After how many weeks do you have ${m(ciel)}?` }[j];
    napoveda = { sk: 'Koľkokrát sa týždenná suma zmestí do cieľa?', cs: 'Kolikrát se týdenní částka vejde do cíle?', en: 'How many times does the weekly amount fit into the goal?' }[j];
    vysvetlenie = `${tyzdne} × ${m(tyzdenne)} = ${m(ciel)}.`;
  }
  const pocet = POCTY.includes(druh);
  const centy = kc ? vysledok * 100 : vysledok; // odpoveď v stotinách, ako pri výdavku
  return {
    zadanie,
    odpoved: pocet ? vysledok : centy,
    odpovedText: pocet ? String(vysledok) : kc ? String(vysledok) : (vysledok / 100).toFixed(2).replace('.', j === 'en' ? '.' : ','),
    napoveda,
    vysvetlenie,
    data: { druh, stitok: S.stitok[druh], mena: pocet ? '' : kc ? 'Kč' : '€' },
    extra: pocet || kc ? null : j === 'en' ? '.' : ',',
  };
}

// [krok v minútach, trvanie od, trvanie do, prechod cez celú hodinu, ako často sa počíta dozadu]
const CAS = [
  [60, 60, 240, false, 0], [30, 30, 180, false, 0], [15, 45, 210, false, 0], [5, 35, 180, true, 0], [5, 90, 300, true, 0],
  [1, 25, 120, true, 0], [1, 100, 290, true, 0], [1, 120, 360, true, 0.3], [1, 150, 480, true, 0.6], [1, 240, 600, true, 1],
];
function casUloha(r, u) {
  const [krok, od, po, cezHodinu, podielDozadu] = CAS[u - 1];
  let dlzka = r.cislo(od / krok, po / krok) * krok;
  // Koniec ostáva v ten istý deň.
  const zaciatok = r.cislo(Math.ceil(6 * 60 / krok), Math.floor(Math.min(18 * 60, 23 * 60 - dlzka) / krok)) * krok;
  if (cezHodinu && (zaciatok % 60) + (dlzka % 60) < 60) {
    const doplnok = 60 - (zaciatok % 60);
    dlzka = Math.floor(dlzka / 60) * 60 + Math.ceil(doplnok / krok) * krok;
    if (dlzka < od) dlzka += 60;
    if (dlzka > po) dlzka -= 60;
  }
  const udalost = r.vyber(UDALOSTI.filter(x => x.max >= dlzka));
  const dozadu = podielDozadu > 0 && r.dalsie() < podielDozadu;
  if (dozadu) {
    const prichod = zaciatok + dlzka;
    return {
      zadanie: udalost.dozadu(cas(prichod), trvanie(dlzka)),
      odpoved: zaciatok, odpovedText: cas(zaciatok),
      napoveda: `Odpočítaj od ${cas(prichod)} najprv hodiny, potom minúty.`,
      vysvetlenie: `${cas(prichod)} − ${trvanie(dlzka)} = ${cas(zaciatok)}.`,
      data: { druh: 'cas', zaciatok: prichod, dlzka: -dlzka }, extra: ':',
    };
  }
  const koniec = zaciatok + dlzka;
  return {
    zadanie: udalost.dopredu(cas(zaciatok), trvanie(dlzka)),
    odpoved: koniec, odpovedText: cas(koniec),
    napoveda: `Pripočítaj k ${cas(zaciatok)} najprv hodiny, potom minúty. Hodina má 60 minút.`,
    vysvetlenie: `${cas(zaciatok)} + ${trvanie(dlzka)} = ${cas(koniec)}.`,
    data: { druh: 'cas', zaciatok, dlzka }, extra: ':',
  };
}

/** Typ s vlastnou tabuľkou výdavku. `mena` = výdavok v inej mene ({ cs: funkcia }, koruny má iba Solmeo), inak v eurách po slovensky alebo anglicky. */
export const kazdodennePocty = (tabulka, mena = {}, vydavky = { en: vydavokEn(tabulka), ...mena }) => ({
  id: 'kazdodenne',
  nazov: 'Každodenné počty',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    if (rng.dalsie() >= 0.5) return casUloha(rng, u);
    const vEurach = vydavok(rng, tabulka[u - 1]);
    const j = ['cs', 'en'].includes(kontext?.jazyk) ? kontext.jazyk : 'sk';
    const druh = rng.vyber(DRUHY_PENAZI(u));
    if (druh !== 'peniaze') return inaUloha(rng, u, j, druh);
    return vydavky[j] ? vydavky[j](rng, u) : vEurach;
  },

  over(uloha, vstup) {
    const { druh } = uloha.data;
    if (druh === 'cas') return casSedi(vstup, uloha.odpoved);
    if (POCTY.includes(druh)) return Number(String(vstup).replace(/\s/g, '')) === uloha.odpoved;
    return naCenty(vstup) === uloha.odpoved;
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { druh, stitok = druh === 'cas' ? 'Čas:' : 'Vrátia:', mena: znak = druh === 'cas' ? '' : '€' } = uloha.data;
    return zobrazCiselnuUlohu(kontajner, {
      popis: uloha.zadanie,
      zadanieHtml: `<span class="vyraz">${stitok}</span> ${POLICKO}${znak ? `<span class="vyraz">${znak}</span>` : ''}`,
      extra: uloha.extra,
      maxZnakov: druh === 'cas' ? 5 : POCTY.includes(druh) ? 3 : 6,
    }, priOdpovedi);
  },
});

export default kazdodennePocty(VYDAVOK);
