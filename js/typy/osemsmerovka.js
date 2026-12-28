// Typ úlohy: Osemsmerovka s témou. Ťukne sa na prvé a posledné písmeno slova.
// Každé hľadané slovo je v mriežke práve raz, žiadne nie je čítateľné odzadu rovnako.
//
// Úrovne (mriežka, slová, smery): 1 5×5 2 →  2 6×6 3 →  3 6×6 3 →↓  4 7×7 4 →↓  5 7×7 4 →↓↘  6 8×8 5
//   7 8×8 5 aj ↗  8 8×8 5 aj odzadu  9 9×9 6 všetky  10 9×9 7 všetky
import { jazyk } from '../memo-ui.js';
import { poRade } from '../kolobeh.js';
import { karta, cele, celePole } from '../karta.js';
import { priTuknuti } from '../klavesnica.js';

const UROVNE = [[5, 2, 1], [6, 3, 1], [6, 3, 2], [7, 4, 2], [7, 4, 3], [8, 5, 3], [8, 5, 4], [8, 5, 6], [9, 6, 8], [9, 7, 8]];
// → ↓ ↘ ↗ ← ↑ ↖ ↙
export const SMERY = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
export const TEMY = {
  sk: [
    ['Kvety', 'RUŽA TULIPÁN NARCIS ASTRA IRIS FIALKA KLINČEK ĽALIA MARGARÉTA KONVALINKA'],
    ['Zvieratá', 'PES MAČKA KÔŇ KRAVA OVCA KOZA ZAJAC JELEŇ LÍŠKA MEDVEĎ HUS SLIEPKA KOHÚT SRNA VEVERICA'],
    ['Ovocie a zelenina', 'JABLKO HRUŠKA SLIVKA ČEREŠŇA MALINA MRKVA CIBUĽA UHORKA KAPUSTA REPA CESNAK ŠALÁT'],
    ['Kuchyňa', 'HRNIEC PANVICA LYŽICA VIDLIČKA TANIER POHÁR ŠÁLKA NÔŽ MISA VARECHA PEC RÚRA'],
    ['Príroda', 'LES LÚKA RIEKA JAZERO HORA STROM KAMEŇ OBLAK SLNKO VIETOR SNEH ROSA'],
  ],
  cs: [
    ['Květiny', 'RŮŽE TULIPÁN NARCIS ASTRA IRIS FIALKA KARAFIÁT LILIE ČEKANKA KOPRETINA'],
    ['Zvířata', 'PES KOČKA KŮŇ KRÁVA OVCE KOZA ZAJÍC JELEN LIŠKA MEDVĚD HUSA SLEPICE KOHOUT VEVERKA'],
    ['Ovoce a zelenina', 'JABLKO HRUŠKA ŠVESTKA TŘEŠEŇ MALINA MRKEV CIBULE OKURKA ZELÍ ŘEPA ČESNEK SALÁT'],
    ['Kuchyně', 'HRNEC PÁNEV LŽÍCE VIDLIČKA TALÍŘ SKLENICE HRNEK NŮŽ MÍSA VAŘEČKA TROUBA'],
    ['Příroda', 'LES LOUKA ŘEKA JEZERO HORA STROM KÁMEN MRAK SLUNCE VÍTR SNÍH ROSA'],
  ],
  en: [
    ['Flowers', 'ROSE TULIP DAISY LILY IRIS ASTER VIOLET PANSY POPPY ORCHID'],
    ['Animals', 'DOG CAT HORSE COW SHEEP GOAT HARE DEER FOX BEAR GOOSE HEN SQUIRREL'],
    ['Fruit and vegetables', 'APPLE PEAR PLUM CHERRY LEMON CARROT ONION BEAN CABBAGE BEET GARLIC LETTUCE'],
    ['In the kitchen', 'POT PAN SPOON FORK PLATE GLASS CUP KNIFE BOWL OVEN KETTLE'],
    ['Nature', 'FOREST MEADOW RIVER LAKE HILL TREE STONE CLOUD SUN WIND SNOW DEW'],
  ],
};
// Náhodné písmená nesmú náhodou poskladať vulgárne slovo.
const ZAKAZANE = ['KOKOT', 'PIČA', 'PICA', 'KURVA', 'JEBAT', 'HOVNO', 'ČURÁK', 'CURAK', 'KUNDA', 'PRDEL', 'RIŤ', 'FUCK', 'SHIT', 'CUNT', 'DICK', 'PISS', 'SEX', 'ARSE', 'NAZI'];
const T = {
  sk: { popis: 'Nájdi slová: ťukni na prvé a potom na posledné písmeno.', tema: 'Téma', pomoc: 'Pomôž mi', nap: 'Hľadaj prvé písmeno slova a pozri sa okolo neho.', vys: 'Slová: {s}.', bezChyby: 'bez chyby', chyby: 'omylov: {n}', polo: 'riadok {r}, stĺpec {s}: {p}' },
  cs: { popis: 'Najdi slova: ťukni na první a potom na poslední písmeno.', tema: 'Téma', pomoc: 'Pomoz mi', nap: 'Hledej první písmeno slova a rozhlédni se kolem něj.', vys: 'Slova: {s}.', bezChyby: 'bez chyby', chyby: 'omylů: {n}', polo: 'řádek {r}, sloupec {s}: {p}' },
  en: { popis: 'Find the words: tap the first letter, then the last one.', tema: 'Theme', pomoc: 'Help me', nap: 'Find the first letter of a word and look around it.', vys: 'Words: {s}.', bezChyby: 'no mistakes', chyby: 'slips: {n}', polo: 'row {r}, column {s}: {p}' },
};

export const slova = (j, t) => TEMY[j][t][1].split(' ');
/** Koľkokrát sa slovo nájde v mriežke (všetkých 8 smerov). */
export function vyskyty(riadky, slovo) {
  const n = riadky.length;
  let pocet = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      for (const [dx, dy] of SMERY) {
        let i = 0;
        while (i < slovo.length) {
          const u = x + dx * i, v = y + dy * i;
          if (u < 0 || v < 0 || u >= n || v >= n || riadky[v][u] !== slovo[i]) break;
          i++;
        }
        if (i === slovo.length) pocet++;
      }
    }
  }
  return pocet;
}

function skus(rng, n, hladane, smery, pismena) {
  const g = Array.from({ length: n }, () => Array(n).fill(null));
  const miesta = [];
  for (const s of [...hladane].sort((a, b) => b.length - a.length)) {
    let ok = false;
    for (let pokus = 0; pokus < 150 && !ok; pokus++) {
      const [dx, dy] = SMERY[smery[rng.cislo(0, smery.length - 1)]];
      const x = rng.cislo(0, n - 1), y = rng.cislo(0, n - 1);
      const kx = x + dx * (s.length - 1), ky = y + dy * (s.length - 1);
      if (kx < 0 || ky < 0 || kx >= n || ky >= n) continue;
      if ([...s].some((p, i) => g[y + dy * i][x + dx * i] !== null && g[y + dy * i][x + dx * i] !== p)) continue;
      [...s].forEach((p, i) => { g[y + dy * i][x + dx * i] = p; });
      miesta.push({ s, x, y, dx, dy });
      ok = true;
    }
    if (!ok) return null;
  }
  const riadky = g.map((r) => r.map((p) => p ?? rng.vyber(pismena)).join(''));
  if (hladane.some((s) => vyskyty(riadky, s) !== 1) || ZAKAZANE.some((z) => vyskyty(riadky, z) > 0)) return null;
  return { riadky, miesta };
}

export default {
  id: 'osemsmerovka',
  nazov: 'Osemsmerovka',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const [n, pocet, smerov] = UROVNE[u - 1];
    const smery = [...Array(smerov).keys()];
    let tema, hladane, mriezka = null;
    for (let i = 0; !mriezka; i++) { // téma s málo krátkymi slovami sa preskočí na ďalšiu
      tema = poRade(rng, [...TEMY[j].keys()], { ...kontext, k: (kontext?.k || 0) + i });
      const vhodne = slova(j, tema).filter((s) => s.length <= n);
      hladane = [];
      for (const s of rng.zamiesaj(vhodne)) {
        if (hladane.length < pocet && !hladane.some((x) => x.includes(s) || s.includes(x))) hladane.push(s);
      }
      if (hladane.length < pocet) continue;
      // náhodné písmená z písmen hľadaných slov (a bežných), aby slová nevyčnievali
      const pismena = [...`${hladane.join('')}${slova(j, tema).join('')}AEIOURSTNLKMP`];
      for (let pokus = 0; pokus < 20 && !mriezka; pokus++) mriezka = skus(rng, n, hladane, smery, pismena);
    }
    const poradie = hladane.map((s) => mriezka.miesta.find((m) => m.s === s));
    return {
      zadanie: T[j].popis,
      odpoved: hladane.join(','),
      odpovedText: hladane.join(', '),
      napoveda: T[j].nap,
      vysvetlenie: T[j].vys.replace('{s}', hladane.join(', ')),
      data: { n, riadky: mriezka.riadky, slova: poradie, tema, j },
    };
  },

  vysledok(vstup) { return vstup[0] <= 2 ? 'prvy' : 'druhy'; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { n, riadky, slova: hladane, tema, j } = uloha.data;
    const t = T[j];
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: 't-os',
      html: `<p class="os-tema">${t.tema}: <b>${TEMY[j][tema][0]}</b></p>
        <ul class="os-slova">${hladane.map((h, i) => `<li data-s="${i}">${h.s}</li>`).join('')}</ul>
        <div class="os-mriezka" style="--n:${n}">${riadky.flatMap((r, y) => [...r].map((p, x) => `<button type="button" class="os-p" data-x="${x}" data-y="${y}" aria-label="${t.polo.replace('{r}', y + 1).replace('{s}', x + 1).replace('{p}', p)}">${p}</button>`)).join('')}</div>
        <div class="t-pomoc v-spodku"><button type="button" class="tl tl-druhotne os-pomoc">${t.pomoc}</button></div>`,
    });
    const polia = k.$$('.os-p'), pomoc = k.$('.os-pomoc');
    const pole = (x, y) => polia[y * n + x];
    const najdene = new Set();
    let prve = null, omylov = 0, zamknute = false;
    const oznacSlovo = (m) => { for (let i = 0; i < m.s.length; i++) pole(m.x + m.dx * i, m.y + m.dy * i).classList.add('os-najdene'); };
    priTuknuti(k.$('.os-mriezka'), '.os-p', (e) => {
      const b = e.target.closest('.os-p');
      if (!b || zamknute) return;
      const x = Number(b.dataset.x), y = Number(b.dataset.y);
      polia.forEach((p) => p.classList.remove('os-zle', 'os-rada'));
      if (!prve) { prve = { x, y }; b.classList.add('os-prve'); return; }
      const [ax, ay] = [prve.x, prve.y];
      pole(ax, ay).classList.remove('os-prve');
      prve = null;
      if (ax === x && ay === y) return;
      // Slová, ktorých konce ležia najviac „o“ políčok od ťuknutých miest.
      const blizko = (px, py, qx, qy, o) => Math.max(Math.abs(px - qx), Math.abs(py - qy)) <= o;
      const slova = (o) => hladane.filter((s, i) => {
        if (najdene.has(i)) return false;
        const kx = s.x + s.dx * (s.s.length - 1), ky = s.y + s.dy * (s.s.length - 1);
        return (blizko(s.x, s.y, ax, ay, o) && blizko(kx, ky, x, y, o)) || (blizko(s.x, s.y, x, y, o) && blizko(kx, ky, ax, ay, o));
      });
      let [m] = slova(0);
      // Na telefóne sú políčka malé: ťuk o jedno vedľa sa uzná, ak je jasné, ktoré slovo to je.
      if (!m && b.getBoundingClientRect().width < 44 && slova(1).length === 1) [m] = slova(1);
      if (!m) {
        omylov++;
        pole(ax, ay).classList.add('os-zle'); b.classList.add('os-zle');
        return;
      }
      najdene.add(hladane.indexOf(m));
      oznacSlovo(m);
      k.$(`.os-slova li[data-s="${hladane.indexOf(m)}"]`).classList.add('os-hotove');
      if (najdene.size < hladane.length) return;
      zamknute = true;
      k.zhasni(pomoc.parentElement);
      priOdpovedi([omylov]);
    });
    pomoc.addEventListener('click', () => {
      const i = hladane.findIndex((_, p) => !najdene.has(p));
      if (i < 0 || zamknute) return;
      omylov++;
      pole(hladane[i].x, hladane[i].y).classList.add('os-rada');
    });
    const sprava = (druh, veta) => k.sprava(druh, `<strong>${veta}</strong>`);
    return {
      napoveda(veta, text) { k.rada(veta, text); },
      spravne(veta) { sprava('spravne', veta); },
      ukazOdpoved() { hladane.forEach(oznacSlovo); k.riesenie(uloha.vysvetlenie); },
    };
  },

  popisOdpovede: (vstup, uloha) => (Number(vstup[0]) ? T[uloha.data.j].chyby.replace('{n}', vstup[0]) : T[uloha.data.j].bezChyby),
  popisSpravnej: (uloha) => uloha.odpovedText,
  obrazok: (uloha) => ({ g: uloha.data.riadky, p: uloha.data.slova.map((m) => [m.x, m.y, m.dx, m.dy, m.s.length]) }),
  nahlad(x) {
    const n = Array.isArray(x.g) ? cele(x.g.length, 5, 9) : null;
    if (!n || !x.g.every((r) => typeof r === 'string' && r.length === n && /^\p{Lu}+$/u.test(r)) || !Array.isArray(x.p) || x.p.length > 7) return '';
    const na = new Set();
    for (const m of x.p) {
      if (!celePole(m, -1, 9, 5) || m.length !== 5) return '';
      const [px, py, dx, dy, d] = m;
      for (let i = 0; i < d; i++) na.add(`${px + dx * i},${py + dy * i}`);
    }
    return `<span class="nh-os" style="--n:${n}">${x.g.flatMap((r, y) => [...r].map((p, i) => `<span class="${na.has(`${i},${y}`) ? 'os-najdene' : ''}">${p}</span>`)).join('')}</span>`;
  },
};
