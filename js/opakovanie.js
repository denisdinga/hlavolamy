// Aby tá istá úloha neprišla znova ani o pár dní: prehliadač si pamätá odtlačky úloh, ktoré človek videl v posledných dňoch.
// Ukladá sa { odtlačok: dátum }. Dnešné úlohy sa pri výbere nerátajú, takže po obnovení stránky ostanú dnešné úlohy rovnaké.
export const DNI_BEZ_OPAKOVANIA = 10;

/** Krátky odtlačok textu (FNV-1a), aby sa neukladalo celé zadanie. */
export function odtlacok(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

const najstarsi = (datum) => new Date(Date.parse(`${datum}T00:00:00Z`) - DNI_BEZ_OPAKOVANIA * 864e5).toISOString().slice(0, 10);

/** Čo videl pred dňom `datum`: Map(odtlačok → dátum). `dokedy`: pri dokončovaní včerajších úloh aj to, čo už videl dnes. */
export const nedavneUlohy = (zaznam, datum, dokedy = datum) => new Map(Object.entries(zaznam || {})
  .filter(([, d]) => d !== datum && d <= dokedy && d >= najstarsi(datum)));

/** Zapíše dnešnú úlohu a zahodí staré. */
export const pridajVidenu = (zaznam, datum, kluc) => ({
  ...Object.fromEntries(Object.entries(zaznam || {}).filter(([, d]) => d >= najstarsi(datum))), [kluc]: datum,
});

/** Čo pozná server z iných zariadení { dátum: 'odtlačok odtlačok …' }, doplnené do toho, čo vie tento prehliadač. */
export function spojVidene(tu, zoServera, datum, dokedy = datum) {
  const von = { ...(tu || {}) };
  for (const den of Object.keys(zoServera || {}).sort()) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(den) || den === datum || den > dokedy) continue;
    for (const k of String(zoServera[den]).split(' ')) if (k && !(von[k] >= den && von[k] !== datum && von[k] <= dokedy)) von[k] = den;
  }
  return von;
}
