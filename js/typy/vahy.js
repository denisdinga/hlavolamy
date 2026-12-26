// Typ úlohy: Váhy. Obrázky ovocia na miskách rovnoramenných váh, ktoré sú v rovnováhe.
// Otázka: koľko jabĺk váži ovocie na poslednej váhe. Jablko je vždy jednotka (váži 1).
// Každá váha pridá práve jedno nové ovocie, takže sa dá postupne dopočítať a odpoveď je jednoznačná.
//
// Úrovne (a, b = počet jabĺk):
//  1 🍐 = 2–4 🍎, otázka 2 hrušky         6 🍌 = 🍐🍐 + b🍎, otázka 🍌🍐 alebo 🍌🍌
//  2 🍐 = a🍎, otázka 2–3 hrušky          7 tri váhy: 🍐 = a🍎, 🍌 = 🍐 + b🍎, 🍊 = 🍌🍐, otázka 🍊
//  3 🍐 = a🍎, otázka hrušky + jablká     8 tri váhy, otázka 🍊🍌 alebo 🍊🍊
//  4 dve váhy: 🍌 = 🍐 + b🍎, otázka 🍌    9 🍌 + b🍎 = 🍐🍐 (odčítanie), otázka 🍌🍌 alebo 🍌🍐
//  5 dve váhy, otázka 🍌🍐 alebo 🍌🍌      10 tri váhy s odčítaním, otázka 🍊🍊 a k tomu nič, 🍐 alebo 🍌
// Na miske je najviac 4 kúsky ovocia.

import { zobrazCiselnuUlohu, POLICKO } from '../klavesnica.js';

const JABLKO = '🍎';
const OVOCIE = ['🍐', '🍌', '🍊', '🍋', '🍑', '🍍', '🍉'];
const krat = (n, x) => Array(n).fill(x);

function navrh(rng, u) {
  // indexy: 0 = jablko, 1 = A, 2 = C, 3 = D
  const a = u >= 9 ? rng.cislo(3, 4) : u <= 3 ? rng.cislo(2, 4) : rng.cislo(2, 3);
  const b = rng.cislo(1, 2);
  const A = [[1], krat(a, 0)];
  switch (u) {
    case 1: return { vahy: [A], ciel: [1, 1] };
    case 2: return { vahy: [A], ciel: krat(rng.cislo(2, 3), 1) };
    case 3: return { vahy: [A], ciel: [...krat(rng.cislo(1, 2), 1), ...krat(rng.cislo(1, 2), 0)] };
    case 4: return { vahy: [A, [[2], [1, ...krat(b, 0)]]], ciel: [2] };
    case 5: return { vahy: [A, [[2], [1, ...krat(b, 0)]]], ciel: rng.vyber([[2, 1], [2, 2]]) };
    case 6: return { vahy: [A, [[2], [1, 1, ...krat(rng.cislo(0, 2), 0)]]], ciel: rng.vyber([[2, 1], [2, 2]]) };
    case 7: return { vahy: [A, [[2], [1, ...krat(b, 0)]], [[3], [2, 1]]], ciel: [3] };
    case 8: return { vahy: [A, [[2], [1, ...krat(b, 0)]], [[3], [2, 1]]], ciel: rng.vyber([[3, 2], [3, 3]]) };
    case 9: return { vahy: [A, [[2, ...krat(b, 0)], [1, 1]]], ciel: rng.vyber([[2, 2], [2, 1]]) };
    default: return { vahy: [A, [[2, ...krat(b, 0)], [1, 1]], [[3, 2], [1, 1, 1]]], ciel: rng.vyber([[3, 3], [3, 3, 1], [3, 3, 2]]) };
  }
}

// Váhy ovocia postupne z váh (každá váha má práve jedno nové ovocie).
export function vypocitajVahy(vahy) {
  const w = { 0: 1 };
  for (const [l, p] of vahy) {
    const nezname = [...l, ...p].filter(i => !(i in w));
    const nove = nezname[0];
    if (nezname.some(i => i !== nove) || nove === undefined) return null;
    const sucet = (strana) => strana.filter(i => i !== nove).reduce((s, i) => s + w[i], 0);
    const [moja, druha] = l.includes(nove) ? [l, p] : [p, l];
    const pocet = moja.filter(i => i === nove).length;
    w[nove] = (sucet(druha) - sucet(moja)) / pocet;
  }
  return w;
}

const zapis = (strana, znaky) => {
  const p = {};
  strana.forEach(i => { p[i] = (p[i] || 0) + 1; });
  return Object.keys(p).sort((x, y) => y - x).map(i => (p[i] > 1 ? p[i] + ' ' : '') + znaky[i]).join(' + ');
};

export default {
  id: 'vahy',
  nazov: 'Váhy',
  urovne: 10,

  vytvor(rng, uroven) {
    const u = Math.min(10, Math.max(1, uroven));
    let n, w;
    for (let pokus = 0; pokus < 50; pokus++) {
      n = navrh(rng, u);
      w = vypocitajVahy(n.vahy);
      const hodnoty = Object.values(w);
      // každé ovocie váži celý počet jabĺk, aspoň 2, a dve rôzne ovocia nevážia rovnako
      if (hodnoty.every(x => Number.isInteger(x) && x >= 1) && hodnoty.slice(1).every(x => x >= 2)
        && new Set(hodnoty).size === hodnoty.length) break;
    }
    const znaky = [JABLKO, ...rng.zamiesaj(OVOCIE).slice(0, 3)];
    const odpoved = n.ciel.reduce((s, i) => s + w[i], 0);
    const kroky = Object.keys(w).filter(i => i !== '0').map(i => `${znaky[i]} = ${w[i]} ${JABLKO}`).join(', ');
    return {
      zadanie: `Koľko jabĺk ${JABLKO} váži ${zapis(n.ciel, znaky)}?`,
      odpoved,
      odpovedText: String(odpoved),
      napoveda: `Nahraď každé ovocie jablkami. Začni prvou váhou: ${zapis(n.vahy[0][0], znaky)} = ${zapis(n.vahy[0][1], znaky)}.`,
      vysvetlenie: `${kroky}. Takže ${zapis(n.ciel, znaky)} = ${odpoved} ${JABLKO}.`,
      data: { vahy: n.vahy, ciel: n.ciel, znaky },
    };
  },

  over(uloha, vstup) {
    const t = String(vstup ?? '').replace(/\s/g, '');
    return /^\d+$/.test(t) && parseInt(t, 10) === uloha.odpoved;
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { vahy, ciel, znaky } = uloha.data;
    const obr = (strana) => strana.map(i => znaky[i]);
    const ovl = zobrazCiselnuUlohu(kontajner, {
      popis: `Váhy sú v rovnováhe. Koľko jabĺk ${JABLKO} treba na poslednú váhu?`,
      zadanieHtml: `<span class="vahy-rad">${vahy.map(([l, p]) => vahaSvg(obr(l), obr(p))).join('')}${vahaSvg(obr(ciel), null)}</span>`
        + `<span class="vyraz">${POLICKO} ${JABLKO}</span>`,
      maxZnakov: 3,
    }, priOdpovedi);
    kontajner.querySelector('.ciselna').classList.add('vahy');
    return ovl;
  },
};

export function vahaSvg(lavo, pravo) {
  const misa = (x, obsah) => {
    const velkost = [44, 44, 38, 31, 25][Math.min(4, obsah.length)];
    const text = obsah.length
      ? `<text x="${x}" y="88" font-size="${velkost}" text-anchor="middle">${obsah.join('')}</text>`
      : `<text x="${x}" y="88" font-size="40" font-weight="700" text-anchor="middle" fill="#6B4100">?</text>`;
    return `<line x1="${x}" y1="40" x2="${x - 42}" y2="92" stroke="#8C9AAE" stroke-width="2"/>`
      + `<line x1="${x}" y1="40" x2="${x + 42}" y2="92" stroke="#8C9AAE" stroke-width="2"/>`
      + `<path d="M${x - 56},92 L${x + 56},92 Q${x},128 ${x - 56},92 Z" fill="#fff" stroke="#14233C" stroke-width="3"/>` + text;
  };
  return '<svg class="vaha" viewBox="0 0 320 175" role="img" aria-label="Váhy v rovnováhe">'
    + '<polygon points="160,44 138,160 182,160" fill="#14233C"/><rect x="110" y="158" width="100" height="10" rx="4" fill="#14233C"/>'
    + '<rect x="58" y="36" width="204" height="8" rx="4" fill="#1F4E8C"/><circle cx="160" cy="40" r="9" fill="#14233C"/>'
    + misa(74, lavo) + misa(246, pravo || []) + '</svg>';
}

