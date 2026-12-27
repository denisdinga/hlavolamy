// Typ úlohy: Obrázková pamäť. Obrázky sa ukážu na chvíľu (s viditeľným odpočtom, ako čísla), potom otázka.
//
// Úrovne (počet obrázkov, otázka): 1 3 „bol tam“  2 4 „bol tam“  3 4 „nebol“  4 5 „nebol“  5 6 „nebol“
//   6 6 „prvý / posledný“  7 6 jeden druh  8 7 jeden druh  9 8 jeden druh  10 8 „ktorý bol hneď za“
import { jazyk } from '../memo-ui.js';
import { ROZNE, VECI, ZVIERATA, JEDLO, emoji, nazov, platnyObrazok } from '../obrazky.js';
import { karta, cele } from '../karta.js';
import { odpocet } from '../odpocet.js';

const UROVNE = [[3, 'bol'], [4, 'bol'], [4, 'nebol'], [5, 'nebol'], [6, 'nebol'], [6, 'kraj'], [6, 'nebol', true], [7, 'nebol', true], [8, 'nebol', true], [8, 'po']];
const T = {
  sk: { pozri: 'Zapamätaj si obrázky.', bol: 'Ktorý z obrázkov tam bol?', nebol: 'Ktorý z obrázkov tam NEBOL?',
    prvy: 'Ktorý obrázok bol úplne prvý (vľavo hore)?', posledny: 'Ktorý obrázok bol posledný?', po: 'Ktorý obrázok bol hneď za týmto: {e}?',
    nap: 'Ukážem ich ešte raz.', vys: 'Správne je: {n}.' },
  cs: { pozri: 'Zapamatuj si obrázky.', bol: 'Který z obrázků tam byl?', nebol: 'Který z obrázků tam NEBYL?',
    prvy: 'Který obrázek byl úplně první (vlevo nahoře)?', posledny: 'Který obrázek byl poslední?', po: 'Který obrázek byl hned za tímhle: {e}?',
    nap: 'Ukážu je ještě jednou.', vys: 'Správně je: {n}.' },
  en: { pozri: 'Remember the pictures.', bol: 'Which of these was there?', nebol: 'Which of these was NOT there?',
    prvy: 'Which picture was the very first (top left)?', posledny: 'Which picture was the last one?', po: 'Which picture came right after this one: {e}?',
    nap: 'I will show them once more.', vys: 'The answer is: {n}.' },
};
const obr = (i, j) => `<span class="t-emoji" role="img" aria-label="${nazov(i, j)}">${emoji(i)}</span>`;
const rad = (pole, j) => pole.map((i) => `<span class="op-obr">${obr(i, j)}</span>`).join('');

export default {
  id: 'obrpamat',
  nazov: 'Obrázková pamäť',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const [k, druh, jedenDruh] = UROVNE[u - 1];
    const sada = jedenDruh ? rng.vyber([ZVIERATA, VECI, JEDLO]) : [...new Set([...ROZNE, ...VECI])];
    const vyber = rng.zamiesaj(sada);
    const zobrazene = vyber.slice(0, k);
    const nove = vyber.slice(k);
    let otazka, spravny, moznosti, po;
    if (druh === 'bol') {
      spravny = rng.vyber(zobrazene); otazka = t.bol;
      moznosti = [spravny, ...rng.zamiesaj(nove).slice(0, u === 1 ? 2 : 3)];
    } else if (druh === 'nebol') {
      spravny = rng.vyber(nove); otazka = t.nebol;
      moznosti = [spravny, ...rng.zamiesaj(zobrazene).slice(0, 3)];
    } else if (druh === 'kraj') {
      const prvy = rng.vyber([true, false]);
      spravny = prvy ? zobrazene[0] : zobrazene[k - 1]; otazka = prvy ? t.prvy : t.posledny;
      moznosti = [spravny, ...rng.zamiesaj(zobrazene.filter((i) => i !== spravny)).slice(0, 3)];
    } else {
      const m = rng.cislo(0, k - 2);
      po = zobrazene[m]; spravny = zobrazene[m + 1]; otazka = t.po.replace('{e}', emoji(po));
      moznosti = [spravny, ...rng.zamiesaj(zobrazene.filter((i) => i !== spravny && i !== po)).slice(0, 3)];
    }
    moznosti = rng.zamiesaj(moznosti);
    const meno = `${emoji(spravny)} ${nazov(spravny, j)}`;
    return {
      zadanie: t.pozri,
      odpoved: moznosti.indexOf(spravny),
      odpovedText: meno,
      napoveda: t.nap,
      vysvetlenie: t.vys.replace('{n}', meno),
      data: { zobrazene, moznosti, otazka, j },
    };
  },

  over(uloha, vstup) { return vstup === uloha.odpoved; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { zobrazene, moznosti, otazka, j } = uloha.data;
    const t = T[j];
    const k = karta(kontajner, {
      popis: t.pozri, trieda: 't-op',
      // obrázky aj možnosti sú na tom istom mieste (css .op-telo), karta sa medzi nimi nezväčší ani nezmenší
      html: `<div class="op-telo"><div class="op-rad"></div>
        <div class="op-volby zhasnute">${moznosti.map((i, n) => `<button type="button" class="m-bunka op-b" data-i="${n}">${obr(i, j)}<span class="mp-meno">${nazov(i, j)}</span></button>`).join('')}</div></div>`,
    });
    const pas = k.$('.op-rad'), volby = k.$('.op-volby'), tl = k.$$('.op-b');
    let zamknute = true, posledna = -1;
    const ukaz = () => {
      zamknute = true;
      k.zadanie(t.pozri, otazka);
      pas.innerHTML = rad(zobrazene, j); pas.classList.remove('zhasnute');
      volby.classList.add('zhasnute');
      // čas podľa počtu obrázkov (3 → 8 s, 8 → 15 s)
      odpocet(k.vazba.closest('.list'), Math.round(1.5 * zobrazene.length + 3), skry);
    };
    const skry = () => {
      // Obrázky sa zo stránky odstránia, ostanú po nich iba prázdne políčka, aby karta nezmenila výšku.
      pas.innerHTML = '<span class="op-obr"></span>'.repeat(zobrazene.length); pas.classList.add('zhasnute');
      volby.classList.remove('zhasnute');
      k.zadanie(otazka, t.pozri);
      if (k.vazba.classList.contains('napoveda')) k.sprava('', '');
      zamknute = false;
    };
    volby.addEventListener('click', (e) => {
      const b = e.target.closest('.op-b');
      if (!b || b.disabled || zamknute) return;
      zamknute = true; posledna = Number(b.dataset.i);
      tl.forEach((x) => x.classList.toggle('zvolena', x === b));
      priOdpovedi(posledna);
    });
    ukaz();
    return {
      napoveda(veta) {
        const b = tl[posledna];
        if (b) { b.disabled = true; b.classList.remove('zvolena'); b.classList.add('vyradena'); }
        ukaz();
        k.rada(veta, t.nap);
      },
      spravne(veta) { tl[uloha.odpoved].classList.add('ok'); tl.forEach((x) => { x.disabled = true; }); k.dobre(veta); },
      ukazOdpoved(_t, vysvetlenie) {
        tl.forEach((x) => { x.disabled = true; x.classList.remove('zvolena'); });
        tl[uloha.odpoved].classList.add('ukazana');
        k.riesenie(vysvetlenie);
      },
    };
  },

  popisOdpovede: (vstup, uloha) => (uloha.data.moznosti[vstup] !== undefined ? `${emoji(uloha.data.moznosti[vstup])} ${nazov(uloha.data.moznosti[vstup], uloha.data.j)}` : ''),
  obrazok: (uloha, vstupy) => ({ z: uloha.data.zobrazene, m: uloha.data.moznosti, ok: uloha.odpoved, tl: vstupy.filter(Number.isInteger).slice(0, 4) }),
  nahlad(x) {
    const pole = (p, n) => Array.isArray(p) && p.length >= 2 && p.length <= n && p.every(platnyObrazok);
    if (!pole(x.z, 10) || !pole(x.m, 4)) return '';
    const ok = cele(x.ok, 0, x.m.length - 1);
    const stav = (k) => (k === ok ? 'ok' : Array.isArray(x.tl) && x.tl.includes(k) ? 'zle' : '');
    return `<div class="op-rad">${rad(x.z, 'sk')}</div><div class="nh-volby">${x.m.map((i, k) => `<span class="nh-m ${stav(k)}">${obr(i, 'sk')}<b>${{ ok: '✓', zle: '✗', '': '' }[stav(k)]}</b></span>`).join('')}</div>`;
  },
};
