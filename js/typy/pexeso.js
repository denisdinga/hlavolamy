// Typ úlohy: Pexeso. Otáčanie kartičiek a hľadanie dvojíc rovnakých obrázkov. Bez časomiery.
// Nemá „zlú odpoveď“: hodnotí sa ako bludisko (metóda vysledok) podľa počtu pokusov (otočení dvojice kartičiek).
//   pokusov ≤ 2 × počet dvojíc → 'prvy', inak 'druhy'. Pexeso sa vždy dohrá, 'ukazane' nevzniká.
//
// Úrovne (kartičky): 1 6   2 8   3 8   4 10   5 12   6 12   7 14   8 16   9 18   10 20
// Od úrovne 3 sú to podobnejšie obrázky (ovocie), od 6 aj podobné farbou (zelenina a ovocie spolu).

import { priTuknuti } from '../klavesnica.js';

const KARTY = [6, 8, 8, 10, 12, 12, 14, 16, 18, 20];
const ROZNE = ['🍎', '🌻', '🚗', '🏠', '⚽', '🐟', '🔑', '🎈', '⭐', '🚲'];
const OVOCIE = ['🍎', '🍐', '🍊', '🍋', '🍌', '🍇', '🍓', '🍒', '🍑', '🍍'];
const ZMIES = ['🍎', '🍅', '🍒', '🍓', '🌶️', '🍊', '🥕', '🍋', '🍐', '🥝', '🍑', '🌽', '🍉', '🥒']; // viac ako 10, aby na 10. úrovni neboli stále tie isté
export const sadaPreUroven = (u) => (u >= 6 ? ZMIES : u >= 3 ? OVOCIE : ROZNE);
export const hranicaPrvy = (dvojic) => 2 * dvojic;
const OTOC_SPAT_MS = 1300;

export default {
  id: 'pexeso',
  nazov: 'Pexeso',
  urovne: 10,
  vetaHotovo: 'Všetky dvojice sú nájdené.',

  vytvor(rng, uroven) {
    const u = Math.min(10, Math.max(1, uroven));
    const dvojic = KARTY[u - 1] / 2;
    const obrazky = rng.zamiesaj(sadaPreUroven(u)).slice(0, dvojic);
    const karty = rng.zamiesaj([...obrazky, ...obrazky]);
    return {
      zadanie: 'Nájdi dvojice rovnakých obrázkov.',
      odpoved: dvojic,
      odpovedText: `${dvojic} dvojíc`,
      napoveda: '',
      vysvetlenie: '',
      data: { karty, dvojic },
    };
  },

  over() { return true; },

  // vstup = počet pokusov
  vysledok(pokusov, uloha) {
    const dvojic = uloha ? uloha.data.dvojic : 10;
    return pokusov <= hranicaPrvy(dvojic) ? 'prvy' : 'druhy';
  },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { karty, dvojic } = uloha.data;
    const stlpce = karty.length === 6 ? 3 : karty.length <= 16 ? 4 : 5; // 6 kartičiek = 3 + 3, nie 4 + 2
    kontajner.innerHTML = `
      <div class="pexeso">
        <div class="list list-pexeso">
          <p class="popis">Nájdi dvojice rovnakých obrázkov. Ťukni na dve kartičky.</p>
          <div class="pex-mriezka pex-${karty.length}" style="--stlpce:${stlpce}" role="group" aria-label="Kartičky">
            ${karty.map((_, i) => `<button type="button" class="karta" data-i="${i}" aria-label="Kartička ${i + 1}"><span></span></button>`).join('')}
          </div>
          <p class="spatna-vazba" role="status">Nájdené: 0 z ${dvojic}</p>
        </div>
      </div>`;
    const tl = [...kontajner.querySelectorAll('.karta')];
    const vazba = kontajner.querySelector('.spatna-vazba');
    let otocene = [], najdene = 0, pokusov = 0, cakame = false;

    const ukaz = (i, ano) => {
      tl[i].classList.toggle('otocena', ano);
      tl[i].querySelector('span').textContent = ano ? karty[i] : '';
      tl[i].setAttribute('aria-label', ano ? `Kartička ${i + 1}: ${karty[i]}` : `Kartička ${i + 1}`);
    };

    priTuknuti(kontajner.querySelector('.pex-mriezka'), '.karta', (e) => {
      const b = e.target.closest('.karta');
      if (!b || cakame) return;
      const i = Number(b.dataset.i);
      if (b.classList.contains('otocena')) return;
      ukaz(i, true);
      otocene.push(i);
      if (otocene.length < 2) return;
      pokusov++;
      const [x, y] = otocene;
      otocene = [];
      if (karty[x] === karty[y]) {
        [x, y].forEach(j => { tl[j].classList.add('par'); tl[j].disabled = true; });
        najdene++;
        vazba.textContent = `Nájdené: ${najdene} z ${dvojic}`;
        if (najdene === dvojic) priOdpovedi(pokusov);
      } else {
        cakame = true;
        setTimeout(() => {
          if (!kontajner.isConnected) return;
          ukaz(x, false); ukaz(y, false);
          cakame = false;
        }, OTOC_SPAT_MS);
      }
    });

    return {
      spravne(veta) {
        vazba.className = 'spatna-vazba spravne';
        vazba.innerHTML = `<strong>${veta}</strong>`;
      },
      napoveda() {},
      ukazOdpoved() {},
    };
  },
};
