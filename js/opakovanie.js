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

/** Čo videl pred dneškom: Map(odtlačok → dátum). */
export const nedavneUlohy = (zaznam, datum) => new Map(Object.entries(zaznam || {}).filter(([, d]) => d < datum && d >= najstarsi(datum)));

/** Zapíše dnešnú úlohu a zahodí staré. */
export const pridajVidenu = (zaznam, datum, kluc) => ({
  ...Object.fromEntries(Object.entries(zaznam || {}).filter(([, d]) => d >= najstarsi(datum))), [kluc]: datum,
});
