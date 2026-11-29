// wysokorozdzielcza scena (1600×1200, cienkie i grube krawędzie, faktura), zmniejszenie po połowie jak w aplikacji → pomiar vs prawda
// Sprawdzenie „Wyrównaj” na scenach z prawdziwym rzutem aparatu (bez żadnych zdjęć): node narzedzia/wyrownanie/sprawdz.mjs [ścieżka do starszego korekta.js do porównania]
const N = await import(new URL('../../js/korekta.js', import.meta.url)), S = process.argv[2] ? await import(new URL(process.argv[2], 'file://' + process.cwd() + '/')) : null;
function scena(W, H, alfa, roll, fRel, seed) {
  const f = fRel * Math.max(W, H), ca = Math.cos(alfa), sa = Math.sin(alfa), cr = Math.cos(roll), sr = Math.sin(roll), d = new Uint8ClampedArray(W * H * 4), Dz = 3;
  let r = seed; const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  // ściana: pionowe pasy różnej szerokości i jasności (drzwi, szafy, listwy), kilka poziomych
  const pasy = []; let x = -4; while (x < 4) { const w = 0.05 + rnd() * 0.6; pasy.push([x, x + w, 60 + rnd() * 180]); x += w; }
  const poz = [-1.2, -0.3, 0.9, 1.6].map((y) => y + rnd() * 0.2);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let u = x + 0.5 - W / 2, v = y + 0.5 - H / 2; [u, v] = [cr * u + sr * v, -sr * u + cr * v];
    const t = Dz / (f * ca - v * sa), X = t * u, Y = t * (v * ca + f * sa);
    let k = 128; for (const [a, b, c] of pasy) if (X >= a && X < b) { k = c; break; }
    for (const p of poz) if (Math.abs(Y - p) < 0.01) k *= 0.5;
    k += (rnd() - 0.5) * 6;
    const o = (y * W + x) * 4; d[o] = d[o + 1] = d[o + 2] = k; d[o + 3] = 255;
  }
  return { data: d, width: W, height: H };
}
function polowa(s) { const w = s.width >> 1, h = s.height >> 1, d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) { const i = ((2 * y) * s.width + 2 * x) * 4 + c; d[(y * w + x) * 4 + c] = (s.data[i] + s.data[i + 4] + s.data[i + s.width * 4] + s.data[i + s.width * 4 + 4]) / 4; }
  return { data: d, width: w, height: h }; }
function bilin(s, w, h) { const d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const fx = Math.min(s.width - 1.001, Math.max(0, (x + 0.5) * s.width / w - 0.5)), fy = Math.min(s.height - 1.001, Math.max(0, (y + 0.5) * s.height / h - 0.5)), x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0;
    for (let c = 0; c < 4; c++) { const a = s.data[(y0 * s.width + x0) * 4 + c], b = s.data[(y0 * s.width + x0 + 1) * 4 + c], e = s.data[((y0 + 1) * s.width + x0) * 4 + c], g = s.data[((y0 + 1) * s.width + x0 + 1) * 4 + c];
      d[(y * w + x) * 4 + c] = (a * (1 - tx) + b * tx) * (1 - ty) + (e * (1 - tx) + g * tx) * ty; } }
  return { data: d, width: w, height: h }; }
const zmniejsz = (s) => { let t = s; while (t.width / 2 >= 520 * 1.05) t = polowa(t); return bilin(t, 520, Math.round(520 * s.height / s.width)); };
const wyn = { teraz: [], ...(S ? { starsza: [] } : {}) };
let i = 0;
for (const [W, H] of [[1600, 1200], [1200, 1600]]) for (const st of [-12, -5, 5, 12, 18]) for (const rl of [0, 2]) {
  const fRel = 0.6, alfa = st * Math.PI / 180, src = zmniejsz(scena(W, H, alfa, rl * Math.PI / 180, fRel, 7 + i++));
  const w = src.width, h = src.height, f = fRel * Math.max(w, h);
  const D = (st > 0 ? -1 : 1) * f / Math.tan(Math.abs(alfa)) / h; // H-jednostki, + nad
  const p = 1 / (D + 0.5), obr = -rl;
  for (const [n, fn] of [['teraz', () => N.pionyAuto(src)], ...(S ? [['starsza', () => S.autoWyrownanie(src)]] : [])]) { const g = fn(); wyn[n].push([g.piony - p, g.obrot - obr]); } wyn.prawda = wyn.prawda || []; wyn.prawda.push([p, 0]);
}
console.log('Sceny: 1600×1200 i 1200×1600, pochylenie −12…18°, przechył 0/2°, zmniejszone do 520 px jak w aplikacji. Błąd ≤ 0,03 = dobrze.');
for (const [n, a] of Object.entries(wyn)) console.log(n, n === 'prawda' ? 'piony (wartość):' : 'piony (błąd):', a.map(([r]) => r.toFixed(3)).join(' '), '| błąd obrotu°:', a.map(([, o]) => o.toFixed(1)).join(' '));
