// Priebeh dňa: úvod → úlohy dávky → záver (+ voliteľne „Ešte jedna úloha“). Čo ostalo zo včera, sa dá do polnoci dokončiť.
import { davkaDna, ulohaDna, extraUloha, TYPY } from './davka.js';
import { dnes, denPred, nacitajZOdkazu, stavDna, ulozStavDna, doplnHotove, nacitajDen, pridajDoFronty, odosli, nedavne, zapamatajUlohu } from './ulozisko.js';
import { formatuj } from './rng.js';
import { strazTelefon } from './telefon.js';
import { pridajSpodok, ukazDalej } from './spodok.js';
import { vetaRiesenia } from './klavesnica.js';

const obsah = document.getElementById('obsah');
const bodky = document.getElementById('bodky');
const datumEl = document.getElementById('datum');

const DNES = dnes(), VCERAJSOK = denPred(DNES);
const POKUSY = 4; // po koľkej chybe sa ukáže riešenie (od 28. 12. 2026, predtým po 2.)
const { hrac, urovne, oddych, viac } = nacitajZOdkazu();
let vcera = false, datum, stav, DAVKA, NEDAVNE; // vcera = na obrazovke sú včerajšie úlohy; NEDAVNE = úlohy z posledných dní, ktoré sa nemajú zopakovať
let zvysok = 0;        // koľko úloh ostalo zo včera
let zoServera = null;  // čo je hotové a videné na iných zariadeniach (nacitajDen)

const riadne = (s) => s.hotove.filter((h) => !h.extra);
const hotovePoradia = () => new Set(riadne(stav).map((h) => h.poradie));
/** Poradie najbližšej nevyriešenej úlohy (pri dvoch zariadeniach môže byť medzi hotovými medzera). */
function dalsiePoradie() {
  const hotove = hotovePoradia();
  let i = 0;
  while (hotove.has(i)) i++;
  return i;
}

function otvorDen(naVcera) {
  vcera = naVcera;
  datum = vcera ? VCERAJSOK : DNES;
  if (stav?.datum !== datum) stav = stavDna(datum, DNES); // ten istý deň: platí to, čo je na obrazovke
  // Rozrobená dávka ostáva, aj keď medzitým prišiel odkaz s inými oddychujúcimi typmi: „hotové“ musia sedieť s poradím.
  const rozrobena = stav.hotove.length > 0 && Array.isArray(stav.davka) && stav.davka.length > 0 && stav.davka.every((t) => TYPY[t]);
  DAVKA = rozrobena ? stav.davka : davkaDna(datum, oddych, viac);
  stav.davka = DAVKA;
  if (doplnHotove(stav, vcera ? zoServera?.vcera?.hotove : zoServera?.hotove)) ulozStavDna(stav, vcera);
  NEDAVNE = nedavne(datum, DNES, zoServera?.videne);
  zvysok = vcera ? 0 : zostaloZoVcera();
}

/** Bez servera sa ponúkne iba to, čo sa včera začalo na tomto zariadení. */
function zostaloZoVcera() {
  const s = stavDna(VCERAJSOK, DNES);
  if (!zoServera?.vcera && !s.hotove.length) return 0;
  doplnHotove(s, zoServera?.vcera?.hotove);
  return Math.max(0, (s.davka || davkaDna(VCERAJSOK, oddych, viac)).length - riadne(s).length);
}

// Stránka otvorená od včera: nech neponúka včerajšie úlohy ako dnešné. Kto práve rieši, toho polnoc nevyruší.
let skryta = 0;
function novyDen() {
  if (dnes() === DNES) return false;
  location.reload();
  return true;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) skryta = Date.now();
  else if ((!document.getElementById('plocha') || Date.now() - skryta > 30 * 60_000) && !novyDen()) navrat();
});
addEventListener('pageshow', (e) => { if (e.persisted && !novyDen()) navrat(); });
function navrat() {
  obnovObrazovku();
  dozisti();
}

// Prepnutie na včerajšok vydrží v tomto okne aj obnovenie stránky, najdlhšie do polnoci.
const OKNO = `${hrac.h}|${DNES}`;
const jeVcerajsieOkno = () => { try { return sessionStorage.getItem('hl.vcera') === OKNO; } catch { return false; } };
function prepniDen(naVcera) {
  if (novyDen()) return;
  try { if (naVcera) sessionStorage.setItem('hl.vcera', OKNO); else sessionStorage.removeItem('hl.vcera'); } catch { /* zakázané */ }
  otvorDen(naVcera);
  prvaObrazovka();
  scrollTo(0, 0);
}

/* ---------- Čo je hotové na inom zariadení, povie server. Nikdy sa naň nečaká dlhšie ako 3 sekundy. ---------- */
let pytaSa = null, zistene = 0, caka = false, novinky = false;
function dozisti() {
  if (!pytaSa && Date.now() - zistene > 5 * 60_000) {
    pytaSa = nacitajDen(hrac, DNES).then((data) => {
      pytaSa = null;
      if (!data) return;
      zistene = Date.now();
      zoServera = data;
      novinky = true;
      obnovObrazovku();
    }).catch(() => {}); // pokazená odpoveď: platí to, čo vie toto zariadenie
  }
  return pytaSa;
}
/** Čo medzitým pribudlo na inom zariadení alebo v inej karte tohto prehliadača (na odkaz v e-maile sa dá ťuknúť viackrát). */
function zapracuj() {
  const inaKarta = doplnHotove(stav, stavDna(datum, DNES).hotove);
  if (novinky || inaKarta) otvorDen(vcera);
  novinky = false;
}
function obnovObrazovku() {
  if (document.getElementById('plocha')) return; // úloha na obrazovke sa nesmie zmeniť pod rukami, zapracuje sa pred ďalšou
  const obraz = () => `${riadne(stav).length}|${zvysok}`, predtym = obraz();
  zapracuj();
  if (!caka && obraz() !== predtym) prvaObrazovka();
}
async function zacni() {
  if (novyDen()) return;
  if (dozisti()) {
    caka = true;
    for (const b of obsah.querySelectorAll('.tl')) b.disabled = true;
    document.getElementById('zacat').textContent = 'Chvíľku…';
    await Promise.race([pytaSa, new Promise((ok) => { setTimeout(ok, 3000); })]);
    caka = false;
  }
  dalsia();
}

const velke = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// oslovenie prichádza z odkazu → nikdy ho nevkladať ako HTML
const bezpecne = (s) => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
hrac.o = bezpecne(hrac.o);

function nastavDatum() {
  const [r, m, d] = datum.split('-').map(Number);
  // včera bez dňa v týždni: na tablete by sa vedľa bodiek zalomilo na dva riadky a ubralo miesto úlohe
  const text = new Date(r, m - 1, d).toLocaleDateString('sk-SK', { ...(vcera ? {} : { weekday: 'long' }), day: 'numeric', month: 'long' });
  datumEl.textContent = vcera ? `Včera, ${text}` : velke(text);
}

/** Bodky a vedľa nich „Úloha 7 z 20“ (testovanie 23. 12.: nech je vidno, koľko ich ešte čaká). Po odpovedi číslo ostáva, bodka sa vyplní. */
function kresliBodky(aktualna, cislo = aktualna + 1) {
  const hotove = hotovePoradia();
  bodky.classList.toggle('vela', DAVKA.length > 15); // viac bodiek je menších, aby sa zmestili do hlavičky
  bodky.setAttribute('role', 'img');
  bodky.innerHTML = DAVKA.map((_, i) => {
    const c = hotove.has(i) ? 'bodka hotova' : i === aktualna ? 'bodka aktualna' : 'bodka';
    return `<span class="${c}"></span>`;
  }).join('') + (cislo > 0 ? `<span class="poradie-text"><span>Úloha </span>${cislo} z ${DAVKA.length}</span>` : '');
  bodky.setAttribute('aria-label', `${cislo > 0 ? `Úloha ${cislo} z ${DAVKA.length}. ` : ''}Hotové ${hotove.size} z ${DAVKA.length} úloh`);
}

/** Úloha navyše: v hlavičke je „Späť“ na záver dňa (všetky bodky sú už plné, css ich skryje). */
function kresliSpat() {
  kresliBodky(-1);
  bodky.setAttribute('role', 'group');
  bodky.insertAdjacentHTML('beforeend', '<button type="button" class="spat"><span aria-hidden="true">‹</span> Späť</button>');
  bodky.lastElementChild.addEventListener('click', () => novyDen() || zaver());
}

function prvaObrazovka() {
  nastavDatum();
  if (dalsiePoradie() >= DAVKA.length) zaver(); else uvod();
}

/** Druhé tlačidlo: z dnešných úloh na nedokončené včerajšie a späť. */
const tlacidloDna = (trieda = 'tl-druhotne') => (vcera || zvysok
  ? `<button type="button" class="tl ${trieda}" id="iny-den">${vcera ? 'Dnešné úlohy' : `Včerajšie úlohy (ešte\u00a0${zvysok})`}</button>` : '');
const obsluzDen = () => document.getElementById('iny-den')?.addEventListener('click', () => prepniDen(!vcera));

function uvod() {
  kresliBodky(-1);
  const h = riadne(stav).length, n = DAVKA.length;
  obsah.innerHTML = `
    <section class="obrazovka uvod">
      <h1>${vcera ? 'Včerajšie úlohy' : `Ahoj, ${hrac.o}!`}</h1>
      <p class="veta">${vcera ? `Hotové ${h} z ${n} úloh.` : h
        ? `Dnes už máš hotové ${h} z ${n} úloh. Poďme dokončiť zvyšok.`
        : `Dnes ťa čaká ${n} úloh: príklady, ${DAVKA.includes('postupnosti') ? 'číselné rady, ' : ''}pamäť, obrázky a ďalšie. Každý deň je to trochu iné.`}</p>
      <button type="button" class="tl tl-hlavne" id="zacat">${h ? 'Pokračovať' : 'Začať'}</button>
      <div class="pod-hlavnym">${tlacidloDna()}</div>
    </section>`;
  document.getElementById('zacat').addEventListener('click', zacni);
  obsluzDen();
}

function zaver() {
  zapracuj();
  kresliBodky(-1);
  const prve = stav.hotove.filter(h => !h.extra && h.vysledok === 'prvy').length;
  obsah.innerHTML = `
    <section class="obrazovka zaver">
      <h1>${vcera ? 'Včerajšie úlohy sú hotové.' : 'Hotovo na dnes.'}</h1>
      <p class="veta">${prve >= DAVKA.length * 0.7 ? 'Výborná práca' : 'Dobrá práca'}, ${hrac.o}.${vcera ? '' : ' Zajtra ráno prídu nové úlohy.'}</p>
      ${tlacidloDna(vcera ? 'tl-hlavne' : 'tl-druhotne')}
      ${vcera ? '' : '<button type="button" class="tl tl-druhotne" id="extra">Ešte jedna úloha</button>'}
    </section>`;
  obsluzDen();
  document.getElementById('extra')?.addEventListener('click', navyse);
}

/** „Ešte jedna úloha“: zo záveru dňa aj hneď po predošlej úlohe navyše (testovanie 30. 12.: medzitým sa nechodí späť). */
function navyse() {
  if (novyDen()) return;
  zapracuj();
  kresliSpat();
  const k = stav.extra;
  hrajUlohu(extraUloha(datum, k, urovne, NEDAVNE, DAVKA, oddych), { extra: true, poradie: DAVKA.length + k });
}

function dalsia() {
  zapracuj();
  const i = dalsiePoradie();
  if (i >= DAVKA.length) return zaver();
  kresliBodky(i);
  hrajUlohu(ulohaDna(datum, i, urovne, NEDAVNE, DAVKA), { extra: false, poradie: i });
}

function hrajUlohu({ typId, typ, uroven, uloha, kluc }, { extra, poradie }) {
  zapamatajUlohu(datum, kluc);
  obsah.innerHTML = `
    <section class="obrazovka uloha">
      <div id="plocha"></div>
      <div class="dalej-obal"><button type="button" class="tl tl-hlavne${extra ? ' este-jedna' : ''}" id="dalej" hidden>${extra ? 'Ešte jedna úloha' : 'Ďalej'}</button></div>
    </section>`;
  const plocha = document.getElementById('plocha');
  const dalej = document.getElementById('dalej');
  // Po obnovení stránky pokračuje tá istá úloha s tým, čo už človek skúsil, inak by sa ďalší pokus zapísal ako prvý.
  const r = stav.rozrobena;
  const znova = r?.poradie === poradie && r.extra === extra && r.typ === typId && r.kluc === kluc ? r : null;
  const zaciatok = Date.now() - (znova?.sekundy || 0) * 1000;
  let pokus = znova?.pokus || 1;

  let ukoncena = false;
  const ukonci = (vysledok) => {
    if (ukoncena) return; // úloha sa zapíše najviac raz (ochrana pred dvojitým ťuknutím)
    ukoncena = true;
    const zaznam = {
      id: `${hrac.h}|${datum}|${poradie}`, hrac: hrac.h, datum, typ: typId, uroven,
      vysledok, sekundy: Math.min(1800, Math.round((Date.now() - zaciatok) / 1000)), poradie, extra, odtlacok: kluc,
    };
    stav.hotove.push({ poradie, vysledok, extra });
    if (extra) stav.extra++;
    delete stav.rozrobena;
    ulozStavDna(stav, vcera);
    pridajDoFronty(zaznam);
    odosli(hrac.k);
    if (!extra) kresliBodky(-1, poradie + 1);
    plocha.classList.add('dorieseno'); // na telefóne sa schová číselná klávesnica, na jej mieste je „Ďalej“
    ukazDalej(dalej, extra ? 'Ešte jedna úloha' : dalsiePoradie() >= DAVKA.length ? 'Dokončiť' : 'Ďalej');
  };

  dalej.addEventListener('click', () => (extra ? navyse() : dalsia()));

  const ovladanie = typ.zobraz(plocha, uloha, (vstup) => {
    if (typ.vysledok) { // bludisko, pexeso, skladačka, triedenie…
      const v = typ.vysledok(vstup, uloha);
      if (v !== 'ukazane') ovladanie.spravne(v === 'prvy' ? 'Výborne!' : (typ.vetaHotovo || 'Správne.'));
      return ukonci(v);
    }
    if (typ.over(uloha, vstup)) {
      ovladanie.spravne(pokus === 1 ? 'Správne.' : 'Správne, teraz to sedí.');
      return ukonci(pokus === 1 ? 'prvy' : 'druhy');
    }
    if (pokus < POKUSY) {
      pokus++;
      stav.rozrobena = { poradie, extra, typ: typId, kluc, pokus, sekundy: Math.round((Date.now() - zaciatok) / 1000) };
      ulozStavDna(stav, vcera);
      ovladanie.napoveda('Skúsme ešte raz.', uloha.napoveda);
      return;
    }
    ovladanie.ukazOdpoved(uloha.odpovedText ?? formatuj(uloha.odpoved), uloha.vysvetlenie);
    ukonci('ukazane');
  });
  // Miesto na vetu a na „Ďalej“ od začiatku, aby po poslednom ťuknutí nič neposkočilo (js/spodok.js). V obrázkových úlohách a na telefóne
  // je „Ďalej“ v karte pod vetou, na mieste „Hotovo“, na počítači a tablete na šírku vedľa vety, pri číslach a v bludisku pod klávesnicou alebo pod tlačidlami.
  plocha.querySelector('.ciselna, .bludisko-obal')?.append(dalej.parentElement);
  const vys = uloha.vysvetlenie || '', nap = typ.rada ? typ.rada(uloha) : uloha.napoveda;
  pridajSpodok(plocha, dalej.parentElement, {
    riadok: '<strong>Správne, teraz to sedí.</strong>',
    rada: typ.vysledok ? typ.rada?.(uloha) && `<strong>${typ.rada(uloha)}</strong>` : `<strong>Skúsme ešte raz.</strong>${nap ? `<br>${nap}` : ''}`,
    koniec: [plocha.querySelector('.ciselna') ? typ.riesenie?.(uloha) ?? vetaRiesenia(uloha.odpovedText ?? formatuj(uloha.odpoved), vys) : typ.vysledok || plocha.querySelector('.tvary') ? `<strong>Správne.</strong>${vys ? `<br>${vys}` : ''}` : vys],
  }, () => !!plocha.querySelector('.t-list, .m-list'));
  strazTelefon(plocha, () => ukoncena);
}

otvorDen(jeVcerajsieOkno());
odosli(hrac.k);
prvaObrazovka();
dozisti();
