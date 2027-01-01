// Obrázky pre obrázkové úlohy (2026-12-24). Do detailu výsledku sa ukladá iba ČÍSLO obrázka,
// preto sa zoznam smie iba dopĺňať na konci (staré náhľady v appke rodiny musia ukazovať to isté).
const Z = (e, sk, cs, en) => ({ e, sk, cs, en });
export const OBRAZKY = [
  Z('🍎', 'jablko', 'jablko', 'apple'), Z('🍐', 'hruška', 'hruška', 'pear'), Z('🍌', 'banán', 'banán', 'banana'),
  Z('🍇', 'hrozno', 'hrozny', 'grapes'), Z('🍓', 'jahoda', 'jahoda', 'strawberry'), Z('🍒', 'čerešne', 'třešně', 'cherries'),
  Z('🍋', 'citrón', 'citron', 'lemon'), Z('🥕', 'mrkva', 'mrkev', 'carrot'), Z('🍄', 'hríb', 'houba', 'mushroom'),
  Z('🧀', 'syr', 'sýr', 'cheese'), Z('🥚', 'vajce', 'vejce', 'egg'), Z('🍅', 'paradajka', 'rajče', 'tomato'),
  Z('🍊', 'pomaranč', 'pomeranč', 'orange'), Z('🍉', 'melón', 'meloun', 'watermelon'), // 13
  Z('🐘', 'slon', 'slon', 'elephant'), Z('🦒', 'žirafa', 'žirafa', 'giraffe'), Z('🐄', 'krava', 'kráva', 'cow'),
  Z('🐎', 'kôň', 'kůň', 'horse'), Z('🐖', 'prasa', 'prase', 'pig'), Z('🐑', 'ovca', 'ovce', 'sheep'),
  Z('🐕', 'pes', 'pes', 'dog'), Z('🐈', 'mačka', 'kočka', 'cat'), Z('🐓', 'kohút', 'kohout', 'rooster'),
  Z('🦆', 'kačica', 'kachna', 'duck'), Z('🐟', 'ryba', 'ryba', 'fish'), Z('🐇', 'zajac', 'zajíc', 'rabbit'),
  Z('🐢', 'korytnačka', 'želva', 'turtle'), Z('🐌', 'slimák', 'šnek', 'snail'), Z('🦋', 'motýľ', 'motýl', 'butterfly'),
  Z('🐝', 'včela', 'včela', 'bee'), Z('🐅', 'tiger', 'tygr', 'tiger'), Z('🐪', 'ťava', 'velbloud', 'camel'),
  Z('🦃', 'moriak', 'krocan', 'turkey'), // 32
  Z('🔑', 'kľúč', 'klíč', 'key'), Z('🚲', 'bicykel', 'kolo', 'bicycle'), Z('☂️', 'dáždnik', 'deštník', 'umbrella'),
  Z('✂️', 'nožnice', 'nůžky', 'scissors'), Z('🎺', 'trúbka', 'trubka', 'trumpet'), Z('👓', 'okuliare', 'brýle', 'glasses'),
  Z('🕯️', 'sviečka', 'svíčka', 'candle'), Z('⏰', 'budík', 'budík', 'alarm clock'), Z('🔔', 'zvonček', 'zvonek', 'bell'),
  Z('☕', 'šálka', 'šálek', 'cup'), Z('🎩', 'klobúk', 'klobouk', 'hat'), Z('👞', 'topánka', 'bota', 'shoe'),
  Z('🔨', 'kladivo', 'kladivo', 'hammer'), Z('💡', 'žiarovka', 'žárovka', 'light bulb'), Z('📷', 'fotoaparát', 'fotoaparát', 'camera'),
  Z('🎸', 'gitara', 'kytara', 'guitar'), Z('🚗', 'auto', 'auto', 'car'), Z('🚕', 'taxík', 'taxík', 'taxi'),
  Z('🚜', 'traktor', 'traktor', 'tractor'), Z('✈️', 'lietadlo', 'letadlo', 'plane'), Z('⚓', 'kotva', 'kotva', 'anchor'), // 53
  Z('🏠', 'dom', 'dům', 'house'), Z('⛪', 'kostol', 'kostel', 'church'), Z('⛲', 'fontána', 'fontána', 'fountain'),
  Z('🌳', 'strom', 'strom', 'tree'), Z('🌲', 'smrek', 'smrk', 'spruce'), Z('🎄', 'vianočný stromček', 'vánoční stromek', 'Christmas tree'),
  Z('🌻', 'slnečnica', 'slunečnice', 'sunflower'), Z('🌹', 'ruža', 'růže', 'rose'), Z('🌷', 'tulipán', 'tulipán', 'tulip'),
  Z('🎈', 'balón', 'balónek', 'balloon'), Z('🍭', 'lízanka', 'lízátko', 'lollipop'), Z('⚽', 'futbalová lopta', 'fotbalový míč', 'football'),
  Z('🏀', 'basketbalová lopta', 'basketbalový míč', 'basketball'), Z('⭐', 'hviezda', 'hvězda', 'star'), Z('🌙', 'mesiac', 'měsíc', 'moon'),
  Z('🏪', 'obchod', 'obchod', 'shop'), Z('🏫', 'škola', 'škola', 'school'), Z('🏥', 'nemocnica', 'nemocnice', 'hospital'),
  Z('🚉', 'stanica', 'nádraží', 'station'), Z('📮', 'poštová schránka', 'poštovní schránka', 'postbox'), // 73
  Z('🐱', 'mačiatko', 'kotě', 'kitten'), Z('🐯', 'tigríča', 'tygřík', 'tiger cub'), // 75
  Z('🥔', 'zemiak', 'brambora', 'potato'), Z('🧅', 'cibuľa', 'cibule', 'onion'), Z('🥒', 'uhorka', 'okurka', 'cucumber'),
  Z('🌽', 'kukurica', 'kukuřice', 'corn'), Z('🥦', 'brokolica', 'brokolice', 'broccoli'), Z('🧄', 'cesnak', 'česnek', 'garlic'),
  Z('🥬', 'kapusta', 'zelí', 'cabbage'), Z('🍑', 'broskyňa', 'broskev', 'peach'), Z('🍍', 'ananás', 'ananas', 'pineapple'), // 84
  Z('🐐', 'koza', 'koza', 'goat'), Z('🦁', 'lev', 'lev', 'lion'), Z('🐻', 'medveď', 'medvěd', 'bear'),
  Z('🐺', 'vlk', 'vlk', 'wolf'), Z('🦊', 'líška', 'liška', 'fox'), Z('🐒', 'opica', 'opice', 'monkey'), // 90
  Z('🎻', 'husle', 'housle', 'violin'), Z('🥁', 'bubon', 'buben', 'drum'), Z('🎹', 'klavír', 'klavír', 'piano'),
  Z('🚂', 'vlak', 'vlak', 'train'), Z('🚢', 'loď', 'loď', 'ship'), Z('🚌', 'autobus', 'autobus', 'bus'),
  Z('🚁', 'vrtuľník', 'vrtulník', 'helicopter'), // 97
  Z('👕', 'tričko', 'tričko', 'T-shirt'), Z('👖', 'nohavice', 'kalhoty', 'trousers'), Z('🧥', 'kabát', 'kabát', 'coat'),
  Z('👗', 'šaty', 'šaty', 'dress'), Z('🧦', 'ponožky', 'ponožky', 'socks'), Z('🧤', 'rukavice', 'rukavice', 'gloves'),
  Z('🧣', 'šál', 'šála', 'scarf'), Z('👒', 'slamený klobúk', 'slaměný klobouk', 'sun hat'), // 105
  Z('🔧', 'kľúč na matice', 'klíč na matice', 'wrench'), Z('⛏️', 'čakan', 'krumpáč', 'pickaxe'), Z('🔩', 'skrutka', 'šroub', 'screw'),
  Z('🪓', 'sekera', 'sekera', 'axe'), Z('🍳', 'panvica', 'pánev', 'frying pan'), Z('🥄', 'lyžica', 'lžíce', 'spoon'),
  Z('🍽️', 'tanier', 'talíř', 'plate'), Z('🔪', 'kuchynský nôž', 'kuchyňský nůž', 'kitchen knife'), // 113
  Z('🧼', 'mydlo', 'mýdlo', 'soap'), Z('🚿', 'sprcha', 'sprcha', 'shower'), Z('🛁', 'vaňa', 'vana', 'bathtub'),
  Z('🧻', 'toaletný papier', 'toaletní papír', 'toilet paper'), Z('🧽', 'špongia', 'houbička', 'sponge'), // 118
  Z('🐙', 'chobotnica', 'chobotnice', 'octopus'), Z('🐬', 'delfín', 'delfín', 'dolphin'), Z('🐳', 'veľryba', 'velryba', 'whale'),
  Z('🦀', 'krab', 'krab', 'crab'), Z('🦅', 'orol', 'orel', 'eagle'), Z('🦉', 'sova', 'sova', 'owl'),
  Z('🐦', 'vtáčik', 'ptáček', 'bird'), Z('🦔', 'ježko', 'ježek', 'hedgehog'), // 126
  Z('🥾', 'pevné topánky', 'pevné boty', 'sturdy boots'), Z('🎒', 'batoh', 'batoh', 'backpack'), Z('🕶️', 'slnečné okuliare', 'sluneční brýle', 'sunglasses'),
  Z('🩳', 'krátke nohavice', 'kraťasy', 'shorts'), Z('🩱', 'plavky', 'plavky', 'swimsuit'), Z('🧢', 'šiltovka', 'kšiltovka', 'cap'),
  Z('🧴', 'opaľovací krém', 'opalovací krém', 'sunscreen'), Z('🥤', 'pitie', 'pití', 'a drink'), Z('🗺️', 'mapa', 'mapa', 'map'),
  Z('👔', 'košeľa s kravatou', 'košile s kravatou', 'shirt and tie'), Z('💐', 'kytica', 'kytice', 'bouquet'), Z('🎁', 'darček', 'dárek', 'present'), // 138
  Z('👛', 'peňaženka', 'peněženka', 'purse'), Z('📝', 'zoznam', 'seznam', 'list'), Z('👜', 'taška', 'taška', 'bag'), // 141
  Z('🛷', 'sánky', 'sáňky', 'sledge'), Z('🎿', 'lyže', 'lyže', 'skis'), Z('⛸️', 'korčule', 'brusle', 'ice skates'), // 144
  Z('🛋️', 'pohovka', 'pohovka', 'sofa'), Z('📺', 'televízor', 'televizor', 'television'), Z('📚', 'knihy', 'knihy', 'books'), // 147
  Z('🍰', 'zákusok', 'zákusek', 'slice of cake'), Z('🍪', 'sušienka', 'sušenka', 'biscuit'), Z('🍫', 'čokoláda', 'čokoláda', 'chocolate'),
  Z('🍬', 'cukrík', 'bonbon', 'sweet'), Z('🍩', 'šiška', 'kobliha', 'doughnut'), // 152
  Z('🥛', 'mlieko', 'mléko', 'milk'), Z('🍵', 'čaj', 'čaj', 'tea'), Z('☕', 'káva', 'káva', 'coffee'), Z('🥤', 'limonáda', 'limonáda', 'lemonade'), // 156
  Z('🎾', 'tenisová loptička', 'tenisový míček', 'tennis ball'), Z('🌼', 'margaréta', 'kopretina', 'daisy'), Z('🎂', 'torta', 'dort', 'birthday cake'), // 159
];

const rad = (od, po) => Array.from({ length: po - od + 1 }, (_, i) => od + i);
export const JEDLO = rad(0, 13);
export const ZVIERATA = rad(14, 32);
export const VECI = rad(33, 53);
export const ROZNE = [0, 49, 60, 54, 65, 24, 33, 63, 67, 34, 41, 43, 35, 14, 2, 57];
/** Bokom otočené obrázky (zrkadlový obraz je iný ako pôvodný). */
export const BOKOM = [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 31, 34, 51];
/** Podobné dvojice pre ťažšie „Nájdi rozdiel“. */
export const DVOJICE = [[0, 11], [12, 6], [74, 75], [58, 59], [49, 50], [65, 66], [61, 62], [22, 32], [63, 64], [13, 4]];

export const emoji = (i) => OBRAZKY[i]?.e ?? '';
export const nazov = (i, j) => OBRAZKY[i]?.[j] ?? OBRAZKY[i]?.sk ?? '';
export const platnyObrazok = (i) => Number.isInteger(i) && i >= 0 && i < OBRAZKY.length;
/** Obrázok ako prvok: čitateľný aj pre čítačku. */
export const obr = (i, j, trieda = '') => `<span class="t-emoji ${trieda}" role="img" aria-label="${nazov(i, j)}">${emoji(i)}</span>`;
