// Výsledky z fronty v prehliadači na server. Rovnaké v oboch appkách, zhodu stráži test.
// Z fronty zmizne iba to, čo server potvrdil. Kým niečo čaká, skúša sa znova samo: po chvíli, po návrate siete, pri odchode
// zo stránky aj pri návrate na ňu. Nikdy chybová hláška.
// (29. 12. 2026 ostala celá dávka v telefóne: prvý pokus sa zasekol a ďalšie naň čakali až do nového otvorenia stránky.)
const LIMIT = 30_000;                 // dlhšie sa na odpoveď nečaká
const ZNOVA = [15, 30, 60, 120, 300]; // o koľko sekúnd sa skúsi znova
const NARAZ = 100, BAJTOV = 30_000;   // server Solmea berie najviac 100 naraz; prehliadač pri keepalive pustí spolu 64 kB, takže sa zmestia aj dve po sebe

/** citaj() a zapis(zoznam) = fronta, telo(zaznamy) = text požiadavky.
 *  posli(telo, signal) vráti true = prijaté, false = skúsiť neskôr, null = týmto odkazom to nepôjde (počká na ďalšie otvorenie). */
export function odosielanie({ citaj, zapis, telo, posli }) {
  let ide = null, casovac = 0, neuspechov = 0;

  async function pokus(text) {
    const stop = new AbortController(), limit = setTimeout(() => stop.abort(), LIMIT);
    try { return await posli(text, stop.signal); } catch { return false; } finally { clearTimeout(limit); }
  }

  async function vsetko() {
    clearTimeout(casovac);
    for (let f = citaj(); f.length; f = citaj()) {
      let davka = f.slice(-NARAZ); // najnovšie napred: dnešné výsledky nesmú čakať za staršími, ktoré server z nejakého dôvodu neprijme
      while (davka.length > 1 && new TextEncoder().encode(telo(davka)).length > BAJTOV) davka = davka.slice(-Math.ceil(davka.length / 2));
      const prijate = await pokus(telo(davka));
      if (!prijate) {
        if (prijate === false) casovac = setTimeout(odosli, 1000 * ZNOVA[Math.min(neuspechov++, ZNOVA.length - 1)]);
        return;
      }
      neuspechov = 0;
      const poslane = new Set(davka.map((z) => z.id));
      zapis(citaj().filter((z) => !poslane.has(z.id)));
      if (citaj().some((z) => poslane.has(z.id))) return; // prehliadač zápis nedovolil: neposielať dookola
    }
  }

  const odosli = () => (ide ||= vsetko().finally(() => { ide = null; }));
  const hned = () => { neuspechov = 0; odosli(); };
  globalThis.addEventListener?.('online', hned);
  globalThis.document?.addEventListener('visibilitychange', hned);
  return odosli;
}
