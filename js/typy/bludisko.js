// Typ úlohy: Bludisko — cesta zo štartu (vľavo hore) do cieľa (vpravo dole).
// Spoločné pre obe appky (súbor je v oboch ten istý, stráži to memo/testy/ulohy.mjs), vzhľad je v css/spolocne.css. Solmeo má iba menšie veľkosti (typy-memo/lahke.js).
//
// Na začiatku vidno VŽDY celé bludisko, nech je akékoľvek veľké (testovanie 23. 12. 2026 a spätná väzba 1. 1. 2027: „ukázalo ho zväčšené a musel ho posúvať“).
// Priblížiť a oddialiť sa dá tlačidlami + a −, priblížené sa posúva prstom.
//
// Ovládanie (ako ceruzkou):
//  - ťahaj prstom alebo myšou — čiara ide za prstom, cez steny neprejde
//  - ťuk na políčko v rovnej chodbe od konca čiary — čiara sa tam natiahne
//  - ťuk na čiaru (alebo ťah späť) — čiara sa skráti
//  - na PC šípky
//
// Úrovne: veľkosť mriežky (vždy sa vyberie bludisko s najdlhšou cestou z 5 kandidátov)
//  1 12×12  2 14×14  3 16×16  4 18×18  5 20×20  6 22×22  7 24×24  8 26×26  9 28×28  10 30×30
// Generátor „rastúci strom“ (napoly najnovšie, napoly náhodné políčko): dlhé kľukaté chodby
// aj veľa odbočiek a slepých uličiek. 8×8 bolo pre dedka „extrémne ľahké“ (2026-11-25).
//
// Bludisko je dokonalé (strom): medzi každými dvoma políčkami vedie práve jedna cesta.
// Výsledok: „prvy“ bez pomoci, „druhy“ po jednej pomoci, „ukazane“ keď sa ukázala celá cesta.
import { vyskaOkna } from '../okno.js';

const VELKOST = [12, 14, 16, 18, 20, 22, 24, 26, 28, 30];
const SMERY = [[0, -1, 'h'], [1, 0, 'p'], [0, 1, 'd'], [-1, 0, 'l']]; // hore, vpravo, dole, vľavo
const OPACNY = { h: 'd', d: 'h', l: 'p', p: 'l' };

// Šípka na začiatku a hviezda v cieli, v políčku 1 × 1 presne v strede. Sú to tvary: znaky ▶ a ★ kladie každý prehliadač inam (na iPade boli vyššie).
export const ZNAK_START = 'M.35 .27L.75 .5L.35 .73z';
export const ZNAK_CIEL = 'M0.5 0.192L0.591 0.407L0.823 0.427L0.647 0.58L0.7 0.808L0.5 0.687L0.3 0.808L0.353 0.58L0.177 0.427L0.409 0.407z';

// Vytvorí bludisko n×n algoritmom „rastúci strom“ (growing tree).
export function vytvorBludisko(rng, n) {
  const otvorene = Array.from({ length: n }, () => Array.from({ length: n }, () => new Set()));
  const navstivene = Array.from({ length: n }, () => Array(n).fill(false));
  const aktivne = [[0, 0]];
  navstivene[0][0] = true;
  while (aktivne.length) {
    const i = rng.dalsie() < 0.5 ? aktivne.length - 1 : Math.floor(rng.dalsie() * aktivne.length);
    const [x, y] = aktivne[i];
    const moznosti = SMERY.filter(([dx, dy]) => {
      const nx = x + dx, ny = y + dy;
      return nx >= 0 && ny >= 0 && nx < n && ny < n && !navstivene[ny][nx];
    });
    if (!moznosti.length) { aktivne.splice(i, 1); continue; }
    const [dx, dy, s] = rng.vyber(moznosti);
    const nx = x + dx, ny = y + dy;
    otvorene[y][x].add(s);
    otvorene[ny][nx].add(OPACNY[s]);
    navstivene[ny][nx] = true;
    aktivne.push([nx, ny]);
  }
  return otvorene.map(riadok => riadok.map(s => [...s].sort().join('')));
}

export function susedia(bl, x, y) {
  const n = bl.length;
  return SMERY.filter(([, , s]) => bl[y][x].includes(s))
    .map(([dx, dy]) => [x + dx, y + dy])
    .filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n);
}

const suSusedia = (bl, [ax, ay], [bx, by]) => susedia(bl, ax, ay).some(([x, y]) => x === bx && y === by);

// Rovná chodba z bodu `od` do `ciel` (rovnaký riadok/stĺpec, bez steny) → zoznam políčok, inak null.
export function rovnaChodba(bl, od, ciel) {
  const [ox, oy] = od, [cx, cy] = ciel;
  if (ox !== cx && oy !== cy) return null;
  const dx = Math.sign(cx - ox), dy = Math.sign(cy - oy);
  const kroky = [];
  let p = od;
  while (p[0] !== cx || p[1] !== cy) {
    const q = [p[0] + dx, p[1] + dy];
    if (!suSusedia(bl, p, q)) return null;
    kroky.push(q); p = q;
  }
  return kroky;
}

export function najdiCestu(bl, od = [0, 0], ciel = [bl.length - 1, bl.length - 1]) {
  const n = bl.length;
  const kluc = ([x, y]) => y * n + x;
  const odkial = new Map([[kluc(od), null]]);
  const rad = [od];
  while (rad.length) {
    const p = rad.shift();
    if (p[0] === ciel[0] && p[1] === ciel[1]) break;
    for (const s of susedia(bl, p[0], p[1])) {
      if (!odkial.has(kluc(s))) { odkial.set(kluc(s), p); rad.push(s); }
    }
  }
  if (!odkial.has(kluc(ciel))) return null;
  const cesta = [];
  for (let p = ciel; p; p = odkial.get(kluc(p))) cesta.unshift(p);
  return cesta;
}

/* ================= Zobrazenie ================= */

const NAJVACSIE = 64;  // px na políčko pri priblížení
const NAJMENSIE = 7;   // px; celé bludisko 30 × 30 sa tak zmestí aj na najmenší telefón
const DOPREDU = 8;     // o koľko políčok po chodbách môže čiara „doskočiť“ za prstom
const NASPAT = 12;     // koľko políčok sa pri tom môže vrátiť (prst omylom zašiel do vedľajšej odbočky)

/** Veľkosti políčka, medzi ktorými sa prepína: [celé bludisko, priblížené, …]. */
export function stupnePriblizenia(cele) {
  const s = [cele];
  for (const nasobok of [1.6, 2.4, 3.4]) {
    const v = Math.round(cele * nasobok);
    if (v >= s[s.length - 1] + 6 && v <= NAJVACSIE) s.push(v);
  }
  if (s[s.length - 1] < 36) s.push(40); // aspoň raz sa dá priblížiť na pohodlnú veľkosť
  return s;
}

/** Bludisko ako strom od štartu: do každého políčka (y · n + x) vedie práve jedna cesta. */
export function strom(bl) {
  const n = bl.length, rodic = Array(n * n).fill(-1), hlbka = Array(n * n).fill(0), rad = [[0, 0]];
  for (const [x, y] of rad) {
    for (const [a, b] of susedia(bl, x, y)) {
      if (b * n + a === rodic[y * n + x]) continue;
      rodic[b * n + a] = y * n + x; hlbka[b * n + a] = hlbka[y * n + x] + 1; rad.push([a, b]);
    }
  }
  return { n, rodic, hlbka };
}

/** Kam príde koniec čiary (políčko `k`), keď je prst na [fx, fy]: políčko pri prste, do ktorého sa dá po chodbách dôjsť na pár krokov.
    `blizko` = ako ďaleko od prsta smie byť. Keď také nie je, ostane, kde je. Pri rovnakej vzdialenosti vyhrá to, kam je to po chodbách bližšie. */
export function zaPrstom({ n, rodic, hlbka }, k, [fx, fy], blizko) {
  let kam = k, cena = Math.hypot(fx - (k % n) - .5, fy - Math.floor(k / n) - .5) - .05;
  for (let y = Math.max(0, Math.floor(fy - blizko - .5)); y <= Math.min(n - 1, Math.ceil(fy + blizko)); y++) {
    for (let x = Math.max(0, Math.floor(fx - blizko - .5)); x <= Math.min(n - 1, Math.ceil(fx + blizko)); x++) {
      const d = Math.hypot(fx - x - .5, fy - y - .5);
      if (d >= blizko) continue;
      let a = k, b = y * n + x, spat = 0, vpred = 0;
      while (a !== b && spat <= NASPAT && vpred <= DOPREDU) {
        if (hlbka[a] >= hlbka[b]) { a = rodic[a]; spat++; } else { b = rodic[b]; vpred++; }
      }
      const c = d + .1 * (spat + vpred);
      if (a === b && spat <= NASPAT && vpred <= DOPREDU && c < cena) { cena = c; kam = y * n + x; }
    }
  }
  return kam;
}

/** Cesta zo štartu do políčka `k` ako zoznam [x, y]. */
const zoStartu = ({ n, rodic }, k) => { const c = []; for (let q = k; q >= 0; q = rodic[q]) c.unshift([q % n, Math.floor(q / n)]); return c; };

const stenyCesta = (bl) => {
  const n = bl.length;
  let d = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (x < n - 1 && !bl[y][x].includes('p')) d += `M${x + 1} ${y}v1`;
      if (y < n - 1 && !bl[y][x].includes('d')) d += `M${x} ${y + 1}h1`;
    }
  }
  return d;
};

// Krátke vety: na telefóne najviac dva riadky, o to väčšie je bludisko.
const ZADANIE = ['Veď čiaru prstom od zelenej šípky k oranžovej hviezde.', 'Veď čiaru myšou od zelenej šípky k oranžovej hviezde.'];
const PRIBLIZENE = 'Ťahom od krúžku kreslíš, inde posúvaš bludisko.';
const STENA = 'Tadiaľ to nejde, je tam stena. Pokračuj od krúžku.';

export function zobrazBludisko(kontajner, uloha, priOdpovedi) {
  const { n, bl, cesta: spravnaCesta } = uloha.data;
  const zadanie = ZADANIE[window.matchMedia('(hover: hover) and (pointer: fine)').matches ? 1 : 0];
  kontajner.innerHTML = `
    <div class="bludisko-obal">
      <div class="list list-bludisko">
        <div class="bl-hore">
          <p class="popis">${zadanie}</p>
          <p class="spatna-vazba" role="status"></p>
          ${[STENA, zadanie, PRIBLIZENE].map((t) => `<p class="spatna-vazba merak" aria-hidden="true">${t}</p>`).join('')}
        </div>
        <div class="bludisko-okno">
          <div class="bludisko" style="--n:${n};--pole:12px" tabindex="0" aria-label="Bludisko ${n} krát ${n}. Šípkami sa hýbeš.">
            <svg viewBox="0 0 ${n} ${n}" aria-hidden="true">
              <rect class="bl-start" x="0" y="0" width="1" height="1"/>
              <rect class="bl-ciel" x="${n - 1}" y="${n - 1}" width="1" height="1"/>
              <path class="bl-steny" d="${stenyCesta(bl)}"/>
              <polyline class="bl-ciara" points=""/>
              <circle class="bl-hlava" cx="0.5" cy="0.5" r="0.4"/>
              <path class="bl-znak" d="${ZNAK_START}"/>
              <path class="bl-znak" transform="translate(${n - 1} ${n - 1})" d="${ZNAK_CIEL}"/>
            </svg>
          </div>
        </div>
      </div>
      <div class="bludisko-tlacidla">
        <button type="button" class="tl tl-druhotne" data-a="menej" disabled><b>−</b> Oddialiť</button>
        <button type="button" class="tl tl-druhotne" data-a="viac"><b>+</b> Priblížiť</button>
        <button type="button" class="tl tl-druhotne" data-a="pomoc"><span>Pomôž mi</span><span class="merak" aria-hidden="true">Ukáž celú cestu</span></button>
        <button type="button" class="tl tl-druhotne" data-a="znova">Začať odznova</button>
      </div>
    </div>`;
  const obal = kontajner.querySelector('.bludisko-obal');
  const okno = kontajner.querySelector('.bludisko-okno');
  const mriezka = kontajner.querySelector('.bludisko');
  const tlacidla = obal.querySelector('.bludisko-tlacidla');
  const svg = mriezka.querySelector('svg');
  const ciara = svg.querySelector('.bl-ciara');
  const hlava = svg.querySelector('.bl-hlava');
  const hore = kontajner.querySelector('.bl-hore');
  const vazba = kontajner.querySelector('.spatna-vazba');
  const popis = kontajner.querySelector('.popis');
  const tl = (a) => kontajner.querySelector(`[data-a="${a}"]`);
  const tlPomoc = tl('pomoc');

  let cesta = [[0, 0]];
  let pomoci = 0, hotovo = false, kreslim = false, posuv = null, prst = null;
  let stupne = [24], z = 0; // z = 0: celé bludisko
  const vetvy = strom(bl);

  const koniec = () => cesta[cesta.length - 1];
  const jeV = ([x, y]) => cesta.findIndex(([a, b]) => a === x && b === y);
  const veta = (html, trieda) => { vazba.className = `spatna-vazba ${trieda}`; vazba.innerHTML = html; hore.classList.toggle('ma-vetu', !!html); }; // veta stojí na mieste zadania
  const hlaska = (t, trieda = 'napoveda') => veta(t, trieda);
  const zmaz = () => { if (vazba.textContent) veta('', ''); };
  const pridaj = (q) => { const j = jeV(q); cesta = j >= 0 ? cesta.slice(0, j + 1) : [...cesta, q]; };
  const px = (kolko) => kolko / stupne[z]; // px → políčka: prst je rovnako široký, aj keď sú políčka malé

  const prekresli = () => {
    ciara.setAttribute('points', cesta.map(([x, y]) => `${x + .5},${y + .5}`).join(' '));
    const [kx, ky] = koniec();
    hlava.setAttribute('cx', kx + .5);
    hlava.setAttribute('cy', ky + .5);
  };

  /* ---------- veľkosť a priblíženie ---------- */

  const centruj = () => {
    if (!z) return;
    const s = stupne[z];
    const [kx, ky] = koniec();
    okno.scrollLeft = (kx + .5) * s - okno.clientWidth / 2;
    okno.scrollTop = (ky + .5) * s - okno.clientHeight / 2;
  };

  const nastav = () => {
    mriezka.style.setProperty('--pole', `${stupne[z]}px`);
    okno.classList.toggle('priblizene', z > 0);
    const bok = `${n * stupne[0] + 8}px`; // okno má stále veľkosť celého bludiska (+ vonkajšia stena)
    okno.style.width = bok;
    okno.style.height = bok;
    hlava.setAttribute('r', Math.max(.4, px(6.4))); // krúžok na konci čiary nájde oko aj pri malých políčkach
    hlava.style.strokeWidth = Math.max(.14, px(2.2));
    tl('menej').disabled = hotovo || z === 0;
    tl('viac').disabled = hotovo || z >= stupne.length - 1;
    const text = z > 0 ? PRIBLIZENE : zadanie;
    if (popis.dataset.z !== String(z > 0)) { popis.dataset.z = String(z > 0); popis.textContent = text; }
  };

  // Celé bludisko sa musí zmestiť na šírku karty aj na výšku obrazovky (s tlačidlami).
  const prisposob = () => {
    if (!mriezka.isConnected) return;
    const karta = okno.closest('.list');
    const styl = getComputedStyle(karta);
    const sirka = karta.clientWidth - parseFloat(styl.paddingLeft) - parseFloat(styl.paddingRight) - 8;
    const okraj = Math.max(6, parseFloat(getComputedStyle(kontajner.closest('.obsah') || obal).paddingBottom) || 0) + 8; // 8 = vonkajšia stena bludiska
    // Telefón naležato: popis je vedľa bludiska, výšku teda určuje iba bludisko samo (css/spolocne.css).
    const nalezato = window.matchMedia('(min-width: 601px) and (max-height: 500px)').matches;
    okno.style.height = '0px';
    const volnaVyska = () => {
      if (nalezato) return vyskaOkna() - okno.getBoundingClientRect().top - window.scrollY - parseFloat(styl.paddingBottom) - 16;
      let spodok = karta.getBoundingClientRect().bottom + window.scrollY;
      if (tlacidla.offsetTop >= karta.offsetTop + karta.offsetHeight - 1) spodok += tlacidla.offsetHeight + (parseFloat(getComputedStyle(obal).rowGap) || 0); // tlačidlá pod kartou
      return vyskaOkna() - spodok - okraj;
    };
    tlacidla.classList.remove('v-rade');
    let vyska = volnaVyska();
    if (vyska < sirka) { tlacidla.classList.add('v-rade'); vyska = volnaVyska(); } // nízky telefón: štyri tlačidlá v jednom rade, bludisko je o to väčšie
    const pole = Math.min(sirka, vyska) / n;
    stupne = stupnePriblizenia(Math.max(NAJMENSIE, Math.min(60, pole < 16 ? Math.floor(pole * 2) / 2 : Math.floor(pole))));
    z = Math.min(z, stupne.length - 1);
    nastav();
    centruj();
  };
  mriezka.addEventListener('zmesti', prisposob); // volá appka po zobrazení a pri zmene okna (telefon.js, v Solmeu zmesti.js)

  /* ---------- kreslenie ---------- */

  const dokonci = () => {
    hotovo = true; kreslim = false;
    tlPomoc.disabled = true;
    tl('znova').disabled = true;
    tl('menej').disabled = true;
    tl('viac').disabled = true;
    priOdpovedi({ cesta, pomoci });
  };
  const skontrolujCiel = () => { const [x, y] = koniec(); if (x === n - 1 && y === n - 1) dokonci(); };

  /** Kam sa dá z konca čiary dôjsť rovno (na štyri strany po najbližšiu stenu). */
  const rovno = () => SMERY.flatMap(([dx, dy]) => {
    const v = [];
    for (let p = koniec(), q; suSusedia(bl, p, q = [p[0] + dx, p[1] + dy]); p = q) v.push(q);
    return v;
  });

  // Ťuk: späť po čiare, susedné políčko alebo celá rovná chodba. Políčko môže byť menšie než prst, preto platí aj ťuknutie tesne vedľa.
  const tukni = ([fx, fy]) => {
    if (hotovo) return;
    const od = ([x, y]) => Math.hypot(fx - x - .5, fy - y - .5);
    const p = policko([fx, fy]);
    const ciel = p && (jeV(p) >= 0 || rovnaChodba(bl, koniec(), p)) ? p
      : [...rovno(), ...cesta].filter((q) => od(q) <= px(14)).sort((a, b) => od(a) - od(b))[0];
    if (!ciel) { hlaska(STENA); return; }
    if (jeV(ciel) >= 0) pridaj(ciel); else rovnaChodba(bl, koniec(), ciel).forEach(pridaj);
    zmaz(); prekresli(); skontrolujCiel();
  };

  // Ťah: čiara ide za prstom, aj keď prst trochu ujde cez stenu.
  const sleduj = (f) => {
    if (hotovo) return;
    const [kx, ky] = koniec(), k = ky * n + kx, kam = zaPrstom(vetvy, k, f, Math.max(.9, px(11)));
    if (kam === k) return;
    cesta = zoStartu(vetvy, kam);
    zmaz(); prekresli(); skontrolujCiel();
  };

  // Pri rýchlom ťahu ohlási prehliadač polohu prsta iba raz za niekoľko políčok. Prejdú sa všetky medzi tým, inak by čiara ostala stáť.
  const tahaj = (f) => {
    const [ox, oy] = prst || f;
    const kroky = Math.max(1, Math.ceil(Math.hypot(f[0] - ox, f[1] - oy) * 2));
    for (let i = 1; i <= kroky && !hotovo; i++) sleduj([ox + (f[0] - ox) * i / kroky, oy + (f[1] - oy) * i / kroky]);
    prst = f;
  };

  // Pri kreslení v priblížení sa pohľad posúva za čiarou, aby pred prstom ostali aspoň 2 políčka.
  const posunZaCiarou = () => {
    if (!z) return;
    const s = stupne[z];
    const [kx, ky] = koniec();
    const posun = (stred, zaciatok, sirka) => {
      const okraj = Math.min(2 * s, sirka / 3);
      return Math.min(0, stred - zaciatok - okraj) + Math.max(0, stred - zaciatok - sirka + okraj);
    };
    okno.scrollLeft += posun((kx + .5) * s, okno.scrollLeft, okno.clientWidth);
    okno.scrollTop += posun((ky + .5) * s, okno.scrollTop, okno.clientHeight);
  };

  const bod = (e) => {
    const r = svg.getBoundingClientRect();
    return [(e.clientX - r.left) / (r.width / n), (e.clientY - r.top) / (r.height / n)];
  };
  const policko = ([fx, fy]) => (fx >= 0 && fy >= 0 && fx < n && fy < n ? [Math.floor(fx), Math.floor(fy)] : null);

  mriezka.addEventListener('pointerdown', (e) => {
    if (hotovo) return;
    const f = bod(e);
    const [kx, ky] = koniec();
    const pri = Math.hypot(f[0] - kx - .5, f[1] - ky - .5) <= Math.max(1.5, px(24)); // prst začína pri konci čiary
    if (!pri && !policko(f)) return;
    e.preventDefault();
    mriezka.setPointerCapture(e.pointerId);
    if (z > 0 && !pri) { // priblížené a mimo konca: ťahom sa posúva bludisko, krátke ťuknutie platí
      posuv = { x: e.clientX, y: e.clientY, left: okno.scrollLeft, top: okno.scrollTop, f, pohol: false };
      return;
    }
    kreslim = true; prst = f;
    if (pri) sleduj(f); else tukni(f);
  });
  mriezka.addEventListener('pointermove', (e) => {
    if (posuv) {
      const dx = e.clientX - posuv.x, dy = e.clientY - posuv.y;
      if (Math.hypot(dx, dy) > 10) posuv.pohol = true;
      if (posuv.pohol) { okno.scrollLeft = posuv.left - dx; okno.scrollTop = posuv.top - dy; }
      return;
    }
    if (!kreslim || hotovo) return;
    const body = e.getCoalescedEvents?.() || [];
    for (const b of body.length ? body : [e]) tahaj(bod(b));
    posunZaCiarou();
  });
  const pusti = (e) => {
    if (posuv) {
      const { f, pohol } = posuv;
      posuv = null;
      if (!pohol && e.type === 'pointerup') tukni(f);
      return;
    }
    kreslim = false;
  };
  mriezka.addEventListener('pointerup', pusti);
  mriezka.addEventListener('pointercancel', pusti);

  // Šípky fungujú hneď, netreba najprv kliknúť do bludiska.
  document.addEventListener('keydown', function sipky(e) {
    if (!mriezka.isConnected) { document.removeEventListener('keydown', sipky); return; }
    const smer = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!smer || hotovo) return;
    e.preventDefault();
    const [kx, ky] = koniec();
    const p = [kx + smer[0], ky + smer[1]];
    if (suSusedia(bl, [kx, ky], p)) {
      pridaj(p); zmaz(); prekresli(); posunZaCiarou(); skontrolujCiel();
    } else hlaska('Tadiaľ je stena.');
  });

  tlacidla.addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (!a || hotovo) return;
    if (a === 'viac' || a === 'menej') {
      z = Math.max(0, Math.min(stupne.length - 1, z + (a === 'viac' ? 1 : -1)));
      nastav(); centruj();
      return;
    }
    if (a === 'znova') { cesta = [[0, 0]]; zmaz(); prekresli(); centruj(); return; }
    pomoci++;
    if (pomoci >= 2) {
      cesta = spravnaCesta.slice();
      hotovo = true; tlPomoc.disabled = true; // druhé ťuknutie počas 0,7 s už nič nezapíše
      hlaska('Toto je celá cesta do cieľa.', 'ukazana');
      z = 0; nastav(); prekresli();
      setTimeout(dokonci, 700);
      return;
    }
    let zhoda = 0;
    while (zhoda < cesta.length && zhoda < spravnaCesta.length
      && cesta[zhoda][0] === spravnaCesta[zhoda][0] && cesta[zhoda][1] === spravnaCesta[zhoda][1]) zhoda++;
    const kroky = Math.max(3, Math.ceil(spravnaCesta.length / 3));
    cesta = spravnaCesta.slice(0, Math.min(spravnaCesta.length - 1, zhoda + kroky));
    hlaska('Ukázal som kúsok cesty. Pokračuj odtiaľto.');
    tlPomoc.firstElementChild.textContent = 'Ukáž celú cestu'; // šírka tlačidla je od začiatku na dlhší nápis, nič sa neposunie
    prekresli(); centruj();
  });

  stupne = stupnePriblizenia(24);
  nastav();
  prekresli();

  return {
    napoveda() {}, ukazOdpoved() {},
    spravne(pochvala) { veta(`<strong>${pochvala}</strong> Si v cieli.`, 'spravne'); },
  };
}

export default {
  id: 'bludisko',
  nazov: 'Bludisko',
  urovne: 10,

  vytvor(rng, uroven) {
    const u = Math.min(10, Math.max(1, uroven));
    const n = VELKOST[u - 1];
    const kandidati = Array.from({ length: 5 }, () => {
      const bl = vytvorBludisko(rng, n);
      return { bl, cesta: najdiCestu(bl) };
    }).sort((a, b) => a.cesta.length - b.cesta.length);
    const vybrany = kandidati[kandidati.length - 1];
    return {
      zadanie: `Bludisko ${n}×${n}`,
      odpoved: vybrany.cesta.length,
      napoveda: 'Ukázal som kúsok cesty.',
      vysvetlenie: 'Takto vedie cesta do cieľa.',
      data: { n, bl: vybrany.bl, cesta: vybrany.cesta },
    };
  },

  over(uloha, vstup) {
    const { bl, n } = uloha.data;
    const cesta = Array.isArray(vstup) ? vstup : vstup?.cesta;
    if (!Array.isArray(cesta) || !cesta.length) return false;
    const [sx, sy] = cesta[0];
    const [cx, cy] = cesta[cesta.length - 1];
    if (sx !== 0 || sy !== 0 || cx !== n - 1 || cy !== n - 1) return false;
    for (let i = 1; i < cesta.length; i++) if (!suSusedia(bl, cesta[i - 1], cesta[i])) return false;
    return true;
  },

  zobraz: zobrazBludisko,

  vysledok(vstup) {
    if (vstup.pomoci === 0) return 'prvy';
    if (vstup.pomoci === 1) return 'druhy';
    return 'ukazane';
  },
};
