// Typ úlohy: Skladačka. Obrázok je rozhádzaný na dieliky; ťukni na dva a vymenia sa.
// Nedá sa pokaziť: skladá sa, kým obrázok nesedí.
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
  sk: { popis: 'Zlož obrázok: ťukni na dva dieliky a vymenia sa.', nap: 'Začni rohmi a okrajmi.', ukaz: 'Ukáž obrázok', hotovo: 'Obrázok je zložený: {n}.', vymeny: 'výmen: {n}', dielik: 'dielik {k}' },
  cs: { popis: 'Slož obrázek: ťukni na dva dílky a vymění se.', nap: 'Začni rohy a okraji.', ukaz: 'Ukaž obrázek', hotovo: 'Obrázek je složený: {n}.', vymeny: 'výměn: {n}', dielik: 'dílek {k}' },
  en: { popis: 'Put the picture together: tap two pieces to swap them.', nap: 'Start with the corners and edges.', ukaz: 'Show the picture', hotovo: 'The picture is finished: {n}.', vymeny: 'swaps: {n}', dielik: 'piece {k}' },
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

export const dielik = (o, r, c, i, trieda = 'sk-obr') => {
  const w = 240 / c, h = 240 / r;
  return `<svg class="t-svg ${trieda}" viewBox="${(i % c) * w} ${Math.floor(i / c) * h} ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${SCENKY[o].svg()}</svg>`;
};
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
    let perm = [...Array(n).keys()];
    if (vymen) {
      // presne „vymen“ výmen na rôznych dielikoch
      const volne = rng.zamiesaj(perm.slice());
      for (let k = 0; k < vymen; k++) [perm[volne[2 * k]], perm[volne[2 * k + 1]]] = [perm[volne[2 * k + 1]], perm[volne[2 * k]]];
    } else {
      do { perm = rng.zamiesaj(perm.slice()); } while (perm.some((x, i) => x === i)); // nič nie je na mieste
    }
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
      popis: uloha.zadanie, trieda: `t-sk${vzor ? ' so-vzorom' : ''}`,
      html: `${vzor ? `<div class="sk-vzor">${cely(o, 'sk-maly')}</div>` : `<div class="t-pomoc"><button type="button" class="tl tl-druhotne sk-ukaz">${t.ukaz}</button></div><div class="sk-vzor" hidden>${cely(o, 'sk-maly')}</div>`}
        <div class="sk-plocha" style="--c:${c}">${stav.map((_, i) => `<button type="button" class="sk-d" data-i="${i}"></button>`).join('')}</div>`,
    });
    const tl = k.$$('.sk-d');
    let prvy = null, vymen = 0, zamknute = false;
    const kresli = (i) => {
      tl[i].innerHTML = kusy[stav[i]];
      tl[i].setAttribute('aria-label', t.dielik.replace('{k}', stav[i] + 1));
      tl[i].classList.toggle('sk-ok', vzor && stav[i] === i);
    };
    tl.forEach((_, i) => kresli(i));
    k.$('.sk-plocha').addEventListener('click', (e) => {
      const b = e.target.closest('.sk-d');
      if (!b || zamknute) return;
      const i = Number(b.dataset.i);
      if (prvy === null) { prvy = i; tl[i].classList.add('sk-vybrany'); return; }
      tl[prvy].classList.remove('sk-vybrany');
      if (prvy !== i) {
        [stav[prvy], stav[i]] = [stav[i], stav[prvy]];
        vymen++;
        kresli(prvy); kresli(i);
      }
      prvy = null;
      if (stav.every((x, p) => x === p)) {
        zamknute = true;
        k.$('.sk-plocha').classList.add('sk-cela');
        tl.forEach((x) => { x.disabled = true; x.classList.remove('sk-ok'); });
        const ukazka = k.$('.sk-ukaz');
        if (ukazka) ukazka.parentElement.hidden = true;
        priOdpovedi([vymen, najmenej]);
      }
    });
    const ukaz = k.$('.sk-ukaz');
    if (ukaz) {
      let cas;
      ukaz.addEventListener('click', () => {
        const v = k.$('.sk-vzor');
        v.hidden = false;
        clearTimeout(cas);
        cas = setTimeout(() => { v.hidden = true; }, 4000);
      });
    }
    const sprava = (druh, veta) => k.sprava(druh, `<strong>${veta}</strong><br>${uloha.vysvetlenie}`);
    return {
      napoveda(veta, text) { k.rada(veta, text); },
      spravne(veta) { sprava('spravne', veta); },
      ukazOdpoved() { stav.forEach((_, i) => { stav[i] = i; kresli(i); tl[i].disabled = true; }); sprava('ukazana', ''); },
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
