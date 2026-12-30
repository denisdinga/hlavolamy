// Typ úlohy: Osemsmerovka s témou. Ťukne sa na prvé a posledné písmeno slova.
// Každé hľadané slovo je v mriežke práve raz, iné slovo témy v nej nie je a žiadne nie je čítateľné odzadu rovnako.
// Smery sa v každej úlohe kombinujú (nie všetky slová zhora nadol) a zadanie vždy povie, či slová idú aj šikmo a odzadu (z testovania 30. 12. 2026).
//
// Úrovne (mriežka, slová, smery): 1 6×6 3 doprava aj nadol  2 7×7 4 aj šikmo  3 7×7 5 šikmo nadol aj nahor  4 8×8 5 aj odzadu
//   5 8×8 6 rôznych smerov  6 9×9 7 rôznych smerov  7 10×10 8 všetky smery  8 10×10 8, z jedného slova vidno iba prvé písmeno
//   9 10×10 9, z dvoch  10 11×11 10, z troch
import { jazyk } from '../memo-ui.js';
import { poRade } from '../kolobeh.js';
import { karta, cele, celePole } from '../karta.js';
import { priTuknuti } from '../klavesnica.js';

// → ↓ ↘ ↗ ← ↑ ↖ ↙
export const SMERY = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
const VSETKY = [0, 1, 2, 3, 4, 5, 6, 7];
// [mriežka, slov, slov iba s prvým písmenom, smery, ktoré v úlohe musia byť (skupina = jeden z nich), z čoho sú ostatné]
export const UROVNE = [
  [6, 3, 0, [[0], [1]], [0, 1]],
  [7, 4, 0, [[0], [1], [2]], [0, 1, 2]],
  [7, 5, 0, [[0], [1], [2], [3]], [0, 1, 2, 3]],
  [8, 5, 0, [[0, 1], [2, 3], [4], [5]], [0, 1, 2, 3]],
  [8, 6, 0, [], VSETKY],
  [9, 7, 0, [], VSETKY],
  [10, 8, 0, [], VSETKY],
  [10, 8, 1, [], VSETKY],
  [10, 9, 2, [], VSETKY],
  [11, 10, 3, [], VSETKY],
];
const SKRYTE = [5, 8]; // dĺžka slova, z ktorého vidno iba prvé písmeno
// Témy iba pridávať na koniec. Slová: bez CH, DZ a DŽ (v krížovke jedno písmeno), žiadne nie je časťou iného v tej istej téme.
export const TEMY = {
  sk: [
    ['Kvety', 'RUŽA TULIPÁN NARCIS ASTRA IRIS FIALKA KLINČEK ĽALIA MARGARÉTA KONVALINKA SNEŽIENKA PÚPAVA SIRÔTKA NEZÁBUDKA ORGOVÁN PIVÓNIA BEGÓNIA MUŠKÁT SLNEČNICA GERBERA LEVANDUĽA HYACINT GEORGÍNA SEDMOKRÁSKA MAK AZALKA PRVOSIENKA ZVONČEK'],
    ['Zvieratá', 'PES MAČKA KÔŇ KRAVA OVCA KOZA ZAJAC JELEŇ LÍŠKA MEDVEĎ HUS SLIEPKA KOHÚT SRNA VEVERICA KAČICA PRASA KRÁLIK JEŽKO VLK DIVIAK MYŠ KRTKO SOVA BOCIAN LASTOVIČKA VRABEC ŽABA MORKA SOMÁR HOLUB ŤAVA SLON ŽIRAFA OPICA TIGER'],
    ['Ovocie a zelenina', 'JABLKO HRUŠKA SLIVKA ČEREŠŇA MALINA MRKVA CIBUĽA UHORKA KAPUSTA REPA CESNAK ŠALÁT JAHODA MARHUĽA BROSKYŇA HROZNO POMARANČ CITRÓN BANÁN PARADAJKA PAPRIKA KARFIOL BROKOLICA ŠPENÁT REĎKOVKA ZEMIAK FAZUĽA ČUČORIEDKA RÍBEZLE EGREŠ TEKVICA KALERÁB PETRŽLEN ZELER MELÓN'],
    ['Kuchyňa', 'HRNIEC PANVICA LYŽICA VIDLIČKA TANIER POHÁR ŠÁLKA NÔŽ MISA PEC RÚRA SPORÁK KANVICA CEDIDLO NABERAČKA STRÚHADLO OTVÁRAK LIEVIK MIXÉR UTIERKA ZÁSTERA DOSKA PEKÁČ SOĽNIČKA POKRIEVKA MRAZNIČKA UMÝVAČKA OBRUS VÁHA'],
    ['Príroda', 'LES LÚKA RIEKA JAZERO HORA STROM KAMEŇ OBLAK SLNKO VIETOR SNEH ROSA POTOK BÚRKA DÚHA MESIAC HVIEZDA SKALA JASKYŇA VODOPÁD TRÁVA LIST HUBA KOREŇ KONÁR PIESOK MORE OSTROV ÚDOLIE KOPEC HMLA MRÁZ PRAMEŇ RYBNÍK POLE HNIEZDO'],
    ['Oblečenie', 'KABÁT BUNDA SVETER KOŠEĽA BLÚZKA SUKŇA ŠATY NOHAVICE TRIČKO PONOŽKY RUKAVICE ČIAPKA KLOBÚK ŠÁL OPASOK TOPÁNKY ČIŽMY SANDÁLE PAPUČE KRAVATA OBLEK VESTA PYŽAMO ŽUPAN PLAVKY GOMBÍK VRECKO TENISKY'],
    ['Doma', 'STÔL STOLIČKA SKRIŇA POSTEĽ KRESLO LAMPA OKNO DVERE KOBEREC ZRKADLO POLICA ZÁCLONA VANKÚŠ PERINA OBRAZ HODINY VÁZA KĽÚČ STENA STROP PODLAHA KOMODA RÁDIO TELEVÍZOR GAUČ KNIŽNICA METLA VEDRO SVIEČKA ŽEHLIČKA PRÁČKA VYSÁVAČ'],
    ['Povolania', 'LEKÁR UČITEĽ PEKÁR MURÁR STOLÁR KRAJČÍR MÄSIAR ZÁHRADNÍK VODIČ POŠTÁR ČAŠNÍK PREDAVAČ HASIČ POLICAJT HEREC MALIAR SPEVÁK KOMINÁR PILOT RYBÁR KOVÁČ HODINÁR ROĽNÍK VČELÁR SUDCA KNIHOVNÍK ZUBÁR MLYNÁR PASTIER LESNÍK TESÁR SKLENÁR'],
  ],
  cs: [
    ['Květiny', 'RŮŽE TULIPÁN NARCIS ASTRA IRIS FIALKA KARAFIÁT LILIE ČEKANKA KOPRETINA SNĚŽENKA PAMPELIŠKA MĚSÍČEK POMNĚNKA ŠEŘÍK PIVOŇKA BEGONIE MUŠKÁT SLUNEČNICE GERBERA KOSATEC LEVANDULE HYACINT JIŘINA KONVALINKA SEDMIKRÁSKA MACEŠKA MÁK AZALKA PRVOSENKA ZVONEK'],
    ['Zvířata', 'PES KOČKA KŮŇ KRÁVA OVCE KOZA ZAJÍC JELEN LIŠKA MEDVĚD HUSA SLEPICE KOHOUT VEVERKA PRASE KRÁLÍK JEŽEK VLK DIVOČÁK MYŠ KRTEK SOVA ČÁP VLAŠTOVKA VRABEC ŽÁBA KROCAN OSEL HOLUB SÝKORA VELBLOUD SLON ŽIRAFA OPICE TYGR SRNA'],
    ['Ovoce a zelenina', 'JABLKO HRUŠKA ŠVESTKA TŘEŠEŇ MALINA MRKEV CIBULE OKURKA ZELÍ ŘEPA ČESNEK SALÁT JAHODA MERUŇKA BROSKEV HROZNO POMERANČ CITRON BANÁN RAJČE PAPRIKA KVĚTÁK BROKOLICE ŠPENÁT ŘEDKVIČKA BRAMBORA FAZOLE BORŮVKA RYBÍZ ANGREŠT DÝNĚ KEDLUBNA PETRŽEL CELER PÓREK MELOUN'],
    ['Kuchyně', 'HRNEC PÁNEV LŽÍCE VIDLIČKA TALÍŘ SKLENICE HRNEK NŮŽ MÍSA VAŘEČKA TROUBA SPORÁK KONVICE CEDNÍK NABĚRAČKA STRUHADLO VÁLEČEK OTVÍRÁK MIXÉR UTĚRKA ZÁSTĚRA PRKÉNKO PEKÁČ SLÁNKA POKLIČKA MRAZÁK MYČKA UBRUS VÁHA ŠÁLEK'],
    ['Příroda', 'LES LOUKA ŘEKA JEZERO HORA STROM KÁMEN MRAK SLUNCE VÍTR SNÍH ROSA POTOK BOUŘKA DUHA MĚSÍC HVĚZDA SKÁLA JESKYNĚ VODOPÁD TRÁVA LIST HOUBA KOŘEN VĚTEV PÍSEK MOŘE OSTROV ÚDOLÍ KOPEC MLHA MRÁZ PRAMEN RYBNÍK POLE HNÍZDO'],
    ['Oblečení', 'KABÁT BUNDA SVETR KOŠILE HALENKA SUKNĚ ŠATY KALHOTY TRIČKO PONOŽKY RUKAVICE ČEPICE KLOBOUK ŠÁLA PÁSEK BOTY KOZAČKY SANDÁLY PANTOFLE KRAVATA OBLEK VESTA PYŽAMO ŽUPAN PLAVKY KNOFLÍK KAPSA ŠÁTEK TENISKY'],
    ['Doma', 'STŮL ŽIDLE SKŘÍŇ POSTEL KŘESLO LAMPA OKNO DVEŘE KOBEREC ZRCADLO POLICE ZÁCLONA POLŠTÁŘ PEŘINA OBRAZ HODINY VÁZA KLÍČ STĚNA STROP PODLAHA KOMODA RÁDIO TELEVIZE GAUČ KNIHOVNA KOŠTĚ KBELÍK SVÍČKA ŽEHLIČKA PRAČKA VYSAVAČ'],
    ['Povolání', 'LÉKAŘ UČITEL PEKAŘ ZEDNÍK TRUHLÁŘ KREJČÍ ŘEZNÍK ZAHRADNÍK ŘIDIČ POŠŤÁK ČÍŠNÍK PRODAVAČ HASIČ POLICISTA HEREC MALÍŘ ZPĚVÁK KOMINÍK PILOT RYBÁŘ KOVÁŘ HODINÁŘ ROLNÍK VČELAŘ SOUDCE KNIHOVNÍK ZUBAŘ MLYNÁŘ PASTÝŘ LESNÍK TESAŘ SKLENÁŘ'],
  ],
  en: [
    ['Flowers', 'ROSE TULIP DAISY LILY IRIS ASTER VIOLET PANSY POPPY ORCHID DAFFODIL SNOWDROP SUNFLOWER LAVENDER LILAC PEONY BEGONIA GERANIUM CARNATION MARIGOLD HYACINTH BLUEBELL CROCUS DAHLIA FOXGLOVE AZALEA DANDELION HEATHER'],
    ['Animals', 'DOG CAT HORSE COW SHEEP GOAT HARE DEER FOX BEAR GOOSE HEN SQUIRREL DUCK PIG RABBIT HEDGEHOG WOLF MOUSE MOLE OWL STORK SWALLOW SPARROW FROG TURKEY DONKEY DOVE CAMEL ELEPHANT GIRAFFE MONKEY TIGER LION OTTER BADGER'],
    ['Fruit and vegetables', 'APPLE PEAR PLUM CHERRY LEMON CARROT ONION BEAN CABBAGE BEET GARLIC LETTUCE STRAWBERRY RASPBERRY APRICOT PEACH GRAPE ORANGE BANANA TOMATO PEPPER CAULIFLOWER BROCCOLI SPINACH RADISH POTATO BLUEBERRY PUMPKIN PARSLEY CELERY LEEK MELON CUCUMBER TURNIP'],
    ['In the kitchen', 'POT PAN SPOON FORK PLATE GLASS CUP KNIFE BOWL OVEN KETTLE STOVE TOASTER BLENDER GRATER COLANDER FUNNEL WHISK LADLE APRON SPATULA PEELER TIMER FREEZER FRIDGE SIEVE SAUCER TRAY SINK JUG'],
    ['Nature', 'FOREST MEADOW RIVER LAKE HILL TREE STONE CLOUD SUN WIND SNOW DEW STREAM RAIN STORM MOON STAR ROCK CAVE WATERFALL GRASS LEAF MUSHROOM ROOT BRANCH SAND OCEAN ISLAND VALLEY MIST FROST SPRING POND FIELD NEST'],
    ['Clothes', 'COAT JACKET SWEATER SHIRT BLOUSE SKIRT DRESS TROUSERS SOCKS GLOVES HAT SCARF BELT SHOES BOOTS SANDALS SLIPPERS TIE SUIT VEST PYJAMAS BUTTON POCKET CARDIGAN MITTENS TIGHTS SHORTS UNIFORM'],
    ['At home', 'TABLE CHAIR WARDROBE BED LAMP WINDOW DOOR CARPET MIRROR SHELF CURTAIN PILLOW BLANKET PICTURE CLOCK VASE KEY STAIRS WALL CEILING FLOOR RADIO TELEVISION SOFA BOOKCASE BROOM BUCKET CANDLE DRAWER CUSHION'],
    ['Jobs', 'DOCTOR TEACHER BAKER COOK BUILDER CARPENTER TAILOR BUTCHER GARDENER DRIVER POSTMAN WAITER FIREMAN POLICEMAN ACTOR PAINTER SINGER PILOT FISHERMAN BLACKSMITH FARMER BEEKEEPER JUDGE LIBRARIAN DENTIST MILLER SHEPHERD PLUMBER NURSE LAWYER'],
  ],
};
// Náhodné písmená nesmú náhodou poskladať vulgárne slovo.
const ZAKAZANE = ['KOKOT', 'PIČA', 'PICA', 'KURVA', 'JEBAT', 'HOVNO', 'ČURÁK', 'CURAK', 'KUNDA', 'PRDEL', 'RIŤ', 'FUCK', 'SHIT', 'CUNT', 'DICK', 'PISS', 'SEX', 'ARSE', 'NAZI'];
const T = {
  sk: { popis: 'Nájdi slová: ťukni na prvé a posledné písmeno.', rovno: 'Idú doprava alebo nadol.', sikmo: 'Idú aj šikmo.', odzadu: 'Idú aj šikmo a odzadu.',
    skryte: ['Z\u00a0jedného vidno iba prvé písmeno.', 'Z\u00a0dvoch vidno iba prvé písmeno.', 'Z\u00a0troch vidno iba prvé písmeno.'], pismen: '{p} a ďalšie písmená: {n}',
    tema: 'Téma', pomoc: 'Pomôž mi', nap: 'Hľadaj prvé písmeno slova a pozri sa okolo neho.', bezChyby: 'bez chyby', chyby: 'omylov: {n}', polo: 'riadok {r}, stĺpec {s}: {p}' },
  cs: { popis: 'Najdi slova: ťukni na první a poslední písmeno.', rovno: 'Jdou doprava nebo dolů.', sikmo: 'Jdou i šikmo.', odzadu: 'Jdou i šikmo a pozpátku.',
    skryte: ['Z\u00a0jednoho je vidět jen první písmeno.', 'Ze\u00a0dvou je vidět jen první písmeno.', 'Ze\u00a0tří je vidět jen první písmeno.'], pismen: '{p} a další písmena: {n}',
    tema: 'Téma', pomoc: 'Pomoz mi', nap: 'Hledej první písmeno slova a rozhlédni se kolem něj.', bezChyby: 'bez chyby', chyby: 'omylů: {n}', polo: 'řádek {r}, sloupec {s}: {p}' },
  en: { popis: 'Find the words: tap the first and the last letter.', rovno: 'They run across or down.', sikmo: 'Some run diagonally.', odzadu: 'Some run diagonally or backwards.',
    skryte: ['One shows only its first letter.', 'Two show only the first letter.', 'Three show only the first letter.'], pismen: '{p} and {n} more letters',
    tema: 'Theme', pomoc: 'Help me', nap: 'Find the first letter of a word and look around it.', bezChyby: 'no mistakes', chyby: 'slips: {n}', polo: 'row {r}, column {s}: {p}' },
};

export const slova = (j, t) => TEMY[j][t][1].split(' ');
/** Koľkokrát sa slovo nájde v mriežke (všetkých 8 smerov). */
export function vyskyty(riadky, slovo) {
  const n = riadky.length;
  let pocet = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      for (const [dx, dy] of SMERY) {
        let i = 0;
        while (i < slovo.length) {
          const u = x + dx * i, v = y + dy * i;
          if (u < 0 || v < 0 || u >= n || v >= n || riadky[v][u] !== slovo[i]) break;
          i++;
        }
        if (i === slovo.length) pocet++;
      }
    }
  }
  return pocet;
}

/** Smer pre každé slovo: najprv povinné, zvyšok čo najpestrejšie (žiadny sa nezopakuje, kým sa neminú všetky). */
function rozdajSmery(rng, pocet, povinne, ostatne) {
  const smery = povinne.map((s) => rng.vyber(s));
  let zasoba = [];
  while (smery.length < pocet) {
    if (!zasoba.length) zasoba = rng.zamiesaj(ostatne);
    smery.push(zasoba.pop());
  }
  return rng.zamiesaj(smery);
}

function skus(rng, n, hladane, smery, pismena, zakazane) {
  const g = Array.from({ length: n }, () => Array(n).fill(null));
  const miesta = [];
  for (const [i, s] of [...hladane].sort((a, b) => b.length - a.length).entries()) {
    const [dx, dy] = SMERY[smery[i]], d = s.length - 1;
    const sedi = (x, y) => [...s].every((p, k) => { const v = g[y + dy * k][x + dx * k]; return v === null || v === p; });
    const kde = rng.zamiesaj([...Array(n * n).keys()]).map((p) => [p % n, Math.floor(p / n)])
      .find(([x, y]) => x + dx * d >= 0 && x + dx * d < n && y + dy * d >= 0 && y + dy * d < n && sedi(x, y));
    if (!kde) return null;
    const [x, y] = kde;
    [...s].forEach((p, k) => { g[y + dy * k][x + dx * k] = p; });
    miesta.push({ s, x, y, dx, dy });
  }
  for (let pokus = 0; pokus < 40; pokus++) {
    const riadky = g.map((r) => r.map((p) => p ?? rng.vyber(pismena)).join(''));
    if (hladane.every((s) => vyskyty(riadky, s) === 1) && !zakazane.some((z) => vyskyty(riadky, z))) return { riadky, miesta };
  }
  return null;
}

export default {
  id: 'osemsmerovka',
  nazov: 'Osemsmerovka',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const [n, pocet, skrytych, povinne, ostatne] = UROVNE[u - 1];
    let tema, hladane, mriezka = null;
    for (let i = 0; !mriezka; i++) { // keby sa téma nedala poskladať, ide sa na ďalšiu
      tema = poRade(rng, [...TEMY[j].keys()], { ...kontext, k: (kontext?.k || 0) + i });
      const vsetky = slova(j, tema);
      for (let pokus = 0; pokus < 200 && !mriezka; pokus++) {
        const vyber = rng.zamiesaj(vsetky.filter((s) => s.length <= n)).slice(0, pocet);
        // slová, z ktorých vidno iba prvé písmeno, sú v zozname na konci
        const skryte = vyber.filter((s) => s.length >= SKRYTE[0] && s.length <= SKRYTE[1]).slice(0, skrytych);
        if (vyber.length < pocet || skryte.length < skrytych) continue;
        hladane = [...vyber.filter((s) => !skryte.includes(s)), ...skryte];
        // náhodné písmená z písmen hľadaných slov (a bežných), aby slová nevyčnievali
        const pismena = [...`${hladane.join('')}${vsetky.join('')}AEIOURSTNLKMP`];
        const ine = vsetky.filter((s) => !hladane.includes(s)); // iné slovo témy by mýlilo, najmä pri slove bez písmen
        mriezka = skus(rng, n, hladane, rozdajSmery(rng, pocet, povinne, ostatne), pismena, [...ZAKAZANE, ...ine]);
      }
    }
    const poradie = hladane.map((s, i) => ({ ...mriezka.miesta.find((m) => m.s === s), ...(i >= pocet - skrytych ? { skryte: true } : {}) }));
    const sikmo = poradie.some((m) => m.dx && m.dy), odzadu = poradie.some((m) => SMERY.findIndex(([x, y]) => x === m.dx && y === m.dy) >= 4);
    return {
      zadanie: [T[j].popis, T[j][odzadu ? 'odzadu' : sikmo ? 'sikmo' : 'rovno'], ...(skrytych ? [T[j].skryte[skrytych - 1]] : [])].join(' '),
      odpoved: hladane.join(','),
      odpovedText: hladane.join(', '),
      napoveda: T[j].nap,
      vysvetlenie: '', // slová ostanú vyznačené v mriežke aj v zozname, veta s nimi by iba brala miesto
      data: { n, riadky: mriezka.riadky, slova: poradie, tema, j },
    };
  },

  // Pár omylov patrí k hľadaniu: najviac 2, pri deviatich a viac slovách 3.
  vysledok(vstup, uloha) { return vstup[0] <= Math.max(2, Math.floor((uloha?.data?.slova?.length || 0) / 3)) ? 'prvy' : 'druhy'; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { n, riadky, slova: hladane, tema, j } = uloha.data;
    const t = T[j];
    // Slovo, z ktorého vidno iba prvé písmeno, má od začiatku miesto na celé, nech sa po nájdení nič nepohne.
    const vypis = (h) => (h.skryte ? `<span class="os-cele">${h.s}</span><span class="os-vzor" role="img" aria-label="${t.pismen.replace('{p}', h.s[0]).replace('{n}', h.s.length - 1)}">${h.s[0]}${'_'.repeat(h.s.length - 1)}</span>` : h.s);
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: 't-os',
      html: `<p class="os-tema">${t.tema}: <b>${TEMY[j][tema][0]}</b></p>
        <ul class="os-slova">${hladane.map((h, i) => `<li data-s="${i}"${h.skryte ? ' class="os-skryte"' : ''}>${vypis(h)}</li>`).join('')}</ul>
        <div class="os-mriezka" style="--n:${n}">${riadky.flatMap((r, y) => [...r].map((p, x) => `<button type="button" class="os-p" data-x="${x}" data-y="${y}" aria-label="${t.polo.replace('{r}', y + 1).replace('{s}', x + 1).replace('{p}', p)}">${p}</button>`)).join('')}</div>
        <div class="t-pomoc v-spodku"><button type="button" class="tl tl-druhotne os-pomoc">${t.pomoc}</button></div>`,
    });
    const polia = k.$$('.os-p'), pomoc = k.$('.os-pomoc');
    const pole = (x, y) => polia[y * n + x];
    const najdene = new Set();
    let prve = null, omylov = 0, zamknute = false;
    const oznacSlovo = (m) => { for (let i = 0; i < m.s.length; i++) pole(m.x + m.dx * i, m.y + m.dy * i).classList.add('os-najdene'); };
    priTuknuti(k.$('.os-mriezka'), '.os-p', (e) => {
      const b = e.target.closest('.os-p');
      if (!b || zamknute) return;
      const x = Number(b.dataset.x), y = Number(b.dataset.y);
      polia.forEach((p) => p.classList.remove('os-zle', 'os-rada'));
      if (!prve) { prve = { x, y }; b.classList.add('os-prve'); return; }
      const [ax, ay] = [prve.x, prve.y];
      pole(ax, ay).classList.remove('os-prve');
      prve = null;
      if (ax === x && ay === y) return;
      // Slová, ktorých konce ležia najviac „o“ políčok od ťuknutých miest.
      const blizko = (px, py, qx, qy, o) => Math.max(Math.abs(px - qx), Math.abs(py - qy)) <= o;
      const slova = (o) => hladane.filter((s, i) => {
        if (najdene.has(i)) return false;
        const kx = s.x + s.dx * (s.s.length - 1), ky = s.y + s.dy * (s.s.length - 1);
        return (blizko(s.x, s.y, ax, ay, o) && blizko(kx, ky, x, y, o)) || (blizko(s.x, s.y, x, y, o) && blizko(kx, ky, ax, ay, o));
      });
      let [m] = slova(0);
      // Na telefóne sú políčka malé: ťuk o jedno vedľa sa uzná, ak je jasné, ktoré slovo to je.
      if (!m && b.getBoundingClientRect().width < 44 && slova(1).length === 1) [m] = slova(1);
      if (!m) {
        omylov++;
        pole(ax, ay).classList.add('os-zle'); b.classList.add('os-zle');
        return;
      }
      najdene.add(hladane.indexOf(m));
      oznacSlovo(m);
      k.$(`.os-slova li[data-s="${hladane.indexOf(m)}"]`).classList.add('os-hotove');
      if (najdene.size < hladane.length) return;
      zamknute = true;
      k.zhasni(pomoc.parentElement);
      priOdpovedi([omylov]);
    });
    pomoc.addEventListener('click', () => {
      const i = hladane.findIndex((_, p) => !najdene.has(p));
      if (i < 0 || zamknute) return;
      omylov++;
      pole(hladane[i].x, hladane[i].y).classList.add('os-rada');
    });
    const sprava = (druh, veta) => k.sprava(druh, `<strong>${veta}</strong>`);
    return {
      napoveda(veta, text) { k.rada(veta, text); },
      spravne(veta) { sprava('spravne', veta); },
      ukazOdpoved() { hladane.forEach(oznacSlovo); k.riesenie(uloha.odpovedText); },
    };
  },

  popisOdpovede: (vstup, uloha) => (Number(vstup[0]) ? T[uloha.data.j].chyby.replace('{n}', vstup[0]) : T[uloha.data.j].bezChyby),
  popisSpravnej: (uloha) => uloha.odpovedText,
  obrazok: (uloha) => ({ g: uloha.data.riadky, p: uloha.data.slova.map((m) => [m.x, m.y, m.dx, m.dy, m.s.length]) }),
  nahlad(x) {
    const n = Array.isArray(x.g) ? cele(x.g.length, 5, 11) : null;
    if (!n || !x.g.every((r) => typeof r === 'string' && r.length === n && /^\p{Lu}+$/u.test(r)) || !Array.isArray(x.p) || x.p.length > 10) return '';
    const na = new Set();
    for (const m of x.p) {
      if (!celePole(m, -1, 11, 5) || m.length !== 5) return '';
      const [px, py, dx, dy, d] = m;
      for (let i = 0; i < d; i++) na.add(`${px + dx * i},${py + dy * i}`);
    }
    return `<span class="nh-os" style="--n:${n}">${x.g.flatMap((r, y) => [...r].map((p, i) => `<span class="${na.has(`${i},${y}`) ? 'os-najdene' : ''}">${p}</span>`)).join('')}</span>`;
  },
};
