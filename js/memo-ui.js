// Spoločné časti novších typov úloh.
// - jazyk(kontext): jazyk príjemcu (sk | cs | en), ktorý dávka posiela v kontexte
// - zobrazMriezku: mriežka dlaždíc, ťukne sa na jednu (ako zobrazVyber, len v mriežke)

export const jazyk = (kontext) => (kontext && ['sk', 'cs', 'en'].includes(kontext.jazyk) ? kontext.jazyk : 'cs');
export const formatCislo = (n) => {
  const s = String(Math.abs(n));
  return (n < 0 ? '−' : '') + (s.length >= 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s);
};

/**
 * Mriežka dlaždíc. Odpoveď = index dlaždice. Po 1. chybe sa zvolená dlaždica vyradí, po 2. sa ukáže správna.
 * bunky: pole HTML reťazcov; stlpce: počet stĺpcov; velkost: 'velke' | 'stredne' | 'male' (veľkosť písma).
 * stred: HTML do políčka uprostred mriežky, na ktoré sa neťuká (osem možností okolo vzoru).
 */
export function zobrazMriezku(kontajner, { popis, zadanieHtml, bunky, stlpce, spravna, velkost = 'velke', stred = '' }, priOdpovedi) {
  const policka = bunky.map((b, i) => `<button type="button" class="m-bunka" data-i="${i}">${b}</button>`);
  if (stred) policka.splice(bunky.length / 2, 0, `<div class="m-stred">${stred}</div>`);
  kontajner.innerHTML = `
    <div class="m-uloha">
      <div class="list m-list">
        ${popis ? `<p class="popis">${popis}</p>` : ''}
        ${zadanieHtml ? `<div class="m-zadanie">${zadanieHtml}</div>` : ''}
        <div class="m-mriezka m-${velkost}" style="--stlpce:${stlpce}" role="group">
          ${policka.join('')}
        </div>
        <p class="spatna-vazba" role="status"></p>
      </div>
    </div>`;
  const vazba = kontajner.querySelector('.spatna-vazba');
  const tl = [...kontajner.querySelectorAll('.m-bunka')];
  let zamknute = false, posledna = -1;
  kontajner.querySelector('.m-mriezka').addEventListener('click', (e) => {
    const b = e.target.closest('.m-bunka');
    if (!b || b.disabled || zamknute) return;
    zamknute = true;
    posledna = Number(b.dataset.i);
    tl.forEach((t) => t.classList.toggle('zvolena', t === b));
    priOdpovedi(posledna);
  });
  return {
    napoveda(veta, text) {
      const t = tl[posledna];
      if (t) { t.disabled = true; t.classList.remove('zvolena'); t.classList.add('vyradena'); }
      vazba.className = 'spatna-vazba napoveda';
      vazba.innerHTML = `<strong>${veta}</strong>${text ? `<br>${text}` : ''}`;
      zamknute = false;
    },
    spravne(veta) {
      tl[spravna].classList.add('ok');
      tl.forEach((t) => { t.disabled = true; });
      vazba.className = 'spatna-vazba spravne';
      vazba.innerHTML = `<strong>${veta}</strong>`;
    },
    ukazOdpoved(_t, vysvetlenie) {
      tl.forEach((t) => { t.disabled = true; t.classList.remove('zvolena'); });
      tl[spravna].classList.add('ukazana');
      vazba.className = 'spatna-vazba ukazana';
      vazba.innerHTML = vysvetlenie;
    },
  };
}

/** Po odpovedi sa namiesto otáznika v rade ukáže, čo tam patrí. `ovladanie` = výsledok zobrazMriezku. */
export function sDoplnenim(kontajner, otaznik, html, ovladanie) {
  const dopln = () => {
    const o = kontajner.querySelector(otaznik);
    if (o) { o.innerHTML = html; o.classList.add('doplnene'); }
  };
  return {
    ...ovladanie,
    spravne(veta) { ovladanie.spravne(veta); dopln(); },
    ukazOdpoved(text, vysvetlenie) { ovladanie.ukazOdpoved(text, vysvetlenie); dopln(); },
  };
}
