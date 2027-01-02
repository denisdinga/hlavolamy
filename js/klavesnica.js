// Spoločné zobrazenie pre číselné úlohy: zadanie + políčko odpovede + veľká klávesnica.
// Používajú ho všetky typy, kde sa odpoveď píše (príklady, postupnosti, pamäť, pyramída, každodenné počty).
// Voľby: maxZnakov (predvolene 6), extra: ',' alebo ':' (kláves pre eurá / čas), sirka: na koľko znakov je políčko široké,
// nuly: odpoveď sú číslice, nie číslo, a môže sa začínať nulou („0 5 3“ v Zapamätaj si). Inak nulu na začiatku nahradí ďalšia číslica (05 → 5).

// Znamienko nikdy na konci riadku bez čísla („+ ⏎ 8“): spojí „+ 8“ a „= 83“ nezlomiteľnou medzerou.
export const nezalamuj = (t) => String(t).replace(/([+−×÷=?]) (?=[\d?−])/g, '$1 ').replace(/(\d) (?=[+−×÷=])/g, '$1 ')
  .replace(/[^ \n]{27,}/g, (r) => r.replace(/(\d)\u00a0(?=[+−×÷=])/g, '$1 ')); // pridlhý súčet sa smie zalomiť pred znamienkom, inak vylezie z karty (kocky, 2. 1. 2027)

/** Veta s riešením. Volá ju aj hlavny.js, aby pre ňu bolo miesto od začiatku. */
export const vetaRiesenia = (spravna, vysvetlenie) => `Správna odpoveď je <strong>${spravna}</strong>.<br>${nezalamuj(vysvetlenie)}`;

export function zobrazCiselnuUlohu(kontajner, { zadanieHtml, popis, maxZnakov = 6, extra = null, nuly = Boolean(extra), sirka = extra ? 5 : Math.min(maxZnakov, 4) }, priOdpovedi) {
  kontajner.innerHTML = `
    <div class="ciselna">
      <div class="list">
        ${popis ? `<p class="popis">${popis}</p>` : ''}
        <p class="zadanie" aria-live="polite">${zadanieHtml}</p>
        <p class="spatna-vazba" role="status"></p>
      </div>
      <div class="klavesnica" role="group" aria-label="Klávesnica">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(c => `<button type="button" class="kl" data-c="${c}">${c}</button>`).join('')}
        ${extra
          ? `<button type="button" class="kl" data-c="${extra}">${extra}</button>
             <button type="button" class="kl" data-c="0">0</button>
             <button type="button" class="kl kl-zmaz" data-a="zmaz">Zmazať</button>
             <button type="button" class="kl kl-hotovo kl-siroke" data-a="hotovo" disabled>Hotovo</button>`
          : `<button type="button" class="kl kl-zmaz" data-a="zmaz">Zmazať</button>
             <button type="button" class="kl" data-c="0">0</button>
             <button type="button" class="kl kl-hotovo" data-a="hotovo" disabled>Hotovo</button>`}
      </div>
    </div>`;

  const odpoved = kontajner.querySelector('.odpoved');
  const hotovo = kontajner.querySelector('[data-a="hotovo"]');
  const vazba = kontajner.querySelector('.spatna-vazba');
  // Políčko je od začiatku široké na najdlhšiu možnú odpoveď (css: --zn): pri písaní sa nič neposúva a šírka nič neprezradí.
  odpoved.style.setProperty('--zn', sirka >= 4 && !extra ? sirka + 0.3 : sirka); // aj s medzerou medzi tisícmi (3 072)
  let text = '';
  let zamknute = false;

  const prekresli = () => {
    odpoved.textContent = text || ' ';
    odpoved.classList.toggle('prazdna', !text);
    hotovo.disabled = !text || zamknute;
  };

  const stlac = (c) => {
    if (zamknute) return;
    if (c === 'zmaz') text = text.slice(0, -1);
    else if (c === 'hotovo') { if (text) { zamknute = true; prekresli(); priOdpovedi(text); } return; }
    else if (c === extra) { if (text && !text.includes(extra)) text += c; }
    else if (text.length < maxZnakov) text = (text === '0' && !nuly ? '' : text) + c;
    vazba.textContent = '';
    vazba.className = 'spatna-vazba';
    prekresli();
  };

  // Číslice a „Zmazať“ reagujú hneď pri dotyku: pri rýchlom ťukaní (prst sa pohne alebo sa dva dotyky
  // prekryjú) prehliadač udalosť „click“ nepošle a číslica by sa stratila.
  // „Hotovo“ ostáva na „click“; „click“ s detail 0 je ovládanie bez dotyku (Enter, medzerník).
  const klavesy = kontajner.querySelector('.klavesnica');
  const zTlacidla = (e) => { const b = e.target.closest('button'); return b && !b.disabled ? b : null; };
  // Klik myšou nedáva tlačidlu fokus: Enter po klikaní potvrdí odpoveď a nestlačí poslednú číslicu znova.
  klavesy.addEventListener('mousedown', (e) => e.preventDefault());
  klavesy.addEventListener('pointerdown', (e) => {
    const b = zTlacidla(e);
    if (b && e.button === 0 && b.dataset.a !== 'hotovo') stlac(b.dataset.c ?? b.dataset.a);
  });
  klavesy.addEventListener('click', (e) => {
    const b = zTlacidla(e);
    if (b && (b.dataset.a === 'hotovo' || e.detail === 0)) stlac(b.dataset.c ?? b.dataset.a);
  });

  // Fyzická klávesnica na PC
  const naKlaves = (e) => {
    if (!kontajner.isConnected) { document.removeEventListener('keydown', naKlaves); return; }
    // Kto píše číslice na klávesnici, už nevyberá Tabom: Enter potom potvrdí odpoveď.
    if ((/^\d$/.test(e.key) || e.key === 'Backspace') && klavesy.contains(document.activeElement)) document.activeElement.blur();
    if (/^\d$/.test(e.key)) stlac(e.key);
    else if (extra && (e.key === extra || (extra === ':' ? '.,;' : '.,').includes(e.key))) stlac(extra); // 16.45 = 16:45, 3.5 = 3,5
    else if (e.key === 'Backspace') stlac('zmaz');
    // Enter na tlačidle vybranom klávesnicou (Tab) stlačí iba to tlačidlo, inak by sa za číslicou hneď odoslala odpoveď.
    else if (e.key === 'Enter') { if (!e.target.closest?.('button')) stlac('hotovo'); }
  };
  document.addEventListener('keydown', naKlaves);

  prekresli();

  return {
    // zamkne/odomkne klávesnicu (napr. kým sa ukazujú čísla na zapamätanie)
    zamkni(stav) {
      zamknute = stav;
      kontajner.querySelectorAll('.kl').forEach(b => { if (b.dataset.a !== 'hotovo') b.disabled = stav; });
      prekresli();
    },
    // po 1. chybe: nápoveda, políčko sa vyprázdni, dá sa písať znova
    napoveda(veta, napoveda) {
      vazba.className = 'spatna-vazba napoveda';
      vazba.innerHTML = `<strong>${veta}</strong><br>${nezalamuj(napoveda)}`;
      text = ''; zamknute = false; prekresli();
    },
    spravne(veta) {
      odpoved.classList.add('ok');
      vazba.className = 'spatna-vazba spravne';
      vazba.innerHTML = `<strong>${veta}</strong>`;
    },
    // po 2. chybe: pokojne ukáže správnu odpoveď
    ukazOdpoved(spravna, vysvetlenie) {
      text = String(spravna);
      zamknute = true; prekresli();
      odpoved.textContent = spravna;
      odpoved.classList.add('ukazana');
      vazba.className = 'spatna-vazba ukazana';
      vazba.innerHTML = vetaRiesenia(spravna, vysvetlenie);
    },
  };
}

/**
 * Pre úlohy, kde sa ťuká veľakrát po sebe (písmená, políčka): platí hneď dotyk prsta. „click“ prehliadač nepošle, keď sa dva
 * dotyky prekryjú alebo sa prst pohne, a rýchle ťukanie sa strácalo (pripomienka 28. 12. 2026).
 * `ciel` = CSS výber toho, na čo sa ťuká. Kde jedno ťuknutie rovno odpovie (výber z možností, „Hotovo“), ostáva „click“.
 */
export function priTuknuti(prvok, ciel, fn) {
  let hned = false; // ťuknutie sa vybavilo už pri dotyku
  prvok.addEventListener('pointerdown', (e) => {
    hned = e.button === 0 && !!e.target.closest(ciel);
    if (hned) fn(e);
  });
  // Po dotyku už žiadny „click“: nesmie padnúť na to, čo sa medzitým pod prstom objavilo.
  prvok.addEventListener('touchend', (e) => { if (hned && e.cancelable) e.preventDefault(); });
  // „click“: klávesnica a čítačka obrazovky (detail 0), alebo ťuknutie tesne vedľa, ktoré prehliadač priradil tlačidlu sám
  prvok.addEventListener('click', (e) => { if (!hned || e.detail === 0) fn(e); });
}

// Políčko odpovede vložené do zadania (napr. „7 + 5 = [ ]“)
export const POLICKO = '<span class="odpoved prazdna" aria-label="Tvoja odpoveď"> </span>';
