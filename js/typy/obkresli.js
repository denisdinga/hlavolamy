// Typ úlohy: Zamotané čiary (id `obkresli`; do 27. 12. 2026 sa prstom obkresľovala cesta). Hore sú veci, dole zástrčky (kohútiky, vlaky…) s písmenami, medzi nimi zamotané čiary.
// Otázka je vždy jedna: „Ktorá zástrčka patrí k lampe?“ Prstom alebo myšou sa dá ísť po čiare, ostáva za ním stopa ako po zvýrazňovači.
// Odpovedá sa ťuknutím na písmeno, alebo sa k nemu prst po čiare od krúžku dovedie. (Do 27. 12. 2026 sa tu iba obkresľovala cesta, bez otázky a bez cieľa.)
//
// Úrovne sú v UROVNE: viac čiar, viac krížení a viac krížení na tej hľadanej.
import { jazyk } from '../memo-ui.js';
import { podlaKola } from '../kolobeh.js';
import { karta, cele, celePole } from '../karta.js';

// [čiar, krížení od, do, z toho na hľadanej čiare aspoň]. Pri dvoch čiarach sa počet strieda, inak by odpoveď bola vždy na tej istej strane.
export const UROVNE = [[2, 1, 2, 1], [2, 3, 4, 3], [3, 3, 4, 2], [3, 5, 6, 3], [4, 5, 6, 3], [4, 7, 8, 4], [4, 9, 10, 5], [5, 9, 10, 5], [5, 11, 12, 6], [5, 13, 14, 7]];

const PISMENA = 'ABCDE';
const JAZYK_I = { sk: 0, cs: 1, en: 2 };
// Témy (poradie nemeniť, ide do náhľadu): [čo je dole, otázky, vety s odpoveďou, veci hore: [obrázok, sk, cs, en]]
export const TEMY = [
  ['🔌', ['Ktorá zástrčka patrí {x}?', 'Která zástrčka patří {x}?', 'Which plug belongs to {x}?'],
    ['Zástrčka {p} patrí {x}.', 'Zástrčka {p} patří {x}.', 'Plug {p} belongs to {x}.'],
    [['💡', 'k lampe', 'k lampě', 'the lamp'], ['📺', 'k televízoru', 'k televizi', 'the TV'], ['📻', 'k rádiu', 'k rádiu', 'the radio'],
      ['☎️', 'k telefónu', 'k telefonu', 'the telephone'], ['💻', 'k počítaču', 'k počítači', 'the computer']]],
  ['🚰', ['Ktorý kohútik polieva {x}?', 'Který kohoutek zalévá {x}?', 'Which tap waters {x}?'],
    ['Kohútik {p} polieva {x}.', 'Kohoutek {p} zalévá {x}.', 'Tap {p} waters {x}.'],
    [['🌻', 'slnečnicu', 'slunečnici', 'the sunflower'], ['🌹', 'ružu', 'růži', 'the rose'], ['🌷', 'tulipán', 'tulipán', 'the tulip'],
      ['🌳', 'strom', 'strom', 'the tree'], ['🌵', 'kaktus', 'kaktus', 'the cactus']]],
  ['🚂', ['Ktorý vlak ide {x}?', 'Který vlak jede {x}?', 'Which train goes {x}?'],
    ['Vlak {p} ide {x}.', 'Vlak {p} jede {x}.', 'Train {p} goes {x}.'],
    [['🏖️', 'k moru', 'k moři', 'to the seaside'], ['🏔️', 'do hôr', 'do hor', 'to the mountains'], ['🏙️', 'do mesta', 'do města', 'to the city'],
      ['🌲', 'do lesa', 'do lesa', 'to the forest'], ['🏭', 'do továrne', 'do továrny', 'to the factory']]],
  ['🧶', ['Z ktorého klbka {x}?', 'Ze kterého klubka {x}?', 'Which ball of wool made {x}?'],
    ['Z klbka {p} {x}.', 'Z klubka {p} {x}.', 'Ball {p} made {x}.'],
    [['🧣', 'je šál', 'je šála', 'the scarf'], ['🧤', 'sú rukavice', 'jsou rukavice', 'the gloves'], ['🧦', 'sú ponožky', 'jsou ponožky', 'the socks'],
      ['🧸', 'je macko', 'je medvídek', 'the teddy bear'], ['👒', 'je klobúk', 'je klobouk', 'the hat']]],
  ['🚶', ['Ktorá cesta vedie {x}?', 'Která cesta vede {x}?', 'Which path leads {x}?'],
    ['Cesta {p} vedie {x}.', 'Cesta {p} vede {x}.', 'Path {p} leads {x}.'],
    [['🏰', 'na hrad', 'na hrad', 'to the castle'], ['⛪', 'ku kostolu', 'ke kostelu', 'to the church'], ['🏫', 'do školy', 'do školy', 'to the school'],
      ['🏠', 'k domu', 'k domu', 'to the house'], ['⛲', 'k fontáne', 'k fontáně', 'to the fountain']]],
  ['⛵', ['Ktorá loď pláva {x}?', 'Která loď pluje {x}?', 'Which boat sails {x}?'],
    ['Loď {p} pláva {x}.', 'Loď {p} pluje {x}.', 'Boat {p} sails {x}.'],
    [['🏝️', 'na ostrov', 'na ostrov', 'to the island'], ['🌋', 'k sopke', 'k sopce', 'to the volcano'], ['🐳', 'k veľrybe', 'k velrybě', 'to the whale'],
      ['🌉', 'k mostu', 'k mostu', 'to the bridge'], ['⚓', 'do prístavu', 'do přístavu', 'to the harbour']]],
];

const T = {
  sk: { ako: 'Choď po čiare a ťukni na písmeno.', nap: 'Začni pri krúžku a choď po čiare prstom až dole.' },
  cs: { ako: 'Jdi po čáře a ťukni na písmeno.', nap: 'Začni u kroužku a jdi po čáře prstem až dolů.' },
  en: { ako: 'Follow the line and tap the letter.', nap: 'Start at the circle and follow the line with your finger all the way down.' },
};
const otazka = (t, c, j) => TEMY[t][1][JAZYK_I[j]].replace('{x}', TEMY[t][3][c][1 + JAZYK_I[j]]);
const veta = (t, c, p, j) => TEMY[t][2][JAZYK_I[j]].replace('{p}', PISMENA[p]).replace('{x}', TEMY[t][3][c][1 + JAZYK_I[j]]);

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
function zamotaj(rng, n, krizeni) {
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
const svg = (obsah, trieda = '') => `<svg class="ob-svg ${trieda}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${obsah}</svg>`;
const vec = (e) => `<span class="t-emoji">${e}</span>`;

export default {
  id: 'obkresli',
  nazov: 'Zamotané čiary',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const [n, od, po, naHladanej] = UROVNE[u - 1];
    const t = Number.isInteger(kontext?.kolo) || Number.isInteger(kontext?.den) ? podlaKola(TEMY.map((_, i) => i), kontext) : rng.cislo(0, TEMY.length - 1);
    const veci = rng.zamiesaj(TEMY[t][3].map((_, i) => i)).slice(0, n);
    let rady, vhodne;
    do {
      rady = zamotaj(rng, n, rng.cislo(od, po));
      vhodne = drahy(n, rady).map((d, c) => [c, krizeniNa(d)]).filter(([, k]) => k >= naHladanej).map(([c]) => c);
    } while (!vhodne.length);
    const h = rng.vyber(vhodne);
    const ok = drahy(n, rady)[h].at(-1);
    return {
      zadanie: `<strong>${otazka(t, veci[h], j)}</strong><br>${T[j].ako}`,
      odpoved: ok,
      odpovedText: PISMENA[ok],
      napoveda: T[j].nap,
      vysvetlenie: veta(t, veci[h], ok, j),
      data: { t, veci, h, rady, j },
    };
  },

  over(uloha, vstup) { return vstup === uloha.odpoved; },

  /** Najdlhšia rada (spodok.js jej drží miesto). */
  rada: (uloha) => {
    const { t, veci, rady, h, j } = uloha.data;
    return `${drahy(veci.length, rady).map((d, c) => (c === h ? '' : veta(t, veci[c], d.at(-1), j))).sort((a, b) => b.length - a.length)[0]} ${uloha.napoveda}`;
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { t, veci, h, rady, j } = uloha.data;
    const n = veci.length, cesty = drahy(n, rady), ciel = (p) => cesty.findIndex((d) => d.at(-1) === p); // ktorá čiara končí pri písmene p
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: 't-ob',
      html: `<div class="ob-obal" style="--n:${n};--h:${h}">
          <div class="ob-hore">${veci.map((v, i) => `<span class="ob-vec${i === h ? ' ob-hladana' : ''}">${vec(TEMY[t][3][v][0])}</span>`).join('')}</div>
          <div class="ob-siet">${svg(siet(n, rady))}${svg(`<polyline class="ob-stopa"/><path class="ob-spravna" d="${ciaraD(n, cesty[h])}"/>`, 'ob-nad')}</div>
          <div class="ob-dole">${veci.map((_, p) => `<button type="button" class="ob-b" data-i="${p}">${vec(TEMY[t][0])}<b>${PISMENA[p]}</b></button>`).join('')}</div>
        </div>`,
    });
    const plocha = k.$('.ob-siet'), stopa = k.$('.ob-stopa'), tl = k.$$('.ob-b');
    let hotovo = false, zle = null, kreslim = false, body = [];
    const odpovedz = (p) => { if (!hotovo && !tl[p].disabled) { zle = p; priOdpovedi(p); } };
    k.$('.ob-dole').addEventListener('click', (e) => { const b = e.target.closest('.ob-b'); if (b) odpovedz(Number(b.dataset.i)); });

    // Stopa prsta: nič nehodnotí, iba ukazuje, kade už človek išiel. Kto prst zdvihne a pokračuje, stopa sa nestratí.
    const poloha = (e) => { const r = plocha.getBoundingClientRect(); return [(100 * (e.clientX - r.left)) / r.width, (100 * (e.clientY - r.top)) / r.height]; };
    const kresli = () => stopa.setAttribute('points', body.map((b) => b.map(c1).join(',')).join(' '));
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
    plocha.addEventListener('pointerup', (e) => { // prst dovedený od krúžku až k písmenu = odpoveď; kto skúša inú čiaru alebo ide zdola, iba kreslí
      if (!kreslim) return;
      kreslim = false;
      const [x, y] = poloha(e), zvysok = ((100 - y) / 100) * plocha.clientHeight;
      const odKruzku = body[0][1] < 30 && Math.floor((body[0][0] * n) / 100) === h;
      if (odKruzku && zvysok < 24 && zvysok > -100 && x >= 0 && x < 100) odpovedz(Math.floor((x * n) / 100));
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
      napoveda(v, text) { // vyskúšaná čiara zbledne a povie sa, kam vedie: ostane menej možností
        const c = ciel(zle);
        tl[zle].disabled = true;
        k.$$(`.ob-ciara[data-c="${c}"]`).forEach((x) => x.classList.add('ob-bleda'));
        k.rada(v, text ? `${veta(t, veci[c], zle, j)} ${text}` : '');
      },
      spravne(v) { koniec('ok'); k.sprava('spravne', `<strong>${v}</strong>`); },
      ukazOdpoved() { koniec('ukazana'); k.riesenie(uloha.vysvetlenie); },
    };
  },

  popisOdpovede: (vstup) => PISMENA[vstup] ?? '',
  obrazok: (uloha, vstupy) => ({ t: uloha.data.t, c: uloha.data.veci, h: uloha.data.h, r: uloha.data.rady, tl: vstupy.filter(Number.isInteger).slice(0, 4) }),
  nahlad(x) { // úlohy spred 27. 12. 2026 (obkresľovanie cesty) náhľad nemajú
    if (cele(x.t, 0, TEMY.length - 1) === null || !celePole(x.c, 0, 4, 5) || x.c.length < 2) return '';
    const n = x.c.length, h = cele(x.h, 0, n - 1);
    if (h === null || !Array.isArray(x.r) || x.r.length > 20 || !x.r.every((r) => celePole(r, 0, n - 2, 2))) return '';
    const cesta = drahy(n, x.r)[h], ok = cesta.at(-1);
    const stav = (p) => (p === ok ? 'ok' : Array.isArray(x.tl) && x.tl.includes(p) ? 'zle' : '');
    return `<div class="nh-ob"><div class="nh-ob-r">${x.c.map((v, i) => `<span${i === h ? ' class="nh-ob-h"' : ''}>${vec(TEMY[x.t][3][v][0])}</span>`).join('')}</div>${
      svg(`${siet(n, x.r)}<path class="ob-spravna" d="${ciaraD(n, cesta)}"/>`)}<div class="nh-ob-r">${
      x.c.map((_, p) => `<span class="nh-m ${stav(p)}">${vec(TEMY[x.t][0])}<b>${PISMENA[p]}${{ ok: ' ✓', zle: ' ✗', '': '' }[stav(p)]}</b></span>`).join('')}</div></div>`;
  },
};
