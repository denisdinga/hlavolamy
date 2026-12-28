// Typ úlohy: Dofarbi súmerne. Polovica obrázka je daná, druhú treba vyfarbiť ako v zrkadle.
// Pri jednej farbe stačí ťuknúť na políčko, pri viacerých sa farba najprv vyberie dole (ako pri vyfarbovaní). Ďalšie ťuknutie
// rovnakou farbou políčko zmaže. Dvojité ťukanie na druhú farbu mýlilo (testovanie 26. 12.).
//
// Úrovne (riadky × stĺpce polovice, farieb, plných políčok): 1 3×2,1,2  2 3×3,1,3  3 4×3,1,4  4 4×4,1,6  5 4×4,2,6
//   6 4×4,2,8  7 5×4,2,9  8 5×4,2,11  9 6×4,2,12  10 6×4,3,14
// Čiara je vždy zvislá, obe polovice sú teda vedľa seba na každej obrazovke. Úroveň 8 mala do 27. 12. 2026 čiaru vodorovnú (os „h“)
// a polovice pod sebou, čo na počítači a tablete zbytočne zmenšovalo políčka. Vodorovnú vie nakresliť už iba náhľad starších výsledkov.
import { jazyk } from '../memo-ui.js';
import { karta, cele } from '../karta.js';
import { hex, nazovFarby, rozneFarby } from '../farby-kresby.js';
import { priTuknuti } from '../klavesnica.js';

const UROVNE = [[3, 2, 1, 2], [3, 3, 1, 3], [4, 3, 1, 4], [4, 4, 1, 6], [4, 4, 2, 6], [4, 4, 2, 8], [5, 4, 2, 9], [5, 4, 2, 11], [6, 4, 2, 12], [6, 4, 3, 14]];
// Číslo farby políčka (ide aj do náhľadu výsledku, preto iba dopĺňať na konci) → farba z farby-kresby.js. 0 = prázdne.
// Každá úloha má iné farby (testovanie 27. 12.: stále iba oranžová a fialová).
const FARBY = [0, 2, 5, 7, 6, 3, 1, 4, 8];
const PRAZDNE = { sk: 'prázdne', cs: 'prázdné', en: 'empty' };
const nazov = (f, j) => (f ? nazovFarby(FARBY[f], j) : PRAZDNE[j]);
const T = {
  sk: { popis: 'Dofarbi druhú stranu tak, aby bol obrázok súmerný ako v zrkadle.', jedna: 'Ťukni na políčko a vyfarbí sa.', farby: 'Vyber farbu a ťukaj na políčka.', hotovo: 'Hotovo',
    nap: 'Každé políčko má svoj obraz presne oproti, rovnako ďaleko od čiary.', vys: 'Takto vyzerá súmerný obrázok.', bezChyby: 'bez chyby', chyby: 'chýb: {n}', pole: 'políčko {k}: {f}' },
  cs: { popis: 'Dobarvi druhou stranu tak, aby byl obrázek souměrný jako v zrcadle.', jedna: 'Ťukni na políčko a vybarví se.', farby: 'Vyber barvu a ťukej na políčka.', hotovo: 'Hotovo',
    nap: 'Každé políčko má svůj obraz přesně naproti, stejně daleko od čáry.', vys: 'Takhle vypadá souměrný obrázek.', bezChyby: 'bez chyby', chyby: 'chyb: {n}', pole: 'políčko {k}: {f}' },
  en: { popis: 'Colour the other side so that the picture is symmetrical, like in a mirror.', jedna: 'Tap a square to colour it.', farby: 'Choose a colour, then tap the squares.', hotovo: 'Done',
    nap: 'Each square has its twin straight across, the same distance from the line.', vys: 'This is the symmetrical picture.', bezChyby: 'no mistakes', chyby: 'mistakes: {n}', pole: 'square {k}: {f}' },
};

// Políčko druhej polovice → index zodpovedajúceho políčka danej polovice.
const obraz = (i, r, c, os) => { const y = Math.floor(i / c), x = i % c; return os === 'h' ? (r - 1 - y) * c + x : y * c + (c - 1 - x); };
const riesenie = ({ r, c, os, v }) => v.map((_, i) => v[obraz(i, r, c, os)]);
const chyb = (data, vstup) => riesenie(data).filter((f, i) => f !== vstup[i]).length;

const bunky = (pole, trieda, tl) => pole.map((f, i) => (tl
  ? `<button type="button" class="su-b ${trieda}" data-i="${i}" style="--f:${hex(FARBY[f])}"></button>`
  : `<span class="su-b ${trieda}" style="--f:${hex(FARBY[f])}"></span>`));
// Mriežka s osou: zvislá os je stredný stĺpec, vodorovná stredný riadok.
function mriezka(data, dane, druhe) {
  const { r, c, os } = data;
  if (os === 'h') return `<div class="su su-h" style="--c:${c}">${dane.join('')}<i class="su-os"></i>${druhe.join('')}</div>`;
  let h = '';
  for (let y = 0; y < r; y++) h += dane.slice(y * c, (y + 1) * c).join('') + '<i class="su-os"></i>' + druhe.slice(y * c, (y + 1) * c).join('');
  return `<div class="su su-v" style="--c:${c}">${h}</div>`;
}

export default {
  id: 'sumernost',
  nazov: 'Dofarbi súmerne',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const [r, c, k, plne] = UROVNE[u - 1];
    const farby = rozneFarby(rng, k).map((f) => FARBY.indexOf(f));
    let v;
    do {
      v = Array(r * c).fill(0);
      for (const i of rng.zamiesaj([...v.keys()]).slice(0, plne)) v[i] = rng.vyber(farby);
    } while (new Set(v.filter(Boolean)).size < Math.min(2, k));
    const data = { r, c, os: 'v', farby, v, j };
    return {
      zadanie: `${T[j].popis} ${k > 1 ? T[j].farby : T[j].jedna}`,
      odpoved: riesenie(data).join(''),
      odpovedText: '',
      napoveda: T[j].nap,
      vysvetlenie: T[j].vys,
      data,
    };
  },

  over(uloha, vstup) { return vstup.join('') === uloha.odpoved; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const d = uloha.data, t = T[d.j];
    const stav = Array(d.r * d.c).fill(0);
    const paleta = d.farby.length > 1 ? `<div class="t-paleta su-paleta" role="group">${d.farby.map((f) => `<button type="button" class="t-farba" data-f="${f}"><i style="background:${hex(FARBY[f])}"></i><span>${nazov(f, d.j)}</span></button>`).join('')}</div>` : '';
    const html = mriezka(d, bunky(d.v, 'su-dane', false), bunky(stav, 'su-moje', true)) + paleta;
    const k = karta(kontajner, { popis: uloha.zadanie, trieda: 't-su', html, hotovo: t.hotovo });
    const tl = k.$$('.su-moje');
    let zamknute = false, vybrana = d.farby[0];
    const farbyTl = k.$$('.t-farba');
    const oznac = () => farbyTl.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.f) === vybrana)));
    oznac();
    if (k.$('.su-paleta')) priTuknuti(k.$('.su-paleta'), '.t-farba', (e) => {
      const b = e.target.closest('.t-farba');
      if (b) { vybrana = Number(b.dataset.f); oznac(); }
    });
    const prekresli = (i) => {
      tl[i].style.setProperty('--f', hex(FARBY[stav[i]]));
      tl[i].setAttribute('aria-label', t.pole.replace('{k}', i + 1).replace('{f}', nazov(stav[i], d.j)));
    };
    tl.forEach((_, i) => prekresli(i));
    priTuknuti(k.$('.su'), '.su-moje', (e) => {
      const b = e.target.closest('.su-moje');
      if (!b || zamknute) return;
      const i = Number(b.dataset.i);
      stav[i] = stav[i] === vybrana ? 0 : vybrana;
      tl.forEach((x) => x.classList.remove('su-zle'));
      prekresli(i);
      k.tlacidlo.disabled = !stav.some(Boolean);
    });
    k.tlacidlo.addEventListener('click', () => {
      if (zamknute) return;
      zamknute = true; k.tlacidlo.disabled = true;
      priOdpovedi([...stav]);
    });
    const skryPaletu = () => k.zhasni(k.$('.su-paleta'));
    return {
      napoveda(veta, text) {
        riesenie(d).forEach((f, i) => tl[i].classList.toggle('su-zle', f !== stav[i]));
        k.rada(veta, text);
        zamknute = false; k.tlacidlo.disabled = false;
      },
      spravne(veta) { k.skryHotovo(); skryPaletu(); tl.forEach((b) => { b.disabled = true; }); k.dobre(veta); },
      ukazOdpoved(_t, vysvetlenie) {
        k.skryHotovo(); skryPaletu();
        riesenie(d).forEach((f, i) => { stav[i] = f; prekresli(i); tl[i].disabled = true; tl[i].classList.remove('su-zle'); });
        k.riesenie(vysvetlenie);
      },
    };
  },

  popisSpravnej: () => '',
  popisOdpovede: (vstup, uloha) => { const n = chyb(uloha.data, vstup); return n ? T[uloha.data.j].chyby.replace('{n}', n) : T[uloha.data.j].bezChyby; },
  obrazok: (uloha, vstupy) => ({ r: uloha.data.r, c: uloha.data.c, os: uloha.data.os, v: uloha.data.v.join(''), t: (vstupy.filter(Array.isArray).pop() || []).join('') }),
  nahlad(x) {
    const r = cele(x.r, 2, 6), c = cele(x.c, 2, 5);
    const cisla = (s) => (typeof s === 'string' && r && c && s.length === r * c && /^[0-8]+$/.test(s) ? [...s].map(Number) : null);
    const v = cisla(x.v);
    if (!v) return '';
    const data = { r, c, os: x.os === 'h' ? 'h' : 'v', v };
    const spravne = riesenie(data), moje = cisla(x.t) || spravne;
    const druhe = moje.map((f, i) => `<span class="su-b ${f === spravne[i] ? '' : 'su-zle'}" style="--f:${hex(FARBY[f])}"></span>`);
    return `<span class="nh-su">${mriezka(data, bunky(v, '', false), druhe)}</span>`;
  },
};
