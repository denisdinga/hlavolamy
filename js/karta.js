// Spoločná karta obrázkových a tvorivých úloh (2026-12-24): zadanie, plocha, „Hotovo“ a spätná väzba.

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Iba celé číslo v rozsahu (údaje pre náhľad v appke rodiny prišli z cudzieho prehliadača). */
export const cele = (x, od, po) => (Number.isInteger(x) && x >= od && x <= po ? x : null);
export const celePole = (x, od, po, najviac = 64) => Array.isArray(x) && x.length <= najviac && x.every((v) => cele(v, od, po) !== null);

// veta: 'inde' = na konci sa vetaNamiesto() ukáže tam, kde bola vec, ktorú už netreba (spodok.js jej potom nedrží miesto dole)
export function karta(kontajner, { popis, trieda = '', html = '', hotovo = '', veta = '' }) {
  kontajner.innerHTML = `
    <div class="t-uloha ${trieda}"${veta ? ` data-veta="${veta}"` : ''}>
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
  /** Skryje prvok, ale nechá po ňom miesto: po dokončení úlohy sa nesmie nič posunúť. */
  const zhasni = (...prvky) => prvky.forEach((e) => e?.classList.add('zhasnute'));
  /** Veta na mieste inej veci (vetaNamiesto) nesmie to miesto zväčšiť, úloha pod ňou by poskočila. Radšej má o kúsok menšie písmo. */
  const zmestiVetu = () => {
    const miesto = vazba.parentElement;
    if (!miesto?.classList.contains('t-veta')) return;
    for (let z = 95; z >= 70 && miesto.offsetHeight > parseFloat(miesto.style.minHeight) + 1; z -= 5) vazba.style.zoom = z / 100;
  };
  const sprava = (druh, h) => { vazba.className = `spatna-vazba${druh ? ` ${druh}` : ''}`; vazba.innerHTML = h; zmestiVetu(); };
  return {
    el, vazba, tlacidlo, sprava,
    popis: el.querySelector('.popis'),
    $: (s) => el.querySelector(s),
    $$: (s) => [...el.querySelectorAll(s)],
    zhasni,
    skryHotovo() { zhasni(tlacidlo?.parentElement); },
    /** Zadanie sa počas úlohy zmení (najprv „zapamätaj si“, potom otázka): miesto má od začiatku na najdlhšie znenie. */
    zadanie(text, ...znenia) {
      const p = el.querySelector('.popis');
      p.classList.add('znenia');
      p.innerHTML = [text, ...znenia].map((z, i) => `<span${i ? ' class="merak" aria-hidden="true"' : ''}>${z}</span>`).join('');
    },
    /** Vetu ukáže na mieste veci, ktorú už netreba (vzor, vec do ruky). Miesto ostane rovnako veľké, nič neposkočí. */
    vetaNamiesto(miesto) {
      Object.assign(miesto.style, { boxSizing: 'border-box', width: `${miesto.offsetWidth}px`, minHeight: `${miesto.offsetHeight}px` });
      miesto.classList.add('t-veta');
      miesto.replaceChildren(vazba);
    },
    rada: (veta, text) => sprava('napoveda', `<strong>${veta}</strong>${text ? `<br>${text}` : ''}`),
    dobre: (veta) => sprava('spravne', `<strong>${veta}</strong>`),
    riesenie: (h) => sprava('ukazana', h),
  };
}
