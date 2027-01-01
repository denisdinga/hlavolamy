// Kresby na Tiene (1. 1. 2027): tá istá vec, ktorej sa dá zmeniť zopár častí, aby sa tiene líšili iba o kúsok. Plocha 120×120.
// Každá časť má dve podoby (0 a 1) a mení OBRYS, inak by ju na čiernom tieni nebolo vidno. Do výsledkov ide číslo kresby a číslo podoby (bity v poradí
// častí): kresby aj ich časti iba dopĺňať na konci.
// casti: [ako sa volá (sk, cs, en), koľko bodov tieňa sa zmení pri šírke 96 px (telefón)]. Meria to scripts/prehliadac/siluety.py: pod 75 bodov by rozdiel
// na telefóne nebolo vidno. smer = zrkadlový obraz je vždy iný ako pôvodný.

const O = '#2B1F33';
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
const k = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const e = (x, y, rx, ry, f, u = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${u ? ` transform="rotate(${u} ${x} ${y})"` : ''}/>`;
const r = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const l = (d, w = 2.4, f = O) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}"/>`;
/** Hrubá čiara s obrysom: noha, chvost, ucho hrnčeka. */
const rura = (d, w, f) => l(d, w + 4.8) + l(d, w, f);
const oko = (x, y, m = 2.7) => `<circle cx="${x}" cy="${y}" r="${m}" fill="${O}" stroke="none"/>`;
const C = (co, bodov) => ({ co, bodov });
const ZLTA = '#F2B233', CERVENA = '#D9443A', HNEDA = '#9A6A42', SIVA = '#A9B0BF', MODRA = '#6F9CCB', ZELENA = '#5E9E5A', KREM = '#F7EEDC';

export const SILUETY = [
  { // 0 sliepka
    meno: ['sliepka', 'slepice', 'hen'], smer: true,
    casti: [C(['chvost', 'ocas', 'tail'], 1055), C(['noha', 'noha', 'leg'], 207), C(['hrebeň', 'hřebínek', 'comb'], 155), C(['zobák', 'zobák', 'beak'], 104), C(['lalok', 'lalok', 'wattle'], 92)],
    kresba: ([chvost, noha, hreben, zobak, lalok]) => rura(noha ? 'M50 86L57 97L44 102M44 102l-9-2M44 102l-7 5M44 102l1 8' : 'M50 86V108M50 108l-10 4M50 108l2 5M50 108l9 3', 3, ZLTA) + rura('M68 86V108M68 108l-10 4M68 108l2 5M68 108l9 3', 3, ZLTA)
      + p(chvost ? 'M70 56C86 53 104 56 118 67C114 71 110 72 106 71C111 75 114 80 115 86C109 87 104 85 100 82C101 87 101 91 99 96C90 95 82 90 76 82Z' : 'M70 60C73 46 74 34 81 25C88 28 91 34 91 41C93 31 98 23 107 19C112 27 111 35 107 43C110 40 114 39 118 41C119 58 106 78 84 84Z', '#C98B4E') + (chvost ? l('M86 66C96 66 102 68 106 71M84 73C92 76 97 79 100 82') : l('M91 41C90 50 88 58 84 66M107 43C102 54 96 63 88 71'))
      + p(hreben ? 'M24 25Q22 12 30 13Q33 9 37 13Q46 11 46 25Z' : 'M26 23C20 17 19 10 23 7C27 8 29 11 30 14C29 8 31 3 35 2C39 4 40 9 40 13C42 9 46 7 49 9C51 15 49 21 45 26Z', CERVENA)
      + (lalok ? '' : p('M26 35C11 40 8 60 18 61C28 61 31 47 29 38Z', CERVENA))
      + p(zobak ? 'M25 23L7 23L22 31Z' : 'M24 25L7 32L24 38Z', ZLTA) + (zobak ? p('M22 31L10 40L26 38Z', ZLTA) : '')
      + p('M45 26C46 38 50 48 60 53C69 57 79 57 87 57C95 66 91 80 79 87C66 94 46 94 34 86C22 78 18 62 21 48C23 38 24 32 25 26C27 13 43 13 45 26Z', KREM)
      + p('M45 62C54 57 68 61 86 68C83 73 79 75 75 74C74 78 69 80 65 78C57 82 45 76 45 62Z', '#E9D9B8') + oko(33, 28),
  },
  { // 1 mačka
    meno: ['mačka', 'kočka', 'cat'], smer: true,
    casti: [C(['chvost', 'ocas', 'tail'], 606), C(['labka', 'tlapka', 'paw'], 266), C(['klbko', 'klubíčko', 'ball of wool'], 318), C(['ucho', 'ucho', 'ear'], 106)],
    kresba: ([chvost, labka, klbko, ucho]) => rura(chvost ? 'M80 106C96 113 112 110 113 97C113 89 104 89 103 96' : 'M80 105C104 106 111 86 104 70C100 60 105 50 112 53', 8, '#E39445')
      + (klbko ? k(17, 101, 12, '#C7486B') + l('M8 96Q17 92 26 98M7 103Q17 98 28 104M12 111Q16 104 24 110', 1.8) : '')
      + p('M43 50C31 66 27 92 33 112H87C93 92 89 66 77 50Z', '#E39445') + p('M50 58C46 76 48 96 52 111H68C72 96 74 76 70 58Z', KREM)
      + (labka ? rura('M40 78C28 76 22 66 20 54', 10, '#E39445') : '') + l('M60 90V111')
      + p('M37 30L35 6L55 17Z', '#E39445') + p(ucho ? 'M64 18C68 13 72 10 77 9L90 16L84 31Z' : 'M83 30L85 6L65 17Z', '#E39445') + (ucho ? p('M77 9C86 8 93 15 94 29C88 26 81 19 77 9Z', '#C4762B') : '')
      + e(60, 36, 26, 21, '#E39445') + e(60, 44, 12, 8.5, KREM) + oko(50, 34) + oko(70, 34) + p('M57 40h6l-3 4z', '#C7486B') + l('M60 44v3M60 47q-4 4-7 1M60 47q4 4 7 1', 1.8),
  },
  { // 2 pes
    meno: ['pes', 'pes', 'dog'], smer: true,
    casti: [C(['chvost', 'ocas', 'tail'], 385), C(['uši', 'uši', 'ears'], 243), C(['predná laba', 'přední tlapka', 'front paw'], 237), C(['kosť', 'kost', 'bone'], 162)],
    kresba: ([chvost, ucho, laba, kost]) => rura(chvost ? 'M88 105C98 110 106 109 112 106' : 'M92 100C104 98 110 84 107 70', 7, '#B77F4C')
      + p('M30 50C32 64 34 74 34 84V112H48V92C54 88 58 92 58 98C58 106 56 112 62 112H92C102 104 100 84 88 72C76 62 62 58 56 42Z', '#B77F4C')
      + (laba ? rura('M38 80C26 82 18 78 13 70', 9, '#B77F4C') : '') + l('M92 112C98 96 86 82 72 88')
      + (ucho ? p('M31 24C29 15 31 9 35 5C41 8 45 13 47 20Z', '#9C6A3F') : '')
      + p(`M30 20C${ucho ? '34 17 38 16 42 16C42 10 45 6 50 3C58 9 61 22 60 36' : '44 10 60 20 60 36'}C60 52 46 56 32 52L12 50C4 48 4 38 10 35L24 31C25 27 26 23 30 20Z`, '#C98F5C') + k(9, 38, 4.4, O)
      + (ucho ? '<path d="M46.5 18C46.5 14 48 11 50.5 8.5C54.5 13 56.5 20 56.5 28C52 26.5 48 23 46.5 18Z" fill="#7A4E2A" stroke="none"/>' : p('M46 22C58 20 66 34 62 54C54 58 46 48 44 36Z', '#7A4E2A')) + oko(33, 31) + (kost ? p('M11 48H27A4.8 4.8 0 1 1 34 52A4.8 4.8 0 1 1 27 56H11A4.8 4.8 0 1 1 4 52A4.8 4.8 0 1 1 11 48Z', KREM) : l('M12 49Q22 48 28 44')),
  },
  { // 3 zajac
    meno: ['zajac', 'zajíc', 'hare'], smer: true,
    casti: [C(['uši', 'uši', 'ears'], 749), C(['mrkva', 'mrkev', 'carrot'], 155), C(['chvost', 'ocas', 'tail'], 122), C(['zadná laba', 'zadní tlapka', 'hind foot'], 152)],
    kresba: ([usi, mrkva, chvost, laba]) => e(chvost ? 101 : 102, chvost ? 92 : 90, chvost ? 6 : 12, chvost ? 6 : 11, '#fff')
      + `<g${usi ? ' transform="rotate(58 46 42)"' : ''}>${e(58, 24, 7, 20, '#B79C82', 16)}${e(43, 23, 7, 20, '#C9AF95', -4)}${l('M43 12V31', 1.8, '#E9A9A0')}</g>`
      + p('M44 54C68 46 100 62 100 92C100 104 92 112 80 112H38C32 112 31 105 38 102C33 86 34 66 40 56Z', '#C9AF95')
      + p(laba ? 'M58 113C48 113 44 104 54 102C70 100 86 102 88 108C88 113 80 113 58 113Z' : 'M58 113C44 115 14 115 16 107C18 100 40 104 60 102C74 100 86 102 88 108C88 113 80 113 58 113Z', '#C9AF95') + l('M88 104C96 88 84 74 68 82')
      + (mrkva ? p('M30 74L4 88C2 90 4 94 8 92L36 84Z', '#E8843A') + l('M33 78l8-9M34 80l11-3', 4.4, ZELENA) : '') + rura('M44 78C38 82 34 82 30 79', 6, '#C9AF95')
      + e(36, 48, 18, 14, '#C9AF95') + oko(32, 45) + p('M17 47l6-2v5z', '#B5615A') + l('M20 52q4 4 8 2', 1.8),
  },
  { // 4 kačka
    meno: ['kačka', 'kachna', 'duck'], smer: true,
    casti: [C(['krídlo', 'křídlo', 'wing'], 770), C(['chvost', 'ocas', 'tail'], 306), C(['zobák', 'zobák', 'bill'], 120), C(['chochol', 'chochol', 'crest'], 282)],
    kresba: ([kridlo, chvost, zobak, chochol]) => rura('M56 90V106M72 90V106', 3, '#E8843A') + p('M56 102L42 112H60Z', '#E8843A') + p('M72 102L58 112H76Z', '#E8843A')
      + (chochol ? p('M34 12C48 6 62 11 71 21C66 21 62 22 60 24C64 27 67 31 68 37C63 35 58 35 55 36C57 39 58 42 57 46C50 44 46 40 44 34Z', '#2F6B4F') : '')
      + (chvost ? p('M88 64C95 51 102 40 112 31C115 36 115 41 113 45C116 44 118 45 119 47C118 57 112 66 104 72Z', '#7D6D5E') : '')
      + (kridlo ? p('M56 60C62 36 80 16 106 12C106 20 102 24 98 28C102 29 102 34 96 38C99 40 98 46 90 48C90 56 84 64 76 68Z', '#8C7B6B') : '')
      + p('M26 36C22 58 24 84 50 93C76 98 104 86 114 54C100 64 84 63 72 58C58 53 51 48 51 32Z', '#B9A78F')
      + p(zobak ? 'M26 22L5 22C6 28 14 31 26 30Z' : 'M26 24C16 24 6 28 4 33C10 39 18 38 27 35Z', ZLTA) + (zobak ? p('M25 31L9 38C12 43 20 42 28 37Z', ZLTA) : '')
      + p('M22 30C22 16 32 12 38 12C48 12 54 20 52 34C50 46 26 48 22 30Z', '#2F6B4F') + l('M24 43Q38 50 51 42', 5, '#fff') + oko(35, 26) + `<circle cx="34" cy="25" r="1" fill="#fff" stroke="none"/>`
      + (kridlo ? '' : l('M54 66C60 82 82 82 94 68M64 78Q74 82 84 76')),
  },
  { // 5 ťava
    meno: ['ťava', 'velbloud', 'camel'], smer: true,
    casti: [C(['hrb', 'hrb', 'hump'], 194), C(['predná noha', 'přední noha', 'front leg'], 200), C(['zvonček', 'zvonek', 'bell'], 90), C(['chvost', 'ocas', 'tail'], 259)],
    kresba: ([hrb, noha, zvoncek, chvost]) => rura(chvost ? 'M102 58C110 56 114 50 115 44' : 'M102 58C110 62 111 72 110 80', 3, '#B98A55') + e(chvost ? 115 : 110, chvost ? 41 : 84, 3.4, 5, '#7A5230')
      + rura('M54 72V110M92 70V110', 6, '#B98A55')
      + (zvoncek ? l('M24 50v6') + p('M17 68C18 58 30 58 31 68Z', ZLTA) + k(24, 70, 2.6, ZLTA) : '')
      + p('M8 26C8 20 16 14 26 15C34 16 36 24 34 34C33 44 36 50 46 50H92C104 52 106 66 102 76C90 84 54 84 42 76C28 66 22 52 23 36L12 34C8 33 7 29 8 26Z', '#CDA06A')
      + `<path d="${hrb ? 'M42 55C44 28 60 26 66 47C72 26 90 28 94 55Z' : 'M47 55C52 20 84 20 90 55Z'}" fill="#CDA06A" stroke="none"/>` + l(hrb ? 'M42 50C45 28 60 26 66 47C72 26 89 28 93 50' : 'M47 50C53 20 84 20 89 50')
      + p('M26 17C25 11 29 6 36 5C39 11 37 17 32 21Z', '#B98A55') + rura(noha ? 'M44 72L34 88L46 98' : 'M44 72V110', 6, '#CDA06A') + rura('M100 68V110', 6, '#CDA06A') + oko(24, 23, 2.4) + l('M10 30q5 2 8 0', 1.8),
  },
  { // 6 slon
    meno: ['slon', 'slon', 'elephant'], smer: true,
    casti: [C(['chobot', 'chobot', 'trunk'], 849), C(['chrbát', 'hřbet', 'back'], 280), C(['kel', 'kel', 'tusk'], 93), C(['chvost', 'ocas', 'tail'], 178)],
    kresba: ([chobot, vtak, kel, chvost]) => l(chvost ? 'M110 48C118 42 117 32 113 26' : 'M111 52C117 62 117 72 115 80', 4) + k(chvost ? 113 : 115, chvost ? 25 : 81, 3, O)
      + r(74, 84, 15, 27, '#838D9C') + p('M34 44C40 26 70 24 88 30C104 36 112 50 111 68L110 111H93V90C86 94 74 94 66 90V111H48V84C40 80 34 66 34 44Z', '#9FA8B5')
      + (vtak ? p('M70 25C76 14 90 14 94 22L104 18L96 30C90 34 76 34 70 25Z', MODRA) + k(73, 20, 6, MODRA) + p('M68 18L60 21L68 24Z', ZLTA) : '')
      + rura(chobot ? 'M21 54C5 58 4 38 8 24C10 16 20 15 21 22' : 'M23 56C18 70 21 84 24 97C25 105 18 107 15 103', 9, '#9FA8B5')
      + e(34, 48, 20, 21, '#9FA8B5') + p('M44 34C58 26 70 38 68 54C66 68 54 74 46 64Z', '#B9C1CC') + (kel ? '' : rura('M26 64C18 72 9 72 4 62', 4.4, '#fff')) + oko(28, 43),
  },
  { // 7 ryba
    meno: ['ryba', 'ryba', 'fish'], smer: true,
    casti: [C(['chvost', 'ocas', 'tail'], 264), C(['horná plutva', 'horní ploutev', 'top fin'], 224), C(['spodná plutva', 'spodní ploutev', 'bottom fin'], 141), C(['ústa', 'ústa', 'mouth'], 233)],
    kresba: ([chvost, hore, dole, usta]) => p(chvost ? 'M82 62C92 40 110 36 114 48C117 58 117 68 114 78C110 90 92 84 82 62Z' : 'M82 62L115 34C107 54 107 70 115 90Z', '#D9773A')
      + p(hore ? 'M36 44C44 18 68 18 80 52Z' : 'M32 44L40 18L49 31L57 13L65 30L76 21L80 54Z', '#D9773A') + (dole ? '' : p('M44 82L48 109L70 78Z', '#D9773A'))
      + p(usta ? 'M12 50L25 61L9 72C24 94 62 96 90 68C94 64 94 60 90 56C62 28 26 30 12 50Z' : 'M8 62C20 34 62 28 90 56C94 60 94 64 90 68C62 96 22 92 8 62Z', '#EFA552')
      + l('M44 42C52 54 52 70 44 82M58 54q6 8 0 16M70 54q6 8 0 16') + oko(31, 54, 3),
  },
  { // 8 čajník
    meno: ['čajník', 'čajník', 'teapot'], smer: true,
    casti: [C(['ucho', 'ucho', 'handle'], 158), C(['hubica', 'hubička', 'spout'], 138), C(['pokrievka', 'poklička', 'lid'], 166), C(['nožičky', 'nožičky', 'feet'], 162)],
    kresba: ([ucho, hubica, gombik, nozicky]) => rura(ucho ? 'M84 60H108V94H84' : 'M84 60C112 48 118 96 86 94', 5, MODRA) + p(hubica ? 'M30 92L4 54L16 46L40 70Z' : 'M28 90C10 88 18 60 4 50L17 42C31 52 26 62 36 66Z', MODRA)
      + (nozicky ? k(40, 105, 6, '#4F7FB2') + k(58, 108, 6, '#4F7FB2') + k(76, 105, 6, '#4F7FB2') : r(42, 101, 32, 8, '#4F7FB2', 2))
      + e(58, 76, 34, 28, MODRA) + (gombik ? k(58, 15, 5.5, '#4F7FB2') + p('M34 55C47 51 51 34 58 20C65 34 69 51 82 55Z', '#8FB4DA') : k(58, 37, 9, '#4F7FB2') + p('M34 55C40 41 76 41 82 55Z', '#8FB4DA')) + l('M32 70Q58 84 84 70', 4, '#fff'),
  },
  { // 9 dom
    meno: ['dom', 'dům', 'house'], smer: true,
    casti: [C(['komín', 'komín', 'chimney'], 296), C(['kôlňa', 'kůlna', 'shed'], 595), C(['vlajka', 'vlajka', 'flag'], 184), C(['krík', 'keř', 'bush'], 192)],
    kresba: ([komin, kolna, vlajka, krik]) => r(komin ? 74 : 26, 28, 13, 30, '#B5533C') + l('M54 26V5', 3.4) + p(vlajka ? 'M54 5L34 11L54 18Z' : 'M54 5L74 11L54 18Z', ZLTA)
      + (kolna ? r(86, 82, 26, 29, '#C58A54') + p('M82 84L90 72H114L117 84Z', '#8A5A34') : '') + r(18, 60, 72, 51, KREM) + p('M6 64L54 24L102 64Z', CERVENA)
      + r(46, 80, 17, 31, HNEDA) + r(25, 74, 14, 14, '#BFE0F2') + r(70, 74, 14, 14, '#BFE0F2') + (krik ? '' : p('M2 111C0 98 8 92 14 94C20 88 30 94 28 102C31 106 30 111 29 111Z', ZELENA)),
  },
  { // 10 plachetnica
    meno: ['plachetnica', 'plachetnice', 'sailing boat'], smer: true,
    casti: [C(['predná plachta', 'přední plachta', 'front sail'], 569), C(['vlajka vzadu', 'vlajka vzadu', 'rear flag'], 170), C(['vlajka hore', 'vlajka nahoře', 'top flag'], 164), C(['kormidlo', 'kormidlo', 'rudder'], 102)],
    kresba: ([plachta, zastava, vlajka, kormidlo]) => (kormidlo ? '' : p('M96 88L117 113H97Z', '#6E4526')) + (zastava ? l('M107 88V58', 3.4) + p('M107 58H119V70H107Z', CERVENA) : '') + l('M58 86V5', 4.4)
      + p(vlajka ? 'M58 4L40 10L58 17Z' : 'M58 4L76 10L58 17Z', CERVENA) + p('M64 20C84 38 94 58 96 79H64Z', KREM) + p(plachta ? 'M52 46L30 79H52Z' : 'M52 22L10 79H52Z', '#EBCB8E')
      + p('M6 86H112C110 98 104 106 98 108H28C16 106 8 98 6 86Z', HNEDA) + l('M12 95H107', 2.4, '#fff'),
  },
  { // 11 kľúč
    meno: ['kľúč', 'klíč', 'key'], smer: true,
    casti: [C(['hlava', 'hlava', 'top'], 800), C(['zuby', 'zuby', 'teeth'], 79), C(['krúžok', 'kroužek', 'ring'], 113), C(['koniec', 'konec', 'end'], 154)],
    kresba: ([hlava, zuby, kruzok, koniec]) => `<g transform="rotate(-45 60 60)" fill="#E0B23C" fill-rule="evenodd">${p(koniec ? `M53 ${hlava ? 12 : 30}H67V106H64.5V127Q60 133 55.5 127V106H53Z` : `M53 ${hlava ? 12 : 30}H67V114H53Z`, '#E0B23C')}`
      + `${r(65, 92, 20, 10, '#E0B23C', 1)}${r(65, 76, zuby ? 20 : 9, 10, '#E0B23C', 1)}${kruzok ? '' : r(44, 44, 32, 9, '#E0B23C', 3)}`
      + `${(hlava ? [[43, 17, 14, 6.5], [77, 17, 14, 6.5], [60, -3, 14, 6.5]] : [[60, 14, 22, 11]]).map(([x, y, a, b]) => `<path d="M${x - a} ${y}a${a} ${a} 0 1 0 ${2 * a} 0a${a} ${a} 0 1 0-${2 * a} 0ZM${x - b} ${y}a${b} ${b} 0 1 1 ${2 * b} 0a${b} ${b} 0 1 1-${2 * b} 0Z"/>`).join('')}</g>`,
  },
  { // 12 kvet v črepníku
    meno: ['kvet v kvetináči', 'květina v květináči', 'flower in a pot'], smer: false,
    casti: [C(['kvet', 'květ', 'flower'], 304), C(['púčik', 'poupě', 'bud'], 390), C(['list', 'list', 'leaf'], 410), C(['miska', 'miska', 'saucer'], 242)],
    kresba: ([kvet, pucik, list, miska]) => (miska ? p('M26 104H94L88 113H32Z', '#8A4B32') : '') + rura('M60 74V40', 3.4, ZELENA) + (pucik ? rura('M60 68C78 66 88 56 91 46', 3, ZELENA) + p('M84 46C82 34 90 26 94 24C98 28 104 36 99 47Z', '#D96C93') : '')
      + (list ? '' : p('M60 70C40 72 26 62 20 44C40 42 56 52 60 70Z', ZELENA)) + (kvet ? p('M40 12L51 21L60 5L69 21L80 12C83 34 76 46 60 46C44 46 37 34 40 12Z', '#D96C93') + l('M51 21C50 32 54 40 60 45M69 21C70 32 66 40 60 45')
        : [0, 45, 90, 135, 180, 225, 270, 315].map((u) => `<ellipse cx="60" cy="12" rx="6.6" ry="9.5" fill="${ZLTA}" transform="rotate(${u} 60 27)"/>`).join('') + k(60, 27, 9, HNEDA))
      + p('M36 84H84L77 110H43Z', '#C96F4A') + r(31, 74, 58, 12, '#DB8A63', 2),
  },
  { // 13 auto
    meno: ['auto', 'auto', 'car'], smer: true,
    casti: [C(['batožina na streche', 'zavazadlo na střeše', 'roof luggage'], 339), C(['koleso vzadu', 'kolo vzadu', 'spare wheel'], 216), C(['anténa', 'anténa', 'aerial'], 91), C(['svetlo', 'světlo', 'headlight'], 80)],
    kresba: ([kufor, koleso, antena, svetlo]) => (kufor ? r(48, 20, 32, 15, HNEDA, 2) + l('M58 20v-5h12v5M56 20v15M72 20v15') : '') + (antena ? l('M85 40L99 12', 3.4) + k(99, 11, 3.4, O) : '')
      + (koleso ? r(104, 52, 12, 30, '#3A3346', 5) : '') + (svetlo ? '' : e(7, 72, 6.5, 9, ZLTA))
      + p('M8 92V74C8 65 14 62 21 62L33 60L44 36H78C84 36 86 38 88 43L94 60C102 62 106 67 106 76V92Z', MODRA) + p('M40 60L49 42H60V60ZM66 42H77C80 42 81 43 82 45L87 60H66Z', '#DCEFF9') + l('M63 62V88M68 72h7')
      + k(31, 94, 14, '#3A3346') + k(31, 94, 6, SIVA) + k(85, 94, 14, '#3A3346') + k(85, 94, 6, SIVA),
  },
  { // 14 lokomotíva
    meno: ['lokomotíva', 'lokomotiva', 'steam engine'], smer: true,
    casti: [C(['komín', 'komín', 'chimney'], 116), C(['dym', 'kouř', 'smoke'], 505), C(['kupola', 'kopule', 'dome'], 110), C(['pluh vpredu', 'pluh vpředu', 'front plough'], 217)],
    kresba: ([komin, dym, kupola, pluh]) => (dym ? p('M36 21C28 15 36 5 45 9C51 1 66 3 68 10C78 8 82 20 72 22C66 28 57 26 52 22C46 26 40 25 36 21Z', '#E4E8EE') : '') + p(komin ? 'M24 28H52L44 56H32Z' : 'M30 28H46V34H44V56H32V34H30Z', '#3A3346')
      + (kupola ? '' : p('M54 56V48C54 39 69 39 69 48V56Z', ZLTA)) + r(20, 54, 58, 30, ZELENA, 7) + l('M36 54V84M52 54V84') + r(74, 36, 32, 50, CERVENA) + r(81, 44, 18, 15, '#CFE6F5', 1) + p('M67 37C72 29 108 29 113 37Z', '#3A3346')
      + (pluh ? '' : p('M18 84L2 110H24Z', ZLTA)) + r(15, 82, 95, 8, '#3A3346', 2) + k(36, 98, 12, CERVENA) + k(36, 98, 4, SIVA) + k(62, 98, 12, CERVENA) + k(62, 98, 4, SIVA) + k(93, 95, 15, CERVENA) + k(93, 95, 5, SIVA),
  },
  { // 15 krhla
    meno: ['krhla', 'konev', 'watering can'], smer: true,
    casti: [C(['horné ucho', 'horní ucho', 'top handle'], 360), C(['kropítko', 'kropítko', 'sprinkler head'], 190), C(['zadné ucho', 'zadní ucho', 'back handle'], 192), C(['kvapky', 'kapky', 'drops'], 181)],
    kresba: ([rukovat, kropitko, ucho, kvapky]) => (rukovat ? '' : rura('M46 56C46 22 80 22 80 56', 5, '#3F857C')) + rura(ucho ? 'M88 64H112V98H92' : 'M88 62C117 54 118 104 92 100', 5, '#3F857C') + rura('M40 98L17 50', 7, '#5FA89E')
      + (kropitko ? '' : p('M3 48L23 34L29 47L9 60Z', '#3F857C')) + (kvapky ? [[6, 68], [15, 78], [5, 90]].map(([x, y]) => p(`M${x} ${y}q-7 11 0 13q7-2 0-13Z`, MODRA)).join('') : '')
      + p('M38 58H88L94 111H32Z', '#5FA89E') + e(63, 58, 25, 5.5, '#3F857C') + l('M36 92H91', 3, '#fff'),
  },
  { // 16 hrad
    meno: ['hrad', 'hrad', 'castle'], smer: true,
    casti: [C(['nižšia veža', 'nižší věž', 'lower tower'], 303), C(['brána', 'brána', 'gate'], 193), C(['vlajka', 'vlajka', 'flag'], 186), C(['múr', 'zeď', 'wall'], 126)],
    kresba: ([veza, brana, vlajka, zuby]) => l('M95 26V4', 3.4) + p(vlajka ? 'M95 4L76 10L95 17Z' : 'M95 4L114 10L95 17Z', ZLTA) + r(81, 30, 28, 81, SIVA) + p('M77 24H85V30H91V24H99V30H105V24H113V40H77Z', '#C2C8D3')
      + r(10, 54, 28, 57, SIVA) + p(veza ? 'M6 42H14V48H20V42H28V48H34V42H42V58H6Z' : 'M4 58L24 16L44 58Z', veza ? '#C2C8D3' : CERVENA)
      + `<path fill-rule="evenodd" d="M38 ${zuby ? '74H81' : '66H46V74H55V66H64V74H73V66H81'}V111H38ZM49 111V98C49 86 70 86 70 98V111Z" fill="#C2C8D3"/>` + (brana ? p('M49 111V98C49 86 70 86 70 98V111Z', HNEDA) + l('M56 91V111M63 91V111') : '') + r(20, 68, 8, 12, O, 4) + r(91, 52, 8, 12, O, 4),
  },
  { // 17 sova
    meno: ['sova', 'sova', 'owl'], smer: false,
    casti: [C(['krídlo', 'křídlo', 'wing'], 591), C(['uši', 'ouška', 'ear tufts'], 414), C(['chvost', 'ocas', 'tail'], 158), C(['list', 'list', 'leaf'], 241)],
    kresba: ([kridlo, usi, chvost, list]) => (chvost ? '' : p('M50 98L46 117H74L70 98Z', '#8A5F3C')) + (kridlo ? p('M44 52C34 38 20 27 3 22C2 29 4 34 8 37C4 39 4 45 10 48C7 51 9 57 16 59C15 65 20 71 28 73C30 78 36 82 46 84Z', '#8A5F3C') : '')
      + (usi ? '' : p('M33 42L29 12L57 26Z', '#A9794F') + p('M87 42L91 12L63 26Z', '#A9794F')) + p('M32 42C27 74 36 102 60 102C84 102 93 74 88 42C86 22 34 22 32 42Z', '#A9794F') + e(60, 78, 18, 20, '#E6CFA8') + l('M52 72l4 4 4-4 4 4 4-4M54 83l3 4 3-4 3 4 3-4', 1.8)
      + k(47, 46, 12, '#fff') + k(73, 46, 12, '#fff') + oko(48, 46, 5) + oko(72, 46, 5) + p('M60 50L54 57L60 66L66 57Z', ZLTA) + rura('M6 104H114', 5, HNEDA) + (list ? p('M94 99C92 86 100 76 115 76C116 90 108 99 94 99Z', ZELENA) : '') + l('M50 99v6M55 99v6M65 99v6M70 99v6', 4, ZLTA),
  },
  { // 18 ježko
    meno: ['ježko', 'ježek', 'hedgehog'], smer: true,
    casti: [C(['jablko', 'jablko', 'apple'], 379), C(['list vzadu', 'list vzadu', 'back leaf'], 289), C(['list vpredu', 'list vpředu', 'front leaf'], 291), C(['predná laba', 'přední tlapka', 'front paw'], 183)],
    kresba: ([jablko, list, list2, laba]) => (jablko ? k(70, 20, 13, CERVENA) + l('M70 8q0-4 5-5', 3) : '') + (list ? p('M94 44C92 28 104 18 118 18C119 34 110 46 94 44Z', ZELENA) : '') + (list2 ? p('M47 48C32 48 22 38 20 24C36 22 48 32 47 48Z', ZELENA) : '')
      + rura('M90 100V110', 8, '#C9A37A') + rura(laba ? 'M42 98L25 110' : 'M44 100V110', 8, '#C9A37A')
      + p('M36 96L24 88L35 81L25 70L38 67L32 53L47 54L47 38L59 45L64 29L74 41L84 30L89 45L102 39L101 54L114 56L106 67L118 76L107 82L114 93L102 98Z', '#7A5A40')
      + p('M48 64C30 66 15 80 5 93C8 101 24 104 44 103H94C104 102 104 96 98 95H56C60 82 58 70 48 64Z', '#E8CBA2') + k(6, 94, 4.6, O) + oko(29, 83) + l('M14 98q6 3 12-1', 1.8),
  },
  { // 19 korytnačka
    meno: ['korytnačka', 'želva', 'turtle'], smer: true,
    casti: [C(['hlava', 'hlava', 'head'], 502), C(['predná noha', 'přední noha', 'front leg'], 270), C(['pancier', 'krunýř', 'shell'], 530), C(['chvost', 'ocas', 'tail'], 105)],
    kresba: ([hlava, noha, slimak, chvost]) => (chvost ? '' : p('M102 80L119 99L98 102Z', ZELENA)) + rura('M90 88V106', 13, ZELENA) + rura(noha ? 'M44 88L26 103' : 'M42 88V106', 13, ZELENA)
      + (hlava ? rura('M36 82C28 82 22 80 18 78', 12, ZELENA) + e(14, 76, 12, 10, ZELENA) + oko(11, 73) : rura('M38 86C28 84 21 74 19 62', 11, ZELENA) + e(15, 53, 13, 10.5, ZELENA) + oko(11, 50))
      + (slimak ? p('M46 52C56 54 78 54 84 46C88 42 86 36 90 32L86 28C80 34 78 42 72 44H46Z', '#E3C49A') + k(62, 35, 12, '#C96F4A') + l('M62 35m-5 0a5 5 0 1 1 5 5M90 31l4-6M87 29l-1-7', 2.6) : '')
      + p('M24 86C26 36 106 36 108 86Z', '#8AA552') + l('M50 54L44 84M82 54L88 84M50 54H82M36 66L46 74M96 66L86 74') + r(20, 80, 92, 12, '#A9C06F', 6),
  },
  { // 20 bicykel
    meno: ['bicykel', 'kolo', 'bicycle'], smer: true,
    casti: [C(['košík', 'košík', 'basket'], 298), C(['debnička', 'bedýnka', 'box'], 309), C(['riadidlá', 'řídítka', 'handlebars'], 199), C(['vlajka', 'vlajka', 'flag'], 162)],
    kresba: ([kosik, debnicka, riadidla, vlajka]) => `<g fill="none" stroke-width="5.4"><circle cx="26" cy="90" r="20"/><circle cx="94" cy="90" r="20"/></g>` + (vlajka ? l('M112 66V16', 3) + p('M112 15L92 21L112 28Z', ZLTA) : '') + (debnicka ? r(84, 42, 27, 19, '#C58A54', 2) + l('M84 51.5H111') : '') + l('M76 64H112', 4)
      + rura('M62 90H94L76 56', 3, CERVENA) + rura('M62 90L40 56H76', 3, CERVENA) + rura('M62 90L79 44', 3, CERVENA) + rura('M26 90L41 46', 3, CERVENA) + rura(riadidla ? 'M41 46L37 33H24C14 33 14 47 24 47' : 'M41 46L36 30H52', 3, SIVA)
      + (kosik ? p('M3 46H31L27 65H8Z', '#C58A54') + l('M10 52H26M12 58H25', 1.8) : '') + p('M66 42C66 36 88 34 92 39C93 44 86 46 80 46C74 46 67 47 66 42Z', O) + k(62, 90, 6, SIVA) + l('M62 90l7 12h-6', 3.4),
  },
  { // 21 budík
    meno: ['budík', 'budík', 'alarm clock'], smer: false,
    casti: [C(['zvončeky', 'zvonky', 'bells'], 655), C(['držadlo', 'držadlo', 'handle'], 262), C(['kľúčik', 'klíček', 'winding key'], 159), C(['nožičky', 'nožičky', 'feet'], 276)],
    kresba: ([zvonceky, drzadlo, klucik, nozicky]) => (nozicky ? '' : rura('M36 96L24 111', 6, SIVA) + rura('M84 96L96 111', 6, SIVA)) + (drzadlo ? '' : rura('M46 30C44 4 76 4 74 30', 4, SIVA)) + (zvonceky ? '' : p('M14 46C8 24 30 10 47 24Z', ZLTA) + p('M106 46C112 24 90 10 73 24Z', ZLTA))
      + (klucik ? rura('M98 68H108', 4, SIVA) + e(112, 68, 5, 9, SIVA) : '') + k(60, 68, 38, CERVENA) + k(60, 68, 28, '#fff') + l('M60 68V50M60 68L72 76', 4) + k(60, 68, 3, O) + l('M60 44v3M60 89v3M36 68h3M81 68h3'),
  },
  { // 22 veverička
    meno: ['veverička', 'veverka', 'squirrel'], smer: true,
    casti: [C(['chvost', 'ocas', 'tail'], 1234), C(['oriešok', 'oříšek', 'nut'], 227), C(['uši', 'uši', 'ears'], 99), C(['zadná laba', 'zadní tlapka', 'hind foot'], 81)],
    kresba: ([chvost, orech, ucho, laba]) => p(chvost ? 'M72 110C96 117 118 108 118 82C118 62 100 54 90 66C97 70 97 82 86 86C78 90 72 94 68 98Z' : 'M76 110C102 110 116 92 110 68C106 50 114 38 106 24C95 7 70 16 74 38C76 50 88 56 86 72C84 86 74 92 68 98Z', '#B65F33')
      + p('M44 52C34 64 32 92 42 110H82C92 92 86 66 64 50Z', '#CF7B49') + p('M42 64C38 78 38 94 44 110H58C60 92 56 74 48 62Z', KREM) + (laba ? rura('M66 106H56', 7, '#CF7B49') : rura('M66 106H32', 7, '#CF7B49')) + l('M80 100C84 84 74 76 62 82')
      + (orech ? p('M10 62C8 78 28 80 28 62Z', '#D9A45B') + p('M7 62C8 52 30 52 31 62Z', HNEDA) : '') + rura('M52 70C44 76 36 74 29 68', 6, '#CF7B49')
      + (ucho ? e(43, 21, 5.5, 6.5, '#B65F33', -10) + e(54, 23, 7, 8, '#CF7B49', 15) : p('M38 24C36 17 38 11 42 7C46 11 48 16 48 23Z', '#B65F33') + p('M47 26C46 18 49 11 55 5C59 11 61 18 59 28Z', '#CF7B49')) + p('M28 26C36 18 58 20 62 36C64 50 52 56 40 54C28 54 16 50 15 44C15 38 22 30 28 26Z', '#CF7B49') + k(16, 43, 3.4, O) + oko(38, 35, 3.2) + l('M20 49q5 2 9 0', 1.8),
  },
  { // 23 mlynček na kávu
    meno: ['mlynček na kávu', 'mlýnek na kávu', 'coffee grinder'], smer: true,
    casti: [C(['kľuka', 'klika', 'crank'], 770), C(['zásuvka', 'zásuvka', 'drawer'], 160), C(['nožičky', 'nožičky', 'feet'], 148), C(['koniec kľuky', 'konec kliky', 'end of the crank'], 117)],
    kresba: ([kluka, zasuvka, nozicky, gombik]) => { const x = kluka ? 18 : 102; return r(zasuvka ? 6 : 19, 80, 26, 17, '#C58A54', 1) + k(zasuvka ? 5 : 18, 88.5, 3.6, ZLTA) + (nozicky ? k(34, 109, 7, O) + k(86, 109, 7, O) : '') + l('M60 48V30', 5) + rura(`M60 30H${x}`, 4, SIVA) + (gombik ? r(x - 5, 4, 10, 26, HNEDA, 4) : k(x, 20, 10, HNEDA))
      + p('M34 62C36 42 84 42 86 62Z', SIVA) + r(24, 60, 72, 46, HNEDA, 2) + r(18, 98, 84, 9, '#7A4E2A', 2) + e(60, 82, 19, 12, '#E8D3AE') + e(60, 82, 9, 6, '#6E4526', -25) + l('M52.5 85.5Q59 84 60 82T67.5 78.5', 1.8, '#E8D3AE'); },
  },
  { // 24 traktor
    meno: ['traktor', 'traktor', 'tractor'], smer: true,
    casti: [C(['kabína', 'kabina', 'cab'], 1276), C(['výfuk', 'výfuk', 'exhaust pipe'], 211), C(['svetlo', 'světlo', 'front light'], 93), C(['hák vzadu', 'hák vzadu', 'rear hook'], 85)],
    kresba: ([kabina, vyfuk, svetlo, hak]) => (hak ? '' : l('M104 86H115V72', 7)) + (vyfuk ? '' : rura('M34 56V28L27 22', 4, '#3A3346')) + (svetlo ? k(9, 64, 7.6, ZLTA) : '')
      + (kabina ? rura('M62 62L56 42', 4, '#3A3346') + l('M48 42H64', 5) + rura('M80 66H98V46', 5, '#3A3346') : p('M58 62V20H98V66', '#DCEFF9') + r(52, 12, 52, 9, CERVENA, 3) + l('M78 21V62', 3.4))
      + p('M12 56H60L68 64H104V90H12Z', CERVENA) + l('M18 66H44M18 74H44', 3) + k(28, 97, 14, '#3A3346') + k(28, 97, 6, ZLTA) + k(84, 86, 25, '#3A3346') + k(84, 86, 12, ZLTA),
  },
];

/** Celá kresba v danej podobe (bity = ktoré časti sú v druhej podobe). Tieň je tá istá kresba, čierna je cez css. */
export const silueta = (i, bity, trieda = 'tn-svg') => `<svg class="t-svg ${trieda}" viewBox="-2 -2 124 124" aria-hidden="true"><g stroke="${O}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${SILUETY[i].kresba(SILUETY[i].casti.map((_, b) => (bity >> b) & 1))}</g></svg>`;
export const platnaSilueta = (i) => Number.isInteger(i) && i >= 0 && i < SILUETY.length;
