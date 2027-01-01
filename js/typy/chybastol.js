// Typ úlohy: Nájdi chybu na stole. Niekoľko rovnako prestretých miest, na jednom až troch je niečo inak. Čo je správne, vidno na ostatných,
// preto netreba poznať pravidlá stolovania. Zadanie hovorí „obrázok“, nie „miesto“ (pripomienka 1. 1. 2027).
//
// Úrovne (obrázkov, chybných): 1 3, 1 niečo, čo na stôl nepatrí  2 4, 1 to isté alebo chýba niečo veľké  3 4, 1 chýba príbor alebo je navyše
//   4 4, 1 je tam podobná iná vec  5 4, 1 veci sú vymenené alebo otočené  6 6, 1 príbor chýba, je navyše alebo je iný  7 6, 1 vymenené alebo otočené
//   8 6, 2 chýba, navyše alebo iné  9 6, 2 iné, vymenené alebo otočené  10 6, 3 bez prezradenia počtu
import { jazyk } from '../memo-ui.js';
import { karta, cele, celePole, vyberViac } from '../karta.js';
import { menoVeci, platnaVec, VECI_ST, vecNa } from '../data/stolovanie.js';

export const PLOCHA = [132, 90]; // prestieranie jedného človeka
const NEPATRI = [22, 23, 24, 25, 26, 27, 28]; // kladivo, ceruzka, nožnice, kľúč, hrebeň, štetec, zubná kefka

// Stoly. m = miesta [vec, x, y, otočenie, mierka]; velke = čo vidno na prvý pohľad, že chýba; ine = [miesto, veci namiesto neho]; vymen = dvojice miest;
// otoc = príbory, ktoré sa dajú položiť opačne; navyse = [x, y] voľného miesta. Poradie nemeniť, čísla sú vo výsledkoch.
export const STOLY = [
  { nazov: 'Raňajky',
    m: [[7, 58, 56, 0, 1.4], [33, 58, 55, 0, 0.85], [1, 88, 56], [3, 101, 58], [19, 21, 52], [8, 108, 19, 0, 0.95]],
    velke: [1, 4, 5], ine: [[1, [20]], [2, [0, 2]], [3, [4, 0]], [4, [11]], [5, [11, 10]]], vymen: [[2, 3], [4, 5]], otoc: [2, 3], navyse: [54, 18] },
  { nazov: 'Nedeľný obed',
    m: [[21, 62, 54], [0, 33, 54], [1, 91, 54], [2, 105, 54], [11, 106, 16, 0, 0.95], [18, 14, 54]],
    velke: [0, 4, 5], ine: [[0, [5]], [1, [1, 2]], [2, [0]], [3, [0, 31]], [4, [9, 10, 12]]], vymen: [[1, 2], [2, 3], [1, 3]], otoc: [1, 2, 3], navyse: [54, 18] },
  { nazov: 'Káva a torta',
    m: [[7, 58, 55, 0, 1.45], [20, 58, 54], [4, 27, 52, 0, 1.1], [8, 106, 32], [3, 106, 62, 90, 1.1], [11, 17, 18, 0, 0.95], [18, 11, 55, 0, 0.75]],
    velke: [1, 3, 5, 6], ine: [[1, [33]], [2, [3]], [3, [10, 11]], [4, [4]], [5, [9, 12]]], vymen: [[2, 4], [3, 5]], otoc: [2, 4], navyse: [60, 18] },
  { nazov: 'Oslava',
    m: [[5, 62, 55], [0, 33, 55], [1, 91, 55], [12, 112, 27], [7, 19, 19, 0, 0.95], [20, 19, 18, 0, 0.72], [18, 62, 55, 35, 0.72]],
    velke: [0, 3, 5, 6], ine: [[1, [2, 1]], [2, [0, 2]], [3, [9, 11, 10]], [5, [33]]], vymen: [[1, 2]], otoc: [1, 2], navyse: [66, 18] },
  { nazov: 'Slávnostná večera',
    m: [[5, 65, 58], [0, 25, 58], [0, 37, 58], [1, 93, 58], [2, 106, 58], [3, 65, 28, 90, 1.1], [9, 96, 19, 0, 0.84], [11, 117, 19, 0, 0.84], [18, 10, 53, 0, 0.95]],
    velke: [0, 6, 7, 8], ine: [[1, [2]], [2, [1]], [3, [0, 2]], [4, [0, 31]], [5, [4]], [6, [12, 10]], [7, [12, 9]]], vymen: [[2, 3], [3, 4], [6, 7]], otoc: [1, 2, 3, 4, 5], navyse: null },
];
// Druhy chýb (čísla sú vo výsledkoch): 0 chýba [miesto]  1 navyše [vec]  2 iná vec [miesto, vec]  3 vymenené [miesto, miesto]  4 opačne [miesto]
const CHYBA = 0, NAVYSE = 1, INA = 2, VYMENA = 3, OPACNE = 4;
// [miest, chybných, povedať počet, z čoho sa vyberá]
export const UROVNE = [[3, 1, true, ['nepatri']], [4, 1, true, ['velke', 'navyse']], [4, 1, true, ['male', 'pribor']], [4, 1, true, ['ine']], [4, 1, true, ['vymena', 'opacne']],
  [6, 1, true, ['male', 'pribor', 'ine']], [6, 1, true, ['vymena', 'opacne']], [6, 2, true, ['velke', 'male', 'pribor', 'ine']], [6, 2, true, ['ine', 'vymena', 'opacne']], [6, 3, false, ['ine', 'vymena', 'opacne', 'male']]];

const TANIERE = [5, 6, 7, 21];
/** Obdĺžnik, v ktorom je vec nakreslená: [vľavo, hore, vpravo, dole]. */
function ramec([v, x, y, o = 0, k = 1]) {
  const [sv, vv] = [VECI_ST[v].w * k, VECI_ST[v].h * k], [ws, hs] = o % 180 === 0 ? [sv, vv] : o % 90 === 0 ? [vv, sv] : [Math.max(sv, vv), Math.max(sv, vv)];
  return [x - ws / 2, y - hs / 2, x + ws / 2, y + hs / 2];
}
const prekryv = (a, b) => Math.min(a[2] - b[0], b[2] - a[0], a[3] - b[1], b[3] - a[1]); // o koľko sa prekrývajú, záporné = medzera medzi nimi
const podNou = ([v, x, y], [, x2, y2]) => TANIERE.includes(v) && Math.hypot(x - x2, y - y2) < 12; // tanier, na ktorom vec leží
/** Vec položená na iné miesto: keď je priveľká, zmenší sa, aby sa nedotýkala susedných (príbor nie, lyžica by vyzerala ako lyžička). null = nezmestí sa. */
function zmesti(S, [v, x, y, o = 0, k = 1], bez) {
  const susedia = S.m.filter((m, i) => !bez.includes(i) && !podNou(m, [v, x, y]));
  for (const f of v <= 4 ? [1] : [1, 0.9, 0.8, 0.75]) if (v <= 4 || susedia.every((m) => prekryv(ramec([v, x, y, o, k * f]), ramec(m)) <= 2.2)) return [v, x, y, o, k * f];
  return null;
}
/** Iná vec na mieste `i`. Vysoký pohár sa posunie, aby nevytŕčal z prestierania. */
function nahrada(S, i, b) {
  const [v, x, y, o = 0, k = 1] = S.m[i], m = b === 12 ? 0.78 : b === 9 && v !== 12 ? 0.8 : b === 10 ? 0.9 * k : v >= 5 ? k : Math.max(k, 0.9);
  return zmesti(S, [b, x, o ? y : Math.max(y, (VECI_ST[b].h * m) / 2 + 3), o, m], [i]);
}

/** Všetky možné chyby na stole `s`, z ktorých úroveň vyberá. */
export function mozneChyby(s, z) {
  const S = STOLY[s], x = [];
  const pribory = S.m.map((_, i) => i).filter((i) => S.m[i][0] <= 4 && !S.m[i][3]);
  if (z.includes('nepatri')) { for (const v of NEPATRI) { if (S.navyse) x.push([NAVYSE, v]); for (const i of pribory) if (nahrada(S, i, v)) x.push([INA, i, v]); } }
  if (z.includes('navyse') && S.navyse) for (const v of NEPATRI) x.push([NAVYSE, v]);
  if (z.includes('pribor') && S.navyse) for (const v of [0, 1, 2, 3]) x.push([NAVYSE, v]);
  if (z.includes('velke')) for (const i of S.velke) x.push([CHYBA, i]);
  if (z.includes('male')) S.m.forEach(([v], i) => { if (v <= 4) x.push([CHYBA, i]); });
  if (z.includes('ine')) for (const [i, veci] of S.ine) for (const v of veci) x.push([INA, i, v]);
  if (z.includes('vymena')) for (const [a, b] of S.vymen) x.push([VYMENA, a, b]);
  if (z.includes('opacne')) for (const i of S.otoc) x.push([OPACNE, i]);
  return x;
}
const dotknute = ([druh, a, b]) => (druh === NAVYSE ? [-1] : druh === VYMENA ? [a, b] : [a]); // miesta na prestieraní, ktorých sa chyba týka

/** Zelený podklad pod tým, čo je inak (po dokončení úlohy a v náhľade pre rodinu). Končí pri susednej veci, dve veci tesne vedľa seba majú jeden spoločný. */
function podklad(veci, ine, podNim) {
  const o = 2.4, hranica = [o, o, PLOCHA[0] - o, PLOCHA[1] - o]; // okraj prestierania
  const r = ine.map((n) => {
    const p = ramec(veci[n]), von = [p[0] - 1.6, p[1] - 2.2, p[2] + 1.6, p[3] + 2.2];
    veci.forEach((v, i) => {
      if (ine.includes(i) || podNim(i)) return;
      const q = ramec(v), m = [p[0] - q[2], p[1] - q[3], q[0] - p[2], q[1] - p[3]], strana = m.indexOf(Math.max(...m)); // na ktorej strane je sused
      if (prekryv(von, q) > 0) von[strana] = strana < 2 ? Math.min(Math.max(von[strana], q[strana + 2] - 0.6), p[strana] + 1) : Math.max(Math.min(von[strana], q[strana - 2] + 0.6), p[strana] - 1);
    });
    return von.map((x, i) => (i < 2 ? Math.max(hranica[i], x) : Math.min(hranica[i], x)));
  });
  const [p, q] = r;
  if (q && prekryv(p, q) > -3) r.splice(0, 2, [0, 1, 2, 3].map((i) => Math[i < 2 ? 'min' : 'max'](p[i], q[i])));
  return `<g class="ch-inak" fill="#BDE5C0" stroke="#1E6B45" stroke-width="1.6">${r.map(([a, b, c, d]) => `<rect x="${a.toFixed(1)}" y="${b.toFixed(1)}" width="${(c - a).toFixed(1)}" height="${(d - b).toFixed(1)}" rx="5"/>`).join('')}</g>`;
}

/** Jedno prestreté miesto. chyba = null alebo [druh, a, b], ukaz = čo je inak, má zelený podklad a čo chýba, je na ňom nakreslené slabo. */
export function miestoSvg(s, chyba, ukaz = false) {
  const S = STOLY[s], [w, h] = PLOCHA, [druh, a, b] = chyba || [];
  const veci = S.m.map((m, i) => {
    const [v, x, y, o = 0, k = 1] = m;
    if (druh === INA && a === i) return nahrada(S, i, b) || m;
    if (druh === VYMENA && (i === a || i === b)) { const [, x2, y2, o2 = 0, k2 = 1] = S.m[i === a ? b : a]; return zmesti(S, [v, x2, y2, o2, v > 4 ? k2 : k], [a, b]) || m; }
    return [v, x, y, druh === OPACNE && a === i ? o + 180 : o, k];
  });
  if (druh === NAVYSE) veci.push([a, ...S.navyse, 90]);
  const ine = druh === NAVYSE ? [S.m.length] : druh === VYMENA ? [a, b] : chyba ? [a] : [];
  const kresli = (v, i) => (druh !== CHYBA || a !== i ? vecNa(...v) : ukaz ? `<g opacity=".45">${vecNa(...v)}</g>` : '');
  // Podklad nesmie nič zakryť: pod ním ostane iba tanier, na ktorom vec leží, susedné veci sú nad ním (pripomienka 1. 1. 2027: „prekrýva sa to“).
  const podNim = (i) => !ine.includes(i) && ine.some((n) => podNou(veci[i], veci[n]));
  const obsah = ukaz && chyba ? veci.map((v, i) => (podNim(i) ? kresli(v, i) : '')).join('') + podklad(veci, ine, podNim) + veci.map((v, i) => (podNim(i) ? '' : kresli(v, i))).join('') : veci.map(kresli).join('');
  return `<svg class="t-svg ch-svg" viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect x=".8" y=".8" width="${w - 1.6}" height="${h - 1.6}" rx="7" fill="#F8ECD9" stroke="#C9A77C" stroke-width="1.2"/>${obsah}</svg>`;
}

const T = {
  sk: { jedno: 'Ťukni na obrázok, ktorý je iný ako ostatné.', dve: 'Dva obrázky sú iné ako ostatné. Ťukni na ne a potom na Hotovo.', viac: 'Niektoré obrázky sú iné ako ostatné. Ťukni na všetky také a potom na Hotovo.',
    hotovo: 'Hotovo', nap: 'Porovnaj príbory, potom poháre.', napViac: 'Iné obrázky sú {n}.', miesto: 'obrázok', miesta: 'obrázky', na: 'Obrázok {k}: {x}.', vys: 'Čo je inak, je vyznačené zelenou.',
    co: ['chýba {a}', 'navyše {a}', 'má tu byť {a}, nie {b}', '{a} a {b} sú naopak', '{a} leží opačne'] },
  cs: { jedno: 'Ťukni na obrázek, který je jiný než ostatní.', dve: 'Dva obrázky jsou jiné než ostatní. Ťukni na ně a potom na Hotovo.', viac: 'Některé obrázky jsou jiné než ostatní. Ťukni na všechny takové a potom na Hotovo.',
    hotovo: 'Hotovo', nap: 'Porovnej příbory, potom sklenice.', napViac: 'Jiné obrázky jsou {n}.', miesto: 'obrázek', miesta: 'obrázky', na: 'Obrázek {k}: {x}.', vys: 'Co je jinak, je vyznačené zeleně.',
    co: ['chybí {a}', 'navíc {a}', 'má tu být {a}, ne {b}', '{a} a {b} jsou naopak', '{a} leží obráceně'] },
  en: { jedno: 'Tap the picture that is different from the others.', dve: 'Two pictures are different from the others. Tap them, then Done.', viac: 'Some pictures are different from the others. Tap all of them, then Done.',
    hotovo: 'Done', nap: 'Compare the cutlery, then the glasses.', napViac: '{n} pictures are different.', miesto: 'picture', miesta: 'pictures', na: 'Picture {k}: {x}.', vys: 'The differences are marked in green.',
    co: ['the {a} is missing', '{a} should not be here', 'the {a} should be here, not the {b}', 'the {a} and the {b} are swapped', 'the {a} is upside down'] },
};
const vecNaMieste = (s, i) => STOLY[s].m[i][0];
function popisChyby(s, [druh, a, b], j) {
  const [x, y] = druh === NAVYSE ? [a] : druh === INA ? [vecNaMieste(s, a), b] : [vecNaMieste(s, a), druh === VYMENA ? vecNaMieste(s, b) : 0];
  return T[j].co[druh].replace('{a}', menoVeci(x, j)).replace('{b}', menoVeci(y ?? 0, j));
}
const popisy = ({ s, miesta, chyby, j }) => miesta.map((m, i) => T[j].na.replace('{k}', m + 1).replace('{x}', popisChyby(s, chyby[i], j))).join(' ');
const vzostupne = (p) => [...p].sort((a, b) => a - b);
const kde = (miesta, j) => `${miesta.length > 1 ? T[j].miesta : T[j].miesto} ${vzostupne(miesta).map((i) => i + 1).join(', ')}`;

export default {
  id: 'chybastol',
  nazov: 'Nájdi chybu na stole',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const [n, zlych, povedat, z] = UROVNE[u - 1];
    let s, chyby = [];
    while (chyby.length < zlych) {
      s = rng.vyber([...STOLY.keys()].filter((i) => zlych < 3 || i !== 0)); // na raňajky sa tri rôzne chyby hľadajú priľahko
      chyby = [];
      // každá chyba sa týka iných vecí, aby aj pri troch chybných miestach väčšina ukazovala, ako to má byť
      for (const x of rng.zamiesaj(mozneChyby(s, z))) if (chyby.length < zlych && !chyby.some((y) => dotknute(y).some((m) => dotknute(x).includes(m)))) chyby.push(x);
    }
    const miesta = vzostupne(rng.zamiesaj([...Array(n).keys()]).slice(0, zlych));
    const data = { s, n, miesta, chyby, j };
    return {
      zadanie: zlych === 1 ? t.jedno : povedat ? t.dve : t.viac,
      odpoved: miesta.join(','),
      odpovedText: zlych === 1 ? popisy(data) : kde(miesta, j), // pri viacerých presne ukáže, čo je inak, zelený podklad na náhľade
      napoveda: povedat ? t.nap : t.napViac.replace('{n}', zlych),
      vysvetlenie: zlych === 1 ? popisy(data) : t.vys, // tri dlhé vety by sa na telefón nezmestili
      data,
    };
  },

  over(uloha, vstup) { return Array.isArray(vstup) && vzostupne(vstup).join(',') === uloha.odpoved; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { s, n, miesta, chyby, j } = uloha.data;
    const jedno = miesta.length === 1, t = T[j];
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: 't-ch',
      html: `<div class="ch-miesta ch-${n}">${Array.from({ length: n }, (_, i) => `<button type="button" class="ch-m" data-v="${i}" aria-label="${t.miesto} ${i + 1}">${miestoSvg(s, chyby[miesta.indexOf(i)])}<b>${i + 1}</b></button>`).join('')}</div>`,
      hotovo: jedno ? '' : t.hotovo,
    });
    const tl = k.$$('.ch-m');
    const ukaz = () => miesta.forEach((m, i) => { tl[m].querySelector('svg').outerHTML = miestoSvg(s, chyby[i], true); });
    if (!jedno) {
      const v = vyberViac(k, '.ch-miesta', '.ch-m', miesta, priOdpovedi);
      return { ...v, spravne(veta) { ukaz(); v.spravne(veta); }, ukazOdpoved(text, vysvetlenie) { ukaz(); v.ukazOdpoved(text, vysvetlenie); } };
    }
    let zamknute = false, posledne = -1;
    k.$('.ch-miesta').addEventListener('click', (e) => { // jedno ťuknutie rovno odpovie
      const b = e.target.closest('.ch-m');
      if (!b || b.disabled || zamknute) return;
      zamknute = true;
      posledne = Number(b.dataset.v);
      priOdpovedi([posledne]);
    });
    const koniec = (trieda) => { tl.forEach((b) => { b.disabled = true; }); tl[miesta[0]].classList.add(trieda); ukaz(); };
    return {
      napoveda(veta, text) { tl[posledne].disabled = true; tl[posledne].classList.add('vyradena'); k.rada(veta, text); zamknute = false; },
      spravne(veta) { koniec('ok'); k.dobre(veta); },
      ukazOdpoved(_t, vysvetlenie) { koniec('ok'); k.riesenie(vysvetlenie); },
    };
  },

  popisOdpovede: (vstup, uloha) => kde(vstup, uloha.data.j),
  popisSpravnej: (uloha) => uloha.odpovedText,
  obrazok: ({ data: d }, vstupy) => ({ s: d.s, n: d.n, ok: d.miesta, c: d.chyby, v: [...new Set(vstupy.filter(Array.isArray).flat())] }),
  nahlad(x) {
    if (cele(x.s, 0, STOLY.length - 1) === null || ![3, 4, 6].includes(x.n) || !celePole(x.ok, 0, x.n - 1, 3) || !x.ok.length || !celePole(x.v, 0, x.n - 1, 6) || !Array.isArray(x.c) || x.c.length !== x.ok.length) return '';
    const S = STOLY[x.s], miesto = (i) => cele(i, 0, S.m.length - 1) !== null;
    const platna = (c) => Array.isArray(c) && [miesto(c[1]), S.navyse && platnaVec(c[1]), miesto(c[1]) && platnaVec(c[2]), miesto(c[1]) && miesto(c[2]), miesto(c[1])][c[0]];
    if (!x.c.every(platna)) return '';
    const stav = (i) => (x.ok.includes(i) ? 'ok' : x.v.includes(i) ? 'zle' : '');
    return `<div class="nh-ch">${Array.from({ length: x.n }, (_, i) => `<span class="nh-m ${stav(i)}">${miestoSvg(x.s, x.c[x.ok.indexOf(i)], true)}<b>${i + 1}${{ ok: ' ✓', zle: ' ✗', '': '' }[stav(i)]}</b></span>`).join('')}</div>`;
  },
};
