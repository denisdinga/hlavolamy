// Výber slova podľa dňa tak, aby sa dlho neopakovalo pri akomkoľvek rozvrhu (denne, iba v pondelky, každý tretí deň).
// Dni sa delia na obdobia dlhé ako zoznam a v každom sa zoznam premieša nanovo, takže sa slová netočia v malom kruhu.
import { vytvorRng } from './rng.js';

const nsd = (a, b) => (b ? nsd(b, a % b) : a);

/** Prvok zoznamu pre daný deň (číslo dňa od 1970) a k-tu úlohu toho typu v tom dni. */
export function podlaDna(zoznam, den, k = 0) {
  const n = zoznam.length;
  const obdobie = Math.floor(den / n);
  const poradie = vytvorRng(`slova|${zoznam.join(',')}|${obdobie}`).zamiesaj(zoznam);
  let krok = Math.max(1, Math.round(n * 0.38)); // nesúdeliteľný s n: viac úloh v jeden deň dostane rôzne slová
  while (nsd(krok, n) !== 1) krok++;
  return poradie[(den - obdobie * n + k * krok) % n];
}

/** Prvok krátkeho zoznamu po rade: v každom ďalšom cykle striedania úloh (kontext.kolo) nasledujúci, nech sa neopakuje ten istý. */
export function podlaKola(zoznam, kontext) {
  const i = (Number.isInteger(kontext?.kolo) ? kontext.kolo : Number(kontext?.den) || 0) + (kontext?.k || 0);
  return zoznam[((i % zoznam.length) + zoznam.length) % zoznam.length];
}

/** Obrázok či téma z krátkeho zoznamu: keď je známe kolo, ide po rade (nabudúce vždy iný), inak (ukážka) rozhodne žreb. */
export function poRade(rng, zoznam, kontext) {
  const zrebom = rng.vyber(zoznam); // žreb sa ťahá vždy, nech zvyšok úlohy na kole nezávisí
  return Number.isInteger(kontext?.kolo) ? podlaKola(zoznam, kontext) : zrebom;
}
