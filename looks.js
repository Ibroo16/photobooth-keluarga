/* Photobooth Keluarga — filter warna & efek
 * Dipakai sama persis untuk pratinjau langsung dan foto hasil.
 */
(function () {
'use strict';

/* ---------- 10 filter warna ---------- */
const FILTERS = {
  none:    { label: 'Normal' },
  glowing: { label: 'Glowing ✨', pre: 'glowing', sat: 1.06, bright: 4, lift: 6, post: { glow: .24 } },
  hangat:  { label: 'Hangat', sat: 1.1, con: 1.04, gain: [1.07, 1.0, .88], add: [8, 3, 0] },
  cerah:   { label: 'Cerah', sat: 1.35, con: 1.06, bright: 6 },
  sinema:  { label: 'Sinematik', sat: 1.15, con: 1.16, sh: [-22, 10, 28], hi: [26, 8, -22] },
  vintage: { label: 'Vintage', sat: .78, con: .9, lift: 30, sepia: .25, gain: [1.05, 1, .9] },
  pastel:  { label: 'Pastel', sat: .85, con: .84, lift: 34, bright: 8, hi: [10, 0, 8] },
  dingin:  { label: 'Dingin', con: 1.05, gain: [.92, 1.0, 1.08], add: [0, 3, 10] },
  sepia:   { label: 'Sepia', sepia: 1, con: 1.06 },
  bw:      { label: 'Hitam Putih', bw: true, con: 1.12 },
  noir:    { label: 'Noir', bw: true, con: 1.5, bright: -10 },
  glam:    { label: 'Glam ✨', pre: 'glam', sat: 1.12, con: 1.1, gain: [1.04, 1.0, .97], add: [4, 1, 3], sh: [-4, -6, 2], hi: [10, 5, 6] },
  studio:  { label: 'Studio Pro', pre: 'studio', sat: 1.08, con: 1.1, sh: [-6, -2, 6], hi: [10, 6, 0], bright: 3 },
  /* gaya Instagram */
  popvivid:{ label: 'Pop Vivid', sat: 1.35, con: 1.2, sh: [-6, 0, 12], hi: [10, 5, -4] },
  peach:   { label: 'Peach', sat: 1.1, con: 1.04, lift: 12, gain: [1.06, 1.0, .94], hi: [12, 4, 0] },
  pudar:   { label: 'Lembut Pudar', sat: .88, con: .88, lift: 30, add: [6, 4, 2] },
  senja:   { label: 'Senja Hangat', sepia: .15, sat: 1.05, con: 1.08, gain: [1.08, 1.0, .9], post: { vig: .3 } },
  retro:   { label: 'Retro Kontras', sat: 1.2, con: 1.28, sh: [-10, 0, 22], hi: [18, 12, -12], post: { vig: .5 } },
  lofi:    { label: 'Lo-Fi', sat: 1.45, con: 1.38, post: { vig: .45 } },
  bulan:   { label: 'Bulan', bw: true, con: 1.1, lift: 18, bright: 6 },
  mimpi:   { label: 'Mimpi Terang', sat: 1.1, bright: 10, lift: 20, hi: [6, 6, 12], post: { vig: .2 } },
  /* gaya TikTok */
  glowup:  { label: 'Glow Up ✨', sat: 1.06, bright: 8, add: [6, 2, 2], post: { glow: .22 } },
  digicam: { label: 'Y2K Digicam', sat: 1.15, con: 1.12, bright: 6, gain: [.98, 1.0, 1.06], post: { glow: .12, date: true } },
  tealor:  { label: 'Teal & Orange', sat: 1.2, con: 1.12, sh: [-20, 8, 26], hi: [30, 10, -24] },
  pinky:   { label: 'Pink Aesthetic', sat: .95, lift: 20, gain: [1.06, .96, 1.04], add: [10, 0, 8], post: { glow: .15 } },
  film90:  { label: 'Film 90an', sat: .9, con: 1.05, lift: 16, gain: [1.04, 1.0, .92], post: { grain: .2, vig: .35 } },
  moody:   { label: 'Moody', sat: .75, con: 1.15, bright: -12, sh: [0, 6, 10], post: { vig: .5 } }
};

/* ---------- 7 efek ---------- */
const EFFECTS = {
  none:     { label: 'Tanpa Efek' },
  vignette: { label: 'Vignette' },
  leak:     { label: 'Light Leak' },
  bokeh:    { label: 'Bokeh' },
  kilau:    { label: 'Kilau' },
  grain:    { label: 'Grain Film' },
  dreamy:   { label: 'Dreamy Glow' },
  rgb:      { label: 'Glitch RGB' },
  vhs:      { label: 'VHS Retro' },
  hati:     { label: 'Hujan Hati' },
  konfeti:  { label: 'Konfeti' },
  pelangi:  { label: 'Pelangi Prisma' },
  flare:    { label: 'Lens Flare' },
  sinar:    { label: 'Sinar Matahari' },
  kembar:   { label: 'Kembar' },
  pixel:    { label: 'Pixel 8-bit' },
  halftone: { label: 'Halftone Komik' },
  garis:    { label: 'Garis Neon' },
  sketsa:   { label: 'Sketsa Pensil' },
  popart:   { label: 'Pop Art 4 Warna' },
  termal:   { label: 'Kamera Termal' },
  negatif:  { label: 'Negatif Film' },
  kaleido:  { label: 'Kaleidoskop' },
  gelembung:{ label: 'Gelembung' },
  kelopak:  { label: 'Kelopak Bunga' },
  miniatur: { label: 'Miniatur' },
  disko:    { label: 'Lampu Disko' }
};
/* palet kamera termal */
const HEAT = (() => { const stops = [[0, 0, 0, 30], [.2, 40, 0, 140], [.4, 150, 0, 160], [.6, 230, 40, 40], [.8, 255, 160, 0], [1, 255, 255, 200]], L = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) { const t = i / 255; let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++; const a = stops[k], b = stops[k + 1], f = (t - a[0]) / (b[0] - a[0]);
    for (let c = 0; c < 3; c++) L[i * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * f; } return L; })();
const HUE = (() => { const L = new Uint8ClampedArray(256 * 3); for (let i = 0; i < 256; i++) { const t = i / 256; L[i * 3] = 255 * (.5 + .5 * Math.cos(6.283 * t)); L[i * 3 + 1] = 255 * (.5 + .5 * Math.cos(6.283 * (t + .33))); L[i * 3 + 2] = 255 * (.5 + .5 * Math.cos(6.283 * (t + .67))); } return L; })();
const POP = [[[30, 20, 90], [255, 60, 140], [255, 230, 80]], [[0, 70, 90], [255, 120, 0], [120, 255, 220]], [[90, 0, 60], [40, 200, 255], [255, 255, 160]], [[20, 60, 20], [255, 80, 80], [180, 255, 120]]];

function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* ---------- filter per piksel ---------- */
const toneCache = {};
/* blur cepat: kecilkan lalu besarkan lagi (GPU, aman untuk pratinjau langsung) */
function softCopy(src, w, h, div) {
  const sw = Math.max(4, Math.round(w / div)), sh = Math.max(4, Math.round(h / div));
  const a = mk(sw, sh), ax = a.getContext('2d'); ax.imageSmoothingQuality = 'high'; ax.drawImage(src, 0, 0, sw, sh);
  const b = mk(w, h), bx = b.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(a, 0, 0, w, h); return b;
}
/* Glam: kulit halus + cahaya lembut. Studio: latar sedikit kabur seperti lensa mahal + lampu kunci. */
function preFilter(ctx, w, h, kind) {
  const m = Math.min(w, h), src = ctx.canvas;
  if (kind === 'glam') {
    const soft = softCopy(src, w, h, Math.max(3, m / 160));
    ctx.save(); ctx.globalAlpha = .3; ctx.drawImage(soft, 0, 0); ctx.restore();              // haluskan detail kulit
    const glow = softCopy(src, w, h, Math.max(6, m / 40));
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .11; ctx.drawImage(glow, 0, 0); ctx.restore();   // bloom
    const g = ctx.createRadialGradient(w / 2, h * .42, m * .1, w / 2, h / 2, Math.hypot(w, h) * .6);
    g.addColorStop(0, 'rgba(255,236,220,0)'); g.addColorStop(1, 'rgba(50,15,35,.32)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  } else if (kind === 'glowing') {
    glowing(ctx, w, h);
  } else if (kind === 'studio') {
    const blur = softCopy(src, w, h, Math.max(5, m / 70)), mask = mk(w, h), mx = mask.getContext('2d');
    mx.drawImage(blur, 0, 0); mx.globalCompositeOperation = 'destination-in';
    const g = mx.createRadialGradient(w / 2, h * .48, m * .28, w / 2, h * .48, Math.hypot(w, h) * .55);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); mx.fillStyle = g; mx.fillRect(0, 0, w, h);
    ctx.drawImage(mask, 0, 0);                                                                     // latar kabur
    const soft = softCopy(src, w, h, Math.max(3, m / 220)); ctx.save(); ctx.globalAlpha = .25; ctx.drawImage(soft, 0, 0); ctx.restore();
    const k = ctx.createRadialGradient(w * .38, h * .3, 0, w * .38, h * .3, m * .9); k.addColorStop(0, 'rgba(255,245,230,.16)'); k.addColorStop(1, 'rgba(255,245,230,0)');
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = k; ctx.fillRect(0, 0, w, h); ctx.restore();
    const v = ctx.createRadialGradient(w / 2, h / 2, m * .35, w / 2, h / 2, Math.hypot(w, h) * .62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.38)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
  }
}
/* Glowing ala TikTok: dikenali dari WARNA KULIT di seluruh gambar (bukan titik wajah), jadi tidak pernah meleset.
   1) kulit dihaluskan (mata, alis, rambut & tepi tetap tajam)  2) kulit dicerahkan + rona peach-pink
   3) kilau "dewy" di bagian kulit yang terang  4) cahaya bloom lembut di seluruh foto (lewat post.glow) */
function glowing(ctx, w, h) {
  const m = Math.min(w, h), src = ctx.canvas;
  const soft = softCopy(src, w, h, Math.max(3, m / 75)), wide = softCopy(src, w, h, Math.max(6, m / 28));
  const im = ctx.getImageData(0, 0, w, h), d = im.data;
  const sd = soft.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  const wd = wide.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], g = d[i + 1], b = d[i + 2];
    const L = .299 * r + .587 * g + .114 * b;
    // kulit: rentang Cb/Cr kulit manusia (terang s.d. sawo matang), tepi lunak
    const cb = 128 - .168736 * r - .331264 * g + .5 * b, cr = 128 + .5 * r - .418688 * g - .081312 * b;
    let sk = Math.min(1, Math.max(0, (cr - 132) / 8)) * Math.min(1, Math.max(0, (176 - cr) / 8)) * Math.min(1, Math.max(0, (cb - 74) / 8)) * Math.min(1, Math.max(0, (130 - cb) / 8));
    if (L < 45) sk *= Math.max(0, (L - 25) / 20);
    if (sk <= 0) continue;
    // 1) haluskan, tapi jangan melewati tepi (beda terang besar = tepi mata/alis/rambut)
    const sl = .299 * sd[i] + .587 * sd[i + 1] + .114 * sd[i + 2], edge = Math.abs(sl - L);
    const k = sk * .88 * (edge >= 30 ? 0 : 1 - edge / 30);
    r += (sd[i] - r) * k; g += (sd[i + 1] - g) * k; b += (sd[i + 2] - b) * k;
    // 2) cerahkan bayangan kulit (warna tetap) + rona peach-pink
    const t = (.299 * r + .587 * g + .114 * b) / 255, f = 1 + sk * .24 * (1.12 - t);
    r = r * f + sk * 9; g = g * f + sk * 2; b = b * f + sk * 7;
    // 3) kilau dewy: bagian kulit yang sudah terang dibuat bercahaya
    const wl = (.299 * wd[i] + .587 * wd[i + 1] + .114 * wd[i + 2]) / 255, hl = Math.max(0, t - .55) * 1.6 + Math.max(0, t - wl) * .9;
    const dw = Math.min(.4, hl * sk * .7); r += (255 - r) * dw; g += (248 - g) * dw; b += (244 - b) * dw;
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
  ctx.putImageData(im, 0, 0);
}
function applyFilter(ctx, w, h, id) {
  const f = FILTERS[id]; if (!f || id === 'none') return;
  if (f.pre) preFilter(ctx, w, h, f.pre);
  const im = ctx.getImageData(0, 0, w, h), d = im.data;
  let tone = toneCache[id];
  if (!tone) {
    tone = toneCache[id] = new Uint8ClampedArray(256);
    const con = f.con || 1, br = f.bright || 0, lift = f.lift || 0;
    for (let i = 0; i < 256; i++) { let v = (i - 128) * con + 128 + br; v = lift + v * (255 - lift) / 255; tone[i] = v; }
  }
  const sat = f.sat == null ? 1 : f.sat, sp = f.sepia || 0, g = f.gain || [1, 1, 1], a = f.add || [0, 0, 0], sh = f.sh, hi = f.hi, bw = f.bw;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], gg = d[i + 1], b = d[i + 2];
    const l = .299 * r + .587 * gg + .114 * b;
    if (bw) { r = gg = b = l; }
    else if (sat !== 1) { r = l + (r - l) * sat; gg = l + (gg - l) * sat; b = l + (b - l) * sat; }
    if (sp) {
      const sr = .393 * r + .769 * gg + .189 * b, sg = .349 * r + .686 * gg + .168 * b, sb = .272 * r + .534 * gg + .131 * b;
      r += (sr - r) * sp; gg += (sg - gg) * sp; b += (sb - b) * sp;
    }
    if (sh || hi) {
      const t = l / 255, k = 1 - t;
      if (sh) { r += sh[0] * k; gg += sh[1] * k; b += sh[2] * k; }
      if (hi) { r += hi[0] * t; gg += hi[1] * t; b += hi[2] * t; }
    }
    r = r * g[0] + a[0]; gg = gg * g[1] + a[1]; b = b * g[2] + a[2];
    d[i] = tone[r < 0 ? 0 : r > 255 ? 255 : r | 0];
    d[i + 1] = tone[gg < 0 ? 0 : gg > 255 ? 255 : gg | 0];
    d[i + 2] = tone[b < 0 ? 0 : b > 255 ? 255 : b | 0];
  }
  ctx.putImageData(im, 0, 0);
  if (f.post) postFilter(ctx, w, h, f.post);
}
/* sentuhan akhir gaya sosmed: glow, grain film, vignette, cap tanggal kamera digital */
let grainTile = null;
function postFilter(ctx, w, h, p) {
  const m = Math.min(w, h);
  if (p.glow) { const g = softCopy(ctx.canvas, w, h, Math.max(6, m / 45)); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = p.glow; ctx.drawImage(g, 0, 0); ctx.restore(); }
  if (p.grain) {
    if (!grainTile) { grainTile = mk(256, 256); const gx = grainTile.getContext('2d'), id = gx.createImageData(256, 256), r = rng(7);
      for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() - .5) * 200; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gx.putImageData(id, 0, 0); }
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = p.grain; ctx.fillStyle = ctx.createPattern(grainTile, 'repeat'); ctx.fillRect(0, 0, w, h); ctx.restore();
  }
  if (p.vig) { const v = ctx.createRadialGradient(w / 2, h / 2, m * .3, w / 2, h / 2, Math.hypot(w, h) * .56); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${p.vig})`); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h); }
  if (p.date) {
    const d = new Date(), t = `'${String(d.getFullYear()).slice(2)}  ${String(d.getMonth() + 1).padStart(2, '0')}  ${String(d.getDate()).padStart(2, '0')}`;
    const fs = Math.round(m * .075); ctx.save(); ctx.font = `700 ${fs}px "Courier New", ui-monospace, monospace`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.lineWidth = fs * .12; ctx.strokeStyle = 'rgba(60,20,0,.45)'; ctx.strokeText(t, w - m * .05, h - m * .05);
    ctx.shadowColor = 'rgba(255,110,20,1)'; ctx.shadowBlur = fs * .45; ctx.fillStyle = '#ffa040'; ctx.fillText(t, w - m * .05, h - m * .05); ctx.fillText(t, w - m * .05, h - m * .05); ctx.restore();
  }
}

/* ---------- lapisan efek (dibuat sekali per ukuran) ---------- */
const cache = new Map();
function overlay(id, w, h, v) {
  const key = `${id}_${w}x${h}_${v || 0}`;
  if (cache.has(key)) return cache.get(key);
  const c = mk(w, h), x = c.getContext('2d'), m = Math.min(w, h), r = rng(101 + (v || 0) * 7);
  if (id === 'vignette' || id === 'vigsoft') {
    const g = x.createRadialGradient(w / 2, h / 2, m * .32, w / 2, h / 2, Math.hypot(w, h) / 2 * 1.02);
    g.addColorStop(0, id === 'vignette' ? 'rgba(0,0,0,0)' : 'rgba(255,240,248,0)');
    g.addColorStop(1, id === 'vignette' ? 'rgba(0,0,0,.62)' : 'rgba(255,240,248,.42)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  } else if (id === 'leak') {
    const blob = (cx, cy, rad, col) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); };
    blob(-w * .04, h * .12, m * .75, 'rgba(255,120,40,.85)');
    blob(w * 1.04, h * .88, m * .65, 'rgba(255,40,120,.6)');
    blob(w * .2, -h * .1, m * .45, 'rgba(255,210,90,.55)');
    x.save(); x.translate(w * .12, 0); x.rotate(.5);
    const s = x.createLinearGradient(0, 0, m * .25, 0); s.addColorStop(0, 'rgba(255,200,120,0)'); s.addColorStop(.5, 'rgba(255,200,120,.3)'); s.addColorStop(1, 'rgba(255,200,120,0)');
    x.fillStyle = s; x.fillRect(0, -h, m * .25, h * 3); x.restore();
  } else if (id === 'bokeh') {
    const cols = [[255, 196, 120], [255, 140, 180], [140, 200, 255], [255, 235, 170], [200, 160, 255]];
    for (let i = 0; i < 34; i++) {
      const edge = r() < .75, cx = r() * w, cy = edge ? (r() < .5 ? r() * h * .32 : h - r() * h * .25) : r() * h;
      const rad = m * (.025 + r() * .07), c = cols[i % cols.length], a = .18 + r() * .25;
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, `rgba(${c},${a * .7})`); g.addColorStop(.82, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, rad, 0, 7); x.fill();
    }
  } else if (id === 'kilau') {
    for (let i = 0; i < 28; i++) {
      let cx, cy; do { cx = r() * w; cy = r() * h; } while (Math.hypot(cx - w / 2, (cy - h / 2) * 1.2) < m * .33);
      const s = m * (.008 + r() * .024), gold = r() < .4;
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, s * 1.6);
      g.addColorStop(0, gold ? 'rgba(255,225,150,.75)' : 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, s * 1.6, 0, 7); x.fill();
      x.fillStyle = gold ? 'rgba(255,236,180,.95)' : 'rgba(255,255,255,.95)';
      [0, Math.PI / 2].forEach(rot => { x.save(); x.translate(cx, cy); x.rotate(rot + .3); x.beginPath(); x.ellipse(0, 0, s * 2.2, s * .12, 0, 0, 7); x.fill(); x.restore(); });
    }
  } else if (id === 'pelangi') {
    x.save(); x.translate(w * .15, -h * .1); x.rotate(-.55);
    const band = m * .55, g = x.createLinearGradient(0, 0, band, 0);
    ['#ff0040', '#ff8a00', '#ffe600', '#29ff6a', '#00c8ff', '#7a5cff', '#ff4fd8'].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
    x.globalAlpha = .38; x.fillStyle = g; x.fillRect(0, -h, band, h * 3); x.restore();
    const g2 = x.createRadialGradient(w * .12, h * .08, 0, w * .12, h * .08, m * .5); g2.addColorStop(0, 'rgba(255,255,255,.55)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g2; x.fillRect(0, 0, w, h);
  } else if (id === 'flare') {
    const sx = w * .82, sy = h * .16, cx = w / 2, cy = h / 2;
    let g = x.createRadialGradient(sx, sy, 0, sx, sy, m * .55); g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(.08, 'rgba(255,220,160,.9)'); g.addColorStop(.35, 'rgba(255,150,60,.25)'); g.addColorStop(1, 'rgba(255,120,40,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,230,190,.35)'; x.lineWidth = m * .004;
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .2; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + Math.cos(a) * m * .35, sy + Math.sin(a) * m * .35); x.stroke(); }
    [[.35, .06, 'rgba(120,200,255,.22)'], [.6, .03, 'rgba(255,170,90,.28)'], [.9, .09, 'rgba(140,255,190,.14)'], [1.25, .05, 'rgba(200,140,255,.2)'], [1.5, .12, 'rgba(255,200,120,.12)']].forEach(([t, r, c]) => {
      const px = sx + (cx - sx) * t, py = sy + (cy - sy) * t; x.fillStyle = c; x.beginPath();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; x.lineTo(px + Math.cos(a) * m * r, py + Math.sin(a) * m * r); } x.closePath(); x.fill();
    });
  } else if (id === 'sinar') {
    const sx = -w * .05, sy = -h * .08;
    for (let i = 0; i < 9; i++) {
      const a0 = .15 + i * .14 + r() * .04, a1 = a0 + .04 + r() * .05, L = Math.hypot(w, h) * 1.2;
      const g = x.createLinearGradient(sx, sy, sx + Math.cos(a0) * L * .8, sy + Math.sin(a0) * L * .8); g.addColorStop(0, 'rgba(255,236,190,.55)'); g.addColorStop(1, 'rgba(255,236,190,0)');
      x.fillStyle = g; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + Math.cos(a0) * L, sy + Math.sin(a0) * L); x.lineTo(sx + Math.cos(a1) * L, sy + Math.sin(a1) * L); x.closePath(); x.fill();
    }
    const g = x.createRadialGradient(0, 0, 0, 0, 0, m * .6); g.addColorStop(0, 'rgba(255,245,215,.8)'); g.addColorStop(1, 'rgba(255,245,215,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  } else if (id === 'scan') {
    x.fillStyle = 'rgba(0,0,0,.16)'; const step = Math.max(3, Math.round(h / 240));
    for (let y = 0; y < h; y += step) x.fillRect(0, y, w, Math.max(1, step >> 1));
  } else if (id === 'grain') {
    const gw = Math.max(1, w >> 1), gh = Math.max(1, h >> 1), t = mk(gw, gh), tx = t.getContext('2d'), im = tx.createImageData(gw, gh), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const v = 128 + (r() - .5) * 150; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    tx.putImageData(im, 0, 0); x.drawImage(t, 0, 0, w, h);
  }
  cache.set(key, c);
  if (cache.size > 30) cache.delete(cache.keys().next().value);
  return c;
}

function applyEffect(ctx, w, h, id, frame) {
  if (!id || id === 'none') return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (id === 'dreamy') {
    const sw = Math.max(8, Math.round(w / 14)), sh = Math.max(8, Math.round(h / 14)), t = mk(sw, sh), tx = t.getContext('2d');
    tx.drawImage(ctx.canvas, 0, 0, sw, sh);
    ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .55; ctx.drawImage(t, 0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .85; ctx.drawImage(overlay('vigsoft', w, h), 0, 0);
  } else if (id === 'rgb' || id === 'vhs') {
    const im = ctx.getImageData(0, 0, w, h), d = im.data, src = new Uint8ClampedArray(d), off = Math.max(2, Math.round(w * (id === 'rgb' ? .007 : .0035))) * 4, row = w * 4;
    for (let y = 0; y < h; y++) { const b0 = y * row; for (let i = 0; i < row; i += 4) { const k = b0 + i; d[k] = src[b0 + Math.min(row - 4, i + off)]; d[k + 2] = src[b0 + Math.max(0, i - off) + 2]; } }
    if (id === 'rgb') {
      const r = rng(1 + ((frame || 0) >> 3));
      for (let n = 0; n < 7; n++) {
        const y0 = Math.floor(r() * h), hh = Math.max(2, Math.floor(r() * h * .05)), sh = Math.round((r() - .5) * w * .08) * 4;
        for (let y = y0; y < Math.min(h, y0 + hh); y++) { const b0 = y * row; const line = d.slice(b0, b0 + row); for (let i = 0; i < row; i++) { const j = i - sh; d[b0 + i] = line[j < 0 ? 0 : j >= row ? row - 1 : j]; } }
      }
    }
    ctx.putImageData(im, 0, 0);
    if (id === 'vhs') {
      ctx.globalAlpha = .9; ctx.drawImage(overlay('scan', w, h), 0, 0);
      ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .3; ctx.drawImage(overlay('grain', w, h, ((frame || 0) >> 2) % 3), 0, 0);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      const fs = Math.round(Math.min(w, h) * .05), mo = '"Courier New", ui-monospace, monospace', d0 = new Date();
      const mon = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'][d0.getMonth()];
      ctx.font = `700 ${fs}px ${mo}`; ctx.textBaseline = 'top'; ctx.fillStyle = '#f4f4f4'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = fs * .3;
      ctx.fillText('PLAY ▶', w * .05, h * .05);
      ctx.textBaseline = 'bottom'; ctx.fillText(`${mon}. ${String(d0.getDate()).padStart(2, '0')} ${d0.getFullYear()}`, w * .05, h * .95);
      ctx.textAlign = 'right'; ctx.fillText(`${String(d0.getHours()).padStart(2, '0')}:${String(d0.getMinutes()).padStart(2, '0')}`, w * .95, h * .95);
    }
  } else if (id === 'hati' || id === 'konfeti') {
    const r = rng(id === 'hati' ? 77 : 99), n = id === 'hati' ? 26 : 80, t = (frame || 0), m = Math.min(w, h);
    const C = id === 'hati' ? ['#ff4d6d', '#ff8fa3', '#ffb3c1', '#ff006e', '#fff0f3'] : ['#f2b45a', '#ff6b8b', '#6bc5ff', '#7bd389', '#c79bff', '#ffffff', '#ffd60a'];
    for (let i = 0; i < n; i++) {
      const bx = r() * w, by = r(), sp = .4 + r() * .8, sz = m * (id === 'hati' ? .025 + r() * .035 : .01 + r() * .014), ph = r() * 6.3, col = C[i % C.length];
      const y = ((by * h * 1.2 + t * sp * m * .006) % (h * 1.2)) - h * .1, xx = bx + Math.sin(t * .05 + ph) * m * .02;
      ctx.save(); ctx.translate(xx, y); ctx.rotate(Math.sin(t * .04 + ph) * (id === 'hati' ? .35 : 3)); ctx.fillStyle = col; ctx.globalAlpha = .9;
      if (id === 'hati') { ctx.beginPath(); ctx.moveTo(0, sz * .35); ctx.bezierCurveTo(-sz * .75, -sz * .15, -sz * .45, -sz * .85, 0, -sz * .4); ctx.bezierCurveTo(sz * .45, -sz * .85, sz * .75, -sz * .15, 0, sz * .35); ctx.fill(); }
      else ctx.fillRect(-sz, -sz * .4, sz * 2, sz * .8);
      ctx.restore();
    }
  } else if (id === 'kembar') {
    ctx.translate(w, 0); ctx.scale(-1, 1);
    ctx.drawImage(ctx.canvas, 0, 0, Math.ceil(w / 2), h, 0, 0, Math.ceil(w / 2), h);
  } else if (id === 'pixel') {
    const cols = 96, rows = Math.max(1, Math.round(cols * h / w)), t = mk(cols, rows);
    t.getContext('2d').drawImage(ctx.canvas, 0, 0, cols, rows);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(t, 0, 0, w, h); ctx.imageSmoothingEnabled = true;
  } else if (id === 'halftone') {
    const cell = Math.max(6, Math.round(w / 110)), cols = Math.ceil(w / cell), rows = Math.ceil(h / cell), t = mk(cols, rows), tx = t.getContext('2d', { willReadFrequently: true });
    tx.drawImage(ctx.canvas, 0, 0, cols, rows); const d = tx.getImageData(0, 0, cols, rows).data;
    ctx.fillStyle = '#fff7e6'; ctx.fillRect(0, 0, w, h);
    for (let yy = 0; yy < rows; yy++) for (let xx = 0; xx < cols; xx++) {
      const k = (yy * cols + xx) * 4, R = d[k], G = d[k + 1], B = d[k + 2], l = (.299 * R + .587 * G + .114 * B) / 255;
      const rad = cell * .72 * Math.sqrt(1 - l * .7); if (rad < .4) continue;
      const mx = Math.max(R, G, B), mn = Math.min(R, G, B), s = mx ? (mx - mn) / mx : 0, boost = .92 + s * .5;
      ctx.fillStyle = `rgb(${Math.min(255, R * boost) | 0},${Math.min(255, G * boost) | 0},${Math.min(255, B * boost) | 0})`;
      ctx.beginPath(); ctx.arc(xx * cell + cell / 2 + (yy % 2 ? cell / 2 : 0), yy * cell + cell / 2, rad, 0, 6.2832); ctx.fill();
    }
  } else if (id === 'garis' || id === 'sketsa' || id === 'termal' || id === 'negatif' || id === 'popart') {
    if (id === 'popart') {
      const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2), t = mk(hw, hh); t.getContext('2d').drawImage(ctx.canvas, 0, 0, hw, hh);
      for (let q = 0; q < 4; q++) ctx.drawImage(t, (q % 2) * hw, (q >> 1) * hh, hw, hh);
    }
    const im = ctx.getImageData(0, 0, w, h), d = im.data, n = w * h;
    if (id === 'termal' || id === 'negatif' || id === 'popart') {
      const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2);
      for (let i = 0, p = 0; p < n; p++, i += 4) {
        const l = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2];
        if (id === 'termal') { const k = (l | 0) * 3; d[i] = HEAT[k]; d[i + 1] = HEAT[k + 1]; d[i + 2] = HEAT[k + 2]; }
        else if (id === 'negatif') { d[i] = 255 - d[i] * .95; d[i + 1] = 245 - d[i + 1] * .9; d[i + 2] = 235 - d[i + 2] * .85; }
        else { const xx = p % w, yy = (p / w) | 0, q = (xx >= hw ? 1 : 0) + (yy >= hh ? 2 : 0), c = POP[q][l < 85 ? 0 : l < 160 ? 1 : 2]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
      }
    } else {
      const L = new Float32Array(n); for (let i = 0, p = 0; p < n; p++, i += 4) L[p] = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2];
      if (id === 'garis') {
        const fh = ((frame || 0) * 1) | 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const p = y * w + x, i = p * 4;
          if (x === 0 || y === 0 || x === w - 1 || y === h - 1) { d[i] = d[i + 1] = d[i + 2] = 0; continue; }
          const gx = -L[p - w - 1] - 2 * L[p - 1] - L[p + w - 1] + L[p - w + 1] + 2 * L[p + 1] + L[p + w + 1];
          const gy = -L[p - w - 1] - 2 * L[p - w] - L[p - w + 1] + L[p + w - 1] + 2 * L[p + w] + L[p + w + 1];
          const m2 = gx * gx + gy * gy;
          if (m2 < 900) { d[i] *= .12; d[i + 1] *= .12; d[i + 2] *= .14; continue; }
          const m = m2 > 67600 ? 1 : Math.sqrt(m2) / 260, glow = m * m * 1.6, hk = (((x / w + y / h) * 128 + fh) & 255) * 3;
          d[i] = d[i] * .12 + HUE[hk] * glow; d[i + 1] = d[i + 1] * .12 + HUE[hk + 1] * glow; d[i + 2] = d[i + 2] * .14 + HUE[hk + 2] * glow;
        }
      } else {
        const sw = Math.max(4, Math.round(w / 8)), sh = Math.max(4, Math.round(h / 8)), t = mk(sw, sh), tx = t.getContext('2d', { willReadFrequently: true });
        tx.drawImage(ctx.canvas, 0, 0, sw, sh); const b2 = mk(w, h), bx = b2.getContext('2d', { willReadFrequently: true }); bx.imageSmoothingQuality = 'high'; bx.drawImage(t, 0, 0, w, h);
        const bd = bx.getImageData(0, 0, w, h).data;
        for (let i = 0, p = 0; p < n; p++, i += 4) {
          const bl = .299 * bd[i] + .587 * bd[i + 1] + .114 * bd[i + 2] + 1;
          let v = Math.min(255, L[p] * 255 / bl); v = 255 - (255 - v) * 1.6; v = v < 0 ? 0 : v;
          d[i] = v * .98 + 4; d[i + 1] = v * .96 + 4; d[i + 2] = v * .9 + 8;
        }
      }
    }
    ctx.putImageData(im, 0, 0);
  } else if (id === 'kaleido') {
    const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2), t = mk(hw, hh);
    t.getContext('2d').drawImage(ctx.canvas, w * .3, h * .22, w * .2, h * .38, 0, 0, hw, hh);
    ctx.drawImage(t, 0, 0);
    ctx.save(); ctx.translate(w, 0); ctx.scale(-1, 1); ctx.drawImage(t, 0, 0); ctx.restore();
    ctx.save(); ctx.translate(0, h); ctx.scale(1, -1); ctx.drawImage(t, 0, 0); ctx.restore();
    ctx.save(); ctx.translate(w, h); ctx.scale(-1, -1); ctx.drawImage(t, 0, 0); ctx.restore();
  } else if (id === 'gelembung' || id === 'kelopak') {
    const r = rng(id === 'gelembung' ? 5 : 13), n = id === 'gelembung' ? 30 : 40, t = (frame || 0), m = Math.min(w, h);
    for (let i = 0; i < n; i++) {
      const bx = r() * w, by = r(), sp = .3 + r() * .7, ph = r() * 6.3;
      if (id === 'gelembung') {
        const rad = m * (.015 + r() * .05), y = h * 1.1 - ((by * h * 1.2 + t * sp * m * .005) % (h * 1.3)), xx = bx + Math.sin(t * .03 + ph) * m * .03;
        const g = ctx.createRadialGradient(xx - rad * .35, y - rad * .35, rad * .05, xx, y, rad);
        g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(.25, 'rgba(255,255,255,.12)'); g.addColorStop(.8, 'rgba(160,220,255,.12)'); g.addColorStop(.95, 'rgba(255,180,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(xx, y, rad, 0, 6.2832); ctx.fill();
      } else {
        const sz = m * (.012 + r() * .016), y = ((by * h * 1.2 + t * sp * m * .004) % (h * 1.2)) - h * .1, xx = bx + Math.sin(t * .04 + ph) * m * .05;
        ctx.save(); ctx.translate(xx, y); ctx.rotate(t * .03 * (i % 2 ? 1 : -1) + ph); ctx.fillStyle = ['#ffc4d6', '#ffafcc', '#ffe5ec', '#fb6f92'][i % 4]; ctx.globalAlpha = .92;
        ctx.beginPath(); ctx.moveTo(0, -sz); ctx.bezierCurveTo(sz * 1.1, -sz * .6, sz * .8, sz * .9, 0, sz); ctx.bezierCurveTo(-sz * .8, sz * .9, -sz * 1.1, -sz * .6, 0, -sz); ctx.fill(); ctx.restore();
      }
    }
  } else if (id === 'miniatur') {
    const sw = Math.max(4, Math.round(w / 9)), sh = Math.max(4, Math.round(h / 9)), t = mk(sw, sh); t.getContext('2d').drawImage(ctx.canvas, 0, 0, sw, sh);
    const b2 = mk(w, h), bx = b2.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(t, 0, 0, w, h);
    bx.globalCompositeOperation = 'destination-out';
    const g = bx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.34, 'rgba(0,0,0,1)'); g.addColorStop(.62, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    bx.fillStyle = g; bx.fillRect(0, 0, w, h);
    ctx.drawImage(b2, 0, 0);
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .35; ctx.fillStyle = '#ffd27a'; ctx.fillRect(0, 0, w, h);
  } else if (id === 'disko') {
    const t = (frame || 0) * .03, m = Math.min(w, h);
    ctx.fillStyle = 'rgba(10,0,25,.35)'; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'screen';
    [['255,40,150', 0], ['40,200,255', 1.6], ['255,220,40', 3.1], ['140,80,255', 4.4]].forEach(([c, ph]) => {
      const x = w * (.5 + .38 * Math.sin(t + ph)), y = h * (.45 + .32 * Math.cos(t * 1.3 + ph)), rr2 = m * .45;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rr2); g.addColorStop(0, `rgba(${c},.75)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
    ctx.globalCompositeOperation = 'source-over';
    const r = rng(3 + ((frame || 0) >> 3)); for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(255,255,255,${.4 + r() * .5})`; ctx.beginPath(); ctx.arc(r() * w, r() * h, m * (.003 + r() * .006), 0, 6.2832); ctx.fill(); }
  } else if (id === 'grain') {
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .5; ctx.drawImage(overlay('grain', w, h, ((frame || 0) >> 2) % 3), 0, 0);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .55; ctx.drawImage(overlay('vignette', w, h), 0, 0);
  } else {
    ctx.globalCompositeOperation = id === 'vignette' ? 'source-over' : 'screen';
    if (id === 'pelangi') ctx.globalAlpha = .85;
    ctx.drawImage(overlay(id, w, h), 0, 0);
  }
  ctx.restore();
}

window.LOOKS = { FILTERS, EFFECTS, applyFilter, applyEffect };
})();
