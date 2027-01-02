// Typ úlohy: Triedenie do košíkov. Vec po veci sa ťukne na košík, kam patrí. Nedá sa pokaziť:
// po omyle sa vec nepresunie, po druhom sa správny košík zvýrazní.
//
// Koľko vecí patrí do ktorého košíka, sa žrebuje, nemusí to byť rovnako (rozdelenia).
//
// Úrovne (košíkov, vecí): 1 2, 4 veci z celkom iných skupín  2 2, 6  3 2, 6 z podobných skupín (ovocie / zelenina)
//   4 2, 8 podobných (domáce / divé zvieratá)  5 3, 9 z iných skupín  6 3, 9 podľa miestnosti
//   7 3, 9 podobných (vo vode / vo vzduchu / po zemi)  8 4, 12 z iných skupín  9 4, 12 podľa miestnosti alebo dve podobné  10 4, 12 podobných
// V jednej zostave smú byť iba skupiny, do ktorých sa žiadna vec nehodí dvakrát (loď je doprava aj vo vode): stráži to test.
import { jazyk } from '../memo-ui.js';
import { podlaKola } from '../kolobeh.js';
import { karta, cele } from '../karta.js';
import { emoji, nazov, obr, platnyObrazok } from '../obrazky.js';
import { priTuknuti } from '../klavesnica.js';

const OVOCIE = [0, 1, 2, 3, 4, 5, 6, 12, 13, 83, 84];
const ZELENINA = [7, 76, 77, 78, 79, 80, 81, 82];
const OBLECENIE = [43, 98, 99, 100, 101, 102, 103, 104];

// Skupiny (poradie nemeniť, ide do náhľadu): [sk, cs, en, veci]
export const SKUPINY = [
  ['Ovocie', 'Ovoce', 'Fruit', OVOCIE],
  ['Zelenina', 'Zelenina', 'Vegetables', ZELENINA],
  ['Zvieratá', 'Zvířata', 'Animals', [14, 15, 16, 17, 18, 20, 21, 24]],
  ['Doprava', 'Doprava', 'Vehicles', [34, 49, 51, 52, 94, 95, 96, 97]],
  ['Domáce zvieratá', 'Domácí zvířata', 'Farm and home animals', [16, 17, 18, 19, 20, 21, 22, 85]],
  ['Divé zvieratá', 'Divoká zvířata', 'Wild animals', [14, 15, 30, 86, 87, 88, 89, 90]],
  ['Do kuchyne', 'Do kuchyně', 'Kitchen', [110, 111, 112, 113]],
  ['Do kúpeľne', 'Do koupelny', 'Bathroom', [114, 115, 116, 117]],
  ['Do dielne', 'Do dílny', 'Workshop', [45, 106, 108, 109]],
  ['Oblečenie', 'Oblečení', 'Clothes', OBLECENIE],
  ['Vo vode', 'Ve vodě', 'In water', [24, 119, 120, 121, 122]],
  ['Vo vzduchu', 'Ve vzduchu', 'In the air', [28, 29, 123, 124, 125]],
  ['Po zemi', 'Po zemi', 'On land', [14, 16, 17, 20, 27, 126]],
  ['Hudba', 'Hudba', 'Music', [37, 48, 91, 92, 93]],
  ['Náradie', 'Nářadí', 'Tools', [45, 106, 107, 109]],
  ['Do skrine', 'Do skříně', 'Wardrobe', OBLECENIE],
  ['Do obývačky', 'Do obýváku', 'Living room', [145, 146, 147, 93]], // 16
  ['Sladkosti', 'Sladkosti', 'Cakes and sweets', [148, 149, 150, 151, 152]],
  ['Nápoje', 'Nápoje', 'Drinks', [153, 154, 155, 156]],
  ['Šport', 'Sport', 'Sports', [65, 66, 143, 144, 157]],
  ['Kvety', 'Květiny', 'Flowers', [60, 61, 62, 158]], // 20
];

// [zostavy košíkov (striedajú sa), vecí spolu]. Aspoň 10 na každej úrovni, aby sa tá istá nevrátila do 10 dní.
export const UROVNE = [
  [[[0, 2], [9, 3], [13, 17], [2, 20], [3, 0], [9, 13], [17, 2], [1, 3], [14, 0], [2, 9], [13, 20], [14, 17], [3, 2], [1, 9]], 4],
  [[[2, 3], [9, 14], [0, 13], [20, 9], [1, 2], [17, 3], [18, 9], [19, 0], [14, 20], [13, 1], [18, 3], [19, 2], [0, 9], [17, 14]], 6],
  [[[0, 1], [13, 14], [10, 11], [17, 18], [6, 7], [11, 12], [1, 20], [8, 16], [0, 17], [10, 12], [7, 15], [0, 20]], 6],
  [[[4, 5], [0, 1], [17, 18], [11, 12], [6, 16], [4, 10], [13, 14], [7, 8], [10, 11], [0, 17], [10, 12], [1, 20]], 8],
  [[[0, 2, 3], [9, 13, 20], [3, 1, 17], [14, 0, 9], [2, 13, 18], [20, 3, 9], [2, 14, 17], [1, 9, 13], [19, 0, 2], [3, 20, 14], [17, 9, 2], [13, 3, 0]], 9],
  [[[6, 7, 8], [7, 15, 16], [6, 8, 15], [7, 8, 16], [6, 15, 16], [7, 8, 15], [6, 7, 16], [8, 15, 16], [6, 7, 15], [6, 8, 16]], 9],
  [[[10, 11, 12], [0, 1, 17], [4, 10, 11], [1, 17, 18], [0, 1, 20], [0, 17, 18], [17, 18, 20], [0, 1, 18], [1, 17, 20], [0, 18, 20]], 9],
  [[[3, 13, 9, 14], [0, 2, 3, 9], [20, 14, 2, 17], [1, 9, 13, 3], [18, 3, 20, 2], [0, 13, 14, 9], [17, 2, 3, 1], [19, 0, 2, 14], [20, 9, 13, 3], [18, 14, 2, 9]], 12],
  [[[6, 7, 8, 15], [0, 1, 13, 14], [6, 7, 8, 16], [4, 5, 3, 9], [6, 7, 15, 16], [17, 18, 13, 14], [6, 8, 15, 16], [10, 11, 20, 14], [7, 8, 15, 16], [0, 1, 3, 9]], 12],
  [[[0, 1, 4, 5], [10, 11, 12, 17], [0, 1, 17, 18], [4, 5, 13, 14], [10, 11, 12, 1], [17, 18, 20, 0], [4, 5, 17, 18], [10, 11, 0, 1], [1, 17, 18, 20], [10, 12, 13, 14]], 12],
];

const JAZYK_I = { sk: 0, cs: 1, en: 2 };
const FARBY = ['#8F3A1F', '#1F5C38', '#1F4E86', '#57307A']; // biely nápis na nich má kontrast aspoň 7 : 1

const T = {
  sk: { popis: 'Roztrieď veci do košíkov. Ťukni na košík, kam vec patrí.', kam: 'Kam to patrí?', sem: 'Ťukni sem', nap: 'Pozri si názvy košíkov. Po dvoch omyloch sa správny košík zvýrazní.',
    vys: 'Všetko je v správnych košíkoch.', bezChyby: 'bez chyby', chyby: 'omylov: {n}', kosik: 'košík' },
  cs: { popis: 'Roztřiď věci do košíků. Ťukni na košík, kam věc patří.', kam: 'Kam to patří?', sem: 'Ťukni sem', nap: 'Podívej se na názvy košíků. Po dvou omylech se správný košík zvýrazní.',
    vys: 'Všechno je ve správných košících.', bezChyby: 'bez chyby', chyby: 'omylů: {n}', kosik: 'košík' },
  en: { popis: 'Sort the things into the baskets. Tap the basket where each one belongs.', kam: 'Where does it go?', sem: 'Tap here', nap: 'Look at the names of the baskets. After two slips the right one lights up.',
    vys: 'Everything is in the right basket.', bezChyby: 'no mistakes', chyby: 'slips: {n}', kosik: 'basket' },
};

/**
 * Všetky rozdelenia vecí do košíkov. Nemusí to byť rovnako (vnuk 2. 1. 2027): pri rovnakých počtoch sa posledné veci dajú dorátať bez
 * rozmýšľania. V každom košíku sú aspoň 2 veci (pri štyroch veciach aspoň 1) a nikdy viac než `najviac`: toľko, koľko má skupina,
 * pri štyroch košíkoch najviac 4, nech sa na telefóne zmestia do jedného riadka.
 */
export function rozdelenia(spolu, najviac) {
  const min = spolu >= 6 ? 2 : 1, von = [];
  const dalsi = (ostava, cast) => {
    const i = cast.length;
    if (i === najviac.length - 1) { if (ostava >= min && ostava <= najviac[i]) von.push([...cast, ostava]); return; }
    for (let n = min; n <= Math.min(najviac[i], ostava - min * (najviac.length - 1 - i)); n++) dalsi(ostava - n, [...cast, n]);
  };
  dalsi(spolu, []);
  return von;
}

const kosikHtml = (g, veci, j, i) => `<span class="tr-meno">${SKUPINY[g][JAZYK_I[j]]}</span>
  <span class="tr-veci">${veci.map((v) => `<span class="t-emoji" aria-label="${nazov(v, j)}">${emoji(v)}</span>`).join('') || `<span class="tr-sem">${T[j].sem}</span>`}</span>`;

export default {
  id: 'triedenie',
  nazov: 'Triedenie do košíkov',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const [zostavy, spolu] = UROVNE[u - 1];
    const skupiny = podlaKola(zostavy, kontext);
    const pouzite = new Set();
    const veci = [];
    rng.vyber(rozdelenia(spolu, skupiny.map((g) => Math.min(SKUPINY[g][3].length, skupiny.length === 4 ? 4 : 8)))).forEach((n, i) => {
      rng.zamiesaj(SKUPINY[skupiny[i]][3].filter((v) => !pouzite.has(v))).slice(0, n).forEach((v) => { pouzite.add(v); veci.push([v, i]); });
    });
    const poradie = rng.zamiesaj(veci);
    return {
      zadanie: t.popis,
      odpoved: poradie.map(([v, i]) => `${v}:${i}`).join(','),
      odpovedText: '',
      napoveda: t.nap,
      vysvetlenie: t.vys,
      data: { skupiny, veci: poradie, j },
    };
  },

  // bez „zlej odpovede“: vstup = [počet omylov]
  vysledok(vstup) { return vstup[0] <= 1 ? 'prvy' : 'druhy'; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { skupiny, veci, j } = uloha.data;
    const t = T[j];
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: 't-tr', veta: 'inde',
      html: `<div class="t-priebezne tr-teraz"><span class="tr-obr"></span><strong class="tr-nazov"></strong><p>${t.kam}</p></div>
        <div class="tr-kosiky tr-${skupiny.length}" style="--rady:${skupiny.length === 4 || veci.length <= 4 ? 1 : 2}">${skupiny.map((g, i) => `<button type="button" class="tr-kos" data-i="${i}" style="--f:${FARBY[i]}"></button>`).join('')}</div>`,
    });
    const tl = k.$$('.tr-kos'), teraz = k.$('.tr-teraz'), obrEl = k.$('.tr-obr');
    const vlozene = skupiny.map(() => []);
    let krok = 0, omylov = 0, naVec = 0, zamknute = false;
    const kresli = () => tl.forEach((b, i) => {
      b.innerHTML = kosikHtml(skupiny[i], vlozene[i], j, i);
      b.setAttribute('aria-label', `${t.kosik} ${SKUPINY[skupiny[i]][JAZYK_I[j]]}`);
    });
    const otazka = () => {
      const [v] = veci[krok];
      obrEl.innerHTML = obr(v, j);
      k.$('.tr-nazov').textContent = nazov(v, j);
    };
    // Vec do košíka preletí, nech vidno, čo ťuknutie urobilo. Percentá sú z veľkosti obrázka (platia pri každom zväčšení).
    const prilet = (kos, z) => {
      const vec = kos.querySelector('.tr-veci').lastElementChild;
      if (!vec.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const na = vec.getBoundingClientRect();
      const posun = [z.x + z.width / 2 - na.x - na.width / 2, z.y + z.height / 2 - na.y - na.height / 2];
      vec.animate([{ transform: `translate(${(100 * posun[0]) / na.width}%, ${(100 * posun[1]) / na.height}%) scale(${z.height / na.height})` }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
    };
    kresli(); otazka();
    priTuknuti(k.$('.tr-kosiky'), '.tr-kos', (e) => {
      const b = e.target.closest('.tr-kos');
      if (!b || zamknute) return;
      const i = Number(b.dataset.i);
      const [v, spravny] = veci[krok];
      if (i !== spravny) {
        omylov++; naVec++;
        b.classList.add('tr-zle');
        setTimeout(() => b.classList.remove('tr-zle'), 600);
        if (naVec >= 2) tl[spravny].classList.add('tr-rada');
        return;
      }
      tl.forEach((x) => x.classList.remove('tr-rada'));
      vlozene[i].push(v); naVec = 0; krok++;
      const odkial = obrEl.getBoundingClientRect();
      kresli(); prilet(b, odkial);
      if (krok < veci.length) { otazka(); return; }
      zamknute = true;
      k.vetaNamiesto(teraz);
      tl.forEach((x) => { x.disabled = true; });
      priOdpovedi([omylov]);
    });
    const sprava = (druh, veta) => k.sprava(druh, `<strong>${veta}</strong><br>${uloha.vysvetlenie}`);
    return {
      napoveda(veta, text) { k.rada(veta, text); },
      spravne(veta) { sprava('spravne', veta); },
      ukazOdpoved() { sprava('ukazana', ''); },
    };
  },

  popisOdpovede: (vstup, uloha) => (Number(vstup[0]) ? T[uloha.data.j].chyby.replace('{n}', vstup[0]) : T[uloha.data.j].bezChyby),
  popisSpravnej: () => '',
  obrazok: (uloha) => ({ g: uloha.data.skupiny, v: uloha.data.skupiny.map((_, i) => uloha.data.veci.filter((x) => x[1] === i).map((x) => x[0])), j: uloha.data.j }),
  nahlad(x) {
    if (!Array.isArray(x.g) || x.g.length < 2 || x.g.length > 4 || !x.g.every((g) => cele(g, 0, SKUPINY.length - 1) !== null)) return '';
    if (!Array.isArray(x.v) || x.v.length !== x.g.length || !x.v.every((p) => Array.isArray(p) && p.length <= 8 && p.every(platnyObrazok))) return '';
    const j = Object.hasOwn(T, x.j) ? x.j : 'sk';
    return `<div class="nh-tr">${x.g.map((g, i) => `<div class="nh-kos" style="--f:${FARBY[i]}">${kosikHtml(g, x.v[i], j, i)}</div>`).join('')}</div>`;
  },
};
