// Testy generátorov úloh. Spúšťa sa: node app/testy/spusti.mjs
// Naraz po častiach (rýchlejšie): node app/testy/spusti.mjs 1/4 (až 4/4). Generátory skúša prvá časť, dlhé skúšky dávok sa rozdelia medzi všetky.
// Bez knižníc. Každá správna odpoveď sa overuje NEZÁVISLE od generátora.
import { vytvorRng, formatuj, naCislo } from '../js/rng.js';
import priklady from '../js/typy/priklady.js';
import postupnosti from '../js/typy/postupnosti.js';
import bludisko, { najdiCestu, susedia, strom, zaPrstom, stupnePriblizenia } from '../js/typy/bludisko.js';
import { davkaDna, TYPY, ulohaDna, extraUloha, poradieExtra, koloTypu, cisloDna, ZACIATOCNE_UROVNE, ZACIATOK_V16, PEVNE, STRIEDANE, DLHE, POCET_V16,
  ZACIATOK_V18, PEVNE_V18, SKUPINY_V18, KOLOTOC, TVORIVE, DLHE_V18, NAJVIAC_ULOH, VYRADENE, noveDna, ZACIATOK_V118, ZACIATOK_V125, otacanie, PODOBNE } from '../js/davka.js';
import { nedavneUlohy, pridajVidenu, odtlacok, DNI_BEZ_OPAKOVANIA } from '../js/opakovanie.js';
import hodiny, { casText } from '../js/typy/hodiny.js';
import vahy from '../js/typy/vahy.js';
import pexeso from '../js/typy/pexeso.js';
import prislovia from '../js/typy/prislovia.js';
import { PRISLOVIA } from '../js/data/prislovia.js';
import pamat from '../js/typy/pamat.js';
import znamienka, { vsetkyKombinacie } from '../js/typy/znamienka.js';
import pyramida, { postavPyramidu, daSaPoKrokoch } from '../js/typy/pyramida.js';
import kazdodenne, { cas, casSedi, naCenty, naMinuty } from '../js/typy/kazdodenne.js';
import tvary from '../js/typy/tvary.js';

const [CAST, CASTI] = (process.argv[2] || '1/1').split('/').map(Number);
if (!(CAST >= 1 && CAST <= CASTI)) throw new Error('časť píš ako 1/4');
const SEEDOV = CAST === 1 ? 300 : 0;
let krok = 0;
const moja = () => krok++ % CASTI === CAST - 1; // každú položku dlhej skúšky urobí práve jedna časť
let chyb = 0, kontrol = 0;
const chyby = [];
function over(podmienka, popis) {
  kontrol++;
  if (!podmienka) { chyb++; if (chyby.length < 25) chyby.push(popis); }
}
const seedy = (typ, u) => Array.from({ length: SEEDOV }, (_, i) => `test|${typ}|${u}|${i}`);
const celeNezaporne = (x) => Number.isInteger(x) && x >= 0;

// ---------- Spoločné ----------
for (const [id, typ] of Object.entries(TYPY)) {
  over(typ.id === id, `${id}: id sedí s kľúčom`);
  over(typ.urovne === 10, `${id}: 10 úrovní`);
  for (let u = 1; u <= 10; u++) {
    const a = JSON.stringify(typ.vytvor(vytvorRng(`det|${u}`), u));
    const b = JSON.stringify(typ.vytvor(vytvorRng(`det|${u}`), u));
    over(a === b, `${id} u${u}: determinizmus`);
  }
}

// ---------- Príklady ----------
// Nezávislý výpočet: parsuje text zadania, nie dáta generátora.
function vypocitajZadanie(text) {
  const t = text.replace(/[ \s]/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  if (!/^[\d+\-*/]+$/.test(t)) return NaN;
  const tokeny = t.match(/\d+|[+\-*/]/g);
  // najprv * a /, potom + a −
  const st = [Number(tokeny[0])]; const ops = [];
  for (let i = 1; i < tokeny.length; i += 2) {
    const op = tokeny[i], n = Number(tokeny[i + 1]);
    if (op === '*') st.push(st.pop() * n);
    else if (op === '/') st.push(st.pop() / n);
    else { ops.push(op); st.push(n); }
  }
  let v = st[0];
  ops.forEach((op, i) => { v = op === '+' ? v + st[i + 1] : v - st[i + 1]; });
  return v;
}
const ROZSAH = { 1: 81, 2: 999, 3: 999, 4: 873, 5: 333, 6: 540, 7: 931, 8: 3501, 9: 7031, 10: 2162 };
for (let u = 1; u <= 10; u++) {
  for (const s of seedy('pr', u)) {
    const ul = priklady.vytvor(vytvorRng(s), u);
    const nez = vypocitajZadanie(ul.zadanie);
    const p = `priklady u${u} ${s} „${ul.zadanie}“`;
    over(nez === ul.odpoved, `${p}: odpoveď ${ul.odpoved} ≠ nezávislý výpočet ${nez}`);
    over(celeNezaporne(ul.odpoved) && ul.odpoved > 0, `${p}: výsledok kladné celé číslo`);
    over(ul.odpoved <= ROZSAH[u], `${p}: výsledok ${ul.odpoved} v rozsahu úrovne (≤ ${ROZSAH[u]})`);
    over(priklady.over(ul, String(ul.odpoved)), `${p}: over(správna)`);
    over(priklady.over(ul, ' 0' + ul.odpoved + ' '), `${p}: over toleruje medzery a nulu`);
    over(!priklady.over(ul, String(ul.odpoved + 1)), `${p}: over(zlá) = false`);
    over(typeof ul.napoveda === 'string' && ul.napoveda.length > 10, `${p}: nápoveda`);
    over(!/NaN|undefined/.test(ul.zadanie + ul.napoveda + ul.vysvetlenie), `${p}: texty bez NaN/undefined`);
    const { op, a, b } = ul.data;
    if (op === '÷') over(a % b === 0, `${p}: delenie bez zvyšku`);
    if (u === 5) over(a >= 100 && a <= 999, `${p}: u5 delenec trojciferný`);
    if (u === 9) over(a >= 10 && b >= 10, `${p}: u9 dvojciferné × dvojciferné`);
  }
}

// ---------- Postupnosti ----------
// Bežné pravidlá, ktoré by mohol človek „vidieť“. Ak niektoré sedí na všetkých ukázaných
// číslach, musí predpovedať rovnaké pokračovanie — inak je úloha dvojznačná.
const dif = (t) => t.slice(1).map((x, i) => x - t[i]);
const PRAVIDLA = {
  aritmeticke: (t) => { const d = dif(t); return d.every(x => x === d[0]) ? t.at(-1) + d[0] : null; },
  geometricke: (t) => {
    if (t.some(x => x === 0)) return null;
    const r = t[1] / t[0];
    if (!t.every((x, i) => i === 0 || x === t[i - 1] * r)) return null;
    const n = t.at(-1) * r; return Number.isInteger(n) ? n : null;
  },
  kvadraticke: (t) => { const d = dif(t), d2 = dif(d); return d2.every(x => x === d2[0]) ? t.at(-1) + d.at(-1) + d2[0] : null; },
  striedaveRozdiely: (t) => { const d = dif(t); return d.every((x, i) => i < 2 || x === d[i - 2]) ? t.at(-1) + d.at(-2) : null; },
  zapletene: (t) => {
    if (t.length < 5) return null;
    const ok = t.every((x, i) => i < 4 || x - t[i - 2] === t[i - 2] - t[i - 4]);
    return ok ? t.at(-2) + (t.at(-2) - t.at(-4)) : null;
  },
  geometrickeRozdiely: (t) => { const d = dif(t); if (d[0] === 0) return null; const q = d[1] / d[0]; return Number.isInteger(q) && d.every((x, i) => i === 0 || x === q * d[i - 1]) ? t.at(-1) + q * d.at(-1) : null; },
  fibonacci: (t) => t.every((x, i) => i < 2 || x === t[i - 1] + t[i - 2]) ? t.at(-1) + t.at(-2) : null,
};
for (let u = 1; u <= 10; u++) {
  for (const s of seedy('po', u)) {
    const ul = postupnosti.vytvor(vytvorRng(s), u);
    const t = ul.data.cleny;
    const p = `postupnosti u${u} ${s} [${t.join(', ')}] → ${ul.odpoved}`;
    over(t.length === 5 || t.length === 6, `${p}: počet ukázaných`);
    over(t.every(celeNezaporne) && celeNezaporne(ul.odpoved), `${p}: celé nezáporné čísla`);
    over(Math.max(...t, ul.odpoved) <= 6000, `${p}: rozumná veľkosť čísel`);
    over(new Set([...t, ul.odpoved]).size === t.length + 1, `${p}: bez opakujúcich sa čísel (vrátane odpovede)`);
    let sediace = 0;
    for (const [meno, f] of Object.entries(PRAVIDLA)) {
      const n = f(t);
      if (n === null) continue;
      sediace++;
      over(n === ul.odpoved, `${p}: DVOJZNAČNÉ — pravidlo „${meno}“ dáva ${n}`);
    }
    over(sediace >= 1, `${p}: aspoň jedno bežné pravidlo opisuje postupnosť`);
    over(postupnosti.over(ul, String(ul.odpoved)) && !postupnosti.over(ul, String(ul.odpoved + 1)), `${p}: over`);
    over(!/NaN|undefined/.test(ul.zadanie + ul.napoveda + ul.vysvetlenie), `${p}: texty`);
  }
}

// ---------- Bludisko ----------
const VELKOST = [12, 14, 16, 18, 20, 22, 24, 26, 28, 30];
for (let u = 1; u <= 10; u++) {
  for (const s of seedy('bl', u).slice(0, 120)) {
    const ul = bludisko.vytvor(vytvorRng(s), u);
    const { n, bl, cesta } = ul.data;
    const p = `bludisko u${u} ${s}`;
    over(n === VELKOST[u - 1], `${p}: veľkosť`);
    // symetria stien a počet priechodov = n²−1 (strom)
    let hran = 0, sym = true;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      for (const [a, b] of susedia(bl, x, y)) {
        hran++;
        if (!susedia(bl, a, b).some(([c, d]) => c === x && d === y)) sym = false;
      }
    }
    over(sym, `${p}: steny symetrické`);
    over(hran / 2 === n * n - 1, `${p}: strom (práve jedna cesta medzi políčkami)`);
    // súvislosť: z (0,0) dosiahnem všetky políčka
    const videne = new Set(['0,0']); const rad = [[0, 0]];
    while (rad.length) { const [x, y] = rad.pop(); for (const [a, b] of susedia(bl, x, y)) { const k = `${a},${b}`; if (!videne.has(k)) { videne.add(k); rad.push([a, b]); } } }
    over(videne.size === n * n, `${p}: súvislé`);
    const nezavisla = najdiCestu(bl);
    over(JSON.stringify(nezavisla) === JSON.stringify(cesta), `${p}: uložená cesta je jediná cesta`);
    over(bludisko.over(ul, cesta), `${p}: over(správna cesta)`);
    over(!bludisko.over(ul, cesta.slice(0, -1)), `${p}: over(nedokončená) = false`);
    over(!bludisko.over(ul, [[0, 0], [n - 1, n - 1]]), `${p}: over(skok) = false`);
    over(cesta.length >= n, `${p}: cesta aspoň n políčok`);
  }
}
// Ťah prstom (1. 1. 2027, na telefóne vidno celé bludisko, políčka majú 11 až 29 px): presný prst prejde vždy, chvejúci sa (odchýlka bežne 5 px) v jednom ťahu takmer vždy.
for (let u = 1; u <= 10; u++) if (moja()) {
  const KOLKO = 60; let presne = 0, chvenie = 0, skok = 0;
  for (let s = 0; s < KOLKO; s++) {
    const { bl, cesta, n } = bludisko.vytvor(vytvorRng(`prst-${u}-${s}`), u).data, vetvy = strom(bl), ciel = n * n - 1, pole = 354 / n, r = vytvorRng(`chvenie-${u}-${s}`);
    const g = () => (r.dalsie() + r.dalsie() + r.dalsie() + r.dalsie() - 2) * 1.73, kraj = (h) => Math.max(-10, Math.min(10, h));
    for (const sila of [0, 1.5]) {
      let k = 0, dx = 0, dy = 0;
      for (let i = 1; i < cesta.length && k !== ciel; i++) for (let j = 1; j <= 2; j++) {
        dx = kraj(dx * .9 + g() * sila); dy = kraj(dy * .9 + g() * sila);
        const f = [0, 1].map((o) => cesta[i - 1][o] + (cesta[i][o] - cesta[i - 1][o]) * j / 2 + .5 + (o ? dy : dx) / pole), kam = zaPrstom(vetvy, k, f, Math.max(.9, 11 / pole));
        const od = najdiCestu(bl, [k % n, Math.floor(k / n)], [kam % n, Math.floor(kam / n)]).length - 1; if (od > 20) skok++;
        k = kam;
      }
      if (k === ciel) { if (sila) chvenie++; else presne++; }
    }
  }
  over(presne === KOLKO && chvenie >= KOLKO * .8 && skok === 0, `bludisko u${u}: ťah prstom prešiel ${presne} a pri chvení ${chvenie} z ${KOLKO}, skokov ${skok}`);
}
over([8, 11.5, 14.5, 20, 30].every((p) => { const s = stupnePriblizenia(p); return s[0] === p && s.length > 1 && s.at(-1) >= 36 && s.every((x, i) => !i || x >= s[i - 1] + 6); }), 'bludisko: aspoň jedno priblíženie na 36 px a viac');
over(bludisko.vysledok({ pomoci: 0 }) === 'prvy' && bludisko.vysledok({ pomoci: 1 }) === 'druhy' && bludisko.vysledok({ pomoci: 2 }) === 'ukazane', 'bludisko: výsledok podľa pomocí');

// ---------- Zapamätaj si ----------
const PAMAT_DLZKA = [4, 5, 6, 4, 7, 5, 8, 6, 9, 7];
for (let u = 1; u <= 10; u++) for (const sd of seedy('pa', u)) {
  const ul = pamat.vytvor(vytvorRng(sd), u); const p = `pamat u${u} ${sd}`;
  const { cisla, pospiatky } = ul.data;
  over(cisla.length === PAMAT_DLZKA[u - 1], `${p}: počet číslic`);
  over(cisla[0] !== 0 && cisla.every((c, i) => i === 0 || c !== cisla[i - 1]), `${p}: prvá nie je 0, susedné sa neopakujú`);
  const nez = (pospiatky ? [...cisla].reverse() : cisla).join('');
  over(nez === ul.odpoved && pamat.over(ul, nez) && !pamat.over(ul, nez.slice(1)), `${p}: odpoveď a over`);
  over(pospiatky === [4, 6, 8, 10].includes(u), `${p}: pospiatky podľa úrovne`);
}

// ---------- Znamienka ----------
// nezávislý výpočet cez eval s × → *, ÷ → / (štandardné poradie)
const evalOps = (c, o) => { const e = c.map((x, i) => (i ? ({ '+': '+', '−': '-', '×': '*', '÷': '/' })[o[i - 1]] : '') + x).join(''); return Function(`return (${e})`)(); };
const ltrOps = (c, o) => o.reduce((v, op, i) => ({ '+': v + c[i + 1], '−': v - c[i + 1], '×': v * c[i + 1], '÷': v / c[i + 1] })[op], c[0]);
for (let u = 1; u <= 10; u++) for (const sd of seedy('zn', u).slice(0, 150)) {
  const ul = znamienka.vytvor(vytvorRng(sd), u); const p = `znamienka u${u} ${sd} ${ul.zadanie}`;
  const { cisla, vysledok, pocet } = ul.data; const ops = ul.odpoved.split('');
  over(ops.length === pocet && pocet === (u <= 3 ? 1 : u <= 7 ? 2 : 3), `${p}: počet znamienok`);
  over(evalOps(cisla, ops) === vysledok && ltrOps(cisla, ops) === vysledok, `${p}: sedí aj zľava doprava aj s poradím`);
  over(Number.isInteger(vysledok) && vysledok >= 0, `${p}: výsledok celý nezáporný`);
  const ine = vsetkyKombinacie(pocet).filter(c => c.join('') !== ul.odpoved && (Math.abs(evalOps(cisla, c) - vysledok) < 1e-9 || Math.abs(ltrOps(cisla, c) - vysledok) < 1e-9));
  over(ine.length === 0, `${p}: DVOJZNAČNÉ — aj ${ine.map(c => c.join('')).join(', ')}`);
  over(znamienka.over(ul, ul.odpoved) && !znamienka.over(ul, ops.map(o => o === '+' ? '−' : '+').join('')), `${p}: over`);
  over(pocet > 1 || !/[+−×÷]/.test(ul.napoveda), `${p}: rada prezrádza riešenie (${ul.napoveda})`);
}
// Po chybe sa nič nedopĺňa za riešiteľa (2026-12-23).
over(!/uloha\.odpoved\[/.test((await import('node:fs')).readFileSync(new URL('../js/typy/znamienka.js', import.meta.url), 'utf8')), 'znamienka: po chybe sa nič nedopĺňa');

// ---------- Pyramída ----------
const PYR_ZAKLAD = [3, 3, 4, 4, 3, 4, 4, 5, 5, 5];
for (let u = 1; u <= 10; u++) for (const sd of seedy('py', u).slice(0, 150)) {
  const ul = pyramida.vytvor(vytvorRng(sd), u); const p = `pyramida u${u} ${sd}`;
  const { n, riadky, dane, ciel } = ul.data;
  over(n === PYR_ZAKLAD[u - 1], `${p}: veľkosť základu`);
  const nez = postavPyramidu(riadky[0]);
  over(JSON.stringify(nez) === JSON.stringify(riadky), `${p}: pyramída sedí (súčty)`);
  over(ul.odpoved === riadky[ciel[0]][ciel[1]], `${p}: odpoveď je hodnota cieľovej tehly`);
  over(!dane.some(([r, q]) => r === ciel[0] && q === ciel[1]), `${p}: cieľ nie je medzi danými`);
  // jednoznačnosť hrubou silou: iný základ (±1..3 v každej tehle) so zhodnými danými tehlami nesmie zmeniť cieľ
  if (n <= 4) {
    let ok = true; const zaklad = riadky[0];
    const posuny = [-3, -2, -1, 0, 1, 2, 3];
    const rek = (i, z) => {
      if (!ok) return;
      if (i === n) {
        const r2 = postavPyramidu(z);
        if (dane.every(([r, q]) => r2[r][q] === riadky[r][q]) && r2[ciel[0]][ciel[1]] !== ul.odpoved) ok = false;
        return;
      }
      for (const d of posuny) rek(i + 1, [...z, zaklad[i] + d]);
    };
    rek(0, []);
    over(ok, `${p}: jednoznačné (hrubá sila)`);
  }
  over(daSaPoKrokoch(ul.data.n, ul.data.dane, ul.data.ciel), `${p}: dá sa vypočítať krok po kroku`);
  over(pyramida.over(ul, String(ul.odpoved)) && !pyramida.over(ul, String(ul.odpoved + 1)), `${p}: over`);
}

// ---------- Každodenné počty ----------
// Správna odpoveď vypočítaná iba z textu zadania (v centoch, pri kusoch a týždňoch počet).
function peniazeZTextu(druh, t) {
  const s = [...t.matchAll(/(\d+),(\d\d)\u00a0€/g)].map((m) => Number(m[1]) * 100 + Number(m[2])), n = Number(t.match(/^(\d+) |medzi (\d+) /)?.slice(1).find(Boolean)), p = t.match(/o (\d+) % lacnejšie/);
  return { spolu: () => s.reduce((a, b) => a + b, 0), chyba: () => s[0] - s[1], kus: () => s[1] / s[0], sporenie: () => s[1] / s[0], jeden: () => s[0] / n, rozdel: () => s[0] / n, zlava: () => (p ? s[0] * (100 - Number(p[1])) / 100 : s[0] - s[1]) }[druh]();
}
const druhyPenazi = {};
for (let u = 1; u <= 10; u++) for (const sd of seedy('kd', u)) {
  const ul = kazdodenne.vytvor(vytvorRng(sd), u); const p = `kazdodenne u${u} ${sd} „${ul.zadanie}“`;
  over(!/NaN|undefined/.test(ul.zadanie + ul.napoveda + ul.vysvetlenie + ul.odpovedText), `${p}: texty`);
  if (ul.data.druh !== 'cas') (druhyPenazi[u] ??= {})[ul.data.druh] = (druhyPenazi[u][ul.data.druh] || 0) + 1;
  if (ul.data.druh === 'peniaze') {
    const sucet = ul.data.polozky.reduce((a, b) => a + b, 0);
    over(ul.odpoved === ul.data.bankovka - sucet && ul.odpoved > 0, `${p}: výdavok = bankovka − nákup`);
    // nezávisle aj z textu: všetky sumy „x,yy €“ v zadaní
    over(kazdodenne.over(ul, ul.odpovedText) && kazdodenne.over(ul, ul.odpovedText.replace(',', '.')), `${p}: over(správna)`);
    over(!kazdodenne.over(ul, String((ul.odpoved + 1) / 100).replace('.', ',')), `${p}: over(zlá)`);
    if (u <= 2) over(ul.odpoved % 100 === 0, `${p}: celé eurá`);
  } else if (ul.data.druh !== 'cas') {
    const spravne = peniazeZTextu(ul.data.druh, ul.zadanie), pocet = ['kus', 'sporenie'].includes(ul.data.druh), znak = pocet ? String : (c) => `${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')}`;
    over(Number.isInteger(spravne) && spravne > 0 && ul.odpoved === spravne && ul.odpovedText === znak(spravne), `${p}: odpoveď ${ul.odpovedText}, z textu vychádza ${spravne}`);
    over(kazdodenne.over(ul, znak(spravne)) && !kazdodenne.over(ul, znak(spravne + 1)) && !kazdodenne.over(ul, ''), `${p}: over`);
    over(ul.data.stitok && (pocet ? ul.data.mena === '' && !ul.extra : ul.data.mena === '€' && ul.extra === ','), `${p}: nápis pri políčku a čiarka`);
  } else {
    const ciel = ((ul.data.zaciatok + ul.data.dlzka) % 1440 + 1440) % 1440;
    over(naMinuty(ul.odpovedText) === ciel, `${p}: čas sedí`);
    over(kazdodenne.over(ul, ul.odpovedText) && !kazdodenne.over(ul, '0:01'), `${p}: over`);
    over(kazdodenne.over(ul, cas(ciel >= 780 ? ciel - 720 : ciel + 720)) === (ciel >= 780), `${p}: 4:45 platí za 16:45, naopak nie`);
    if (u <= 2) over(ul.data.dlzka % 30 === 0, `${p}: polhodiny`);
  }
}
if (SEEDOV) { // nie stále „Koľko ti vrátia?“ (testovanie 23. 12.), a výsledok nemá stále rovnaké centy
  for (let u = 1; u <= 10; u++) { const d = druhyPenazi[u], spolu = Object.values(d).reduce((a, b) => a + b, 0); over(Object.keys(d).length >= (u <= 2 ? 3 : u <= 4 ? 4 : 7) && Math.max(...Object.values(d)) < spolu * .5, `kazdodenne u${u}: druhy úloh s peniazmi ${JSON.stringify(d)}`); }
}
over(naCenty('2,36') === 236 && naCenty('3') === 300 && naCenty('2,5') === 250 && naCenty(',43') === 43 && naCenty('5,') === 500 && naCenty('x') === null && naCenty(',') === null && naCenty('') === null, 'naCenty');
over(naMinuty('14:05') === 845 && naMinuty('1405') === 845 && naMinuty('9') === 540 && naMinuty('25:00') === null, 'naMinuty');
over(['16:45', '16.45', '1645', '4:45', '4.45', '445', '04:45'].every((x) => casSedi(x, 1005)) && !['4:44', '5:45', '16:54', '', 'x'].some((x) => casSedi(x, 1005))
  && !casSedi('16:45', 285) && !casSedi('0:15', 735) && casSedi('1', 780) && !casSedi('13', 60) && ['0:00', '24:00', '24', '12:00'].every((x) => casSedi(x, 1440)), 'casSedi: 12- aj 24-hodinový zápis');

// ---------- Tvary ----------
// Nezávislá geometria (iná implementácia než v generátore): všetkých 8 polôh tvaru cez maticu.
const T_POLOHY = [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0]];   // otočenia
const T_ZRKADLA = T_POLOHY.map(([a, b, c, d]) => [-a, b, -c, d]);                 // otočenia po prevrátení
function tPodpis(t, [a, b, c, d]) {
  const q = t.map(([x, y]) => [a * x + b * y, c * x + d * y]);
  const mx = Math.min(...q.map(p => p[0])), my = Math.min(...q.map(p => p[1]));
  return q.map(([x, y]) => (x - mx) * 100 + (y - my)).sort((m, n) => m - n).join('|');
}
const tOtocenim = (a, b) => T_POLOHY.some(m => tPodpis(a, T_POLOHY[0]) === tPodpis(b, m));
const tAjPrevratenim = (a, b) => [...T_POLOHY, ...T_ZRKADLA].some(m => tPodpis(a, T_POLOHY[0]) === tPodpis(b, m));
function tSuvisly(t) {
  const m = new Set(t.map(([x, y]) => x * 100 + y)); const v = new Set([t[0][0] * 100 + t[0][1]]); const rad = [t[0]];
  while (rad.length) { const [x, y] = rad.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) * 100 + y + dy; if (m.has(k) && !v.has(k)) { v.add(k); rad.push([x + dx, y + dy]); } } }
  return v.size === t.length && m.size === t.length;
}
const T_POCET = { otocenie: [4, 5, 5, 5, 6, 7, 8, 9, 10, 11], doplnenie: [3, 4, 4, 5, 6, 7, 8, 9, 10, 11] };
const tDruhy = { otocenie: 0, doplnenie: 0 };
for (let u = 1; u <= 10; u++) for (const sd of seedy('tv', u)) {
  const ul = tvary.vytvor(vytvorRng(sd), u); const p = `tvary u${u} ${sd} ${ul.data.druh}`;
  const { druh, vzor, doska, moznosti } = ul.data; tDruhy[druh]++;
  const k = T_POCET[druh][u - 1];
  over(moznosti.length === (u <= 2 ? 3 : u <= 7 ? 4 : 6), `${p}: počet možností`);
  const vel = (t, i) => i === ul.odpoved || !(druh === 'doplnenie' && u <= 3) ? t.length === k : (t.length === k || t.length === k + 1);
  over(moznosti.every((t, i) => vel(t, i) && tSuvisly(t)), `${p}: možnosti súvislé, ${k} štvorčekov`);
  over(new Set(moznosti.map(t => tPodpis(t, T_POLOHY[0]))).size === moznosti.length, `${p}: možnosti sa nezobrazujú rovnako`);
  over(!/NaN|undefined/.test(ul.zadanie + ul.napoveda + ul.vysvetlenie + ul.odpovedText), `${p}: texty`);
  if (druh === 'otocenie') {
    over(vzor.length === k && tSuvisly(vzor), `${p}: vzor`);
    const zhodne = moznosti.map((t, i) => tOtocenim(vzor, t) ? i : -1).filter(i => i >= 0);
    over(zhodne.length === 1 && zhodne[0] === ul.odpoved, `${p}: práve jedna pootočená zhoda a je to odpoveď`);
    over(tPodpis(moznosti[ul.odpoved], T_POLOHY[0]) !== tPodpis(vzor, T_POLOHY[0]), `${p}: správna nie je natočená rovnako ako vzor`);
    if (u >= 4) over(moznosti.some((t, i) => i !== ul.odpoved && tAjPrevratenim(vzor, t)), `${p}: je tam zrkadlová možnosť`);
    else over(moznosti.every((t, i) => i === ul.odpoved || !tAjPrevratenim(vzor, t)), `${p}: bez zrkadla na nízkej úrovni`);
  } else {
    const dset = new Set(doska.diera.map(([x, y]) => x * 100 + y));
    over(doska.diera.length === k && tSuvisly(doska.diera), `${p}: diera súvislá, ${k} štvorčekov`);
    over(doska.diera.every(([x, y]) => x >= 1 && y >= 1 && x < doska.w - 1 && y < doska.h - 1), `${p}: diera je vnútri dosky`);
    over(dset.size === k, `${p}: diera bez duplicít`);
    const zapadnu = moznosti.map((t, i) => tAjPrevratenim(doska.diera, t) ? i : -1).filter(i => i >= 0);
    over(zapadnu.length === 1 && zapadnu[0] === ul.odpoved, `${p}: zapadne práve jeden dielik (aj s prevrátením)`);
  }
  over(tvary.over(ul, ul.odpoved) && !tvary.over(ul, (ul.odpoved + 1) % moznosti.length), `${p}: over`);
  over(ul.odpovedText === 'ABCDEF'[ul.odpoved], `${p}: písmeno odpovede`);
}
if (SEEDOV) over(tDruhy.otocenie > 1000 && tDruhy.doplnenie > 1000, `tvary: oba druhy sa striedajú (${tDruhy.otocenie}/${tDruhy.doplnenie})`);

// ---------- Hodiny ----------
// Nezávisle: posun vyčítaný z textu zadania, čas z ručičiek (data.cas), počítané v minútach mod 12 h.
const KROK_H = [60, 30, 15, 5, 5, 5, 5, 5, 5, 5];
function posunZTextu(t) {
  const h = (t.match(/(\d+) hodin/) || [0, 0])[1], m = (t.match(/(\d+) minút/) || [0, 0])[1];
  return Number(h) * 60 + Number(m);
}
const mod720 = (x) => ((x % 720) + 720) % 720;
for (let u = 1; u <= 10; u++) for (const sd of seedy('ho', u)) {
  const ul = hodiny.vytvor(vytvorRng(sd), u); const p = `hodiny u${u} ${sd} „${ul.zadanie}“`;
  const { cas, druh } = ul.data;
  over(Number.isInteger(cas) && cas >= 0 && cas < 720 && cas % KROK_H[u - 1] === 0, `${p}: čas na ciferníku ${cas}`);
  over(!/NaN|undefined/.test(ul.zadanie + ul.napoveda + ul.vysvetlenie + ul.odpovedText), `${p}: texty`);
  let ocak;
  if (u <= 4) { over(druh === 'citaj', `${p}: druh`); ocak = cas; }
  else if (druh === 'zostava') {
    const [hh, mm] = ul.zadanie.match(/do (\d+):(\d\d)/).slice(1).map(Number);
    ocak = mod720((hh % 12) * 60 + mm - cas);
    over(ocak >= 5 && ocak <= 120, `${p}: zostáva rozumne veľa minút`);
  } else if (/bude o /.test(ul.zadanie)) ocak = mod720(cas + posunZTextu(ul.zadanie));
  else if (/bolo pred /.test(ul.zadanie)) ocak = mod720(cas - posunZTextu(ul.zadanie));
  else over(false, `${p}: neznáma otázka`);
  if (druh === 'zostava') {
    over(ul.odpoved === ocak && hodiny.over(ul, String(ocak)) && !hodiny.over(ul, String(ocak + 5)), `${p}: minúty ${ul.odpoved} ≠ ${ocak}`);
  } else {
    over(ul.odpoved === ocak, `${p}: odpoveď ${ul.odpoved} ≠ ${ocak}`);
    const h = Math.floor(ocak / 60), m = ocak % 60;
    over(hodiny.over(ul, ul.odpovedText) && hodiny.over(ul, `${h + 12}:${String(m).padStart(2, '0')}`) && hodiny.over(ul, `${h || 12}${String(m).padStart(2, '0')}`),
      `${p}: uzná ${ul.odpovedText} aj 24-hodinový zápis`);
    over(!hodiny.over(ul, casText(ocak + 5)) && !hodiny.over(ul, casText(ocak + 60)), `${p}: neuzná zlý čas`);
  }
}
over(casText(0) === '12:00' && casText(65) === '1:05' && casText(-5) === '11:55', 'hodiny: zápis času');

// ---------- Váhy ----------
// Nezávislé riešenie: opakovane dosadzuje známe váhy, kým nie sú všetky.
function riesVahy(vahyData) {
  const w = { 0: 1 }; let zmena = true;
  while (zmena) {
    zmena = false;
    for (const [l, p] of vahyData) {
      const vsetky = [...l, ...p]; const nez = [...new Set(vsetky.filter(i => w[i] === undefined))];
      if (nez.length !== 1) continue;
      const x = nez[0];
      const sum = (st) => st.reduce((s, i) => s + (i === x ? 0 : w[i]), 0);
      const koef = l.filter(i => i === x).length - p.filter(i => i === x).length;
      w[x] = (sum(p) - sum(l)) / koef; zmena = true;
    }
  }
  return w;
}
for (let u = 1; u <= 10; u++) for (const sd of seedy('va', u)) {
  const ul = vahy.vytvor(vytvorRng(sd), u); const p = `vahy u${u} ${sd}`;
  const { vahy: vv, ciel, znaky } = ul.data;
  const w = riesVahy(vv);
  const pouzite = new Set([...vv.flat(2), ...ciel]);
  over([...pouzite].every(i => Number.isInteger(w[i]) && w[i] >= 1), `${p}: všetky váhy jednoznačne celé`);
  over([...pouzite].filter(i => i !== 0).every(i => w[i] >= 2), `${p}: ovocie váži aspoň 2 jablká`);
  over(new Set([...pouzite].map(i => w[i])).size === pouzite.size, `${p}: rôzne ovocie má rôznu váhu`);
  over(vv.every(([l, r]) => l.reduce((s, i) => s + w[i], 0) === r.reduce((s, i) => s + w[i], 0)), `${p}: váhy sú v rovnováhe`);
  over(vv.every(([l, r]) => l.length <= 4 && r.length <= 4) && ciel.length <= 4, `${p}: najviac 4 kusy na miske`);
  const ocak = ciel.reduce((s, i) => s + w[i], 0);
  over(ul.odpoved === ocak && vahy.over(ul, String(ocak)) && !vahy.over(ul, String(ocak + 1)), `${p}: odpoveď ${ul.odpoved} ≠ ${ocak}`);
  over(znaky[0] === '🍎' && new Set(znaky).size === znaky.length, `${p}: jablko je jednotka, ovocie sa neopakuje`);
  over(vv.length === (u <= 3 ? 1 : u <= 6 || u === 9 ? 2 : 3), `${p}: počet váh`);
  over(!/NaN|undefined/.test(ul.zadanie + ul.napoveda + ul.vysvetlenie), `${p}: texty`);
}

// ---------- Pexeso ----------
const PEX_KARTY = [6, 8, 8, 10, 12, 12, 14, 16, 18, 20];
for (let u = 1; u <= 10; u++) for (const sd of seedy('pe', u)) {
  const ul = pexeso.vytvor(vytvorRng(sd), u); const p = `pexeso u${u} ${sd}`;
  const { karty, dvojic } = ul.data;
  over(karty.length === PEX_KARTY[u - 1] && dvojic * 2 === karty.length, `${p}: počet kartičiek`);
  const poc = {}; karty.forEach(k => { poc[k] = (poc[k] || 0) + 1; });
  over(Object.values(poc).every(n => n === 2) && Object.keys(poc).length === dvojic, `${p}: každý obrázok práve 2×`);
  over(pexeso.vysledok(dvojic, ul) === 'prvy' && pexeso.vysledok(2 * dvojic, ul) === 'prvy' && pexeso.vysledok(2 * dvojic + 1, ul) === 'druhy', `${p}: hodnotenie`);
}

// ---------- Príslovia ----------
const zaciatky = new Set(), konce = new Set();
for (const [z, k, zle, zn] of PRISLOVIA) {
  const p = `príslovie „${z} ${k}“`;
  over(typeof z === 'string' && typeof k === 'string' && z.length > 1 && k.length > 1, `${p}: texty`);
  over(Array.isArray(zle) && zle.length === 3 && new Set([k, ...zle]).size === 4, `${p}: 3 rôzne nesprávne konce`);
  over([1, 2, 3].includes(zn), `${p}: známosť`);
  over(!zaciatky.has(z.toLowerCase()) && !konce.has(k.toLowerCase()), `${p}: duplicitný začiatok alebo koniec`);
  over(zle.every(x => !konce.has(x.toLowerCase())), `${p}: nesprávny koniec je koniec iného príslovia`);
  zaciatky.add(z.toLowerCase()); konce.add(k.toLowerCase());
}
for (const [, , zle] of PRISLOVIA) over(zle.every(x => !konce.has(x.toLowerCase())), `nesprávny koniec „${zle}“ je koniec iného príslovia`);
over(PRISLOVIA.length >= 120, `prísloví aspoň 120 (${PRISLOVIA.length})`);
over(PRISLOVIA.filter(x => x[3] === 1).length >= 50, 'veľmi známych prísloví aspoň 50');
for (let u = 1; u <= 10; u++) for (const sd of seedy('ps', u)) {
  const ul = prislovia.vytvor(vytvorRng(sd), u); const p = `prislovia u${u} ${sd}`;
  const { moznosti, index, opacne } = ul.data; const pr = PRISLOVIA[index];
  over(moznosti.length === (u === 1 ? 2 : u === 2 ? 3 : u === 10 ? 5 : 4) && new Set(moznosti).size === moznosti.length, `${p}: počet a rôznosť možností`);
  over(moznosti[ul.odpoved] === (opacne ? pr[0].replace(/,$/, '') : pr[1]), `${p}: správna možnosť`);
  over(u <= 5 ? !opacne : u >= 9 ? opacne : true, `${p}: smer`);
  over(pr[3] <= (u <= 3 ? 1 : u <= 9 ? 2 : 3), `${p}: známosť podľa úrovne`);
  if (!opacne) over(moznosti.every(m => m === pr[1] || pr[2].includes(m)), `${p}: nesprávne konce z ručného zoznamu`);
  over(prislovia.over(ul, ul.odpoved) && !prislovia.over(ul, (ul.odpoved + 1) % moznosti.length), `${p}: over`);
}
for (let u = 1; u <= 10; u++) {
  const dni = Array.from({ length: 40 }, (_, d) => prislovia.vytvor(vytvorRng(`x|${d}`), u, { den: 20000 + d, k: 0 }).data.index);
  over(new Set(dni).size === dni.length, `príslovia u${u}: 40 dní za sebou bez opakovania`);
  const a = prislovia.vytvor(vytvorRng('y'), u, { den: 20000, k: 0 }).data.index, b = prislovia.vytvor(vytvorRng('y'), u, { den: 20000, k: 1 }).data.index;
  over(a !== b, `príslovia u${u}: dve v ten istý deň sú rôzne`);
}

// ---------- Dávka ----------
const STARA = ['priklady', 'pamat', 'tvary', 'postupnosti', 'znamienka', 'kazdodenne', 'pyramida', 'priklady', 'pamat', 'tvary', 'postupnosti', 'kazdodenne', 'priklady', 'bludisko'];
for (const d of ['2026-11-26', '2026-11-28']) over(JSON.stringify(davkaDna(d)) === JSON.stringify(STARA), `dávka ${d}: pôvodná pevná (pred v1.6)`);
over(ZACIATOK_V16 >= '2026-11-29', 'v1.6 nezačína spätne (dávka 28. 11. ostáva pôvodná)');
const posun = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const vyskyt = {}; const DNI = cisloDna(ZACIATOK_V18) - cisloDna(ZACIATOK_V16); // v1.6 platila do 24. 12. 2026
for (let n = 0; n < DNI; n++) {
  const d = posun(ZACIATOK_V16, n); const dv = davkaDna(d); const p = `dávka ${d}`;
  over(dv.length === POCET_V16 && dv.every(t => t in TYPY), `${p}: ${POCET_V16} známych úloh`);
  const poc = {}; dv.forEach(t => { poc[t] = (poc[t] || 0) + 1; });
  const pevnePoc = {}; PEVNE.forEach(t => { pevnePoc[t] = (pevnePoc[t] || 0) + 1; });
  over(Object.entries(pevnePoc).every(([t, k]) => poc[t] >= k), `${p}: obsahuje pevné úlohy`);
  over(dv.filter(t => DLHE.includes(t)).length <= 2, `${p}: najviac 2 dlhé`);
  over(Object.entries(poc).every(([t, k]) => k <= (t === 'priklady' ? 3 : 2)), `${p}: rovnaký typ najviac 2× (príklady 3×)`);
  over(dv.every((t, i) => i === 0 || (t !== dv[i - 1] && !(DLHE.includes(t) && DLHE.includes(dv[i - 1])))), `${p}: nič rovnaké ani dve dlhé za sebou`);
  for (const t of STRIEDANE) vyskyt[t] = (vyskyt[t] || 0) + (poc[t] || 0) - (pevnePoc[t] || 0);
  if (n < 60) {
    const a = JSON.stringify(dv.map((_, j) => ulohaDna(d, j, ZACIATOCNE_UROVNE).uloha));
    const b = JSON.stringify(dv.map((_, j) => ulohaDna(d, j, ZACIATOCNE_UROVNE).uloha));
    over(a === b, `${p}: rovnaký deň = rovnaké úlohy`);
  }
}
for (const t of STRIEDANE) {
  const tyzden = vyskyt[t] / DNI * 7;
  over(tyzden >= 3 && tyzden <= 6.5, `striedaný typ ${t}: ${tyzden.toFixed(1)}× za týždeň`);
}

// ---------- Dávka v1.8: aj obrázkové a tvorivé úlohy ----------
over(ZACIATOK_V18 >= '2026-12-25', 'v1.8 nezačína spätne (dávka 24. 12. ostáva pôvodná)');
over(new Set(KOLOTOC).size === 26 && KOLOTOC.every(t => t in TYPY), 'kolotoč: 26 rôznych známych typov');
const este = (d) => KOLOTOC.filter(t => !otacanie(d).includes(t)); // druhy, ktoré v ten deň ešte nezačali chodiť
// v1.21: domino s novými úlohami. Tie isté kamene inak pomiešané alebo otočené = rovnaký odtlačok, iné kamene = iný (podľa neho sa úloha do 10 dní nevráti).
if (CAST === 1) for (let u = 1; u <= 10; u++) {
  const videne = new Map(), druhy = new Set();
  for (let d = 0; d < 60; d++) {
    const { kluc, uloha: { zadanie, data } } = ulohaDna(posun('2027-01-05', d), 0, { domino: u }, null, ['domino']), kamene = (p) => p.map((k) => [...k].sort().join('')).sort();
    over(kluc === odtlacok(`domino|${zadanie}|${JSON.stringify(data.obraz)}`), `domino u${u}, deň ${d}: odtlačok`);
    const vidim = `${zadanie}|${data.rad ? data.rad.map((k) => k?.join('') ?? '?') : data.zac ?? ''}|${data.rad ? kamene(data.spravne.map((i) => data.zas[i])) : kamene(data.zas)}`;
    over((videne.get(vidim) ?? kluc) === kluc, `domino u${u}, deň ${d}: ${vidim} má iný odtlačok ako minule`);
    videne.set(vidim, kluc); druhy.add(data.q);
  }
  over(druhy.size === 3 && new Set(videne.values()).size === videne.size && videne.size >= (u < 3 ? 50 : 57), `domino u${u}: druhov ${druhy.size}, rôznych úloh ${videne.size} zo 60`);
}
// Nové druhy (v1.18 pri stole, v1.25 premena jednotiek) až od svojho dňa, dovtedy je všetko do písmena ako predtým (odtlačok z verzie 1.17 a 1.24)
{
  const ZAC = { sedenie: ZACIATOK_V118, kjedlu: ZACIATOK_V118, chybastol: ZACIATOK_V118, jednotky: ZACIATOK_V125 }, NOVE = Object.keys(ZAC);
  over([...otacanie(posun(ZACIATOK_V118, -1))].join() === KOLOTOC.slice(0, 22).join(), 'kolotoč v1.8');
  for (const [od, kolko] of [[ZACIATOK_V118, 25], [ZACIATOK_V125, 26]]) over([...otacanie(od)].sort().join() === KOLOTOC.slice(0, kolko).sort().join() && otacanie(posun(od, -1)).every(t => otacanie(od).includes(t)), `kolotoč od ${od}: tie isté druhy a nové navyše`);
  over(davkaDna('2027-01-02').join() === 'priklady,triedenie,hodiny,pamat,postupnosti,vahy,snehuliak,vzor,kazdodenne,bludisko,prislovia,tiene,priklady,mapa,vymalovanka'
    && davkaDna('2027-01-03', [], { pocet: 20, od: '2026-12-29' }).join() === 'priklady,chybastol,tvary,pyramida,pamat,pexeso,priklady,kazdodenne,znamienka,bludisko,postupnosti,osemsmerovka,prislovia,hodiny,hracie,kytica,priklady,dvojice,vahy,mandala'
    && poradieExtra('2027-01-03').slice(0, 8).join() === 'vymalovanka,mapa,sumernost,domino,hodiny,skladacka,snehuliak,tiene', 'dni pred premenou jednotiek ostali, ako boli');
  over(davkaDna('2026-12-30').join() === 'priklady,znamienka,kazdodenne,dvojice,osemsmerovka,priklady,postupnosti,tvary,tiene,pyramida,hracie,pexeso,pamat,obkresli,kytica'
    && davkaDna('2026-12-31').join() === 'priklady,obrpamat,vahy,hodiny,pamat,prislovia,skladacka,sumernost,kazdodenne,priklady,domino,postup,bludisko,postupnosti,bodky'
    && poradieExtra('2026-12-30').slice(0, 8).join() === 'mandala,mapa,postup,prislovia,hodiny,domino,bodky,obrpamat', 'dni pred novými druhmi ostali, ako boli');
  const prvyRaz = {};
  for (let n = 0; n < 400; n++) {
    const d = posun(ZACIATOK_V18, n), dv = davkaDna(d), nove = NOVE.filter(t => dv.includes(t)), priskoro = NOVE.filter(t => d < ZAC[t]);
    if (priskoro.length) over(este(d).join() === priskoro.join() && ![...dv, ...poradieExtra(d)].some(t => priskoro.includes(t)), `${d}: nový druh priskoro`);
    over([dv, davkaDna(d, [], { pocet: 20, od: ZACIATOK_V18 })].every(z => PODOBNE.every(s => s.filter(t => z.includes(t)).length <= 1)), `${d}: dve podobné v jeden deň (${dv})`);
    nove.forEach(t => { prvyRaz[t] ??= n; });
  }
  over(NOVE.every(t => prvyRaz[t] <= cisloDna(ZAC[t]) - cisloDna(ZACIATOK_V18) + 4), `každý nový druh príde do piatich dní (${JSON.stringify(prvyRaz)})`);
}
// Vyradené druhy: od svojho dňa neprídu v dávke ani navyše, na ich miesto príde iný obrázkový a ostatné dni sa nepohnú.
const vyradene = (d) => Object.keys(VYRADENE).filter(t => d >= VYRADENE[t]);
{
  over(Object.keys(VYRADENE).every(t => t in TYPY && KOLOTOC.includes(t)), 'vyradený druh ostáva v TYPY aj v kolotoči (úrovne v odkaze idú podľa jeho poradia)');
  let bolo = 0;
  for (let n = 0; n < 730; n++) {
    const d = posun(ZACIATOK_V18, n), von = vyradene(d), riadne = noveDna(d), dv = davkaDna(d), p = `vyradené ${d}`;
    over(!dv.some(t => von.includes(t)) && !poradieExtra(d).some(t => von.includes(t)), `${p}: nepríde ani navyše`);
    const nove = dv.filter(t => KOLOTOC.includes(t)), ma = riadne.filter(t => !von.includes(t));
    over(ma.every(t => nove.includes(t)) && nove.length === riadne.length, `${p}: ostatné obrázkové ostali (${nove})`);
    bolo += riadne.length - ma.length;
  }
  over(bolo > 150, `kontrola testu: vyradený druh bol na rade (${bolo})`);
}
{
  const naposledy = {}, kola = {}, medzery = [], medzery118 = [];
  for (let n = 0; n < 730; n++) {
    const d = posun(ZACIATOK_V18, n), dv = davkaDna(d), p = `dávka ${d}`;
    const nove = dv.filter(t => KOLOTOC.includes(t));
    over(dv.length === 15 && dv.every(t => t in TYPY), `${p}: 15 známych úloh`);
    over(nove.length === 6 && new Set(nove).size === 6, `${p}: 6 rôznych nových`);
    const stare = dv.filter(t => !KOLOTOC.includes(t)).sort().join();
    over(stare === [...PEVNE_V18, ...SKUPINY_V18[n % 2]].sort().join(), `${p}: pevné a striedaná štvorica (${stare})`);
    over(dv[0] === 'priklady' && TVORIVE.includes(dv[14]), `${p}: začína príkladom, končí tvorivou (${dv[0]}, ${dv[14]})`);
    over(dv.filter(t => DLHE_V18.includes(t)).length <= 2, `${p}: najviac 2 dlhé`);
    over(dv.every((t, i) => i === 0 || (t !== dv[i - 1] && !(DLHE_V18.includes(t) && DLHE_V18.includes(dv[i - 1])))), `${p}: nič rovnaké ani dve dlhé za sebou`);
    over(!dv.some((t, i) => i > 1 && [t, dv[i - 1], dv[i - 2]].every(x => KOLOTOC.includes(x))), `${p}: nie tri nové za sebou`);
    for (const t of noveDna(d)) { // kto dnes iba zaskakuje za vyradený druh, je mimo poradia
      if (t in naposledy) { (d < ZACIATOK_V118 ? medzery : medzery118).push(n - naposledy[t]); over(koloTypu(t, d) === kola[t] + 1, `${p}: ${t} ide po rade`); }
      naposledy[t] = n; kola[t] = koloTypu(t, d);
    }
    const ex = poradieExtra(d);
    over(ex.length === Object.keys(TYPY).length - vyradene(d).length - este(d).length && new Set(ex).size === ex.length && ex.slice(0, 12).every(t => !dv.includes(t)), `${p}: úlohy navyše začínajú typmi, ktoré dnes neboli`);
  }
  // navyše každý deň iné poradie (30. 12.: „dáva cca to isté“)
  const zaciatky = Array.from({ length: 120 }, (_, i) => poradieExtra(posun('2026-12-30', i)).slice(0, 5)), prve = zaciatky.map(x => x[0]);
  const spolocnych = zaciatky.slice(1).reduce((s, x, i) => s + x.filter(t => zaciatky[i].includes(t)).length, 0) / 119;
  over(new Set(prve).size >= 15 && Math.max(...prve.map(t => prve.filter(x => x === t).length)) <= 14 && spolocnych < 1.5, `úlohy navyše začínajú každý deň inak (${new Set(prve).size} druhov na začiatku, ${spolocnych.toFixed(1)} z 5 ako včera)`);
  over(zaciatky.every(x => !x.some((t, i) => i && DLHE_V18.includes(t) && DLHE_V18.includes(x[i - 1]))), 'navyše nejdú dve dlhé za sebou');
  over(Math.max(...medzery) <= 4 && Math.min(...medzery) >= 3, `nový typ raz za 3–4 dni (${Math.min(...medzery)}–${Math.max(...medzery)})`);
  over(Math.max(...medzery118) <= 5 && Math.min(...medzery118) >= 3, `od v1.18 raz za 4–5 dní (${Math.min(...medzery118)}–${Math.max(...medzery118)})`);
}
// Obsah: v jeden deň nič dvakrát (ani medzi úlohami navyše), všetko po slovensky; tá istá úloha sa nevráti ani o pár dní.
for (const u of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(moja)) {
  const ur = Object.fromEntries(Object.keys(TYPY).map(t => [t, u]));
  let videne = {}, ajNavyse = {}; // kto robí iba dávku · kto si každý deň dá ešte 6 úloh navyše
  for (let n = 0; n < 90; n++) {
    const d = posun(ZACIATOK_V18, n), p = `úlohy ${d} u${u}`, ned = nedavneUlohy(ajNavyse, d), nedDavka = nedavneUlohy(videne, d);
    for (const x of davkaDna(d).map((_, i) => ulohaDna(d, i, ur, nedDavka))) {
      over(!nedDavka.has(x.kluc), `${p}: ${x.typId} „${x.uloha.zadanie}“ už bola v posledných ${DNI_BEZ_OPAKOVANIA} dňoch`);
      videne = pridajVidenu(videne, d, x.kluc);
    }
    const dnes = davkaDna(d).map((_, i) => ulohaDna(d, i, ur, ned));
    const spolu = [...dnes, ...Array.from({ length: 6 }, (_, k) => extraUloha(d, k, ur, ned))];
    const kluce = spolu.map(x => x.kluc);
    over(new Set(kluce).size === kluce.length, `${p}: nič dvakrát v jeden deň (${spolu.filter((x, i) => kluce.indexOf(x.kluc) !== i).map(x => x.typId)})`);
    for (const x of dnes) over(ned.get(x.kluc) !== posun(d, -1), `${p}: ${x.typId} „${x.uloha.zadanie}“ bola aj včera`);
    const texty = spolu.map(x => [x.uloha.zadanie, x.uloha.napoveda, x.uloha.vysvetlenie, x.uloha.odpovedText].join(' ')).join(' ');
    over(!/[ěřůĚŘŮ]|undefined|NaN/.test(texty), `${p}: po slovensky a bez undefined (${texty.match(/.{12}(?:[ěřůĚŘŮ]|undefined|NaN).{12}/)?.[0]})`);
    kluce.forEach(k => { ajNavyse = pridajVidenu(ajNavyse, d, k); });
    if (n % 15 === 0) { // po obnovení stránky ten istý deň tie isté úlohy
      const znova = nedavneUlohy(ajNavyse, d);
      over(davkaDna(d).every((_, i) => JSON.stringify(ulohaDna(d, i, ur, znova).uloha) === JSON.stringify(dnes[i].uloha)), `${p}: po obnovení stránky rovnaké úlohy`);
    }
  }
  over(Object.keys(ajNavyse).length <= (DNI_BEZ_OPAKOVANIA + 1) * 21, `pamäť úloh u${u} nerastie donekonečna`);
}
// Kto si dáva veľa úloh navyše (dedko v decembri priemerne 14 denne): nesmie sa mu vracať to isté.
for (const u of [1, 3, 5, 8, 10].filter(moja)) {
  const ur = Object.fromEntries(Object.keys(TYPY).map(t => [t, u])), NAVYSE = 14, DNI = 40;
  let videne = {}, vratene = 0, spolu = 0;
  for (let n = 0; n < DNI; n++) {
    const d = posun(ZACIATOK_V18, n), ned = nedavneUlohy(videne, d), dv = davkaDna(d);
    const dnes = [...dv.map((_, i) => ulohaDna(d, i, ur, ned)), ...Array.from({ length: NAVYSE }, (_, k) => extraUloha(d, k, ur, ned))];
    over(new Set(dnes.map(x => x.kluc)).size === dnes.length, `navyše 14, ${d} u${u}: nič dvakrát v jeden deň`);
    for (const x of dnes) { spolu++; if (ned.has(x.kluc)) vratene++; }
    if (n % 13 === 5) over(Array.from({ length: NAVYSE }, (_, k) => k).every(k => JSON.stringify(extraUloha(d, k, ur, ned).uloha) === JSON.stringify(dnes[dv.length + k].uloha)), `navyše 14, ${d} u${u}: po obnovení stránky rovnaké`);
    for (const x of dnes) videne = pridajVidenu(videne, d, x.kluc);
  }
  over(vratene <= spolu * 0.005, `navyše 14, u${u}: do 10 dní sa vrátilo ${vratene} z ${spolu}`);
}
// ---------- Oddychujúce typy (pokojnejšie tempo, &x= v odkaze): dávka bez nich ----------
{
  const rng = vytvorRng('oddych'), vsetky = Object.keys(TYPY);
  const styri = ['postupnosti', 'bludisko', 'pyramida', 'vahy'];
  const zostavy = [styri, TVORIVE, KOLOTOC.slice(0, 17), ...vsetky.map(t => [t]), ...Array.from({ length: 80 }, (_, i) => rng.zamiesaj(vsetky.slice()).slice(0, 2 + i % 16))];
  for (const odd of zostavy.filter(moja)) for (let n = 0; n < 44; n++) {
    const d = posun(ZACIATOK_V18, n), dv = davkaDna(d, odd), p = `oddych ${d} [${odd}] → ${dv}`;
    const krat = (t) => dv.filter(x => x === t).length;
    over(dv.length === 15 && dv.every(t => t in TYPY && !odd.includes(t)), `${p}: 15 úloh, žiadna oddychujúca`);
    over(dv.every(t => krat(t) <= (t === 'priklady' ? 3 : 2)), `${p}: nič príliš často`);
    over(dv.filter(t => DLHE_V18.includes(t)).length <= 2, `${p}: najviac 2 dlhé`);
    over(TVORIVE.includes(dv[14]) || TVORIVE.every(t => odd.includes(t)), `${p}: končí tvorivou`);
    if (odd.length <= 8) over(dv.every((t, i) => i === 0 || t !== dv[i - 1]), `${p}: nič rovnaké za sebou`);
    if (odd.length <= 8) over(PODOBNE.every(s => s.filter(t => dv.includes(t)).length <= 1), `${p}: dve podobné v jeden deň`);
    const ex = poradieExtra(d, dv, odd);
    over(ex.length === vsetky.length - new Set([...odd, ...vyradene(d), ...este(d)]).size && !ex.some(t => odd.includes(t)), `${p}: ani navyše žiadna oddychujúca`);
  }
  over(JSON.stringify(davkaDna('2027-01-05', [])) === JSON.stringify(davkaDna('2027-01-05')), 'bez oddychu bežná dávka');
  over(davkaDna('2026-12-24', styri).includes('postupnosti'), 'staršie dni oddych nemení');
  // Obsah náhradných úloh: nič dvakrát v jeden deň a to isté sa nevráti skôr ako po 6 dňoch (zaskakujúci typ príde častejšie).
  for (const odd of [styri, ...KOLOTOC.map(t => [t])].filter(moja)) for (const u of [1, 3]) {
    const ur = Object.fromEntries(vsetky.map(t => [t, u]));
    let videne = {};
    for (let n = 0; n < 30; n++) {
      const d = posun(ZACIATOK_V18, n), ned = nedavneUlohy(videne, d), dv = davkaDna(d, odd), p = `oddych [${odd}] ${d} u${u}`;
      const x = [...dv.map((_, i) => ulohaDna(d, i, ur, ned, dv)), extraUloha(d, 0, ur, ned, dv, odd)];
      over(new Set(x.map(y => y.kluc)).size === x.length, `${p}: nič dvakrát v jeden deň`);
      for (const y of x.slice(0, -1)) {
        over(!(ned.get(y.kluc) > posun(d, -6)), `${p}: ${y.typId} „${y.uloha.zadanie}“ už bola ${ned.get(y.kluc)}`);
        videne = pridajVidenu(videne, d, y.kluc);
      }
    }
  }
}
// ---------- 20 úloh denne (v odkaze &p=20&po=…): k bežnej dávke tretie príklady a druhá štvorica ----------
{
  const viac = { pocet: 20, od: '2026-12-29' }, vsetky = Object.keys(TYPY), spocitaj = (z) => z.reduce((m, t) => ({ ...m, [t]: (m[t] || 0) + 1 }), {});
  over(davkaDna('2026-12-28', [], viac).join() === davkaDna('2026-12-28').join(), '20 úloh: deň pred začiatkom ostáva po starom');
  over(davkaDna('2026-12-29', [], { pocet: 99, od: viac.od }).length === NAJVIAC_ULOH && davkaDna('2026-12-29', [], { pocet: 3, od: viac.od }).length === 15, '20 úloh: počet z odkazu je vždy 15 až 20');
  for (let n = 4; n < 730; n++) {
    const d = posun(ZACIATOK_V18, n), dv = davkaDna(d, [], viac), bezna = davkaDna(d), p = `20 úloh ${d}`, k = spocitaj(dv);
    over(dv.length === 20 && dv.every(t => t in TYPY), `${p}: 20 známych úloh (${dv.length})`);
    over(Object.entries(spocitaj(bezna)).every(([t, x]) => k[t] >= x), `${p}: obsahuje celú bežnú dávku`);
    over(k.priklady === 3 && SKUPINY_V18.flat().every(t => k[t] >= 1) && Object.entries(k).every(([t, x]) => x <= (t === 'priklady' ? 3 : 2)), `${p}: tretie príklady a obe štvorice`);
    over(dv[0] === 'priklady' && TVORIVE.includes(dv[19]), `${p}: začína príkladom, končí tvorivou`);
    over(dv.filter(t => DLHE_V18.includes(t)).length <= 2, `${p}: najviac 2 dlhé`);
    over(dv.every((t, i) => i === 0 || (t !== dv[i - 1] && !(DLHE_V18.includes(t) && DLHE_V18.includes(dv[i - 1])))), `${p}: nič rovnaké ani dve dlhé za sebou`);
    over(!dv.some((t, i) => i > 1 && [t, dv[i - 1], dv[i - 2]].every(x => KOLOTOC.includes(x))), `${p}: nie tri nové za sebou`);
  }
  for (const u of [1, 5, 10].filter(moja)) { // obsah: nič dvakrát v deň (ani navyše) a do 10 dní sa nič nevráti
    const ur = Object.fromEntries(vsetky.map(t => [t, u]));
    let videne = {};
    for (let n = 4; n < 70; n++) {
      const d = posun(ZACIATOK_V18, n), ned = nedavneUlohy(videne, d), dv = davkaDna(d, [], viac), p = `20 úloh ${d} u${u}`;
      const x = [...dv.map((_, i) => ulohaDna(d, i, ur, ned, dv)), ...Array.from({ length: 4 }, (_, k) => extraUloha(d, k, ur, ned, dv))];
      over(new Set(x.map(y => y.kluc)).size === x.length, `${p}: nič dvakrát v jeden deň`);
      for (const y of x) over(!ned.has(y.kluc), `${p}: ${y.typId} „${y.uloha.zadanie}“ už bola ${ned.get(y.kluc)}`);
      for (const y of x) videne = pridajVidenu(videne, d, y.kluc);
    }
  }
  for (const odd of [['postupnosti', 'bludisko', 'pyramida', 'vahy'], TVORIVE, ...vsetky.map(t => [t])].filter(moja)) for (let n = 4; n < 30; n++) {
    const d = posun(ZACIATOK_V18, n), dv = davkaDna(d, odd, viac);
    over(dv.length === 20 && !dv.some(t => odd.includes(t)) && dv.filter(t => DLHE_V18.includes(t)).length <= 2, `20 úloh, oddych [${odd}] ${d}: ${dv}`);
  }
}
over(JSON.stringify(davkaDna(posun(ZACIATOK_V16, 0))) !== JSON.stringify(davkaDna(posun(ZACIATOK_V16, 1))), 'dávka sa mení zo dňa na deň');
over(JSON.stringify(ulohaDna('2026-12-01', 0, ZACIATOCNE_UROVNE).uloha) !== JSON.stringify(ulohaDna('2026-12-02', 0, ZACIATOCNE_UROVNE).uloha), 'rôzne dni = rôzne úlohy');
over(Object.keys(ZACIATOCNE_UROVNE).sort().join() === Object.keys(TYPY).sort().join(), 'začiatočné úrovne pre všetky typy');
over(formatuj(1250) === '1 250' && formatuj(999) === '999', 'formátovanie tisícok');
over(naCislo(' 012 ') === 12 && Number.isNaN(naCislo('1a')) && Number.isNaN(naCislo('')), 'naCislo');

console.log(`\n${CASTI > 1 ? `Časť ${CAST}/${CASTI}. ` : ''}Kontrol: ${kontrol}, chýb: ${chyb}`);
if (chyb) {
  console.log('\nPrvé chyby:');
  chyby.forEach(c => console.log(' ✗ ' + c));
  process.exit(1);
}
console.log('✓ Všetky testy prešli.');
