// Typ úlohy: Čo k sebe patrí. Ťukne sa vec vľavo a potom jej dvojica vpravo (alebo naopak). Každá strana má vlastnú farbu, číslo a nadpis
// a zvýraznená je tá, na ktorú sa má ťuknúť teraz (testovanie 27. 12.: strany treba oddeliť na prvý pohľad).
// Nedá sa pokaziť: nesprávna dvojica sa len nespojí, po dvoch omyloch pri tej istej veci sa správna zvýrazní.
//
// Úrovne (dvojíc): 1 3 obrázky  2 4 obrázky  3 5 obrázkov  4 5 obrázkov (menej jasné)  5 5 slov z domácnosti
//   6 6 slov z domácnosti  7 6 remesiel  8 6 remesiel + 1 slovo navyše  9 6 remesiel + 2 navyše
//   10 6 menej známych remesiel + 2 navyše
import { jazyk } from '../memo-ui.js';
import { karta, celePole } from '../karta.js';
import { priTuknuti } from '../klavesnica.js';

// Dvojice (poradie nemeniť, ide do náhľadu). Obrázky: [ľavý, pravý, sk ľavý, sk pravý, cs ľavý, cs pravý, en ľavý, en pravý]
const O = (a, b, sa, sb, ca, cb, ea, eb) => ({ e: [a, b], sk: [sa, sb], cs: [ca, cb], en: [ea, eb] });
const S = (sa, sb, ca, cb, ea, eb) => ({ sk: [sa, sb], cs: [ca, cb], en: [ea, eb] });
export const DVOJICE_T = [
  // 0–7: jasné obrázky
  O('🔑', '🔒', 'kľúč', 'zámok', 'klíč', 'zámek', 'key', 'lock'),
  O('☂️', '🌧️', 'dáždnik', 'dážď', 'deštník', 'déšť', 'umbrella', 'rain'),
  O('✉️', '📮', 'list', 'schránka', 'dopis', 'schránka', 'letter', 'postbox'),
  O('🐝', '🍯', 'včela', 'med', 'včela', 'med', 'bee', 'honey'),
  O('🐄', '🥛', 'krava', 'mlieko', 'kráva', 'mléko', 'cow', 'milk'),
  O('🐔', '🥚', 'sliepka', 'vajce', 'slepice', 'vejce', 'hen', 'egg'),
  O('🐶', '🦴', 'pes', 'kosť', 'pes', 'kost', 'dog', 'bone'),
  O('🐭', '🧀', 'myš', 'syr', 'myš', 'sýr', 'mouse', 'cheese'),
  // 8–13: obrázky, kde treba chvíľu premýšľať
  O('🐑', '🧶', 'ovca', 'vlna', 'ovce', 'vlna', 'sheep', 'wool'),
  O('👓', '👀', 'okuliare', 'oči', 'brýle', 'oči', 'glasses', 'eyes'),
  O('🚗', '⛽', 'auto', 'benzín', 'auto', 'benzín', 'car', 'petrol'),
  O('🎣', '🐟', 'udica', 'ryba', 'udice', 'ryba', 'fishing rod', 'fish'),
  O('🌱', '🌷', 'semienko', 'kvet', 'semínko', 'květina', 'seed', 'flower'),
  O('🖌️', '🎨', 'štetec', 'farby', 'štětec', 'barvy', 'brush', 'paints'),
  // 14–25: slová z domácnosti
  S('hrniec', 'pokrievka', 'hrnec', 'poklička', 'pot', 'lid'),
  S('šálka', 'podšálka', 'šálek', 'podšálek', 'cup', 'saucer'),
  S('metla', 'lopatka', 'koště', 'lopatka', 'broom', 'dustpan'),
  S('chlieb', 'maslo', 'chléb', 'máslo', 'bread', 'butter'),
  S('zubná kefka', 'pasta', 'zubní kartáček', 'pasta', 'toothbrush', 'toothpaste'),
  S('niť', 'ihla', 'nit', 'jehla', 'thread', 'needle'),
  S('kvety', 'váza', 'květiny', 'váza', 'flowers', 'vase'),
  S('topánka', 'šnúrka', 'bota', 'tkanička', 'shoe', 'lace'),
  S('dvere', 'kľučka', 'dveře', 'klika', 'door', 'handle'),
  S('okno', 'záclona', 'okno', 'záclona', 'window', 'curtain'),
  S('posteľ', 'paplón', 'postel', 'peřina', 'bed', 'duvet'),
  S('pero', 'atrament', 'pero', 'inkoust', 'pen', 'ink'),
  // 26–37: remeslá a čo k nim patrí
  S('kováč', 'nákova', 'kovář', 'kovadlina', 'blacksmith', 'anvil'),
  S('stolár', 'hoblík', 'truhlář', 'hoblík', 'carpenter', 'plane'),
  S('krajčír', 'ihla a niť', 'krejčí', 'jehla a nit', 'tailor', 'needle and thread'),
  S('pekár', 'múka', 'pekař', 'mouka', 'baker', 'flour'),
  S('rybár', 'sieť', 'rybář', 'síť', 'fisherman', 'net'),
  S('záhradník', 'hrable', 'zahradník', 'hrábě', 'gardener', 'rake'),
  S('maliar', 'paleta', 'malíř', 'paleta', 'painter', 'palette'),
  S('murár', 'malta', 'zedník', 'malta', 'bricklayer', 'mortar'),
  S('drevorubač', 'sekera', 'dřevorubec', 'sekera', 'lumberjack', 'axe'),
  S('včelár', 'úľ', 'včelař', 'úl', 'beekeeper', 'hive'),
  S('holič', 'britva', 'holič', 'břitva', 'barber', 'razor'),
  S('lekár', 'fonendoskop', 'lékař', 'fonendoskop', 'doctor', 'stethoscope'),
  // 38–47: menej bežné remeslá
  S('hrnčiar', 'hlina', 'hrnčíř', 'hlína', 'potter', 'clay'),
  S('sklár', 'dlhá píšťala', 'sklář', 'dlouhá píšťala', 'glassmaker', 'long blowpipe'),
  S('obuvník', 'kopyto', 'švec', 'kopyto', 'cobbler', 'last'),
  S('debnár', 'sud', 'bednář', 'sud', 'cooper', 'barrel'),
  S('košikár', 'vŕbové prútie', 'košíkář', 'vrbové proutí', 'basket maker', 'willow rods'),
  S('čipkárka', 'drevené paličky', 'krajkářka', 'dřevěné paličky', 'lacemaker', 'wooden bobbins'),
  S('tkáč', 'člnok', 'tkadlec', 'člunek', 'weaver', 'shuttle'),
  S('hodinár', 'ozubené kolieska', 'hodinář', 'ozubená kolečka', 'clockmaker', 'cogwheels'),
  S('drotár', 'deravý hrniec', 'dráteník', 'děravý hrnec', 'tinker', 'leaky pot'),
  S('klampiar', 'odkvap', 'klempíř', 'okap', 'tinsmith', 'gutter'),
];

const rozsah = (od, po) => Array.from({ length: po - od + 1 }, (_, i) => od + i);
// [dvojice na výber, počet dvojíc, slová navyše vpravo]
export const UROVNE = [
  [rozsah(0, 7), 3, 0], [rozsah(0, 7), 4, 0], [rozsah(0, 7), 5, 0], [rozsah(3, 13), 5, 0], [rozsah(14, 25), 5, 0],
  [rozsah(14, 25), 6, 0], [rozsah(26, 37), 6, 0], [rozsah(26, 37), 6, 1], [rozsah(26, 37), 6, 2], [rozsah(38, 47), 6, 2],
];
// Dvojice, ktoré by sa mohli pomiešať (včela – kvet, hrnčiar – deravý hrniec), sa nestretnú.
const NESPOLU = [[3, 12], [38, 46]];

const T = {
  sk: { popis: 'Nájdi, čo k sebe patrí.', ako: 'Ťukni vľavo a potom vpravo.', navyse: 'Niečo vpravo nepatrí k ničomu.', nadpis: ['Vyber jedno', 'Nájdi pár'],
    nap: 'Začni tým, čo vieš naisto.', vys: 'Všetky dvojice sedia.', bezChyby: 'bez chyby', chyby: 'omylov: {n}' },
  cs: { popis: 'Najdi, co k sobě patří.', ako: 'Ťukni vlevo a potom vpravo.', navyse: 'Něco vpravo nepatří k ničemu.', nadpis: ['Vyber jedno', 'Najdi pár'],
    nap: 'Začni tím, co víš určitě.', vys: 'Všechny dvojice sedí.', bezChyby: 'bez chyby', chyby: 'omylů: {n}' },
  en: { popis: 'Find the pairs that belong together.', ako: 'Tap on the left, then on the right.', navyse: 'Something on the right has no partner.', nadpis: ['Pick one', 'Find its pair'],
    nap: 'Start with the ones you are sure of.', vys: 'All the pairs match.', bezChyby: 'no mistakes', chyby: 'slips: {n}' },
};

const strana = (d, s, j, meno = true) => (d.e
  ? `<span class="t-emoji" role="img" aria-label="${d[j][s]}">${d.e[s]}</span>${meno ? `<span class="dv-meno">${d[j][s]}</span>` : ''}`
  : `<span class="dv-slovo">${d[j][s]}</span>`);

export default {
  id: 'dvojice',
  nazov: 'Čo k sebe patrí',
  urovne: 10,

  vytvor(rng, uroven, kontext) {
    const u = Math.min(10, Math.max(1, uroven));
    const j = jazyk(kontext);
    const t = T[j];
    const [zdroj, n, navyse] = UROVNE[u - 1];
    const vyber = rng.zamiesaj(zdroj).filter((d, i, pole) => !NESPOLU.some((p) => p.includes(d) && pole.slice(0, i).some((x) => x !== d && p.includes(x))));
    const lave = vyber.slice(0, n);
    const prave = rng.zamiesaj([...lave, ...vyber.slice(n, n + navyse)]);
    return {
      zadanie: `${t.popis} ${navyse ? t.navyse : t.ako}`, // kde je niečo navyše, tam už človek vie, ako sa spája, a pripomenú to aj nadpisy
      odpoved: lave.join(','),
      odpovedText: '',
      napoveda: t.nap,
      vysvetlenie: t.vys,
      data: { lave, prave, j },
    };
  },

  vysledok(vstup) { return vstup[0] <= 1 ? 'prvy' : 'druhy'; },

  zobraz(kontajner, uloha, priOdpovedi) {
    const { lave, prave, j } = uloha.data;
    const t = T[j];
    const obrazky = Boolean(DVOJICE_T[lave[0]].e);
    const stlpec = (zoznam, s) => `<div class="dv-strana" data-s="${s}"><p class="dv-nadpis t-priebezne"><b>${s + 1}</b><span>${t.nadpis[s]}</span></p>
        <div class="dv-stlpec">${zoznam.map((d) => `<button type="button" class="dv-b" data-s="${s}" data-d="${d}" aria-pressed="false">${strana(DVOJICE_T[d], s, j)}</button>`).join('')}</div></div>`;
    // telefón a osem možností vpravo: veta na konci príde na miesto zadania, riadky tak môžu byť vyššie
    const hore = prave.length > 5 && matchMedia('(max-width: 600px)').matches;
    const k = karta(kontajner, {
      popis: uloha.zadanie, trieda: `t-dv${obrazky ? '' : ' dv-slova'}`, veta: hore ? 'inde' : '',
      html: `<div class="dv${prave.length > 5 ? ' dv-vela' : ''}" data-caka="0" style="--r:${prave.length}">${stlpec(lave, 0)}${stlpec(prave, 1)}</div>`,
    });
    const tl = k.$$('.dv-b');
    let vybrany = null, omylov = 0, spojene = 0, zamknute = false;
    const omylyNa = new Map();
    const teraz = (s) => { k.$('.dv').dataset.caka = s; }; // na ktorú stranu sa má ťuknúť
    const odznac = () => tl.forEach((b) => { b.classList.remove('dv-vybrany'); if (!b.disabled) b.setAttribute('aria-pressed', 'false'); });
    priTuknuti(k.$('.dv'), '.dv-b', (e) => {
      const b = e.target.closest('.dv-b');
      if (!b || zamknute || b.disabled) return;
      if (!vybrany || vybrany.dataset.s === b.dataset.s) { // prvý ťuk alebo zmena výberu na tej istej strane
        odznac();
        vybrany = b; b.classList.add('dv-vybrany'); b.setAttribute('aria-pressed', 'true');
        teraz(b.dataset.s === '0' ? 1 : 0);
        return;
      }
      const [lavy, pravy] = b.dataset.s === '0' ? [b, vybrany] : [vybrany, b];
      if (lavy.dataset.d !== pravy.dataset.d) {
        omylov++;
        const m = (omylyNa.get(lavy.dataset.d) || 0) + 1;
        omylyNa.set(lavy.dataset.d, m);
        b.classList.add('dv-zle');
        setTimeout(() => b.classList.remove('dv-zle'), 600);
        if (m >= 2) tl.find((x) => x.dataset.s === '1' && x.dataset.d === lavy.dataset.d)?.classList.add('dv-rada');
        odznac(); vybrany = null; teraz(0);
        return;
      }
      spojene++;
      [lavy, pravy].forEach((x) => {
        x.classList.remove('dv-vybrany', 'dv-rada');
        x.classList.add('dv-spojene');
        x.disabled = true;
        x.insertAdjacentHTML('beforeend', `<b class="dv-cislo">${spojene}</b>`);
      });
      vybrany = null; teraz(0);
      if (spojene === lave.length) { zamknute = true; teraz(''); tl.forEach((x) => { x.disabled = true; }); priOdpovedi([omylov]); }
    });
    const sprava = (druh, veta) => { if (hore) k.vetaNamiesto(k.popis); k.sprava(druh, `<strong>${veta}</strong><br>${uloha.vysvetlenie}`); };
    return {
      napoveda(veta, text) { k.rada(veta, text); },
      spravne(veta) { sprava('spravne', veta); },
      ukazOdpoved() { sprava('ukazana', ''); },
    };
  },

  popisOdpovede: (vstup, uloha) => (Number(vstup[0]) ? T[uloha.data.j].chyby.replace('{n}', vstup[0]) : T[uloha.data.j].bezChyby),
  popisSpravnej: () => '',
  obrazok: (uloha) => ({ d: uloha.data.lave, j: uloha.data.j }),
  nahlad(x) {
    if (!celePole(x.d, 0, DVOJICE_T.length - 1, 8) || !x.d.length) return '';
    const j = Object.hasOwn(T, x.j) ? x.j : 'sk';
    return `<div class="nh-dv">${x.d.map((d) => `<span class="nh-par">${strana(DVOJICE_T[d], 0, j, false)}<i>–</i>${strana(DVOJICE_T[d], 1, j, false)}</span>`).join('')}</div>`;
  },
};
