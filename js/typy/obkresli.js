// Typ úlohy: Obkresli prstom. Prstom (alebo myšou) sa ide po ceste od jedného obrázka k druhému.
// Dá sa aj ťukať po kúskoch. Nedá sa pokaziť: keď prst zíde z cesty, čiara počká; „Dokresli za mňa“ pomôže.
//
// Úrovne (tvar, šírka cesty): 1 rovná 16  2 oblúk 16  3 esíčko 14  4 dve vlny 13  5 cik-cak (4) 13  6 cik-cak (5) 12
//   7 špirála 11  8 dlhšia špirála 10  9 slučky 10  10 dlhá cesta v štyroch radoch 9
// Výsledok: do 3 zídení z cesty „prvy“, viac „druhy“, s „Dokresli za mňa“ „ukazane“.
import { jazyk } from '../memo-ui.js';
import { karta, cele } from '../karta.js';

const param = (f, n = 400) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/** Natiahne tvar do rámu [x0,x1]×[y0,y1]. */
const doRamu = (body, x0, x1, y0, y1) => {
  const xs = body.map((b) => b[0]), ys = body.map((b) => b[1]);
  const [ax, bx, ay, by] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return body.map(([x, y]) => [x0 + ((x - ax) / (bx - ax)) * (x1 - x0), y0 + ((y - ay) / (by - ay)) * (y1 - y0)]);
};
const spirala = (otacky, r0, r1) => param((t) => { const a = 2 * Math.PI * otacky * t + Math.PI, r = r0 - (r0 - r1) * t; return [50 + 1.42 * r * Math.cos(a), 35 + r * Math.sin(a)]; });
// štyri riadky so zákrutami (najdlhšia a najužšia cesta)
const had = () => {
  const b = [[9, 9]], r = 26 / 3;
  for (let i = 0; i < 3; i++) {
    const vpravo = i % 2 === 0, cx = vpravo ? 82 : 18, cy = 9 + r + 2 * r * i;
    for (let k = 0; k <= 24; k++) { const a = -Math.PI / 2 + (Math.PI * k) / 24; b.push([cx + (vpravo ? 1 : -1) * r * Math.cos(a), cy + r * Math.sin(a)]); }
  }
  b.push([9, 61]);
  return b;
};

// [šírka cesty, body] – poradie = úrovne 1–10 (nemeniť, ide do náhľadu)
export const TVARY = [
  [16, () => [[12, 35], [88, 35]]],
  [16, () => param((t) => [12 + 76 * t, 52 - 34 * Math.sin(Math.PI * t)])],
  [14, () => param((t) => [10 + 80 * t, 35 + 19 * Math.sin(2 * Math.PI * t)])],
  [13, () => param((t) => [9 + 82 * t, 35 + 19 * Math.sin(4 * Math.PI * t)])],
  [13, () => [[9, 56], [30, 14], [50, 56], [70, 14], [91, 56]]],
  [12, () => [[8, 56], [25, 14], [42, 56], [58, 14], [75, 56], [92, 14]]],
  [11, () => spirala(1.5, 30, 8)],
  [10, () => spirala(2, 29.5, 5)],
  [10, () => doRamu(param((t) => { const a = Math.PI + 4 * Math.PI * t; return [a - 3 * Math.sin(a), -3 * Math.cos(a)]; }), 9, 91, 12, 57)],
  [9, had],
];

/** Body rozložené po rovnakých krokoch dĺžky (podľa nich sa sleduje, kam až prst došiel). */
export function prevzorkuj(body, krok = 1.2) {
  const von = [body[0]];
  let zvysok = krok;
  for (let i = 1; i < body.length; i++) {
    let [x0, y0] = body[i - 1];
    const [x1, y1] = body[i];
    let d = Math.hypot(x1 - x0, y1 - y0);
    while (d >= zvysok) {
      const f = zvysok / d;
      x0 += (x1 - x0) * f; y0 += (y1 - y0) * f;
      von.push([x0, y0]);
      d -= zvysok; zvysok = krok;
    }
    zvysok -= d;
  }
  const posl = body[body.length - 1], o = von[von.length - 1];
  if (Math.hypot(posl[0] - o[0], posl[1] - o[1]) > 0.2) von.push(posl);
  return von;
}
export const cesta = (u, zx, zy) => prevzorkuj(TVARY[u][1]()).map(([x, y]) => [zx ? 100 - x : x, zy ? 70 - y : y]);

// [začiatok, cieľ, sk, cs, en] (poradie nemeniť)
export const DVOJICE_CIEST = [
  ['🐝', '🌻', 'od včely ku kvetu', 'od včely ke květině', 'from the bee to the flower'],
  ['🐭', '🧀', 'od myšky k syru', 'od myšky k sýru', 'from the mouse to the cheese'],
  ['🚗', '🏠', 'od auta k domu', 'od auta k domu', 'from the car to the house'],
  ['🐕', '🦴', 'od psíka ku kosti', 'od pejska ke kosti', 'from the dog to the bone'],
  ['🐇', '🥕', 'od zajačika k mrkve', 'od zajíčka k mrkvi', 'from the rabbit to the carrot'],
  ['🦔', '🍎', 'od ježka k jablku', 'od ježka k jablku', 'from the hedgehog to the apple'],
  ['🐿️', '🌰', 'od veveričky k oriešku', 'od veverky k oříšku', 'from the squirrel to the nut'],
  ['✉️', '📮', 'od listu k schránke', 'od dopisu ke schránce', 'from the letter to the postbox'],
  ['🐈', '🥛', 'od mačky k mlieku', 'od kočky k mléku', 'from the cat to the milk'],
  ['🚂', '🚉', 'od vlaku k stanici', 'od vlaku k nádraží', 'from the train to the station'],
  ['🐦', '🌳', 'od vtáčika k stromu', 'od ptáčka ke stromu', 'from the bird to the tree'],
  ['⛵', '🏝️', 'od loďky k ostrovu', 'od loďky k ostrovu', 'from the boat to the island'],
];
const JAZYK_I = { sk: 2, cs: 3, en: 4 };

const T = {
  sk: { popis: (f) => `Obkresli cestu ${f}. Ťahaj prstom alebo myšou.`, pomoc: 'Dokresli za mňa', nap: 'Choď pomaly. Čiara pokračuje od oranžovej bodky.',
    vys: 'Celá cesta je obkreslená.', spat: 'Vráť prst k oranžovej bodke.', bez: 'bez zídenia z cesty', zislo: 'zídení z cesty: {n}', spomocou: 'dokreslené s pomocou' },
  cs: { popis: (f) => `Obkresli cestu ${f}. Táhni prstem nebo myší.`, pomoc: 'Dokresli za mě', nap: 'Jdi pomalu. Čára pokračuje od oranžové tečky.',
    vys: 'Celá cesta je obkreslená.', spat: 'Vrať prst k oranžové tečce.', bez: 'bez sjetí z cesty', zislo: 'sjetí z cesty: {n}', spomocou: 'dokresleno s pomocí' },
  en: { popis: (f) => `Trace the road ${f}. Drag with your finger or the mouse.`, pomoc: 'Finish it for me', nap: 'Go slowly. The line continues from the orange dot.',
    vys: 'The whole road is traced.', spat: 'Bring your finger back to the orange dot.', bez: 'never left the road', zislo: 'left the road: {n}', spomocou: 'finished with help' },
};

const bodyD = (b) => `M${b.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L')}`;
const znacka = ([x, y], e, trieda) => `<text class="${trieda}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central">${e}</text>`;
/** Kresba cesty; `dokial` = koľko bodov je už obkreslených. */
export function cestaSvg(u, p, zx, zy, dokial = 0, trieda = 'ob-svg') {
  const b = cesta(u, zx, zy);
  const w = TVARY[u][0];
  const [a, z] = DVOJICE_CIEST[p];
  return `<svg class="t-svg ${trieda}" viewBox="0 0 100 70" aria-hidden="true">
    <path class="ob-cesta" d="${bodyD(b)}" stroke-width="${w}"/>
    <path class="ob-stred" d="${bodyD(b)}"/>
    <polyline class="ob-ciara" stroke-width="${(w * 0.42).toFixed(1)}" points="${b.slice(0, dokial).map((x) => x.map((n) => n.toFixed(2)).join(',')).join(' ')}"/>
    <circle class="ob-bod" cx="${b[Math.max(0, dokial - 1)][0].toFixed(2)}" cy="${b[Math.max(0, dokial - 1)][1].toFixed(2)}" r="${(w * 0.36).toFixed(1)}"/>
    ${znacka(b[0], a, 'ob-zac')}${znacka(b[b.length - 1], z, 'ob-ciel')}
  </svg>`;
}

export default {
  id: 'obkresli',
  nazov: 'Obkresli prstom',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven)) - 1;
    const j = jazyk(kontext);
    const t = T[j];
    const p = rng.cislo(0, DVOJICE_CIEST.length - 1);
    const zx = u >= 2 && rng.cislo(0, 1) === 1;
    const zy = rng.cislo(0, 1) === 1;
    return {
      zadanie: t.popis(DVOJICE_CIEST[p][JAZYK_I[j]]),
      odpoved: '',
      odpovedText: '',
      napoveda: t.nap,
      vysvetlenie: t.vys,
      data: { u, p, zx, zy, j },
    };
  },

  // vstup = [koľkokrát prst zišiel z cesty, 1 ak pomohlo „Dokresli za mňa“]
  vysledok(vstup) { return vstup[1] ? 'ukazane' : vstup[0] <= 3 ? 'prvy' : 'druhy'; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { u, p, zx, zy, j } = uloha.data;
    const t = T[j];
    const b = cesta(u, zx, zy);
    const w = TVARY[u][0];
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: 't-ob',
      html: `<div class="ob-obal">${cestaSvg(u, p, zx, zy, 1)}</div>
        <div class="t-pomoc"><button type="button" class="tl tl-druhotne" data-a="pomoc">${t.pomoc}</button></div>`,
    });
    const svg = k.$('svg');
    const ciara = svg.querySelector('.ob-ciara');
    const bod = svg.querySelector('.ob-bod');
    const tl = k.$('[data-a="pomoc"]');
    const OKNO = 8; // o koľko bodov dopredu sa dá naraz postúpiť (≈ 10 jednotiek)
    const dosah = Math.max(w / 2 + 1.5, 7);
    let i = 0, mimo = 0, von = false, kreslim = null, hotovo = false, casovac = 0;

    const prekresli = () => {
      ciara.setAttribute('points', b.slice(0, i + 1).map((x) => x.map((n) => n.toFixed(2)).join(',')).join(' '));
      bod.setAttribute('cx', b[i][0].toFixed(2)); bod.setAttribute('cy', b[i][1].toFixed(2));
    };
    const koniec = (pomoc) => {
      hotovo = true; kreslim = null;
      clearInterval(casovac);
      tl.parentElement.hidden = true;
      svg.classList.add('ob-hotove');
      if (pomoc) k.riesenie(uloha.vysvetlenie);
      priOdpovedi([mimo, pomoc ? 1 : 0]);
    };
    const poloha = (e) => {
      const bodSvg = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      return [bodSvg.x, bodSvg.y];
    };
    /** Posunie čiaru za prstom (iba po ceste a najviac o kúsok dopredu). Vráti, či sa pohla. */
    const posun = ([x, y]) => {
      let novy = i;
      for (let n = i + 1; n <= Math.min(b.length - 1, i + OKNO); n++) if (Math.hypot(b[n][0] - x, b[n][1] - y) <= dosah) novy = n;
      if (novy === i) return false;
      i = novy; prekresli();
      return true;
    };
    const naCeste = ([x, y]) => b.some(([cx, cy]) => Math.hypot(cx - x, cy - y) <= w / 2 + 3);
    svg.addEventListener('pointerdown', (e) => {
      if (hotovo || casovac) return;
      e.preventDefault();
      svg.setPointerCapture(e.pointerId);
      kreslim = poloha(e); von = false;
      // ťuknutie inde sa neráta ako zídenie z cesty, iba sa povie, odkiaľ pokračovať
      const priBodke = Math.hypot(b[i][0] - kreslim[0], b[i][1] - kreslim[1]) <= dosah;
      if (posun(kreslim) || priBodke) k.sprava('', ''); else k.sprava('napoveda', t.spat);
      if (i === b.length - 1) koniec(false);
    });
    svg.addEventListener('pointermove', (e) => {
      if (!kreslim || hotovo) return;
      // rýchly ťah: medzi dvoma hláseniami prsta sa ide po malých krokoch, nech čiara nezaostane
      const [x0, y0] = kreslim, ciel = poloha(e);
      const krokov = Math.max(1, Math.ceil(Math.hypot(ciel[0] - x0, ciel[1] - y0) / 3));
      for (let n = 1; n <= krokov; n++) posun([x0 + ((ciel[0] - x0) * n) / krokov, y0 + ((ciel[1] - y0) * n) / krokov]);
      kreslim = ciel;
      if (i === b.length - 1) { koniec(false); return; }
      // zídenie z cesty sa ráta raz, kým sa prst nevráti
      const jeNaCeste = naCeste(ciel);
      if (!jeNaCeste && !von) { von = true; mimo++; k.sprava('napoveda', t.spat); }
      else if (jeNaCeste && von) { von = false; k.sprava('', ''); }
    });
    const pusti = () => { kreslim = null; if (von) { von = false; k.sprava('', ''); } };
    svg.addEventListener('pointerup', pusti);
    svg.addEventListener('pointercancel', pusti);
    tl.addEventListener('click', () => {
      if (hotovo || casovac) return;
      tl.disabled = true;
      casovac = setInterval(() => {
        if (!svg.isConnected) { clearInterval(casovac); return; }
        i = Math.min(b.length - 1, i + 2);
        prekresli();
        if (i === b.length - 1) koniec(true);
      }, 30);
    });

    return {
      napoveda(veta, text) { k.rada(veta, text); },
      spravne(veta) { k.sprava('spravne', `<strong>${veta}</strong><br>${uloha.vysvetlenie}`); },
      ukazOdpoved() { k.riesenie(uloha.vysvetlenie); },
    };
  },

  popisOdpovede: (vstup, uloha) => {
    const t = T[uloha.data.j];
    if (vstup[1]) return t.spomocou;
    return Number(vstup[0]) ? t.zislo.replace('{n}', vstup[0]) : t.bez;
  },
  popisSpravnej: () => '',
  obrazok: (uloha) => ({ u: uloha.data.u, p: uloha.data.p, zx: uloha.data.zx, zy: uloha.data.zy }),
  nahlad(x) {
    if (cele(x.u, 0, TVARY.length - 1) === null || cele(x.p, 0, DVOJICE_CIEST.length - 1) === null) return '';
    return cestaSvg(x.u, x.p, x.zx === true, x.zy === true, cesta(x.u, x.zx === true, x.zy === true).length, 'ob-svg nh-ob');
  },
};
