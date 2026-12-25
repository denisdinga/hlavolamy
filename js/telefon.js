// Telefón: úloha má byť celá na obrazovke, bez posúvania. Keď sa nezmestí, najprv sa znížia klávesy (64 px), potom sa
// zmenší obrázok presne o toľko, koľko chýba, a až nakoniec text (20 px) a klávesy (58 px). Najmenšie veľkosti obrázkov sú
// v css/obrazkove.css (posledný oddiel). Tablet a počítač sa nemenia.

const OBRAZOK = 'svg.cifernik, svg.vm-svg, svg.md-svg, svg.kt-vaza, svg.sn-svg, svg.so-obr';

const telefon = () => window.matchMedia('(max-width: 600px)').matches;
// innerHeight nestačí: keď je niečo na okamih širšie než telefón, prehliadač nahlási viac, než naozaj vidno
const vyskaOkna = () => Math.round(window.visualViewport ? window.visualViewport.height * window.visualViewport.scale : window.innerHeight);
const chyba = () => Math.ceil(document.getElementById('obsah').getBoundingClientRect().bottom + window.scrollY) - vyskaOkna();

/** Zmenší obrázok (--vyska) alebo riadky mriežky (--menej). Vráti true, keď sa úloha zmestila. */
function zmensi(plocha) {
  const obrazok = plocha.querySelector(OBRAZOK);
  let menej = parseFloat(plocha.style.getPropertyValue('--menej')) || 0;
  for (let i = 0, px = chyba(); i < 6 && px > 0; i++, px = chyba()) {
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
  if (odZaciatku) { odznova(plocha); plocha.classList.remove('tesne', 'tesny-text'); }
  if (!telefon()) return;
  if (odZaciatku) zuzPriklad(plocha);
  if (chyba() <= 0) return;
  plocha.classList.add('tesne');
  if (zmensi(plocha) || plocha.classList.contains('tesny-text')) return;
  plocha.classList.add('tesny-text');
  odznova(plocha);
  zmensi(plocha);
}

let aktualna = null, sirka = 0, caka = 0;

/** Zavolať po vykreslení úlohy. `hotovo()` = úloha je dokončená, vtedy sa už nič nemení (obrázok by poskočil). */
export function strazTelefon(plocha, hotovo) {
  aktualna = { plocha, hotovo };
  sirka = window.innerWidth;
  zmestiNaTelefon(plocha, true);
  document.fonts?.ready.then(() => { if (aktualna?.plocha === plocha && !hotovo()) zmestiNaTelefon(plocha, true); });
  // nápoveda pridá riadky: obrázok sa zmenší ešte trochu, klávesnica ostane na mieste
  new MutationObserver(() => {
    cancelAnimationFrame(caka);
    caka = requestAnimationFrame(() => { if (!hotovo()) zmestiNaTelefon(plocha); });
  }).observe(plocha, { childList: true, subtree: true });
}

window.addEventListener('resize', () => {
  if (!aktualna || aktualna.hotovo()) return;
  const otocene = Math.abs(window.innerWidth - sirka) > 1; // iba lišta prehliadača sa schovala → nezväčšovať, neposkakovať
  sirka = window.innerWidth;
  zmestiNaTelefon(aktualna.plocha, otocene);
});
