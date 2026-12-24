// Typ úlohy: Ako sa to robí. Kroky bežnej činnosti sa ťukajú po poradí. Nedá sa pokaziť:
// nesprávny krok sa nezapočíta, po dvoch omyloch sa správny zvýrazní.
//
// Úrovne: 1 3 kroky s obrázkami  2 4 kroky  3 4 kroky len slovami  4 5 krokov  5 5 krokov slovami  6 6 krokov
//   7 6 krokov slovami  8 6 krokov + jeden, ktorý nepatrí  9 to isté slovami  10 slovami + dva, ktoré nepatria
import { jazyk } from '../memo-ui.js';
import { podlaKola } from '../kolobeh.js';
import { karta, cele } from '../karta.js';

const K = (e, sk, cs, en) => ({ e, sk, cs, en });
const P = (sk, cs, en, kroky) => ({ sk, cs, en, kroky });
// Činnosti (poradie nemeniť, ide do náhľadu). Kroky sú v správnom poradí a žiadne dva sa nedajú rozumne vymeniť.
export const CINNOSTI = [
  // 0–3: tri kroky
  P('Umyjeme si ruky.', 'Umyjeme si ruce.', 'Washing hands.', [
    K('🧼', 'namydliť ruky', 'namydlit ruce', 'soap your hands'), K('💧', 'opláchnuť mydlo', 'opláchnout mýdlo', 'rinse off the soap'), K('👐', 'utrieť uterákom', 'utřít ručníkem', 'dry with a towel')]),
  P('Chlieb s maslom.', 'Chléb s máslem.', 'Bread and butter.', [
    K('🔪', 'ukrojiť chlieb', 'ukrojit chléb', 'cut a slice'), K('🧈', 'natrieť maslo', 'namazat máslo', 'spread the butter'), K('😋', 'zjesť ho', 'sníst ho', 'eat it')]),
  P('Polejeme kvety.', 'Zalijeme květiny.', 'Watering the flowers.', [
    K('🚰', 'napustiť krhlu', 'napustit konev', 'fill the can'), K('🌷', 'poliať kvety', 'zalít květiny', 'water the flowers'), K('🚪', 'odložiť krhlu', 'uklidit konev', 'put the can away')]),
  P('Umyjeme si zuby.', 'Vyčistíme si zuby.', 'Brushing your teeth.', [
    K('🧴', 'dať pastu na kefku', 'dát pastu na kartáček', 'put toothpaste on the brush'), K('🦷', 'čistiť zuby', 'čistit zuby', 'brush your teeth'), K('💦', 'vypláchnuť ústa', 'vypláchnout ústa', 'rinse your mouth')]),
  // 4–7: štyri kroky
  P('Uvaríme čaj.', 'Uvaříme čaj.', 'Making tea.', [
    K('🚰', 'napustiť vodu', 'napustit vodu', 'fill the kettle'), K('♨️', 'zovrieť vodu', 'uvařit vodu', 'boil the water'), K('🍵', 'zaliať čaj', 'zalít čaj', 'pour it over the tea'), K('😋', 'vypiť čaj', 'vypít čaj', 'drink the tea')]),
  P('Pošleme list.', 'Pošleme dopis.', 'Sending a letter.', [
    K('✍️', 'napísať list', 'napsat dopis', 'write the letter'), K('📩', 'vložiť do obálky', 'vložit do obálky', 'put it in an envelope'), K('✉️', 'zalepiť obálku', 'zalepit obálku', 'seal the envelope'), K('📮', 'hodiť do schránky', 'hodit do schránky', 'post it')]),
  P('Zasadíme kvet.', 'Zasadíme květinu.', 'Planting a flower.', [
    K('🤲', 'nasypať hlinu', 'nasypat hlínu', 'fill the pot with soil'), K('🌰', 'vložiť semienko', 'vložit semínko', 'put in a seed'), K('💧', 'poliať', 'zalít', 'water it'), K('🌷', 'vyrastie kvet', 'vyroste květina', 'a flower grows')]),
  P('Umyjeme riad.', 'Umyjeme nádobí.', 'Washing up.', [
    K('🚰', 'napustiť vodu do drezu', 'napustit vodu do dřezu', 'fill the sink'), K('🧽', 'umyť taniere', 'umýt talíře', 'wash the plates'), K('💧', 'opláchnuť penu', 'opláchnout pěnu', 'rinse off the foam'), K('🍽️', 'utrieť utierkou', 'utřít utěrkou', 'dry with a tea towel')]),
  // 8–11: päť krokov
  P('Ideme na prechádzku.', 'Jdeme na procházku.', 'Going for a walk.', [
    K('🧦', 'obliecť ponožky', 'obléct ponožky', 'put on socks'), K('👞', 'obuť topánky', 'obout boty', 'put on shoes'), K('🎀', 'zaviazať šnúrky', 'zavázat tkaničky', 'tie the laces'), K('🚪', 'otvoriť dvere', 'otevřít dveře', 'open the door'), K('🚶', 'vyjsť von', 'vyjít ven', 'step outside')]),
  P('Ideme nakúpiť.', 'Jdeme nakoupit.', 'Going shopping.', [
    K('📝', 'napísať zoznam', 'napsat seznam', 'write a list'), K('🚶', 'ísť do obchodu', 'jít do obchodu', 'walk to the shop'), K('🛒', 'dať veci do košíka', 'dát věci do košíku', 'fill the basket'), K('💶', 'zaplatiť', 'zaplatit', 'pay'), K('🏠', 'doniesť domov', 'přinést domů', 'carry it home')]),
  P('Cestujeme vlakom.', 'Cestujeme vlakem.', 'Travelling by train.', [
    K('🎫', 'kúpiť lístok', 'koupit lístek', 'buy a ticket'), K('🚉', 'počkať na nástupišti', 'počkat na nástupišti', 'wait on the platform'), K('🚆', 'nastúpiť', 'nastoupit', 'get on'), K('💺', 'sadnúť si', 'sednout si', 'sit down'), K('🏁', 'vystúpiť v cieli', 'vystoupit v cíli', 'get off at the end')]),
  P('Darujeme darček.', 'Darujeme dárek.', 'Giving a present.', [
    K('🛍️', 'kúpiť darček', 'koupit dárek', 'buy the present'), K('📦', 'vložiť do škatule', 'vložit do krabice', 'put it in a box'), K('🗞️', 'zabaliť do papiera', 'zabalit do papíru', 'wrap it in paper'), K('🎀', 'uviazať stuhu', 'uvázat stuhu', 'tie a ribbon'), K('🎁', 'odovzdať ho', 'předat ho', 'hand it over')]),
  // 12–18: šesť krokov
  P('Operieme prádlo.', 'Vypereme prádlo.', 'Doing the laundry.', [
    K('🧺', 'roztriediť prádlo', 'roztřídit prádlo', 'sort the washing'), K('👕', 'vložiť do práčky', 'dát do pračky', 'load the machine'), K('🔘', 'zapnúť práčku', 'zapnout pračku', 'switch it on'), K('👚', 'zavesiť vyprané', 'pověsit vyprané', 'hang it up'), K('☀️', 'nechať uschnúť', 'nechat uschnout', 'let it dry'), K('🗄️', 'uložiť do skrine', 'uložit do skříně', 'put it in the wardrobe')]),
  P('Upečieme koláč.', 'Upečeme koláč.', 'Baking a cake.', [
    K('🛒', 'nakúpiť suroviny', 'nakoupit suroviny', 'buy the ingredients'), K('🥣', 'vymiešať cesto', 'umíchat těsto', 'mix the batter'), K('🍰', 'naliať do formy', 'nalít do formy', 'pour it into the tin'), K('🔥', 'upiecť v rúre', 'upéct v troubě', 'bake it'), K('❄️', 'nechať vychladnúť', 'nechat vychladnout', 'let it cool'), K('🔪', 'nakrájať', 'nakrájet', 'slice it')]),
  P('Uvaríme zemiakovú polievku.', 'Uvaříme bramborovou polévku.', 'Making potato soup.', [
    K('🧺', 'priniesť zemiaky', 'přinést brambory', 'fetch the potatoes'), K('🥔', 'ošúpať ich', 'oloupat je', 'peel them'), K('🔪', 'nakrájať', 'nakrájet', 'chop them'), K('🍲', 'dať variť', 'dát vařit', 'put them on to boil'), K('🍴', 'skúsiť, či sú mäkké', 'zkusit, jestli jsou měkké', 'check they are soft'), K('🥣', 'naliať na tanier', 'nalít na talíř', 'ladle into bowls')]),
  P('Zatelefonujeme si.', 'Zatelefonujeme si.', 'Making a phone call.', [
    K('📞', 'zdvihnúť slúchadlo', 'zvednout sluchátko', 'pick up the receiver'), K('🔢', 'vytočiť číslo', 'vytočit číslo', 'dial the number'), K('🔔', 'počkať, kým to zdvihnú', 'počkat, až to zvednou', 'wait for an answer'), K('👋', 'pozdraviť', 'pozdravit', 'say hello'), K('💬', 'porozprávať sa', 'popovídat si', 'have a chat'), K('📴', 'zavesiť', 'zavěsit', 'hang up')]),
  P('Ideme k lekárovi.', 'Jdeme k lékaři.', 'Seeing the doctor.', [
    K('📅', 'objednať sa', 'objednat se', 'make an appointment'), K('🏥', 'prísť do ambulancie', 'přijít do ordinace', 'come to the surgery'), K('🪑', 'počkať v čakárni', 'počkat v čekárně', 'wait in the waiting room'), K('🩺', 'dať sa vyšetriť', 'nechat se vyšetřit', 'be examined'), K('📄', 'dostať recept', 'dostat recept', 'get a prescription'), K('💊', 'vybrať lieky v lekárni', 'vyzvednout léky v lékárně', 'collect the medicine')]),
  P('Upečieme chlieb.', 'Upečeme chléb.', 'Baking bread.', [
    K('🌾', 'odmerať múku', 'odměřit mouku', 'measure the flour'), K('🤲', 'vymiesiť cesto', 'zadělat těsto', 'knead the dough'), K('⏳', 'nechať vykysnúť', 'nechat vykynout', 'let it rise'), K('🔥', 'upiecť v rúre', 'upéct v troubě', 'bake it'), K('❄️', 'nechať vychladnúť', 'nechat vychladnout', 'let it cool'), K('🔪', 'nakrájať', 'nakrájet', 'slice it')]),
  P('Ideme si zaplávať.', 'Jdeme si zaplavat.', 'Going for a swim.', [
    K('🎫', 'kúpiť lístok', 'koupit lístek', 'buy a ticket'), K('🩱', 'obliecť si plavky', 'obléct si plavky', 'put on a swimsuit'), K('🏊', 'zaplávať si', 'zaplavat si', 'have a swim'), K('🦶', 'vyjsť z vody', 'vylézt z vody', 'get out of the water'), K('🧖', 'utrieť sa uterákom', 'utřít se ručníkem', 'dry off with a towel'), K('👕', 'obliecť sa', 'obléct se', 'get dressed')]),
];
// Kroky, ktoré k žiadnej činnosti nepatria (poradie nemeniť).
export const NEPATRI = [
  K('🐕', 'vyvenčiť psa', 'vyvenčit psa', 'walk the dog'), K('📺', 'zapnúť televízor', 'zapnout televizi', 'turn on the TV'),
  K('🎸', 'zahrať na gitare', 'zahrát na kytaru', 'play the guitar'), K('🚗', 'umyť auto', 'umýt auto', 'wash the car'),
  K('🌳', 'zasadiť strom', 'zasadit strom', 'plant a tree'), K('⚽', 'kopnúť si do lopty', 'kopnout si do míče', 'kick a ball'),
];

const rozsah = (od, po) => Array.from({ length: po - od + 1 }, (_, i) => od + i);
// [činnosti na výber, len slovami, koľko krokov navyše nepatrí]
export const UROVNE = [
  [rozsah(0, 3), false, 0], [rozsah(4, 7), false, 0], [rozsah(4, 7), true, 0], [rozsah(8, 11), false, 0], [rozsah(8, 11), true, 0],
  [rozsah(12, 18), false, 0], [rozsah(12, 18), true, 0], [rozsah(12, 18), false, 1], [rozsah(12, 18), true, 1], [rozsah(12, 18), true, 2],
];
/** Karta s krokom: kladné číslo = krok činnosti, záporné (−1, −2…) = krok, ktorý nepatrí. */
export const krok = (a, i) => (i >= 0 ? CINNOSTI[a].kroky[i] : NEPATRI[-i - 1]);

const T = {
  sk: { tukaj: 'Ťukaj kroky po poradí.', pozor: 'Pozor, niečo medzi krokmi nepatrí.', nap: 'Predstav si, že to robíš. Čo je úplne prvé?',
    vys: 'Takto to ide po poradí.', bezChyby: 'bez chyby', chyby: 'omylov: {n}' },
  cs: { tukaj: 'Ťukej kroky popořadě.', pozor: 'Pozor, něco mezi kroky nepatří.', nap: 'Představ si, že to děláš. Co je úplně první?',
    vys: 'Takhle to jde popořadě.', bezChyby: 'bez chyby', chyby: 'omylů: {n}' },
  en: { tukaj: 'Tap the steps in order.', pozor: 'Careful, something does not belong.', nap: 'Imagine doing it. What comes first?',
    vys: 'That is the right order.', bezChyby: 'no mistakes', chyby: 'slips: {n}' },
};

const kartaKroku = (k, j, slovami) => `${slovami ? '' : `<span class="t-emoji" aria-hidden="true">${k.e}</span>`}<span class="pk-text">${k[j]}</span>`;

export default {
  id: 'postup',
  nazov: 'Ako sa to robí',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const [zdroj, slovami, navyse] = UROVNE[u - 1];
    const a = podlaKola(zdroj, kontext);
    const n = CINNOSTI[a].kroky.length;
    const nepatri = rng.zamiesaj(rozsah(1, NEPATRI.length)).slice(0, navyse).map((x) => -x);
    let karty = rng.zamiesaj([...rozsah(0, n - 1), ...nepatri]);
    // nesmie vyjsť rovno správne poradie
    while (karty.filter((i) => i >= 0).every((v, i, p) => i === 0 || p[i - 1] < v)) karty = rng.zamiesaj(karty);
    const c = CINNOSTI[a];
    return {
      zadanie: `${c[j]} ${t.tukaj}${navyse ? ` ${t.pozor}` : ''}`,
      odpoved: rozsah(0, n - 1).join(','),
      odpovedText: '',
      napoveda: t.nap,
      vysvetlenie: t.vys,
      data: { a, karty, slovami, j },
    };
  },

  vysledok(vstup) { return vstup[0] <= 1 ? 'prvy' : 'druhy'; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { a, karty, slovami, j } = uloha.data;
    const t = T[j];
    const n = CINNOSTI[a].kroky.length;
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: `t-pk${slovami ? ' pk-slovami' : ''}`,
      html: `<div class="pk-karty">${karty.map((i) => `<button type="button" class="pk-b" data-i="${i}">${kartaKroku(krok(a, i), j, slovami)}</button>`).join('')}</div>`,
    });
    const tl = k.$$('.pk-b');
    let dalsi = 0, omylov = 0, naKroku = 0, zamknute = false;
    k.$('.pk-karty').addEventListener('click', (e) => {
      const b = e.target.closest('.pk-b');
      if (!b || zamknute || b.disabled) return;
      if (Number(b.dataset.i) !== dalsi) {
        omylov++; naKroku++;
        b.classList.add('pk-zle');
        setTimeout(() => b.classList.remove('pk-zle'), 600);
        if (naKroku >= 2) tl.find((x) => Number(x.dataset.i) === dalsi)?.classList.add('pk-rada');
        return;
      }
      tl.forEach((x) => x.classList.remove('pk-rada'));
      dalsi++; naKroku = 0;
      b.disabled = true;
      b.classList.add('pk-hotove');
      b.insertAdjacentHTML('afterbegin', `<b class="pk-cislo">${dalsi}</b>`);
      if (dalsi === n) { zamknute = true; tl.forEach((x) => { x.disabled = true; }); priOdpovedi([omylov]); }
    });
    const sprava = (druh, veta) => k.sprava(druh, `<strong>${veta}</strong><br>${uloha.vysvetlenie}`);
    return {
      napoveda(veta, text) { k.rada(veta, text); },
      spravne(veta) { sprava('spravne', veta); },
      ukazOdpoved() { sprava('ukazana', ''); },
    };
  },

  popisOdpovede: (vstup, uloha) => (Number(vstup[0]) ? T[uloha.data.j].chyby.replace('{n}', vstup[0]) : T[uloha.data.j].bezChyby),
  popisSpravnej: () => '',
  obrazok: (uloha) => ({ a: uloha.data.a, j: uloha.data.j }),
  nahlad(x) {
    if (cele(x.a, 0, CINNOSTI.length - 1) === null) return '';
    const j = Object.hasOwn(T, x.j) ? x.j : 'sk';
    return `<div class="nh-pk">${CINNOSTI[x.a].kroky.map((s, i) => `<span class="nh-krok"><b>${i + 1}</b>${kartaKroku(s, j, false)}</span>`).join('')}</div>`;
  },
};