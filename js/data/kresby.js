// Vlastné kresby na vyfarbovanie (2026-12-24). Každá časť má obrys a miesto pre číslo.
// `pod` = čiary pod časťami (nesmú ísť cez čísla), `navyse` = ozdoby navrchu.
// Do detailu výsledku ide iba číslo obrázka a farby častí: poradie obrázkov nemeniť, iba dopĺňať.

const kruh = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const cast = (d, x, y) => ({ d, x, y });
const TMAVA = '#2B1F33';
const ciara = (d, sirka = 3) => `<path d="${d}" fill="none" stroke="${TMAVA}" stroke-width="${sirka}" stroke-linecap="round"/>`;

const KRIDLA = [
  cast('M141 104 C112 30 20 12 16 70 C14 116 88 132 141 118 Z', 100, 80),
  cast('M159 104 C188 30 280 12 284 70 C286 116 212 132 159 118 Z', 200, 80),
  cast('M141 126 C90 122 38 146 50 188 C64 230 128 200 141 152 Z', 116, 160),
  cast('M159 126 C210 122 262 146 250 188 C236 230 172 200 159 152 Z', 184, 160),
];
const TELO = `<ellipse cx="150" cy="126" rx="10" ry="64" fill="${TMAVA}"/>${ciara('M147 64 C136 36 124 24 110 20 M153 64 C164 36 176 24 190 20')}`;

export const KRESBY = [
  { // 0: motýľ (krídla a dve bodky)
    w: 300, h: 230, navyse: TELO,
    casti: [...KRIDLA, cast(kruh(62, 70, 21), 62, 70), cast(kruh(238, 70, 21), 238, 70)],
  },
  { // 1: ryba
    w: 300, h: 220, navyse: `<circle cx="70" cy="98" r="6" fill="${TMAVA}"/>${ciara('M47 124 Q53 131 61 130')}`,
    casti: [
      cast('M40 110 C52 82 72 64 98 56 L98 164 C72 156 52 138 40 110 Z', 82, 126),
      cast('M98 56 C118 49 138 49 160 54 L160 166 C138 171 118 171 98 164 Z', 128, 110),
      cast('M160 54 C190 62 214 82 232 110 C214 138 190 158 160 166 Z', 188, 110),
      cast('M226 110 L288 58 Q266 110 288 162 Z', 263, 110),
      cast('M98 56 Q128 -26 182 59 Q136 46 98 56 Z', 132, 37),
      cast('M104 165 Q132 244 172 165 Q136 174 104 165 Z', 135, 186),
      cast(kruh(34, 50, 19), 34, 50),
      cast(kruh(68, 22, 17), 68, 22),
    ],
  },
  { // 2: loďka
    w: 300, h: 262, navyse: ciara('M144 6 V162', 4),
    casti: [
      cast(kruh(252, 48, 32), 252, 48),
      cast('M28 76 C14 54 40 36 56 48 C64 24 104 24 108 50 C130 46 140 74 118 82 Z', 72, 62),
      cast('M138 30 L138 150 L58 150 Z', 110, 116),
      cast('M150 56 L150 150 L226 150 Z', 176, 118),
      cast('M147 6 L206 20 L147 38 Z', 166, 21),
      cast('M46 160 L254 160 L222 196 L78 196 Z', 150, 178),
      cast('M0 204 Q37 188 75 204 T150 204 T225 204 T300 204 L300 232 Q262 244 225 232 T150 232 T75 232 T0 232 Z', 37, 211),
      cast('M0 234 Q37 246 75 234 T150 234 T225 234 T300 234 L300 262 L0 262 Z', 262, 245),
    ],
  },
  { // 3: motýľ so štyrmi bodkami
    w: 300, h: 230, navyse: TELO,
    casti: [...KRIDLA, cast(kruh(62, 70, 21), 62, 70), cast(kruh(238, 70, 21), 238, 70), cast(kruh(88, 178, 18), 88, 178), cast(kruh(212, 178, 18), 212, 178)],
  },
  { // 4: kvet v kvetináči
    w: 300, h: 270, pod: ciara('M150 150 C148 180 150 200 150 216', 7),
    casti: [
      ...[0, 60, 120, 180, 240, 300].map((uhol) => {
        const a = (uhol - 90) * Math.PI / 180;
        const x = 150 + Math.cos(a) * 54, y = 92 + Math.sin(a) * 54;
        return cast(kruh(Math.round(x), Math.round(y), 30), Math.round(150 + Math.cos(a) * 64), Math.round(92 + Math.sin(a) * 64));
      }),
      cast(kruh(150, 92, 32), 150, 92),
      cast('M148 200 C110 196 84 172 82 148 C116 148 144 170 148 200 Z', 112, 174),
      cast('M152 200 C190 196 216 172 218 148 C184 148 156 170 152 200 Z', 188, 174),
      cast('M104 216 L196 216 L182 264 L118 264 Z', 150, 240),
    ],
  },
  { // 5: dom so stromom
    w: 300, h: 240, navyse: ciara('M2 222 H298', 3) + '<circle cx="138" cy="186" r="3.5" fill="#2B1F33"/>',
    casti: [
      cast(kruh(258, 42, 30), 258, 42),
      cast('M168 54 H196 V104 H168 Z', 182, 70),
      cast('M36 112 L130 36 L224 112 Z', 130, 86),
      cast('M54 112 H206 V220 H54 Z', 130, 130),
      cast('M112 156 H148 V220 H112 Z', 130, 178),
      cast('M66 136 H104 V174 H66 Z', 85, 155),
      cast('M156 136 H194 V174 H156 Z', 175, 155),
      cast(kruh(256, 128, 36), 256, 128),
      cast('M244 164 H268 V220 H244 Z', 256, 192),
      cast('M0 224 H300 V240 H0 Z', 40, 232),
    ],
  },
  { // 6: balóny (veľké časti na príklady)
    w: 300, h: 262, pod: ciara('M60 98 Q96 190 150 250 M150 88 Q128 170 150 250 M240 98 Q196 196 150 250 M76 184 Q108 224 150 250 M164 178 L150 250 M242 186 Q200 232 150 250', 2),
    casti: [[60, 60], [150, 50], [240, 60], [76, 145], [164, 140], [242, 147]].map(([x, y]) => cast(kruh(x, y, 39), x, y)),
  },
  { // 7: veľký kvet (veľké časti na príklady)
    w: 300, h: 262, pod: ciara('M150 196 V260', 7),
    casti: [
      ...[0, 60, 120, 180, 240, 300].map((uhol) => {
        const a = (uhol - 90) * Math.PI / 180;
        return cast(kruh(Math.round(150 + Math.cos(a) * 76), Math.round(122 + Math.sin(a) * 76), 40), Math.round(150 + Math.cos(a) * 86), Math.round(122 + Math.sin(a) * 86));
      }),
      cast(kruh(150, 122, 40), 150, 122),
    ],
  },
];
