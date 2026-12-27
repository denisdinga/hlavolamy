// Typ úlohy: Spoj bodky. Ťukaj na očíslované krúžky v poradí (alebo ich spájaj ťahom prsta); na konci sa ukáže obrázok.
// Nedá sa pokaziť: nesprávne ťuknutie sa len nezapočíta, po dvoch za sebou sa ďalšia bodka zvýrazní.
//
// Aby sa dobre ťukalo aj na telefóne (pripomienka 27. 12. 2026): číslo je vnútri krúžku, stredy krúžkov sú od seba aspoň
// ROZOSTUP stotín šírky plochy (na telefóne asi 44 px) a ťuknutie tesne vedľa sa uzná.
//
// Úrovne: 1 8 bodiek  2 10  3 14  4 18  5 22  6 po dvoch  7 odzadu od 20  8 po troch  9 po šiestich  10 po siedmich
import { jazyk } from '../memo-ui.js';
import { poRade } from '../kolobeh.js';
import { karta, cele } from '../karta.js';

const UROVNE = [[8, 1], [10, 1], [14, 1], [18, 1], [22, 1], [16, 2], [20, -1], [16, 3], [14, 6], [14, 7]];
export const ROZOSTUP = 12;

const kruh = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const elipsa = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
const obdlznik = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const plocha = (d, f) => `<path d="${d}" fill="${f}"/>`;
const ciara = (d, s, w = 1.2) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const TMAVA = '#2B1F33';

// Vlastné obrysy v štvorci 100×100 (poradie nemeniť, ide do náhľadu; iba dopĺňať). Rohy sú od seba aspoň ROZOSTUP a obrys
// vypĺňa celú plochu, nech je medzi bodkami miesto na prst. Kresba sa ukáže až na hotovom obrázku.
export const TVARY = [
  {
    nazov: ['dom', 'dům', 'house'], rohy: [[8, 92], [92, 92], [92, 44], [50, 7], [8, 44]], farba: '#F4E1C1',
    kresba: plocha('M8 44L50 7L92 44Z', '#C0503E') + kruh(50, 29, 5.5, '#BFE0F2') + obdlznik(42, 64, 16, 28, '#8B5E3C') + kruh(54.5, 79, 1.2, '#F2C14E')
      + [18, 66].map((x) => obdlznik(x, 56, 16, 16, '#BFE0F2') + ciara(`M${x + 8} 56v16M${x} 64h16`, '#fff')).join(''),
  },
  {
    nazov: ['šarkan', 'drak', 'kite'], rohy: [[50, 7], [88, 38], [50, 93], [12, 38]], farba: '#D9534F',
    kresba: plocha('M50 7L88 38H50Z', '#F2C14E') + plocha('M50 38H88L50 93Z', '#4E7FC4') + plocha('M12 38H50V93Z', '#4E9E62') + ciara('M50 7V93M12 38H88', TMAVA, 1),
  },
  {
    nazov: ['šípka', 'šipka', 'arrow'], rohy: [[50, 7], [93, 50], [69, 50], [69, 93], [31, 93], [31, 50], [7, 50]], farba: '#4E7FC4',
    kresba: plocha('M50 17L74 41H60V84H40V41H26Z', '#A9C8EC'),
  },
  {
    nazov: ['srdce', 'srdce', 'heart'], rohy: [[50, 93], [10, 53], [7, 28], [27, 8], [50, 28], [73, 8], [93, 28], [90, 53]], farba: '#D9534F',
    kresba: ciara('M17 42L16 31L27 19', '#F3B5AE', 4),
  },
  {
    nazov: ['šálka', 'šálek', 'cup'], rohy: [[7, 16], [69, 16], [69, 32], [92, 36], [92, 62], [69, 68], [64, 92], [12, 92]], farba: '#4E7FC4',
    kresba: plocha('M70 42L82 44V55L70 58Z', '#FFFDF8') + obdlznik(8.5, 40, 60, 7, '#F6EBD6') + obdlznik(9.5, 53, 58, 3, '#F6EBD6')
      + ciara('M26 11q-3 -3 0 -6M38 11q-3 -3 0 -6M50 11q-3 -3 0 -6', '#9C93A3', 1.4),
  },
  {
    nazov: ['loďka', 'loďka', 'boat'], rohy: [[7, 68], [40, 68], [40, 8], [88, 54], [54, 54], [54, 68], [93, 68], [76, 92], [24, 92]], farba: '#FFFFFF',
    kresba: plocha('M7 68H93L76 92H24Z', '#A9633C') + obdlznik(40, 54, 14, 14, '#E3D3B1') + kruh(47, 61, 3.4, '#7FB7DE') + plocha('M40 24L55 26.4L68 38H40Z', '#D9534F')
      + ciara('M40 8V68M40 54H54M7 68H93', TMAVA, 1) + ciara('M14 77H86', '#F4E1C1', 1.6),
  },
  {
    nazov: ['hviezda', 'hvězda', 'star'],
    rohy: [[50, 6.5], [63.5, 33.9], [93.5, 38.3], [71.9, 59.6], [77, 89.7], [50, 75.5], [23, 89.7], [28.1, 59.6], [6.5, 38.3], [36.5, 33.9]], farba: '#F2C14E',
    kresba: [[50, 6.5, 63.5, 33.9], [93.5, 38.3, 71.9, 59.6], [77, 89.7, 50, 75.5], [23, 89.7, 28.1, 59.6], [6.5, 38.3, 36.5, 33.9]]
      .map(([x, y, u, v]) => plocha(`M50 52.5L${x} ${y}L${u} ${v}Z`, '#E0A42E')).join(''),
  },
  {
    nazov: ['dom s komínom', 'dům s komínem', 'house with a chimney'],
    rohy: [[20, 93], [80, 93], [80, 52], [93, 52], [79, 38], [79, 10], [66, 10], [66, 25], [50, 9], [7, 52], [20, 52]], farba: '#F4E1C1',
    kresba: obdlznik(66, 10, 13, 30, '#A9633C') + ciara('M66 17H79M66 24H79M72.5 10V17M69 17V24M76 17V24', '#F4E1C1', 0.8) + plocha('M7 52L50 9L93 52Z', '#8B5E3C')
      + obdlznik(43, 68, 14, 25, '#4E7FC4') + kruh(53.5, 81, 1.1, '#F2C14E')
      + [25, 62].map((x) => obdlznik(x, 60, 13, 14, '#BFE0F2') + ciara(`M${x + 6.5} 60v14M${x} 67h13`, '#fff')).join('') + kruh(50, 34, 5, '#BFE0F2'),
  },
  {
    nazov: ['hríb', 'hřib', 'mushroom'], rohy: [[7, 54], [12, 29], [29, 12], [50, 6.5], [71, 12], [88, 29], [93, 54], [64, 54], [68, 93], [32, 93], [36, 54]], farba: '#F6EBD6',
    kresba: plocha('M7 54L12 29L29 12L50 6.5L71 12L88 29L93 54Z', '#9A5B34') + ciara('M22 32Q30 20 44 16', '#C98F62', 3.4) + ciara('M45 64V84M55 60V78', '#DCC9A3', 1.6)
      + ciara('M7 54H93', TMAVA, 1),
  },
  {
    nazov: ['ryba', 'ryba', 'fish'], rohy: [[7, 50], [24, 27], [50, 20], [73, 40], [93, 20], [87, 50], [93, 80], [73, 60], [50, 80], [24, 73]], farba: '#F2A65A',
    kresba: plocha('M73 40L93 20L87 50L93 80L73 60Z', '#D9783A') + ciara('M34 25Q42 50 34 75', '#B35A1F', 1.6) + plocha('M46 44L62 50L46 58Z', '#D9783A') + kruh(22, 43, 4.6, '#fff') + kruh(21, 43, 2.3, TMAVA)
      + ciara('M9 55Q14 58 18 56', '#8A4513', 1.4) + ciara('M78 40L87 32M79 50H86M78 60L87 68', '#F6C48F', 1.4),
  },
  {
    nazov: ['jablko', 'jablko', 'apple'], rohy: [[50, 27], [70, 13], [92, 30], [92, 60], [73.5, 91], [50, 85], [26.5, 91], [8, 60], [8, 30], [30, 13]], farba: '#D9534F',
    kresba: ciara('M50 30Q49 17 54 7', '#6B4A2F', 3) + plocha('M53 14Q58 4 71 7Q66 16 53 14Z', '#4E9E62') + ciara('M17 53V36L27 26', '#F3B5AE', 4),
  },
  {
    nazov: ['stromček', 'stromeček', 'tree'],
    rohy: [[50, 6.5], [71, 32], [59, 32], [80, 57], [66, 57], [91, 81.5], [58, 81.5], [58, 93.5], [42, 93.5], [42, 81.5], [9, 81.5], [34, 57], [20, 57], [41, 32], [29, 32]], farba: '#3E8E5A',
    kresba: obdlznik(42, 81.5, 16, 12, '#7A5236') + plocha('M41 32H59L64 38Q50 44 36 38Z', '#2F7347') + plocha('M34 57H66L72 63Q50 71 28 63Z', '#2F7347') + ciara('M42 81.5H58', TMAVA, 1),
  },
  {
    nazov: ['zvonček', 'zvoneček', 'bell'], rohy: [[38, 9], [62, 9], [77, 32], [81, 60], [93, 80], [7, 80], [19, 60], [23, 32]], farba: '#F2C14E',
    kresba: kruh(50, 85, 6.5, '#A9633C') + plocha('M19 60H81L85 67H15Z', '#D99A2B') + ciara('M32 48L34 34L42 20', '#FBE7B2', 4),
  },
  {
    nazov: ['kufor', 'kufr', 'suitcase'], rohy: [[7, 30], [34, 30], [34, 12], [66, 12], [66, 30], [93, 30], [93, 88], [7, 88]], farba: '#A9633C',
    kresba: obdlznik(41, 19, 18, 11, '#FFFDF8') + obdlznik(20, 30, 8, 58, '#6B4A2F') + obdlznik(72, 30, 8, 58, '#6B4A2F') + obdlznik(43, 40, 14, 9, '#F2C14E', 1.5) + ciara('M7 45H20M28 45H43M57 45H72M80 45H93', TMAVA, 0.9),
  },
  {
    nazov: ['klobúk', 'klobouk', 'hat'], rohy: [[6.5, 87], [6.5, 73], [26, 73], [22, 13], [78, 13], [74, 73], [93.5, 73], [93.5, 87]], farba: '#3D3450',
    kresba: plocha('M25.2 60H74.8L74 73H26Z', '#D9534F') + ciara('M31 22L34 52', '#6E6388', 4) + ciara('M26 73H74', TMAVA, 1),
  },
  {
    nazov: ['auto', 'auto', 'car'], rohy: [[7, 76], [7, 52], [25, 47], [37, 24], [69, 24], [82, 46], [93, 54], [93, 76]], farba: '#D9534F',
    kresba: plocha('M33 46L42 30H52V46Z', '#BFE0F2') + plocha('M56 30H66L75 46H56Z', '#BFE0F2') + kruh(27, 76, 10.5, TMAVA) + kruh(27, 76, 4.5, '#CFC8D6') + kruh(73, 76, 10.5, TMAVA) + kruh(73, 76, 4.5, '#CFC8D6')
      + elipsa(90, 60, 2, 3, '#F9E3A0') + ciara('M54 50V70M58 54H63', '#8E2F2A', 1.2),
  },
  {
    nazov: ['mačka', 'kočka', 'cat'], rohy: [[15, 9], [36, 27], [64, 27], [85, 9], [92, 50], [76, 82], [50, 92], [24, 82], [8, 50]], farba: '#E6A15C',
    kresba: plocha('M18 17L30 27L15 38Z', '#F6D2BC') + plocha('M82 17L70 27L85 38Z', '#F6D2BC') + elipsa(33, 51, 5.5, 6.5, '#FFFFFF') + elipsa(67, 51, 5.5, 6.5, '#FFFFFF') + elipsa(33, 51, 2.2, 5, TMAVA) + elipsa(67, 51, 2.2, 5, TMAVA)
      + plocha('M45.5 63H54.5L50 68Z', '#B5533C') + ciara('M50 68V72Q45 77 40 74M50 72Q55 77 60 74', TMAVA, 1.3) + ciara('M12 62L30 66M14 72L31 70M88 62L70 66M86 72L69 70', TMAVA, 0.9) + ciara('M44 30V38M50 30V40M56 30V38', '#B5733A', 2),
  },
  {
    nazov: ['raketa', 'raketa', 'rocket'], rohy: [[50, 6.5], [67, 31], [67, 58], [90, 82], [66, 80], [34, 80], [10, 82], [33, 58], [33, 31]], farba: '#EDEAF2',
    kresba: plocha('M50 6.5L67 31H33Z', '#D9534F') + plocha('M67 58L90 82L66 80Z', '#D9534F') + plocha('M33 58L10 82L34 80Z', '#D9534F') + kruh(50, 45, 7.5, TMAVA) + kruh(50, 45, 5.5, '#7FB7DE')
      + plocha('M39 80H61L50 97Z', '#F2A65A') + plocha('M44 80H56L50 90Z', '#F9E3A0') + ciara('M33 31H67M67 58L66 80M33 58L34 80M34 80H66', TMAVA, 1),
  },
  {
    nazov: ['kladivo', 'kladivo', 'hammer'], rohy: [[10, 8], [72, 8], [92, 21], [72, 34], [58, 34], [58, 93], [42, 93], [42, 34], [10, 34]], farba: '#B87B4B',
    kresba: plocha('M10 8H72L92 21L72 34H10Z', '#8C93A6') + obdlznik(10, 8, 10, 26, '#6B7286') + ciara('M27 14H66', '#C4CAD8', 2.4) + ciara('M50 42V86', '#9A6238', 1.6) + ciara('M42 34H58', TMAVA, 1),
  },
  {
    nazov: ['lampa', 'lampa', 'lamp'], rohy: [[32, 8], [68, 8], [86, 46], [57, 46], [57, 79], [78, 79], [78, 93], [22, 93], [22, 79], [43, 79], [43, 46], [14, 46]], farba: '#8C93A6',
    kresba: plocha('M32 8H68L86 46H14Z', '#F2C14E') + ciara('M39 14L29 40M50 14V40M61 14L71 40', '#FBE7B2', 2) + obdlznik(22, 79, 56, 14, '#6B7286') + ciara('M43 46H57M22 79H78', TMAVA, 1),
  },
  {
    nazov: ['parník', 'parník', 'steamship'], rohy: [[6.5, 63], [23, 63], [23, 43], [41, 43], [41, 16], [56, 16], [56, 43], [77, 43], [77, 63], [93.5, 63], [80, 89], [20, 89]], farba: '#F6EBD6',
    kresba: plocha('M6.5 63H93.5L80 89H20Z', '#4E7FC4') + obdlznik(41, 16, 15, 27, '#D9534F') + obdlznik(41, 22, 15, 6, '#F6EBD6') + [32, 44, 56, 68].map((x) => kruh(x, 53, 3.4, '#7FB7DE')).join('')
      + ciara('M41 43H56M6.5 63H93.5', TMAVA, 1) + ciara('M16 73H84', '#F6EBD6', 1.6) + kruh(62, 11, 4, '#D5CFDB') + kruh(71, 8, 5, '#D5CFDB'),
  },
];
const JAZYK_I = { sk: 0, cs: 1, en: 2 };
const zaokruhli = (x) => Math.round(x * 10) / 10;

export const najblizsie = (b) => {
  let m = Infinity;
  b.forEach(([x, y], i) => b.slice(i + 1).forEach(([u, v]) => { m = Math.min(m, Math.hypot(u - x, v - y)); }));
  return m;
};

const hotoveBody = new Map();
/** Obrys s n bodkami: rohy a k nim bodky na hranách. Vždy sa delí najdlhší úsek, na ktorom ďalšia bodka nebude nikomu blízko. */
export function body(s, n) {
  const kluc = `${s}|${n}`;
  if (!hotoveBody.has(kluc)) {
    const { rohy } = TVARY[s];
    const dlzky = rohy.map(([x, y], i) => { const [u, v] = rohy[(i + 1) % rohy.length]; return Math.hypot(u - x, v - y); });
    const dielov = rohy.map(() => 1);
    const zloz = (d) => rohy.flatMap(([x, y], i) => {
      const [u, v] = rohy[(i + 1) % rohy.length];
      return Array.from({ length: d[i] }, (_, k) => [zaokruhli(x + ((u - x) * k) / d[i]), zaokruhli(y + ((v - y) * k) / d[i])]);
    });
    for (let pocet = rohy.length; pocet < n; pocet++) {
      const moznosti = dielov.map((d, i) => ({ i, usek: dlzky[i] / d, medzera: najblizsie(zloz(dielov.map((x, k) => x + (k === i)))) }));
      const volne = moznosti.filter((m) => m.medzera >= ROZOSTUP);
      const naj = volne.length ? volne.reduce((a, m) => (m.usek > a.usek + 1e-9 ? m : a)) : moznosti.reduce((a, m) => (m.medzera > a.medzera + 1e-9 ? m : a));
      dielov[naj.i]++;
    }
    hotoveBody.set(kluc, zloz(dielov));
  }
  return hotoveBody.get(kluc);
}
const hotoveVhodne = new Map();
/** Ktoré tvary sa hodia pre daný počet bodiek: nie viac rohov ako bodiek a na prst dosť miesta. */
export const vhodne = (n) => {
  if (!hotoveVhodne.has(n)) hotoveVhodne.set(n, TVARY.map((_, i) => i).filter((s) => TVARY[s].rohy.length <= n && najblizsie(body(s, n)) >= ROZOSTUP));
  return hotoveVhodne.get(n);
};
/** Polomer krúžku: čo najväčší, ale susedné sa nedotýkajú a krajné neprečnievajú z plochy. */
export const polomer = (b) => Math.min(6, zaokruhli((najblizsie(b) - 1) / 2));

/**
 * Na ktorú bodku prst mieril ([x, y] v stotinách plochy). Správna vyhráva aj pri ťuknutí tesne vedľa; dvojité ťuknutie na hotovú
 * alebo dotyk do prázdna sa neráta (null).
 */
export function zasah(b, dalsi, x, y, r) {
  const od = b.map(([u, v]) => Math.hypot(u - x, v - y));
  const ina = od.reduce((a, d, i) => (i !== dalsi && (a < 0 || d < od[a]) ? i : a), -1);
  if (dalsi < b.length && od[dalsi] <= ROZOSTUP && od[dalsi] <= od[ina] + 2) return dalsi;
  return ina > dalsi && od[ina] <= r + 1 ? ina : null;
}

const obrysD = (s) => `M${TVARY[s].rohy.map((p) => p.join(' ')).join('L')}Z`;
/** Hotový obrázok: vyfarbený obrys s kresbou. */
const hotovy = (s) => `<path d="${obrysD(s)}" fill="${TVARY[s].farba}"/>${TVARY[s].kresba}<path d="${obrysD(s)}" fill="none" stroke="${TMAVA}" stroke-width="1.6" stroke-linejoin="round"/>`;

const T = {
  sk: {
    od1: 'Spoj bodky po poradí od 1 do {n}.', po: 'Spoj bodky po {k}: začni pri {a}, pokračuj {b}, {c}…', spat: 'Spoj bodky odzadu: od {n} po 1.',
    nap: 'Hľadaj ďalšie číslo v poradí.', pomoc: 'Pomôž mi', hotovo: 'Hotovo, je to {o}.', bezChyby: 'bez chyby', chyby: 'omylov: {n}', bodka: 'bodka {k}',
  },
  cs: {
    od1: 'Spoj tečky po pořadí od 1 do {n}.', po: 'Spoj tečky po {k}: začni u {a}, pokračuj {b}, {c}…', spat: 'Spoj tečky pozpátku: od {n} do 1.',
    nap: 'Hledej další číslo v pořadí.', pomoc: 'Pomoz mi', hotovo: 'Hotovo, je to {o}.', bezChyby: 'bez chyby', chyby: 'omylů: {n}', bodka: 'tečka {k}',
  },
  en: {
    od1: 'Join the dots in order from 1 to {n}.', po: 'Join the dots counting in {k}s: start at {a}, then {b}, {c}…', spat: 'Join the dots backwards: from {n} down to 1.',
    nap: 'Look for the next number.', pomoc: 'Help me', hotovo: 'Done, it is {o}.', bezChyby: 'no mistakes', chyby: 'slips: {n}', bodka: 'dot {k}',
  },
};
// anglický člen: „a house“, „an apple“
const sClenom = (meno, j) => (j === 'en' ? `${/^[aeiou]/.test(meno) ? 'an' : 'a'} ${meno}` : meno);
const cisloBodky = (i, n, krok) => (krok < 0 ? n - i : (i + 1) * krok);

export default {
  id: 'bodky',
  nazov: 'Spoj bodky',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const [n, krok] = UROVNE[u - 1];
    const s = poRade(rng, vhodne(n), kontext);
    const start = rng.cislo(0, n - 1), smer = rng.vyber([1, -1]);
    const nazovTvaru = TVARY[s].nazov[JAZYK_I[j]];
    const popis = krok < 0 ? t.spat.replace('{n}', n) : krok > 1 ? t.po.replace('{k}', krok).replace('{a}', krok).replace('{b}', 2 * krok).replace('{c}', 3 * krok) : t.od1.replace('{n}', n);
    return {
      zadanie: popis,
      odpoved: s,
      odpovedText: nazovTvaru,
      napoveda: t.nap,
      vysvetlenie: t.hotovo.replace('{o}', sClenom(nazovTvaru, j)),
      data: { s, n, krok, start, smer, j },
    };
  },

  vysledok(vstup) { return vstup[0] <= 2 ? 'prvy' : 'druhy'; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { s, n, krok, start, smer, j } = uloha.data;
    const t = T[j];
    const zaklad = body(s, n);
    const b = Array.from({ length: n }, (_, i) => zaklad[(((start + smer * i) % n) + n) % n]); // poradie spájania
    const r = polomer(b);
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: 't-bd',
      html: `<div class="bd-obal"><svg class="t-svg bd-svg" viewBox="0 0 100 100">
          <g class="bd-obrazok"></g><polyline class="bd-ciara" points=""/><line class="bd-tah"/>
          ${b.map(([x, y], i) => `<g class="bd-b" data-i="${i}" role="button" tabindex="0" aria-label="${t.bodka.replace('{k}', cisloBodky(i, n, krok))}">
            <circle class="bd-kruh" cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y}" dy=".36em" font-size="${zaokruhli(r * 1.16)}">${cisloBodky(i, n, krok)}</text></g>`).join('')}
        </svg></div>
        <div class="t-pomoc v-spodku"><button type="button" class="tl tl-druhotne bd-pomoc">${t.pomoc}</button></div>`,
    });
    const svgEl = k.$('.bd-svg'), ciara_ = k.$('.bd-ciara'), tahEl = k.$('.bd-tah'), body_ = k.$$('.bd-b'), pomoc = k.$('.bd-pomoc');
    let dalsi = 0, omylov = 0, zaSebou = 0, zamknute = false;
    const zvyrazni = () => body_[dalsi]?.classList.add('bd-dalsia');
    const tukni = (i) => {
      if (zamknute || i === null || i < dalsi) return;
      if (i !== dalsi) {
        omylov++; zaSebou++;
        body_[i].classList.add('bd-zle');
        setTimeout(() => body_[i].classList.remove('bd-zle'), 600);
        if (zaSebou >= 2) zvyrazni();
        return;
      }
      body_[i].classList.remove('bd-dalsia', 'bd-zle');
      body_[i].classList.add('bd-hotova');
      body_[i].querySelector('circle').setAttribute('r', 2); // hotová sa zmenší, nech nezavadzia
      dalsi++; zaSebou = 0;
      ciara_.setAttribute('points', b.slice(0, dalsi).map((p) => p.join(',')).join(' '));
      if (dalsi < n) return;
      zamknute = true;
      k.$('.bd-obrazok').innerHTML = hotovy(s);
      svgEl.classList.add('bd-cely');
      k.zhasni(pomoc.parentElement);
      priOdpovedi([omylov]);
    };

    const miesto = (e) => { // bod dotyku v stotinách plochy
      const o = svgEl.getBoundingClientRect(), m = Math.min(o.width, o.height) / 100;
      return [(e.clientX - o.left - (o.width - 100 * m) / 2) / m, (e.clientY - o.top - (o.height - 100 * m) / 2) / m];
    };
    const od = ([x, y], [u, v]) => Math.hypot(x - u, y - v);
    let tah = null, dotyk = 0; // tah = kde prst začal, dotyk = kedy sa naposledy dotkol
    const koniecTahu = () => { tah = null; svgEl.classList.remove('bd-taha'); };
    // Reaguje sa už na dotyk, nie až na „click“: ten prehliadač nepošle, keď sa prst na skle trochu posunie.
    svgEl.addEventListener('pointerdown', (e) => {
      if (zamknute || !e.isPrimary || e.button) return;
      e.preventDefault();
      dotyk = Date.now();
      tah = miesto(e);
      svgEl.setPointerCapture(e.pointerId);
      tukni(zasah(b, dalsi, ...tah, r));
    });
    // Kto radšej kreslí, môže prst nedvihnúť: čiara ide za ním a ďalšia bodka sa spojí, keď cez ňu prejde.
    svgEl.addEventListener('pointermove', (e) => {
      if (!tah || zamknute) return;
      const p = miesto(e);
      if (dalsi && od(b[dalsi], p) <= r) tukni(dalsi);
      if (zamknute || !dalsi || (od(tah, p) < 5 && !svgEl.classList.contains('bd-taha'))) return;
      svgEl.classList.add('bd-taha');
      Object.entries({ x1: b[dalsi - 1][0], y1: b[dalsi - 1][1], x2: p[0], y2: p[1] }).forEach(([a, x]) => tahEl.setAttribute(a, zaokruhli(x)));
    });
    svgEl.addEventListener('pointerup', (e) => {
      dotyk = Date.now();
      if (svgEl.classList.contains('bd-taha')) { // čiara dotiahnutá ku bodke; omyl sa ráta iba pri naozajstnom ťahu, nie pri šmyknutí prsta
        const p = miesto(e), i = zasah(b, dalsi, ...p, r);
        if (i === dalsi || od(tah, p) >= ROZOSTUP) tukni(i);
      }
      koniecTahu();
    });
    svgEl.addEventListener('pointercancel', koniecTahu);
    svgEl.addEventListener('click', (e) => { // čítačka obrazovky pošle iba „click“
      const g = e.target.closest('.bd-b');
      if (Date.now() - dotyk > 700) tukni(g ? Number(g.dataset.i) : zasah(b, dalsi, ...miesto(e), r));
    });
    svgEl.addEventListener('keydown', (e) => {
      const g = e.target.closest('.bd-b');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tukni(Number(g.dataset.i)); }
    });
    pomoc.addEventListener('click', () => { if (zamknute) return; omylov++; zvyrazni(); });
    const sprava = (druh, veta) => k.sprava(druh, `<strong>${veta}</strong><br>${uloha.vysvetlenie}`);
    return {
      napoveda(veta, text) { k.rada(veta, text); },
      spravne(veta) { sprava('spravne', veta); },
      ukazOdpoved() { sprava('ukazana', ''); },
    };
  },

  popisOdpovede: (vstup, uloha) => (Number(vstup[0]) ? T[uloha.data.j].chyby.replace('{n}', vstup[0]) : T[uloha.data.j].bezChyby),
  popisSpravnej: (uloha) => uloha.odpovedText,
  obrazok: (uloha) => ({ s: uloha.data.s, n: uloha.data.n }),
  nahlad(x) {
    const s = cele(x.s, 0, TVARY.length - 1), n = cele(x.n, 4, 30);
    return s === null || !n ? '' : `<svg class="t-svg nh-bd" viewBox="0 0 100 100" aria-hidden="true">${hotovy(s)}</svg>`;
  },
};
