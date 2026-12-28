// Typ úlohy: Prestri stôl. Vec po veci sa ťukne na miesto, kam patrí; na vyšších úrovniach sa hľadá, čo je zle.
// Nedá sa pokaziť: po omyle sa vec len nepoloží, po druhom sa správne miesto zvýrazní.
//
// Úrovne: 1 dve veci (z vidličky, noža, lyžice a pohára)  2 tri z nich  3 všetky štyri  4 + dezertná lyžička  5 namiesto nej tanierik na chlieb
//   6 šesť vecí  7 dve veci sú vymenené  8 tri veci sú na zlom mieste  9 + polievkový tanier  10 + nožík na maslo
import { jazyk } from '../memo-ui.js';
import { karta, celePole } from '../karta.js';
import { priTuknuti } from '../klavesnica.js';

const PREDMETY = {
  sk: ['vidlička', 'nôž', 'lyžica', 'pohár', 'dezertná lyžička', 'tanierik na chlieb', 'polievkový tanier', 'nožík na maslo'],
  cs: ['vidlička', 'nůž', 'lžíce', 'sklenice', 'dezertní lžička', 'talířek na pečivo', 'polévkový talíř', 'nožík na máslo'],
  en: ['fork', 'knife', 'soup spoon', 'glass', 'dessert spoon', 'bread plate', 'soup bowl', 'butter knife'],
};
// Miesta na prestieraní 120×80: [stred x, stred y, šírka, výška]
const MIESTA = [[18, 48, 15.5, 40], [77, 48, 15.5, 40], [93, 48, 15.5, 40], [86, 14, 18, 22], [47.5, 11, 36, 12], [16, 14, 24, 23], [47.5, 48, 28, 28], [16, 14, 20, 9]];
const SEST = [0, 1, 2, 3, 4, 5];
// Úrovne 1 a 2 mali vždy tie isté 2 a 3 veci, stále sa opakovali: vyberá sa zo štyroch základných.
const VYBER = { 1: 2, 2: 3 };
const UROVNE = [[0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3, 4], [0, 1, 2, 3, 5], SEST, SEST, SEST, [...SEST, 6], [...SEST, 6, 7]];
const ZAMENY = { 7: 2, 8: 3 }; // na týchto úrovniach je stôl prestretý a hľadá sa, koľko vecí je zle
const T = {
  sk: { popis: 'Prestri stôl: ťukni na miesto, kam vec patrí.', kam: 'Kam patrí {x}?', zle: 'Niektoré veci sú na zlom mieste. Ťukni na ne a potom na Hotovo.', hotovo: 'Hotovo',
    nap: 'Vidlička býva vľavo, nôž a lyžica vpravo, pohár nad nožom.', vys: 'Stôl je prestretý správne.', bezChyby: 'bez chyby', chyby: 'omylov: {n}', miesto: 'miesto {k}', volne: 'prázdne miesto' },
  cs: { popis: 'Prostři stůl: ťukni na místo, kam věc patří.', kam: 'Kam patří {x}?', zle: 'Některé věci jsou na špatném místě. Ťukni na ně a potom na Hotovo.', hotovo: 'Hotovo',
    nap: 'Vidlička bývá vlevo, nůž a lžíce vpravo, sklenice nad nožem.', vys: 'Stůl je prostřený správně.', bezChyby: 'bez chyby', chyby: 'omylů: {n}', miesto: 'místo {k}', volne: 'prázdné místo' },
  en: { popis: 'Set the table: tap the place where each thing goes.', kam: 'Where does the {x} go?', zle: 'Some things are in the wrong place. Tap them, then Done.', hotovo: 'Done',
    nap: 'The fork goes on the left, the knife and spoon on the right, the glass above the knife.', vys: 'The table is set correctly.', bezChyby: 'no mistakes', chyby: 'slips: {n}', miesto: 'place {k}', volne: 'empty place' },
};

const kov = 'fill="#9AA3B5" stroke="#4A4F5E" stroke-width=".7"';
// Kreslené okolo bodu 0,0 (rovnaké merítko ako prestieranie).
const TVARY = [
  `<path d="M-4-18v11q0 4 2.6 5v19q0 2 1.4 2t1.4-2V-2q2.6-1 2.6-5v-11h-1.6v10h-1.2v-10h-1.6v10h-1.2v-10z" ${kov}/>`,
  `<path d="M-1-18q5 4 4.4 18l-2 2V18q0 2-1.6 2t-1.6-2V-18z" ${kov}/>`,
  `<ellipse cx="0" cy="-10" rx="4.6" ry="8" ${kov}/><path d="M-1.2-3h2.4L1.6 18q-1.6 3-3.2 0z" ${kov}/>`,
  '<path d="M-7-10h14l-2 13q-5 4-10 0z" fill="#BFE3F7" stroke="#3B6E9E" stroke-width=".9"/><path d="M0 6v4M-5 10.5h10" stroke="#3B6E9E" stroke-width="1.4" fill="none"/>',
  `<ellipse cx="-11" cy="0" rx="6" ry="3.6" ${kov}/><path d="M-6-.9H16q2 .9 0 1.8H-6z" ${kov}/>`,
  '<circle r="11" fill="#fff" stroke="#4A4F5E" stroke-width="1"/><circle r="7" fill="none" stroke="#C9C3D3" stroke-width=".8"/>',
  '<circle r="13.5" fill="#fff" stroke="#4A4F5E" stroke-width="1"/><circle r="9" fill="#E9B45C" stroke="#C98B4B" stroke-width=".8"/><circle cx="-3" cy="-2" r="1.4" fill="#3E9D63"/><circle cx="3" cy="3" r="1.4" fill="#D9534F"/>',
  `<path d="M-9-1.6q6-2.4 11-.4l-1 2.8q-6 1-10-.6z" ${kov}/><path d="M1-1.4h9q1.6 1.4 0 2.8H1z" fill="#8B5E3C" stroke="#5A3D28" stroke-width=".6"/>`,
];
export const vecSvg = (i, trieda = 'st-vec') => {
  const [, , w, h] = MIESTA[i];
  return `<svg class="t-svg ${trieda}" viewBox="${-w / 2} ${-h / 2} ${w} ${h}" aria-hidden="true">${TVARY[i]}</svg>`;
};
/** Prestieranie s vecami na miestach: obsah[miesto] = číslo veci alebo -1. */
export function stolSvg(obsah, { zle = [], trieda = 'st-svg' } = {}) {
  const veci = obsah.map((v, m) => (v >= 0 ? `<g transform="translate(${MIESTA[m][0]} ${MIESTA[m][1]})"${zle.includes(m) ? ' class="st-zle-vec"' : ''}>${TVARY[v]}</g>` : '')).join('');
  return `<svg class="t-svg ${trieda}" viewBox="0 0 120 80" aria-hidden="true"><rect x="1" y="1" width="118" height="78" rx="6" fill="#F6E7D0" stroke="#C9A77C" stroke-width="1.2"/>
    <circle cx="47.5" cy="48" r="21" fill="#fff" stroke="#4A4F5E" stroke-width="1"/><circle cx="47.5" cy="48" r="15" fill="none" stroke="#C9C3D3" stroke-width=".9"/>${veci}</svg>`;
}
const miestoStyl = (m) => {
  const [x, y, w, h] = MIESTA[m];
  return `left:${(((x - w / 2) / 120) * 100).toFixed(2)}%;top:${(((y - h / 2) / 80) * 100).toFixed(2)}%;width:${((w / 120) * 100).toFixed(2)}%;height:${((h / 80) * 100).toFixed(2)}%`;
};

export default {
  id: 'stol',
  nazov: 'Prestri stôl',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const veci = VYBER[u] ? rng.zamiesaj(UROVNE[u - 1]).slice(0, VYBER[u]).sort((a, b) => a - b) : UROVNE[u - 1];
    const obsah = Array(8).fill(-1);
    let poradie = [], zle = [];
    const zamena = ZAMENY[u] || 0;
    if (!zamena) {
      do { poradie = rng.zamiesaj(veci); } while (veci.includes(7) && poradie.indexOf(7) < poradie.indexOf(5));
      veci.forEach((v) => { obsah[v] = v; });
    } else {
      veci.forEach((v) => { obsah[v] = v; });
      const [a, b, c] = rng.zamiesaj([0, 1, 2, 3, 4, 5]);
      if (zamena === 2) { obsah[a] = b; obsah[b] = a; zle = [a, b]; } else { obsah[a] = b; obsah[b] = c; obsah[c] = a; zle = [a, b, c]; }
      zle.sort((x, y) => x - y);
    }
    // miesta, na ktoré sa dá ťuknúť: všetky potrebné a pár ďalších navyše
    const navyse = [0, 1, 2, 3, 4, 5].filter((m) => !veci.includes(m));
    const miesta = [...veci, ...(u <= 4 ? rng.zamiesaj(navyse).slice(0, 2) : navyse)].sort((a, b) => a - b);
    return {
      zadanie: zamena ? t.zle : t.popis,
      odpoved: zamena ? zle.join(',') : veci.join(','),
      odpovedText: '',
      napoveda: t.nap,
      vysvetlenie: t.vys,
      data: { u, poradie, obsah, zle, miesta, j },
    };
  },

  vysledok(vstup) { return vstup[0] <= 1 ? 'prvy' : 'druhy'; },

  /** Rada, ktorá príde po zlom „Hotovo“ (hlavny.js jej drží miesto). */
  rada: ({ data }) => (data.zle.length ? T[data.j].nap : ''),

  zobraz(kontajner, uloha, priOdpovedi) {
    const { poradie, obsah, zle, miesta, j } = uloha.data;
    const t = T[j];
    const hladanie = zle.length > 0;
    const polozene = hladanie ? [...obsah] : Array(8).fill(-1);
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: 't-st', veta: hladanie ? '' : 'inde',
      html: `${hladanie ? '' : '<div class="t-priebezne st-otazka"><div class="st-nova"></div><p></p></div>'}
        <div class="st-plocha"><div class="st-obr"></div>${(hladanie ? miesta.filter((m) => obsah[m] >= 0) : miesta).map((m) => `<button type="button" class="st-m" data-m="${m}" style="${miestoStyl(m)}"></button>`).join('')}</div>`,
      hotovo: hladanie ? t.hotovo : '',
    });
    const obr = k.$('.st-obr'), tl = k.$$('.st-m');
    let krok = 0, omylov = 0, naVec = 0, zamknute = false;
    const vybrane = new Set();
    const popisMiest = () => tl.forEach((b) => {
      const m = Number(b.dataset.m);
      const v = polozene[m];
      b.setAttribute('aria-label', `${t.miesto.replace('{k}', m + 1)}: ${v >= 0 ? PREDMETY[j][v] : t.volne}`);
      b.classList.toggle('st-plne', !hladanie && v >= 0);
      // nožík na maslo leží na tanieriku: jeho miesto sa ukáže, až keď tanierik leží (inak ho prekrýva)
      if (m === 7) b.hidden = !hladanie && polozene[5] < 0;
    });
    const kresli = () => { obr.innerHTML = stolSvg(polozene); popisMiest(); };
    const otazka = () => {
      if (hladanie) return;
      const v = poradie[krok];
      k.$('.st-nova').innerHTML = vecSvg(v);
      k.$('.st-otazka p').textContent = t.kam.replace('{x}', PREDMETY[j][v]);
    };
    kresli(); otazka();
    const koniec = () => { zamknute = true; tl.forEach((b) => { b.disabled = true; b.classList.remove('st-rada', 'st-vybrane'); }); priOdpovedi([omylov]); };
    priTuknuti(k.$('.st-plocha'), '.st-m', (e) => {
      if (zamknute) return;
      let b = e.target.closest('.st-m');
      if (!b) { // ťuk kúsok vedľa úzkeho miesta (vidlička, nôž) platí pre najbližšie z nich
        const dalej = (x) => { const r = x.getBoundingClientRect(); return Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); };
        const [n] = tl.filter((x) => !x.hidden).sort((x, y) => dalej(x) - dalej(y));
        if (n && dalej(n) <= 14) b = n;
      }
      if (!b) return;
      let m = Number(b.dataset.m);
      if (!hladanie && m === 5 && poradie[krok] === 7) m = 7; // ťuknutie na tanierik je pre nožík správne
      if (hladanie) {
        if (vybrane.has(m)) vybrane.delete(m); else vybrane.add(m);
        b.classList.toggle('st-vybrane', vybrane.has(m));
        b.setAttribute('aria-pressed', String(vybrane.has(m)));
        k.tlacidlo.disabled = !vybrane.size;
        return;
      }
      if (polozene[m] >= 0 && m !== poradie[krok]) return; // obsadené miesto
      const v = poradie[krok];
      if (m !== v) {
        omylov++; naVec++;
        b.classList.add('st-zle');
        setTimeout(() => b.classList.remove('st-zle'), 600);
        if (naVec >= 2) tl.find((x) => Number(x.dataset.m) === v)?.classList.add('st-rada');
        return;
      }
      tl.forEach((x) => x.classList.remove('st-rada'));
      polozene[m] = v; naVec = 0; krok++;
      kresli();
      if (krok < poradie.length) { otazka(); return; }
      k.vetaNamiesto(k.$('.st-otazka'));
      koniec();
    });
    if (hladanie) {
      k.tlacidlo.addEventListener('click', () => {
        if (zamknute) return;
        if ([...vybrane].sort((a, b) => a - b).join(',') === zle.join(',')) {
          zle.forEach((m) => { polozene[m] = m; });
          kresli(); k.skryHotovo(); koniec();
          return;
        }
        omylov++;
        vybrane.clear(); k.tlacidlo.disabled = true;
        tl.forEach((b) => { b.classList.remove('st-vybrane'); b.setAttribute('aria-pressed', 'false'); });
        if (omylov >= 2) tl.find((b) => Number(b.dataset.m) === zle[0])?.classList.add('st-rada');
        k.rada(t.nap, '');
      });
    }
    const sprava = (druh, veta) => k.sprava(druh, `<strong>${veta}</strong><br>${uloha.vysvetlenie}`);
    return {
      napoveda(veta, text) { k.rada(veta, text); },
      spravne(veta) { sprava('spravne', veta); },
      ukazOdpoved() { kresli(); sprava('ukazana', ''); },
    };
  },

  popisOdpovede: (vstup, uloha) => (Number(vstup[0]) ? T[uloha.data.j].chyby.replace('{n}', vstup[0]) : T[uloha.data.j].bezChyby),
  popisSpravnej: () => '',
  obrazok: (uloha) => ({ v: uloha.data.obsah, z: uloha.data.zle }),
  nahlad(x) {
    if (!celePole(x.v, -1, 7, 8) || x.v.length !== 8 || !celePole(x.z, 0, 7, 8)) return '';
    // najprv zadanie s omylmi (ak boli), potom správne prestretý stôl
    const spravne = x.v.map((v, m) => (v >= 0 ? m : -1));
    return x.z.length
      ? `${stolSvg(x.v, { zle: x.z, trieda: 'nh-st' })}<span class="nh-sipka">→</span>${stolSvg(spravne, { trieda: 'nh-st' })}`
      : stolSvg(spravne, { trieda: 'nh-st' });
  },
};
