// Spoločné zobrazenie úloh s výberom z možností (veľké textové tlačidlá).
// Používajú ho príslovia (neskôr kalendár, „čo nepatrí“). Odpoveď je index zvolenej možnosti.
// Po 1. chybe sa zvolená možnosť vyradí, po 2. sa pokojne ukáže správna.

export function zobrazVyber(kontajner, { popis, zadanieHtml, moznosti, spravna }, priOdpovedi) {
  kontajner.innerHTML = `
    <div class="vyber">
      <div class="list list-vyber">
        ${popis ? `<p class="popis">${popis}</p>` : ''}
        <p class="zadanie zadanie-text">${zadanieHtml}</p>
        <p class="spatna-vazba" role="status"></p>
      </div>
      <div class="vyber-moznosti" role="group" aria-label="Možnosti">
        ${moznosti.map((m, i) => `<button type="button" class="moznost-text" data-i="${i}">${m}</button>`).join('')}
      </div>
    </div>`;
  const vazba = kontajner.querySelector('.spatna-vazba');
  const tlacidla = [...kontajner.querySelectorAll('.moznost-text')];
  let zamknute = false, posledna = -1;

  kontajner.querySelector('.vyber-moznosti').addEventListener('click', (e) => {
    const b = e.target.closest('.moznost-text');
    if (!b || b.disabled || zamknute) return;
    zamknute = true;
    posledna = Number(b.dataset.i);
    tlacidla.forEach(t => t.classList.toggle('zvolena', t === b));
    priOdpovedi(posledna);
  });

  return {
    napoveda(veta, text) {
      const t = tlacidla[posledna];
      if (t) { t.disabled = true; t.classList.remove('zvolena'); t.classList.add('vyradena'); }
      vazba.className = 'spatna-vazba napoveda';
      vazba.innerHTML = `<strong>${veta}</strong><br>${text}`;
      zamknute = false;
    },
    spravne(veta) {
      tlacidla[spravna].classList.add('ok');
      tlacidla.forEach(t => { t.disabled = true; });
      vazba.className = 'spatna-vazba spravne';
      vazba.innerHTML = `<strong>${veta}</strong>`;
    },
    ukazOdpoved(_text, vysvetlenie) {
      tlacidla.forEach(t => { t.disabled = true; t.classList.remove('zvolena'); });
      tlacidla[spravna].classList.add('ukazana');
      vazba.className = 'spatna-vazba ukazana';
      vazba.innerHTML = vysvetlenie;
    },
  };
}
