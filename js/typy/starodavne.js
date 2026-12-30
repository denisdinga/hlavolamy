// Typ úlohy: Staré veci. Kreslená vec z domácnosti starých rodičov a otázka, na čo slúžila.
//
// Úrovne: od vecí, ktoré pozná každý (telefón s číselníkom, šijací stroj), po cep a vahadlo. 1–5 tri možnosti z celkom iných vecí,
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
  // 6 kosa (jedna rúčka)
  () => ciara('M42 96 L86 14', tmave, 6) + ciara('M62 59 L48 51.5', tmave, 5) + ciara('M45 57 L51 46', tmave, 6)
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
  // 14 šijací stroj
  () => obd(8, 84, 104, 11, drevo, 3) + obd(44, 6, 12, 13, '#D9534F', 2) + ciara('M50 19 L50 26', '#4A4F5E', 3)
    + cesta('M66 84 L66 46 L34 46 L34 58 L20 58 L20 36 Q20 26 30 26 L78 26 Q88 26 88 36 L88 84Z', '#3A3346') + ciara('M40 36 Q50 31 60 36 T80 36', zlato, 2.5)
    + obd(24, 58, 7, 9, kov, 1) + ciara('M27.5 67 L27.5 82', '#4A4F5E', 2.5) + ciara('M49 19 Q30 20 27.5 58', '#D9534F', 1.2)
    + kruh(99, 42, 13, kov) + kruh(99, 42, 4, '#3A3346') + ciara('M99 29 L99 38 M99 46 L99 55 M86 42 L95 42 M103 42 L112 42', '#4A4F5E', 2) + cesta('M10 80 Q24 72 42 82 L60 82 Q50 88 10 84Z', '#8CC6E8'),
  // 15 váhy s dvoma miskami
  () => obd(38, 86, 44, 8, tmave, 3) + obd(56.5, 24, 7, 62, zlato, 2) + kruh(60, 20, 6, zlato) + ciara('M20 32 Q60 20 100 32', '#8B5E3C', 5)
    + ciara('M20 33 L6 62 M20 33 L34 62 M100 33 L86 62 M100 33 L114 62', '#8A8F9C', 1.8)
    + kruh(15, 55, 7, '#D9534F') + kruh(27, 56, 6, '#E9B45C') + obd(92, 46, 9, 15, '#8A8F9C', 1.5) + obd(102, 51, 8, 10, '#8A8F9C', 1.5)
    + cesta('M3 62 L37 62 Q34 73 20 73 Q6 73 3 62Z', zlato) + cesta('M83 62 L117 62 Q114 73 100 73 Q86 73 83 62Z', zlato),
  // 16 sporák na drevo
  () => obd(84, 2, 12, 34, '#6A707E', 1) + obd(12, 34, 96, 8, '#4A4F5E', 2) + obd(16, 42, 88, 44, '#F3EDE4', 3) + ciara('M22 86 L22 96 M98 86 L98 96', '#4A4F5E', 5)
    + obd(22, 49, 34, 28, '#4A4F5E', 3) + cesta('M30 72 Q27 62 34 56 Q35 62 39 54 Q46 62 47 72Z', '#F2A03D') + obd(62, 49, 36, 20, '#D9D3C7', 3) + ciara('M66 74 L94 74', '#8A8F9C', 3) + ciara('M70 54 L90 54', '#8A8F9C', 3)
    + cesta('M28 16 L62 16 L60 33 Q59 34 57 34 L33 34 Q31 34 30 33Z', '#3B6E9E') + ciara('M24 20 L28 20 M62 20 L66 20', '#2B1F33', 4) + ciara('M38 10 Q35 6 39 2 M50 10 Q47 6 51 2', '#8A8F9C', 2),
  // 17 ručná pumpa na vodu
  () => ciara('M6 95 L114 95', '#8B5E3C', 4) + obd(46, 84, 34, 10, '#6A707E', 2) + obd(55, 34, 16, 50, '#3E7D6A', 2) + cesta('M50 22 L76 22 L72 34 L54 34Z', '#3E7D6A') + ciara('M63 22 L63 10', '#4A4F5E', 4)
    + ciara('M63 11 Q84 8 96 26 Q102 40 98 60', '#4A4F5E', 5) + kruh(98, 63, 4, tmave) + cesta('M55 44 L32 44 Q24 44 24 52 L24 57 L33 57 L33 54 L55 54Z', '#3E7D6A')
    + ciara('M28.5 58 L28.5 74', '#5AA9D6', 4) + cesta('M14 72 L43 72 L39 94 L18 94Z', kov) + `<ellipse cx="28.5" cy="72" rx="14.5" ry="3.6" fill="#8CC6E8" ${K}/>`,
  // 18 drevený sud
  () => cesta('M30 8 L90 8 Q106 50 90 92 L30 92 Q14 50 30 8Z', drevo) + ciara('M44 9 Q36 50 44 91 M60 8 L60 92 M76 9 Q84 50 76 91', '#8B5E3C', 2)
    + [[24, 25.5], [74.5, 25.5]].map(([y]) => ciara(`M${y < 50 ? 24.5 : 24.5} ${y} Q60 ${y + (y < 50 ? 4 : -4)} 95.5 ${y}`, '#4A4F5E', 6)).join('') + ciara('M28 12 Q60 15 92 12 M28 88 Q60 85 92 88', '#4A4F5E', 5)
    + kruh(60, 62, 5, tmave) + obd(56, 60, 8, 14, svetle, 2) + ciara('M54 76 L66 76', '#2B1F33', 3),
  // 19 nákova
  () => cesta('M34 66 L86 66 L92 96 L28 96Z', drevo) + ciara('M44 68 L42 95 M60 68 L60 95 M76 68 L78 95', '#8B5E3C', 2)
    + cesta('M4 30 Q20 24 36 24 L104 24 L104 38 L84 40 Q76 44 76 52 L84 66 L36 66 L46 52 Q46 42 34 40 Q14 40 4 30Z', '#6A707E') + ciara('M40 29 L100 29', '#B8C0CC', 2.5)
    + obd(84, 8, 22, 12, '#4A4F5E', 2) + ciara('M84 14 L52 10', tmave, 5),
  // 20 krosná
  () => obd(12, 6, 9, 88, tmave, 2) + obd(99, 6, 9, 88, tmave, 2) + obd(8, 12, 104, 8, drevo, 2) + obd(8, 80, 104, 8, drevo, 2)
    + [28, 36, 44, 52, 60, 68, 76, 84, 92].map((x) => ciara(`M${x} 20 L${x} 80`, '#8A8F9C', 1.6)).join('')
    + [['#D9534F', 72], ['#F3EDE4', 64], ['#3B6E9E', 56], ['#E9B45C', 48]].map(([f, y]) => `<rect x="24" y="${y}" width="72" height="8" fill="${f}" ${K}/>`).join('')
    + obd(8, 34, 104, 6, svetle, 2) + cesta('M40 44 Q60 36 80 44 Q60 50 40 44Z', tmave),
  // 21 kováčsky mech
  () => ciara('M84 30 L112 16 M84 62 L112 76', tmave, 7) + cesta('M22 46 Q46 8 88 26 Q94 46 88 66 Q46 84 22 46Z', '#8B5E3C')
    + ciara('M34 38 Q56 46 34 54 M48 28 Q74 46 48 64 M64 23 Q92 46 64 70', '#5A3D28', 2.5) + cesta('M24 40 L4 43 L4 49 L24 52Z', '#6A707E') + kruh(76, 34, 2.4, zlato) + kruh(78, 46, 2.4, zlato) + kruh(76, 58, 2.4, zlato)
    + ciara('M2 34 Q-1 40 1 42', '#8A8F9C', 1.6),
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
  V(['šijací stroj', 'na šitie šiat', 'na štrikovanie svetrov', 'na žehlenie golierov', 'na strihanie látky'],
    ['šicí stroj', 'k šití šatů', 'k pletení svetrů', 'k žehlení límců', 'ke stříhání látky'],
    ['sewing machine', 'for sewing clothes', 'for knitting jumpers', 'for ironing collars', 'for cutting cloth']),
  V(['váhy s dvoma miskami', 'na váženie', 'na podávanie ovocia', 'na miešanie cesta', 'na meranie dĺžky'],
    ['váhy se dvěma miskami', 'k vážení', 'k podávání ovoce', 'k míchání těsta', 'k měření délky'],
    ['pair of scales', 'for weighing', 'for serving fruit', 'for mixing dough', 'for measuring length']),
  V(['sporák na drevo', 'na varenie a kúrenie', 'na údenie mäsa', 'na pranie bielizne', 'na sušenie sena'],
    ['sporák na dřevo', 'k vaření a topení', 'k uzení masa', 'k praní prádla', 'k sušení sena'],
    ['wood stove', 'for cooking and heating', 'for smoking meat', 'for washing clothes', 'for drying hay']),
  V(['ručná pumpa', 'na čerpanie vody zo studne', 'na hustenie kolies', 'na lisovanie ovocia', 'na drvenie kameňa'],
    ['ruční pumpa', 'k čerpání vody ze studny', 'k huštění kol', 'k lisování ovoce', 'k drcení kamene'],
    ['hand pump', 'for pumping water from a well', 'for inflating tyres', 'for pressing fruit', 'for crushing stone']),
  V(['drevený sud', 'na uskladnenie vína', 'na kúpanie detí', 'na sušenie húb', 'na mletie múky'],
    ['dřevěný sud', 'k uskladnění vína', 'ke koupání dětí', 'k sušení hub', 'k mletí mouky'],
    ['wooden barrel', 'for storing wine', 'for bathing children', 'for drying mushrooms', 'for grinding flour']),
  V(['nákova', 'na kovanie podkov', 'na brúsenie nožov', 'na štiepanie dreva', 'na lisovanie oleja'],
    ['kovadlina', 'ke kování podkov', 'k broušení nožů', 'ke štípání dřeva', 'k lisování oleje'],
    ['anvil', 'for forging horseshoes', 'for sharpening knives', 'for splitting wood', 'for pressing oil']),
  V(['krosná', 'na tkanie látky', 'na sušenie bielizne', 'na česanie vlny', 'na pletenie košíkov'],
    ['tkalcovský stav', 'ke tkaní látky', 'k sušení prádla', 'k česání vlny', 'k pletení košíků'],
    ['loom', 'for weaving cloth', 'for drying washing', 'for combing wool', 'for weaving baskets']),
  V(['kováčsky mech', 'na rozdúchanie ohňa', 'na lisovanie syra', 'na čerpanie vody', 'na mletie korenia'],
    ['kovářský měch', 'k rozdmýchání ohně', 'k lisování sýra', 'k čerpání vody', 'k mletí koření'],
    ['bellows', 'for blowing on a fire', 'for pressing cheese', 'for pumping water', 'for grinding spices']),
];
// Tieto dvojice sa ako možnosti nestretnú: obe by sa dali obhájiť (sud a nosenie vody, sporák a žehlenie).
const SPORNE = [[18, 12], [18, 9], [18, 17], [17, 12], [16, 9], [16, 8], [16, 2], [20, 14], [21, 16]];

// Od známych k zabudnutým. Každá úroveň má z tohto radu 10 vecí za sebou (okno sa posúva), aby sa tá istá nevrátila do 10 dní.
export const OD_ZNAMYCH = [0, 14, 3, 1, 15, 16, 2, 4, 18, 6, 17, 5, 7, 8, 9, 19, 10, 20, 11, 21, 12, 13];
const okno = (od) => OD_ZNAMYCH.slice(od, od + 10);
// [veci na výber, možností]
export const UROVNE = [
  [okno(0), 3], [okno(2), 3], [okno(3), 3], [okno(4), 3], [okno(5), 3], [okno(7), 4], [okno(8), 4], [okno(9), 4], [okno(10), 4], [okno(12), 4],
];

const T = {
  sk: { popis: 'Na čo slúžila táto vec?', nap: 'Pozri sa na ňu pozorne. Možno ju poznáš od starých rodičov.', vys: (m, p) => `Je to ${m}. Slúžila ${p}.`, vys2: (m, p) => `Je to ${m}. Slúžil ${p}.` },
  cs: { popis: 'K čemu sloužila tahle věc?', nap: 'Podívej se na ni pozorně. Možná ji znáš od prarodičů.', vys: (m, p) => `Je to ${m}. Sloužila ${p}.`, vys2: (m, p) => `Je to ${m}. Sloužil ${p}.` },
  en: { popis: 'What was this thing used for?', nap: 'Look closely. You may know it from your grandparents.', vys: (m, p) => `It is ${/^([aeiou]|hour)/.test(m) ? 'an' : 'a'} ${m}. It was used ${p}.` },
};
// Rod v slovenčine a češtine: „Slúžil“ pre telefón, hodiny sa skloňujú inak (tie dostanú neutrálnu vetu).
export const ROD = {
  sk: ['m', 'h', 'f', 'm', 'm', 's', 'f', 'm', 'f', 'f', 'f', 'm', 's', 'm', 'm', 'h', 'm', 'f', 'm', 'f', 'h', 'm'],
  cs: ['m', 'h', 'f', 'm', 'm', 's', 'f', 'm', 'f', 'f', 'f', 'm', 's', 'm', 'm', 'h', 'm', 'f', 'm', 'f', 'm', 'm'],
};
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
      ? rng.zamiesaj(VECI_S.filter((x, i) => i !== v && !SPORNE.some((d) => d.includes(i) && d.includes(v))).map((x) => x[j][1])).slice(0, pocet - 1)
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