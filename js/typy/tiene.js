// Typ úlohy: Tiene. Ktorý čierny tieň patrí obrázku hore? Možnosti majú písmená A–F.
//
// Úrovne: 1 dva rôzne  2 tri rôzne  3 tri zvieratá  4 štyri zvieratá  5 štyri štvornohé
//         6 štyri, jeden zrkadlový  7 štyri štvornohé, jeden zrkadlový  8 šesť, jeden zrkadlový
//         9 tri obrázky, každý aj zrkadlovo  10 tri štvornohé, každé aj zrkadlovo
import { zobrazMriezku, jazyk } from '../memo-ui.js';
import { emoji, nazov, platnyObrazok } from '../obrazky.js';
import { cele } from '../karta.js';

const ROZNE_TVARY = [14, 33, 67, 57, 36, 34, 53, 28, 2, 41, 24, 35, 43, 48];
const ZVIERATKA = [14, 15, 16, 17, 20, 22, 23, 24, 25, 26, 27];
const STVORNOHE = [14, 16, 17, 18, 19, 20, 21, 25, 31];
const BOCNE = [15, 16, 17, 18, 19, 20, 21, 22, 23, 25, 31];
const STVORNOHE_BOKOM = STVORNOHE.filter((i) => BOCNE.includes(i));
// [sada, počet rôznych obrázkov, zrkadlové: 0 žiadne, 1 iba správny, 2 ku každému]
const UROVNE = [[ROZNE_TVARY, 2, 0], [ROZNE_TVARY, 3, 0], [ZVIERATKA, 3, 0], [ZVIERATKA, 4, 0], [STVORNOHE, 4, 0],
  [BOCNE, 3, 1], [STVORNOHE_BOKOM, 3, 1], [BOCNE, 5, 1], [BOCNE, 3, 2], [STVORNOHE_BOKOM, 3, 2]];
const T = {
  sk: { popis: 'Ktorý tieň patrí k tomuto obrázku?', nap: 'Všimni si, ktorým smerom sa pozerá a aké má obrysy.', vys: 'Správny je tieň {p}.' },
  cs: { popis: 'Který stín patří k tomuhle obrázku?', nap: 'Všimni si, kterým směrem se dívá a jaké má obrysy.', vys: 'Správný je stín {p}.' },
  en: { popis: 'Which shadow matches this picture?', nap: 'Notice which way it faces and what its outline looks like.', vys: 'Shadow {p} is the right one.' },
};
const PISMENA = 'ABCDEF';
const tien = ([i, z]) => `<span class="t-emoji tn-tien${z ? ' t-zrkadlo' : ''}" aria-hidden="true">${emoji(i)}</span>`;
const farebny = (i, j) => `<div class="tn-obr"><span class="t-emoji" role="img" aria-label="${nazov(i, j)}">${emoji(i)}</span></div>`;

export default {
  id: 'tiene',
  nazov: 'Tiene',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const [sada, pocet, zrkadla] = UROVNE[u - 1];
    const [hlavny, ...dalsie] = rng.zamiesaj(sada).slice(0, pocet);
    const moznosti = [[hlavny, 0], ...dalsie.map((i) => [i, 0])];
    if (zrkadla >= 1) moznosti.push([hlavny, 1]);
    if (zrkadla === 2) moznosti.push(...dalsie.map((i) => [i, 1]));
    const volby = rng.zamiesaj(moznosti).slice(0, 6);
    const ok = volby.findIndex(([i, z]) => i === hlavny && !z);
    return {
      zadanie: T[j].popis,
      odpoved: ok,
      odpovedText: PISMENA[ok],
      napoveda: T[j].nap,
      vysvetlenie: T[j].vys.replace('{p}', PISMENA[ok]),
      data: { o: hlavny, moznosti: volby, j },
    };
  },

  over(uloha, vstup) { return vstup === uloha.odpoved; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { o, moznosti, j } = uloha.data;
    return zobrazMriezku(kontajner, {
      popis: uloha.zadanie,
      zadanieHtml: farebny(o, j),
      bunky: moznosti.map((m, k) => `${tien(m)}<span class="tn-pismeno">${PISMENA[k]}</span>`),
      stlpce: moznosti.length <= 3 ? moznosti.length : moznosti.length === 4 ? 2 : 3,
      spravna: uloha.odpoved,
      velkost: 'tiene',
    }, priOdpovedi);
  },

  popisOdpovede: (vstup) => PISMENA[vstup] ?? '',
  obrazok: (uloha, vstupy) => ({ o: uloha.data.o, m: uloha.data.moznosti, ok: uloha.odpoved, tl: vstupy.filter(Number.isInteger).slice(0, 4) }),
  nahlad(x) {
    if (!platnyObrazok(x.o) || !Array.isArray(x.m) || x.m.length > 6 || !x.m.every((m) => Array.isArray(m) && platnyObrazok(m[0]) && cele(m[1], 0, 1) !== null)) return '';
    const ok = cele(x.ok, 0, x.m.length - 1);
    const stav = (k) => (k === ok ? 'ok' : Array.isArray(x.tl) && x.tl.includes(k) ? 'zle' : '');
    return `${farebny(x.o, 'sk')}<div class="nh-volby">${x.m.map((m, k) => `<span class="nh-m ${stav(k)}">${tien(m)}<b>${PISMENA[k]}${{ ok: ' ✓', zle: ' ✗', '': '' }[stav(k)]}</b></span>`).join('')}</div>`;
  },
};
