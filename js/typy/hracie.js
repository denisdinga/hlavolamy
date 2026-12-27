// Typ úlohy: Hracie kocky. Počíta sa iba to, čo na kockách vidno: kto nevie, ako je kocka postavená, nie je v nevýhode
// (testovanie 25. a 26. 12.: protiľahlé a skryté strany boli nejasné, preto sú preč).
//
// Úrovne: 1 dve kocky (výber)  2 tri (výber)  3 štyri (výber)  4 päť  5 koľko chýba do 20  6 iba párne zo šiestich: raz súčet bodiek, raz počet kociek
//         7 o koľko viac je vľavo  8 biele mínus červené  9 kôpka krát jedna kocka  10 kôpka krát kôpka
import { zobrazCiselnuUlohu, POLICKO } from '../klavesnica.js';
import { zobrazMriezku, jazyk } from '../memo-ui.js';
import { cele, celePole } from '../karta.js';

const BODKY = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
export const kockaSvg = (n, cervena = false) => `<svg class="t-svg hk" viewBox="0 0 66 66" role="img" aria-label="${n}">
  <rect x="3" y="3" width="60" height="60" rx="13" fill="${cervena ? '#B8322A' : '#fff'}" stroke="#2B1F33" stroke-width="3.5"/>
  ${BODKY[n].map((p) => `<circle cx="${15 + (p % 3) * 18}" cy="${15 + Math.floor(p / 3) * 18}" r="6.2" fill="${cervena ? '#fff' : '#2B1F33'}"/>`).join('')}</svg>`;
/** Kocky v rade. `kopka` = koľko ich je v ľavej kôpke (0 = bez kôpok), `cervene` = poradia červených kociek. */
const rad = (k, kopka = 0, cervene = []) => {
  const svg = k.map((n, i) => kockaSvg(n, cervene.includes(i)));
  return `<span class="hk-rad">${kopka ? `<span class="hk-kopka">${svg.slice(0, kopka).join('')}</span><span class="hk-kopka">${svg.slice(kopka).join('')}</span>` : svg.join('')}</span>`;
};

const T = {
  sk: {
    sucet: 'Koľko bodiek padlo spolu?', chyba: 'Koľko bodiek chýba do 20?', parne: 'Sčítaj bodky iba na kockách s párnym počtom bodiek.',
    pocet: 'Koľko kociek má párny počet bodiek?', napPocet: 'Teraz počítaj kocky, nie bodky. Párny počet je 2, 4 alebo 6.', vysPocet: (p) => `Párne: ${p.join(', ')}. Počet kociek: ${p.length}.`,
    viac: 'O koľko bodiek je vľavo viac ako vpravo?', bieleCervene: 'Sčítaj bodky na bielych kockách a odčítaj bodky na červených.',
    krat: 'Sčítaj bodky vľavo a výsledok vynásob počtom bodiek vpravo.', kratKopka: 'Sčítaj bodky v každej kôpke zvlášť a výsledky vynásob.',
    napSucet: 'Sčítaj bodky po dvoch kockách a výsledky potom spoj.', napChyba: 'Najprv spočítaj všetky bodky, potom dopočítaj do 20.',
    napParne: 'Párny počet je 2, 4 alebo 6. Sčítaj všetky bodky na týchto kockách.', napKopky: 'Najprv spočítaj bodky v každej kôpke zvlášť.', napFarby: 'Najprv spočítaj bodky na bielych, potom na červených.',
  },
  cs: {
    sucet: 'Kolik teček padlo dohromady?', chyba: 'Kolik teček chybí do 20?', parne: 'Sečti tečky jen na kostkách se sudým počtem teček.',
    pocet: 'Kolik kostek má sudý počet teček?', napPocet: 'Teď počítej kostky, ne tečky. Sudý počet je 2, 4 nebo 6.', vysPocet: (p) => `Sudé: ${p.join(', ')}. Počet kostek: ${p.length}.`,
    viac: 'O kolik teček je vlevo víc než vpravo?', bieleCervene: 'Sečti tečky na bílých kostkách a odečti tečky na červených.',
    krat: 'Sečti tečky vlevo a výsledek vynásob počtem teček vpravo.', kratKopka: 'Sečti tečky v každé hromádce zvlášť a výsledky vynásob.',
    napSucet: 'Sčítej tečky po dvou kostkách a výsledky pak spoj.', napChyba: 'Nejdřív spočítej všechny tečky, potom dopočítej do 20.',
    napParne: 'Sudý počet je 2, 4 nebo 6. Sečti všechny tečky na těchto kostkách.', napKopky: 'Nejdřív spočítej tečky v každé hromádce zvlášť.', napFarby: 'Nejdřív spočítej tečky na bílých, potom na červených.',
  },
  en: {
    sucet: 'How many dots are there altogether?', chyba: 'How many dots are missing to make 20?', parne: 'Add up the dots, but only on dice with an even number of dots.',
    pocet: 'How many dice have an even number of dots?', napPocet: 'This time count the dice, not the dots. Even means 2, 4 or 6.', vysPocet: (p) => `Even: ${p.join(', ')}. Number of dice: ${p.length}.`,
    viac: 'How many more dots are on the left than on the right?', bieleCervene: 'Add up the dots on the white dice, then take away the dots on the red ones.',
    krat: 'Add up the dots on the left and multiply by the number of dots on the right.', kratKopka: 'Add up the dots in each group on its own, then multiply the results.',
    napSucet: 'Add the dots two dice at a time, then join the results.', napChyba: 'Count all the dots first, then count on to 20.',
    napParne: 'Even means 2, 4 or 6. Add up all the dots on those dice.', napKopky: 'Count the dots in each group on its own first.', napFarby: 'Count the dots on the white dice first, then on the red ones.',
  },
};
const sucet = (k) => k.reduce((a, b) => a + b, 0);
const plus = (k) => (k.length > 1 ? `(${k.join(' + ')})` : String(k[0]));

export default {
  id: 'hracie',
  nazov: 'Hracie kocky',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const hod = (n, od = 1) => Array.from({ length: n }, () => rng.cislo(od, 6));
    let k, druh = 'sucet', popis = t.sucet, nap = t.napSucet, hodnota, vys, kopka = 0, cervene = [];
    if (u <= 4) {
      k = hod(u + 1); hodnota = sucet(k); vys = `${k.join(' + ')} = ${hodnota}`;
    } else if (u === 5) {
      k = hod(3); druh = 'chyba'; popis = t.chyba; nap = t.napChyba;
      hodnota = 20 - sucet(k); vys = `${k.join(' + ')} = ${sucet(k)}, 20 − ${sucet(k)} = ${hodnota}`;
    } else if (u === 6) {
      // Rovnaké kocky, dve otázky: súčet bodiek alebo počet kociek. Treba si prečítať, na čo sa pýta (vnuk, 27. 12.).
      const naPocet = rng.cislo(1, 2) === 1, parne = () => k.filter((x) => x % 2 === 0);
      const [od, po] = naPocet ? [2, 5] : [3, 4]; // je čo počítať aj čo vynechať
      do { k = hod(6); } while (parne().length < od || parne().length > po);
      const p = parne();
      if (naPocet) { druh = 'pocet'; popis = t.pocet; nap = t.napPocet; hodnota = p.length; vys = t.vysPocet(p); }
      else { druh = 'parne'; popis = t.parne; nap = t.napParne; hodnota = sucet(p); vys = `${p.join(' + ')} = ${hodnota}`; }
    } else if (u === 7) {
      do { k = hod(6); hodnota = sucet(k.slice(0, 3)) - sucet(k.slice(3)); } while (hodnota <= 0);
      druh = 'viac'; popis = t.viac; nap = t.napKopky; kopka = 3;
      vys = `${sucet(k.slice(0, 3))} − ${sucet(k.slice(3))} = ${hodnota}`;
    } else if (u === 8) {
      // štyri biele a dve červené pomiešané
      const biele = () => k.filter((_, i) => !cervene.includes(i));
      do { k = hod(6); cervene = rng.zamiesaj([0, 1, 2, 3, 4, 5]).slice(0, 2).sort(); hodnota = sucet(biele()) - sucet(cervene.map((i) => k[i])); } while (hodnota <= 0);
      druh = 'bieleCervene'; popis = t.bieleCervene; nap = t.napFarby;
      const c = cervene.map((i) => k[i]);
      vys = `${biele().join(' + ')} = ${sucet(biele())}, ${c.join(' + ')} = ${sucet(c)}, ${sucet(biele())} − ${sucet(c)} = ${hodnota}`;
    } else {
      // 9: tri kocky krát jedna, 10: dve kôpky po troch (vždy aspoň krát 3, nech je čo násobiť)
      kopka = 3; k = u === 9 ? [...hod(3), ...hod(1, 3)] : hod(6);
      druh = u === 9 ? 'krat' : 'kratKopka'; popis = t[druh]; nap = t.napKopky;
      const [a, b] = [k.slice(0, 3), k.slice(3)];
      hodnota = sucet(a) * sucet(b); vys = `${plus(a)} × ${plus(b)} = ${sucet(a)} × ${sucet(b)} = ${hodnota}`;
    }
    let moznosti = null;
    if (u <= 3) {
      const zle = rng.zamiesaj([-2, -1, 1, 2].map((d) => hodnota + d).filter((x) => x > 0)).slice(0, 2);
      moznosti = rng.zamiesaj([hodnota, ...zle]);
    }
    return {
      zadanie: popis,
      odpoved: moznosti ? moznosti.indexOf(hodnota) : hodnota,
      odpovedText: String(hodnota),
      napoveda: nap,
      vysvetlenie: vys,
      data: { k, druh, ...(kopka ? { kopka } : {}), ...(cervene.length ? { cervene } : {}), ...(moznosti ? { moznosti } : {}) },
    };
  },

  over(uloha, vstup) {
    return uloha.data.moznosti ? vstup === uloha.odpoved : Number(String(vstup).replace(/\s/g, '')) === uloha.odpoved;
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { k, kopka, cervene, moznosti } = uloha.data;
    const kocky = rad(k, kopka, cervene);
    if (moznosti) {
      return zobrazMriezku(kontajner, { popis: uloha.zadanie, zadanieHtml: kocky, bunky: moznosti.map(String), stlpce: 3, spravna: uloha.odpoved }, priOdpovedi);
    }
    return zobrazCiselnuUlohu(kontajner, { popis: uloha.zadanie, zadanieHtml: `${kocky}<span class="sp-odp">${POLICKO}</span>`, maxZnakov: 3 }, priOdpovedi);
  },

  obrazok: ({ data: { k, kopka, cervene } }) => ({ k, ...(kopka ? { p: kopka } : {}), ...(cervene ? { c: cervene } : {}) }),
  nahlad(u) {
    if (!celePole(u.k, 1, 6, 6) || !u.k.length) return '';
    const kopka = cele(u.p, 1, u.k.length - 1) ?? (u.v === true && u.k.length === 6 ? 3 : 0); // `v` majú výsledky spred 26. 12.
    return rad(u.k, kopka, celePole(u.c, 0, 5, 6) ? u.c : []);
  },
};
