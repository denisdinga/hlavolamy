// Priebeh dňa: úvod → úlohy dávky → záver (+ voliteľne „Ešte jedna úloha“).
import { davkaDna, ulohaDna, extraUloha, TYPY } from './davka.js';
import { dnes, nacitajZOdkazu, stavDna, ulozStavDna, pridajDoFronty, odosli, nedavne, zapamatajUlohu } from './ulozisko.js';
import { formatuj } from './rng.js';
import { strazTelefon } from './telefon.js';

const obsah = document.getElementById('obsah');
const bodky = document.getElementById('bodky');
const datumEl = document.getElementById('datum');

const datum = dnes();
const { hrac, urovne, oddych } = nacitajZOdkazu();
let stav = stavDna(datum);
// Rozrobená dávka ostáva, aj keď medzitým prišiel odkaz s inými oddychujúcimi typmi: „hotové“ musia sedieť s poradím.
const rozrobena = stav.hotove.length > 0 && Array.isArray(stav.davka) && stav.davka.length > 0 && stav.davka.every((t) => TYPY[t]);
const DAVKA = rozrobena ? stav.davka : davkaDna(datum, oddych);
stav.davka = DAVKA;
const NEDAVNE = nedavne(datum); // úlohy z posledných dní, ktoré sa nemajú zopakovať

// Stránka otvorená od včera: nech neponúka včerajšie úlohy. Kto práve rieši, toho polnoc nevyruší.
let skryta = 0;
function novyDen() {
  if (dnes() === datum) return false;
  location.reload();
  return true;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) skryta = Date.now();
  else if (!document.getElementById('plocha') || Date.now() - skryta > 30 * 60_000) novyDen();
});
addEventListener('pageshow', (e) => { if (e.persisted) novyDen(); });

const velke = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// oslovenie prichádza z odkazu → nikdy ho nevkladať ako HTML
const bezpecne = (s) => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
hrac.o = bezpecne(hrac.o);

function nastavDatum() {
  const [r, m, d] = datum.split('-').map(Number);
  const text = new Date(r, m - 1, d).toLocaleDateString('sk-SK', { weekday: 'long', day: 'numeric', month: 'long' });
  datumEl.textContent = velke(text);
}

function kresliBodky(aktualna) {
  bodky.innerHTML = DAVKA.map((_, i) => {
    const c = i < stav.hotove.length ? 'bodka hotova' : i === aktualna ? 'bodka aktualna' : 'bodka';
    return `<span class="${c}"></span>`;
  }).join('');
  bodky.setAttribute('aria-label', `Hotové ${Math.min(stav.hotove.length, DAVKA.length)} z ${DAVKA.length} úloh`);
}

function uvod() {
  kresliBodky(-1);
  const rozrobene = stav.hotove.length > 0;
  obsah.innerHTML = `
    <section class="obrazovka uvod">
      <h1>Ahoj, ${hrac.o}!</h1>
      <p class="veta">${rozrobene
        ? `Dnes už máš hotové ${stav.hotove.length} z ${DAVKA.length} úloh. Poďme dokončiť zvyšok.`
        : `Dnes ťa čaká ${DAVKA.length} úloh: príklady, ${DAVKA.includes('postupnosti') ? 'číselné rady, ' : ''}pamäť, obrázky a ďalšie. Každý deň je to trochu iné.`}</p>
      <button type="button" class="tl tl-hlavne" id="zacat">${rozrobene ? 'Pokračovať' : 'Začať'}</button>
    </section>`;
  document.getElementById('zacat').addEventListener('click', () => { if (!novyDen()) dalsia(); });
}

function zaver() {
  kresliBodky(-1);
  const prve = stav.hotove.filter(h => !h.extra && h.vysledok === 'prvy').length;
  obsah.innerHTML = `
    <section class="obrazovka zaver">
      <h1>Hotovo na dnes.</h1>
      <p class="veta">${prve >= DAVKA.length * 0.7 ? 'Výborná práca' : 'Dobrá práca'}, ${hrac.o}. Zajtra ráno prídu nové úlohy.</p>
      <button type="button" class="tl tl-druhotne" id="extra">Ešte jedna úloha</button>
    </section>`;
  document.getElementById('extra').addEventListener('click', () => {
    if (novyDen()) return;
    const k = stav.extra;
    hrajUlohu(extraUloha(datum, k, urovne, NEDAVNE, DAVKA, oddych), { extra: true, poradie: DAVKA.length + k });
  });
}

function dalsia() {
  const i = stav.hotove.filter(h => !h.extra).length;
  if (i >= DAVKA.length) return zaver();
  kresliBodky(i);
  hrajUlohu(ulohaDna(datum, i, urovne, NEDAVNE, DAVKA), { extra: false, poradie: i });
}

function hrajUlohu({ typId, typ, uroven, uloha, kluc }, { extra, poradie }) {
  zapamatajUlohu(datum, kluc);
  obsah.innerHTML = `
    <section class="obrazovka uloha">
      <div id="plocha"></div>
      <div class="dalej-obal"><button type="button" class="tl tl-hlavne" id="dalej" hidden>Ďalej</button></div>
    </section>`;
  const plocha = document.getElementById('plocha');
  const dalej = document.getElementById('dalej');
  // Po obnovení stránky pokračuje tá istá úloha s tým, čo už človek skúsil, inak by sa druhý pokus zapísal ako prvý.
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
      vysledok, sekundy: Math.min(1800, Math.round((Date.now() - zaciatok) / 1000)), poradie, extra,
    };
    stav.hotove.push({ poradie, vysledok, extra });
    if (extra) stav.extra++;
    delete stav.rozrobena;
    ulozStavDna(stav);
    pridajDoFronty(zaznam);
    odosli(hrac.k);
    if (!extra) kresliBodky(-1);
    dalej.hidden = false;
    dalej.textContent = extra ? 'Späť' : (stav.hotove.filter(h => !h.extra).length >= DAVKA.length ? 'Dokončiť' : 'Ďalej');
    dalej.focus({ preventScroll: true });
    dalej.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  dalej.addEventListener('click', () => (extra ? zaver() : dalsia()));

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
    if (pokus === 1) {
      pokus = 2;
      stav.rozrobena = { poradie, extra, typ: typId, kluc, pokus, sekundy: Math.round((Date.now() - zaciatok) / 1000) };
      ulozStavDna(stav);
      ovladanie.napoveda('Skúsme ešte raz.', uloha.napoveda);
      return;
    }
    ovladanie.ukazOdpoved(uloha.odpovedText ?? formatuj(uloha.odpoved), uloha.vysvetlenie);
    ukonci('ukazane');
  });
  // obrázkové úlohy: „Ďalej“ patrí do karty, na miesto „Hotovo“
  plocha.querySelector('.t-list, .m-list')?.append(dalej.parentElement);
  strazTelefon(plocha, () => ukoncena);
}

nastavDatum();
odosli(hrac.k);
if (stav.hotove.filter(h => !h.extra).length >= DAVKA.length) zaver(); else uvod();
