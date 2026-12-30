// Voľne zamotané čiary (typ `obkresli` od 4. úrovne): idú všetkými smermi, robia slučky a niektoré sa končia naslepo.
// Čiara rastie po krokoch a každý kus sa hneď skontroluje, aby sa dala sledovať okom aj prstom:
//   kríženie nie je pod ostrým uhlom, dve čiary nejdú tesne vedľa seba, kríženia nie sú na kope a žiadna čiara nejde popri cudzom konci.
// Počíta sa iba so sčítaním, násobením a odmocninou (v každom prehliadači rovnaké), aby rovnaký deň dal všade rovnaký obrázok.

/** Plocha v jednotkách; na šírku aj na výšku sa natiahne podľa miesta (na telefóne asi 2 px na jednotku). */
export const SIRKA = 160, VYSKA = 100;
const BLIZKO = 7, UHOL = 0.77, OD_SEBA = 11, OD_KONCA = 13, VOLNY = 11, KRAJ = 9; // UHOL = sínus najmenšieho uhla kríženia (50°)
const COS = [1, .966, .866, .707, .5, .259, 0, -.259, -.5, -.707, -.866, -.966, -1, -.966, -.866, -.707, -.5, -.259, 0, .259, .5, .707, .866, .966];
const smer = (h) => { const i = ((h % 24) + 24) % 24; return [COS[i], COS[(i + 18) % 24]]; }; // po 15°: 0 = doprava, 6 = dole
const BLOK = 8;

// Čiara je hladká krivka cez stredy úsekov medzi bodmi. Na výpočty sa z nej berú vzorky každé asi 3 jednotky: X, Y, L (dĺžka od začiatku).
// O = obdĺžnik okolo každých ôsmich vzoriek (o 8 väčší): ďaleké kusy sa potom preskočia naraz. Po kroku späť môže byť väčší, nikdy menší.
const prazdna = () => ({ X: [], Y: [], L: [], O: [], n: 0 });
function pridaj(w, x, y) {
  const n = w.n, dx = n ? x - w.X[n - 1] : 0, dy = n ? y - w.Y[n - 1] : 0, q = Math.floor(n / BLOK) * 4, o = w.O;
  w.X[n] = x; w.Y[n] = y; w.L[n] = n ? w.L[n - 1] + Math.sqrt(dx * dx + dy * dy) : 0; w.n = n + 1;
  if (n % BLOK === 0) { o[q] = x - 8; o[q + 1] = x + 8; o[q + 2] = y - 8; o[q + 3] = y + 8; return; }
  if (x - 8 < o[q]) o[q] = x - 8;
  if (x + 8 > o[q + 1]) o[q + 1] = x + 8;
  if (y - 8 < o[q + 2]) o[q + 2] = y - 8;
  if (y + 8 > o[q + 3]) o[q + 3] = y + 8;
}
function kus(w, px, py, x1, y1) {
  const x0 = w.X[w.n - 1], y0 = w.Y[w.n - 1], a = px - x0, b = py - y0, c = px - x1, d = py - y1;
  const n = Math.max(3, Math.ceil((Math.sqrt(a * a + b * b) + Math.sqrt(c * c + d * d)) / 3.2));
  for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; pridaj(w, u * u * x0 + 2 * u * t * px + t * t * x1, u * u * y0 + 2 * u * t * py + t * t * y1); }
}
/** Úseky krivky: [riadiaci bod, koniec]. */
const useky = (b) => b.slice(1, -1).map((p, i) => [p, i === b.length - 3 ? b[i + 2] : [(p[0] + b[i + 2][0]) / 2, (p[1] + b[i + 2][1]) / 2]]);
function vzorky(b) {
  const w = prazdna();
  pridaj(w, ...b[0]);
  for (const [p, k] of useky(b)) kus(w, p[0], p[1], k[0], k[1]);
  return w;
}
/** Kríženia čiary A (od vzorky „od“) s čiarou B, aj samej so sebou. null = niekde by sa nedalo rozoznať, kadiaľ čiara pokračuje.
 *  Posledných „caka“ jednotiek sa posúdi až s ďalším kusom (čiara sa tam možno práve chystá prekrížiť). */
function krizenia(A, B, od = 0, caka = 0, doterajsie = []) {
  const ta = A === B, von = [], blizke = [], { X, Y, L } = B, prvy = Math.max(0, od - 1);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; // obdĺžnik okolo nového kusu: kusy čiary B mimo neho netreba prechádzať
  for (let i = prvy; i < A.n - 1; i++) { if (A.X[i] < x0) x0 = A.X[i]; if (A.X[i] > x1) x1 = A.X[i]; if (A.Y[i] < y0) y0 = A.Y[i]; if (A.Y[i] > y1) y1 = A.Y[i]; }
  for (let z = 0, q = 0; z < B.n - 1; z += BLOK, q += 4) {
    const bx0 = B.O[q], bx1 = B.O[q + 1], by0 = B.O[q + 2], by1 = B.O[q + 3];
    if (x1 < bx0 || x0 > bx1 || y1 < by0 || y0 > by1) continue;
    for (let i = prvy; i < A.n - 1; i++) {
      const ax = A.X[i], ay = A.Y[i];
      if (ax < bx0 || ax > bx1 || ay < by0 || ay > by1) continue;
      const ux = A.X[i + 1] - ax, uy = A.Y[i + 1] - ay, po = Math.min(z + BLOK, ta ? i - 1 : B.n - 1);
      for (let j = z; j < po; j++) {
        const dx = X[j] - ax, dy = Y[j] - ay;
        if (dx > 8 || dx < -8 || dy > 8 || dy < -8) continue;
        if (ta && A.L[i] - L[j] < 17) break;
        if (dx * dx + dy * dy < BLIZKO * BLIZKO) blizke.push(i, j);
        const vx = X[j + 1] - X[j], vy = Y[j + 1] - Y[j], k = ux * vy - uy * vx;
        if (!k) continue;
        const t = (dx * vy - dy * vx) / k, s = (dx * uy - dy * ux) / k;
        if (t < 0 || t >= 1 || s < 0 || s >= 1) continue;
        if (Math.abs(k) < UHOL * Math.sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy))) return null;
        von.push({ x: ax + t * ux, y: ay + t * uy, i, j, t, s });
      }
    }
  }
  const vsetky = von.concat(doterajsie), koniec = A.L[A.n - 1] - caka;
  for (let q = 0; q < blizke.length; q += 2) { // tesne pri sebe smú byť iba pri vlastnom krížení
    const i = blizke[q], j = blizke[q + 1];
    if (A.L[i] <= koniec && !vsetky.some((c) => { const a = c.x - A.X[i], b = c.y - A.Y[i], d = c.x - B.X[j], e = c.y - B.Y[j]; return a * a + b * b < 100 && d * d + e * e < 100; })) return null;
  }
  return von;
}
const pri = (A, od, po, x, y, r) => { for (let i = od; i < po; i++) { const a = A.X[i] - x, b = A.Y[i] - y; if (a * a + b * b < r * r) return true; } return false; };
const vzdialene = (c, d, r) => (d.x - c.x) ** 2 + (d.y - c.y) ** 2 >= r * r;

/** Jedna čiara od konca A ku koncu B ({x, y}); bez konca = naslepo, uprostred. `krokov` = aspoň toľko zákrut, `sluciek` = koľkokrát prejde sama cez seba. */
function ciara(rng, A, B, krokov, sluciek, hotove, cudzie) {
  const b = [], w = prazdna(), k = [], ja = hotove.length, zasobnik = [], vsetky = hotove.flatMap((x) => x.k);
  let h, otacam = rng.vyber([1, -1]);
  const zaciatok = rng.cislo(0, 3), dost = krokov + 2 * sluciek;
  if (A) {
    b.push([A.x, A.y], [A.x, A.y ? VYSKA - 12 : 12]); pridaj(w, A.x, A.y); h = A.y ? 18 : 6;
  } else {
    const x = rng.cislo(22, SIRKA - 22), y = rng.cislo(28, VYSKA - 28); h = rng.cislo(0, 23);
    if (hotove.some((c) => pri(c.w, 0, c.w.n, x, y, VOLNY + 1))) return null;
    b.push([x, y], [Math.round(x + 13 * smer(h)[0]), Math.round(y + 13 * smer(h)[1])]); pridaj(w, x, y);
  }
  /** Nové kríženia od vzorky „od“, alebo null, keď sa ten kus nedá použiť. */
  const over = (od, koniec) => {
    if (cudzie.some((c) => pri(w, od, w.n, c.x, c.y ? VYSKA - 5 : 5, 9)) || hotove.some((c) => c.volne.some(([x, y]) => pri(w, od, w.n, x, y, VOLNY)))) return null;
    const nove = [];
    for (let c = 0; c <= ja; c++) {
      const x = krizenia(w, c === ja ? w : hotove[c].w, od, koniec ? 0 : 11, k.filter((y) => y.b === c));
      if (!x) return null;
      for (const y of x) if (!k.some((d) => d.b === c && d.i === y.i && d.j === y.j)) nove.push({ ...y, a: ja, b: c });
    }
    const zle = (c) => c.y < OD_KONCA || c.y > VYSKA - OD_KONCA || w.L[c.i] < 11 || [vsetky, k, nove].some((z) => z.some((d) => d !== c && !vzdialene(c, d, OD_SEBA)));
    return nove.some(zle) ? null : nove;
  };
  const krok = (kusy, koniec) => { // pridá kusy krivky; keď sa nedajú použiť, nechá čiaru, ako bola
    const n = w.n;
    let od = n - 1;
    while (od > 0 && w.L[n - 1] - w.L[od] < 11) od--;
    for (const [px, py, x, y] of kusy) kus(w, px, py, x, y);
    const nove = over(Math.max(1, od), koniec);
    if (!nove) { w.n = n; return false; }
    zasobnik.push([n, k.length, b.length, h]); k.push(...nove);
    return true;
  };
  const ostry = (p, q, r) => { const ax = q[0] - p[0], ay = q[1] - p[1], cx = r[0] - q[0], cy = r[1] - q[1]; return ax * cx + ay * cy < -0.1 * Math.sqrt((ax * ax + ay * ay) * (cx * cx + cy * cy)); };
  const samo = () => k.reduce((s, c) => s + (c.b === ja), 0);
  /** Slučka naraz: rozbeh, zákruty tým istým smerom (4 × 75° alebo 3 × 90°) a rovno ďalej cez vlastnú čiaru. */
  const slucka = () => {
    const pred = samo(), n = b.length, [o, zakrut] = rng.vyber([[5, 4], [6, 3]]), s = rng.vyber([1, -1]), d = rng.cislo(14, 22), kusy = [];
    let g = h + rng.cislo(-2, 2);
    for (let q = 0; q < zakrut + 2; q++) {
      if (q) g += q <= zakrut ? s * o : rng.cislo(-1, 1);
      const [px, py] = b[b.length - 1], [sx, sy] = smer(g), m = q ? d : d + rng.cislo(2, 8), x = Math.round(px + m * sx), y = Math.round(py + m * sy);
      if (x < KRAJ || x > SIRKA - KRAJ || y < 15 || y > VYSKA - 15) { b.length = n; return false; }
      kusy.push([px, py, (px + x) / 2, (py + y) / 2]); b.push([x, y]);
    }
    const body = b.splice(n);
    if (!krok(kusy, false)) return false;
    if (samo() === pred) { const [n0, kn] = zasobnik.pop(); w.n = n0; k.length = kn; return false; }
    b.push(...body); h = g;
    return true;
  };
  /** O koľko (po 15°) zabočiť, aby čiara mierila ku koncu B. */
  const kuKoncu = ([x, y]) => {
    let naj = -Infinity, von = 0;
    for (let q = -5; q <= 5; q++) { const [sx, sy] = smer(h + q), v = sx * (B.x - x) + sy * ((B.y ? VYSKA - 30 : 30) - y); if (v > naj) { naj = v; von = q; } }
    return Math.max(-5, Math.min(5, von + rng.cislo(-1, 1)));
  };
  for (let p = 0; p < 160; p++) {
    const a = b[b.length - 1], dlzka = b.length - 2, hotovo = dlzka >= dost && samo() >= sluciek;
    if (hotovo && B) {
      const d = [B.x, B.y ? VYSKA - 12 : 12], e = [B.x, B.y], m = (d[0] - a[0]) ** 2 + (d[1] - a[1]) ** 2;
      if (m > 150 && m < 5000 && !ostry(b[b.length - 2], a, d) && !ostry(a, d, e) && krok([[a[0], a[1], (a[0] + d[0]) / 2, (a[1] + d[1]) / 2], [d[0], d[1], e[0], e[1]]], true)) {
        b.push(d, e); return { b, w, k, volne: A ? [] : [b[0]] };
      }
    }
    if (dlzka < dost + 3) {
      if (samo() < sluciek && dlzka >= zaciatok && (slucka() || slucka() || slucka())) continue;
      if (rng.cislo(1, 4) === 1) otacam = -otacam;
      const zamierit = B && dlzka >= dost - 3 && samo() >= sluciek && rng.cislo(1, 3) > 1; // posledné zákruty väčšinou smerom k cieľu, inak by sa dlho hľadalo
      const o = zamierit ? kuKoncu(a) : rng.cislo(0, 5) * (rng.cislo(1, 5) === 1 ? -otacam : otacam), daleko = rng.cislo(o > 4 || o < -4 ? 14 : 12, 27), [sx, sy] = smer(h + o);
      const x = Math.round(a[0] + daleko * sx), y = Math.round(a[1] + daleko * sy), od = hotovo && !B ? 3 : 0;
      if (x >= KRAJ + od && x <= SIRKA - KRAJ - od && y >= 15 + od && y <= VYSKA - 15 - od) {
        if (od) { // posledný kus čiary, ktorá sa končí naslepo: okolo jej konca musí byť voľno
          if (krok([[a[0], a[1], x, y]], true)) {
            if (!hotove.some((c) => pri(c.w, 0, c.w.n, x, y, VOLNY)) && k.every((c) => vzdialene(c, { x, y }, 12)) && !pri(w, 0, w.n - 7, x, y, VOLNY)) { b.push([x, y]); return { b, w, k, volne: A ? [[x, y]] : [b[0], [x, y]] }; }
            const [n, kn] = zasobnik.pop(); w.n = n; k.length = kn;
          }
        } else if (krok([[a[0], a[1], (a[0] + x) / 2, (a[1] + y) / 2]], false)) { b.push([x, y]); h += o; continue; }
      }
    }
    const plna = dlzka >= dost + 3; // zašla do slepej uličky: o pár krokov späť
    if (zasobnik.length && rng.cislo(1, plna ? 3 : 9) === 1) {
      let z;
      for (let q = Math.min(zasobnik.length, plna ? rng.cislo(2, 6) : rng.cislo(1, 3)); q > 0; q--) z = zasobnik.pop();
      [w.n, k.length, b.length, h] = z;
    }
  }
  return null;
}

/** Zamotané čiary. konce = [{ x, y }] (y 0 hore, VYSKA dole); spoje = [[index konca, index konca, krokov, slučiek], …], index −1 = naslepo.
 *  dobre(kríženia) povie, či obrázok vyhovuje úrovni. Vráti [{ b: body, k: kríženia }, …] alebo null. */
export function zamotaj(rng, konce, spoje, dobre) {
  const hotove = [], zle = spoje.map(() => 0);
  for (let p = 0; p < 160; p++) {
    const i = hotove.length, [a, b, krokov, sluciek] = spoje[i];
    const c = ciara(rng, konce[a], konce[b], zle[i] % 4 === 3 ? Math.max(2, krokov - 2) : krokov, sluciek, hotove, konce.filter((_, q) => q !== a && q !== b));
    if (c && krizenia(c.w, c.w) && hotove.every((x) => krizenia(c.w, x.w))) {
      hotove.push(c);
      if (hotove.length < spoje.length) continue;
      if (dobre(hotove.flatMap((x) => x.k))) return hotove;
      hotove.length -= Math.min(hotove.length - 1, 2);
    } else if (++zle[i] % 6 === 0 && i) hotove.pop(); // ani na šiestykrát: prekáža tá predošlá
  }
  return null;
}

// ---------- Kresba ----------
const c1 = (n) => String(Math.round(n * 10) / 10);
export const krivka = (b) => `M${b[0].map(c1).join(' ')}${useky(b).map(([p, k]) => ` Q${p.map(c1).join(' ')} ${k.map(c1).join(' ')}`).join('')}`;
/** Kúsok čiary okolo miesta l (dĺžka od začiatku), g jednotiek na obe strany. Krátky, aby medzera nezasiahla susedné kríženie. */
function okolo(w, l, g) {
  const bod = (d) => { let i = 0; while (i < w.n - 2 && w.L[i + 1] < d) i++; const t = (d - w.L[i]) / (w.L[i + 1] - w.L[i]); return `${c1(w.X[i] + t * (w.X[i + 1] - w.X[i]))} ${c1(w.Y[i] + t * (w.Y[i + 1] - w.Y[i]))}`; };
  return `M${Array.from({ length: 9 }, (_, q) => bod(l - g + (g * q) / 4)).join(' L')}`;
}
/** Všetky čiary; v každom krížení ide jedna ponad druhú (okolo nej je medzera), nech vidno, kadiaľ ktorá pokračuje. slepe[c] = konce čiary c, ktoré nikam nevedú. */
export function siet(ciary, slepe) {
  const w = ciary.map(vzorky), von = ciary.map((b, c) => `<path class="ob-ciara" data-c="${c}" d="${krivka(b)}"/>`);
  let poradie = 0;
  w.forEach((A, a) => w.slice(0, a + 1).forEach((B, b) => (krizenia(A, B) || []).forEach((k) => {
    const [c, i, t] = poradie++ % 2 ? [a, k.i, k.t] : [b, k.j, k.s], l = w[c].L[i] + t * (w[c].L[i + 1] - w[c].L[i]);
    von.push(`<path class="ob-medzera" d="${okolo(w[c], l, 3)}"/><path class="ob-ciara" data-c="${c}" d="${okolo(w[c], l, 4)}"/>`);
  })));
  slepe.forEach((body, c) => body.forEach(([x, y]) => von.push(`<path class="ob-ciara ob-koniec" data-c="${c}" d="M${x} ${y}h.01"/>`)));
  return von.join('');
}
