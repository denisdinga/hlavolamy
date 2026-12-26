// Farby na vyfarbovanie (2026-12-24). Do detailu výsledku ide iba číslo farby: zoznam iba dopĺňať na konci.
export const FARBY_K = [
  { h: '#FFFFFF' }, // 0 = nevyfarbené
  { h: '#F2C14E', sk: 'žltá', cs: 'žlutá', en: 'yellow' },
  { h: '#E8894A', sk: 'oranžová', cs: 'oranžová', en: 'orange' },
  { h: '#D9534F', sk: 'červená', cs: 'červená', en: 'red' },
  { h: '#EE9FC0', sk: 'ružová', cs: 'růžová', en: 'pink' },
  { h: '#8C5BA6', sk: 'fialová', cs: 'fialová', en: 'purple' },
  { h: '#3B78C2', sk: 'modrá', cs: 'modrá', en: 'blue' },
  { h: '#3E9D63', sk: 'zelená', cs: 'zelená', en: 'green' },
  { h: '#8B5E3C', sk: 'hnedá', cs: 'hnědá', en: 'brown' }, // 8
  // Odtiene od najtmavšieho po najsvetlejší (po 5): modrá 9–13, zelená 14–18, fialová 19–23, oranžová 24–28.
  ...['#123A6B', '#1F5AA6', '#4A86CF', '#8DB7E6', '#CFE1F5'].map((h) => ({ h })),
  ...['#12442A', '#1F7046', '#3FA26A', '#86CBA3', '#CDEBD9'].map((h) => ({ h })),
  ...['#3B1A52', '#63308A', '#8E58B3', '#BB95D3', '#E5D4EF'].map((h) => ({ h })),
  ...['#6E2E00', '#A84A0C', '#DF7A2F', '#F3AC70', '#FBDCC0'].map((h) => ({ h })),
  // červená 29–33, tyrkysová 34–38, hnedá 39–43, ružová 44–48 (iba samostatne: vedľa modrej či oranžovej by sa plietli)
  ...['#6E1212', '#A82A2A', '#D95C55', '#F0A29B', '#FBDDD9'].map((h) => ({ h })),
  ...['#0B4249', '#176C77', '#2F9DAB', '#84CAD3', '#CFECF0'].map((h) => ({ h })),
  ...['#43291A', '#6F472D', '#A07150', '#CBA788', '#EBDACB'].map((h) => ({ h })),
  ...['#5E1238', '#97245F', '#CC5A92', '#E9A3C4', '#F8DCE9'].map((h) => ({ h })),
];
export const ODTIENE = { modra: 9, zelena: 14, fialova: 19, oranzova: 24, cervena: 29, tyrkysova: 34, hneda: 39, ruzova: 44 };
export const hex = (i) => FARBY_K[i]?.h ?? '#FFFFFF';
export const nazovFarby = (i, j) => FARBY_K[i]?.[j] ?? FARBY_K[i]?.sk ?? '';
export const platnaFarba = (i) => Number.isInteger(i) && i >= 0 && i < FARBY_K.length;

/** Paleta: veľké tlačidlá s farbou a menom (menom sa dá riadiť aj ten, kto farby zle rozlišuje). */
export const paletaHtml = (farby, j, bezMien = false, popisOdtien = '') => `
  <div class="t-paleta" role="group">${farby.map((f, i) => `
    <button type="button" class="t-farba" data-f="${f}"${bezMien ? ` aria-label="${popisOdtien} ${i + 1}"` : ''}>
      <i style="background:${hex(f)}"></i>${bezMien ? '' : `<span>${nazovFarby(f, j)}</span>`}</button>`).join('')}
  </div>`;
