// Úlohy prevzaté z dedkovej aplikácie majú texty po slovensky. Pre anglického príjemcu sa preložia tu,
// na obrazovke (rovnako ako preklad-cs.js). Test: memo/testy/anglictina.mjs.
const N = '(\\d[\\d\\s\\u00a0]*(?::\\d\\d)?)'; // číslo alebo čas
// medzera vo vzore = aj nezlomiteľná: v radách pri číslach nimi klavesnica.js drží príklad pokope („4 × 5 je 5-krát 4“)
const re = (s) => new RegExp(s.replaceAll(' ', '[ \\u00a0]').replaceAll('#', N), 'g');
// Celé slovo. Bez pohľadu dozadu vo výraze: Safari pred 16.4 ho nepozná a nenačítala by sa celá stránka.
const slovo = (s, nove) => [new RegExp(`(^|[^\\p{L}])${s}(?!\\p{L})`, 'gu'), `$1${nove}`];
const C = '(\\d{1,2}:\\d\\d)', D = '((?:\\d+\\sh)?\\s?(?:\\d+\\smin)?)';
const udalost = (sk, en) => [new RegExp(sk.replaceAll('@', C).replaceAll('%', D), 'g'), (_, a, b) => en(a, b)];
// „1 hodinu a 20 minút“, „5 hodín“, „40 minútami“ → „1 hour and 20 minutes“
const T = '(\\d+ (?:hod\\p{L}+|minút\\p{L}*)(?: a \\d+ minút\\p{L}*)?)';
const jednotka = (n, j) => `${n} ${j}${n === '1' ? '' : 's'}`;
const trvanie = (s) => [[/(\d+) hod/, 'hour'], [/(\d+) minút/, 'minute']]
  .map(([r, j]) => (s.match(r) ? jednotka(s.match(r)[1], j) : null)).filter(Boolean).join(' and ');
const casTrvanie = (sk, en) => [new RegExp(sk.replaceAll('@', C).replaceAll('%', T), 'gu'), en];

// Klávesnica a výber z možností (pri každej úlohe).
const SPOLOCNE = [['Zmazať', 'Delete'], ['Hotovo', 'Done'], ['Správna odpoveď je', 'The correct answer is'], ['Tvoja odpoveď', 'Your answer'],
  ['Klávesnica', 'Keypad'], ['Možnosti', 'Choices']];

const TYPY = {
  priklady: [
    ['Vypočítaj', 'Work it out'], ['Po častiach', 'Step by step'], ['potom ešte', 'then also'], ['a ešte', 'and then'],
    [re('Pripočítaj # k číslu #\\.'), 'Add $1 to $2.'],
    [re('Koľko zostane, keď od # uberieš #\\?'), 'How much is left if you take $2 away from $1?'],
    ['Potom to sčítaj', 'Then add them up'], ['a všetko sčítaj', 'and add it all up'], ['Napríklad', 'For example'],
    ['Skús odhad', 'Try an estimate'], [re('Koľko ešte zostáva do #\\?'), 'How much is still left to reach $1?'],
    [re('Koľkokrát sa # zmestí do #\\?'), 'How many times does $1 go into $2?'],
    ['Hľadáme číslo, pre ktoré', 'We are looking for the number where'], ['Najprv násobenie', 'Multiply first'],
    ['Najprv obe násobenia', 'Do both multiplications first'], ['Potom pripočítaj', 'Then add'], ['Potom odčítaj', 'Then take away'],
    ['Potom ich sčítaj', 'Then add them'], ['Potom ich odčítaj', 'Then subtract them'],
    [re('× # je #-krát #\\.'), '× $1 is $2 times $3.'],
    [/ {2}a {2}/g, '  and  '], [/, a (?=\d)/g, ', and '], slovo('potom', 'then'),
    // ľahké stupne
    [re('Začni pri # a pripočítaj #'), 'Start at $1 and add $2'], [re('Začni pri # a uber #'), 'Start at $1 and take away $2'], ['Správne je', 'The right answer is'],
  ],
  znamienka: [
    ['Doplň znamienka, aby to platilo.', 'Add the signs to make it true.'], ['Znamienka', 'Signs'], ['Prvé znamienko je', 'The first sign is'],
    ['Doplň zvyšok.', 'Fill in the rest.'], ['Správne je', 'The right answer is'],
    ['Výsledok je väčší ako prvé číslo.', 'The result is bigger than the first number.'], ['Výsledok je menší ako prvé číslo.', 'The result is smaller than the first number.'],
  ],
  postupnosti: [
    ['Ktoré číslo príde ďalej?', 'Which number comes next?'], ['Čísla sa menia stále rovnako', 'The numbers change by the same amount'], ['O koľko?', 'By how much?'],
    [re('Každé ďalšie číslo je o # menšie'), 'Each next number is $1 smaller'], [re('Každé ďalšie číslo je o # väčšie'), 'Each next number is $1 bigger'],
    ['Pozri sa, o koľko sa čísla menia', 'Look at how much the numbers change'],
    ['Každé ďalšie číslo je polovica predchádzajúceho.', 'Each next number is half of the one before.'],
    ['Každé ďalšie číslo je tretina predchádzajúceho.', 'Each next number is a third of the one before.'],
    [re('Porovnaj # a #\\. Koľkokrát je menšie\\?'), 'Compare $1 and $2. How many times smaller is it?'],
    [re('Každé ďalšie číslo je #-krát väčšie\\.'), 'Each next number is $1 times bigger.'],
    [re('Čísla rastú stále rýchlejšie\\. Koľkokrát je # väčšie ako #\\?'), 'The numbers grow faster and faster. How many times bigger is $1 than $2?'],
    [re('Rozdiel sa zakaždým zväčší o #'), 'The gap grows by $1 each time'], ['Pozri sa na rozdiely', 'Look at the gaps'],
    ['Ako pokračujú?', 'How do they go on?'], [/Striedavo (\S+) a (\S+?)\./g, 'Taking turns: $1 and $2.'], ['Opakujú sa.', 'They repeat.'],
    ['Sú to dve postupnosti striedavo', 'These are two sequences taking turns'], [/\) a (?=\d)/g, ') and '],
    ['Pozri sa iba na každé druhé číslo', 'Look only at every second number'],
    ['Rozdiel sa zakaždým zdvojnásobí', 'The gap doubles each time'], ['Rozdiel sa zakaždým strojnásobí', 'The gap triples each time'],
    ['Každé číslo je súčet dvoch predchádzajúcich.', 'Each number is the sum of the two before it.'],
    [re('Pozri sa, ako vzniklo # z čísel # a #'), 'Look how $1 was made from $2 and $3'],
    [/Každé číslo je dvojnásobok predchádzajúceho a ešte (\S+?)\./g, 'Each number is twice the one before, then $1.'],
    [/Každé číslo je trojnásobok predchádzajúceho a ešte (\S+?)\./g, 'Each number is three times the one before, then $1.'],
    [re('Skús, koľkokrát je # väčšie ako # — a čo chýba alebo prebýva\\.'), 'See how many times $2 fits into $1 — and what is missing or left over.'],
  ],
  pamat: [
    ['Zapamätaj si čísla. Potom ich napíš', 'Remember the numbers. Then type them'], ['(od konca)', '(from the end)'], [', pospiatky', ', backwards'], ['pospiatky', 'backwards'],
    ['Ukážem ti čísla ešte raz. Skús si ich povedať nahlas.', 'Here are the numbers once more. Try saying them out loud.'], ['Čísla boli', 'The numbers were'],
  ],
  pyramida: [
    ['Každá tehla je súčet dvoch pod ňou. Ktoré číslo patrí na otáznik?', 'Each brick is the sum of the two below it. Which number goes on the question mark?'],
    ['Každá tehla je súčet dvoch tehál priamo pod ňou. Ak poznáš tehlu hore a jednu dole, druhú dostaneš odčítaním.',
      'Each brick is the sum of the two bricks right below it. If you know the top one and one below, subtract to get the other.'],
    ['Celá pyramída zdola', 'The whole pyramid from the bottom'], slovo('Pyramída so základom', 'Pyramid with base'),
  ],
  kazdodenne: [
    udalost('Vlak odchádza o @ a cesta trvá %\\. O koľkej príde do cieľa\\?', (a, d) => `The train leaves at ${a} and the journey takes ${d}. What time does it arrive?`),
    udalost('Vlak prišiel do cieľa o @\\. Cesta trvala %\\. O koľkej odchádzal\\?', (a, d) => `The train arrived at ${a}. The journey took ${d}. What time did it leave?`),
    udalost('Autobus odchádza o @ a cesta trvá %\\. O koľkej prídeš\\?', (a, d) => `The bus leaves at ${a} and the journey takes ${d}. What time will you arrive?`),
    udalost('Autobus prišiel do cieľa o @\\. Cesta trvala %\\. O koľkej odchádzal\\?', (a, d) => `The bus arrived at ${a}. The journey took ${d}. What time did it leave?`),
    udalost('Výlet sa začína o @ a potrvá %\\. O koľkej sa skončí\\?', (a, d) => `The trip starts at ${a} and will take ${d}. What time does it end?`),
    udalost('Výlet sa skončil o @ a trval %\\. O koľkej sa začal\\?', (a, d) => `The trip ended at ${a} and took ${d}. What time did it start?`),
    udalost('Film v televízii sa začína o @ a trvá %\\. O koľkej sa skončí\\?', (a, d) => `The film on TV starts at ${a} and lasts ${d}. What time does it end?`),
    udalost('Film v televízii sa skončil o @ a trval %\\. O koľkej sa začal\\?', (a, d) => `The film on TV ended at ${a} and lasted ${d}. What time did it start?`),
    udalost('Návšteva u lekára sa začína o @ a potrvá %\\. O koľkej sa skončí\\?', (a, d) => `The doctor’s appointment starts at ${a} and will take ${d}. What time does it end?`),
    udalost('Návšteva u lekára sa skončila o @ a trvala %\\. O koľkej sa začala\\?', (a, d) => `The doctor’s appointment ended at ${a} and took ${d}. What time did it start?`),
    udalost('Omša sa začína o @ a trvá %\\. O koľkej sa skončí\\?', (a, d) => `The church service starts at ${a} and lasts ${d}. What time does it end?`),
    udalost('Omša sa skončila o @ a trvala %\\. O koľkej sa začala\\?', (a, d) => `The church service ended at ${a} and lasted ${d}. What time did it start?`),
    [re('Odpočítaj od # najprv hodiny, potom minúty'), 'From $1, take away the hours first, then the minutes'],
    [re('Pripočítaj k # najprv hodiny, potom minúty'), 'To $1, add the hours first, then the minutes'],
    ['Hodina má 60 minút.', 'An hour has 60 minutes.'],
    ['Vrátia:', 'Change:'], ['Čas:', 'Time:'],
  ],
  hodiny: [
    ['Koľko je hodín?', 'What time is it?'],
    casTrvanie('Koľko hodín bude o %\\?', (_, d) => `What time will it be in ${trvanie(d)}?`),
    casTrvanie('Koľko hodín bolo pred %\\?', (_, d) => `What time was it ${trvanie(d)} ago?`),
    casTrvanie('O % bude @', (_, d, c) => `In ${trvanie(d)} it will be ${c}`),
    casTrvanie('Pred % bolo @', (_, d, c) => `${trvanie(d)} ago it was ${c}`),
    [/Malá ručička ukazuje (\d+), veľká/g, 'The short hand points to $1, the long hand'],
    [/long hand na (\d+), to je (\d+) minút\p{L}*/gu, 'long hand to $1, that is $2 minutes'], ['long hand presne na 12', 'long hand exactly to 12'],
    ['Malá ručička ukazuje hodiny, veľká minúty. Každé číslo na ciferníku je 5 minút.', 'The short hand shows the hours, the long hand the minutes. Each number on the dial is 5 minutes.'],
    [re('Koľko minút zostáva do #\\?'), 'How many minutes are left until $1?'],
    [/Do (\d{1,2}:\d\d) zostáva (\d+) minút(?: \(([^)]*)\))?/g, (_, c, m, d) => `There are ${jednotka(m, 'minute')} until ${c}${d ? ` (${trvanie(d)})` : ''}`],
    ['Hodiny ukazujú', 'The clock shows'],
    ['Najprv dopočítaj do celej hodiny, potom pridaj zvyšok.', 'First count up to the full hour, then add the rest.'],
    ['Najprv pripočítaj celé hodiny, potom minúty.', 'First add the whole hours, then the minutes.'],
    ['Najprv odpočítaj celé hodiny, potom minúty.', 'First take away the whole hours, then the minutes.'],
    ['60 minút je jedna hodina.', '60 minutes make one hour.'],
    ['Hodiny s ručičkami', 'Clock with hands'],
  ],
  tvary: [
    [/Je to ten istý tvar, pootočený o (\d+)°\./g, 'It is the same shape, turned by $1°.'],
    ['Ktorý tvar je ten istý, len pootočený?', 'Which shape is the same, only turned?'], ['Ktorý tvar je ', 'Which shape is '], ['ten istý', 'the same'],
    [', len pootočený?', ', only turned?'], ['Prevrátený (zrkadlový) sa nepočíta.', 'A mirror image does not count.'],
    ['Ktorý dielik zapadne do diery?', 'Which piece fits into the hole?'], ['Ktorý dielik ', 'Which piece '], ['zapadne do diery', 'fits into the hole'],
    ['Dielik môžeš otočiť.', 'You can turn the piece.'],
    ['Všimni si, kde má vzor výbežok, a otáčaj ho v duchu po štvrťotáčkach.', 'Notice where the pattern sticks out and turn it in your head a quarter at a time.'],
    ['Spočítaj štvorčeky v diere a pozri sa, kde má diera výbežok.', 'Count the squares in the hole and notice where it sticks out.'],
    ['Tento dielik po pootočení presne vyplní dieru.', 'Turned, this piece fills the hole exactly.'],
    ['Správna je možnosť', 'The right one is'], ['Možnosť', 'Option'],
  ],
  bludisko: [
    ['Veď čiaru zo štartu do cieľa — ťahaj prstom alebo myšou.', 'Draw a line from start to finish with your finger or the mouse.'],
    ['Veď čiaru prstom od zelenej šípky k oranžovej hviezde.', 'Use your finger to draw a line from the green arrow to the orange star.'],
    ['Veď čiaru myšou od zelenej šípky k oranžovej hviezde.', 'Use the mouse to draw a line from the green arrow to the orange star.'],
    ['Oddialiť', 'Zoom out'],
    [re('Bludisko # krát #\\. Šípkami sa hýbeš\\.'), 'Maze $1 by $2. Use the arrows to move.'],
    ['Ťahom od krúžku kreslíš, inde posúvaš bludisko.', 'Drag from the circle to draw, drag elsewhere to move the maze.'],
    ['Pomôž mi', 'Help me'], ['Začať odznova', 'Start again'], ['Celé bludisko', 'Whole maze'], ['Priblížiť', 'Zoom in'],
    slovo('Štart', 'Start'), slovo('Cieľ', 'Finish'),
    ['Tadiaľ to nejde, je tam stena. Pokračuj od krúžku.', 'There is a wall that way. Carry on from the circle.'], ['Tadiaľ je stena.', 'There is a wall there.'],
    ['Toto je celá cesta do cieľa.', 'This is the whole way to the finish.'], ['Ukázal som kúsok cesty.', 'Here is a bit of the way.'], ['Pokračuj odtiaľto.', 'Carry on from here.'],
    ['Ukáž celú cestu', 'Show the whole way'], ['Si v cieli.', 'You made it.'], ['Takto vedie cesta do cieľa.', 'This is the way to the finish.'], slovo('Bludisko', 'Maze'),
  ],
  vahy: [['Váhy v rovnováhe', 'Balanced scales']],
  pexeso: [
    ['Nájdi dvojice rovnakých obrázkov.', 'Find the matching pictures.'], ['Ťukni na dve kartičky.', 'Tap two cards.'],
    [/Nájdené: (\d+) z (\d+)/g, 'Found: $1 of $2'], ['Všetky dvojice sú nájdené.', 'All pairs are found.'], ['Kartičky', 'Cards'], [/Kartička (\d+)/g, 'Card $1'], [/(\d+) dvojíc/g, '$1 pairs'],
  ],
};

/** Preloží text pre daný typ úlohy. */
export function prelozEn(text, typId) {
  let t = text;
  for (const [sk, en] of [...(TYPY[typId] || []), ...SPOLOCNE]) t = typeof sk === 'string' ? t.replaceAll(sk, en) : t.replace(sk, en);
  return t;
}
