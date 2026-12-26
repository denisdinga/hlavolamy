// Ukladanie v prehliadači + odosielanie výsledkov na backend.
// Odoslanie zlyhá ticho; neodoslané výsledky sa skúsia znova pri ďalšom otvorení.
import { BACKEND_URL, VERZIA } from './nastavenia.js';
import { ZACIATOCNE_UROVNE, KOLOTOC } from './davka.js';
import { nedavneUlohy, pridajVidenu } from './opakovanie.js';

// Dvaja na jednom zariadení: deň, úrovne a videné úlohy má každý svoje. Spoločná je iba fronta výsledkov, v nej je hráč zapísaný.
const K = { hrac: 'hl.hrac', fronta: 'hl.fronta' };
let kto = 'h1'; // koho je táto stránka, nastaví nacitajZOdkazu()
const moj = (co) => `hl.${co}.${kto}`;

const citaj = (k, predvolene) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? predvolene; } catch { return predvolene; }
};
const zapis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* plné/zakázané */ } };

// Do v1.9.2 boli deň, úrovne a videné úlohy spoločné. Patria tomu, kto tu bol naposledy.
function presunStare(h) {
  for (const co of ['den', 'urovne', 'videne']) {
    try {
      const stare = localStorage.getItem(`hl.${co}`);
      if (stare === null) continue;
      if (localStorage.getItem(`hl.${co}.${h}`) === null) localStorage.setItem(`hl.${co}.${h}`, stare);
      localStorage.removeItem(`hl.${co}`);
    } catch { /* plné/zakázané */ }
  }
}

export function dnes() {
  const p = new URLSearchParams(location.search).get('t'); // iba na testovanie
  if (p && /^\d{4}-\d{2}-\d{2}$/.test(p)) return p;
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Parametre z odkazu v e-maile: h=hráč, k=kľúč, o=oslovenie, d=dátum úrovní, u=úrovne (typ:číslo,…),
// n=úrovne typov z kolotoča skrátene (jedna číslica na typ v poradí KOLOTOC, 0 = úroveň 10), x=typy, ktoré si oddychujú
export function nacitajZOdkazu() {
  const p = new URLSearchParams(location.search);
  const hrac = citaj(K.hrac, { h: 'h1', k: '', o: 'dedko' });
  presunStare(hrac.h);
  if (p.get('h')) hrac.h = p.get('h').slice(0, 40);
  if (p.get('k')) hrac.k = p.get('k').slice(0, 80);
  if (p.get('o')) hrac.o = p.get('o').slice(0, 30);
  zapis(K.hrac, hrac);
  kto = hrac.h;

  // nové typy úloh (napr. tvary) dostanú úvodnú úroveň aj u toho, kto má uložené staršie úrovne
  const ulozene = { ...ZACIATOCNE_UROVNE, _datum: '', ...citaj(moj('urovne'), {}) };
  const u = p.get('u');
  const d = p.get('d') || '';
  if (u && d >= (ulozene._datum || '')) {
    const nove = { ...ulozene, _datum: d, _oddych: (p.get('x') || '').split('.').filter((t) => t in ZACIATOCNE_UROVNE) };
    for (const kus of u.split(',')) {
      const [typ, cislo] = kus.split(':');
      const n = parseInt(cislo, 10);
      if (typ in ZACIATOCNE_UROVNE && n >= 1 && n <= 10) nove[typ] = n;
    }
    const kratko = p.get('n') || '';
    if (/^\d+$/.test(kratko)) KOLOTOC.forEach((typ, i) => { if (kratko[i]) nove[typ] = Number(kratko[i]) || 10; });
    zapis(moj('urovne'), nove);
  } else if (!citaj(moj('urovne'), null)) {
    zapis(moj('urovne'), ulozene);
  }
  const urovne = { ...ZACIATOCNE_UROVNE, ...citaj(moj('urovne'), ulozene) };
  return { hrac, urovne, oddych: Array.isArray(urovne._oddych) ? urovne._oddych : [] };
}

export function stavDna(datum) {
  const s = citaj(moj('den'), null);
  return s && s.datum === datum ? s : { datum, hotove: [], extra: 0 };
}
export const ulozStavDna = (s) => zapis(moj('den'), s);

// Úlohy z posledných dní (iba odtlačky), aby sa tá istá nezopakovala.
export const nedavne = (datum) => nedavneUlohy(citaj(moj('videne'), {}), datum);
export const zapamatajUlohu = (datum, kluc) => { if (kluc) zapis(moj('videne'), pridajVidenu(citaj(moj('videne'), {}), datum, kluc)); };

export function pridajDoFronty(zaznam) {
  const f = citaj(K.fronta, []);
  if (!f.some(z => z.id === zaznam.id)) f.push({ ...zaznam, verzia: VERZIA });
  zapis(K.fronta, f.slice(-500));
}

let odosiela = false;
export async function odosli(kluc) {
  if (!BACKEND_URL || odosiela) return;
  const f = citaj(K.fronta, []);
  if (!f.length) return;
  odosiela = true;
  try {
    await fetch(BACKEND_URL, {
      method: 'POST',
      mode: 'no-cors', // Apps Script; odpoveď nečítame, duplicity rieši backend podľa id
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ k: kluc, zaznamy: f }),
    });
    const zostatok = citaj(K.fronta, []).filter(z => !f.some(o => o.id === z.id));
    zapis(K.fronta, zostatok);
  } catch { /* bez siete — skúsime nabudúce */ }
  finally { odosiela = false; }
}
