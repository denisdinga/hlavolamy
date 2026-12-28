// Typ úlohy: Obleč sa podľa počasia. Vyberie sa všetko, čo sa hodí (do dažďa, na svadbu, na túru…), potom Hotovo.
//
// Úrovne (správne + nesprávne): 1 1+2  2 2+2  3 2+3  4 3+3  5 3+4  6 3+4 bez prezradenia počtu  7 4+4  8 4+5
//   9 4+6  10 5+7
import { jazyk } from '../memo-ui.js';
import { podlaKola } from '../kolobeh.js';
import { karta, cele, celePole } from '../karta.js';
import { emoji, nazov, obr, platnyObrazok } from '../obrazky.js';
import { priTuknuti } from '../klavesnica.js';

const S = (e, sk, cs, en, dobre, zle) => ({ e, sk, cs, en, dobre, zle });
// Situácie (poradie nemeniť). Iba veci, o ktorých nie je spor: nejasné sa neponúkajú vôbec.
export const SITUACIE = [
  S('🌧️', 'Vonku prší. Čo si vezmeš so sebou?', 'Venku prší. Co si vezmeš s sebou?', 'It is raining. What will you take?',
    [35, 127, 100], [129, 130, 131, 105, 133]),
  S('❄️', 'Sneží a mrzne. Čo si oblečieš?', 'Sněží a mrzne. Co si oblečeš?', 'It is snowing and freezing. What will you wear?',
    [100, 103, 104, 127, 102], [130, 131, 105, 45, 91, 110, 118]),
  S('☀️', 'Je horúci slnečný deň. Čo si vezmeš?', 'Je horký slunečný den. Co si vezmeš?', 'It is a hot sunny day. What will you take?',
    [105, 129, 133, 134, 130], [103, 104, 100, 45, 91, 107, 108]),
  S('🏖️', 'Ideš sa kúpať k vode. Čo si zbalíš?', 'Jdeš se koupat k vodě. Co si sbalíš?', 'You are going swimming. What will you pack?',
    [131, 133, 105, 134, 129], [103, 104, 100, 45, 108, 91, 93]),
  S('⛰️', 'Ideš na túru do hôr. Čo si zbalíš?', 'Jdeš na túru do hor. Co si sbalíš?', 'You are going hiking. What will you pack?',
    [127, 128, 135, 134, 100], [101, 136, 131, 93, 91, 46, 39]),
  S('💒', 'Ideš na svadbu. Čo sa hodí?', 'Jdeš na svatbu. Co se hodí?', 'You are going to a wedding. What fits?',
    [101, 136, 137, 138, 44], [131, 130, 127, 45, 109, 108, 107]),
  S('🌱', 'Ideš pracovať do záhrady. Čo si vezmeš?', 'Jdeš pracovat na zahradu. Co si vezmeš?', 'You are going gardening. What will you take?',
    [103, 105, 127], [136, 101, 131, 91, 93, 40]),
  S('🛒', 'Ideš na nákup. Čo si vezmeš?', 'Jdeš na nákup. Co si vezmeš?', 'You are going shopping. What will you take?',
    [139, 140, 141], [131, 45, 93, 91, 108]),
  S('🎿', 'Ideš si zalyžovať. Čo si vezmeš?', 'Jdeš si zalyžovat. Co si vezmeš?', 'You are going skiing. What will you take?',
    [143, 103, 104, 100, 102], [130, 131, 105, 45, 91, 110, 93]), // 8
  S('🚲', 'Ideš na výlet na bicykli. Čo si vezmeš?', 'Jedeš na výlet na kole. Co si vezmeš?', 'You are going on a bike trip. What will you take?',
    [34, 132, 134, 128, 135], [110, 116, 93, 109, 92, 142, 39]),
  S('🛷', 'Ideš sa sánkovať. Čo si vezmeš?', 'Jdeš sáňkovat. Co si vezmeš?', 'You are going sledging. What will you take?',
    [142, 103, 104, 100, 127], [130, 131, 105, 92, 108, 112, 115]),
  S('🏡', 'Ideš opraviť plot. Čo si vezmeš?', 'Jdeš opravit plot. Co si vezmeš?', 'You are going to mend the fence. What will you take?',
    [45, 108, 106, 103], [131, 101, 137, 91, 93, 110, 144]),
  S('🍲', 'Ideš variť obed. Čo budeš potrebovať?', 'Jdeš vařit oběd. Co budeš potřebovat?', 'You are going to cook lunch. What will you need?',
    [110, 77, 7, 10], [45, 108, 131, 35, 91, 143, 116]),
  S('🎂', 'Ideš na narodeninovú oslavu. Čo sa hodí?', 'Jdeš na oslavu narozenin. Co se hodí?', 'You are going to a birthday party. What fits?',
    [138, 137, 159, 63], [45, 108, 107, 109, 110, 106, 118]), // 13
];
// [správnych, nesprávnych, povedať počet]
export const UROVNE = [[1, 2, true], [2, 2, true], [2, 3, true], [3, 3, true], [3, 4, true], [3, 4, false], [4, 4, false], [4, 5, false], [4, 6, false], [5, 7, false]];

const T = {
  sk: { vyber: (n) => `Vyber ${n} ${n === 1 ? 'vec' : n < 5 ? 'veci' : 'vecí'}.`, vsetko: 'Vyber všetko, čo sa hodí.', hotovo: 'Hotovo',
    nap: (n) => `${n === 1 ? 'Správna vec je len 1' : n < 5 ? `Správne veci sú ${n}` : `Správnych vecí je ${n}`}. Predstav si, že tam stojíš.`, vys: (s) => `Hodí sa: ${s}.` },
  cs: { vyber: (n) => `Vyber ${n} ${n === 1 ? 'věc' : n < 5 ? 'věci' : 'věcí'}.`, vsetko: 'Vyber všechno, co se hodí.', hotovo: 'Hotovo',
    nap: (n) => `${n === 1 ? 'Správná věc je jen 1' : n < 5 ? `Správné věci jsou ${n}` : `Správných věcí je ${n}`}. Představ si, že tam stojíš.`, vys: (s) => `Hodí se: ${s}.` },
  en: { vyber: (n) => `Pick ${n} thing${n === 1 ? '' : 's'}.`, vsetko: 'Pick everything that fits.', hotovo: 'Done',
    nap: (n) => `${n === 1 ? 'There is 1 right thing' : `There are ${n} right things`}. Imagine you are there.`, vys: (s) => `These fit: ${s}.` },
};

const veta = (s, j) => s.map((i) => `${emoji(i)} ${nazov(i, j)}`).join(', ');
const vzostupne = (p) => [...p].sort((a, b) => a - b);
const plocha = (moznosti, j, trieda, stav = () => '') => moznosti.map((i) => `<button type="button" class="pc-b ${trieda} ${stav(i)}" data-v="${i}" aria-pressed="false">${obr(i, j)}<span class="mp-meno">${nazov(i, j)}</span></button>`).join('');

export default {
  id: 'pocasie',
  nazov: 'Obleč sa podľa počasia',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const [dobrych, zlych, povedat] = UROVNE[u - 1];
    const vhodne = SITUACIE.map((_, i) => i).filter((i) => SITUACIE[i].dobre.length >= dobrych && SITUACIE[i].zle.length >= zlych);
    const s = podlaKola(vhodne, kontext);
    const x = SITUACIE[s];
    const spravne = rng.zamiesaj(x.dobre).slice(0, dobrych);
    const moznosti = rng.zamiesaj([...spravne, ...rng.zamiesaj(x.zle).slice(0, zlych)]);
    return {
      zadanie: `${x[j]} ${povedat ? t.vyber(dobrych) : t.vsetko}`,
      odpoved: vzostupne(spravne).join(','),
      odpovedText: veta(spravne, j),
      napoveda: t.nap(dobrych),
      vysvetlenie: t.vys(veta(spravne, j)),
      data: { s, moznosti, spravne: vzostupne(spravne), j },
    };
  },

  over(uloha, vstup) { return Array.isArray(vstup) && vzostupne(vstup).join(',') === uloha.odpoved; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { s, moznosti, spravne, j } = uloha.data;
    const t = T[j];
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: 't-pc',
      html: `<div class="pc-obr" role="presentation"><span class="t-emoji">${SITUACIE[s].e}</span></div><div class="pc-volby">${plocha(moznosti, j, '')}</div>`,
      hotovo: t.hotovo,
    });
    const tl = k.$$('.pc-b');
    const vybrane = new Set();
    let zamknute = false;
    const obnov = () => { k.tlacidlo.disabled = zamknute || !vybrane.size; };
    priTuknuti(k.$('.pc-volby'), '.pc-b', (e) => {
      const b = e.target.closest('.pc-b');
      if (!b || zamknute) return;
      const v = Number(b.dataset.v);
      if (vybrane.has(v)) vybrane.delete(v); else vybrane.add(v);
      b.classList.toggle('zvolena', vybrane.has(v));
      b.setAttribute('aria-pressed', String(vybrane.has(v)));
      obnov();
    });
    k.tlacidlo.addEventListener('click', () => {
      if (zamknute) return;
      zamknute = true; obnov();
      priOdpovedi([...vybrane]);
    });
    const hotove = () => { k.skryHotovo(); tl.forEach((b) => { b.disabled = true; b.classList.remove('zvolena'); }); };
    const oznac = () => tl.forEach((b) => { if (spravne.includes(Number(b.dataset.v))) b.classList.add('ok'); });
    return {
      napoveda(vetaN, text) { k.rada(vetaN, text); zamknute = false; obnov(); },
      spravne(vetaN) { hotove(); oznac(); k.dobre(vetaN); },
      ukazOdpoved(_t, vysvetlenie) { hotove(); oznac(); k.riesenie(vysvetlenie); },
    };
  },

  popisOdpovede: (vstup, uloha) => veta(vstup.filter(platnyObrazok), uloha.data.j),
  popisSpravnej: (uloha) => uloha.odpovedText,
  obrazok: (uloha, vstupy) => ({ s: uloha.data.s, m: uloha.data.moznosti, ok: uloha.data.spravne, v: vstupy.filter(Array.isArray).pop() || [], j: uloha.data.j }),
  nahlad(x) {
    if (cele(x.s, 0, SITUACIE.length - 1) === null || !celePole(x.m, 0, 999, 12) || !x.m.every(platnyObrazok) || !celePole(x.ok, 0, 999, 12) || !celePole(x.v, 0, 999, 12)) return '';
    const j = Object.hasOwn(T, x.j) ? x.j : 'sk';
    const stav = (i) => (x.ok.includes(i) ? 'ok' : x.v.includes(i) ? 'zle' : '');
    return `<div class="nh-pc"><span class="t-emoji">${SITUACIE[x.s].e}</span><div class="nh-volby">${x.m.map((i) => `<span class="nh-m ${stav(i)}">${obr(i, j)}<b>${{ ok: '✓', zle: '✗', '': '' }[stav(i)]}</b></span>`).join('')}</div></div>`;
  },
};
