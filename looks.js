/* Photobooth Keluarga — filter warna & efek
 * Dipakai sama persis untuk pratinjau langsung dan foto hasil.
 */
(function () {
'use strict';

/* ---------- 10 filter warna ---------- */
const FILTERS = {
  none:    { label: 'Normal' },
  hangat:  { label: 'Hangat', sat: 1.1, con: 1.04, gain: [1.07, 1.0, .88], add: [8, 3, 0] },
  cerah:   { label: 'Cerah', sat: 1.35, con: 1.06, bright: 6 },
  sinema:  { label: 'Sinematik', sat: 1.15, con: 1.16, sh: [-22, 10, 28], hi: [26, 8, -22] },
  vintage: { label: 'Vintage', sat: .78, con: .9, lift: 30, sepia: .25, gain: [1.05, 1, .9] },
  pastel:  { label: 'Pastel', sat: .85, con: .84, lift: 34, bright: 8, hi: [10, 0, 8] },
  dingin:  { label: 'Dingin', con: 1.05, gain: [.92, 1.0, 1.08], add: [0, 3, 10] },
  sepia:   { label: 'Sepia', sepia: 1, con: 1.06 },
  bw:      { label: 'Hitam Putih', bw: true, con: 1.12 },
  noir:    { label: 'Noir', bw: true, con: 1.5, bright: -10 }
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
  halftone: { label: 'Halftone Komik' }
};

function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* ---------- filter per piksel ---------- */
const toneCache = {};
function applyFilter(ctx, w, h, id) {
  const f = FILTERS[id]; if (!f || id === 'none') return;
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
