// Ukladanie v prehliadači + odosielanie výsledkov na backend.
// Odoslanie zlyhá ticho; čo server nepotvrdil, ostáva vo fronte a skúša sa znova (odosielanie.js).
import { BACKEND_URL, VERZIA } from './nastavenia.js';
import { ZACIATOCNE_UROVNE, KOLOTOC } from './davka.js';
import { odosielanie } from './odosielanie.js';
import { nedavneUlohy, pridajVidenu, spojVidene } from './opakovanie.js';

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

export const denPred = (d) => new Date(Date.parse(`${d}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);

// Parametre z odkazu v e-maile: h=hráč, k=kľúč, r=jeho vlastný kľúč na čítanie (nacitajDen), o=oslovenie, d=dátum úrovní, u=úrovne (typ:číslo,…),
// n=úrovne typov z kolotoča skrátene (jedna číslica na typ v poradí KOLOTOC, 0 = úroveň 10), x=typy, ktoré si oddychujú,
// p=koľko úloh denne a po=od ktorého dňa (iba kto ich nemá 15), v=tmavy (iba kto má tmavý vzhľad; zapína ho index.html, tu sa iba zapamätá),
// j=en (iba kto má úlohy po anglicky)
export function nacitajZOdkazu() {
  const p = new URLSearchParams(location.search);
  const hrac = citaj(K.hrac, { h: 'h1', k: '', o: 'dedko' });
  presunStare(hrac.h);
  if (p.get('h') && p.get('h').slice(0, 40) !== hrac.h) hrac.r = ''; // vlastný kľúč patrí jednému hráčovi
  if (p.get('h')) hrac.h = p.get('h').slice(0, 40);
  if (p.get('k')) hrac.k = p.get('k').slice(0, 80);
  if (p.get('r')) hrac.r = p.get('r').slice(0, 40);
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
    const pocet = parseInt(p.get('p'), 10), od = p.get('po') || '';
    nove._viac = pocet >= 15 && /^\d{4}-\d{2}-\d{2}$/.test(od) ? { pocet, od } : null;
    nove._vzhlad = p.get('v') === 'tmavy' ? 'tmavy' : '';
    nove._jazyk = p.get('j') === 'en' ? 'en' : '';
    const kratko = p.get('n') || '';
    if (/^\d+$/.test(kratko)) KOLOTOC.forEach((typ, i) => { if (kratko[i]) nove[typ] = Number(kratko[i]) || 10; });
    zapis(moj('urovne'), nove);
  } else if (!citaj(moj('urovne'), null)) {
    zapis(moj('urovne'), ulozene);
  }
  const urovne = { ...ZACIATOCNE_UROVNE, ...citaj(moj('urovne'), ulozene) };
  return { hrac, urovne, oddych: Array.isArray(urovne._oddych) ? urovne._oddych : [], viac: urovne._viac || null, jazyk: urovne._jazyk === 'en' ? 'en' : 'sk' };
}

/** Postup v deň `datum`. Včerajšok sa odkladá bokom, aby sa dal do polnoci dokončiť: dnešok by ho inak prepísal. */
export function stavDna(datum, dnesok = datum) {
  const s = citaj(moj('den'), null), v = citaj(moj('vcera'), null);
  // čo sa medzitým dokončilo zo včera, je novšie a neprepíše sa
  if (s?.datum === denPred(dnesok) && !(v?.datum === s.datum && v.hotove.length >= s.hotove.length)) zapis(moj('vcera'), s);
  const moje = datum === dnesok ? s : citaj(moj('vcera'), null);
  return moje?.datum === datum ? moje : { datum, hotove: [], extra: 0 };
}
export const ulozStavDna = (s, vcerajsi = false) => zapis(moj(vcerajsi ? 'vcera' : 'den'), s);

/** K postupu na tomto zariadení doplní, čo je hotové na inom. Vráti true, keď niečo pribudlo. */
export function doplnHotove(stav, zoznam) {
  const znak = (x) => `${x.extra ? 1 : 0}|${x.poradie}`, mam = new Set(stav.hotove.map(znak)), predtym = mam.size;
  for (const x of zoznam || []) {
    if (mam.has(znak(x))) continue;
    mam.add(znak(x));
    stav.hotove.push({ poradie: x.poradie, vysledok: x.vysledok, extra: Boolean(x.extra) });
  }
  stav.extra = Math.max(stav.extra || 0, stav.hotove.filter((x) => x.extra).length);
  return mam.size > predtym;
}

/** Čo je dnes a včera hotové a čo človek videl za 10 dní na hociktorom zariadení. Bez kľúča v odkaze, bez siete a pri chybe null. */
export async function nacitajDen({ h, r }, den) {
  if (!BACKEND_URL || !r) return null;
  const stop = new AbortController(), casovac = setTimeout(() => stop.abort(), 20_000);
  try {
    const odpoved = await fetch(`${BACKEND_URL}?${new URLSearchParams({ akcia: 'den', h, r, d: den })}`, { signal: stop.signal, cache: 'no-store' });
    const data = await odpoved.json();
    return data.den === den && Array.isArray(data.hotove) ? data : null;
  } catch { return null; } finally { clearTimeout(casovac); }
}

// Úlohy z posledných dní (iba odtlačky), aby sa tá istá nezopakovala. `dokedy`: pri dokončovaní včerajška platia aj dnešné.
// zoServera = čo človek videl na iných zariadeniach (nacitajDen → videne).
export const nedavne = (datum, dokedy = datum, zoServera = null) => nedavneUlohy(spojVidene(citaj(moj('videne'), {}), zoServera, datum, dokedy), datum, dokedy);
export const zapamatajUlohu = (datum, kluc) => { if (kluc) zapis(moj('videne'), pridajVidenu(citaj(moj('videne'), {}), datum, kluc)); };

export function pridajDoFronty(zaznam) {
  const f = citaj(K.fronta, []);
  if (!f.some(z => z.id === zaznam.id)) f.push({ ...zaznam, verzia: VERZIA });
  zapis(K.fronta, f.slice(-500));
}

let kluc = '';
const posliFrontu = odosielanie({
  citaj: () => (BACKEND_URL && kluc ? citaj(K.fronta, []) : []),
  zapis: (f) => zapis(K.fronta, f),
  telo: (zaznamy) => JSON.stringify({ k: kluc, zaznamy }), // duplicity rieši backend podľa id
  async posli(body, signal) {
    const r = await fetch(BACKEND_URL, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, signal });
    const odpoved = await r.text(); // „ok 3“; keď skript v Googli zlyhá, príde chybová stránka, často aj so stavom 200
    return r.ok && odpoved.startsWith('ok') ? true : odpoved === 'zly kluc' ? null : false;
  },
});
export function odosli(k) {
  kluc = k;
  return posliFrontu();
}
