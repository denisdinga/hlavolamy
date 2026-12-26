// Typ úlohy: Mandala. Jedno ťuknutie vyfarbí celý kruh. Úroveň 1 je voľná, potom pravidlá,
// hlavne odtiene (napr. zvonku najtmavšia, smerom dovnútra čoraz svetlejšia).
//
// Úrovne (kruhov, pravidlo): 1 3 voľne  2 3 podľa vzoru  3 3 striedavo tmavá a svetlá  4 3 podľa slov  5 3 odtiene
//   6 4 odtiene  7 4 odtiene naopak  8 5 odtieňov  9 5 dve farby  10 5 dve farby oproti sebe
import { jazyk } from '../memo-ui.js';
import { poRade } from '../kolobeh.js';
import { karta, cele, celePole } from '../karta.js';
import { hex, nazovFarby, platnaFarba, paletaHtml, ODTIENE, FARBY_K } from '../farby-kresby.js';

const KRUHOV = [3, 3, 3, 3, 3, 4, 4, 5, 5, 5];
// Tvary mandaly (počty oblúčikov od vonkajšieho kruhu); ide do náhľadu, iba dopĺňať.
const LUPENE = [[16, 12, 10, 8, 8], [12, 10, 8, 8, 6], [18, 14, 12, 10, 8], [14, 12, 10, 9, 7]];
const PRIDAVNE = {
  sk: { modra: ['modrá', 'modrú'], zelena: ['zelená', 'zelenú'], fialova: ['fialová', 'fialovú'], oranzova: ['oranžová', 'oranžovú'] },
  cs: { modra: ['modrá', 'modrou'], zelena: ['zelená', 'zelenou'], fialova: ['fialová', 'fialovou'], oranzova: ['oranžová', 'oranžovou'] },
  en: { modra: ['blue'], zelena: ['green'], fialova: ['purple'], oranzova: ['orange'] },
};
// Úroveň 1 je vždy voľná, zakaždým s iným námetom (inak by prišla stále tá istá úloha).
const NAMETY = {
  sk: ['podľa chuti', 'farbami jari', 'ako západ slnka', 'farbami jesene', 'ako rozkvitnutú lúku', 'svojimi obľúbenými farbami', 'ako more', 'farbami leta',
    'ako pestrý koberec', 'farbami zimy', 'ako letnú záhradu', 'na slávnostný deň'],
  cs: ['podle chuti', 'barvami jara', 'jako západ slunce', 'barvami podzimu', 'jako rozkvetlou louku', 'svými oblíbenými barvami', 'jako moře', 'barvami léta',
    'jako pestrý koberec', 'barvami zimy', 'jako letní zahradu', 'na sváteční den'],
  en: ['any way you like', 'in spring colours', 'like a sunset', 'in autumn colours', 'like a meadow in bloom', 'in your favourite colours', 'like the sea', 'in summer colours',
    'like a bright carpet', 'in winter colours', 'like a summer garden', 'for a special day'],
};
const T = {
  sk: {
    volne: 'Vyfarbi mandalu {n}. Ťukni na farbu a potom na kruh.', vzor: 'Vyfarbi mandalu rovnako ako malý vzor.',
    slova: 'Vonkajší kruh: {a}. Ďalší kruh: {b}. Stred: {c}.',
    odtiene: 'Zvonku najtmavšia, smerom do stredu čoraz svetlejšia.', naopak: 'Zvonku najsvetlejšia, smerom do stredu čoraz tmavšia.',
    striedaj: 'Striedaj tmavú a svetlú. Vonkajší kruh je tmavý.',
    dve: 'Striedaj {a} a {b}, zvonku {a2}. Obe farby smerom do stredu svetlejú.',
    oproti: 'Striedaj {a} a {b}, zvonku {a2}. Prvá smerom do stredu svetlie, druhá tmavne.',
    hotovo: 'Hotovo', nap: 'Kruhy s čiarkovaným okrajom skús ešte raz.', vys: 'Takto je mandala vyfarbená správne.', chyby: 'chýb: {n}', volny: 'voľné maľovanie', kruh: 'kruh {k} zvonku', odtien: 'odtieň',
  },
  cs: {
    volne: 'Vybarvi mandalu {n}. Ťukni na barvu a potom na kruh.', vzor: 'Vybarvi mandalu stejně jako malý vzor.',
    slova: 'Vnější kruh: {a}. Další kruh: {b}. Střed: {c}.',
    odtiene: 'Zvenku nejtmavší, směrem do středu čím dál světlejší.', naopak: 'Zvenku nejsvětlejší, směrem do středu čím dál tmavší.',
    striedaj: 'Střídej tmavou a světlou. Vnější kruh je tmavý.',
    dve: 'Střídej {a} a {b}, zvenku {a2}. Obě barvy směrem do středu světlají.',
    oproti: 'Střídej {a} a {b}, zvenku {a2}. První směrem do středu světlá, druhá tmavne.',
    hotovo: 'Hotovo', nap: 'Kruhy s čárkovaným okrajem zkus ještě jednou.', vys: 'Takhle je mandala vybarvená správně.', chyby: 'chyb: {n}', volny: 'volné malování', kruh: 'kruh {k} zvenku', odtien: 'odstín',
  },
  en: {
    volne: 'Colour the mandala {n}. Tap a colour, then a ring.', vzor: 'Colour the mandala just like the small one.',
    slova: 'Outer ring: {a}. Next ring: {b}. Centre: {c}.',
    odtiene: 'The darkest on the outside, getting lighter towards the middle.', naopak: 'The lightest on the outside, getting darker towards the middle.',
    striedaj: 'Alternate dark and light. The outer ring is dark.',
    dve: 'Alternate {a} and {b}, {a2} on the outside. Both get lighter towards the middle.',
    oproti: 'Alternate {a} and {b}, {a2} on the outside. The first gets lighter towards the middle, the second darker.',
    hotovo: 'Done', nap: 'Try the rings with a dashed outline again.', vys: 'This is the right colouring.', chyby: 'mistakes: {n}', volny: 'free colouring', kruh: 'ring {k} from outside', odtien: 'shade',
  },
};

// Kvetovaný kruh s polomerom R: oblúčiky smerom von.
function kvetKruh(R, n, posun) {
  const r = R / (Math.cos(Math.PI / n) + 0.5 * Math.sin(Math.PI / n));
  const rr = (r * Math.sin(Math.PI / n)) * 1.25;
  const bod = (k) => { const a = (k / n) * 2 * Math.PI + posun; return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; };
  return `M${bod(0)}${Array.from({ length: n }, (_, k) => `A${rr.toFixed(1)} ${rr.toFixed(1)} 0 0 1 ${bod(k + 1)}`).join('')}Z`;
}
export function svg(farby, { tvar = 0, klik = false, trieda = 'md-svg', zle = [], popis = '' } = {}) {
  const k = farby.length;
  const kruhy = farby.map((f, i) => {
    const R = 120 - (i * (120 - 24)) / (k - 1);
    const n = LUPENE[tvar][i];
    const d = i === k - 1 ? `M-24 0a24 24 0 1 0 48 0a24 24 0 1 0-48 0Z` : kvetKruh(R, n, (i % 2) * (Math.PI / n));
    return `<path class="md-kruh${zle.includes(i) ? ' vm-zle' : ''}" d="${d}" fill="${hex(f || 0)}"${klik ? ` data-k="${i}" role="button" tabindex="0" aria-label="${popis.replace('{k}', i + 1)}"` : ''}/>`;
  }).join('');
  return `<svg class="t-svg ${trieda}" viewBox="-124 -124 248 248"${klik ? '' : ' aria-hidden="true"'}>${kruhy}</svg>`;
}

// Pravidlá s viacerými správnymi vyfarbeniami. Čísla farieb jedného radu odtieňov idú od najtmavšej po najsvetlejšiu.
const PRAVIDLA = {
  svetlejsie: (f) => f.every((x, i) => i === 0 || x > f[i - 1]),
  tmavsie: (f) => f.every((x, i) => i === 0 || x < f[i - 1]),
  striedaj: (f) => f.every((x, i) => i === 0 || (i % 2 ? x > f[i - 1] : x < f[i - 1])),
};
/** Všetky správne vyfarbenia (kruhov je najviac 5, odtieňov 5). */
export function riesenia(uloha) {
  const { k, paleta, pravidlo } = uloha.data;
  if (!pravidlo) return [uloha.odpoved.split(',').map(Number)];
  let v = [[]];
  for (let i = 0; i < k; i++) v = v.flatMap((r) => [...paleta].sort((a, b) => a - b).map((f) => [...r, f])).filter(PRAVIDLA[pravidlo]);
  return v;
}
/** Správne vyfarbenie, ktoré sa od farieb líši v čo najmenej kruhoch: podľa neho sa ukáže, čo opraviť. */
export function najblizsie(uloha, farby) {
  const rozdiel = (r) => r.filter((f, i) => f !== farby[i]).length;
  return riesenia(uloha).reduce((a, b) => (rozdiel(b) < rozdiel(a) ? b : a));
}

export default {
  id: 'mandala',
  nazov: 'Mandala',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const k = KRUHOV[u - 1];
    const farby3 = rng.zamiesaj([1, 2, 5, 6, 7, 4]).slice(0, 3);
    // dve farby naraz (9, 10) iba z tých, ktoré sa dobre odlíšia aj podľa mena; jedna farba ide po rade zo všetkých
    const [dvaA, fb] = rng.zamiesaj(Object.keys(PRIDAVNE.sk));
    const jedna = poRade(rng, Object.keys(ODTIENE), kontext);
    const fa = u >= 9 ? dvaA : jedna;
    const namet = poRade(rng, NAMETY[j], kontext);
    const od = (farba, i) => ODTIENE[farba] + i; // 0 najtmavší … 4 najsvetlejší
    let popis, ciel = null, paleta, vzor = false, pravidlo = null;
    if (u === 1) { popis = t.volne.replace('{n}', namet); paleta = [1, 2, 3, 4, 5, 6, 7, 8]; }
    else if (u === 2) { popis = t.vzor; ciel = farby3; paleta = rng.zamiesaj(farby3); vzor = true; }
    else if (u === 4) {
      ciel = farby3; paleta = rng.zamiesaj([...farby3, ...rng.zamiesaj([1, 2, 5, 6, 7, 4].filter((f) => !farby3.includes(f))).slice(0, 1)]);
      popis = t.slova.replace('{a}', nazovFarby(ciel[0], j)).replace('{b}', nazovFarby(ciel[1], j)).replace('{c}', nazovFarby(ciel[2], j));
    } else if (u === 3) {
      ciel = Array.from({ length: k }, (_, i) => od(fa, i % 2 === 0 ? 0 : 4));
      popis = t.striedaj; pravidlo = 'striedaj';
      paleta = rng.zamiesaj([0, 2, 4].map((i) => od(fa, i)));
    } else if (u <= 8) {
      const stupne = { 5: [0, 2, 4], 6: [0, 1, 3, 4], 7: [4, 3, 1, 0], 8: [0, 1, 2, 3, 4] }[u];
      ciel = stupne.map((i) => od(fa, i));
      popis = u === 7 ? t.naopak : t.odtiene; pravidlo = u === 7 ? 'tmavsie' : 'svetlejsie';
      paleta = rng.zamiesaj([0, 1, 2, 3, 4].map((i) => od(fa, i)));
    } else {
      const [ma, mb] = [PRIDAVNE[j][fa], PRIDAVNE[j][fb]];
      const A = [0, 2, 4], B = u === 9 ? [0, 4] : [4, 2];
      ciel = Array.from({ length: k }, (_, i) => (i % 2 === 0 ? od(fa, A[i / 2]) : od(fb, B[(i - 1) / 2])));
      popis = (u === 9 ? t.dve : t.oproti).replace('{a}', ma[1] ?? ma[0]).replace('{b}', mb[1] ?? mb[0]).replace('{a2}', ma[0]);
      paleta = rng.zamiesaj([...new Set(ciel)]);
    }
    return {
      zadanie: popis,
      odpoved: ciel ? ciel.join(',') : 'volne',
      odpovedText: '',
      napoveda: t.nap,
      vysvetlenie: t.vys,
      data: { k, paleta, vzor: vzor ? ciel : null, pravidlo, odtiene: u === 3 || u >= 5, tvar: rng.cislo(0, LUPENE.length - 1), j },
    };
  },

  over(uloha, vstup) {
    if (uloha.odpoved === 'volne') return vstup.every((f) => f > 0);
    return riesenia(uloha).some((r) => r.join(',') === vstup.join(',')); // „čoraz svetlejšia“ sa dá splniť viacerými spôsobmi
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { k: pocet, paleta, vzor, odtiene, tvar, j } = uloha.data;
    const t = T[j];
    const farby = Array(pocet).fill(0);
    const kresli = (zle = []) => svg(farby, { tvar, klik: true, zle, popis: t.kruh });
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: `t-md${vzor ? ' so-vzorom' : ''}`,
      html: `<div class="vm-plocha">${vzor ? `<div class="vm-vzor">${svg(vzor, { tvar, trieda: 'vm-maly' })}</div>` : ''}<div class="vm-obr">${kresli()}</div></div>${paletaHtml(paleta, j, odtiene, t.odtien)}`,
      hotovo: t.hotovo,
    });
    let vybrana = paleta[0], zamknute = false;
    const farbyTl = k.$$('.t-farba');
    const oznac = () => farbyTl.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.f) === vybrana)));
    oznac();
    const obr = k.$('.vm-obr');
    const vyfarbi = (e) => {
      const c = e.target.closest('.md-kruh');
      if (!c || zamknute) return;
      const i = Number(c.dataset.k);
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
    const ciel = () => najblizsie(uloha, farby);
    const hotove = () => { k.skryHotovo(); k.$('.t-paleta').hidden = true; obr.querySelectorAll('[tabindex]').forEach((x) => x.removeAttribute('tabindex')); };
    return {
      napoveda(veta, text) {
        const c = ciel();
        obr.innerHTML = kresli(farby.map((f, i) => (f !== c[i] ? i : -1)).filter((i) => i >= 0));
        k.rada(veta, text);
        zamknute = false; k.tlacidlo.disabled = false;
      },
      spravne(veta) { hotove(); k.dobre(veta); },
      ukazOdpoved(_t, vysvetlenie) {
        ciel().forEach((f, i) => { farby[i] = f; });
        obr.innerHTML = kresli(); hotove(); k.riesenie(vysvetlenie);
      },
    };
  },

  popisSpravnej: () => '',
  popisOdpovede(vstup, uloha) {
    const t = T[uloha.data.j];
    if (uloha.odpoved === 'volne') return t.volny;
    return t.chyby.replace('{n}', najblizsie(uloha, vstup).filter((f, i) => f !== vstup[i]).length);
  },
  obrazok: (uloha, vstupy) => ({ f: vstupy.filter(Array.isArray).pop() || [], t: uloha.data.tvar, volna: uloha.odpoved === 'volne' }),
  nahlad(x) {
    if (!celePole(x.f, 0, FARBY_K.length - 1, 6) || x.f.length < 3 || x.f.some((f) => !platnaFarba(f))) return '';
    return svg(x.f, { tvar: cele(x.t, 0, LUPENE.length - 1) ?? 0, trieda: 'nh-vm' });
  },
};
