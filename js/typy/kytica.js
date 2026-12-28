// Typ úlohy: Kytica. Do vázy sa vkladajú kvety. Úroveň 1 je voľná, potom podľa zadania (aj s počítaním).
//
// Úrovne: 1 ľubovoľná (aspoň 3)  2 dva druhy  3 tri druhy  4 podľa vzoru  5 „o 1 viac“  6 polovica  7 dvakrát viac
//         8 spolu a o 2 viac  9 dvakrát toľko a o 1 viac  10 spolu, o 2 viac, toľko ako spolu
import { jazyk } from '../memo-ui.js';
import { poRade } from '../kolobeh.js';
import { karta, cele, celePole } from '../karta.js';
import { priTuknuti } from '../klavesnica.js';

const DRUHOV = 6; // 0 ruža 1 slnečnica 2 margarétka 3 tulipán 4 fialka 5 nezábudka
const MENA = {
  sk: [['ruža', 'ružu', 'ruže', 'ruží'], ['slnečnica', 'slnečnicu', 'slnečnice', 'slnečníc'], ['margarétka', 'margarétku', 'margarétky', 'margarétok'],
    ['tulipán', 'tulipán', 'tulipány', 'tulipánov'], ['fialka', 'fialku', 'fialky', 'fialiek'], ['nezábudka', 'nezábudku', 'nezábudky', 'nezábudiek']],
  cs: [['růže', 'růži', 'růže', 'růží'], ['slunečnice', 'slunečnici', 'slunečnice', 'slunečnic'], ['kopretina', 'kopretinu', 'kopretiny', 'kopretin'],
    ['tulipán', 'tulipán', 'tulipány', 'tulipánů'], ['fialka', 'fialku', 'fialky', 'fialek'], ['pomněnka', 'pomněnku', 'pomněnky', 'pomněnek']],
  en: [['rose', 'rose', 'roses', 'roses'], ['sunflower', 'sunflower', 'sunflowers', 'sunflowers'], ['daisy', 'daisy', 'daisies', 'daisies'],
    ['tulip', 'tulip', 'tulips', 'tulips'], ['violet', 'violet', 'violets', 'violets'], ['forget-me-not', 'forget-me-not', 'forget-me-nots', 'forget-me-nots']],
};
// „3 ruže“, „1 ružu“, „5 ruží“ (po „daj do vázy“)
const kus = (j, d, n, prvy = 1) => `${n} ${MENA[j][d][j === 'en' ? (n === 1 ? 1 : 2) : n === 1 ? prvy : n < 5 ? 2 : 3]}`;
const veci = (j, d) => MENA[j][d][j === 'en' ? 2 : 3]; // „ruží“ (po „viac ako“)
const mnozne = (j, d) => MENA[j][d][2];
const spojA = { sk: ' a ', cs: ' a ', en: ' and ' };
// `prvy`: 1 = „1 ružu“ (daj do vázy), 0 = „1 ruža“ (správne je)
const zoznam = (j, pocty, prvy = 1) => {
  const c = pocty.map((n, d) => (n ? kus(j, d, n, prvy) : null)).filter(Boolean);
  return c.length > 1 ? `${c.slice(0, -1).join(', ')}${spojA[j]}${c[c.length - 1]}` : c[0] || '';
};
// Úroveň 1 je vždy voľná, zakaždým s inou príležitosťou (inak by prišla stále tá istá úloha).
const NAMETY = {
  sk: ['podľa chuti', 'na nedeľný stôl', 'k narodeninám', 'ako z lúky', 'pre milú susedku', 'do kuchyne', 'na privítanie návštevy', 'k meninám', 'pre dobrú priateľku',
    'do predsiene', 'na poďakovanie', 'len tak, pre radosť'],
  cs: ['podle chuti', 'na nedělní stůl', 'k narozeninám', 'jako z louky', 'pro milou sousedku', 'do kuchyně', 'na uvítání návštěvy', 'ke svátku', 'pro dobrou přítelkyni',
    'do předsíně', 'na poděkování', 'jen tak, pro radost'],
  en: ['any way you like', 'for the Sunday table', 'for a birthday', 'like one from the meadow', 'for a kind neighbour', 'for the kitchen', 'to welcome visitors', 'for the window sill',
    'for a good friend', 'for the hallway', 'to say thank you', 'just for joy'],
};
const T = {
  sk: {
    volne: 'Poskladaj kyticu {n}: daj do vázy aspoň 3 kvety.', daj: 'Daj do vázy {z}.', vzor: 'Poskladaj rovnakú kyticu ako na obrázku.',
    viac: 'Daj do vázy {a} a o {r} {b} viac.', viacB: ['slnečnicu', 'slnečnice'], polovica: 'Daj do vázy spolu {n} kvetov: polovica budú {x}, ostatné {y}.',
    dvakrat: 'Daj do vázy spolu {n} kvetov: {x} je dvakrát viac ako {y}.', spolu: 'Daj do vázy spolu {n} kvetov: {a}, a {x} o {r} viac ako {y}.',
    toto: 'Daj do vázy {a}, {x} dvakrát toľko a {y} o 1 viac ako {a2}.', dokopy: 'Daj do vázy spolu {n} kvetov: {x} o 2 viac ako {y} a {z} toľko, koľko {x} a {y} dokopy.',
    hotovo: 'Hotovo', vybrat: 'Vybrať posledný', nap: 'Spočítaj si kvety, ktoré už sú vo váze.', mas: 'Vo váze máš: {z}.', vys: 'Správne je: {z}.', pekne: 'Pekná kytica!', prazdna: 'nič',
  },
  cs: {
    volne: 'Poskládej kytici {n}: dej do vázy aspoň 3 květiny.', daj: 'Dej do vázy {z}.', vzor: 'Poskládej stejnou kytici jako na obrázku.',
    viac: 'Dej do vázy {a} a o {r} {b} víc.', viacB: ['slunečnici', 'slunečnice'], polovica: 'Dej do vázy celkem {n} květin: polovina budou {x}, zbytek {y}.',
    dvakrat: 'Dej do vázy celkem {n} květin: {x} je dvakrát víc než {y}.', spolu: 'Dej do vázy celkem {n} květin: {a}, a {x} o {r} víc než {y}.',
    toto: 'Dej do vázy {a}, {x} dvakrát tolik a {y} o 1 víc než {a2}.', dokopy: 'Dej do vázy celkem {n} květin: {x} o 2 víc než {y} a {z} tolik, kolik {x} a {y} dohromady.',
    hotovo: 'Hotovo', vybrat: 'Vyndat poslední', nap: 'Spočítej si květiny, které už ve váze jsou.', mas: 'Ve váze máš: {z}.', vys: 'Správně je: {z}.', pekne: 'Pěkná kytice!', prazdna: 'nic',
  },
  en: {
    volne: 'Make a bouquet {n}: put at least 3 flowers in the vase.', daj: 'Put {z} in the vase.', vzor: 'Make the same bouquet as in the picture.',
    viac: 'Put {a} in the vase, and {r} more {b} than that.', viacB: ['sunflower', 'sunflowers'], polovica: 'Put {n} flowers in the vase: half of them {x}, the rest {y}.',
    dvakrat: 'Put {n} flowers in the vase: twice as many {x} as {y}.', spolu: 'Put {n} flowers in the vase: {a}, and {r} more {x} than {y}.',
    toto: 'Put in {a}, twice as many {x}, and 1 more {y} than {a2}.', dokopy: 'Put {n} flowers in the vase: 2 more {x} than {y}, and as many {z} as {x} and {y} together.',
    hotovo: 'Done', vybrat: 'Take the last one out', nap: 'Count the flowers that are already in the vase.', mas: 'In the vase: {z}.', vys: 'The answer: {z}.', pekne: 'A lovely bouquet!', prazdna: 'nothing',
  },
};

const HLAVY = [
  () => '<circle cx="30" cy="26" r="17" fill="#C0392B"/><path d="M30 14c8 2 12 7 11 13-2 7-10 9-15 6-4-3-4-9 0-11 3-2 8 0 7 3" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/>',
  () => `${Array.from({ length: 14 }, (_, i) => `<ellipse cx="30" cy="10" rx="4.5" ry="10" fill="#F2C14E" transform="rotate(${(i * 360) / 14} 30 26)"/>`).join('')}<circle cx="30" cy="26" r="9" fill="#6B4226"/>`,
  () => `${Array.from({ length: 10 }, (_, i) => `<ellipse cx="30" cy="12" rx="4" ry="9" fill="#fff" stroke="#8A8494" stroke-width="1" transform="rotate(${i * 36} 30 26)"/>`).join('')}<circle cx="30" cy="26" r="6.5" fill="#F2C14E"/>`,
  () => '<path d="M15 14c4 6 8 8 10 2 2-6 8-6 10 0 2 6 6 4 10-2 3 16-1 27-15 27s-18-11-15-27z" fill="#E8894A"/>',
  () => `${[0, 72, 144, 216, 288].map((u) => `<circle cx="30" cy="15" r="9" fill="#7D4BA8" transform="rotate(${u} 30 26)"/>`).join('')}<circle cx="30" cy="26" r="4.5" fill="#F2C14E"/>`,
  () => `${[0, 72, 144, 216, 288].map((u) => `<circle cx="30" cy="19" r="6.5" fill="#63A9E8" transform="rotate(${u} 30 26)"/>`).join('')}<circle cx="30" cy="26" r="3.6" fill="#F7D154" stroke="#fff" stroke-width="1.2"/>`,
];
const stonka = '<path d="M30 30v58" stroke="#3E7D46" stroke-width="4" fill="none"/><path d="M30 62c-12-2-16-10-16-16 12 0 16 8 16 16z" fill="#4E9E62"/>';
export const kvetSvg = (d, j = 'sk', trieda = 'kv') => `<svg class="t-svg ${trieda}" viewBox="0 0 60 92" role="img" aria-label="${MENA[j][d][0]}">${stonka}${HLAVY[d]()}</svg>`;

// Rady kvetov odzadu dopredu (výška hláv): do 3 kvetov jeden rad, do 12 dva, potom tri.
const RADY = [[52], [18, 60], [6, 46, 86]];
const HRDLO = 40; // stonky vchádzajú do vázy najviac takto ďaleko od stredu (hrdlo má polovicu šírky 52)
/** Kde je hlava každého kvetu a kde jeho stonka vchádza do vázy. Kvet pri pridávaní ďalších ostáva vo svojom rade. */
export function miestaVoVaze(n) {
  const vysky = RADY[n <= 3 ? 0 : n <= 12 ? 1 : 2], r = vysky.length;
  return Array.from({ length: n }, (_, i) => {
    const rad = i % r, vRade = Math.ceil((n - rad) / r), krok = Math.min(50, 240 / Math.max(1, vRade - 1));
    // rovnako dlhé rady by stáli presne nad sebou: každý je o kúsok posunutý
    const posun = n % r ? 0 : (rad - (r - 1) / 2) * Math.min(22, krok / 2);
    const x = Math.min(274, Math.max(26, 150 + (Math.floor(i / r) - (vRade - 1) / 2) * krok + posun));
    return { x, y: vysky[rad] + Math.abs(x - 150) * 0.06, dole: 150 + ((x - 150) / 135) * HRDLO, rad };
  });
}
// Farba vázy a jej hrdla: v každej úlohe iná (do náhľadu výsledku ide číslo, preto iba dopĺňať na konci).
const VAZY = [['#4A2C5A', '#3A2247'], ['#2B6CB0', '#1F5088'], ['#C2622F', '#9A4A20'], ['#1F7A80', '#155B60']];
/** Váza s kyticou: všetky stonky sa zbiehajú do hrdla. */
export function vazaSvg(kvety, trieda = 'kt-vaza', ktora = 0) {
  const [vaza, hrdlo] = VAZY[ktora] || VAZY[0];
  const miesta = miestaVoVaze(kvety.length).map((m, i) => ({ ...m, d: kvety[i] })).sort((a, b) => a.rad - b.rad);
  const stonky = miesta.map(({ x, y, dole }) => `<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${(dole + (x - dole) * 0.35).toFixed(1)} ${((y + 140) / 2).toFixed(1)} ${dole.toFixed(1)} 140"/>`);
  const hlavy = miesta.map(({ d, x, y }) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(((x - 150) / 150) * 18).toFixed(1)}) translate(-30 -26)">${HLAVY[d]()}</g>`);
  return `<svg class="t-svg ${trieda}" viewBox="0 -22 300 262" aria-hidden="true"><g stroke="#3E7D46" stroke-width="4" fill="none">${stonky.join('')}</g>${hlavy.join('')}
    <path d="M104 138h92l-12 88c-2 8-8 12-16 12h-36c-8 0-14-4-16-12z" fill="${vaza}"/><rect x="98" y="128" width="104" height="14" rx="7" fill="${hrdlo}"/>
    <path d="M118 160c14 10 50 10 64 0" stroke="#F7D154" stroke-width="4" fill="none"/></svg>`;
}

export default {
  id: 'kytica',
  nazov: 'Kytica',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const pocty = Array(DRUHOV).fill(0);
    let popis, vzor = null, volne = false;
    const [a, b, c] = rng.zamiesaj([0, 2, 3, 4, 5]); // slnečnica (1) pri „o 1 viac“ zvlášť
    const namet = poRade(rng, NAMETY[j], kontext);
    if (u === 1) { popis = t.volne.replace('{n}', namet); volne = true; }
    else if (u === 2) { const [x, y] = rng.zamiesaj([0, 1, 2, 3, 4, 5]); pocty[x] = rng.cislo(1, 3); pocty[y] = rng.cislo(1, 3); popis = t.daj.replace('{z}', zoznam(j, pocty)); }
    else if (u === 3) { for (const d of rng.zamiesaj([0, 1, 2, 3, 4, 5]).slice(0, 3)) pocty[d] = rng.cislo(1, 3); popis = t.daj.replace('{z}', zoznam(j, pocty)); }
    else if (u === 4) {
      for (const d of rng.zamiesaj([0, 1, 2, 3, 4, 5]).slice(0, 3)) pocty[d] = rng.cislo(1, 3);
      vzor = rng.zamiesaj(pocty.flatMap((n, d) => Array(n).fill(d)));
      popis = t.vzor;
    } else if (u === 5) {
      const x = rng.cislo(2, 4), r = rng.cislo(1, 2);
      pocty[a] = x; pocty[1] = x + r;
      popis = t.viac.replace('{a}', kus(j, a, x)).replace('{r}', r).replace('{b}', t.viacB[r === 1 ? 0 : 1]);
    } else if (u === 6) {
      const n = rng.cislo(3, 5) * 2;
      pocty[a] = n / 2; pocty[b] = n / 2;
      popis = t.polovica.replace('{n}', n).replace('{x}', mnozne(j, a)).replace('{y}', mnozne(j, b));
    } else if (u === 7) {
      const k = rng.cislo(2, 4);
      pocty[a] = 2 * k; pocty[b] = k;
      popis = t.dvakrat.replace('{n}', 3 * k).replace('{x}', veci(j, a)).replace('{y}', veci(j, b));
    } else if (u === 8) {
      const x = rng.cislo(3, 4), z = rng.cislo(1, 2), r = 2;
      pocty[a] = x; pocty[b] = z + r; pocty[c] = z;
      popis = t.spolu.replace('{n}', x + z + r + z).replace('{a}', kus(j, a, x)).replace('{x}', veci(j, b)).replace('{r}', r).replace('{y}', veci(j, c));
    } else if (u === 9) {
      const x = rng.cislo(2, 3);
      pocty[a] = x; pocty[b] = 2 * x; pocty[c] = x + 1;
      popis = t.toto.replace('{a}', kus(j, a, x)).replace('{x}', veci(j, b)).replace('{y}', j === 'en' ? MENA.en[c][0] : veci(j, c)).replace('{a2}', veci(j, a));
    } else {
      const y = rng.cislo(2, 3);
      pocty[a] = y + 2; pocty[b] = y; pocty[c] = 2 * y + 2;
      popis = t.dokopy.replace('{n}', 4 * y + 4).replaceAll('{x}', veci(j, a)).replaceAll('{y}', veci(j, b)).replace('{z}', veci(j, c));
    }
    // ponuka: druhy zo zadania a jeden navyše
    const potrebne = volne ? [0, 1, 2, 3, 4, 5] : pocty.map((n, d) => (n ? d : -1)).filter((d) => d >= 0);
    const ine = rng.zamiesaj([0, 1, 2, 3, 4, 5].filter((d) => !potrebne.includes(d))).slice(0, 1);
    const ponuka = rng.zamiesaj([...potrebne, ...ine]);
    return {
      zadanie: popis,
      odpoved: volne ? 'volne' : pocty.join(','),
      odpovedText: volne ? '' : zoznam(j, pocty, 0),
      napoveda: t.nap,
      vysvetlenie: volne ? t.pekne : t.vys.replace('{z}', zoznam(j, pocty, 0)),
      data: { ponuka, vzor, pocty: volne ? null : pocty, vaza: rng.cislo(0, VAZY.length - 1), j },
    };
  },

  over(uloha, vstup) {
    if (uloha.odpoved === 'volne') return vstup.length >= 3;
    const p = Array(DRUHOV).fill(0);
    vstup.forEach((d) => { p[d]++; });
    return p.join(',') === uloha.odpoved;
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { ponuka, vzor, vaza: ktora, j } = uloha.data;
    const t = T[j];
    const volne = uloha.odpoved === 'volne';
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: `t-kt${vzor ? ' so-vzorom' : ''}`,
      html: `<div class="kt-plocha">${vzor ? `<div class="kt-vzor">${vazaSvg(vzor, 'kt-maly', ktora)}</div>` : ''}<div class="kt-obr"></div></div>
        <div class="kt-ponuka">${ponuka.map((d) => `<button type="button" class="kt-kvet" data-d="${d}">${kvetSvg(d, j)}<span>${MENA[j][d][0]}</span></button>`).join('')}</div>
        <div class="t-pomoc"><button type="button" class="tl tl-druhotne kt-spat" disabled>${t.vybrat}</button></div>`,
      hotovo: t.hotovo,
    });
    const obr = k.$('.kt-obr'), spat = k.$('.kt-spat');
    const vaza = [];
    let zamknute = false;
    const kresli = () => {
      obr.innerHTML = vazaSvg(vaza, 'kt-vaza', ktora);
      obr.setAttribute('aria-label', t.mas.replace('{z}', popisVazy() || t.prazdna));
      spat.disabled = !vaza.length || zamknute;
      k.tlacidlo.disabled = zamknute || vaza.length < (volne ? 3 : 1);
    };
    const popisVazy = () => { const p = Array(DRUHOV).fill(0); vaza.forEach((d) => { p[d]++; }); return zoznam(j, p); };
    kresli();
    priTuknuti(k.$('.kt-ponuka'), '.kt-kvet', (e) => {
      const b = e.target.closest('.kt-kvet');
      if (!b || zamknute || vaza.length >= 18) return;
      vaza.push(Number(b.dataset.d));
      kresli();
    });
    priTuknuti(spat, 'button', () => { if (zamknute) return; vaza.pop(); kresli(); });
    k.tlacidlo.addEventListener('click', () => {
      if (zamknute) return;
      zamknute = true; kresli();
      priOdpovedi([...vaza]);
    });
    const hotove = () => { k.skryHotovo(); k.zhasni(spat.parentElement); k.$$('.kt-kvet').forEach((x) => { x.disabled = true; }); };
    return {
      napoveda(veta) {
        k.rada(veta, t.mas.replace('{z}', popisVazy() || t.prazdna)); // stačí povedať, čo je vo váze, zvyšok je v zadaní
        zamknute = false; kresli();
      },
      spravne(veta) { hotove(); k.dobre(volne ? t.pekne : veta); },
      ukazOdpoved(_t, vysvetlenie) {
        const p = uloha.odpoved.split(',').map(Number);
        vaza.length = 0; p.forEach((n, d) => { for (let i = 0; i < n; i++) vaza.push(d); });
        kresli(); hotove(); k.riesenie(vysvetlenie);
      },
    };
  },

  /** Najdlhšia rada, aká môže prísť po omyle (hlavny.js jej drží miesto): vo váze môže byť z každého druhu niečo. */
  rada({ data: { ponuka, pocty, j } }) {
    if (!pocty) return ''; // voľná kytica je vždy správna
    return T[j].mas.replace('{z}', zoznam(j, Array.from({ length: DRUHOV }, (_, d) => (ponuka.includes(d) ? 3 : 0))));
  },

  popisOdpovede(vstup, uloha) {
    const { j } = uloha.data;
    const p = Array(DRUHOV).fill(0);
    vstup.forEach((d) => { p[d]++; });
    return zoznam(j, p, 0) || T[j].prazdna;
  },
  popisSpravnej: (uloha) => uloha.odpovedText,
  obrazok: (uloha, vstupy) => ({ v: vstupy.filter(Array.isArray).pop() || [], z: uloha.data.vaza, volna: uloha.odpoved === 'volne' }),
  nahlad(x) {
    if (!celePole(x.v, 0, DRUHOV - 1, 18)) return '';
    return vazaSvg(x.v, 'nh-kt', cele(x.z, 0, VAZY.length - 1) ?? 0);
  },
};
