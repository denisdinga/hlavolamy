// Typ úlohy: Postav snehuliaka (od apríla do októbra strašiaka v záhrade). Ťuknutím sa mu dávajú a berú veci.
//
// Úrovne: 1 podľa chuti (aspoň 3 veci)  2 dve veci podľa slov  3 tri podľa obrázka  4 tri podľa slov
//   5 štyri podľa obrázka  6 štyri podľa slov  7 päť podľa obrázka  8 tri spamäti  9 štyri spamäti  10 päť spamäti
import { jazyk } from '../memo-ui.js';
import { poRade } from '../kolobeh.js';
import { karta, celePole } from '../karta.js';
import { odpocet } from '../odpocet.js';
import { priTuknuti } from '../klavesnica.js';

const C = '#2B1F33';
const o = (w = 2) => `stroke="${C}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const HNEDA = '#8B5E3C';
// šál: obtočený okolo krku, uzol a dva konce so strapcami (vpravo, nech nezakryje gombíky)
const koniecSalu = (x, y, uhol, v, f) => `<g transform="translate(${x} ${y}) rotate(${uhol})"><path d="M-3.9 ${v}v4.6M-1.3 ${v}v5.4M1.3 ${v}v5.4M3.9 ${v}v4.6" stroke="${f}" stroke-width="1.9" stroke-linecap="round"/><path d="M-4.2 0h8.4l1 ${v}h-10.4z" fill="${f}" ${o(1.8)}/><path d="M-4.7 ${v - 5}h9.4" stroke="#fff" stroke-width="2.2"/></g>`;
const sal = (f) => `${koniecSalu(73, 57, -28, 18, f)}${koniecSalu(70, 58, -4, 20, f)}<path d="M43 50q17 8.5 34 0 2.6 4 1.6 8.6-18.6 9.6-37.2 0-1-4.6 1.6-8.6z" fill="${f}" ${o()}/><path d="M47 57.6q9 3.2 17 2.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/><rect x="65" y="52.5" width="11" height="9.5" rx="3.6" fill="${f}" ${o(1.8)}/>`;
const gombiky = (y) => y.map((v) => `<circle cx="60" cy="${v}" r="3.6" fill="${C}"/>`).join('');
// palčiak: prsty hore, manžeta dole; `uhol` ho natočí v smere ruky, `z` = −1 je zrkadlový (palec na druhej strane)
const palciak = (x, y, f, z, uhol = 0) => `<g transform="translate(${x} ${y}) rotate(${uhol}) scale(${z} 1)"><path d="M-7 8V-3q0-9 7-9t7 9l5-4q4 1 2 6l-7 8v1z" fill="${f}" ${o()}/><rect x="-8" y="7" width="16" height="6" rx="2" fill="#fff" ${o(1.6)}/></g>`;
/** Obe rukavice navlečené na konce rúk: [x, y, uhol] ľavej ruky, pravá je zrkadlová. Palce smerujú hore. */
const rukavice = ([x, y, uhol], f) => palciak(x, y, f, 1, -uhol) + palciak(120 - x, y, f, -1, uhol);

const naBruchu = ([x, y, z], d, f) => `<path transform="translate(${x} ${y}) scale(${z})" d="${d}" fill="${f}" ${o(1.7)}/>`;
const na = ([x, y], h) => `<g transform="translate(${x} ${y})">${h}</g>`;

// Veci (poradie nemeniť, ide do náhľadu): na jednom mieste (hlava, krk…) môže byť naraz iba jedna.
// kresba({ ruky, brucho }) v súradniciach postavy 120×150, `rez` = výrez na tlačidlo.
export const VECI_SN = [
  { miesto: 'hlava', rez: '34 2 52 32', kresba: () => `<rect x="47" y="5" width="26" height="22" rx="2" fill="#3A3346" ${o()}/><path d="M47 20h26" stroke="#D9534F" stroke-width="5"/><rect x="38" y="25" width="44" height="6" rx="3" fill="#3A3346" ${o()}/>` },
  { miesto: 'hlava', rez: '34 2 52 32', kresba: () => `<path d="M44 29V13q0-5 6-5h20q6 0 6 5v16z" fill="#D9534F" ${o()}/><path d="M44 17h-6v7h6M76 17h6v7h-6" fill="none" ${o(3)}/><rect x="41" y="26" width="38" height="5" rx="2.5" fill="#D9534F" ${o()}/>` },
  { miesto: 'krk', rez: '38 46 52 38', kresba: () => sal('#D9534F') },
  { miesto: 'krk', rez: '38 46 52 38', kresba: () => sal('#3B6E9E') },
  { miesto: 'krk', rez: '38 46 52 38', kresba: () => sal('#3E9D63') },
  { miesto: 'nos', rez: '54 30 32 22', kresba: () => `<path d="M59 38l22 5-22 4q-3-4 0-9z" fill="#E8894A" ${o(1.8)}/>` },
  { miesto: 'telo', rez: '44 60 32 32', kresba: () => gombiky([70, 82]) },
  { miesto: 'telo', rez: '44 60 32 38', kresba: () => gombiky([68, 79, 90]) },
  { miesto: 'boky', rez: '84 6 36 52', kresba: () => `<path d="M102 142V34" stroke="${HNEDA}" stroke-width="4" stroke-linecap="round"/><path d="M97 37L96 30 90 10l4 2 2-4 4 4 2-5 2 5 4-4 2 4 4-2-6 20-1 7z" fill="#E9B45C" ${o(1.8)}/><path d="M98.5 28l-3.5-14M102 28V13M105.5 28l3.5-14M100.3 28l-1.3-10M103.700 28l1.3-10" stroke="#B97A42" stroke-width="1.3" stroke-linecap="round"/><path d="M95.8 31.5h12.4" stroke="#C0392B" stroke-width="3.6"/>` },
  // Neponúkajú sa, ostávajú iba kvôli starým výsledkom: rukavice (30. 12. 2026, kresba nebola podarená), srdce a hviezda na najväčšej guli (1. 1. 2027, „strašne divné“).
  { miesto: 'ruky', rez: '0 0 60 32', ikona: '#D9534F', vyradene: true, kresba: ({ ruky }) => rukavice(ruky, '#D9534F') },
  { miesto: 'ruky', rez: '0 0 60 32', ikona: '#3E9D63', vyradene: true, kresba: ({ ruky }) => rukavice(ruky, '#3E9D63') },
  { miesto: 'brucho', rez: '43 98 34 32', vyradene: true, kresba: ({ brucho }) => naBruchu(brucho, 'M0 8.5C-12 .5-10-9-4.6-9-1.6-9 0-6.6 0-5.2 0-6.6 1.6-9 4.6-9 10-9 12 .5 0 8.5z', '#D9534F') },
  { miesto: 'brucho', rez: '43 98 34 32', vyradene: true, kresba: ({ brucho }) => naBruchu(brucho, 'M0-10L2.5-3.4 9.5-3.1 4 1.3 5.9 8.1 0 4.2-5.9 8.1-4 1.3-9.5-3.1-2.5-3.4z', '#F2C230') },
  // Od 1. 1. 2027: veci, ktoré na snehuliakovi alebo strašiakovi naozaj bývajú.
  { miesto: 'ruka', rez: '2 54 30 35', kresba: ({ ruka }) => na(ruka, `<path d="M0 0v5M-5 9a5 5 0 0 1 10 0" fill="none" ${o(1.8)}/><rect x="-7" y="12" width="14" height="15" rx="2" fill="#F6CF4A" ${o()}/><path d="M0 24c-3.4 0-3.6-4 0-8 3.6 4 3.4 8 0 8z" fill="#E8713A"/><path d="M-8 12.5l3-4h10l3 4z" fill="#3A3346" ${o()}/><rect x="-8.5" y="26" width="17" height="4" rx="1.5" fill="#3A3346" ${o()}/>`) },
  { miesto: 'vtak', rez: '8 38 38 25', kresba: ({ vtak }) => na(vtak, `<path d="M-3 0v-4M2 0v-4" ${o(1.6)}/><path d="M6-9l13-4-9 9z" fill="#2F6FA8" ${o(1.8)}/><path d="M-9-11C-9-19 3-19 6-11 10-9 9-3 2-3h-4c-5 0-7-3-7-8z" fill="#F6CF4A" ${o(1.8)}/><path d="M-1-10c4-2 8 0 10 3-3 3-8 3-10-3z" fill="#4C8CC8" ${o(1.6)}/><path d="M-9.3-12C-9-19 2-19.5 4-13-1-12-5-13-9.3-12z" fill="#4C8CC8" ${o(1.6)}/><circle cx="-4.6" cy="-14" r="1.3" fill="${C}"/><path d="M-9-12.5l-5 2 5 1.5z" fill="#E8894A" ${o(1.4)}/>`) },
  { miesto: 'oci', rez: '43 28 34 18', kresba: ({ naTlacidlo }) => `<g fill="#DCEEF9" ${o(2.4)}><circle cx="53.4" cy="37" r="5.8"/><circle cx="66.6" cy="37" r="5.8"/><path d="M59.2 36.5h1.6M47.6 36l-3-1M72.4 36l3-1" fill="none"/></g>${naTlacidlo ? '' : tvar}` },
  { miesto: 'hlava', rez: '34 0 52 34', kresba: () => `<path d="M43 27C43 6 77 6 77 27z" fill="#4C8CC8" ${o()}/><path d="M52 12.5q-4 6-4 13M60 11v14M68 12.5q4 6 4 13" fill="none" stroke="#2F6FA8" stroke-width="2"/><rect x="40" y="24" width="40" height="7.5" rx="3.7" fill="#fff" ${o()}/><circle cx="60" cy="8" r="5.5" fill="#fff" ${o()}/>` },
  { miesto: 'boky', rez: '84 6 36 52', kresba: () => `<path d="M102 142V30" stroke="${HNEDA}" stroke-width="4" stroke-linecap="round"/><path d="M92 9h20v17q0 8-10 11-10-3-10-11z" fill="#A9B4C2" ${o()}/><path d="M102 14v17" stroke="#6F7C8C" stroke-width="2.4" stroke-linecap="round"/>` },
];
// [na tlačidle, vo vete „Daj snehuliakovi …“]
const M = (sk, cs, en, sk4 = sk, cs4 = cs, en4 = en) => ({ sk: [sk, sk4], cs: [cs, cs4], en: [en, en4] });
const MENA = [
  M('čierny klobúk', 'černý klobouk', 'black hat', undefined, undefined, 'a black hat'),
  M('červený hrniec', 'červený hrnec', 'red pot', undefined, undefined, 'a red pot'),
  M('červený šál', 'červená šála', 'red scarf', undefined, 'červenou šálu', 'a red scarf'),
  M('modrý šál', 'modrá šála', 'blue scarf', undefined, 'modrou šálu', 'a blue scarf'),
  M('zelený šál', 'zelená šála', 'green scarf', undefined, 'zelenou šálu', 'a green scarf'),
  M('mrkva', 'mrkev', 'carrot', 'mrkvu', undefined, 'a carrot'),
  M('dva gombíky', 'dva knoflíky', 'two buttons'),
  M('tri gombíky', 'tři knoflíky', 'three buttons'),
  M('metla', 'koště', 'broom', 'metlu', undefined, 'a broom'),
  M('červené rukavice', 'červené rukavice', 'red mittens'),
  M('zelené rukavice', 'zelené rukavice', 'green mittens'),
  M('červené srdce', 'červené srdce', 'red heart', undefined, undefined, 'a red heart'),
  M('žltá hviezda', 'žlutá hvězda', 'yellow star', 'žltú hviezdu', 'žlutou hvězdu', 'a yellow star'),
  M('lampáš', 'lucerna', 'lantern', undefined, 'lucernu', 'a lantern'),
  M('vtáčik', 'ptáček', 'little bird', 'vtáčika', 'ptáčka', 'a little bird'),
  M('okuliare', 'brýle', 'glasses'),
  M('modrá čiapka', 'modrá čepice', 'blue hat', 'modrú čiapku', 'modrou čepici', 'a blue hat'),
  M('lopata', 'lopata', 'shovel', 'lopatu', 'lopatu', 'a shovel'),
];

// Úroveň 1 je vždy voľná, zakaždým s iným námetom (inak by prišla stále tá istá úloha): [zima, leto].
const NAMETY = {
  sk: [[', ako chceš', ', ako chceš'], [' do veľkej zimy', ' do záhrady'], [', aby bol veselý', ', aby bol veselý'], [' na sánkovačku', ' do sadu'], [' na slávnosť', ' na slávnosť'],
    [' na karneval', ' na karneval'], [' na fotografiu', ' na fotografiu'], [', aby bol elegantný', ', aby bol elegantný'], [' na prechádzku', ' na prechádzku'],
    [' na návštevu', ' na návštevu'], [' do práce', ' do práce'], [' na privítanie hostí', ' na privítanie hostí']],
  cs: [[', jak chceš', ', jak chceš'], [' do velké zimy', ' na zahradu'], [', aby byl veselý', ', aby byl veselý'], [' na sáňkování', ' do sadu'], [' na slavnost', ' na slavnost'],
    [' na karneval', ' na karneval'], [' na fotografii', ' na fotografii'], [', aby byl elegantní', ', aby byl elegantní'], [' na procházku', ' na procházku'],
    [' na návštěvu', ' na návštěvu'], [' do práce', ' do práce'], [' na uvítání hostů', ' na uvítání hostů']],
  en: [[' any way you like', ' any way you like'], [' for very cold weather', ' for the garden'], [' so that it looks cheerful', ' so that it looks cheerful'], [' for sledging', ' for the orchard'],
    [' for a celebration', ' for a celebration'], [' for a fancy-dress party', ' for a fancy-dress party'], [' for a photograph', ' for a photograph'],
    [' so that it looks elegant', ' so that it looks elegant'], [' for a walk', ' for a walk'], [' for a visit', ' for a visit'], [' for work', ' for work'],
    [' to welcome visitors', ' to welcome visitors']],
};
const T = {
  sk: {
    volne: ['Obleč snehuliaka{n}. Daj mu aspoň 3 veci.', 'Obleč strašiaka{n}. Daj mu aspoň 3 veci.'],
    daj: ['Daj snehuliakovi {z}.', 'Daj strašiakovi {z}.'],
    vzor: ['Obleč snehuliaka rovnako ako na obrázku.', 'Obleč strašiaka rovnako ako na obrázku.'],
    pozri: ['Zapamätaj si, ako vyzerá snehuliak.', 'Zapamätaj si, ako vyzerá strašiak.'], potom: 'Teraz ho obleč rovnako.',
    hotovo: 'Hotovo', nap: 'Niečo chýba alebo je navyše. Vec sa zloží ďalším ťuknutím.', vys: ['Snehuliak má mať: {z}.', 'Strašiak má mať: {z}.'],
    pekne: ['Pekný snehuliak!', 'Pekný strašiak!'], nic: 'nič', a: ' a ',
  },
  cs: {
    volne: ['Obleč sněhuláka{n}. Dej mu aspoň 3 věci.', 'Obleč strašáka{n}. Dej mu aspoň 3 věci.'],
    daj: ['Dej sněhulákovi {z}.', 'Dej strašákovi {z}.'],
    vzor: ['Obleč sněhuláka stejně jako na obrázku.', 'Obleč strašáka stejně jako na obrázku.'],
    pozri: ['Zapamatuj si, jak vypadá sněhulák.', 'Zapamatuj si, jak vypadá strašák.'], potom: 'Teď ho obleč stejně.',
    hotovo: 'Hotovo', nap: 'Něco chybí nebo je navíc. Věc se sundá dalším ťuknutím.', vys: ['Sněhulák má mít: {z}.', 'Strašák má mít: {z}.'],
    pekne: ['Pěkný sněhulák!', 'Pěkný strašák!'], nic: 'nic', a: ' a ',
  },
  en: {
    volne: ['Dress the snowman{n}. Give it at least 3 things.', 'Dress the scarecrow{n}. Give it at least 3 things.'],
    daj: ['Give the snowman {z}.', 'Give the scarecrow {z}.'],
    vzor: ['Dress the snowman like the one in the picture.', 'Dress the scarecrow like the one in the picture.'],
    pozri: ['Remember how the snowman looks.', 'Remember how the scarecrow looks.'], potom: 'Now dress it the same way.',
    hotovo: 'Done', nap: 'Something is missing or extra. Tap a thing again to take it off.', vys: ['The snowman should have: {z}.', 'The scarecrow should have: {z}.'],
    pekne: ['A lovely snowman!', 'A lovely scarecrow!'], nic: 'nothing', a: ' and ',
  },
};

// Od apríla do októbra je na dvore strašiak. `den` = poradové číslo dňa od 1. 1. 1970.
export const jeLeto = (den) => { const m = new Date((Number(den) || 0) * 86400000).getUTCMonth(); return Number.isFinite(m) && m >= 3 && m <= 9; };

// [snehuliak, strašiak]: ruky = ľavá dlaň a sklon ruky od zvislice, brucho = stred a veľkosť ozdoby, ruka = kde visí lampáš, vtak = kde na ruke sedí vtáčik
const MIESTA = [{ ruky: [12.5, 52.5, 59], brucho: [60, 114, 1.35], ruka: [17, 56], vtak: [25, 60] }, { ruky: [11, 64, 90], brucho: [60, 105, 1], ruka: [13, 67], vtak: [27, 57] }];
const tvar = `<circle cx="54" cy="37" r="2.2" fill="${C}"/><circle cx="66" cy="37" r="2.2" fill="${C}"/>`;
const TELA = [
  // snehuliak
  (holeRuky) => `<ellipse cx="60" cy="144" rx="56" ry="6" fill="#D3E5F3"/><path d="M42 70L15 54M78 70l27-16${holeRuky ? 'M22 58l-3-9M98 58l3-9' : ''}" fill="none" stroke="${HNEDA}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="60" cy="113" r="31" fill="#fff" ${o(2.4)}/><circle cx="60" cy="74" r="23" fill="#fff" ${o(2.4)}/><circle cx="60" cy="40" r="16" fill="#fff" ${o(2.4)}/>${tvar}
    ${[[52, 46], [56, 49], [61, 50], [66, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${C}"/>`).join('')}`,
  // strašiak v záhrade
  (holeRuky) => `<ellipse cx="60" cy="144" rx="56" ry="6" fill="#BFDCA6"/><path d="M60 60v84M12 64h96" stroke="${HNEDA}" stroke-width="6" stroke-linecap="round"/>
    ${(holeRuky ? [[8, 60], [6, 66], [10, 70], [112, 60], [114, 66], [110, 70]] : []).map(([x, y]) => `<path d="M${x < 60 ? 18 : 102} 65L${x} ${y}" stroke="#E9B45C" stroke-width="2.4" stroke-linecap="round"/>`).join('')}
    ${[44, 50, 56, 64, 70, 76].map((x) => `<path d="M${x} 112l${x < 60 ? -3 : 3} 14" stroke="#E9B45C" stroke-width="2.6" stroke-linecap="round"/>`).join('')}
    <path d="M44 55h32l27 3v14l-24 1 3 42H38l3-42-24-1V58z" fill="#CBB9DB" ${o(2.4)}/><circle cx="60" cy="40" r="16" fill="#F3E2B8" ${o(2.4)}/>${tvar}
    <path d="M52 46q8 7 16 0" fill="none" ${o(2)}/>`,
];

export function postavaSvg(veci, leto, trieda = 'sn-svg') {
  const m = MIESTA[leto ? 1 : 0];
  // poradie kreslenia: metla za rukavicami, šál nad gombíkmi, mrkva pred okuliarmi
  const vrstvy = ['boky', 'telo', 'brucho', 'krk', 'oci', 'nos', 'hlava', 'ruky', 'ruka', 'vtak'];
  const zoradene = [...veci].sort((a, b) => vrstvy.indexOf(VECI_SN[a].miesto) - vrstvy.indexOf(VECI_SN[b].miesto));
  return `<svg class="t-svg ${trieda}" viewBox="-6 0 132 151" aria-hidden="true">${TELA[leto ? 1 : 0](!veci.some((i) => VECI_SN[i].miesto === 'ruky'))}${zoradene.map((i) => VECI_SN[i].kresba(m)).join('')}</svg>`;
}
const ikona = (i) => {
  const v = VECI_SN[i];
  const vnutri = v.ikona ? palciak(16, 14, v.ikona, -1) + palciak(44, 14, v.ikona, 1) : v.kresba({ ...MIESTA[0], naTlacidlo: true });
  return `<svg class="t-svg sn-ikona" viewBox="${v.rez}" aria-hidden="true">${vnutri}</svg>`;
};

const zorad = (p) => [...p].sort((a, b) => a - b);
const vetaZoznam = (veci, j, vo = 1) => {
  const c = zorad(veci).map((i) => MENA[i][j][vo]);
  return c.length > 1 ? `${c.slice(0, -1).join(', ')}${T[j].a}${c[c.length - 1]}` : c[0] || T[j].nic;
};
const miesto = (i) => VECI_SN[i].miesto;

// [druh zadania, koľko vecí, koľko vecí v ponuke]
export const UROVNE = [
  ['volne', 0, 9], ['slova', 2, 4], ['vzor', 3, 6], ['slova', 3, 6], ['vzor', 4, 7], ['slova', 4, 8], ['vzor', 5, 9], ['pamat', 3, 6], ['pamat', 4, 8], ['pamat', 5, 9],
];

export default {
  id: 'snehuliak',
  nazov: 'Postav snehuliaka',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const leto = jeLeto(kontext?.den);
    const l = leto ? 1 : 0;
    const [druh, n, vPonuke] = UROVNE[u - 1];
    const vsetky = VECI_SN.map((_, i) => i).filter((i) => !VECI_SN[i].vyradene);
    // jedna vec na jedno miesto (hlava, krk, nos…)
    const ciel = [];
    for (const i of rng.zamiesaj(vsetky)) if (ciel.length < n && !ciel.some((c) => miesto(c) === miesto(i))) ciel.push(i);
    // v ponuke sú najprv veci na to isté miesto (červený a modrý šál), aby sa rozhodovalo aj o farbe
    const ostatne = rng.zamiesaj(vsetky.filter((i) => !ciel.includes(i)));
    const podobne = ostatne.filter((i) => ciel.some((c) => miesto(c) === miesto(i)));
    const volne = druh === 'volne';
    const z = (m, kolko = 1) => rng.zamiesaj(vsetky.filter((i) => miesto(i) === m)).slice(0, kolko);
    const ponuka = volne ? zorad([...z('hlava', 2), ...z('krk', 2), ...z('telo'), ...z('boky'), ...z('nos'), ...z('oci'), ...z(rng.vyber(['ruka', 'vtak']))]) : zorad([...ciel, ...podobne, ...ostatne.filter((i) => !podobne.includes(i))].slice(0, vPonuke));
    const namet = poRade(rng, NAMETY[j], kontext)[l];
    const zadanie = volne ? t.volne[l].replace('{n}', namet) : druh === 'slova' ? t.daj[l].replace('{z}', vetaZoznam(ciel, j)) : druh === 'vzor' ? t.vzor[l] : t.pozri[l];
    return {
      zadanie,
      odpoved: volne ? 'volne' : zorad(ciel).join(','),
      odpovedText: volne ? '' : vetaZoznam(ciel, j, 0),
      napoveda: t.nap,
      vysvetlenie: volne ? t.pekne[l] : t.vys[l].replace('{z}', vetaZoznam(ciel, j)),
      data: { druh, ciel: zorad(ciel), ponuka, leto, j },
    };
  },

  over(uloha, vstup) {
    if (!Array.isArray(vstup)) return false;
    return uloha.odpoved === 'volne' ? vstup.length >= 3 : zorad(vstup).join(',') === uloha.odpoved;
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { druh, ciel, ponuka, leto, j } = uloha.data;
    const t = T[j];
    const volne = druh === 'volne';
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: `t-sn${druh === 'vzor' ? ' so-vzorom' : ''}`,
      html: `<div class="sn-plocha">${druh === 'vzor' ? `<div class="sn-vzor">${postavaSvg(ciel, leto, 'sn-maly')}</div>` : ''}<div class="sn-obr"></div></div>
        <div class="sn-ponuka">${ponuka.map((i) => `<button type="button" class="sn-b" data-i="${i}" aria-pressed="false">${ikona(i)}<span>${MENA[i][j][0]}</span></button>`).join('')}</div>`,
      hotovo: t.hotovo,
    });
    const obr = k.$('.sn-obr'), ponukaEl = k.$('.sn-ponuka'), tl = k.$$('.sn-b');
    let ma = [];
    let zamknute = false;
    const kresli = () => {
      obr.innerHTML = postavaSvg(ma, leto);
      tl.forEach((b) => {
        const je = ma.includes(Number(b.dataset.i));
        b.classList.toggle('zvolena', je);
        b.setAttribute('aria-pressed', String(je));
      });
      k.tlacidlo.disabled = zamknute || ma.length < (volne ? 3 : 1);
    };
    const skry = () => {
      zamknute = false;
      k.zadanie(t.potom, uloha.zadanie);
      ponukaEl.classList.remove('caka');
      k.tlacidlo.parentElement.classList.remove('zhasnute');
      if (k.vazba.classList.contains('napoveda')) k.sprava('', '');
      kresli();
    };
    const ukaz = () => { // vzor spamäti: vidno ho iba pár sekúnd (3 veci 8 s, 5 vecí 12 s)
      zamknute = true;
      k.zadanie(uloha.zadanie, t.potom);
      ponukaEl.classList.add('caka'); // zatiaľ prázdne políčka: miesto je od začiatku, po uplynutí času nič neposkočí
      k.tlacidlo.parentElement.classList.add('zhasnute');
      obr.innerHTML = postavaSvg(ciel, leto);
      odpocet(k.vazba.closest('.list'), 2 * ciel.length + 2, skry);
    };
    if (druh === 'pamat') ukaz(); else kresli();

    priTuknuti(ponukaEl, '.sn-b', (e) => {
      const b = e.target.closest('.sn-b');
      if (!b || zamknute) return;
      const i = Number(b.dataset.i);
      ma = ma.includes(i) ? ma.filter((x) => x !== i) : [...ma.filter((x) => miesto(x) !== miesto(i)), i];
      kresli();
    });
    k.tlacidlo.addEventListener('click', () => {
      if (zamknute) return;
      zamknute = true; kresli();
      priOdpovedi([...ma]);
    });
    const hotove = () => { k.skryHotovo(); k.zhasni(ponukaEl); };
    return {
      napoveda(veta, text) {
        if (druh === 'pamat') ukaz(); else { zamknute = false; kresli(); }
        k.rada(veta, text);
      },
      spravne(veta) { hotove(); k.dobre(volne ? t.pekne[leto ? 1 : 0] : veta); },
      ukazOdpoved(_t, vysvetlenie) { ma = [...ciel]; kresli(); hotove(); k.riesenie(vysvetlenie); },
    };
  },

  popisOdpovede: (vstup, uloha) => vetaZoznam(vstup, uloha.data.j, 0),
  popisSpravnej: (uloha) => uloha.odpovedText,
  obrazok: (uloha, vstupy) => ({ v: vstupy.filter(Array.isArray).pop() || [], c: uloha.data.ciel, l: uloha.data.leto }),
  nahlad(x) {
    if (!celePole(x.v, 0, VECI_SN.length - 1, VECI_SN.length) || !celePole(x.c, 0, VECI_SN.length - 1, VECI_SN.length)) return '';
    const l = x.l === true;
    const sedi = !x.c.length || zorad(x.v).join() === zorad(x.c).join();
    return `<div class="nh-sn">${postavaSvg(x.v, l, 'nh-postava')}${sedi ? '' : `<span class="nh-m ok">${postavaSvg(x.c, l, 'nh-postava')}<b>✓</b></span>`}</div>`;
  },
};
