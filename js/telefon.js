// Telefón: úloha má byť celá na obrazovke, bez posúvania. Keď sa nezmestí, najprv sa znížia klávesy (64 px), potom sa
// zmenší obrázok presne o toľko, koľko chýba, a až nakoniec text (20 px) a klávesy (58 px). Najmenšie veľkosti obrázkov sú
// v css/obrazkove.css (posledný oddiel). Na tablete a počítači sa iba zúžia okraje a klávesy (triedy „tesne“ a „tesne-2“, stále aspoň 64 px).
// Miesto na vetu a na „Ďalej“ sa drží od začiatku (js/spodok.js). Keď naň nie je dosť miesta, dopredu sa nedrží najprv miesto na dlhé
// vysvetlenie (trieda „uspora“) a potom ani na radu po omyle („uspora-2“).

import { vyskaOkna } from './okno.js';

const OBRAZOK = '.tvar-vzor svg, svg.cifernik, svg.vm-svg, svg.md-svg, svg.kt-vaza, svg.sn-svg, svg.so-obr';

const telefon = () => window.matchMedia('(max-width: 600px)').matches;
const chyba = () => Math.ceil(document.getElementById('obsah').getBoundingClientRect().bottom + window.scrollY) - vyskaOkna();
// prázdny okraj pod úlohou: na počítači a tablete neprekáža, keď ho nevidno celý
const okraj = () => (telefon() ? 0 : parseFloat(getComputedStyle(document.getElementById('obsah')).paddingBottom) || 0);

/** Zmenší obrázok (--vyska) alebo riadky mriežky (--menej), spolu najviac o `najviac` px. Vráti true, keď sa úloha zmestila. */
function zmensi(plocha, najviac = Infinity) {
  const obrazok = plocha.querySelector(OBRAZOK);
  let menej = parseFloat(plocha.style.getPropertyValue('--menej')) || 0;
  for (let i = 0, spolu = 0, px = chyba(); i < 6 && px > 0; i++, px = chyba()) {
    if ((spolu += px) > najviac) return false;
    if (obrazok) plocha.style.setProperty('--vyska', `${Math.floor(obrazok.getBoundingClientRect().height) - px}px`);
    else plocha.style.setProperty('--menej', `${menej += px}px`);
    plocha.classList.add('mensi');
  }
  return chyba() <= 0;
}

function odznova(plocha) {
  plocha.classList.remove('mensi');
  plocha.style.removeProperty('--vyska');
  plocha.style.removeProperty('--menej');
}

/** Dlhý príklad (štyri čísla v Znamienkach) nesmie vytŕčať do strany, inak odtlačí aj „Hotovo“: radšej menšie písmo. */
function zuzPriklad(plocha) {
  const strana = document.documentElement;
  for (const z of plocha.querySelectorAll('.zadanie')) {
    z.style.fontSize = '';
    for (let v = parseFloat(getComputedStyle(z).fontSize); v > 18 && (strana.scrollWidth > strana.clientWidth || z.scrollWidth > z.clientWidth + 1); v--) z.style.fontSize = `${v - 1}px`;
  }
}

export function zmestiNaTelefon(plocha, odZaciatku = false) {
  if (!plocha.isConnected) return;
  const bludisko = plocha.querySelector('.bludisko');
  if (bludisko) { bludisko.dispatchEvent(new Event('zmesti')); return; } // veľkosť políčok si počíta samo (typy/bludisko.js), vždy tak, aby ho bolo vidno celé
  if (odZaciatku) { odznova(plocha); plocha.classList.remove('tesne', 'tesne-2', 'tesny-text', 'uspora', 'uspora-2'); }
  if (!telefon()) {
    for (const trieda of ['tesne', 'tesne-2', 'uspora', 'uspora-2']) if (odZaciatku && chyba() > (trieda === 'uspora-2' ? okraj() : 0)) plocha.classList.add(trieda);
    return;
  }
  if (odZaciatku) zuzPriklad(plocha);
  if (chyba() <= 0) return;
  plocha.classList.add('tesne');
  if (odZaciatku) {
    for (const uspora of ['', 'uspora', 'uspora-2']) {
      if (uspora) plocha.classList.add(uspora);
      odznova(plocha);
      if (zmensi(plocha, 60)) return;
    }
    odznova(plocha);
  }
  if (zmensi(plocha) || plocha.classList.contains('tesny-text')) return;
  plocha.classList.add('tesny-text');
  odznova(plocha);
  zmensi(plocha);
}

let aktualna = null, sirka = 0, caka = 0;

/** Zavolať po vykreslení úlohy. `hotovo()` = úloha je dokončená, vtedy sa už nič nemení (obrázok by poskočil). Keď sa ani tak nezmestí
    celá, ostane veta s „Ďalej“ prilepená dole na obrazovke (trieda „pretieklo“). */
export function strazTelefon(plocha, hotovo) {
  aktualna = { plocha, hotovo };
  sirka = window.innerWidth;
  zmestiNaTelefon(plocha, true);
  document.fonts?.ready.then(() => { if (aktualna?.plocha === plocha && !hotovo()) zmestiNaTelefon(plocha, true); });
  // nápoveda pridá riadky: obrázok sa zmenší ešte trochu, klávesnica ostane na mieste
  new MutationObserver(() => {
    cancelAnimationFrame(caka);
    caka = requestAnimationFrame(() => { if (hotovo()) plocha.classList.toggle('pretieklo', chyba() > okraj()); else zmestiNaTelefon(plocha); });
  }).observe(plocha, { childList: true, subtree: true });
}

window.addEventListener('resize', () => {
  if (!aktualna || aktualna.hotovo()) return;
  const otocene = Math.abs(window.innerWidth - sirka) > 1; // iba lišta prehliadača sa schovala → nezväčšovať, neposkakovať
  sirka = window.innerWidth;
  zmestiNaTelefon(aktualna.plocha, otocene);
});
