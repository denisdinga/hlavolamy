// Typ úlohy: Cesta po mape. Mriežka s miestami; treba prejsť cestu (šípky alebo pokyny) a povedať, kam vedie.
//
// Úrovne (mapa, kroky): 1 3×3,2  2 3×3,3  3 4×3,3  4 4×4,4  5 4×4,5  6 5×4,6  8 5×4 odzadu (kde sa cesta začala), 6. Všade šípky.
//   Na troch úrovniach sa striedajú slová a šípky, aby šípky neprestali nikomu chodiť (pripomienka 1. 1. 2027):
//   7 5×4 tri pokyny slovami | 8 šípok  9 5×4 „zaboč doľava/doprava“ (3 pokyny) | odzadu 8 šípok  10 5×5 (4 pokyny) | odzadu 10 šípok
import { zobrazMriezku, jazyk } from '../memo-ui.js';
import { emoji, nazov } from '../obrazky.js';
import { cele } from '../karta.js';
import { poRade } from '../kolobeh.js';

const DOM = 54;
const MIESTA = [55, 56, 57, 69, 70, 71, 72, 73];
// [šírka, výška, miest, druh, krokov alebo pokynov]
export const UROVNE = [[[3, 3, 4, 'sipky', 2]], [[3, 3, 4, 'sipky', 3]], [[4, 3, 4, 'sipky', 3]], [[4, 4, 5, 'sipky', 4]], [[4, 4, 5, 'sipky', 5]], [[5, 4, 5, 'sipky', 6]],
  [[5, 4, 6, 'slova', 3], [5, 4, 6, 'sipky', 8]], [[5, 4, 6, 'spat', 6]], [[5, 4, 6, 'relativ', 3], [5, 4, 6, 'spat', 8]], [[5, 5, 6, 'relativ', 4], [5, 5, 6, 'spat', 10]]];
// Smery: 0 hore, 1 doprava, 2 dole, 3 doľava
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const T = {
  sk: {
    sipky: 'Vyjdi od domčeka a choď podľa šípok. Kam prídeš?', slova: 'Vyjdi od domčeka. {i}. Kam prídeš?',
    relativ: 'Stojíš pri domčeku a pozeráš sa hore. {i}. Kam prídeš?', spat: 'Cesta podľa šípok sa skončila tu: {m}. Kde sa začala?',
    smer: ['hore', 'doprava', 'dole', 'doľava'], krok: (n) => (n === 1 ? '1 políčko' : n < 5 ? `${n} políčka` : `${n} políčok`), potom: ', potom ',
    rovno: 'Choď {k} rovno', lavo: 'Zaboč doľava a choď {k}', pravo: 'Zaboč doprava a choď {k}',
    nap: 'Choď prstom po mape, krok za krokom.', napSpat: 'Choď od cieľa naspäť: šípky otoč opačne.', vys: 'Cesta vedie sem: {m}.', vysSpat: 'Cesta sa začala tu: {m}.',
  },
  cs: {
    sipky: 'Vyjdi od domečku a jdi podle šipek. Kam dojdeš?', slova: 'Vyjdi od domečku. {i}. Kam dojdeš?',
    relativ: 'Stojíš u domečku a díváš se nahoru. {i}. Kam dojdeš?', spat: 'Cesta podle šipek skončila tady: {m}. Kde začala?',
    smer: ['nahoru', 'doprava', 'dolů', 'doleva'], krok: (n) => (n === 1 ? '1 políčko' : n < 5 ? `${n} políčka` : `${n} políček`), potom: ', potom ',
    rovno: 'Jdi {k} rovně', lavo: 'Zahni doleva a jdi {k}', pravo: 'Zahni doprava a jdi {k}',
    nap: 'Jeď prstem po mapě, krok za krokem.', napSpat: 'Jdi od cíle zpátky: šipky otoč opačně.', vys: 'Cesta vede sem: {m}.', vysSpat: 'Cesta začala tady: {m}.',
  },
  en: {
    sipky: 'Start at the house and follow the arrows. Where do you end up?', slova: 'Start at the house. {i}. Where do you end up?',
    relativ: 'You are at the house, facing up. {i}. Where do you end up?', spat: 'Following the arrows, the walk ended here: {m}. Where did it start?',
    smer: ['up', 'right', 'down', 'left'], krok: (n) => (n === 1 ? '1 square' : `${n} squares`), potom: ', then ',
    rovno: 'Go {k} straight ahead', lavo: 'Turn left and go {k}', pravo: 'Turn right and go {k}',
    nap: 'Follow the map with your finger, step by step.', napSpat: 'Walk back from the end: turn each arrow around.', vys: 'The way leads here: {m}.', vysSpat: 'The walk started here: {m}.',
  },
};

export const sipkaSvg = (d) => `<svg class="t-svg mp-sipka" viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="9" fill="#4A2C5A"/>
  <path d="M20 8L31 21H24V32H16V21H9Z" fill="#fff" transform="rotate(${d * 90} 20 20)"/></svg>`;
const menoMiesta = (i, j) => `${emoji(i)} ${nazov(i, j)}`;

/** Prejde kroky [{d, n}] z políčka `od`; mimo mapy vráti null. Vráti zoznam všetkých políčok cesty. */
function prejdi(od, kroky, w, h) {
  let x = od % w, y = Math.floor(od / w);
  const cesta = [od];
  for (const { d, n } of kroky) {
    for (let k = 0; k < n; k++) {
      x += DX[d]; y += DY[d];
      if (x < 0 || y < 0 || x >= w || y >= h) return null;
      cesta.push(y * w + x);
    }
  }
  return cesta;
}

export default {
  id: 'mapa',
  nazov: 'Cesta po mape',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const ponuka = UROVNE[u - 1];
    const [w, h, pocetMiest, druh, krokov] = ponuka.length > 1 ? poRade(rng, ponuka, kontext) : ponuka[0];
    const slovne = druh === 'slova', spat = druh === 'spat', relativ = druh === 'relativ';
    let start, kroky, cesta, prikazy;
    for (;;) {
      start = rng.cislo(0, w * h - 1);
      prikazy = [];
      if (slovne) {
        let d = rng.cislo(0, 3);
        kroky = [];
        for (let k = 0; k < krokov; k++) { kroky.push({ d, n: rng.cislo(1, 3) }); d = (d + rng.vyber([1, 3])) % 4; }
        if (kroky.reduce((s, k) => s + k.n, 0) < 5) continue; // kratšia cesta by bola ľahšia ako šesť šípok
      } else if (relativ) {
        let d = 0;
        kroky = [];
        for (let k = 0; k < krokov; k++) {
          const o = k === 0 ? 0 : rng.vyber([-1, 1]);
          d = (d + o + 4) % 4;
          const n = rng.cislo(1, 2);
          kroky.push({ d, n }); prikazy.push({ o, n });
        }
      } else {
        kroky = [];
        let pred = -1;
        for (let k = 0; k < krokov; k++) {
          const d = rng.vyber([0, 1, 2, 3].filter((x) => pred < 0 || x !== (pred + 2) % 4)); // nie hneď späť
          kroky.push({ d, n: 1 }); pred = d;
        }
      }
      cesta = prejdi(start, kroky, w, h);
      if (cesta && cesta[cesta.length - 1] !== start && new Set(cesta).size >= cesta.length - 1) break;
    }
    const koniec = cesta[cesta.length - 1];
    // Miesta: cieľ (pri „odzadu“ aj štart) a ďalšie na náhodných políčkach.
    const druhy = rng.zamiesaj(MIESTA);
    const miesta = new Map(spat ? [[start, druhy[0]], [koniec, druhy[1]]] : [[start, DOM], [koniec, druhy[0]]]);
    let i = 2;
    for (const p of rng.zamiesaj([...Array(w * h).keys()])) {
      if (miesta.size >= pocetMiest + (spat ? 0 : 1)) break;
      if (!miesta.has(p)) miesta.set(p, druhy[i++]);
    }
    const spravne = miesta.get(spat ? start : koniec);
    const ine = [...miesta.values()].filter((m) => m !== spravne && m !== DOM && !(spat && m === miesta.get(koniec)));
    const moznosti = rng.zamiesaj([spravne, ...rng.zamiesaj(ine).slice(0, u >= 6 ? 3 : 2)]);
    const txt = T[j];
    const instrukcie = slovne
      ? kroky.map((k) => `${txt.krok(k.n)} ${txt.smer[k.d]}`).join(txt.potom)
      : prikazy.map((p) => (p.o === 0 ? txt.rovno : p.o < 0 ? txt.lavo : txt.pravo).replace('{k}', p.n)).join('. ');
    const popis = slovne ? txt.slova.replace('{i}', instrukcie) : relativ ? txt.relativ.replace('{i}', instrukcie)
      : spat ? txt.spat.replace('{m}', menoMiesta(miesta.get(koniec), j)) : txt.sipky;
    return {
      zadanie: popis,
      odpoved: moznosti.indexOf(spravne),
      odpovedText: menoMiesta(spravne, j),
      napoveda: spat ? txt.napSpat : txt.nap,
      vysvetlenie: (spat ? txt.vysSpat : txt.vys).replace('{m}', menoMiesta(spravne, j)),
      data: {
        w, h, start, cesta, spat, miesta: [...miesta.entries()], moznosti,
        sipky: slovne || relativ ? [] : kroky.map((k) => k.d), kroky, j,
      },
    };
  },

  over(uloha, vstup) { return vstup === uloha.odpoved; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { w, h, start, spat, miesta, moznosti, sipky, cesta, j } = uloha.data;
    const mapa = new Map(miesta);
    const koniec = cesta[cesta.length - 1];
    const polia = Array.from({ length: w * h }, (_, p) => {
      const trieda = !spat && p === start ? 'mp-start' : spat && p === koniec ? 'mp-koniec' : '';
      return `<span class="mp-p ${trieda}">${mapa.has(p) ? `<span class="t-emoji">${emoji(mapa.get(p))}</span>` : ''}</span>`;
    }).join('');
    const pol = sipky.length > 6 ? Math.ceil(sipky.length / 2) : sipky.length; // viac šípok: dva rovnaké riadky na telefóne, na širokej obrazovke jeden
    const sipkyHtml = sipky.length ? `<div class="mp-sipky">${[sipky.slice(0, pol), sipky.slice(pol)].filter((r) => r.length).map((r) => `<span>${r.map(sipkaSvg).join('')}</span>`).join('')}</div>` : '';
    return zobrazMriezku(kontajner, {
      popis: uloha.zadanie,
      zadanieHtml: `${sipkyHtml}<div class="mp" style="--w:${w}">${polia}</div>`,
      bunky: moznosti.map((i) => `<span class="t-emoji" aria-hidden="true">${emoji(i)}</span><span class="mp-meno">${nazov(i, j)}</span>`),
      stlpce: moznosti.length === 4 ? 2 : moznosti.length,
      spravna: uloha.odpoved,
      velkost: 'mapa',
    }, priOdpovedi);
  },

  popisOdpovede: (vstup, uloha) => (uloha.data.moznosti[vstup] !== undefined ? menoMiesta(uloha.data.moznosti[vstup], uloha.data.j) : ''),
  // Do náhľadu: mapa s cestou a miesta (číslami obrázkov).
  obrazok: (uloha) => ({ w: uloha.data.w, h: uloha.data.h, m: uloha.data.miesta, p: uloha.data.cesta, z: uloha.data.spat }),
  nahlad(x) {
    const w = cele(x.w, 2, 5), h = cele(x.h, 2, 5);
    if (!w || !h || !Array.isArray(x.m) || x.m.length > 12 || !Array.isArray(x.p) || x.p.length > 40) return '';
    const mapa = new Map(x.m.filter((m) => Array.isArray(m) && cele(m[0], 0, w * h - 1) !== null && cele(m[1], 0, 75) !== null));
    const cesta = x.p.filter((p) => cele(p, 0, w * h - 1) !== null);
    if (!cesta.length) return '';
    const na = new Set(cesta);
    const polia = Array.from({ length: w * h }, (_, p) => `<span class="mp-p ${p === cesta[0] ? 'mp-start' : p === cesta[cesta.length - 1] ? 'mp-koniec' : na.has(p) ? 'mp-cesta' : ''}">${mapa.has(p) ? `<span class="t-emoji">${emoji(mapa.get(p))}</span>` : ''}</span>`).join('');
    return `<div class="mp nh-mp" style="--w:${w}">${polia}</div>`;
  },
};
