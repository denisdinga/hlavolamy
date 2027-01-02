// Typ úlohy: Kto kde sedí. Ľudia sa posadia na stoličky tak, aby platila každá veta. Ťukne sa na stoličku (meno, ktoré je na rade, je už
// vybrané, dá sa ťuknúť aj na iné) a ťuknutie na sediaceho ho zase zdvihne. Uzná sa každé rozsadenie, pri ktorom platia všetky vety.
//
// Úrovne: 1 traja v rade, dve priame vety  2 traja v rade, „vedľa“ alebo „medzi“  3 štyria okolo stola
//   4 šiesti okolo stola, dvaja už sedia  5 štyria v rade  6 štyria v rade, dve vety „nesedí“  7 piati v rade  8 šiesti okolo stola, jeden už sedí
//   9 piati v rade, dve vety „nesedí“  10 šiesti okolo stola, 5 až 6 viet, z nich dve „nesedí“
import { jazyk } from '../memo-ui.js';
import { karta, celePole, esc } from '../karta.js';

// [kto, vedľa koho, oproti komu, medzi kým]. Angličtina neskloňuje. Mená sú krátke, zmestia sa aj na päť stoličiek vedľa seba na telefóne.
const RODINA = {
  sk: [['mama', 'mamy', 'mame', 'mamou'], ['otec', 'otca', 'otcovi', 'otcom'], ['babka', 'babky', 'babke', 'babkou'], ['dedko', 'dedka', 'dedkovi', 'dedkom'], ['teta', 'tety', 'tete', 'tetou'], ['strýko', 'strýka', 'strýkovi', 'strýkom']],
  cs: [['máma', 'mámy', 'mámě', 'mámou'], ['táta', 'táty', 'tátovi', 'tátou'], ['babička', 'babičky', 'babičce', 'babičkou'], ['děda', 'dědy', 'dědovi', 'dědou'], ['teta', 'tety', 'tetě', 'tetou'], ['strýc', 'strýce', 'strýci', 'strýcem']],
  en: [['Mum'], ['Dad'], ['Grandma'], ['Grandpa'], ['Aunt Sue'], ['Uncle Bob']],
};
const MENA = {
  sk: [['Eva', 'Evy', 'Eve', 'Evou'], ['Anna', 'Anny', 'Anne', 'Annou'], ['Mária', 'Márie', 'Márii', 'Máriou'], ['Viera', 'Viery', 'Viere', 'Vierou'], ['Oľga', 'Oľgy', 'Oľge', 'Oľgou'],
    ['Ján', 'Jána', 'Jánovi', 'Jánom'], ['Peter', 'Petra', 'Petrovi', 'Petrom'], ['Karol', 'Karola', 'Karolovi', 'Karolom'], ['Adam', 'Adama', 'Adamovi', 'Adamom'], ['Ivan', 'Ivana', 'Ivanovi', 'Ivanom']],
  cs: [['Eva', 'Evy', 'Evě', 'Evou'], ['Anna', 'Anny', 'Anně', 'Annou'], ['Marie', 'Marie', 'Marii', 'Marií'], ['Věra', 'Věry', 'Věře', 'Věrou'], ['Olga', 'Olgy', 'Olze', 'Olgou'],
    ['Jan', 'Jana', 'Janovi', 'Janem'], ['Petr', 'Petra', 'Petrovi', 'Petrem'], ['Karel', 'Karla', 'Karlovi', 'Karlem'], ['Adam', 'Adama', 'Adamovi', 'Adamem'], ['Ivan', 'Ivana', 'Ivanovi', 'Ivanem']],
  en: [['Eve'], ['Anna'], ['Mary'], ['Vera'], ['Kate'], ['John'], ['Peter'], ['Tom'], ['Paul'], ['Ian']],
};
const osoby = (u, j) => (u <= 2 ? RODINA : MENA)[j];
const pad = (o, p) => o[p] ?? o[0];

// Vety: číslo druhu ide do náhľadu v appke rodiny, preto iba dopĺňať na konci. [slová, platí(miesta ľudí z vety, stôl)]
const riadok = (p, s) => Math.floor(p / s.c);
const spolu = (a, b, s) => riadok(a, s) === riadok(b, s);
const vedla = (a, b, s) => spolu(a, b, s) && Math.abs(a - b) === 1;
const oproti = (a, b, s) => a !== b && a % s.c === b % s.c;
const kraj = (a, s) => a % s.c === 0 || a % s.c === s.c - 1;
export const PLATI = [
  /* 0 úplne vľavo */ (s, a) => a === 0,
  /* 1 úplne vpravo */ (s, a) => a === s.c - 1,
  /* 2 v strede */ (s, a) => s.c % 2 === 1 && a % s.c === (s.c - 1) / 2,
  /* 3 na kraji */ (s, a) => kraj(a, s),
  /* 4 vedľa */ (s, a, b) => vedla(a, b, s),
  /* 5 oproti */ (s, a, b) => oproti(a, b, s),
  /* 6 medzi: nemusia byť hneď vedľa neho */ (s, a, b, c) => spolu(a, b, s) && spolu(a, c, s) && (a - b) * (a - c) < 0,
  /* 7 jeden človek medzi nimi */ (s, a, b) => spolu(a, b, s) && Math.abs(a - b) === 2,
  /* 8 nie na kraji */ (s, a) => !kraj(a, s),
  /* 9 nie vedľa */ (s, a, b) => !vedla(a, b, s),
  /* 10 nie oproti */ (s, a, b) => !oproti(a, b, s),
];
const VETY = {
  sk: ['{0} sedí úplne vľavo.', '{0} sedí úplne vpravo.', '{0} sedí v strede.', '{0} sedí na kraji.', '{0} sedí vedľa {1:1}.', '{0} sedí oproti {1:2}.', '{0} sedí medzi {1:3} a {2:3}.',
    'Medzi {0:3} a {1:3} sedí jeden človek.', '{0} nesedí na kraji.', '{0} nesedí vedľa {1:1}.', '{0} nesedí oproti {1:2}.'],
  cs: ['{0} sedí úplně vlevo.', '{0} sedí úplně vpravo.', '{0} sedí uprostřed.', '{0} sedí na kraji.', '{0} sedí vedle {1:1}.', '{0} sedí naproti {1:2}.', '{0} sedí mezi {1:3} a {2:3}.',
    'Mezi {0:3} a {1:3} sedí jeden člověk.', '{0} nesedí na kraji.', '{0} nesedí vedle {1:1}.', '{0} nesedí naproti {1:2}.'],
  en: ['{0} sits at the far left.', '{0} sits at the far right.', '{0} sits in the middle.', '{0} sits at one end.', '{0} sits next to {1}.', '{0} sits opposite {1}.', '{0} sits between {1} and {2}.',
    'One person sits between {0} and {1}.', '{0} does not sit at either end.', '{0} does not sit next to {1}.', '{0} does not sit opposite {1}.'],
};
const velke = (t) => t[0].toUpperCase() + t.slice(1);
export const veta = ([druh, ...kto], ludia, j) => velke(VETY[j][druh].replace(/\{(\d)(?::(\d))?\}/g, (_, i, p) => pad(ludia[kto[i]], Number(p || 0))));

// Úroveň: r radov po c stoličiek, s = koľkí už sedia, druhy viet, viet [od, do], najviac priamych, aspoň „nesedí“. Poradie je podľa toho, koľko
// možností treba v priemere vyskúšať (stráži memo/testy/stolovanie.mjs).
const PRIAME = [0, 1, 2];
export const UROVNE = [
  { r: 1, c: 3, s: 0, druhy: PRIAME, viet: [2, 2], priamych: 2, nie: 0 },
  { r: 1, c: 3, s: 0, druhy: [...PRIAME, 4, 6], viet: [2, 2], priamych: 1, nie: 0 },
  { r: 2, c: 2, s: 0, druhy: [4, 5], viet: [2, 2], priamych: 0, nie: 0 },
  { r: 2, c: 3, s: 2, druhy: [2, 4, 5, 6], viet: [3, 3], priamych: 1, nie: 0 },
  { r: 1, c: 4, s: 0, druhy: [0, 1, 4, 6, 7], viet: [3, 3], priamych: 1, nie: 0 },
  { r: 1, c: 4, s: 0, druhy: [0, 1, 3, 4, 6, 7, 8, 9], viet: [3, 4], priamych: 1, nie: 2 },
  { r: 1, c: 5, s: 0, druhy: [...PRIAME, 3, 4, 6, 7], viet: [4, 4], priamych: 1, nie: 0 },
  { r: 2, c: 3, s: 1, druhy: [2, 4, 5, 6, 9, 10], viet: [4, 5], priamych: 1, nie: 1 },
  { r: 1, c: 5, s: 0, druhy: [...PRIAME, 3, 4, 6, 7, 8, 9], viet: [4, 5], priamych: 1, nie: 2 },
  { r: 2, c: 3, s: 0, druhy: [2, 4, 5, 6, 9, 10], viet: [5, 6], priamych: 1, nie: 2 },
];
const NIE = [8, 9, 10];

const rozsah = (n) => Array.from({ length: n }, (_, i) => i);
const permutacie = (p) => (p.length < 2 ? [p] : p.flatMap((x, i) => permutacie([...p.slice(0, i), ...p.slice(i + 1)]).map((z) => [x, ...z])));
/** Platí veta pri rozsadení `kde` (kde[človek] = stolička)? */
export const platiVeta = ([druh, ...kto], kde, s) => PLATI[druh](s, ...kto.map((o) => kde[o]));

function vsetkyVety(kde, s, druhy) {
  const n = kde.length, vety = [];
  const pridaj = (v) => { if (druhy.includes(v[0]) && platiVeta(v, kde, s)) vety.push(v); };
  for (const a of rozsah(n)) {
    for (const d of [0, 1, 2, 3, 8]) pridaj([d, a]);
    for (const b of rozsah(n)) if (a !== b) {
      for (const d of [4, 5, 7, 9, 10]) pridaj([d, a, b]);
      // „medzi“ iba keď sedí hneď medzi nimi, aby sa o vete nedalo pochybovať
      for (const c of rozsah(n)) if (b < c && a !== c && vedla(kde[a], kde[b], s) && vedla(kde[a], kde[c], s)) pridaj([6, a, b, c]);
    }
  }
  return vety;
}

const rozsadenia = new Map(); // počet ľudí → všetky poradia (720 pri šiestich), aby sa neskladali znova

/** Vety, ktoré určia práve jedno rozsadenie (okolo stola bez sediacich štyri, lebo sa dá otočiť), a každá z nich je potrebná. */
function vyberViet(rng, kde, sedia, L) {
  const n = kde.length, s = { c: L.c };
  if (!rozsadenia.has(n)) rozsadenia.set(n, permutacie(rozsah(n)));
  const vsetky = rozsadenia.get(n).filter((x) => sedia.every((o) => x[o] === kde[o]));
  const ciel = L.r === 2 && !L.s ? 4 : 1;
  const ponuka = rng.zamiesaj(vsetkyVety(kde, s, L.druhy).filter((v) => !v.slice(1).every((o) => sedia.includes(o))));
  const nie = ponuka.filter((v) => NIE.includes(v[0])), ano = ponuka.filter((v) => !NIE.includes(v[0]));
  const vety = [];
  let zatial = vsetky;
  const pridaj = (v) => { // každá ďalšia veta musí niečo vylúčiť
    if (PRIAME.includes(v[0]) && vety.filter((x) => PRIAME.includes(x[0])).length >= L.priamych) return;
    if (vety.some((x) => dvakrat(x, v) || dvakrat(v, x))) return;
    const dalej = zatial.filter((x) => platiVeta(v, x, s));
    if (dalej.length < zatial.length) { vety.push(v); zatial = dalej; }
  };
  // Najprv toľko priamych viet, aby ešte nestačili, zvyšok rozhodnú vety „nesedí“ (inak by boli skoro vždy zbytočné).
  const [od, po] = L.viet, kladnych = L.nie ? od - L.nie : po;
  for (const v of ano) if (zatial.length > ciel && vety.length < kladnych) pridaj(v);
  for (const v of nie) if (zatial.length > ciel && vety.length < po) pridaj(v);
  if (zatial.length !== ciel || vety.length < od) return null;
  for (const v of [...vety].reverse()) { // zbytočné vety preč
    const bez = vety.filter((x) => x !== v);
    if (vsetky.filter((x) => bez.every((w) => platiVeta(w, x, s))).length === ciel) vety.splice(vety.indexOf(v), 1);
  }
  return vety.length >= od && vety.length <= po && vety.filter((v) => NIE.includes(v[0])).length >= L.nie ? vety : null;
}
// „Anna sedí medzi Tomášom a Oľgou“ a „medzi Tomášom a Oľgou sedí jeden človek“ hovoria človeku to isté.
const dvakrat = (a, b) => a[0] === 6 && b[0] === 7 && [a[2], a[3]].every((o) => b.slice(1).includes(o));

const T = {
  sk: { popis: 'Potiahni mená na stoličky tak, aby platila každá veta.', kto: 'Kam si sadne {x}?', sem: 'Ťukni sem', strany: ['vľavo', 'vpravo'], vsetci: 'Všetci sedia. Ťukni na Hotovo.', hotovo: 'Hotovo', nap: 'Zvýraznená veta ešte neplatí.', vys: 'Takto platí každá veta.',
    volna: 'stolička {k}, voľná', sedi: 'stolička {k}: {x}', stol: 'stôl' },
  cs: { popis: 'Přetáhni jména na židle tak, aby platila každá věta.', kto: 'Kam si sedne {x}?', sem: 'Ťukni sem', strany: ['vlevo', 'vpravo'], vsetci: 'Všichni sedí. Ťukni na Hotovo.', hotovo: 'Hotovo', nap: 'Zvýrazněná věta ještě neplatí.', vys: 'Takhle platí každá věta.',
    volna: 'židle {k}, volná', sedi: 'židle {k}: {x}', stol: 'stůl' },
  en: { popis: 'Drag the names onto the chairs so that every sentence is true.', kto: 'Where does {x} sit?', sem: 'Tap here', strany: ['left', 'right'], vsetci: 'Everyone is seated. Tap Done.', hotovo: 'Done', nap: 'The highlighted sentence is not true yet.', vys: 'Now every sentence is true.',
    volna: 'chair {k}, free', sedi: 'chair {k}: {x}', stol: 'table' },
};

export default {
  id: 'sedenie',
  nazov: 'Kto kde sedí',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j], L = UROVNE[u - 1], n = L.r * L.c;
    const zoznam = osoby(u, j);
    let ludia, kde, sedia, vety = null;
    for (let i = 0; !vety; i++) { // keby prísna úroveň nevyšla ani na 300 pokusov, stačí aj iný počet viet
      ludia = rng.zamiesaj(rozsah(zoznam.length)).slice(0, n);
      kde = rng.zamiesaj(rozsah(n));
      sedia = rng.zamiesaj(rozsah(n)).slice(0, L.s);
      if (kde.every((p, o) => p === o)) continue; // mená v ponuke nesmú byť rovno v správnom poradí
      vety = vyberViet(rng, kde, sedia, i < 300 ? L : { ...L, viet: [1, 6], nie: 0 });
    }
    // Na ľahkých úrovniach ide priama veta prvá, vyššie sú poprehadzované.
    vety = u <= 3 ? [...vety].sort((a, b) => a[0] - b[0]) : rng.zamiesaj(vety);
    const mena = ludia.map((i) => zoznam[i]);
    return {
      zadanie: t.popis,
      odpoved: kde.join(','),
      odpovedText: '',
      napoveda: t.nap,
      vysvetlenie: t.vys,
      data: { u, r: L.r, c: L.c, ludia, kde, sedia, vety, texty: vety.map((v) => veta(v, mena, j)), j },
    };
  },

  /** vstup[človek] = stolička. Správne je každé rozsadenie, pri ktorom platia všetky vety. */
  over({ data }, vstup) {
    return Array.isArray(vstup) && vstup.length === data.kde.length && new Set(vstup).size === vstup.length && vstup.every((p) => Number.isInteger(p) && p >= 0 && p < vstup.length)
      && data.sedia.every((o) => vstup[o] === data.kde[o]) && data.vety.every((v) => platiVeta(v, vstup, data));
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { u, r, c, ludia, kde, sedia, vety, texty, j } = uloha.data;
    const t = T[j], meno = (o) => velke(osoby(u, j)[ludia[o]][0]), n = kde.length;
    const naMieste = Array(n).fill(-1); // stolička → človek
    sedia.forEach((o) => { naMieste[kde[o]] = o; });
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: r === 2 ? 't-se se-dva' : 't-se',
      html: `<div class="se-vety" role="list">${texty.map((v) => `<p role="listitem">${esc(v)}</p>`).join('')}</div>
        <div class="se-sadanie t-priebezne" style="--c:${c}"><div class="se-kto"><p aria-live="polite"></p><div class="se-mena">${rozsah(n).filter((o) => !sedia.includes(o)).map((o) => `<button type="button" class="se-meno" data-o="${o}">${esc(meno(o))}</button>`).join('')}</div></div>
        <div class="se-miesta ${r === 2 ? 'se-okolo' : 'se-vrade'}" style="--c:${c}">${rozsah(n).map((p) => `${r === 2 && p === c ? `<div class="se-stol" aria-hidden="true">${t.stol}</div>` : ''}<button type="button" class="se-m" data-m="${p}"></button>`).join('')}${r === 1 ? `<div class="se-strany" aria-hidden="true"><span>${t.strany[0]}</span><span>${t.strany[1]}</span></div>` : ''}</div></div>`,
      hotovo: t.hotovo,
    });
    const chipy = k.$$('.se-meno'), stolicky = k.$$('.se-m'), riadky = k.$$('.se-vety p');
    let vybrany = null, zamknute = false, naposledy = { m: -1, kedy: 0 }, tah = null;
    const caka = () => chipy.map((b) => Number(b.dataset.o)).filter((o) => !naMieste.includes(o));
    const kresli = () => {
      const zvysok = caka();
      if (!zvysok.includes(vybrany)) vybrany = zvysok[0] ?? null;
      chipy.forEach((b) => {
        const o = Number(b.dataset.o);
        b.classList.toggle('zhasnute', !zvysok.includes(o));
        b.disabled = zamknute || !zvysok.includes(o);
        b.classList.toggle('se-vybrany', o === vybrany);
        b.setAttribute('aria-pressed', String(o === vybrany));
      });
      stolicky.forEach((b, p) => {
        const o = naMieste[p];
        b.innerHTML = o < 0 ? t.sem : `<span>${esc(meno(o))}</span>`;
        b.classList.toggle('se-plna', o >= 0);
        b.classList.toggle('se-pevna', sedia.includes(o));
        b.disabled = zamknute || sedia.includes(o);
        b.setAttribute('aria-label', (o < 0 ? t.volna : t.sedi.replace('{x}', meno(o))).replace('{k}', p + 1));
      });
      k.$('.se-kto p').textContent = vybrany === null ? t.vsetci : t.kto.replace('{x}', osoby(u, j)[ludia[vybrany]][0]);
      k.tlacidlo.disabled = zamknute || zvysok.length > 0;
    };
    const hotove = (rozsadenie) => {
      zamknute = true;
      naMieste.fill(-1);
      rozsadenie.forEach((p, o) => { naMieste[p] = o; });
      kresli();
      riadky.forEach((v) => { v.classList.remove('se-neplati'); v.classList.add('se-plati'); });
      stolicky.forEach((b) => b.classList.add('ok'));
      k.zhasni(k.$('.se-kto'));
      k.skryHotovo();
    };
    kresli();
    // Ťuknutie: meno sa vyberie, na voľnú stoličku si vybraný sadne, z obsadenej vstane.
    const tukni = (b) => {
      if (b.dataset.o !== undefined) { vybrany = Number(b.dataset.o); kresli(); return; }
      const m = Number(b.dataset.m), teraz = Date.now();
      if (naposledy.m === m && teraz - naposledy.kedy < 450) return; // dvojité ťuknutie by človeka posadilo a hneď zdvihlo
      naposledy = { m, kedy: teraz };
      if (naMieste[m] >= 0) { vybrany = naMieste[m]; naMieste[m] = -1; } else if (vybrany !== null) naMieste[m] = vybrany; else return;
      kresli();
    };

    // Ťah (vnuk 1. 1. 2027): meno sa dá na stoličku aj potiahnuť, odtiaľ na inú (kto tam sedel, vymení si s ním miesto) aj späť medzi mená. Ťukanie platí
    // ďalej a šmyknutie prsta je stále ťuknutie. Posun sa ráta v dĺžkach mena, takže nezáleží na tom, ako je úloha zmenšená.
    const sadanie = k.$('.se-sadanie'), TLACIDLO = '.se-meno, .se-m', DALEKO = 30;
    const vnutri = (e, r) => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    /** Kam by meno padlo: stolička, nad ktorou je prst, inak tá, ktorú meno najviac prekrýva. null = nikam. */
    const kam = (e) => {
      if (!tah.daleko) return null;
      const d = tah.meno.getBoundingClientRect();
      let ciel = null, najviac = 0.2 * d.width * d.height;
      stolicky.forEach((b, m) => {
        if (b.disabled) return;
        const r = b.getBoundingClientRect();
        const spolu = vnutri(e, r) ? Infinity : Math.max(0, Math.min(d.right, r.right) - Math.max(d.left, r.left)) * Math.max(0, Math.min(d.bottom, r.bottom) - Math.max(d.top, r.top));
        if (spolu > najviac) { najviac = spolu; ciel = m; }
      });
      return ciel;
    };
    const oramuj = (ciel) => stolicky.forEach((b, m) => b.classList.toggle('se-ciel', m === ciel));
    const pusti = () => { // meno sa vráti tam, odkiaľ sa ťahalo
      tah.meno.classList.remove('se-tahane');
      tah.meno.style.transform = '';
      if (tah.m >= 0) stolicky[tah.m].classList.remove('se-odchadza');
      oramuj(null);
      tah = null;
    };
    let hned = false; // ťuknutie sa vybavilo už pri dotyku, „click“ po ňom netreba
    sadanie.addEventListener('pointerdown', (e) => {
      const b = e.target.closest(TLACIDLO);
      hned = e.button === 0 && !!b;
      if (!hned || b.disabled || zamknute) return;
      const m = b.dataset.m === undefined ? -1 : Number(b.dataset.m), o = m < 0 ? Number(b.dataset.o) : naMieste[m];
      if (m < 0 || o < 0 || !e.isPrimary) tukni(b); // obsadená stolička počká, či z toho nebude ťah
      if (o < 0 || !e.isPrimary) return;
      if (tah) pusti();
      tah = { o, m, b, x: e.clientX, y: e.clientY, meno: m < 0 ? b : b.firstElementChild, daleko: false };
      sadanie.setPointerCapture(e.pointerId);
    });
    sadanie.addEventListener('pointermove', (e) => {
      if (!tah || !e.isPrimary) return;
      const x = e.clientX - tah.x, y = e.clientY - tah.y;
      if (!tah.velkost) {
        if (Math.hypot(x, y) < 8) return;
        tah.meno.classList.add('se-tahane');
        if (tah.m >= 0) tah.b.classList.add('se-odchadza');
        const d = tah.meno.getBoundingClientRect();
        tah.velkost = [d.width, d.height];
      }
      if (Math.hypot(x, y) >= DALEKO) tah.daleko = true;
      tah.meno.style.transform = `translate(${(x / tah.velkost[0]) * 100}%, ${(y / tah.velkost[1]) * 100}%)`;
      oramuj(kam(e));
    });
    sadanie.addEventListener('pointerup', (e) => {
      if (!tah || !e.isPrimary) return;
      const { o, m, b, daleko } = tah, ciel = kam(e), medziMena = daleko && vnutri(e, k.$('.se-kto').getBoundingClientRect());
      pusti();
      if (!daleko) { if (m >= 0) tukni(b); return; }
      if (ciel !== null && ciel !== m) {
        const kto = naMieste[ciel];
        if (m >= 0) naMieste[m] = kto;
        naMieste[ciel] = o;
        if (m < 0 && kto >= 0) vybrany = kto; // koho meno vytlačilo, ten je na rade
      } else if (ciel === null && medziMena && m >= 0) { naMieste[m] = -1; vybrany = o; }
      kresli();
    });
    for (const x of ['pointercancel', 'lostpointercapture']) sadanie.addEventListener(x, () => { if (tah) pusti(); });
    sadanie.addEventListener('touchend', (e) => { if (hned && e.cancelable) e.preventDefault(); });
    sadanie.addEventListener('click', (e) => { // klávesnica a čítačka obrazovky, alebo ťuknutie tesne vedľa (ako priTuknuti v klavesnica.js)
      const b = e.target.closest(TLACIDLO);
      if (b && !b.disabled && !zamknute && (!hned || e.detail === 0)) tukni(b);
    });
    k.tlacidlo.addEventListener('click', () => {
      if (zamknute || caka().length) return;
      zamknute = true;
      kresli();
      priOdpovedi(rozsah(n).map((o) => naMieste.indexOf(o)));
    });
    return {
      napoveda(vetaN, text) {
        k.rada(vetaN, text);
        zamknute = false;
        kresli();
        const teraz = rozsah(n).map((o) => naMieste.indexOf(o)), zla = vety.findIndex((v) => !platiVeta(v, teraz, uloha.data));
        riadky.forEach((v, i) => v.classList.toggle('se-neplati', !!text && i === zla)); // bez povolených rád sa nezvýrazní nič
      },
      spravne(vetaN) { hotove(rozsah(n).map((o) => naMieste.indexOf(o))); k.dobre(vetaN); },
      ukazOdpoved(_t, vysvetlenie) { hotove(kde); k.riesenie(vysvetlenie); },
    };
  },

  popisOdpovede: (vstup, { data }) => slovami(vstup, data),
  popisSpravnej: ({ data }) => slovami(data.kde, data),
  obrazok: ({ data: d }, vstupy) => ({ u: d.u, c: d.c, l: d.ludia, v: d.vety, m: vstupy.filter(Array.isArray).pop() || d.kde, s: d.sedia, j: d.j }),
  nahlad(x, e) {
    const j = Object.hasOwn(T, x.j) ? x.j : 'sk';
    if (![2, 3, 4, 5].includes(x.c) || !celePole(x.l, 0, MENA.sk.length - 1, 6) || !celePole(x.m, 0, x.l.length - 1, 6) || x.m.length !== x.l.length || new Set(x.m).size !== x.m.length) return '';
    const zoznam = osoby(x.u, j), mena = x.l.map((i) => zoznam[i]);
    if (mena.length < 3 || mena.length % x.c || mena.some((m) => !m) || !Array.isArray(x.v) || !x.v.length || x.v.length > 6) return '';
    if (!x.v.every((v) => celePole(v, 0, 10, 4) && v.length > 1 && v.slice(1).every((o) => o < mena.length) && v.length === 1 + POCET[v[0]])) return '';
    const s = { c: x.c };
    return `<div class="nh-se"><div class="nh-se-vety">${x.v.map((v) => { const ok = platiVeta(v, x.m, s); return `<p class="${ok ? 'ok' : 'zle'}">${ok ? '✓' : '✗'} ${e(veta(v, mena, j))}</p>`; }).join('')}</div>
      <div class="nh-se-miesta" style="--c:${x.c}">${mena.map((_, p) => `${p && p % x.c === 0 ? '<i></i>' : ''}<span>${e(velke(mena[x.m.indexOf(p)][0]))}</span>`).join('')}</div></div>`;
  },
};
const POCET = [1, 1, 1, 1, 2, 2, 3, 2, 1, 2, 2]; // koľko ľudí je vo vete
/** „Eva, Ján, Mária“ zľava doprava; okolo stola oba rady oddelené lomkou. */
const slovami = (vstup, { u, c, ludia, j }) => {
  const rad = ludia.map((_, p) => velke(osoby(u, j)[ludia[vstup.indexOf(p)]]?.[0] ?? '?'));
  return rad.length > c && c < 4 && rad.length % c === 0 ? `${rad.slice(0, c).join(', ')} / ${rad.slice(c).join(', ')}` : rad.join(', ');
};
