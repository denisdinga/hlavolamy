// Spoločná karta obrázkových a tvorivých úloh (2026-12-24): zadanie, plocha, „Hotovo“ a spätná väzba.

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Iba celé číslo v rozsahu (údaje pre náhľad v appke rodiny prišli z cudzieho prehliadača). */
export const cele = (x, od, po) => (Number.isInteger(x) && x >= od && x <= po ? x : null);
export const celePole = (x, od, po, najviac = 64) => Array.isArray(x) && x.length <= najviac && x.every((v) => cele(v, od, po) !== null);

export function karta(kontajner, { popis, trieda = '', html = '', hotovo = '' }) {
  kontajner.innerHTML = `
    <div class="t-uloha ${trieda}">
      <div class="list t-list">
        <p class="popis">${popis}</p>
        ${html}
        <p class="spatna-vazba" role="status"></p>
        ${hotovo ? `<div class="dalej-obal"><button type="button" class="tl tl-hlavne t-hotovo" disabled>${hotovo}</button></div>` : ''}
      </div>
    </div>`;
  const el = kontajner.querySelector('.t-uloha');
  const vazba = el.querySelector('.spatna-vazba');
  const tlacidlo = el.querySelector('.t-hotovo');
  const sprava = (druh, h) => { vazba.className = `spatna-vazba${druh ? ` ${druh}` : ''}`; vazba.innerHTML = h; };
  return {
    el, vazba, tlacidlo, sprava,
    popis: el.querySelector('.popis'),
    $: (s) => el.querySelector(s),
    $$: (s) => [...el.querySelectorAll(s)],
    skryHotovo() { if (tlacidlo) tlacidlo.parentElement.hidden = true; },
    rada: (veta, text) => sprava('napoveda', `<strong>${veta}</strong>${text ? `<br>${text}` : ''}`),
    dobre: (veta) => sprava('spravne', `<strong>${veta}</strong>`),
    riesenie: (h) => sprava('ukazana', h),
  };
}
