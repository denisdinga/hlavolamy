// Typ úlohy: Vymaľovanka. Úroveň 1 je voľné maľovanie (nedá sa pokaziť), ďalšie majú pravidlo,
// ktoré sa dá skontrolovať.
//
// Úrovne: 1 voľne  2 podľa malého vzoru  3 podľa čísel (3 farby)  4 podľa čísel (4 farby)  5 párne a nepárne
//         6 podľa súčtov  7 podľa súčtov a rozdielov  8 podľa násobenia  9 násobky 3 a 4  10 dva kroky (7 × 8 − 6)
import { jazyk } from '../memo-ui.js';
import { poRade } from '../kolobeh.js';
import { karta, cele, celePole } from '../karta.js';
import { hex, nazovFarby, platnaFarba, paletaHtml } from '../farby-kresby.js';
import { KRESBY } from '../data/kresby.js';

// Príklady (od 5. úrovne) sa píšu do veľkých častí. Na každej úrovni aspoň 5 obrázkov, aby sa ten istý nevrátil do 10 dní.
const VELKE = [6, 8, 7, 9, 12, 13, 11, 10];
export const OBRAZKY_UROVNE = [[0, 4, 1, 12, 2, 5, 3, 13], [0, 8, 1, 10, 9, 13], [1, 9, 0, 12, 8, 13], [2, 11, 4, 3, 5], VELKE, VELKE, VELKE, VELKE, VELKE, VELKE];
const T = {
  sk: {
    volne: 'Vyfarbi si obrázok podľa chuti. Ťukni na farbu a potom na časť obrázka.', vzor: 'Vyfarbi obrázok rovnako ako malý vzor. Ťukni na farbu a potom na časť.',
    cisla: 'Vyfarbi obrázok podľa čísel.', priklady: 'Vypočítaj a vyfarbi podľa výsledkov.', parita: 'Vyfarbi podľa toho, či je číslo párne alebo nepárne.',
    nasobky: 'Vyfarbi podľa násobkov.', hotovo: 'Hotovo', nap: 'Časti s čiarkovaným okrajom skús ešte raz.', vys: 'Takto je obrázok vyfarbený správne.',
    parne: 'párne', neparne: 'nepárne', n3: 'násobky 3', n4: 'násobky 4', ine: 'ostatné čísla', chyby: 'chýb: {n}', volny: 'voľné maľovanie', cast: 'časť {k}', podla: 'ako vzor',
  },
  cs: {
    volne: 'Vybarvi si obrázek, jak se ti líbí. Ťukni na barvu a potom na část obrázku.', vzor: 'Vybarvi obrázek stejně jako malý vzor. Ťukni na barvu a potom na část.',
    cisla: 'Vybarvi obrázek podle čísel.', priklady: 'Vypočítej a vybarvi podle výsledků.', parita: 'Vybarvi podle toho, jestli je číslo sudé nebo liché.',
    nasobky: 'Vybarvi podle násobků.', hotovo: 'Hotovo', nap: 'Části s čárkovaným okrajem zkus ještě jednou.', vys: 'Takhle je obrázek vybarvený správně.',
    parne: 'sudá', neparne: 'lichá', n3: 'násobky 3', n4: 'násobky 4', ine: 'ostatní čísla', chyby: 'chyb: {n}', volny: 'volné malování', cast: 'část {k}', podla: 'jako vzor',
  },
  en: {
    volne: 'Colour the picture any way you like. Tap a colour, then a part of the picture.', vzor: 'Colour the picture just like the small one. Tap a colour, then a part.',
    cisla: 'Colour the picture by numbers.', priklady: 'Work out each sum and colour by the result.', parita: 'Colour by whether the number is even or odd.',
    nasobky: 'Colour by multiples.', hotovo: 'Done', nap: 'Try the parts with a dashed outline again.', vys: 'This is the right colouring.',
    parne: 'even', neparne: 'odd', n3: 'multiples of 3', n4: 'multiples of 4', ine: 'other numbers', chyby: 'mistakes: {n}', volny: 'free colouring', cast: 'part {k}', podla: 'like the sample',
  },
};
const RODINY = [1, 6, 7, 5]; // žltá, modrá, zelená, fialová: dobre sa odlíšia
const rozne = (rng, pocet, od, po, test = () => true) => {
  const s = new Set();
  while (s.size < pocet) { const x = rng.cislo(od, po); if (test(x)) s.add(x); }
  return [...s];
};
const dvojkrok = (rng, c) => {
  for (;;) {
    const a = rng.cislo(3, 9), b = rng.cislo(3, 9), d = c - a * b;
    if (d !== 0 && Math.abs(d) <= 12) return `${a}×${b}${d > 0 ? '+' : '−'}${Math.abs(d)}`;
  }
};
const sucin = (rng, c) => {
  const moznosti = [];
  for (let a = 2; a <= 9; a++) if (c % a === 0 && c / a >= 2 && c / a <= 9) moznosti.push(`${a}×${c / a}`);
  return rng.vyber(moznosti);
};

export function svg(o, farby, { napisy = null, klik = false, trieda = 'vm-svg', zle = [], popisCasti = '' } = {}) {
  const k = KRESBY[o];
  return `<svg class="t-svg ${trieda}" viewBox="0 0 ${k.w} ${k.h}"${klik ? '' : ' aria-hidden="true"'}>
    ${k.pod ? `<g class="vm-ozdoby">${k.pod}</g>` : ''}${k.casti.map((c, i) => `<path class="vm-cast${zle.includes(i) ? ' vm-zle' : ''}" d="${c.d}" fill="${hex(farby[i] || 0)}"${klik ? ` data-c="${i}" role="button" tabindex="0" aria-label="${popisCasti.replace('{k}', i + 1)}${napisy ? `: ${napisy[i]}` : ''}"` : ''}/>`).join('')}
    ${k.navyse ? `<g class="vm-ozdoby">${k.navyse}</g>` : ''}${napisy ? k.casti.map((c, i) => `<text class="vm-num${napisy.some((x) => x.length > 3) ? ' vm-dlhe' : ''}" x="${c.x}" y="${c.y}" dy=".35em">${napisy[i]}</text>`).join('') : ''}</svg>`;
}

export default {
  id: 'vymalovanka',
  nazov: 'Vymaľovanka',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const o = poRade(rng, OBRAZKY_UROVNE[u - 1], kontext);
    const n = KRESBY[o].casti.length;
    const farby3 = rng.zamiesaj(RODINY).slice(0, 3);
    const vseobecne = [1, 2, 3, 4, 5, 6, 7, 8];
    let popis, ciel = null, napisy = null, kluc = [], paleta = farby3;
    if (u === 1) { popis = t.volne; paleta = vseobecne; }
    else if (u === 2) {
      popis = t.vzor;
      do { ciel = Array.from({ length: n }, () => rng.vyber(farby3)); } while (new Set(ciel).size < 3);
    } else {
      // Skupiny: každá má kľúč (číslo, výsledok, vlastnosť) a farbu; časti dostanú náhodnú skupinu (každá aspoň raz).
      const pocet = u === 4 || u === 8 ? 4 : u === 5 ? 2 : 3;
      paleta = rng.zamiesaj(RODINY).slice(0, pocet);
      let skupiny;
      do { skupiny = Array.from({ length: n }, () => rng.cislo(0, pocet - 1)); } while (new Set(skupiny).size < pocet);
      let texty, hodnoty;
      if (u === 3 || u === 4) {
        hodnoty = Array.from({ length: pocet }, (_, i) => i + 1);
        texty = hodnoty.map(String);
        napisy = skupiny.map((s) => String(hodnoty[s]));
        popis = t.cisla;
      } else if (u === 5) {
        texty = [t.parne, t.neparne];
        napisy = skupiny.map((s) => String(rozne(rng, 1, 10, 99, (x) => x % 2 === s)[0]));
        popis = t.parita;
      } else if (u === 6) {
        hodnoty = rozne(rng, pocet, 4, 10).sort((a, b) => a - b);
        texty = hodnoty.map(String);
        napisy = skupiny.map((s) => { const a = rng.cislo(1, hodnoty[s] - 1); return `${a}+${hodnoty[s] - a}`; });
        popis = t.priklady;
      } else if (u === 7) {
        hodnoty = rozne(rng, pocet, 6, 18).sort((a, b) => a - b);
        texty = hodnoty.map(String);
        napisy = skupiny.map((s) => {
          if (rng.cislo(0, 1)) { const a = rng.cislo(1, hodnoty[s] - 1); return `${a}+${hodnoty[s] - a}`; }
          const b = rng.cislo(2, 9); return `${hodnoty[s] + b}−${b}`;
        });
        popis = t.priklady;
      } else if (u === 8) {
        hodnoty = rng.zamiesaj([12, 16, 18, 24, 36]).slice(0, pocet).sort((a, b) => a - b);
        texty = hodnoty.map(String);
        napisy = skupiny.map((s) => sucin(rng, hodnoty[s]));
        popis = t.priklady;
      } else if (u === 9) {
        texty = [t.n3, t.n4, t.ine];
        const test = [(x) => x % 3 === 0 && x % 4 !== 0, (x) => x % 4 === 0 && x % 3 !== 0, (x) => x % 3 !== 0 && x % 4 !== 0];
        napisy = skupiny.map((s) => String(rozne(rng, 1, 5, 50, test[s])[0]));
        popis = t.nasobky;
      } else {
        hodnoty = rng.zamiesaj([20, 30, 40, 50, 60]).slice(0, pocet).sort((a, b) => a - b);
        texty = hodnoty.map(String);
        napisy = skupiny.map((s) => dvojkrok(rng, hodnoty[s]));
        popis = t.priklady;
      }
      kluc = texty.map((x, i) => [x, paleta[i]]);
      ciel = skupiny.map((s) => paleta[s]);
    }
    return {
      zadanie: popis,
      odpoved: ciel ? ciel.join(',') : 'volne',
      odpovedText: '',
      napoveda: t.nap,
      vysvetlenie: t.vys,
      data: { o, napisy, kluc, paleta: rng.zamiesaj(paleta), vzor: u === 2 ? ciel : null, j },
    };
  },

  over(uloha, vstup) {
    return uloha.odpoved === 'volne' ? vstup.every((f) => f > 0) : vstup.join(',') === uloha.odpoved;
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { o, napisy, kluc, paleta, vzor, j } = uloha.data;
    const t = T[j];
    const n = KRESBY[o].casti.length;
    const farby = Array(n).fill(0);
    const klucHtml = kluc.length ? `<ul class="t-kluc">${kluc.map(([x, f]) => `<li><b>${x}</b> = <i style="background:${hex(f)}"></i>${nazovFarby(f, j)}</li>`).join('')}</ul>` : '';
    const vzorHtml = vzor ? `<div class="vm-vzor">${svg(o, vzor, { trieda: 'vm-maly' })}</div>` : '';
    const kresli = (zle = []) => svg(o, farby, { napisy, klik: true, zle, popisCasti: t.cast });
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: `t-vm${vzor ? ' so-vzorom' : ''}`,
      html: `${klucHtml}<div class="vm-plocha">${vzorHtml}<div class="vm-obr">${kresli()}</div></div>${paletaHtml(paleta, j)}`,
      hotovo: t.hotovo,
    });
    let vybrana = paleta[0], zamknute = false;
    const farbyTl = k.$$('.t-farba');
    const oznac = () => farbyTl.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.f) === vybrana)));
    oznac();
    const obr = k.$('.vm-obr');
    const prekresli = (zle) => { obr.innerHTML = kresli(zle); };
    const vyfarbi = (e) => {
      const c = e.target.closest('.vm-cast');
      if (!c || zamknute) return;
      const i = Number(c.dataset.c);
      farby[i] = vybrana;
      c.setAttribute('fill', hex(vybrana));
      obr.querySelectorAll('.vm-zle').forEach((x) => x.classList.remove('vm-zle'));
      k.tlacidlo.disabled = !farby.every(Boolean);
    };
    obr.addEventListener('click', vyfarbi);
    obr.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vyfarbi(e); } });
    k.$('.t-paleta').addEventListener('click', (e) => {
      const b = e.target.closest('.t-farba');
      if (b) { vybrana = Number(b.dataset.f); oznac(); }
    });
    k.tlacidlo.addEventListener('click', () => {
      if (zamknute) return;
      zamknute = true; k.tlacidlo.disabled = true;
      priOdpovedi([...farby]);
    });
    const hotove = () => { k.skryHotovo(); k.$('.t-paleta').hidden = true; obr.querySelectorAll('[tabindex]').forEach((x) => x.removeAttribute('tabindex')); };
    return {
      napoveda(veta, text) {
        const ciel = uloha.odpoved.split(',').map(Number);
        prekresli(farby.map((f, i) => (f !== ciel[i] ? i : -1)).filter((i) => i >= 0));
        k.rada(veta, text);
        zamknute = false; k.tlacidlo.disabled = false;
      },
      spravne(veta) { hotove(); k.dobre(veta); },
      ukazOdpoved(_t, vysvetlenie) {
        uloha.odpoved.split(',').map(Number).forEach((f, i) => { farby[i] = f; });
        prekresli([]); hotove(); k.riesenie(vysvetlenie);
      },
    };
  },

  popisSpravnej: (uloha) => {
    const { kluc, j, vzor } = uloha.data;
    if (vzor) return T[j].podla;
    return kluc.map(([x, f]) => `${x} = ${nazovFarby(f, j)}`).join(', ');
  },
  popisOdpovede(vstup, uloha) {
    const t = T[uloha.data.j];
    if (uloha.odpoved === 'volne') return t.volny;
    return t.chyby.replace('{n}', uloha.odpoved.split(',').filter((f, i) => Number(f) !== vstup[i]).length);
  },
  obrazok: (uloha, vstupy) => ({ o: uloha.data.o, f: vstupy.filter(Array.isArray).pop() || [], volna: uloha.odpoved === 'volne' }),
  nahlad(x) {
    const o = cele(x.o, 0, KRESBY.length - 1);
    if (o === null || !celePole(x.f, 0, 8, 12) || x.f.some((f) => !platnaFarba(f))) return '';
    return svg(o, x.f, { trieda: 'nh-vm' });
  },
};
