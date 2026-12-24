// Typ úlohy: Staré veci. Kreslená vec z domácnosti starých rodičov a otázka, na čo slúžila.
//
// Úrovne: od vecí, ktoré pozná každý (telefón s číselníkom), po cep a vahadlo. 1–5 tri možnosti z celkom iných vecí,
//   od 6 štyri možnosti, z ktorých každá „by tiež mohla byť“.
import { zobrazVyber } from '../vyber.js';
import { jazyk } from '../memo-ui.js';
import { podlaKola } from '../kolobeh.js';
import { cele } from '../karta.js';

const K = 'stroke="#2B1F33" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const drevo = '#B97A42', tmave = '#8B5E3C', svetle = '#D9A46C', kov = '#B8C0CC', zlato = '#E9B45C', modra = '#3B6E9E';
const kruh = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${K}/>`;
const obd = (x, y, w, h, f, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${K}/>`;
const cesta = (d, f = 'none', extra = '') => `<path d="${d}" fill="${f}" ${K} ${extra}/>`;
const ciara = (d, farba = '#2B1F33', w = 2) => `<path d="${d}" fill="none" stroke="${farba}" stroke-width="${w}" stroke-linecap="round"/>`;

// Kresby v ráme 120×100 (poradie vecí nemeniť, ide do náhľadu).
const KRESBY_S = [
  // 0 telefón s číselníkom
  () => cesta('M20 90 L32 46 Q34 40 40 40 L80 40 Q86 40 88 46 L100 90 Q101 94 96 94 L24 94 Q19 94 20 90Z', modra)
    + kruh(60, 67, 19, '#F3EDE4') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = (i * 30 + 60) * Math.PI / 180; return kruh((60 + 13 * Math.cos(a)).toFixed(1), (67 + 13 * Math.sin(a)).toFixed(1), 2.7, '#fff'); }).join('')
    + kruh(60, 67, 5, modra) + cesta('M16 34 Q16 16 33 16 Q41 16 43 23 L77 23 Q79 16 87 16 Q104 16 104 34 Q104 40 97 40 L89 40 Q85 40 85 34 L85 31 L35 31 L35 34 Q35 40 31 40 L23 40 Q16 40 16 34Z', modra),
  // 1 presýpacie hodiny
  () => obd(30, 6, 60, 9, tmave, 3) + obd(30, 85, 60, 9, tmave, 3) + obd(34, 15, 5, 70, drevo) + obd(81, 15, 5, 70, drevo)
    + cesta('M45 15 L75 15 Q75 38 63 50 Q75 62 75 85 L45 85 Q45 62 57 50 Q45 38 45 15Z', '#E8F4FB')
    + `<path d="M50 28 L70 28 Q68 40 60 46 Q52 40 50 28Z" fill="${zlato}"/><path d="M48 85 Q50 70 60 68 Q70 70 72 85Z" fill="${zlato}"/>` + ciara('M60 47 L60 68', zlato, 2),
  // 2 petrolejová lampa
  () => cesta('M38 96 L82 96 Q84 89 74 87 L46 87 Q36 89 38 96Z', svetle) + obd(55, 80, 10, 8, svetle)
    + `<ellipse cx="60" cy="74" rx="24" ry="11" fill="${zlato}" ${K}/>` + obd(51, 56, 18, 9, svetle)
    + cesta('M50 56 Q40 42 51 30 Q55 22 52 6 L68 6 Q65 22 69 30 Q80 42 70 56Z', '#E8F4FB')
    + cesta('M60 32 Q69 44 60 54 Q51 44 60 32Z', '#F2A03D') + kruh(78, 61, 4, svetle) + ciara('M69 61 L74 61'),
  // 3 písací stroj
  () => obd(36, 8, 48, 38, '#fff') + ciara('M43 17 L77 17 M43 24 L77 24 M43 31 L68 31', '#8A8F9C', 2)
    + obd(16, 40, 88, 12, '#3A3346', 6) + cesta('M12 92 L22 52 L98 52 L108 92 Q108 96 103 96 L17 96 Q12 96 12 92Z', '#3E7D6A')
    + [0, 1, 2, 3, 4, 5, 6].map((i) => kruh(33 + i * 9, 68, 3.6, '#fff')).join('') + [0, 1, 2, 3, 4, 5].map((i) => kruh(37.5 + i * 9, 78, 3.6, '#fff')).join('')
    + obd(40, 86, 40, 5, '#fff') + ciara('M104 46 L112 36') + kruh(112, 34, 3, kov),
  // 4 mlynček na kávu
  () => obd(32, 46, 56, 42, drevo, 4) + obd(28, 88, 64, 8, tmave, 3) + obd(44, 62, 32, 15, svetle) + kruh(60, 69.5, 2.8, '#2B1F33')
    + cesta('M38 46 Q40 32 60 32 Q80 32 82 46Z', kov) + obd(56, 24, 8, 9, '#8A8F9C', 1) + ciara('M60 26 Q76 22 86 11', '#2B1F33', 4) + kruh(87, 10, 6.5, tmave),
  // 5 počítadlo
  () => `<rect x="14" y="10" width="92" height="82" rx="4" fill="#FFFDF8" ${K}/><rect x="14" y="10" width="92" height="82" rx="4" fill="none" stroke="${tmave}" stroke-width="7"/>`
    + [26, 41, 56, 71].map((y) => ciara(`M18 ${y} L102 ${y}`, '#8A8F9C', 2)).join('')
    + [[26, [25, 36, 47, 58, 91], '#D9534F'], [41, [25, 36, 80, 91], '#3B6E9E'], [56, [25, 36, 47, 58, 69, 91], '#E9B45C'], [71, [25, 69, 80, 91], '#3E9D63']]
      .map(([y, xs, f]) => xs.map((x) => kruh(x, y, 5.4, f)).join('')).join(''),
  // 6 kosa
  () => ciara('M42 96 L86 14', tmave, 6) + ciara('M54 72 L40 66', tmave, 5) + ciara('M70 44 L57 36', tmave, 5)
    + cesta('M85 14 Q48 -2 10 30 Q44 16 82 24Z', kov) + obd(80, 12, 10, 10, '#4A4F5E'),
  // 7 gramofón
  () => obd(16, 70, 68, 24, tmave, 3) + obd(24, 80, 26, 6, svetle) + `<ellipse cx="46" cy="68" rx="30" ry="7" fill="#2B1F33"/><ellipse cx="46" cy="68" rx="9" ry="2.4" fill="#D9534F"/>`
    + cesta('M64 66 C60 50 66 40 78 36 C86 32 90 24 88 10 L114 44 C102 42 94 44 88 50 C80 56 74 60 72 68Z', zlato)
    + `<ellipse cx="101" cy="27" rx="9" ry="21" transform="rotate(-38 101 27)" fill="#C98B4B" ${K}/>` + ciara('M46 66 L66 62', kov, 3) + ciara('M84 80 L96 80 L96 72') + kruh(96, 70, 3.5, svetle),
  // 8 žehlička na uhlie
  () => cesta('M10 88 L92 88 Q108 76 114 60 L114 58 Q96 54 68 54 L26 54 Q12 68 10 88Z', '#6A707E')
    + [30, 46, 62, 78].map((x) => kruh(x, 72, 4.6, '#F2A03D')).join('') + obd(24, 46, 68, 9, '#4A4F5E', 3)
    + ciara('M36 46 L36 30 M80 46 L80 30', '#4A4F5E', 6) + obd(28, 20, 60, 12, tmave, 6) + obd(96, 38, 9, 16, '#4A4F5E', 2),
  // 9 valcha
  () => cesta('M32 6 L88 6 L94 96 L84 96 L82 80 L38 80 L36 96 L26 96Z', svetle) + obd(40, 12, 40, 9, '#F2C14E', 4)
    + obd(40, 26, 40, 50, kov) + [33, 41, 49, 57, 65, 71].map((y) => ciara(`M42 ${y} Q46 ${y - 3} 50 ${y} T58 ${y} T66 ${y} T78 ${y}`, '#4A4F5E', 2)).join(''),
  // 10 maselnica
  () => obd(57, 3, 6, 32, tmave, 1) + obd(46, 3, 28, 6, tmave, 2) + cesta('M36 96 L44 36 L76 36 L84 96Z', svetle)
    + ciara('M42 50 L78 50 M39 76 L81 76', '#4A4F5E', 4) + obd(41, 30, 38, 8, tmave, 3) + ciara('M53 38 L50 94 M67 38 L70 94', tmave, 1.5),
  // 11 kolovrat
  () => `<circle cx="80" cy="40" r="29" fill="none" stroke="${tmave}" stroke-width="6"/>` + [0, 45, 90, 135].map((a) => { const c = Math.cos(a * Math.PI / 180) * 29, s = Math.sin(a * Math.PI / 180) * 29; return ciara(`M${(80 - c).toFixed(1)} ${(40 - s).toFixed(1)} L${(80 + c).toFixed(1)} ${(40 + s).toFixed(1)}`, tmave, 2.5); }).join('')
    + kruh(80, 40, 5, svetle) + ciara('M80 45 L80 72', tmave, 5) + cesta('M10 66 L106 74 L106 80 L10 72Z', drevo)
    + ciara('M22 73 L16 96 M94 79 L102 96 M60 77 L60 96', tmave, 4) + ciara('M30 66 L30 22', tmave, 4) + `<ellipse cx="30" cy="19" rx="11" ry="15" fill="#F3EDE4" ${K}/>`
    + obd(38, 52, 18, 9, '#F3EDE4', 3) + ciara('M46 61 L46 68', tmave, 3) + ciara('M32 32 Q40 40 42 52', '#8A8F9C', 1.2) + ciara('M56 56 L57 30 M56 58 L86 68', '#8A8F9C', 1.2),
  // 12 vahadlo s vedrami
  () => ciara('M8 26 Q28 14 44 24 Q60 36 76 24 Q92 14 112 26', tmave, 9) + ciara('M13 28 L8 56 M13 28 L38 56 M107 28 L82 56 M107 28 L112 56', '#8A8F9C', 2)
    + [[6, 40], [80, 114]].map(([a, b]) => cesta(`M${a} 56 L${b} 56 L${b - 4} 94 L${a + 4} 94Z`, svetle) + `<ellipse cx="${(a + b) / 2}" cy="56" rx="${(b - a) / 2}" ry="5" fill="#8CC6E8" ${K}/>` + ciara(`M${a + 2} 68 L${b - 2} 68 M${a + 4} 84 L${b - 4} 84`, '#4A4F5E', 3)).join(''),
  // 13 cep
  () => ciara('M12 94 L66 30', tmave, 6) + `<ellipse cx="70" cy="26" rx="7" ry="5" fill="none" stroke="#5A3D28" stroke-width="3"/>` + ciara('M76 26 L108 56', '#2B1F33', 14) + ciara('M76 26 L108 56', svetle, 10)
    + [70, 84, 98].map((x) => ciara(`M${x} 96 L${x + 4} 74`, '#C98B4B', 2) + `<ellipse cx="${x + 5}" cy="70" rx="3" ry="7" transform="rotate(12 ${x + 5} 70)" fill="${zlato}" ${K}/>`).join(''),
];
export const staraVecSvg = (i, trieda = 'so-obr') => `<svg class="t-svg ${trieda}" viewBox="0 0 120 100" aria-hidden="true">${KRESBY_S[i]()}</svg>`;

// [meno, na čo slúžila, tri „skoro by sedelo“] v poradí kresieb; sk, cs, en
const V = (sk, cs, en) => ({ sk, cs, en });
export const VECI_S = [
  V(['telefón s číselníkom', 'na telefonovanie', 'na váženie listov', 'na počúvanie rádia', 'na zamykanie dverí'],
    ['telefon s číselníkem', 'k telefonování', 'k vážení dopisů', 'k poslechu rádia', 'k zamykání dveří'],
    ['rotary phone', 'for making phone calls', 'for weighing letters', 'for listening to the radio', 'for locking the door']),
  V(['presýpacie hodiny', 'na meranie času', 'na meranie teploty', 'na presievanie múky', 'na váženie soli'],
    ['přesýpací hodiny', 'k měření času', 'k měření teploty', 'k prosívání mouky', 'k vážení soli'],
    ['hourglass', 'for measuring time', 'for measuring temperature', 'for sifting flour', 'for weighing salt']),
  V(['petrolejová lampa', 'na svietenie', 'na varenie čaju', 'na ohrievanie vody', 'na sušenie byliniek'],
    ['petrolejová lampa', 'ke svícení', 'k vaření čaje', 'k ohřívání vody', 'k sušení bylinek'],
    ['oil lamp', 'for giving light', 'for brewing tea', 'for heating water', 'for drying herbs']),
  V(['písací stroj', 'na písanie listov a úradných papierov', 'na šitie šiat', 'na tlač cestovných lístkov', 'na počítanie peňazí'],
    ['psací stroj', 'k psaní dopisů a úředních papírů', 'k šití šatů', 'k tisku jízdenek', 'k počítání peněz'],
    ['typewriter', 'for typing letters and documents', 'for sewing clothes', 'for printing tickets', 'for counting money']),
  V(['mlynček na kávu', 'na mletie kávy', 'na strúhanie syra', 'na hranie hudby', 'na drvenie ľadu'],
    ['mlýnek na kávu', 'k mletí kávy', 'ke strouhání sýra', 'k hraní hudby', 'k drcení ledu'],
    ['coffee grinder', 'for grinding coffee', 'for grating cheese', 'for playing music', 'for crushing ice']),
  V(['počítadlo', 'na počítanie', 'na váženie tovaru', 'na sušenie cibule', 'na tkanie látky'],
    ['počítadlo', 'k počítání', 'k vážení zboží', 'k sušení cibule', 'ke tkaní látky'],
    ['abacus', 'for counting', 'for weighing goods', 'for drying onions', 'for weaving cloth']),
  V(['kosa', 'na kosenie trávy', 'na rúbanie dreva', 'na oranie poľa', 'na zametanie dvora'],
    ['kosa', 'k sečení trávy', 'ke štípání dřeva', 'k orání pole', 'k zametání dvora'],
    ['scythe', 'for cutting grass', 'for chopping wood', 'for ploughing a field', 'for sweeping the yard']),
  V(['gramofón', 'na počúvanie hudby', 'na mletie korenia', 'na predpovedanie počasia', 'na telefonovanie'],
    ['gramofon', 'k poslechu hudby', 'k mletí koření', 'k předpovídání počasí', 'k telefonování'],
    ['gramophone', 'for listening to music', 'for grinding spices', 'for forecasting the weather', 'for making phone calls']),
  V(['žehlička na uhlie', 'na žehlenie', 'na pečenie oblátok', 'na ohrievanie nôh', 'na drvenie orechov'],
    ['žehlička na uhlí', 'k žehlení', 'k pečení oplatek', 'k ohřívání nohou', 'k drcení ořechů'],
    ['coal iron', 'for ironing', 'for baking wafers', 'for warming your feet', 'for cracking nuts']),
  V(['valcha', 'na pranie bielizne', 'na strúhanie kapusty', 'na krájanie rezancov', 'na sušenie rýb'],
    ['valcha', 'k praní prádla', 'ke krouhání zelí', 'ke krájení nudlí', 'k sušení ryb'],
    ['washboard', 'for washing clothes', 'for shredding cabbage', 'for cutting noodles', 'for drying fish']),
  V(['maselnica', 'na výrobu masla', 'na nosenie vody', 'na pranie bielizne', 'na pečenie chleba'],
    ['máselnice', 'k výrobě másla', 'k nošení vody', 'k praní prádla', 'k pečení chleba'],
    ['butter churn', 'for making butter', 'for carrying water', 'for washing clothes', 'for baking bread']),
  V(['kolovrat', 'na pradenie nití', 'na brúsenie nožov', 'na mletie obilia', 'na naberanie vody'],
    ['kolovrat', 'k předení nití', 'k broušení nožů', 'k mletí obilí', 'k nabírání vody'],
    ['spinning wheel', 'for spinning thread', 'for sharpening knives', 'for milling grain', 'for drawing water']),
  V(['vahadlo s vedrami', 'na nosenie vody', 'na váženie zemiakov', 'na sušenie bielizne', 'na ťahanie voza'],
    ['vahadlo s vědry', 'k nošení vody', 'k vážení brambor', 'k sušení prádla', 'k tahání vozu'],
    ['yoke with buckets', 'for carrying water', 'for weighing potatoes', 'for drying washing', 'for pulling a cart']),
  V(['cep', 'na mlátenie obilia', 'na pasenie kráv', 'na chytanie rýb', 'na rúbanie dreva'],
    ['cep', 'k mlácení obilí', 'k pasení krav', 'k chytání ryb', 'ke štípání dřeva'],
    ['flail', 'for threshing grain', 'for herding cows', 'for catching fish', 'for chopping wood']),
];

// [veci na výber, možností]
export const UROVNE = [
  [[0, 1, 3], 3], [[1, 2, 4, 6], 3], [[2, 4, 5, 6], 3], [[5, 7, 8], 3], [[7, 8, 9], 3],
  [[5, 7, 8, 9], 4], [[8, 9, 10], 4], [[9, 10, 11], 4], [[10, 11, 12], 4], [[11, 12, 13], 4],
];

const T = {
  sk: { popis: 'Na čo slúžila táto vec?', nap: 'Pozri sa na ňu pozorne. Možno ju poznáš od starých rodičov.', vys: (m, p) => `Je to ${m}. Slúžila ${p}.`, vys2: (m, p) => `Je to ${m}. Slúžil ${p}.` },
  cs: { popis: 'K čemu sloužila tahle věc?', nap: 'Podívej se na ni pozorně. Možná ji znáš od prarodičů.', vys: (m, p) => `Je to ${m}. Sloužila ${p}.`, vys2: (m, p) => `Je to ${m}. Sloužil ${p}.` },
  en: { popis: 'What was this thing used for?', nap: 'Look closely. You may know it from your grandparents.', vys: (m, p) => `It is ${/^([aeiou]|hour)/.test(m) ? 'an' : 'a'} ${m}. It was used ${p}.` },
};
// Rod v slovenčine a češtine: „Slúžil“ pre telefón, hodiny sa skloňujú inak (tie dostanú neutrálnu vetu).
const ROD = { sk: ['m', 'h', 'f', 'm', 'm', 's', 'f', 'm', 'f', 'f', 'f', 'm', 's', 'm'], cs: ['m', 'h', 'f', 'm', 'm', 's', 'f', 'm', 'f', 'f', 'f', 'm', 's', 'm'] };
function vysvetlenie(j, i) {
  const [meno, pouzitie] = VECI_S[i][j];
  if (j === 'en') return T.en.vys(meno, pouzitie);
  const r = ROD[j][i];
  if (r === 'f') return T[j].vys(meno, pouzitie);
  if (r === 'm') return T[j].vys2(meno, pouzitie);
  const slovo = j === 'sk' ? { h: 'Sú to', s: 'Je to' }[r] : { h: 'Jsou to', s: 'Je to' }[r];
  const slovesa = j === 'sk' ? { h: 'Slúžili', s: 'Slúžilo' }[r] : { h: 'Sloužily', s: 'Sloužilo' }[r];
  return `${slovo} ${meno}. ${slovesa} ${pouzitie}.`;
}

export default {
  id: 'starodavne',
  nazov: 'Staré veci',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const [veci, pocet] = UROVNE[u - 1];
    const v = podlaKola(veci, kontext);
    const spravna = VECI_S[v][j][1];
    // ľahšie úrovne: nesprávne sú účely celkom iných vecí; ťažšie: „tiež by to mohlo byť“
    const zle = u <= 5
      ? rng.zamiesaj(VECI_S.map((x) => x[j][1]).filter((p) => p !== spravna)).slice(0, pocet - 1)
      : rng.zamiesaj(VECI_S[v][j].slice(2)).slice(0, pocet - 1);
    const moznosti = rng.zamiesaj([spravna, ...zle]);
    return {
      zadanie: t.popis,
      odpoved: moznosti.indexOf(spravna),
      odpovedText: `${VECI_S[v][j][0]}: ${spravna}`,
      napoveda: t.nap,
      vysvetlenie: vysvetlenie(j, v),
      data: { v, moznosti, j },
    };
  },

  over(uloha, vstup) { return vstup === uloha.odpoved; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { v, moznosti } = uloha.data;
    return zobrazVyber(kontajner, { popis: uloha.zadanie, zadanieHtml: staraVecSvg(v), moznosti, spravna: uloha.odpoved }, priOdpovedi);
  },

  popisOdpovede: (vstup, uloha) => uloha.data.moznosti[vstup] ?? '',
  popisSpravnej: (uloha) => uloha.odpovedText,
  obrazok: (uloha) => ({ v: uloha.data.v }),
  nahlad(x) {
    return cele(x.v, 0, KRESBY_S.length - 1) === null ? '' : staraVecSvg(x.v, 'nh-so');
  },
};