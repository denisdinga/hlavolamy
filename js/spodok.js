// Spodok úlohy (testovanie 27. 12. 2026: „keď kliknem poslednú vec, obraz sa trochu posunie“).
// Veta po odpovedi a tlačidlo „Ďalej“ majú miesto od začiatku, takže sa po poslednom ťuknutí nič neposunie ani nezmenší.
// Koľko miesta treba, určia „meraky“: neviditeľné vety, ktoré môžu prísť. Výšku z nich počíta sám prehliadač, sedí teda
// pri každej šírke, písme aj zväčšení. Vzhľad je v css pri .spodok, rovnaký súbor majú obe appky.

import { nezalamuj } from './klavesnica.js';

let umiestniTeraz = null;
const ODPOCET = ':scope > :is(.odpocet-obal, .pamatam-obal)'; // zapamätanie: odpočet alebo „Pamätám si“
const malaObrazovka = matchMedia('(max-width: 600px), (max-height: 500px)');
const naSirku = matchMedia('(min-width: 900px) and (min-aspect-ratio: 1/1)'); // počítač a tablet na šírku: „Ďalej“ je vedľa vety (css/spolocne.css)
for (const m of [malaObrazovka, naSirku]) m.addEventListener?.('change', () => umiestniTeraz?.());

/**
 * plocha  kde je úloha nakreslená
 * dalej   obal tlačidla „Ďalej“ (stojí pod úlohou)
 * vety    { riadok, rada, koniec: [] } = krátka pochvala, rada po prvom omyle a dlhšie vety na konci (HTML), prázdne sa vynechajú
 * vKarte  () => má byť „Ďalej“ v spodku aj na tablete na výšku? Na telefóne a na šírku je tam vždy.
 */
export function pridajSpodok(plocha, dalej, { riadok, rada = '', koniec = [] }, vKarte) {
  const doma = dalej.parentElement;
  const merak = (html, trieda) => {
    const p = document.createElement('p');
    p.className = `spatna-vazba ${trieda} merak`;
    p.setAttribute('aria-hidden', 'true');
    p.innerHTML = plocha.querySelector('.ciselna') ? nezalamuj(html) : html; // pri číslach sa príklad vo vete neláme, ako v klavesnica.js
    return p;
  };
  const zaloz = (vazba) => {
    const s = document.createElement('div');
    s.className = 'spodok';
    vazba.before(s);
    // k vete patrí aj „Hotovo“ alebo „Pomôž mi“: po dokončení zmizne a na jeho miesto príde veta alebo „Ďalej“
    const ovladanie = [...s.parentElement.children].filter((e) => e.matches('.dalej-obal, .v-spodku'));
    s.append(vazba, ...ovladanie);
    s.classList.toggle('volny', !ovladanie.length && !s.parentElement.querySelector(ODPOCET));
    if (rada) s.append(merak(rada, 'napoveda'));
    if (!s.closest('[data-veta="inde"]')) s.append(merak(riadok, 'riadok'), ...koniec.filter(Boolean).map((v) => merak(v, 'koniec')));
    return s;
  };
  // Rada môže byť dlhšia, než sa čakalo. Jej miesto ostane, aj keď ju na konci vystrieda krátka pochvala.
  const zapamatajRadu = (s, vazba) => {
    if (!vazba.classList.contains('napoveda') || vazba.parentElement !== s || s.dataset.rada === vazba.innerHTML) return;
    s.dataset.rada = vazba.innerHTML;
    s.querySelector('.merak.bola')?.remove();
    s.append(merak(vazba.innerHTML, 'napoveda bola'));
  };
  const umiestni = () => {
    const vazba = plocha.querySelector('.spatna-vazba:not(.merak)');
    if (!vazba || vazba.closest('.bludisko-obal')) return; // bludisko si miesto počíta samo
    const s = plocha.querySelector('.spodok') || zaloz(vazba);
    for (const o of s.parentElement.querySelectorAll(ODPOCET)) {
      if (o.matches('.odpocet-obal') && !s.querySelector('.odpocet-obal')) { // po odpočte ostane jeho miesto prázdne, karta sa nezmenší
        const miesto = o.cloneNode(true);
        miesto.classList.add('merak');
        miesto.setAttribute('aria-hidden', 'true');
        s.append(miesto);
      }
      s.append(o);
    }
    zapamatajRadu(s, vazba);
    const kam = !plocha.querySelector('.ciselna') && (malaObrazovka.matches || naSirku.matches || vKarte()) ? s : doma;
    if (dalej.parentElement !== kam) kam.append(dalej);
  };
  umiestni();
  umiestniTeraz = umiestni;
  new MutationObserver(() => { if (plocha.isConnected) umiestni(); }).observe(plocha, { childList: true, subtree: true });
}

/** Úloha je dokončená: ukáže „Ďalej“. Chvíľu sa naň nedá ťuknúť, inak by druhé ťuknutie na „Hotovo“ úlohu preskočilo.
    To isté platí pre Enter: ten, ktorým človek odoslal odpoveď, by na práve zaostrenom tlačidle hneď išiel ďalej (30. 12. 2026). */
export function ukazDalej(tlacidlo, text) {
  tlacidlo.textContent = text;
  tlacidlo.classList.add('este');
  setTimeout(() => tlacidlo.classList.remove('este'), 400);
  tlacidlo.parentElement.addEventListener('click', (e) => { if (tlacidlo.classList.contains('este')) e.stopPropagation(); }, true);
  tlacidlo.addEventListener('keydown', (e) => { if (e.repeat) e.preventDefault(); }); // podržaný kláves
  tlacidlo.hidden = false;
  tlacidlo.focus({ preventScroll: true });
}
