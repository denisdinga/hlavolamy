// Nápisy okolo úloh. Každý hráč má svoj jazyk (v hárku Hraci stĺpec `jazyk`, v odkaze &j=en), bez neho je slovenčina.
// Úlohy samotné: novšie druhy majú texty v jazykoch priamo v sebe, staršie preloží na obrazovke preklad-en.js.
// Texty pred spustením appky (načítavanie) sú v index.html, e-maily v backend/Kod.gs.
export const NAPISY = {
  sk: {
    lokalita: 'sk-SK', titulok: 'Dnešné úlohy',
    ahoj: (o) => `Ahoj, ${o}!`,
    caka: (n, rady) => `Dnes ťa čaká ${n} úloh: príklady, ${rady ? 'číselné rady, ' : ''}pamäť, obrázky a ďalšie. Každý deň je to trochu iné.`,
    rozrobene: (h, n) => `Dnes už máš hotové ${h} z ${n} úloh. Poďme dokončiť zvyšok.`,
    hotoveZ: (h, n) => `Hotové ${h} z ${n} úloh`,
    uloha: 'Úloha', zPoctu: (k, n) => `${k} z ${n}`,
    zacat: 'Začať', pokracovat: 'Pokračovať', chvilku: 'Chvíľku…', dalej: 'Ďalej', dokoncit: 'Dokončiť', spat: 'Späť',
    dnesne: 'Dnešné úlohy', vcerajsie: 'Včerajšie úlohy', zostalo: (n) => `Včerajšie úlohy (ešte\u00a0${n})`, vcera: (d) => `Včera, ${d}`,
    hotovo: 'Hotovo na dnes.', vceraHotovo: 'Včerajšie úlohy sú hotové.', vyborna: 'Výborná práca', dobra: 'Dobrá práca', zajtra: 'Zajtra ráno prídu nové úlohy.',
    este: 'Ešte jedna úloha',
    vyborne: 'Výborne!', spravne: 'Správne.', druhy: 'Správne, teraz to sedí.', znova: 'Skúsme ešte raz.',
  },
  en: {
    lokalita: 'en-GB', titulok: 'Today’s puzzles',
    ahoj: (o) => `Hello, ${o}!`,
    caka: (n, rady) => `Today you have ${n} puzzles: sums, ${rady ? 'number sequences, ' : ''}memory, pictures and more. Every day is a little different.`,
    rozrobene: (h, n) => `You have done ${h} of ${n} today. Let’s finish the rest.`,
    hotoveZ: (h, n) => `${h} of ${n} done`,
    uloha: 'Puzzle', zPoctu: (k, n) => `${k} of ${n}`,
    zacat: 'Start', pokracovat: 'Continue', chvilku: 'One moment…', dalej: 'Next', dokoncit: 'Finish', spat: 'Back',
    dnesne: 'Today’s puzzles', vcerajsie: 'Yesterday’s puzzles', zostalo: (n) => `Yesterday’s puzzles (${n}\u00a0left)`, vcera: (d) => `Yesterday, ${d}`,
    hotovo: 'All done for today.', vceraHotovo: 'Yesterday’s puzzles are done.', vyborna: 'Excellent work', dobra: 'Good work', zajtra: 'New puzzles arrive tomorrow morning.',
    este: 'One more puzzle',
    vyborne: 'Well done!', spravne: 'Correct.', druhy: 'Correct, that’s it.', znova: 'Let’s try once more.',
  },
};
