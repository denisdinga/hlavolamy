// Typ úlohy: Ako sa to robí. Kroky bežnej činnosti sa ťukajú po poradí. Nedá sa pokaziť:
// nesprávny krok sa nezapočíta, po dvoch omyloch sa správny zvýrazní.
//
// Úrovne: 1 3 kroky s obrázkami  2 4 kroky  3 4 kroky len slovami  4 5 krokov  5 5 krokov slovami  6 6 krokov
//   7 6 krokov slovami  8 6 krokov + jeden, ktorý nepatrí  9 to isté slovami  10 slovami + dva, ktoré nepatria
import { jazyk } from '../memo-ui.js';
import { podlaKola } from '../kolobeh.js';
import { karta, cele } from '../karta.js';
import { priTuknuti } from '../klavesnica.js';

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
    K('🧦', 'obuť ponožky', 'obléct ponožky', 'put on socks'), K('👞', 'obuť topánky', 'obout boty', 'put on shoes'), K('🎀', 'zaviazať šnúrky', 'zavázat tkaničky', 'tie the laces'), K('🚪', 'otvoriť dvere', 'otevřít dveře', 'open the door'), K('🚶', 'vyjsť von', 'vyjít ven', 'step outside')]),
  P('Ideme nakúpiť.', 'Jdeme nakoupit.', 'Going shopping.', [
    K('📝', 'napísať zoznam', 'napsat seznam', 'write a list'), K('🚶', 'ísť do obchodu', 'jít do obchodu', 'walk to the shop'), K('🛒', 'dať veci do košíka', 'dát věci do košíku', 'fill the basket'), K('💶', 'zaplatiť', 'zaplatit', 'pay'), K('🏠', 'doniesť domov', 'přinést domů', 'carry it home')]),
  P('Cestujeme vlakom.', 'Cestujeme vlakem.', 'Travelling by train.', [
    K('🎫', 'kúpiť lístok', 'koupit lístek', 'buy a ticket'), K('🚉', 'počkať na nástupišti', 'počkat na nástupišti', 'wait on the platform'), K('🚆', 'nastúpiť', 'nastoupit', 'get on'), K('💺', 'sadnúť si', 'sednout si', 'sit down'), K('🏁', 'vystúpiť v cieli', 'vystoupit v cíli', 'get off at the end')]),
  P('Darujeme darček.', 'Darujeme dárek.', 'Giving a present.', [
    K('🛍️', 'kúpiť darček', 'koupit dárek', 'buy the present'), K('📦', 'vložiť do škatule', 'vložit do krabice', 'put it in a box'), K('🗞️', 'zabaliť do papiera', 'zabalit do papíru', 'wrap it in paper'), K('🎀', 'uviazať stuhu', 'uvázat stuhu', 'tie a ribbon'), K('🎁', 'odovzdať ho', 'předat ho', 'hand it over')]),
  // 12–18: šesť krokov
  P('Operieme bielizeň.', 'Vypereme prádlo.', 'Doing the laundry.', [
    K('🧺', 'roztriediť bielizeň', 'roztřídit prádlo', 'sort the washing'), K('👕', 'vložiť do práčky', 'dát do pračky', 'load the machine'), K('🔘', 'zapnúť práčku', 'zapnout pračku', 'switch it on'), K('👚', 'zavesiť vyprané', 'pověsit vyprané', 'hang it up'), K('☀️', 'nechať uschnúť', 'nechat uschnout', 'let it dry'), K('🗄️', 'uložiť do skrine', 'uložit do skříně', 'put it in the wardrobe')]),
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
    K('🎫', 'kúpiť lístok', 'koupit lístek', 'buy a ticket'), K('🩱', 'prezliecť sa do plaviek', 'převléct se do plavek', 'change into a swimsuit'), K('🏊', 'zaplávať si', 'zaplavat si', 'have a swim'), K('🦶', 'vyjsť z vody', 'vylézt z vody', 'get out of the water'), K('🧖', 'utrieť sa uterákom', 'utřít se ručníkem', 'dry off with a towel'), K('👕', 'obliecť sa', 'obléct se', 'get dressed')]),
  // 19–22: tri kroky
  P('Zjeme jablko.', 'Sníme jablko.', 'Eating an apple.', [
    K('🍎', 'umyť jablko', 'umýt jablko', 'wash the apple'), K('🔪', 'nakrájať ho', 'nakrájet ho', 'slice it'), K('😋', 'zjesť kúsky', 'sníst kousky', 'eat the pieces')]),
  P('Oblečieme si kabát.', 'Oblékneme si kabát.', 'Putting on a coat.', [
    K('🧥', 'zobrať kabát z vešiaka', 'vzít kabát z věšáku', 'take the coat off the hook'), K('💪', 'dať ruky do rukávov', 'dát ruce do rukávů', 'put your arms in the sleeves'), K('🔘', 'zapnúť gombíky', 'zapnout knoflíky', 'do up the buttons')]),
  P('Ideme spať.', 'Jdeme spát.', 'Going to bed.', [
    K('👕', 'obliecť si pyžamo', 'obléct si pyžamo', 'put on pyjamas'), K('🛏️', 'ľahnúť si do postele', 'lehnout si do postele', 'lie down in bed'), K('😴', 'zaspať', 'usnout', 'fall asleep')]),
  P('Kúpime si noviny.', 'Koupíme si noviny.', 'Buying a newspaper.', [
    K('🚶', 'prísť k stánku', 'přijít ke stánku', 'walk to the kiosk'), K('💶', 'zaplatiť noviny', 'zaplatit noviny', 'pay for the paper'), K('📰', 'prečítať si ich', 'přečíst si je', 'read it')]),
  // 23–26: štyri kroky
  P('Uvaríme vajíčka.', 'Uvaříme vajíčka.', 'Boiling eggs.', [
    K('🥚', 'dať vajcia do vody', 'dát vejce do vody', 'put the eggs in water'), K('♨️', 'uvariť ich', 'uvařit je', 'boil them'), K('🤲', 'ošúpať škrupinu', 'oloupat skořápku', 'peel off the shell'), K('🧂', 'posoliť a zjesť', 'osolit a sníst', 'add salt and eat')]),
  P('Ideme von so psom.', 'Jdeme ven se psem.', 'Taking the dog out.', [
    K('🐕', 'pripnúť vôdzku', 'připnout vodítko', 'clip on the lead'), K('🌳', 'prejsť sa v parku', 'projít se v parku', 'walk in the park'), K('🏠', 'vrátiť sa domov', 'vrátit se domů', 'come back home'), K('🐾', 'odopnúť vôdzku', 'odepnout vodítko', 'take off the lead')]),
  P('Prišijeme gombík.', 'Přišijeme knoflík.', 'Sewing on a button.', [
    K('🧵', 'navliecť niť do ihly', 'navléknout nit do jehly', 'thread the needle'), K('👔', 'prišiť gombík', 'přišít knoflík', 'sew on the button'), K('✂️', 'odstrihnúť niť', 'odstřihnout nit', 'cut the thread'), K('🔘', 'zapnúť gombík', 'zapnout knoflík', 'do up the button')]),
  P('Natankujeme auto.', 'Natankujeme auto.', 'Filling up the car.', [
    K('🚗', 'prísť na pumpu', 'přijet k pumpě', 'drive to the petrol station'), K('⛽', 'natankovať', 'natankovat', 'fill the tank'), K('💶', 'zaplatiť', 'zaplatit', 'pay'), K('🛣️', 'odísť na cestu', 'vyjet na cestu', 'drive off')]),
  // 27–30: päť krokov
  P('Ideme do divadla.', 'Jdeme do divadla.', 'Going to the theatre.', [
    K('🎟️', 'kúpiť lístky', 'koupit lístky', 'buy the tickets'), K('🧥', 'nechať kabát v šatni', 'nechat kabát v šatně', 'leave your coat in the cloakroom'), K('💺', 'sadnúť si na miesto', 'sednout si na místo', 'take your seat'), K('🎭', 'pozrieť si hru', 'podívat se na hru', 'watch the play'), K('👏', 'zatlieskať hercom', 'zatleskat hercům', 'clap for the actors')]),
  P('Umyjeme si vlasy.', 'Umyjeme si vlasy.', 'Washing your hair.', [
    K('🚿', 'namočiť vlasy', 'namočit vlasy', 'wet your hair'), K('🧴', 'naniesť šampón', 'nanést šampon', 'put on shampoo'), K('💦', 'vypláchnuť penu', 'vypláchnout pěnu', 'rinse out the foam'), K('🧖', 'utrieť uterákom', 'utřít ručníkem', 'dry with a towel'), K('💇', 'učesať sa', 'učesat se', 'comb your hair')]),
  P('Vypestujeme jablká.', 'Vypěstujeme jablka.', 'Growing apples.', [
    K('⛏️', 'vykopať jamu', 'vykopat jámu', 'dig a hole'), K('🌳', 'vložiť stromček', 'vložit stromek', 'put in the young tree'), K('🤲', 'zasypať korene', 'zasypat kořeny', 'cover the roots'), K('💧', 'poliať ho', 'zalít ho', 'water it'), K('🍎', 'oberať jablká', 'sklízet jablka', 'pick the apples')]),
  P('Urobíme ovocný šalát.', 'Uděláme ovocný salát.', 'Making a fruit salad.', [
    K('🚰', 'umyť ovocie', 'umýt ovoce', 'wash the fruit'), K('🍌', 'ošúpať ho', 'oloupat ho', 'peel it'), K('🔪', 'nakrájať na kúsky', 'nakrájet na kousky', 'cut it into pieces'), K('🥣', 'zamiešať v mise', 'zamíchat v míse', 'mix it in a bowl'), K('🍽️', 'dať na stôl', 'dát na stůl', 'put it on the table')]),
  // 31–34: šesť krokov
  P('Ideme na túru.', 'Jdeme na túru.', 'Going on a hike.', [
    K('🎒', 'zbaliť batoh', 'sbalit batoh', 'pack the rucksack'), K('🚌', 'odviezť sa k horám', 'dojet k horám', 'ride to the mountains'), K('🥾', 'vyjsť na vrchol', 'vyjít na vrchol', 'climb to the top'), K('🏞️', 'pokochať sa výhľadom', 'pokochat se výhledem', 'enjoy the view'), K('⤵️', 'zísť dolu', 'sejít dolů', 'walk back down'), K('🏠', 'vrátiť sa domov', 'vrátit se domů', 'return home')]),
  P('Vymaľujeme izbu.', 'Vymalujeme pokoj.', 'Painting a room.', [
    K('🪑', 'vyniesť nábytok', 'vynést nábytek', 'move the furniture out'), K('📰', 'zakryť podlahu', 'zakrýt podlahu', 'cover the floor'), K('🎨', 'natrieť steny', 'natřít stěny', 'paint the walls'), K('⏳', 'nechať uschnúť', 'nechat uschnout', 'let them dry'), K('🖌️', 'natrieť ich druhý raz', 'natřít je podruhé', 'paint a second coat'), K('🛋️', 'vrátiť nábytok', 'vrátit nábytek', 'bring the furniture back')]),
  P('Zavárame uhorky.', 'Zavařujeme okurky.', 'Pickling cucumbers.', [
    K('🥒', 'umyť uhorky', 'umýt okurky', 'wash the cucumbers'), K('🥛', 'naskladať do pohárov', 'naskládat do sklenic', 'pack them into jars'), K('🧂', 'zaliať nálevom', 'zalít nálevem', 'pour in the brine'), K('🤲', 'zatvoriť viečkom', 'zavřít víčkem', 'close the lids'), K('♨️', 'zavariť v hrnci', 'zavařit v hrnci', 'heat the jars in a pot'), K('🗄️', 'odložiť do komory', 'uklidit do spíže', 'store them in the pantry')]),
  P('Vyrobíme vtáčiu búdku.', 'Vyrobíme ptačí budku.', 'Making a bird box.', [
    K('📏', 'narezať dosky', 'nařezat prkna', 'saw the boards'), K('🔨', 'zbiť ich klincami', 'stlouct je hřebíky', 'nail them together'), K('🎨', 'natrieť búdku', 'natřít budku', 'paint the box'), K('⏳', 'nechať zaschnúť', 'nechat zaschnout', 'let it dry'), K('🌳', 'zavesiť na strom', 'pověsit na strom', 'hang it on a tree'), K('🐦', 'pozorovať vtáčiky', 'pozorovat ptáčky', 'watch the birds')]),
];
// Kroky, ktoré k žiadnej činnosti nepatria (poradie nemeniť).
export const NEPATRI = [
  K('🐕', 'vyvenčiť psa', 'vyvenčit psa', 'walk the dog'), K('📺', 'zapnúť televízor', 'zapnout televizi', 'turn on the TV'),
  K('🎸', 'zahrať na gitare', 'zahrát na kytaru', 'play the guitar'), K('🚗', 'umyť auto', 'umýt auto', 'wash the car'),
  K('🌳', 'zasadiť strom', 'zasadit strom', 'plant a tree'), K('⚽', 'kopnúť si do lopty', 'kopnout si do míče', 'kick a ball'),
];

const rozsah = (od, po) => Array.from({ length: po - od + 1 }, (_, i) => od + i);
// Činnosti podľa počtu krokov (nové sa striedajú so staršími).
const TRI = [0, 19, 1, 20, 2, 21, 3, 22], STYRI = [4, 23, 5, 24, 6, 25, 7, 26], PAT = [8, 27, 9, 28, 10, 29, 11, 30], SEST = [12, 13, 31, 14, 33, 15, 32, 16, 34, 17, 18];
// [činnosti na výber, len slovami, koľko krokov navyše nepatrí]
export const UROVNE = [
  [TRI, false, 0], [STYRI, false, 0], [STYRI, true, 0], [PAT, false, 0], [PAT, true, 0],
  [SEST, false, 0], [SEST, true, 0], [SEST, false, 1], [SEST, true, 1], [SEST, true, 2],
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
    priTuknuti(k.$('.pk-karty'), '.pk-b', (e) => {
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