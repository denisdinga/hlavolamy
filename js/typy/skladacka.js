// Typ úlohy: Skladačka. Obrázok je rozhádzaný na dieliky; ťukni na dva a vymenia sa.
// Nedá sa pokaziť: skladá sa, kým obrázok nesedí.
//
// Dieliky ležia tesne pri sebe bez rámov (pripomienka 27. 12. 2026), delí ich iba tenká čiara. Medzi dvoma, ktoré k sebe
// naozaj patria, čiara zmizne a obrázok splynie. Vzor je zvlášť v paneli s nápisom, aby nevyzeral ako ďalší dielik.
//
// Úrovne (riadky×stĺpce): 1 2×2, jedna výmena  2 2×2  3 2×3  4 3×3, tri výmeny  5 3×3  6 3×3 bez vzoru
//   7 3×4  8 3×4 bez vzoru  9 4×4  10 4×4 bez vzoru
import { jazyk } from '../memo-ui.js';
import { poRade } from '../kolobeh.js';
import { karta, cele, celePole } from '../karta.js';
import { SCENKY } from '../data/scenky.js';

const UROVNE = [[2, 2, 1, true], [2, 2, 0, true], [2, 3, 0, true], [3, 3, 3, true], [3, 3, 0, true], [3, 3, 0, false], [3, 4, 0, true], [3, 4, 0, false], [4, 4, 0, true], [4, 4, 0, false]];
const JAZYK_I = { sk: 0, cs: 1, en: 2 };
const T = {
  sk: { popis: 'Zlož obrázok: ťukni na dva dieliky a vymenia sa.', nap: 'Začni rohmi a okrajmi.', ukaz: 'Ukáž obrázok', vzor: 'Vzor', takto: 'Takto má vyzerať hotový obrázok.', hotovo: 'Obrázok je zložený: {n}.', vymeny: 'výmen: {n}', dielik: 'dielik {k}' },
  cs: { popis: 'Slož obrázek: ťukni na dva dílky a vymění se.', nap: 'Začni rohy a okraji.', ukaz: 'Ukaž obrázek', vzor: 'Vzor', takto: 'Takhle má vypadat hotový obrázek.', hotovo: 'Obrázek je složený: {n}.', vymeny: 'výměn: {n}', dielik: 'dílek {k}' },
  en: { popis: 'Put the picture together: tap two pieces to swap them.', nap: 'Start with the corners and edges.', ukaz: 'Show the picture', vzor: 'Example', takto: 'This is how the finished picture looks.', hotovo: 'The picture is finished: {n}.', vymeny: 'swaps: {n}', dielik: 'piece {k}' },
};

/** Koľko výmen treba: počet dielikov mínus počet cyklov. */
export function minVymen(perm) {
  const videne = new Set();
  let cykly = 0;
  perm.forEach((_, i) => {
    if (videne.has(i)) return;
    cykly++;
    for (let k = i; !videne.has(k); k = perm[k]) videne.add(k);
  });
  return perm.length - cykly;
}

/** Sú niektoré dva dieliky správne pri sebe, ale na zlom mieste? Na začiatku nesmú: splynuli by, hoci ich nikto nezložil. */
export const spojeneMimo = (perm, c) => perm.some((d, i) => d !== i && ((i % c < c - 1 && d % c < c - 1 && perm[i + 1] === d + 1) || perm[i + c] === d + c));

export const dielik = (o, r, c, i, trieda = 'sk-obr') => {
  const w = 240 / c, h = 240 / r;
  return `<svg class="t-svg ${trieda}" viewBox="${(i % c) * w} ${Math.floor(i / c) * h} ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${SCENKY[o].svg()}</svg>`;
};
/**
 * Čiary nad dielikmi (plocha 240×240): „svy“ medzi susedmi, ktorí k sebe nepatria, a „dobre“ okolo dielikov na svojom mieste
 * (iba so vzorom). Dieliky, ktoré k sebe patria, tak splynú do jedného kusa obrázka.
 */
export function ciary(stav, r, c, vzor) {
  const w = 240 / c, h = 240 / r, ok = (i) => vzor && stav[i] === i;
  const zvisla = (x, y) => `M${x} ${y}v${h}`, vodorovna = (x, y) => `M${x} ${y}h${w}`;
  let svy = '', dobre = '';
  stav.forEach((d, i) => {
    const s = i % c, a = Math.floor(i / c), x = s * w, y = a * h;
    if (s < c - 1) {
      if (d % c === c - 1 || stav[i + 1] !== d + 1) svy += zvisla(x + w, y);
      if (ok(i) !== ok(i + 1)) dobre += zvisla(x + w, y);
    } else if (ok(i)) dobre += zvisla(240, y);
    if (a < r - 1) {
      if (stav[i + c] !== d + c) svy += vodorovna(x, y + h);
      if (ok(i) !== ok(i + c)) dobre += vodorovna(x, y + h);
    } else if (ok(i)) dobre += vodorovna(x, 240);
    if (ok(i) && !s) dobre += zvisla(0, y);
    if (ok(i) && !a) dobre += vodorovna(x, 0);
  });
  return { svy, dobre };
}
export const cely = (o, trieda) => `<svg class="t-svg ${trieda}" viewBox="0 0 240 240" aria-hidden="true">${SCENKY[o].svg()}</svg>`;

export default {
  id: 'skladacka',
  nazov: 'Skladačka',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const [r, c, vymen, vzor] = UROVNE[u - 1];
    const n = r * c;
    const o = poRade(rng, [...SCENKY.keys()], kontext);
    let perm;
    do {
      perm = [...Array(n).keys()];
      if (vymen) {
        // presne „vymen“ výmen na rôznych dielikoch
        const volne = rng.zamiesaj(perm.slice());
        for (let k = 0; k < vymen; k++) [perm[volne[2 * k]], perm[volne[2 * k + 1]]] = [perm[volne[2 * k + 1]], perm[volne[2 * k]]];
      } else perm = rng.zamiesaj(perm);
    } while ((!vymen && perm.some((x, i) => x === i)) || spojeneMimo(perm, c)); // bez „vymen“ nie je na mieste nič
    const nazov = SCENKY[o].nazov[JAZYK_I[j]];
    return {
      zadanie: T[j].popis,
      odpoved: [...Array(n).keys()].join(','),
      odpovedText: nazov,
      napoveda: T[j].nap,
      vysvetlenie: T[j].hotovo.replace('{n}', nazov),
      data: { o, r, c, perm, vzor, j },
    };
  },

  vysledok(vstup) { return vstup[0] <= 2 * vstup[1] ? 'prvy' : 'druhy'; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { o, r, c, perm, vzor, j } = uloha.data;
    const t = T[j];
    const stav = [...perm];
    const najmenej = minVymen(perm);
    const kusy = stav.map((_, i) => dielik(o, r, c, i));
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: 't-sk',
      html: `<div class="sk-vzor${vzor ? '' : ' sk-skryty'}">
          <div class="sk-text t-priebezne"><strong>${t.vzor}</strong>${vzor ? `<span>${t.takto}</span>` : `<button type="button" class="tl tl-druhotne sk-ukaz">${t.ukaz}</button>`}</div>
          <div class="sk-foto">${cely(o, 'sk-maly')}</div>
        </div>
        <div class="sk-plocha" style="--c:${c}">${stav.map((_, i) => `<button type="button" class="sk-d" data-i="${i}"></button>`).join('')}
          <svg class="t-svg sk-ciary" viewBox="0 0 240 240" aria-hidden="true"><path class="sk-svy"/><path class="sk-dobre"/></svg></div>`,
    });
    const panel = k.$('.sk-vzor'), plocha = k.$('.sk-plocha'), tl = k.$$('.sk-d');
    let prvy = null, vymen = 0, zamknute = false;
    const kresli = (i) => {
      tl[i].innerHTML = kusy[stav[i]];
      tl[i].setAttribute('aria-label', t.dielik.replace('{k}', stav[i] + 1));
    };
    const kresliCiary = () => {
      const { svy, dobre } = ciary(stav, r, c, vzor);
      k.$('.sk-svy').setAttribute('d', svy);
      k.$('.sk-dobre').setAttribute('d', dobre);
    };
    // Vymenené dieliky sa na nové miesto presunú, nech vidno, čo sa stalo. Hýbe sa iba kresba, tlačidlo stojí, takže aj rýchle
    // ďalšie ťuknutie trafí správny dielik. Percentá sú z veľkosti dielika (všetky sú rovnaké).
    const presun = (z, na) => {
      const kresba = tl[na].firstElementChild;
      if (!kresba.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const dx = ((z % c) - (na % c)) * 100, dy = (Math.floor(z / c) - Math.floor(na / c)) * 100;
      kresba.animate([{ transform: `translate(${dx}%, ${dy}%)`, zIndex: 2 }, { transform: 'none', zIndex: 2 }], { duration: 260, easing: 'ease-out' });
    };
    const dokonci = () => { // vzor už netreba: na jeho mieste sa ukáže veta, takže obrázok neposkočí a na telefóne ju nezakryje „Ďalej“
      zamknute = true;
      plocha.classList.add('sk-cela');
      tl.forEach((x) => { x.disabled = true; });
      Object.assign(panel.style, { minWidth: `${panel.offsetWidth}px`, minHeight: `${panel.offsetHeight}px` });
      panel.classList.add('sk-hotovo');
      panel.replaceChildren(k.vazba);
    };
    tl.forEach((_, i) => kresli(i));
    kresliCiary();
    plocha.addEventListener('click', (e) => {
      const b = e.target.closest('.sk-d');
      if (!b || zamknute) return;
      const i = Number(b.dataset.i);
      if (prvy === null) { prvy = i; tl[i].classList.add('sk-vybrany'); return; }
      const z = prvy;
      prvy = null;
      tl[z].classList.remove('sk-vybrany');
      if (z === i) return;
      [stav[z], stav[i]] = [stav[i], stav[z]];
      vymen++;
      kresli(z); kresli(i); kresliCiary();
      presun(z, i); presun(i, z);
      if (stav.some((x, p) => x !== p)) return;
      dokonci();
      priOdpovedi([vymen, najmenej]);
    });
    let cas;
    k.$('.sk-ukaz')?.addEventListener('click', () => { // obrázok sa na chvíľu ukáže na mieste otáznika
      panel.classList.remove('sk-skryty');
      clearTimeout(cas);
      cas = setTimeout(() => panel.classList.add('sk-skryty'), 4000);
    });
    const sprava = (druh, veta) => k.sprava(druh, `<strong>${veta}</strong><br>${uloha.vysvetlenie}`);
    return {
      napoveda(veta, text) { k.rada(veta, text); },
      spravne(veta) { sprava('spravne', veta); },
      ukazOdpoved() { stav.forEach((_, i) => { stav[i] = i; kresli(i); }); dokonci(); sprava('ukazana', ''); },
    };
  },

  popisOdpovede: (vstup, uloha) => T[uloha.data.j].vymeny.replace('{n}', vstup[0]),
  popisSpravnej: (uloha) => uloha.odpovedText,
  obrazok: (uloha) => ({ o: uloha.data.o, r: uloha.data.r, c: uloha.data.c, p: uloha.data.perm }),
  nahlad(x) {
    const o = cele(x.o, 0, SCENKY.length - 1), r = cele(x.r, 2, 4), c = cele(x.c, 2, 4);
    if (o === null || !r || !c || !celePole(x.p, 0, r * c - 1, 16) || x.p.length !== r * c) return '';
    // zadanie (rozhádzané) a hotový obrázok vedľa seba
    return `<span class="nh-sk" style="--c:${c}">${x.p.map((k) => dielik(o, r, c, k, 'nh-d')).join('')}</span><span class="nh-sipka">→</span>${cely(o, 'nh-cely')}`;
  },
};
