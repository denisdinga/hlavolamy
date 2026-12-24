// Typ úlohy: Spoj bodky. Ťukaj na bodky v poradí čísel; na konci sa ukáže obrázok.
// Nedá sa pokaziť: nesprávne ťuknutie sa len nezapočíta, po dvoch za sebou sa ďalšia bodka zvýrazní.
//
// Úrovne: 1 8 bodiek  2 10  3 14  4 18  5 22  6 po dvoch  7 odzadu od 20  8 po troch  9 po šiestich  10 po siedmich
import { jazyk } from '../memo-ui.js';
import { poRade } from '../kolobeh.js';
import { karta, cele } from '../karta.js';

const UROVNE = [[8, 1], [10, 1], [14, 1], [18, 1], [22, 1], [16, 2], [20, -1], [16, 3], [14, 6], [14, 7]];
// Vlastné obrysy v štvorci 100×100 (poradie tvarov nemeniť, ide do náhľadu).
export const TVARY = [
  [['dom', 'dům', 'house'], [[20, 90], [80, 90], [80, 48], [50, 16], [20, 48]]],
  [['šarkan', 'drak', 'kite'], [[50, 8], [80, 40], [50, 92], [20, 40]]],
  [['šípka', 'šipka', 'arrow'], [[50, 10], [86, 46], [66, 46], [66, 90], [34, 90], [34, 46], [14, 46]]],
  [['srdce', 'srdce', 'heart'], [[50, 90], [14, 54], [12, 28], [30, 14], [50, 32], [70, 14], [88, 28], [86, 54]]],
  [['šálka', 'šálek', 'cup'], [[18, 30], [72, 30], [70, 42], [86, 46], [84, 62], [66, 66], [58, 82], [32, 82], [22, 66]]],
  [['loďka', 'loďka', 'boat'], [[10, 66], [46, 66], [46, 10], [82, 54], [56, 54], [56, 66], [90, 66], [74, 88], [26, 88]]],
  [['hviezda', 'hvězda', 'star'], [[50, 8], [61.2, 36.6], [91.8, 38.4], [68.1, 57.9], [75.9, 87.6], [50, 71], [24.1, 87.6], [31.9, 57.9], [8.2, 38.4], [38.8, 36.6]]],
  [['dom s komínom', 'dům s komínem', 'house with a chimney'], [[22, 90], [78, 90], [78, 50], [90, 50], [70, 32], [70, 14], [60, 14], [60, 23], [50, 14], [10, 50], [22, 50]]],
  [['hríb', 'hřib', 'mushroom'], [[10, 52], [16, 32], [32, 18], [50, 12], [68, 18], [84, 32], [90, 52], [62, 52], [66, 90], [34, 90], [38, 52]]],
  [['ryba', 'ryba', 'fish'], [[8, 50], [22, 34], [42, 24], [62, 30], [74, 42], [92, 26], [86, 50], [92, 74], [74, 58], [62, 70], [42, 76], [22, 66]]],
  [['jablko', 'jablko', 'apple'], [[50, 30], [64, 20], [80, 24], [90, 40], [88, 62], [76, 82], [62, 90], [50, 84], [38, 90], [24, 82], [12, 62], [10, 40], [20, 24], [36, 20]]],
  [['stromček', 'stromeček', 'tree'], [[50, 8], [66, 30], [58, 30], [74, 52], [64, 52], [84, 76], [56, 76], [56, 92], [44, 92], [44, 76], [16, 76], [36, 52], [26, 52], [42, 30], [34, 30]]],
];
const JAZYK_I = { sk: 0, cs: 1, en: 2 };
const zaokruhli = (x) => Math.round(x * 10) / 10;

/** Rozdelí najdlhšiu hranu, kým obrys nemá n bodov. */
export function body(s, n) {
  const b = TVARY[s][1].map((p) => [...p]);
  while (b.length < n) {
    let naj = 0, dlzka = -1;
    b.forEach(([x, y], i) => { const [u, v] = b[(i + 1) % b.length]; const l = Math.hypot(u - x, v - y); if (l > dlzka + 1e-9) { dlzka = l; naj = i; } });
    const [x, y] = b[naj], [u, v] = b[(naj + 1) % b.length];
    b.splice(naj + 1, 0, [zaokruhli((x + u) / 2), zaokruhli((y + v) / 2)]);
  }
  return b;
}
export const najblizsie = (b) => {
  let m = Infinity;
  b.forEach(([x, y], i) => b.slice(i + 1).forEach(([u, v]) => { m = Math.min(m, Math.hypot(u - x, v - y)); }));
  return m;
};
/** Ktoré tvary sa hodia pre daný počet bodiek: nie viac rohov ako bodiek a bodky aspoň 8 od seba. */
export const vhodne = (n) => TVARY.map((_, i) => i).filter((s) => TVARY[s][1].length <= n && najblizsie(body(s, n)) >= 8);

/** Miesta pre čísla: od stredu von, bez prekryvu s bodkami a inými číslami. */
export function stitky(b) {
  const cx = b.reduce((a, p) => a + p[0], 0) / b.length, cy = b.reduce((a, p) => a + p[1], 0) / b.length;
  const ulozene = [];
  return b.map(([x, y], i) => {
    const zaklad = Math.atan2(y - cy, x - cx);
    let naj = null, najSkore = -Infinity;
    for (const [d, o] of [[5.6, 0], [5.6, 35], [5.6, -35], [5.6, 75], [5.6, -75], [5.6, 115], [5.6, -115], [7.2, 0], [5.6, 180], [8, 45], [8, -45]]) {
      const a = zaklad + (o * Math.PI) / 180;
      const p = [zaokruhli(x + Math.cos(a) * d), zaokruhli(y + Math.sin(a) * d)];
      const odBodiek = Math.min(Infinity, ...b.filter((_, k) => k !== i).map(([u, v]) => Math.hypot(u - p[0], v - p[1])));
      const odStitkov = Math.min(Infinity, ...ulozene.map(([u, v]) => Math.hypot(u - p[0], (v - p[1]) * 1.5)));
      const vnutri = p[0] >= 4 && p[0] <= 96 && p[1] >= 3 && p[1] <= 97;
      const skore = Math.min(odBodiek - 5, odStitkov - 7) + (vnutri ? 0 : -50);
      if (skore >= 0) { ulozene.push(p); return p; }
      if (skore > najSkore) { najSkore = skore; naj = p; }
    }
    ulozene.push(naj);
    return naj;
  });
}

const T = {
  sk: {
    od1: 'Spoj bodky po poradí od 1 do {n}.', po: 'Spoj bodky po {k}: začni pri {a}, pokračuj {b}, {c}…', spat: 'Spoj bodky odzadu: od {n} po 1.',
    nap: 'Hľadaj ďalšie číslo v poradí.', pomoc: 'Pomôž mi', hotovo: 'Hotovo, je to {o}.', bezChyby: 'bez chyby', chyby: 'omylov: {n}', bodka: 'bodka {k}',
  },
  cs: {
    od1: 'Spoj tečky po pořadí od 1 do {n}.', po: 'Spoj tečky po {k}: začni u {a}, pokračuj {b}, {c}…', spat: 'Spoj tečky pozpátku: od {n} do 1.',
    nap: 'Hledej další číslo v pořadí.', pomoc: 'Pomoz mi', hotovo: 'Hotovo, je to {o}.', bezChyby: 'bez chyby', chyby: 'omylů: {n}', bodka: 'tečka {k}',
  },
  en: {
    od1: 'Join the dots in order from 1 to {n}.', po: 'Join the dots counting in {k}s: start at {a}, then {b}, {c}…', spat: 'Join the dots backwards: from {n} down to 1.',
    nap: 'Look for the next number.', pomoc: 'Help me', hotovo: 'Done, it is {o}.', bezChyby: 'no mistakes', chyby: 'slips: {n}', bodka: 'dot {k}',
  },
};
// anglický člen: „a house“, „an apple“
const sClenom = (meno, j) => (j === 'en' ? `${/^[aeiou]/.test(meno) ? 'an' : 'a'} ${meno}` : meno);
const cisloBodky = (i, n, krok) => (krok < 0 ? n - i : (i + 1) * krok);

export default {
  id: 'bodky',
  nazov: 'Spoj bodky',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const [n, krok] = UROVNE[u - 1];
    const s = poRade(rng, vhodne(n), kontext);
    const start = rng.cislo(0, n - 1), smer = rng.vyber([1, -1]);
    const nazovTvaru = TVARY[s][0][JAZYK_I[j]];
    const popis = krok < 0 ? t.spat.replace('{n}', n) : krok > 1 ? t.po.replace('{k}', krok).replace('{a}', krok).replace('{b}', 2 * krok).replace('{c}', 3 * krok) : t.od1.replace('{n}', n);
    return {
      zadanie: popis,
      odpoved: s,
      odpovedText: nazovTvaru,
      napoveda: t.nap,
      vysvetlenie: t.hotovo.replace('{o}', sClenom(nazovTvaru, j)),
      data: { s, n, krok, start, smer, j },
    };
  },

  vysledok(vstup) { return vstup[0] <= 2 ? 'prvy' : 'druhy'; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { s, n, krok, start, smer, j } = uloha.data;
    const t = T[j];
    const zaklad = body(s, n);
    const b = Array.from({ length: n }, (_, i) => zaklad[(((start + smer * i) % n) + n) % n]); // poradie ťukania
    const miesta = stitky(b);
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: 't-bd',
      html: `<div class="bd-obal"><svg class="t-svg bd-svg" viewBox="0 0 100 100">
          <polyline class="bd-ciara" points=""/>
          ${b.map(([x, y], i) => `<g class="bd-b" data-i="${i}" role="button" tabindex="0" aria-label="${t.bodka.replace('{k}', cisloBodky(i, n, krok))}">
            <circle class="bd-kruh" cx="${x}" cy="${y}" r="1.9"/><text x="${miesta[i][0]}" y="${miesta[i][1]}" dy=".35em">${cisloBodky(i, n, krok)}</text></g>`).join('')}
        </svg></div>
        <div class="t-pomoc"><button type="button" class="tl tl-druhotne bd-pomoc">${t.pomoc}</button></div>`,
    });
    const svgEl = k.$('.bd-svg'), ciara = k.$('.bd-ciara'), body_ = k.$$('.bd-b'), pomoc = k.$('.bd-pomoc');
    let dalsi = 0, omylov = 0, zaSebou = 0, zamknute = false;
    const kresli = () => { ciara.setAttribute('points', b.slice(0, dalsi).map((p) => p.join(',')).join(' ')); };
    const zvyrazni = () => body_[dalsi]?.classList.add('bd-dalsia');
    const tukni = (i) => {
      if (zamknute || i === null || i < dalsi) return;
      if (i !== dalsi) {
        omylov++; zaSebou++;
        body_[i].classList.add('bd-zle');
        setTimeout(() => body_[i].classList.remove('bd-zle'), 600);
        if (zaSebou >= 2) zvyrazni();
        return;
      }
      body_[i].classList.remove('bd-dalsia');
      body_[i].classList.add('bd-hotova');
      dalsi++; zaSebou = 0; kresli();
      if (dalsi < n) return;
      zamknute = true;
      svgEl.classList.add('bd-cely');
      ciara.setAttribute('points', [...b, b[0]].map((p) => p.join(',')).join(' '));
      pomoc.parentElement.hidden = true;
      priOdpovedi([omylov]);
    };
    // ťuknutie kamkoľvek blízko bodky alebo jej čísla (netreba trafiť presne)
    const najdi = (e) => {
      const r = svgEl.getBoundingClientRect();
      const m = Math.min(r.width, r.height) / 100;
      const px = (e.clientX - r.left - (r.width - 100 * m) / 2) / m, py = (e.clientY - r.top - (r.height - 100 * m) / 2) / m;
      let naj = null, d = 9;
      b.forEach(([x, y], i) => {
        if (i < dalsi) return;
        const l = Math.min(Math.hypot(x - px, y - py), Math.hypot(miesta[i][0] - px, miesta[i][1] - py));
        if (l < d) { d = l; naj = i; }
      });
      return naj;
    };
    const priamo = (e) => { const g = e.target.closest('.bd-b'); return g ? Number(g.dataset.i) : null; };
    svgEl.addEventListener('click', (e) => tukni(najdi(e) ?? priamo(e)));
    svgEl.addEventListener('keydown', (e) => {
      const g = e.target.closest('.bd-b');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tukni(Number(g.dataset.i)); }
    });
    pomoc.addEventListener('click', () => { if (zamknute) return; omylov++; zvyrazni(); });
    const sprava = (druh, veta) => k.sprava(druh, `<strong>${veta}</strong><br>${uloha.vysvetlenie}`);
    return {
      napoveda(veta, text) { k.rada(veta, text); },
      spravne(veta) { sprava('spravne', veta); },
      ukazOdpoved() { sprava('ukazana', ''); },
    };
  },

  popisOdpovede: (vstup, uloha) => (Number(vstup[0]) ? T[uloha.data.j].chyby.replace('{n}', vstup[0]) : T[uloha.data.j].bezChyby),
  popisSpravnej: (uloha) => uloha.odpovedText,
  obrazok: (uloha) => ({ s: uloha.data.s, n: uloha.data.n }),
  nahlad(x) {
    const s = cele(x.s, 0, TVARY.length - 1), n = cele(x.n, 4, 30);
    if (s === null || !n || TVARY[s][1].length > n) return '';
    const b = body(s, n);
    return `<svg class="t-svg nh-bd" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${b.map((p) => p.join(',')).join(' ')}"/>${b.map(([px, py]) => `<circle cx="${px}" cy="${py}" r="2"/>`).join('')}</svg>`;
  },
};
