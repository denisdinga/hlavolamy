// Typ úlohy: Vyfarbi vzor (id „mandala“ je historické, na obrazovke sa to slovo nepoužíva). Obrázok má niekoľko častí
// (dlaždica, hviezda, srdce, dúha, váza, balón, torta), jedno ťuknutie vyfarbí celú časť. Úroveň 1 je voľná, potom pravidlá,
// hlavne odtiene: „stačí, aby každá časť bola svetlejšia ako tá nad ňou“ (uzná sa každý svetlejší, netreba ísť po odtieňoch; vnuk 2. 1. 2027).
//
// Úrovne (častí, pravidlo): 1 3 voľne  2 3 podľa vzoru  3 3 striedavo tmavá a svetlá  4 3 podľa slov  5 3 odtiene
//   6 4 odtiene  7 4 odtiene naopak  8 5 odtieňov  9 5 dve farby  10 5 dve farby oproti sebe
import { jazyk } from '../memo-ui.js';
import { poRade } from '../kolobeh.js';
import { karta, cele, celePole } from '../karta.js';
import { hex, nazovFarby, platnaFarba, paletaHtml, rozneFarby, znackaZle, ODTIENE, FARBY_K } from '../farby-kresby.js';
import { priTuknuti } from '../klavesnica.js';

const CASTI = [3, 3, 3, 3, 3, 4, 4, 5, 5, 5];
const PRIDAVNE = {
  sk: { modra: ['modrá', 'modrú'], zelena: ['zelená', 'zelenú'], fialova: ['fialová', 'fialovú'], cervena: ['červená', 'červenú'], hneda: ['hnedá', 'hnedú'] },
  cs: { modra: ['modrá', 'modrou'], zelena: ['zelená', 'zelenou'], fialova: ['fialová', 'fialovou'], cervena: ['červená', 'červenou'], hneda: ['hnědá', 'hnědou'] },
  en: { modra: ['blue'], zelena: ['green'], fialova: ['purple'], cervena: ['red'], hneda: ['brown'] },
};
// Dva rady odtieňov v jednom obrázku iba také, kde sa dobre líšia tmavé aj svetlé odtiene (bledomodrá a bledofialová sú skoro rovnaké).
export const RADY_SPOLU = [['modra', 'zelena'], ['modra', 'oranzova'], ['modra', 'cervena'], ['modra', 'hneda'], ['fialova', 'zelena'], ['fialova', 'oranzova'],
  ['tyrkysova', 'oranzova'], ['tyrkysova', 'cervena'], ['tyrkysova', 'hneda']];
// Úroveň 1 je vždy voľná, zakaždým s iným námetom (inak by prišla stále tá istá úloha).
const NAMETY = {
  sk: ['podľa chuti', 'farbami jari', 'ako západ slnka', 'farbami jesene', 'ako rozkvitnutú lúku', 'svojimi obľúbenými farbami', 'ako more', 'farbami leta',
    'ako pestrý koberec', 'farbami zimy', 'ako letnú záhradu', 'na slávnostný deň'],
  cs: ['podle chuti', 'barvami jara', 'jako západ slunce', 'barvami podzimu', 'jako rozkvetlou louku', 'svými oblíbenými barvami', 'jako moře', 'barvami léta',
    'jako pestrý koberec', 'barvami zimy', 'jako letní zahradu', 'na sváteční den'],
  en: ['any way you like', 'in spring colours', 'like a sunset', 'in autumn colours', 'like a meadow in bloom', 'in your favourite colours', 'like the sea', 'in summer colours',
    'like a bright carpet', 'in winter colours', 'like a summer garden', 'for a special day'],
};
// Texty s dvoma podobami: [od okraja do stredu, zhora nadol] podľa obrázka.
const T = {
  sk: {
    co: ['kvet', 'dlaždicu', 'hviezdu', 'srdce', 'dúhu', 'vázu', 'balón', 'tortu'],
    volne: 'Vyfarbi {co} {n}. Ťukni na farbu a potom na časť obrázka.', vzor: 'Vyfarbi {co} rovnako ako malý vzor.',
    slova: ['Vyfarbi {co} od okraja do stredu: {a}, {b}, {c}.', 'Vyfarbi {co} zhora nadol: {a}, {b}, {c}.'],
    striedaj: ['Vyfarbi {co}: striedaj tmavú a svetlú farbu. Na okraji začni tmavou.', 'Vyfarbi {co}: striedaj tmavú a svetlú farbu. Hore začni tmavou.'],
    odtiene: ['Vyfarbi {co}: stačí, aby každá časť bola svetlejšia ako tá okolo nej.', 'Vyfarbi {co}: stačí, aby každá časť bola svetlejšia ako tá nad ňou.'],
    naopak: ['Vyfarbi {co}: stačí, aby každá časť bola tmavšia ako tá okolo nej.', 'Vyfarbi {co}: stačí, aby každá časť bola tmavšia ako tá nad ňou.'],
    dve: ['Striedaj {a} a {b}, na okraji je {a2}. Obe farby smerom do stredu svetlejú.', 'Striedaj {a} a {b}, hore je {a2}. Obe farby smerom nadol svetlejú.'],
    oproti: ['Striedaj {a} a {b}, na okraji je {a2}. Prvá smerom do stredu svetlie, druhá tmavne.', 'Striedaj {a} a {b}, hore je {a2}. Prvá smerom nadol svetlie, druhá tmavne.'],
    hotovo: 'Hotovo', nap: 'Časti s čiarkovaným okrajom skús ešte raz.', vys: 'Takto je obrázok vyfarbený správne.', chyby: 'chýb: {n}', volny: 'voľné maľovanie',
    cast: ['časť {k} od okraja', 'časť {k} zhora'], odtien: 'odtieň',
  },
  cs: {
    co: ['květ', 'dlaždici', 'hvězdu', 'srdce', 'duhu', 'vázu', 'balón', 'dort'],
    volne: 'Vybarvi {co} {n}. Ťukni na barvu a potom na část obrázku.', vzor: 'Vybarvi {co} stejně jako malý vzor.',
    slova: ['Vybarvi {co} od okraje do středu: {a}, {b}, {c}.', 'Vybarvi {co} shora dolů: {a}, {b}, {c}.'],
    striedaj: ['Vybarvi {co}: střídej tmavou a světlou barvu. Na okraji začni tmavou.', 'Vybarvi {co}: střídej tmavou a světlou barvu. Nahoře začni tmavou.'],
    odtiene: ['Vybarvi {co}: stačí, aby každá část byla světlejší než ta kolem ní.', 'Vybarvi {co}: stačí, aby každá část byla světlejší než ta nad ní.'],
    naopak: ['Vybarvi {co}: stačí, aby každá část byla tmavší než ta kolem ní.', 'Vybarvi {co}: stačí, aby každá část byla tmavší než ta nad ní.'],
    dve: ['Střídej {a} a {b}, na okraji je {a2}. Obě barvy směrem do středu světlají.', 'Střídej {a} a {b}, nahoře je {a2}. Obě barvy směrem dolů světlají.'],
    oproti: ['Střídej {a} a {b}, na okraji je {a2}. První směrem do středu světlá, druhá tmavne.', 'Střídej {a} a {b}, nahoře je {a2}. První směrem dolů světlá, druhá tmavne.'],
    hotovo: 'Hotovo', nap: 'Části s čárkovaným okrajem zkus ještě jednou.', vys: 'Takhle je obrázek vybarvený správně.', chyby: 'chyb: {n}', volny: 'volné malování',
    cast: ['část {k} od okraje', 'část {k} shora'], odtien: 'odstín',
  },
  en: {
    co: ['flower', 'tile', 'star', 'heart', 'rainbow', 'vase', 'balloon', 'cake'],
    volne: 'Colour the {co} {n}. Tap a colour, then a part of the picture.', vzor: 'Colour the {co} just like the small one.',
    slova: ['Colour the {co} from the edge to the middle: {a}, {b}, {c}.', 'Colour the {co} from top to bottom: {a}, {b}, {c}.'],
    striedaj: ['Colour the {co}: alternate a dark and a light colour. Start with a dark one at the edge.', 'Colour the {co}: alternate a dark and a light colour. Start with a dark one at the top.'],
    odtiene: ['Colour the {co}: each part just needs to be lighter than the one around it.', 'Colour the {co}: each part just needs to be lighter than the one above it.'],
    naopak: ['Colour the {co}: each part just needs to be darker than the one around it.', 'Colour the {co}: each part just needs to be darker than the one above it.'],
    dve: ['Alternate {a} and {b}, {a2} at the edge. Both get lighter towards the middle.', 'Alternate {a} and {b}, {a2} at the top. Both get lighter towards the bottom.'],
    oproti: ['Alternate {a} and {b}, {a2} at the edge. The first gets lighter towards the middle, the second darker.', 'Alternate {a} and {b}, {a2} at the top. The first gets lighter towards the bottom, the second darker.'],
    hotovo: 'Done', nap: 'Try the parts with a dashed outline again.', vys: 'This is the right colouring.', chyby: 'mistakes: {n}', volny: 'free colouring',
    cast: ['part {k} from the edge', 'part {k} from the top'], odtien: 'shade',
  },
};

/* ---------- Obrázky ---------- */

const c1 = (x) => x.toFixed(1);
const lomena = (body) => `M${body.map(([x, y]) => `${c1(x)} ${c1(y)}`).join('L')}Z`;
/** k veľkostí od najväčšej po najmenšiu (rovnako široké pásy). */
const mensie = (k, od, po) => Array.from({ length: k }, (_, i) => od - (i * (od - po)) / (k - 1));

// Kvet z oblúčikov. Nové úlohy ho nepoužívajú, ostáva kvôli náhľadom starších výsledkov (tvary 0–3).
const LUPENE = [[16, 12, 10, 8, 8], [12, 10, 8, 8, 6], [18, 14, 12, 10, 8], [14, 12, 10, 9, 7]];
function kvet(k, tvar) {
  return mensie(k, 120, 24).map((R, i) => {
    if (i === k - 1) return 'M-24 0a24 24 0 1 0 48 0a24 24 0 1 0-48 0Z';
    const n = LUPENE[tvar][i], r = R / (Math.cos(Math.PI / n) + 0.5 * Math.sin(Math.PI / n)), rr = r * Math.sin(Math.PI / n) * 1.25;
    const bod = (m) => { const a = (m / n) * 2 * Math.PI + (i % 2) * (Math.PI / n); return `${c1(r * Math.cos(a))} ${c1(r * Math.sin(a))}`; };
    return `M${bod(0)}${Array.from({ length: n }, (_, m) => `A${c1(rr)} ${c1(rr)} 0 0 1 ${bod(m + 1)}`).join('')}Z`;
  });
}
/** Vodorovné pásy postavy s polovicou šírky w(y) medzi výškami y1 a y2. */
const pasy = (k, y1, y2, w) => Array.from({ length: k }, (_, i) => {
  const v = Array.from({ length: 21 }, (_x, m) => y1 + ((y2 - y1) * (i + (i ? m / 20 : (m / 20) ** 2))) / k); // hore hustejšie: okrúhly vrch
  return lomena([...v.map((y) => [-w(y), y]), ...v.reverse().map((y) => [w(y), y])]);
});
/** Hladká krivka cez body [y, polovica šírky]. */
const obrys = (body) => (y) => {
  const i = Math.max(0, body.findIndex(([v], n) => n && y <= v) - 1);
  const [[y1, w1], [y2, w2]] = [body[i], body[i + 1]];
  return w1 + ((w2 - w1) * (1 - Math.cos((Math.PI * Math.min(1, Math.max(0, (y - y1) / (y2 - y1))))))) / 2;
};
const VAZA = obrys([[-114, 46], [-84, 30], [-6, 86], [112, 44]]);
const BALON = (y) => { // guľa, ktorá sa pod stredom plynulo zužuje ku košu
  if (y < 6) return Math.sqrt(Math.max(0, 7396 - (y + 34) ** 2));
  const s = (y - 6) / 56;
  return 76.1 * (2 * s ** 3 - 3 * s ** 2 + 1) - 29.4 * (s ** 3 - 2 * s ** 2 + s) + 24 * (3 * s ** 2 - 2 * s ** 3) - 40 * (s ** 3 - s ** 2);
};
const TMAVA = '#2B1F33';

// Poradie nemeniť (číslo tvaru ide do náhľadu), iba dopĺňať. 0–3 = kvet. `zhora` = časti idú zhora nadol, inak od okraja do stredu.
// `uzky` = výrez bez prázdnych okrajov po stranách: vysoký tvar sa aj na telefóne zmestí vedľa vzoru a je rovnako veľký.
const UZKY = '-92 -124 184 248';
const TVARY = [
  ...LUPENE.map((_, i) => ({ co: 0, casti: (k) => kvet(k, i) })),
  { co: 1, casti: (k) => Array.from({ length: k }, (_, i) => { const a = 118 / 2 ** Math.floor(i / 2); return lomena(i % 2 ? [[0, -a], [a, 0], [0, a], [-a, 0]] : [[-a, -a], [a, -a], [a, a], [-a, a]]); }) },
  { co: 2, casti: (k) => mensie(k, 122, 34).map((R) => lomena(Array.from({ length: 12 }, (_, i) => { const r = i % 2 ? R * 0.7 : R, u = (i * Math.PI) / 6; return [r * Math.sin(u), -r * Math.cos(u)]; }))) },
  { co: 3, casti: (k) => mensie(k, 1, 0.27).map((s) => { const b = (x, y) => `${c1(x * s)} ${c1(y * s - 10)}`; return `M${b(0, 122)}C${b(-34, 88)} ${b(-120, 36)} ${b(-120, -32)}C${b(-120, -78)} ${b(-86, -104)} ${b(-54, -104)}C${b(-26, -104)} ${b(-8, -88)} ${b(0, -66)}C${b(8, -88)} ${b(26, -104)} ${b(54, -104)}C${b(86, -104)} ${b(120, -78)} ${b(120, -32)}C${b(120, 36)} ${b(34, 88)} ${b(0, 122)}Z`; }) },
  { co: 4, vb: '-136 -64 272 150', casti: (k) => mensie(k, 120, 30).map((R) => `M${-R} 62A${R} ${R} 0 0 1 ${R} 62Z`),
    nad: `<g fill="#fff" stroke="${TMAVA}" stroke-width="2.4">${[-84, 84].map((x) => `<path d="M${x - 34} 80a15 15 0 0 1 2-29a20 20 0 0 1 36-6a17 17 0 0 1 28 14a11 11 0 0 1-2 21z"/>`).join('')}</g>` },
  { co: 5, uzky: UZKY, zhora: true, casti: (k) => pasy(k, -114, 112, VAZA) },
  { co: 6, uzky: UZKY, zhora: true, casti: (k) => pasy(k, -120, 62, BALON),
    pod: `<path d="M-22 60L-17 90M22 60L17 90" stroke="${TMAVA}" stroke-width="2.4"/><rect x="-20" y="88" width="40" height="30" rx="5" fill="#C98B4B" stroke="${TMAVA}" stroke-width="2.4"/>` },
  { co: 7, zhora: true, casti: (k) => mensie(k, 114, 46).reverse().map((w, i) => { const v = 196 / k, y = -86 + i * v; return `M${-w} ${c1(y + v)}V${c1(y + 8)}q0-8 8-8H${w - 8}q8 0 8 8V${c1(y + v)}Z`; }),
    pod: `<path d="M-4 -86v-22h8v22z" fill="#8DB7E6" stroke="${TMAVA}" stroke-width="2"/><path d="M0 -122q8 9 0 15q-8-6 0-15z" fill="#F2A03D" stroke="${TMAVA}" stroke-width="1.6"/><path d="M-122 112H122" stroke="${TMAVA}" stroke-width="6" stroke-linecap="round"/>` },
];
const NOVE = [4, 5, 6, 7, 8, 9, 10]; // tvary, z ktorých sa vyberá (po rade)

export function svg(farby, { tvar = NOVE[0], klik = false, trieda = 'md-svg', zle = [], popis = '', tesne = false } = {}) {
  const v = TVARY[tvar];
  const cesty = v.casti(farby.length);
  const casti = cesty.map((d, i) => `<path class="md-kruh" d="${d}" fill="${hex(farby[i] || 0)}"${klik ? ` data-k="${i}" role="button" tabindex="0" aria-label="${popis.replace('{k}', i + 1)}"` : ''}/>`);
  return `<svg class="t-svg ${trieda}" viewBox="${(tesne && v.uzky) || v.vb || '-124 -124 248 248'}"${klik ? '' : ' aria-hidden="true"'}>${v.pod || ''}${casti.join('')}${zle.map((i) => znackaZle(cesty[i])).join('')}${v.nad ? `<g class="vm-ozdoby">${v.nad}</g>` : ''}</svg>`;
}

// Pravidlá s viacerými správnymi vyfarbeniami. Čísla farieb jedného radu odtieňov idú od najtmavšej po najsvetlejšiu.
const stupen = (f) => (f - ODTIENE.modra) % 5; // 0 najtmavší … 4 najsvetlejší
const PRAVIDLA = {
  svetlejsie: (f) => f.every((x, i) => i === 0 || x > f[i - 1]),
  tmavsie: (f) => f.every((x, i) => i === 0 || x < f[i - 1]),
  striedaj: (f) => f.every((x, i) => stupen(x) === (i % 2 ? 4 : 0)), // v ponuke sú iba celkom tmavé a celkom svetlé
};
/** Všetky správne vyfarbenia (častí je najviac 5, odtieňov 5). */
export function riesenia(uloha) {
  const { k, paleta, pravidlo } = uloha.data;
  if (!pravidlo) return [uloha.odpoved.split(',').map(Number)];
  let v = [[]];
  for (let i = 0; i < k; i++) v = v.flatMap((r) => [...paleta].sort((a, b) => a - b).map((f) => [...r, f])).filter(PRAVIDLA[pravidlo]);
  return v;
}
/** Správne vyfarbenie, ktoré sa od farieb líši v čo najmenej častiach: podľa neho sa ukáže, čo opraviť. */
export function najblizsie(uloha, farby) {
  const rozdiel = (r) => r.filter((f, i) => f !== farby[i]).length;
  return riesenia(uloha).reduce((a, b) => (rozdiel(b) < rozdiel(a) ? b : a));
}

export default {
  id: 'mandala',
  nazov: 'Vyfarbi vzor',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const k = CASTI[u - 1];
    const tvar = poRade(rng, NOVE, kontext);
    const smer = TVARY[tvar].zhora ? 1 : 0;
    const farby4 = rozneFarby(rng, 4), farby3 = farby4.slice(0, 3);
    const [dvaA, fb] = rng.zamiesaj(rng.vyber(RADY_SPOLU.filter((d) => d.every((f) => PRIDAVNE.sk[f])))); // 9, 10: dve farby menom
    const jedna = poRade(rng, Object.keys(ODTIENE), kontext);
    const fa = u >= 9 ? dvaA : jedna;
    const namet = poRade(rng, NAMETY[j], kontext);
    const od = (farba, i) => ODTIENE[farba] + i; // 0 najtmavší … 4 najsvetlejší
    let popis, ciel = null, paleta, vzor = false, pravidlo = null;
    if (u === 1) { popis = t.volne.replace('{n}', namet); paleta = [1, 2, 3, 4, 5, 6, 7, 8]; }
    else if (u === 2) { popis = t.vzor; ciel = farby3; paleta = rng.zamiesaj(farby3); vzor = true; }
    else if (u === 4) {
      ciel = farby3; paleta = rng.zamiesaj(farby4);
      popis = t.slova[smer].replace('{a}', nazovFarby(ciel[0], j)).replace('{b}', nazovFarby(ciel[1], j)).replace('{c}', nazovFarby(ciel[2], j));
    } else if (u === 3) {
      // dve tmavé a dve svetlé farby, nič medzi tým: každá je na prvý pohľad jasná (testovanie 26. 12.)
      const druha = rng.vyber(RADY_SPOLU.filter((d) => d.includes(fa)).map((d) => d.find((f) => f !== fa)));
      ciel = Array.from({ length: k }, (_, i) => od(i < 2 ? fa : druha, i % 2 === 0 ? 0 : 4));
      popis = t.striedaj[smer]; pravidlo = 'striedaj';
      paleta = rng.zamiesaj([fa, druha].flatMap((f) => [od(f, 0), od(f, 4)]));
    } else if (u <= 8) {
      const stupne = { 5: [0, 2, 4], 6: [0, 1, 3, 4], 7: [4, 3, 1, 0], 8: [0, 1, 2, 3, 4] }[u];
      ciel = stupne.map((i) => od(fa, i));
      popis = (u === 7 ? t.naopak : t.odtiene)[smer]; pravidlo = u === 7 ? 'tmavsie' : 'svetlejsie';
      paleta = rng.zamiesaj([0, 1, 2, 3, 4].map((i) => od(fa, i)));
    } else {
      const [ma, mb] = [PRIDAVNE[j][fa], PRIDAVNE[j][fb]];
      const A = [0, 2, 4], B = u === 9 ? [0, 4] : [4, 2];
      ciel = Array.from({ length: k }, (_, i) => (i % 2 === 0 ? od(fa, A[i / 2]) : od(fb, B[(i - 1) / 2])));
      popis = (u === 9 ? t.dve : t.oproti)[smer].replace('{a}', ma[1] ?? ma[0]).replace('{b}', mb[1] ?? mb[0]).replace('{a2}', ma[0]);
      paleta = rng.zamiesaj([...new Set(ciel)]);
    }
    return {
      zadanie: popis.replace('{co}', t.co[TVARY[tvar].co]),
      odpoved: ciel ? ciel.join(',') : 'volne',
      odpovedText: '',
      napoveda: t.nap,
      vysvetlenie: t.vys,
      data: { k, paleta, vzor: vzor ? ciel : null, pravidlo, odtiene: u === 3 || u >= 5, tvar, j },
    };
  },

  over(uloha, vstup) {
    if (uloha.odpoved === 'volne') return vstup.every((f) => f > 0);
    return riesenia(uloha).some((r) => r.join(',') === vstup.join(',')); // „svetlejšia ako tá nad ňou“ sa dá splniť viacerými spôsobmi
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { k: pocet, paleta, vzor, odtiene, tvar, j } = uloha.data;
    const t = T[j];
    const farby = Array(pocet).fill(0);
    const kresli = (zle = []) => svg(farby, { tvar, klik: true, tesne: true, zle, popis: t.cast[TVARY[tvar].zhora ? 1 : 0] });
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: `t-md${vzor ? ' so-vzorom' : ''}${TVARY[tvar].uzky ? ' md-uzky' : TVARY[tvar].vb ? ' md-siroky' : ''}`,
      html: `<div class="vm-plocha">${vzor ? `<div class="vm-vzor">${svg(vzor, { tvar, tesne: true, trieda: 'vm-maly' })}</div>` : ''}<div class="vm-obr">${kresli()}</div></div>${paletaHtml(paleta, j, odtiene, t.odtien)}`,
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
      obr.querySelectorAll('.vm-zle').forEach((x) => x.remove());
      k.tlacidlo.disabled = !farby.every(Boolean);
    };
    priTuknuti(obr, '.md-kruh', vyfarbi);
    obr.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vyfarbi(e); } });
    priTuknuti(k.$('.t-paleta'), '.t-farba', (e) => {
      const b = e.target.closest('.t-farba');
      if (b) { vybrana = Number(b.dataset.f); oznac(); }
    });
    k.tlacidlo.addEventListener('click', () => {
      if (zamknute) return;
      zamknute = true; k.tlacidlo.disabled = true;
      priOdpovedi([...farby]);
    });
    const ciel = () => najblizsie(uloha, farby);
    const hotove = () => { k.skryHotovo(); k.zhasni(k.$('.t-paleta')); obr.querySelectorAll('[tabindex]').forEach((x) => x.removeAttribute('tabindex')); };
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
    return svg(x.f, { tvar: cele(x.t, 0, TVARY.length - 1) ?? 0, trieda: 'nh-vm' });
  },
};
