// Úlohy na zapamätanie (obrázky, snehuliak): predloha ostane na obrazovke, kým si ju človek pokojne pozrie.
// Žiadne odpočítavanie, ďalej sa ide tlačidlom. Rozhranie je rovnaké ako pri zdieľaných typoch úloh:
// odpocet(kam, sekundy, potom) – sekundy sa tu nepoužívajú.
const NAPIS = { sk: 'Pamätám si', en: 'I’ve got it' };
export function odpocet(kam, _sekundy, potom) {
  const obal = document.createElement('div');
  obal.className = 'pamatam-obal';
  obal.innerHTML = `<button type="button" class="tl tl-hlavne pamatam">${NAPIS[document.documentElement.lang] || NAPIS.sk}</button>`;
  kam.append(obal);
  obal.querySelector('button').addEventListener('click', () => { obal.remove(); potom(); }, { once: true });
}
