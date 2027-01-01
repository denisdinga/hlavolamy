// Spoločná karta obrázkových a tvorivých úloh (2026-12-24): zadanie, plocha, „Hotovo“ a spätná väzba.
import { priTuknuti } from './klavesnica.js';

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
    zadanie: (text, ...dalsie) => znenia(el.querySelector('.popis'), text, ...dalsie),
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

/** Zadanie sa počas úlohy zmení (najprv „zapamätaj si“, potom otázka): miesto má od začiatku na najdlhšie znenie, takže nič neposkočí. */
export function znenia(popis, text, ...dalsie) {
  const vsetky = [text, ...dalsie];
  let s = [...popis.children];
  if (s.length !== vsetky.length || !vsetky.every((z) => s.some((x) => x.dataset.z === z))) {
    s = vsetky.map((z) => { const x = document.createElement('span'); x.dataset.z = z; x.innerHTML = z; return x; });
    popis.classList.add('znenia');
    popis.replaceChildren(...s);
  } // inak sa iba prepne, ktoré vidno: veľkosť písma prispôsobená displeju ostane
  for (const x of s) { const nie = x.dataset.z !== text; x.classList.toggle('merak', nie); x.toggleAttribute('aria-hidden', nie); if (nie) x.setAttribute('aria-hidden', 'true'); }
}

/**
 * Výber viacerých vecí a „Hotovo“: ťuknutie vec označí alebo odznačí. Tlačidlá majú data-v = číslo veci, správne na konci dostanú triedu „ok“.
 * k = karta(…, { hotovo }), volby a tlacidlo = výber rodiča a tlačidiel v karte, spravne = čísla správnych vecí.
 * pocet: koľko ich má byť označených. „Hotovo“ svieti až vtedy a ťuknutie na ďalšiu odznačí tú, ktorá bola označená najskôr.
 * hodi: čo nie je nutné, ale je v poriadku. Kto to označil, tomu to ostane označené ako správne.
 */
export function vyberViac(k, volby, tlacidlo, spravne, priOdpovedi, { pocet = 0, hodi = [] } = {}) {
  const tl = k.$$(tlacidlo), vybrane = new Set();
  let zamknute = false;
  const obnov = () => { k.tlacidlo.disabled = zamknute || (pocet ? vybrane.size !== pocet : !vybrane.size); };
  priTuknuti(k.$(volby), tlacidlo, (e) => {
    const b = e.target.closest(tlacidlo);
    if (!b || zamknute) return;
    const v = Number(b.dataset.v);
    if (!vybrane.delete(v)) {
      if (pocet && vybrane.size === pocet) vybrane.delete([...vybrane][0]);
      vybrane.add(v);
    }
    for (const x of tl) {
      const je = vybrane.has(Number(x.dataset.v));
      x.classList.toggle('zvolena', je);
      x.setAttribute('aria-pressed', String(je));
    }
    obnov();
  });
  k.tlacidlo.addEventListener('click', () => {
    if (zamknute) return;
    zamknute = true; obnov();
    priOdpovedi([...vybrane]);
  });
  const koniec = () => {
    k.skryHotovo();
    tl.forEach((b) => { b.disabled = true; b.classList.remove('zvolena'); const v = Number(b.dataset.v); b.classList.toggle('ok', spravne.includes(v) || (hodi.includes(v) && vybrane.has(v))); });
  };
  return {
    napoveda(veta, text) { k.rada(veta, text); zamknute = false; obnov(); },
    spravne(veta) { koniec(); k.dobre(veta); },
    ukazOdpoved(_t, vysvetlenie) { koniec(); k.riesenie(vysvetlenie); },
  };
}
