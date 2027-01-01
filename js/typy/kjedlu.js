// Typ úlohy: Čo patrí k jedlu. Najprv je povedané, čo sa bude podávať („Na obed bude:“ a zoznam), pod tým otázka a pod ňou príbory, taniere a poháre na výber.
// (na šírku je zoznam vľavo, otázka s vecami vpravo). Otázka stála do 1. 1. 2027 nad zoznamom a nad jediným jedlom visel nápis „Oslava“, o ktorom nebolo jasné, na čo tam je. Jedno jedlo je odvtedy celá veta: „Budeš jesť…“.
//
// Úrovne (riadkov na lístku, treba, na výber): 1 1, 1, 3  2 2, 2, 5  3 2, 3, 6  4 3, 4, 8  5 3, 5, 9  6 3, 4–5, 9 bez prezradenia počtu
//   7 4, 5–6, 9  8 4 a jedna zmena, 9  9 5 a jedna zmena, 9  10 4 a dve zmeny, 9. Viac vecí na výber by sa na telefón nezmestilo.
import { jazyk } from '../memo-ui.js';
import { karta, celePole, vyberViac } from '../karta.js';
import { menoVeci, platnaVec, vecObr } from '../data/stolovanie.js';

// Čísla vecí v data/stolovanie.js.
const VIDLICKA = 0, NOZ = 1, LYZICA = 2, LYZICKA = 3, DEZERTNA = 4, PLYTKY = 5, HLBOKY = 6, TANIERIK = 7, SALKA = 8, NA_VINO = 9, KRIGEL = 10, NA_VODU = 11, NA_SAMPANSKE = 12,
  KALISOK = 13, VYVRTKA = 14, LUSKACIK = 15, NABERACKA = 16, CAJNIK = 17;
const KUCHYNA = [29, 30, 31, 32]; // strúhadlo, valček, varecha, metlička: na stôl nikdy
const PONUKA = [...Array(18).keys(), ...KUCHYNA];

// Jedlá a nápoje. treba = bez čoho sa nezaobíde, hodi = hodí sa, ale nemusí byť (ponúkne sa až tam, kde sa nehovorí počet, a uzná sa s ním aj bez neho;
// vnuk 1. 1. 2027: „nie každý si dáva lyžičku ku káve“), mozno = dá sa o tom dohadovať (neponúkne sa nikdy, iba ak to treba k inému jedlu),
// laka = pomýli najľahšie, preto sa ponúka najskôr. Kde je viac názvov, líšia sa iba názvom. Poradie nemeniť.
// kratko = ako sa o ňom hovorí v zmene („Zmena: polievka nebude.“); bez neho sa jedlo nemení.
const J = (treba, hodi, mozno, laka, sk, cs, en, kratko = null) => ({ treba, hodi, mozno, laka, sk, cs, en, kratko });
export const JEDLA = {
  polievka: J([LYZICA, HLBOKY], [NABERACKA], [PLYTKY, TANIERIK, SALKA], [LYZICKA, VIDLICKA],
    ['hovädzí vývar', 'paradajková polievka', 'šošovicová polievka', 'hubová polievka', 'zeleninová polievka', 'fazuľová polievka'],
    ['hovězí vývar', 'rajská polévka', 'čočková polévka', 'houbová polévka', 'zeleninová polévka', 'fazolová polévka'],
    ['beef broth', 'tomato soup', 'lentil soup', 'mushroom soup', 'vegetable soup', 'bean soup'], { sk: 'polievka', cs: 'polévka', en: 'soup' }),
  misa: J([LYZICA, HLBOKY, NABERACKA], [], [PLYTKY, TANIERIK, SALKA], [LYZICKA, VIDLICKA],
    ['polievka v spoločnej mise'], ['polévka ve společné míse'], ['soup served from one big bowl'], { sk: 'polievka', cs: 'polévka', en: 'soup' }),
  hlavne: J([VIDLICKA, NOZ, PLYTKY], [], [HLBOKY], [LYZICA, DEZERTNA],
    ['vyprážaný rezeň so zemiakmi', 'hovädzí steak', 'pečené mäso s knedľou', 'kuracie prsia s ryžou', 'bravčová kotleta'],
    ['smažený řízek s bramborem', 'hovězí steak', 'pečené maso s knedlíkem', 'kuřecí prsa s rýží', 'vepřová kotleta'],
    ['breaded cutlet with potatoes', 'beef steak', 'roast meat with dumplings', 'chicken breast with rice', 'pork chop']),
  spagety: J([VIDLICKA], [LYZICA, HLBOKY], [NOZ, PLYTKY], [LYZICKA], ['špagety'], ['špagety'], ['spaghetti']),
  salat: J([VIDLICKA], [TANIERIK], [NOZ, LYZICA, PLYTKY, HLBOKY], [LYZICKA], ['zemiakový šalát', 'grécky šalát'], ['bramborový salát', 'řecký salát'], ['potato salad', 'Greek salad']),
  puding: J([LYZICKA], [TANIERIK], [NA_VODU], [LYZICA, DEZERTNA], ['vanilkový puding', 'čokoládový puding'], ['vanilkový pudink', 'čokoládový pudink'], ['vanilla pudding', 'chocolate pudding'], { sk: 'puding', cs: 'pudink', en: 'pudding' }),
  zmrzlina: J([LYZICKA], [TANIERIK], [NA_VODU], [LYZICA, DEZERTNA], ['vanilková zmrzlina v miske', 'jahodová zmrzlina v miske'], ['vanilková zmrzlina v misce', 'jahodová zmrzlina v misce'], ['vanilla ice cream in a bowl', 'strawberry ice cream in a bowl'], { sk: 'zmrzlina', cs: 'zmrzlina', en: 'ice cream' }),
  kornutok: J([], [], [TANIERIK], [LYZICKA], ['zmrzlina v kornútku'], ['zmrzlina v kornoutku'], ['ice cream in a cone']),
  torta: J([TANIERIK], [DEZERTNA, LYZICKA], [VIDLICKA, NOZ, PLYTKY], [HLBOKY], ['orechová torta', 'čokoládová torta', 'ovocná torta'], ['ořechový dort', 'čokoládový dort', 'ovocný dort'], ['walnut cake', 'chocolate cake', 'fruit cake'], { sk: 'torta', cs: 'dort', en: 'cake' }),
  vajce: J([KALISOK, LYZICKA], [TANIERIK], [NOZ, PLYTKY, LYZICA], [VIDLICKA], ['vajce na mäkko'], ['vejce na měkko'], ['soft-boiled egg'], { sk: 'vajce', cs: 'vejce', en: 'egg' }),
  prazenica: J([VIDLICKA], [PLYTKY, NOZ], [LYZICA, LYZICKA, TANIERIK], [DEZERTNA], ['praženica', 'praženica s cibuľkou'], ['míchaná vejce', 'míchaná vejce s cibulkou'], ['scrambled eggs', 'scrambled eggs with onion']),
  chlieb: J([NOZ], [TANIERIK], [PLYTKY, LYZICKA], [VIDLICKA], ['chlieb a maslo', 'rožky a maslo'], ['chléb a máslo', 'rohlíky a máslo'], ['bread and butter', 'rolls and butter']),
  jogurt: J([LYZICKA], [TANIERIK], [LYZICA], [VIDLICKA, DEZERTNA], ['jogurt s ovocím', 'biely jogurt s medom'], ['jogurt s ovocem', 'bílý jogurt s medem'], ['yoghurt with fruit', 'plain yoghurt with honey'], { sk: 'jogurt', cs: 'jogurt', en: 'yoghurt' }),
  chlebicky: J([], [TANIERIK], [PLYTKY, NOZ], [VIDLICKA], ['obložené chlebíčky'], ['obložené chlebíčky'], ['open sandwiches']),
  orechy: J([LUSKACIK], [TANIERIK], [NOZ], [LYZICKA], ['vlašské orechy v škrupine', 'lieskové orechy v škrupine'], ['vlašské ořechy ve skořápce', 'lískové ořechy ve skořápce'], ['walnuts in their shells', 'hazelnuts in their shells']),
  caj: J([SALKA], [LYZICKA, CAJNIK], [LYZICA, TANIERIK, NA_VODU], [KRIGEL, NA_VINO], ['čierny čaj s cukrom', 'mätový čaj s medom', 'šípkový čaj s medom'], ['černý čaj s cukrem', 'mátový čaj s medem', 'šípkový čaj s medem'], ['black tea with sugar', 'mint tea with honey', 'rosehip tea with honey'], { sk: 'čaj', cs: 'čaj', en: 'tea' }),
  kava: J([SALKA], [LYZICKA], [LYZICA, CAJNIK, TANIERIK, NA_VODU], [KRIGEL, NA_VINO], ['káva s cukrom', 'káva s mliekom a cukrom'], ['káva s cukrem', 'káva s mlékem a cukrem'], ['coffee with sugar', 'coffee with milk and sugar'], { sk: 'káva', cs: 'káva', en: 'coffee' }),
  vino: J([NA_VINO], [VYVRTKA], [NA_VODU], [NA_SAMPANSKE, KRIGEL], ['červené víno', 'biele víno', 'ružové víno'], ['červené víno', 'bílé víno', 'růžové víno'], ['red wine', 'white wine', 'rosé wine'], { sk: 'víno', cs: 'víno', en: 'wine' }),
  korok: J([NA_VINO, VYVRTKA], [], [NA_VODU], [NA_SAMPANSKE, LUSKACIK], ['neotvorená fľaša vína s korkom'], ['neotevřená láhev vína s korkem'], ['unopened wine with a cork'], { sk: 'víno', cs: 'víno', en: 'wine' }),
  pivo: J([KRIGEL], [], [NA_VODU], [NA_VINO, NA_SAMPANSKE], ['svetlé pivo', 'tmavé pivo'], ['světlé pivo', 'tmavé pivo'], ['lager', 'dark beer'], { sk: 'pivo', cs: 'pivo', en: 'beer' }),
  sampanske: J([NA_SAMPANSKE], [], [NA_VINO, NA_VODU, VYVRTKA], [KRIGEL], ['šampanské na prípitok'], ['šampaňské na přípitek'], ['champagne for a toast'], { sk: 'šampanské', cs: 'šampaňské', en: 'champagne' }),
  voda: J([NA_VODU], [], [LYZICKA, SALKA, NA_VINO, KRIGEL, NA_SAMPANSKE], [], ['minerálka', 'jablkový džús', 'malinovka', 'pomarančový džús'], ['minerálka', 'jablečný džus', 'malinovka', 'pomerančový džus'], ['mineral water', 'apple juice', 'lemonade', 'orange juice']),
};
const PITIE = ['caj', 'kava', 'vino', 'korok', 'pivo', 'sampanske', 'voda'];
/** „Budeš jesť …“: 4. pád, iba kde je iný ako názov na lístku. */
const koho = {
  sk: (m) => m.replace(/^(\S+)á zmrzlina/, '$1ú zmrzlinu').replace(/^(\S+)á torta/, '$1ú tortu').replace(/^praženica/, 'praženicu').replace(/^káva/, 'kávu').replace(/^(minerálk|malinovk)a$/, '$1u'),
  cs: (m) => m.replace(/^(\S+)á zmrzlina/, '$1ou zmrzlinu').replace(/^káva/, 'kávu').replace(/^(minerálk|malinovk)a$/, '$1u'),
  en: (m) => m,
};
// Kedy sa čo podáva (nadpis nad zoznamom jedál): z každého chodu najviac jedno. tazke = iba od úrovne 7, namiesto jedného z jedál v chode kam (netreba k nim nič, a predsa lákajú).
export const LISTKY = [
  { sk: 'Na raňajky bude:', cs: 'Ke snídani bude:', en: 'For breakfast:', chody: [['vajce', 'prazenica'], ['chlieb'], ['jogurt'], ['caj', 'kava'], ['voda']] },
  { sk: 'Na obed bude:', cs: 'K obědu bude:', en: 'For lunch:', chody: [['polievka', 'misa'], ['hlavne', 'spagety'], ['puding', 'zmrzlina', 'torta'], ['voda', 'pivo'], ['kava']], tazke: 'kornutok', kam: 2 },
  { sk: 'Na večeru s hosťami bude:', cs: 'K večeři s hosty bude:', en: 'For dinner with guests:', chody: [['polievka', 'misa'], ['hlavne'], ['zmrzlina', 'torta', 'puding'], ['orechy'], ['vino', 'korok', 'pivo'], ['kava', 'caj']], tazke: 'kornutok', kam: 2 },
  { sk: 'Na oslave bude:', cs: 'Na oslavě bude:', en: 'At the party:', chody: [['hlavne', 'salat'], ['torta'], ['orechy'], ['sampanske'], ['korok', 'pivo', 'vino', 'voda'], ['kava']], tazke: 'chlebicky', kam: 0 },
];
// [riadkov, treba od, do, na výber, povedať počet, zmien]
export const UROVNE = [[1, 1, 1, 3, true, 0], [2, 2, 2, 5, true, 0], [2, 3, 3, 6, true, 0], [3, 4, 4, 8, true, 0], [3, 5, 5, 9, true, 0], [3, 4, 5, 9, false, 0],
  [4, 5, 6, 9, false, 0], [4, 4, 6, 9, false, 1], [5, 5, 6, 9, false, 1], [4, 5, 6, 9, false, 2]];

const T = {
  sk: { jedno: (x, pit) => `Budeš ${pit ? 'piť' : 'jesť'} ${x}.`, treba: 'Čo k tomu potrebuješ?', otazka: 'Čo k tomu dáš na stôl?', vyber: (n) => `Vyber ${n} ${n === 1 ? 'vec' : n < 5 ? 'veci' : 'vecí'}.`, vsetko: 'Čo všetko k tomu dáš na stôl?', hotovo: 'Hotovo', este: 'Predstav si, že to máš pred sebou. Čo ti chýba?',
    nebude: (a) => `Zmena: ${a} nebude.`, namiesto: (a, b) => `Zmena: nie ${a}, ale ${b}.`,
    nap: 'Prejdi si zoznam po riadkoch.', pocet: (n) => `Naozaj treba ${n} ${n < 5 ? 'veci' : 'vecí'}.`, vys: 'Označené je všetko, čo treba.', aj: 'Môže byť aj' },
  cs: { jedno: (x, pit) => `Budeš ${pit ? 'pít' : 'jíst'} ${x}.`, treba: 'Co k tomu potřebuješ?', otazka: 'Co k tomu dáš na stůl?', vyber: (n) => `Vyber ${n} ${n === 1 ? 'věc' : n < 5 ? 'věci' : 'věcí'}.`, vsetko: 'Co všechno k tomu dáš na stůl?', hotovo: 'Hotovo', este: 'Představ si, že to máš před sebou. Co ti chybí?',
    nebude: (a) => `Změna: ${a} nebude.`, namiesto: (a, b) => `Změna: ne ${a}, ale ${b}.`,
    nap: 'Projdi si seznam po řádcích.', pocet: (n) => `Opravdu potřeba ${n < 5 ? 'jsou' : 'je'} ${n} ${n < 5 ? 'věci' : 'věcí'}.`, vys: 'Označené je všechno, co je potřeba.', aj: 'Může být i' },
  en: { jedno: (x, pit) => `You are going to ${pit ? 'drink' : 'eat'} ${x}.`, treba: 'What do you need for that?', otazka: 'What will you put on the table?', vyber: (n) => `Pick ${n} thing${n === 1 ? '' : 's'}.`, vsetko: 'Pick everything you need on the table.', hotovo: 'Done', este: 'Imagine it in front of you. What is missing?',
    nebude: (a) => `Change: no ${a}.`, namiesto: (a, b) => `Change: ${b} instead of ${a}.`,
    nap: 'Go through the list line by line.', pocet: (n) => `You really need ${n} things.`, vys: 'Everything needed is marked.', aj: 'Also fine' },
};

const bez = (a, b) => a.filter((x) => !b.includes(x));
const spoj = (pole) => [...new Set(pole.flat())];
const vzostupne = (p) => [...p].sort((a, b) => a - b);
/** Čo treba, a čo sa neponúkne, lebo by sa o tom dalo dohadovať. */
export const coTreba = (jedla) => vzostupne(spoj(jedla.map((x) => JEDLA[x].treba)));
export const coSaHodi = (jedla) => bez(spoj(jedla.map((x) => JEDLA[x].hodi)), coTreba(jedla));
export const coSporne = (jedla) => bez(spoj(jedla.map((x) => [...JEDLA[x].hodi, ...JEDLA[x].mozno])), coTreba(jedla));
const mena = (veci, j) => veci.map((i) => menoVeci(i, j)).join(', ');

/** Lístok na danú úroveň: [jedlá na lístku, zmeny [čo nebude, čo bude (alebo null)], jedlá, ktoré naozaj budú]. */
function zostavListok(rng, u) {
  const [riadkov, od, po, , , zmien] = UROVNE[u - 1];
  const L = rng.vyber(LISTKY);
  const chody = L.chody.map((ch, i) => (u >= 7 && i === L.kam ? [...ch, L.tazke] : ch));
  if (chody.length < riadkov) return null;
  const miesta = vzostupne(rng.zamiesaj([...chody.keys()]).slice(0, riadkov));
  const jedla = miesta.map((i) => rng.vyber(chody[i]));
  const zmeny = [], budu = [...jedla];
  for (const i of rng.zamiesaj([...jedla.keys()].filter((k) => JEDLA[jedla[k]].kratko)).slice(0, zmien)) {
    // prvá zmena niečo zruší, druhá vymení za iné z toho istého chodu
    const ine = zmeny.length ? chody[miesta[i]].filter((x) => JEDLA[x].kratko && !jedla.includes(x) && JEDLA[x].kratko.sk !== JEDLA[jedla[i]].kratko.sk && String(JEDLA[x].treba) !== String(JEDLA[jedla[i]].treba)) : [];
    if (zmeny.length && !ine.length) return null;
    const nove = ine.length ? rng.vyber(ine) : null;
    zmeny.push([jedla[i], nove]);
    budu[i] = nove;
  }
  const naozaj = budu.filter(Boolean), treba = coTreba(naozaj);
  if (zmeny.length < zmien || treba.length < od || treba.length > po) return null;
  // zmena musí naozaj niečo zmeniť a to, čo už netreba, musí byť v ponuke
  const uzNetreba = bez(bez(coTreba(jedla), treba), coSporne(naozaj));
  if (zmien && uzNetreba.length < zmien) return null;
  return { L, jedla, zmeny, naozaj, treba, uzNetreba };
}

export default {
  id: 'kjedlu',
  nazov: 'Čo patrí k jedlu',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const [, , , navyber, povedat] = UROVNE[u - 1];
    let x = null, zle = [], hodi = [];
    while (!x || zle.length < navyber - x.treba.length - hodi.length) {
      x = zostavListok(rng, u);
      if (!x) continue;
      const volne = rng.zamiesaj(bez(PONUKA, [...x.treba, ...coSporne(x.naozaj)]));
      const laka = spoj([x.uzNetreba, rng.zamiesaj(spoj(x.jedla.map((y) => JEDLA[y].laka)))]).filter((v) => volne.includes(v));
      const kuchyna = volne.filter((v) => KUCHYNA.includes(v)).slice(0, u <= 6 ? 1 : 0);
      // Kde sa nehovorí počet, je medzi vecami aj jedna či dve, ktoré sa iba hodia. Aspoň dve ostanú také, čo nepatria.
      hodi = povedat ? [] : rng.zamiesaj(coSaHodi(x.naozaj)).slice(0, Math.max(0, Math.min(rng.cislo(1, 2), navyber - x.treba.length - Math.max(2, x.uzNetreba.length))));
      const miest = navyber - x.treba.length - hodi.length;
      zle = spoj([laka.slice(0, Math.max(x.uzNetreba.length, miest - kuchyna.length)), kuchyna, laka, volne.filter((v) => !KUCHYNA.includes(v)), volne]).slice(0, miest);
    }
    const nazvy = {}; // to isté jedlo má v celej úlohe jeden názov
    for (const y of spoj([x.jedla, x.zmeny.map((z) => z[1])]).filter(Boolean)) nazvy[y] = JEDLA[y][j][rng.cislo(0, JEDLA[y][j].length - 1)];
    const riadky = x.jedla.map((y) => nazvy[y]);
    const zmeny = x.zmeny.map(([a, b]) => (b ? t.namiesto(JEDLA[a].kratko[j], nazvy[b]) : t.nebude(JEDLA[a].kratko[j])));
    const jedno = u === 1; // jediné jedlo netreba dávať do zoznamu, stačí veta
    const uvod = jedno ? t.jedno(koho[j](riadky[0]), PITIE.includes(x.jedla[0])) : x.L[j];
    const otazka = povedat ? `${jedno ? t.treba : t.otazka} ${t.vyber(x.treba.length)}` : t.vsetko;
    return {
      zadanie: `${uvod} ${jedno ? '' : `${riadky.join(', ')}. `}${zmeny.map((z) => `${z} `).join('')}${otazka}`,
      odpoved: x.treba.join(','),
      odpovedText: mena(x.treba, j),
      napoveda: jedno ? t.este : povedat ? t.nap : t.pocet(x.treba.length),
      vysvetlenie: hodi.length ? `${t.vys} ${t.aj}: ${mena(vzostupne(hodi), j)}.` : t.vys,
      data: { moznosti: rng.zamiesaj([...x.treba, ...hodi, ...zle]), spravne: x.treba, hodi, jedla: x.jedla, zmeny: x.zmeny, uvod, riadky, texty: zmeny, otazka, j },
    };
  },

  /** Všetko, čo treba, a nič, čo nepatrí. Čo sa iba hodí, môže byť aj nemusí. */
  over({ data: { spravne, hodi } }, vstup) { return Array.isArray(vstup) && vstup.length > 0 && spravne.every((v) => vstup.includes(v)) && vstup.every((v) => spravne.includes(v) || hodi.includes(v)); },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { moznosti, spravne, hodi, uvod, riadky, texty, otazka, j } = uloha.data, jedno = riadky.length === 1;
    const k = karta(kontajner, {
      popis: uvod, trieda: `t-kj${jedno ? ' kj-jedno' : ''}`,
      html: `${jedno ? '' : `<ul class="kj-listok${riadky.length + texty.length > 5 ? ' kj-dlhy' : ''}">${riadky.map((r) => `<li>${r}</li>`).join('')}${texty.map((z) => `<li class="kj-zmena">${z}</li>`).join('')}</ul>`}
        <p class="popis kj-otazka">${otazka.replace(/^(.+\?) (.+)$/, '<span>$1</span> <span>$2</span>')}</p>
        <div class="kj-volby kj-${moznosti.length}">${moznosti.map((i) => `<button type="button" class="kj-b" data-v="${i}" aria-pressed="false">${vecObr(i)}<span>${menoVeci(i, j)}</span></button>`).join('')}</div>`,
      hotovo: T[j].hotovo,
    });
    return vyberViac(k, '.kj-volby', '.kj-b', spravne, priOdpovedi, { pocet: jedno ? 1 : 0, hodi }); // pri jednej veci ďalšie ťuknutie výber zmení
  },

  popisOdpovede: (vstup, { data }) => mena(vzostupne(vstup), data.j),
  popisSpravnej: (uloha) => uloha.odpovedText,
  obrazok: ({ data }, vstupy) => ({ m: data.moznosti, ok: data.spravne, v: vstupy.filter(Array.isArray).pop() || [], ...(data.hodi.length ? { aj: data.hodi } : {}) }),
  nahlad(x) {
    if (!celePole(x.m, 0, 999, 12) || !x.m.every(platnaVec) || !celePole(x.ok, 0, 999, 12) || !celePole(x.v, 0, 999, 12) || (x.aj && !celePole(x.aj, 0, 999, 12))) return '';
    const stav = (i) => (x.ok.includes(i) || (x.v.includes(i) && x.aj?.includes(i)) ? 'ok' : x.v.includes(i) ? 'zle' : ''); // aj = iba sa hodí: bez značky, kým si to človek nevybral
    return `<div class="nh-volby nh-veci">${x.m.map((i) => `<span class="nh-m ${stav(i)}">${vecObr(i)}<b>${{ ok: '✓', zle: '✗', '': '' }[stav(i)]}</b></span>`).join('')}</div>`;
  },
};
