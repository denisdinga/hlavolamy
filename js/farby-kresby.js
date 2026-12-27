// Farby na vyfarbovanie (2026-12-24). Do detailu výsledku ide iba číslo farby: zoznam iba dopĺňať na konci.
// Pomenované sú iba farby, ktoré každý nazve rovnako: žiadna vínová, tyrkysová či bordová (testovanie: „vínová a fialová, neviem, aký je
// medzi nimi rozdiel“). Líšia sa aj jasom, aby ich rozoznal aj ten, kto zle vidí rozdiel medzi červenou a zelenou. Meria to testy/farby.mjs.
export const FARBY_K = [
  { h: '#FFFFFF' }, // 0 = nevyfarbené
  { h: '#F7D040', sk: 'žltá', cs: 'žlutá', en: 'yellow' },
  { h: '#F28518', sk: 'oranžová', cs: 'oranžová', en: 'orange' },
  { h: '#D23A38', sk: 'červená', cs: 'červená', en: 'red' },
  { h: '#F7A8CF', sk: 'ružová', cs: 'růžová', en: 'pink' },
  { h: '#7446A0', sk: 'fialová', cs: 'fialová', en: 'purple' },
  { h: '#2B8CD8', sk: 'modrá', cs: 'modrá', en: 'blue' },
  { h: '#4FAA70', sk: 'zelená', cs: 'zelená', en: 'green' },
  { h: '#7A4A1C', sk: 'hnedá', cs: 'hnědá', en: 'brown' }, // 8
  // Odtiene od najtmavšieho po najsvetlejší (po 5): modrá 9–13, zelená 14–18, fialová 19–23, oranžová 24–28.
  ...['#123A6B', '#1F5AA6', '#4A86CF', '#8DB7E6', '#CADFF8'].map((h) => ({ h })),
  ...['#12442A', '#1F7046', '#3FA26A', '#86CBA3', '#C4EAD2'].map((h) => ({ h })),
  ...['#3B1A52', '#63308A', '#8E58B3', '#BB95D3', '#E5D4EF'].map((h) => ({ h })),
  ...['#6E2E00', '#A84A0C', '#DF7A2F', '#F3AC70', '#FBDCC0'].map((h) => ({ h })),
  // červená 29–33, tyrkysová 34–38, hnedá 39–43. Ružová 44–48 sa už nedáva (tmavý koniec bol vínový), je tu iba kvôli starším výsledkom.
  ...['#8A1010', '#BC2A22', '#DF5A4E', '#F29C93', '#FBDDD9'].map((h) => ({ h })),
  ...['#0B4249', '#176C77', '#2F9DAB', '#84CAD3', '#CFECF0'].map((h) => ({ h })),
  ...['#43291A', '#6F472D', '#A07150', '#CBA788', '#EBDACB'].map((h) => ({ h })),
  ...['#5E1238', '#97245F', '#CC5A92', '#E9A3C4', '#F8DCE9'].map((h) => ({ h })),
];
export const ODTIENE = { modra: 9, zelena: 14, fialova: 19, oranzova: 24, cervena: 29, tyrkysova: 34, hneda: 39 };
// Dvojice, ktoré sa dajú pomýliť: v jednej úlohe nikdy nie sú spolu.
export const PODOBNE_K = [[1, 2], [2, 3], [3, 8], [3, 7], [5, 6]];
/** Niekoľko pomenovaných farieb do jednej úlohy, zakaždým iné a ani jedna podobná inej (najviac 4). */
export function rozneFarby(rng, pocet) {
  const von = [];
  for (const f of rng.zamiesaj([1, 2, 3, 4, 5, 6, 7, 8])) if (von.length < pocet && !von.some((x) => PODOBNE_K.some((d) => d.includes(x) && d.includes(f)))) von.push(f);
  return von;
}
export const hex = (i) => FARBY_K[i]?.h ?? '#FFFFFF';
export const nazovFarby = (i, j) => FARBY_K[i]?.[j] ?? FARBY_K[i]?.sk ?? '';
export const platnaFarba = (i) => Number.isInteger(i) && i >= 0 && i < FARBY_K.length;

/** Značka „skús ešte raz“ okolo časti obrázka: červené čiarky na bielom páse, aby ich bolo vidno aj na červenej výplni. */
export const znackaZle = (d) => `<g class="vm-zle"><path d="${d}"/><path d="${d}"/></g>`;

/** Paleta: veľké tlačidlá s farbou a menom (menom sa dá riadiť aj ten, kto farby zle rozlišuje). */
export const paletaHtml = (farby, j, bezMien = false, popisOdtien = '') => `
  <div class="t-paleta" role="group">${farby.map((f, i) => `
    <button type="button" class="t-farba" data-f="${f}"${bezMien ? ` aria-label="${popisOdtien} ${i + 1}"` : ''}>
      <i style="background:${hex(f)}"></i>${bezMien ? '' : `<span>${nazovFarby(f, j)}</span>`}</button>`).join('')}
  </div>`;
