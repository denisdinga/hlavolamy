// Typ úlohy: Bludisko — cesta zo štartu (vľavo hore) do cieľa (vpravo dole).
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

const VELKOST = [12, 14, 16, 18, 20, 22, 24, 26, 28, 30];
const SMERY = [[0, -1, 'h'], [1, 0, 'p'], [0, 1, 'd'], [-1, 0, 'l']]; // hore, vpravo, dole, vľavo
const OPACNY = { h: 'd', d: 'h', l: 'p', p: 'l' };

// Šípka na začiatku a hviezda v cieli, v políčku 1 × 1 presne v strede. Sú to tvary: znaky ▶ a ★ kladie každý prehliadač inam (na iPade boli vyššie).
export const ZNAK_START = 'M.35 .27L.75 .5L.35 .73z';
export const ZNAK_CIEL = 'M0.5 0.192L0.591 0.407L0.823 0.427L0.647 0.58L0.7 0.808L0.5 0.687L0.3 0.808L0.353 0.58L0.177 0.427L0.409 0.407z';
const znak = (d) => `<svg class="znak" viewBox="0 0 1 1" aria-hidden="true"><path d="${d}"/></svg>`;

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

  zobraz(kontajner, uloha, priOdpovedi) {
    const { n, bl, cesta: spravnaCesta } = uloha.data;
    kontajner.innerHTML = `
      <div class="bludisko-obal">
        <div class="list list-bludisko">
          <div class="bl-hore">
            <p class="popis">Ťahaj čiaru od šípky k hviezde — prstom alebo myšou.</p>
            <p class="spatna-vazba" role="status"></p>
            <p class="spatna-vazba merak" aria-hidden="true">Tadiaľ to nejde — je tam stena. Pokračuj od konca čiary.</p>
          </div>
          <div class="bludisko-okno">
            <div class="bludisko" style="--n:${n}" tabindex="0" aria-label="Bludisko ${n} krát ${n}. Šípkami sa hýbeš.">
              <svg class="ciara" aria-hidden="true"><polyline points=""/><circle r="0"/></svg>
            </div>
          </div>
        </div>
        <div class="bludisko-tlacidla">
          <button type="button" class="tl tl-druhotne" data-a="pomoc"><span>Pomôž mi</span><span class="merak" aria-hidden="true">Ukáž celú cestu</span></button>
          <button type="button" class="tl tl-druhotne" data-a="znova">Začať odznova</button>
          <button type="button" class="tl tl-druhotne" data-a="lupa" hidden>Celé bludisko</button>
        </div>
      </div>`;
    const mriezka = kontajner.querySelector('.bludisko');
    const svg = mriezka.querySelector('svg');
    const ciara = svg.querySelector('polyline');
    const bodka = svg.querySelector('circle');
    const vazba = kontajner.querySelector('.spatna-vazba');
    const tlPomoc = kontajner.querySelector('[data-a="pomoc"]');
    const okno = kontajner.querySelector('.bludisko-okno');
    const tlLupa = kontajner.querySelector('[data-a="lupa"]');

    // Telefón aj nízky tablet: pri veľkom bludisku by políčka mali okolo 20 px (ťažko sa do nich triafa). Vtedy ukážeme priblížený výrez s veľkými
    // políčkami, ktorý sa po každom ťahu posunie za koncom čiary. Tlačidlo prepne na celé bludisko.
    // Bludisko je stále to isté (úloha ani úroveň sa nemenia), mení sa iba pohľad.
    const POLE_LUPA = 36; // pravidlo: políčka bludiska min. 36 px
    let lupa = false;
    const lupaMa = () => mriezka.getBoundingClientRect().width / n < 28;
    const nastavLupu = (zap) => {
      lupa = zap;
      okno.classList.toggle('lupa', zap);
      mriezka.style.setProperty('--pole', zap ? POLE_LUPA + 'px' : '');
      tlLupa.textContent = zap ? 'Celé bludisko' : 'Priblížiť';
      kontajner.querySelector('.popis').textContent = zap
        ? 'Čiaru ťahaj od krúžku. Potiahnutím inde posunieš bludisko.'
        : 'Ťahaj čiaru od šípky k hviezde — prstom alebo myšou.';
      requestAnimationFrame(() => { prekresli(); centruj(false); });
    };
    const centruj = (plynule = true) => {
      if (!lupa) return;
      const [kx, ky] = cesta[cesta.length - 1];
      const s = mriezka.getBoundingClientRect().width / n;
      okno.scrollTo({
        left: (kx + .5) * s - okno.clientWidth / 2,
        top: (ky + .5) * s - okno.clientHeight / 2,
        behavior: plynule ? 'smooth' : 'auto',
      });
    };

    // Pri ťahaní v priblížení sa pohľad posúva za čiarou, aby pred prstom vždy ostali aspoň 3 políčka.
    const posunZaCiarou = () => {
      if (!lupa) return;
      const [kx, ky] = cesta[cesta.length - 1];
      const s = mriezka.getBoundingClientRect().width / n;
      const posun = (stred, zaciatok, sirka) => {
        const okraj = Math.min(3 * s, sirka / 3);
        return Math.min(0, stred - zaciatok - okraj) + Math.max(0, stred - zaciatok - sirka + okraj);
      };
      okno.scrollBy(posun((kx + .5) * s, okno.scrollLeft, okno.clientWidth), posun((ky + .5) * s, okno.scrollTop, okno.clientHeight));
    };

    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const d = document.createElement('div');
        d.className = 'pole';
        const o = bl[y][x];
        for (const s of 'hpdl') if (!o.includes(s)) d.classList.add('s-' + s);
        if (x === 0 && y === 0) { d.classList.add('start'); d.innerHTML = znak(ZNAK_START); }
        if (x === n - 1 && y === n - 1) { d.classList.add('ciel'); d.innerHTML = znak(ZNAK_CIEL); }
        mriezka.appendChild(d);
      }
    }

    let cesta = [[0, 0]];
    let pomoci = 0, hotovo = false, kreslim = false, posuv = null;

    const prekresli = () => {
      const r = mriezka.getBoundingClientRect();
      const s = r.width / n;
      svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
      ciara.setAttribute('points', cesta.map(([x, y]) => `${(x + .5) * s},${(y + .5) * s}`).join(' '));
      ciara.style.strokeWidth = Math.max(4, s * 0.34) + 'px';
      const [kx, ky] = cesta[cesta.length - 1];
      bodka.setAttribute('cx', (kx + .5) * s); bodka.setAttribute('cy', (ky + .5) * s);
      bodka.setAttribute('r', Math.max(6, s * 0.36));
    };
    const koniec = () => cesta[cesta.length - 1];
    const jeV = ([x, y]) => cesta.findIndex(([a, b]) => a === x && b === y);
    const hlaska = (t, trieda = 'napoveda') => { vazba.className = 'spatna-vazba ' + trieda; vazba.textContent = t; };

    const dokonci = () => {
      hotovo = true; kreslim = false;
      tlPomoc.disabled = true;
      kontajner.querySelector('[data-a="znova"]').disabled = true;
      priOdpovedi({ cesta, pomoci });
    };
    const skontrolujCiel = () => { const [x, y] = koniec(); if (x === n - 1 && y === n - 1) dokonci(); };

    // Posun na políčko p: späť po čiare, susedné, alebo celá rovná chodba.
    const chodNa = (p, tuk) => {
      if (hotovo) return;
      // Pri ťahaní čiara sleduje prst chodbami aj cez zákrutu (do 4 políčok) a za stenou sa sama neskráti.
      if (!tuk) {
        const kroky = najdiCestu(bl, koniec(), p).slice(1);
        if (kroky.length > 4) return;
        for (const q of kroky) { const j = jeV(q); cesta = j >= 0 ? cesta.slice(0, j + 1) : [...cesta, q]; }
        vazba.textContent = ''; prekresli(); skontrolujCiel(); return;
      }
      const i = jeV(p);
      if (i >= 0) { cesta = cesta.slice(0, i + 1); vazba.textContent = ''; prekresli(); return; }
      const chodba = rovnaChodba(bl, koniec(), p);
      if (chodba) {
        for (const q of chodba) { const j = jeV(q); cesta = j >= 0 ? cesta.slice(0, j + 1) : [...cesta, q]; }
        vazba.textContent = ''; prekresli(); skontrolujCiel(); return;
      }
      hlaska('Tadiaľ to nejde — je tam stena. Pokračuj od konca čiary.');
    };

    const polickoZBodu = (e) => {
      const r = mriezka.getBoundingClientRect();
      const x = Math.floor((e.clientX - r.left) / (r.width / n));
      const y = Math.floor((e.clientY - r.top) / (r.height / n));
      return x >= 0 && y >= 0 && x < n && y < n ? [x, y] : null;
    };

    mriezka.addEventListener('pointerdown', (e) => {
      if (hotovo) return;
      const p = polickoZBodu(e); if (!p) return;
      e.preventDefault();
      mriezka.setPointerCapture(e.pointerId);
      // V priblížení: ťah od krúžku (konca čiary) kreslí, ťah inde posúva bludisko. Krátke ťuknutie platí ako doteraz.
      if (lupa) {
        const s = mriezka.getBoundingClientRect().width / n;
        const r = mriezka.getBoundingClientRect();
        const [kx, ky] = koniec();
        if (Math.hypot(e.clientX - r.left - (kx + .5) * s, e.clientY - r.top - (ky + .5) * s) > 1.5 * s) {
          posuv = { x: e.clientX, y: e.clientY, left: okno.scrollLeft, top: okno.scrollTop, p, pohol: false };
          return;
        }
      }
      kreslim = true;
      chodNa(p, true);
    });
    mriezka.addEventListener('pointermove', (e) => {
      if (posuv) {
        const dx = e.clientX - posuv.x, dy = e.clientY - posuv.y;
        if (Math.hypot(dx, dy) > 10) posuv.pohol = true;
        if (posuv.pohol) okno.scrollTo(posuv.left - dx, posuv.top - dy);
        return;
      }
      if (!kreslim || hotovo) return;
      const p = polickoZBodu(e); if (!p) return;
      const [kx, ky] = koniec();
      if (p[0] === kx && p[1] === ky) return;
      chodNa(p, false);
      posunZaCiarou();
    });
    const pusti = (e) => {
      if (posuv) {
        const { p, pohol } = posuv; posuv = null;
        if (!pohol && e.type === 'pointerup') { chodNa(p, true); centruj(); }
        return; // po posunutí ostane pohľad tam, kam ho hráč dal
      }
      kreslim = false; centruj();
    };
    mriezka.addEventListener('pointerup', pusti);
    mriezka.addEventListener('pointercancel', pusti);

    mriezka.addEventListener('keydown', (e) => {
      const smer = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      if (!smer || hotovo) return;
      e.preventDefault();
      const [kx, ky] = koniec();
      const p = [kx + smer[0], ky + smer[1]];
      if (suSusedia(bl, [kx, ky], p)) { chodNa(p, false); centruj(); } else hlaska('Tadiaľ je stena.');
    });

    kontajner.querySelector('.bludisko-tlacidla').addEventListener('click', (e) => {
      const a = e.target.closest('button')?.dataset.a;
      if (!a || hotovo) return;
      if (a === 'lupa') { nastavLupu(!lupa); return; }
      if (a === 'znova') { cesta = [[0, 0]]; vazba.textContent = ''; prekresli(); centruj(); return; }
      pomoci++;
      if (pomoci >= 2) {
        cesta = spravnaCesta.slice();
        hotovo = true; tlPomoc.disabled = true; // druhé ťuknutie počas 0,7 s už nič nezapíše
        hlaska('Toto je celá cesta do cieľa.', 'ukazana');
        if (lupa) nastavLupu(false); else prekresli();
        setTimeout(dokonci, 700);
        return;
      }
      let zhoda = 0;
      while (zhoda < cesta.length && zhoda < spravnaCesta.length &&
             cesta[zhoda][0] === spravnaCesta[zhoda][0] && cesta[zhoda][1] === spravnaCesta[zhoda][1]) zhoda++;
      const kroky = Math.max(3, Math.ceil(spravnaCesta.length / 3));
      cesta = spravnaCesta.slice(0, Math.min(spravnaCesta.length - 1, zhoda + kroky));
      hlaska('Ukázal som kúsok cesty. Pokračuj odtiaľto.');
      tlPomoc.firstElementChild.textContent = 'Ukáž celú cestu'; // šírka tlačidla je od začiatku na dlhší nápis, nič sa neposunie
      prekresli(); centruj();
    });

    new ResizeObserver(prekresli).observe(mriezka);
    requestAnimationFrame(prekresli);
    if (lupaMa()) { tlLupa.hidden = false; nastavLupu(true); }

    return {
      napoveda() {}, ukazOdpoved() {},
      spravne(veta) { vazba.className = 'spatna-vazba spravne'; vazba.innerHTML = `<strong>${veta}</strong> Si v cieli.`; },
    };
  },

  vysledok(vstup) {
    if (vstup.pomoci === 0) return 'prvy';
    if (vstup.pomoci === 1) return 'druhy';
    return 'ukazane';
  },
};
