/* Photobooth Keluarga — Template buatan sendiri + Watermark acara
 * PBCustom.load()           : daftarkan template buatan pengguna ke PB.templates
 * PBCustom.openStudio(opts) : buka studio (buat / ubah / hapus template)
 * PBCustom.watermark(x, W, H, S, pos) : gambar watermark di kanvas
 */
(function () {
  'use strict';
  const KEY = 'pb-custom', LOGO_KEY = 'pb-logo';
  const FONTS = {
    serif: { label: 'Elegan', css: 'Fraunces, Georgia, serif', w: 600 },
    sans: { label: 'Modern', css: 'Inter, system-ui, sans-serif', w: 700 },
    hand: { label: 'Tulisan tangan', css: 'Caveat, cursive', w: 700 },
    display: { label: 'Tegas', css: '"Bebas Neue", Impact, sans-serif', w: 400 },
  };
  const BGS = {
    cream: { label: 'Krem', paint: '#FBF6EE' }, white: { label: 'Putih', paint: '#FFFFFF' }, black: { label: 'Hitam', paint: '#141414' },
    navy: { label: 'Navy', paint: '#1C2A48' }, rose: { label: 'Rose', paint: '#F4D9D6' }, sage: { label: 'Sage', paint: '#D9E3D3' },
    sunset: { label: 'Senja', grad: ['#FFB88C', '#DE6262'] }, violet: { label: 'Ungu', grad: ['#7F7FD5', '#86A8E7', '#91EAE4'] },
    gold: { label: 'Emas', grad: ['#F7E7B4', '#D4A853'] },
  };
  // tata letak: ukuran kanvas, slot foto, dan area teks di bawah
  const LAYOUTS = {
    L1: { label: '1 foto lebar', shots: 1, w: 1800, h: 1400, slots: [{ x: 70, y: 70, w: 1660, h: 1080 }], band: [1150, 1400] },
    S1: { label: '1 foto persegi', shots: 1, w: 1500, h: 1820, slots: [{ x: 90, y: 90, w: 1320, h: 1320 }], band: [1410, 1820] },
    V2: { label: '2 foto', shots: 2, w: 1200, h: 1860, slots: [{ x: 70, y: 70, w: 1060, h: 740 }, { x: 70, y: 850, w: 1060, h: 740 }], band: [1590, 1860] },
    G4: { label: '4 foto kotak', shots: 4, w: 1800, h: 1700, slots: [0, 1, 2, 3].map(i => ({ x: 60 + (i % 2) * 860, y: 60 + Math.floor(i / 2) * 655, w: 820, h: 615 })), band: [1330, 1700] },
    S4: { label: 'Strip 4 foto', shots: 4, w: 720, h: 2200, slots: [0, 1, 2, 3].map(i => ({ x: 60, y: 60 + i * 460, w: 600, h: 420 })), band: [1880, 2200] },
  };

  const imgCache = new Map();
  const loadImg = src => new Promise(r => { if (!src) return r(null); if (imgCache.has(src)) return r(imgCache.get(src)); const i = new Image(); i.onload = () => { imgCache.set(src, i); r(i); }; i.onerror = () => r(null); i.src = src; });
  /* ---------- penyimpanan: IndexedDB di perangkat + database di Google Drive ----------
   * Setiap template: { id, name, ..., updated (ms), cloud (true = sudah ada di database) }.
   * Database = file JSON di subfolder "Template Photobooth" dalam folder Photobooth (lewat Apps Script).
   * Baca: semua perangkat. Simpan & hapus: perangkat panitia (kata kunci). */
  let list = [];                                   // salinan di memori, urutan terbaru dulu
  const read = () => list.slice();
  let dbp = null;
  const idb = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('pb-templates', 1); r.onupgradeneeded = () => r.result.createObjectStore('tpl', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  const tx = async (mode, fn) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction('tpl', mode), st = t.objectStore('tpl'), out = fn(st); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); }); };
  const idbAll = () => tx('readonly', st => st.getAll());
  const idbPut = cfg => tx('readwrite', st => st.put(cfg));
  const idbDel = id => tx('readwrite', st => st.delete(id));
  const sortList = () => list.sort((a, b) => (b.updated || 0) - (a.updated || 0));
  async function putLocal(cfg) { const i = list.findIndex(t => t.id === cfg.id); if (i >= 0) list[i] = cfg; else list.unshift(cfg); sortList(); await idbPut(cfg); }
  async function dropLocal(id) { list = list.filter(t => t.id !== id); await idbDel(id); const T = PB.templates, i = T.findIndex(t => t.id === id); if (i >= 0) T.splice(i, 1); }

  /* koneksi ke database (diisi index.html) */
  let conf = { api: () => '', secret: () => '', onChange: () => {} };
  const api = () => (conf.api() || '').trim(), canWrite = () => !!api() && !!conf.secret();
  const q = u => u + (u.includes('?') ? '&' : '?');
  async function remote(action, body) {
    const u = api(); if (!u) throw new Error('Google Drive belum dihubungkan');
    const r = body ? await fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action, secret: conf.secret() }, body)) })
                   : await fetch(q(u) + 'action=' + action);
    const j = await r.json(); if (!j.ok) throw new Error(j.error === 'unauthorized' ? 'Kata kunci panitia salah' : (j.error || 'gagal')); return j;
  }
  const strip = cfg => { const c = Object.assign({}, cfg); delete c.cloud; return c; };
  async function pushOne(cfg) {
    await remote('tplSave', { id: cfg.id, name: cfg.name, updated: cfg.updated, json: JSON.stringify(strip(cfg)) });
    cfg.cloud = true; await putLocal(cfg);
  }
  let syncing = null, lastSync = { ok: null, at: 0, n: 0, err: '' };
  function sync() {
    if (syncing) return syncing;
    syncing = (async () => {
      if (!api()) { lastSync = { ok: null, at: Date.now(), n: 0, err: 'Google Drive belum dihubungkan' }; return; }
      let changed = false;
      try {
        const j = await remote('tplList'), rem = new Map((j.templates || []).map(t => [t.id, t]));
        // ambil yang baru / lebih baru dari database
        for (const t of rem.values()) {
          const loc = list.find(x => x.id === t.id);
          if (loc && (loc.updated || 0) >= (t.updated || 0)) { if (!loc.cloud) { loc.cloud = true; await putLocal(loc); } continue; }
          try { const g = await remote('tplGet&id=' + encodeURIComponent(t.id)); const cfg = JSON.parse(g.json); cfg.cloud = true; await putLocal(cfg); await register(cfg); changed = true; } catch (e) {}
        }
        // dihapus di perangkat lain
        for (const loc of list.slice()) if (loc.cloud && !rem.has(loc.id)) { await dropLocal(loc.id); changed = true; }
        // template yang baru ada di perangkat ini → kirim ke database
        if (canWrite()) for (const loc of list.filter(x => !x.cloud)) { try { await pushOne(loc); changed = true; } catch (e) { lastSync.err = e.message; } }
        lastSync = { ok: true, at: Date.now(), n: rem.size + list.filter(x => !x.cloud && canWrite()).length, err: '' };
        lastSync.n = list.filter(x => x.cloud).length;
      } catch (e) { lastSync = { ok: false, at: Date.now(), n: 0, err: e.message || String(e) }; }
      if (changed) conf.onChange();
    })().finally(() => { syncing = null; });
    return syncing;
  }
  function configure(o) { conf = Object.assign(conf, o); }
  const lum = hex => { const n = parseInt(hex.slice(1), 16); return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; };

  function fitText(x, str, font, weight, size, max) {
    let s = size; do { x.font = `${weight} ${s}px ${font}`; s -= 2; } while (x.measureText(str).width > max && s > 12); return s + 2;
  }
  function cover(x, img, dx, dy, dw, dh) {
    const r = Math.max(dw / img.width, dh / img.height), sw = dw / r, sh = dh / r;
    x.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, dx, dy, dw, dh);
  }

  /* ---------- desain dari gambar (Gemini, Canva, dll.) ----------
   * Kotak foto dikenali otomatis: area PUTIH (atau transparan) yang tertutup & cukup besar.
   * Bagian putih itu dibuat tembus pandang; hiasan yang menjorok ke dalam kotak tetap di atas foto. */
  const isWhite = (r, g, b, a) => a < 40 || (Math.min(r, g, b) >= 226 && Math.max(r, g, b) - Math.min(r, g, b) <= 26);
  function fileToImg(file) {
    return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Gambar tidak bisa dibaca')); i.src = fr.result; }; fr.onerror = () => rej(fr.error); fr.readAsDataURL(file); });
  }
  function analyzeDesign(img) {
    // 1) simpan desain (maks 2000 px, latar putih agar bagian transparan ikut terbaca sebagai kotak)
    const sc = Math.min(1, 2000 / Math.max(img.width, img.height)), W = Math.round(img.width * sc), H = Math.round(img.height * sc);
    const full = document.createElement('canvas'); full.width = W; full.height = H; const fx = full.getContext('2d');
    fx.fillStyle = '#fff'; fx.fillRect(0, 0, W, H); fx.drawImage(img, 0, 0, W, H);
    // 2) cari kotak di versi kecil
    const as = Math.min(1, 480 / Math.max(W, H)), aw = Math.round(W * as), ah = Math.round(H * as);
    const a = document.createElement('canvas'); a.width = aw; a.height = ah; const ax = a.getContext('2d', { willReadFrequently: true }); ax.drawImage(full, 0, 0, aw, ah);
    const d = ax.getImageData(0, 0, aw, ah).data, m = new Uint8Array(aw * ah), lab = new Int32Array(aw * ah);
    for (let i = 0; i < aw * ah; i++) m[i] = isWhite(d[i * 4], d[i * 4 + 1], d[i * 4 + 2], d[i * 4 + 3]) ? 1 : 0;
    const comps = [], q = new Int32Array(aw * ah);
    for (let s0 = 0; s0 < aw * ah; s0++) {
      if (!m[s0] || lab[s0]) continue;
      let qh = 0, qt = 0, x0 = aw, y0 = ah, x1 = 0, y1 = 0, area = 0, edge = false; const id = comps.length + 1;
      q[qt++] = s0; lab[s0] = id;
      while (qh < qt) {
        const p = q[qh++], x = p % aw, y = (p / aw) | 0; area++;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x === 0 || y === 0 || x === aw - 1 || y === ah - 1) edge = true;
        if (x > 0 && m[p - 1] && !lab[p - 1]) { lab[p - 1] = id; q[qt++] = p - 1; }
        if (x < aw - 1 && m[p + 1] && !lab[p + 1]) { lab[p + 1] = id; q[qt++] = p + 1; }
        if (y > 0 && m[p - aw] && !lab[p - aw]) { lab[p - aw] = id; q[qt++] = p - aw; }
        if (y < ah - 1 && m[p + aw] && !lab[p + aw]) { lab[p + aw] = id; q[qt++] = p + aw; }
      }
      comps.push({ x0, y0, x1, y1, area, edge });
    }
    const minA = aw * ah * .012;
    let slots = comps.filter(c => {
      const bw = c.x1 - c.x0 + 1, bh = c.y1 - c.y0 + 1, fill = c.area / (bw * bh);
      return !c.edge && c.area >= minA && bw >= aw * .1 && bh >= ah * .07 && fill >= .72 && bw / bh < 4 && bh / bw < 4;
    }).map(c => {
      const pad = 2 / as;   // sedikit melebar ke bawah bingkai agar tidak ada celah
      return { x: Math.max(0, Math.round(c.x0 / as - pad)), y: Math.max(0, Math.round(c.y0 / as - pad)), w: Math.round((c.x1 - c.x0 + 1) / as + pad * 2), h: Math.round((c.y1 - c.y0 + 1) / as + pad * 2) };
    });
    // urutan: baris demi baris, kiri ke kanan
    slots.sort((p, q2) => (p.y + p.h / 2) - (q2.y + q2.h / 2));
    const rows = []; slots.forEach(sl => { const cy = sl.y + sl.h / 2, r = rows.find(rr => Math.abs(rr.cy - cy) < Math.min(rr.h, sl.h) * .5); if (r) r.items.push(sl); else rows.push({ cy, h: sl.h, items: [sl] }); });
    slots = rows.flatMap(r => r.items.sort((p, q2) => p.x - q2.x)).slice(0, 6);
    return { w: W, h: H, slots, src: full.toDataURL('image/jpeg', .9) };
  }
  /* buat lapisan depan: kotak foto (putih yang tersambung di dalam tiap kotak) jadi transparan, tepi dihaluskan */
  const ovCache = new Map();
  function designOverlay(img, cfg) {
    const key = cfg.id + ':' + (cfg.design || '').length + ':' + JSON.stringify(cfg.slots);
    if (ovCache.has(key)) return ovCache.get(key);
    const W = cfg.dw, H = cfg.dh, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, W, H);
    const im = x.getImageData(0, 0, W, H), d = im.data, seen = new Uint8Array(W * H);
    const white = p => { const i = p * 4; return isWhite(d[i], d[i + 1], d[i + 2], 255); };
    for (const sl of cfg.slots) {
      const X0 = Math.max(0, sl.x), Y0 = Math.max(0, sl.y), X1 = Math.min(W - 1, sl.x + sl.w), Y1 = Math.min(H - 1, sl.y + sl.h);
      // titik awal: piksel putih terdekat dari tengah kotak
      let seed = -1; const cx = (X0 + X1) >> 1, cy = (Y0 + Y1) >> 1;
      for (let r = 0; r < Math.min(X1 - X0, Y1 - Y0) / 2 && seed < 0; r += 2)
        for (let k = 0; k < 16 && seed < 0; k++) { const px = Math.round(cx + Math.cos(k * .3927) * r), py = Math.round(cy + Math.sin(k * .3927) * r), p = py * W + px; if (white(p)) seed = p; }
      if (seed < 0) continue;
      const q = [seed]; seen[seed] = 1;
      while (q.length) {
        const p = q.pop(), px = p % W, py = (p / W) | 0; d[p * 4 + 3] = 0;
        const nb = [px > X0 ? p - 1 : -1, px < X1 ? p + 1 : -1, py > Y0 ? p - W : -1, py < Y1 ? p + W : -1];
        for (const n of nb) if (n >= 0 && !seen[n] && white(n)) { seen[n] = 1; q.push(n); }
      }
    }
    // tepi lembut: piksel terang di samping area transparan dibuat setengah tembus
    for (let y = 1; y < H - 1; y++) for (let xx = 1; xx < W - 1; xx++) {
      const p = y * W + xx; if (seen[p]) continue;
      if (!(seen[p - 1] || seen[p + 1] || seen[p - W] || seen[p + W])) continue;
      const i = p * 4, mn = Math.min(d[i], d[i + 1], d[i + 2]), t = Math.min(1, Math.max(0, (mn - 170) / 60));
      d[i + 3] = Math.round(255 * (1 - t * .85));
    }
    x.putImageData(im, 0, 0);
    if (ovCache.size > 8) ovCache.delete(ovCache.keys().next().value);
    ovCache.set(key, c); return c;
  }

  /* ---------- dari konfigurasi jadi template ---------- */
  function build(cfg, imgs) {
    if (cfg.layout === 'IMG' && cfg.slots && cfg.slots.length) {
      const ov = imgs.design ? designOverlay(imgs.design, cfg) : null;
      return {
        id: cfg.id, name: '★ ' + cfg.name, shots: cfg.slots.length, w: cfg.dw, h: cfg.dh, custom: true,
        slots: cfg.slots.map(s => ({ ...s, r: 0 })),
        bg(x, W, H) { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); },
        fg(x, W, H) { if (ov) x.drawImage(ov, 0, 0, W, H); },
      };
    }
    const L = LAYOUTS[cfg.layout] || LAYOUTS.L1, F = FONTS[cfg.font] || FONTS.serif;
    const bgDef = BGS[cfg.bg] || BGS.cream;
    const baseCol = cfg.bgImg ? '#000000' : (bgDef.paint || bgDef.grad[0]);
    const ink = cfg.color && cfg.color !== 'auto' ? cfg.color : (cfg.bgImg ? '#FFFFFF' : (lum(baseCol) > .55 ? '#2B1D14' : '#FFFFFF'));
    return {
      id: cfg.id, name: '★ ' + cfg.name, shots: L.shots, w: L.w, h: L.h, custom: true,
      slots: L.slots.map(s => ({ ...s, r: cfg.round ? Math.round(Math.min(s.w, s.h) * .05) : 6 })),
      bg(x, W, H) {
        if (imgs.bg) cover(x, imgs.bg, 0, 0, W, H);
        else if (bgDef.grad) { const g = x.createLinearGradient(0, 0, W, H); bgDef.grad.forEach((c, i) => g.addColorStop(i / (bgDef.grad.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, W, H); }
        else { x.fillStyle = bgDef.paint; x.fillRect(0, 0, W, H); }
      },
      fg(x, W, H, S) {
        if (imgs.overlay) x.drawImage(imgs.overlay, 0, 0, W, H);
        const [b0, b1] = L.band, bh = b1 - b0, pad = Math.round(W * .06);
        const title = (cfg.title || S.title || '').trim(), sub = (cfg.sub || S.subtitle || '').trim();
        let logoH = 0;
        if (imgs.logo) logoH = Math.min(bh * (title || sub ? .34 : .7), (W - 2 * pad) * .3 * imgs.logo.height / imgs.logo.width);
        const tSize = Math.round(Math.min(bh * .3, W * .07)), sSize = Math.round(Math.min(bh * .12, W * .028));
        const total = logoH + (logoH ? bh * .05 : 0) + (title ? tSize : 0) + (sub ? sSize * 1.6 : 0);
        let y = b0 + (bh - total) / 2;
        x.save(); x.textAlign = 'center'; x.textBaseline = 'top'; x.fillStyle = ink;
        if (cfg.bgImg) { x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 18; }
        if (logoH) { const lw = logoH * imgs.logo.width / imgs.logo.height; x.drawImage(imgs.logo, (W - lw) / 2, y, lw, logoH); y += logoH + bh * .05; }
        if (title) { const s = fitText(x, title, F.css, F.w, tSize, W - 2 * pad); x.font = `${F.w} ${s}px ${F.css}`; x.fillText(title, W / 2, y + (tSize - s) / 2); y += tSize; }
        if (sub) {
          const t = sub.toUpperCase(); const s = fitText(x, t, 'Inter, sans-serif', 600, sSize, W - 2 * pad);
          x.font = `600 ${s}px Inter, sans-serif`; if ('letterSpacing' in x) x.letterSpacing = Math.round(s * .12) + 'px';
          x.globalAlpha = .8; x.fillText(t, W / 2, y + sSize * .45);
        }
        x.restore();
      },
    };
  }
  async function register(cfg) {
    const imgs = { bg: await loadImg(cfg.bgImg), overlay: await loadImg(cfg.overlay), logo: await loadImg(cfg.logo), design: await loadImg(cfg.design) };
    const t = build(cfg, imgs), T = PB.templates, i = T.findIndex(x => x.id === cfg.id);
    if (i >= 0) T[i] = t; else T.unshift(t);
    return t;
  }
  async function load() {
    try {
      list = (await idbAll()) || [];
      // pindahan dari penyimpanan lama (localStorage, penuh di ±5 MB)
      let old = []; try { old = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
      if (old.length) { for (const c of old) if (!list.some(x => x.id === c.id)) { c.updated = c.updated || Date.now(); c.cloud = false; list.push(c); await idbPut(c); } localStorage.removeItem(KEY); }
    } catch (e) { try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (er) { list = []; } }
    sortList();
    for (const cfg of read().reverse()) { try { await register(cfg); } catch (e) {} }
  }

  /* ---------- kecilkan gambar unggahan agar muat di penyimpanan ---------- */
  function shrink(file, maxSide, type, q) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => { const i = new Image(); i.onload = () => {
        const s = Math.min(1, maxSide / Math.max(i.width, i.height)), c = document.createElement('canvas');
        c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        res(c.toDataURL(type, q));
      }; i.onerror = () => rej(new Error('Gambar tidak bisa dibaca')); i.src = fr.result; };
      fr.onerror = () => rej(fr.error); fr.readAsDataURL(file);
    });
  }

  /* ---------- watermark ---------- */
  let wmLogo = null; const wmLogoSrc = () => { try { return localStorage.getItem(LOGO_KEY) || ''; } catch (e) { return ''; } };
  async function prepWatermark() { wmLogo = await loadImg(wmLogoSrc()); }
  function watermark(x, W, H, S, posOverride, area) {
    if (!S.wm) return;
    const d = new Date(), M = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const txt = (S.wmText || '').trim() || [S.title, `${d.getDate()} ${M[d.getMonth()]} ${d.getFullYear()}`].filter(Boolean).join(' · ');
    const pos = posOverride || S.wmPos || 'br', u = Math.max(W, H);
    const fs = Math.max(14, Math.round(u * .017)), padX = fs * .8, padY = fs * .45, gap = fs * .5;
    x.save(); x.font = `600 ${fs}px Inter, system-ui, sans-serif`; x.textBaseline = 'middle';
    const tw = x.measureText(txt).width, lh = wmLogo ? fs * 1.5 : 0, lw = wmLogo ? lh * wmLogo.width / wmLogo.height : 0;
    const bw = padX * 2 + tw + (lw ? lw + gap : 0), bh = Math.max(fs, lh) + padY * 2, m = Math.round(u * .022);
    const A = area || { x: 0, y: 0, w: W, h: H };
    const bx = pos.endsWith('l') ? A.x + m : pos.endsWith('c') ? A.x + (A.w - bw) / 2 : A.x + A.w - bw - m, by = pos.startsWith('t') ? A.y + m : A.y + A.h - bh - m;
    x.globalAlpha = .9; x.fillStyle = 'rgba(15,10,20,.42)';
    x.beginPath(); if (x.roundRect) x.roundRect(bx, by, bw, bh, bh / 2); else x.rect(bx, by, bw, bh); x.fill();
    x.globalAlpha = 1; let cx = bx + padX;
    if (wmLogo) { x.drawImage(wmLogo, cx, by + (bh - lh) / 2, lw, lh); cx += lw + gap; }
    x.fillStyle = 'rgba(255,255,255,.95)'; x.textAlign = 'left'; x.fillText(txt, cx, by + bh / 2 + 1);
    x.restore();
  }

  /* ---------- studio ---------- */
  function css() {
    if (document.getElementById('pbcCss')) return;
    const s = document.createElement('style'); s.id = 'pbcCss';
    s.textContent = `
    #studioDlg{border:none;padding:0;border-radius:28px;width:min(1040px,95vw);max-height:92vh;color:#fff;
      background:linear-gradient(180deg,rgba(58,40,78,.86),rgba(28,18,40,.92));-webkit-backdrop-filter:blur(26px) saturate(1.6);backdrop-filter:blur(26px) saturate(1.6);
      box-shadow:0 30px 80px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.3);outline:1px solid rgba(255,255,255,.22)}
    #studioDlg::backdrop{background:rgba(10,6,16,.55)}
    #studioDlg .sh{display:flex;align-items:center;justify-content:space-between;padding:18px 24px;border-bottom:1px solid rgba(255,255,255,.12)}
    #studioDlg h2{font:600 26px Fraunces,serif;margin:0}
    #studioDlg .sx{background:none;border:none;color:#fff;font-size:30px;cursor:pointer;line-height:1}
    #studioDlg .sb{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:22px;padding:20px 24px 24px;max-height:calc(92vh - 70px);overflow:auto}
    #studioDlg .pv{display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.25);border-radius:18px;padding:14px;min-height:320px}
    #studioDlg .pv canvas{max-width:100%;max-height:62vh;border-radius:6px;box-shadow:0 14px 40px rgba(0,0,0,.45)}
    #studioDlg .f{margin-bottom:14px}
    #studioDlg .f>label{display:block;font:600 12px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.65);margin-bottom:7px}
    #studioDlg input[type=text]{width:100%;box-sizing:border-box;padding:11px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;font:500 15px Inter,sans-serif}
    #studioDlg .chips{display:flex;flex-wrap:wrap;gap:7px}
    #studioDlg .c{border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;border-radius:999px;padding:8px 13px;font:600 13px Inter,sans-serif;cursor:pointer}
    #studioDlg .c[aria-pressed=true]{background:linear-gradient(180deg,#ffd27a,#f0a53a);color:#3a2200;border-color:transparent}
    #studioDlg .sw{width:34px;height:34px;border-radius:50%;padding:0;border:2px solid rgba(255,255,255,.35);cursor:pointer}
    #studioDlg .sw[aria-pressed=true]{outline:3px solid #ffd27a;outline-offset:2px}
    #studioDlg .up{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
    #studioDlg .up small{color:rgba(255,255,255,.6);font:400 12px Inter,sans-serif}
    #studioDlg .row{display:flex;gap:10px;justify-content:flex-end;margin-top:8px;flex-wrap:wrap}
    #studioDlg button.b{border:none;border-radius:999px;padding:11px 18px;font:600 14px Inter,sans-serif;cursor:pointer;background:rgba(255,255,255,.14);color:#fff}
    #studioDlg button.b.go{background:linear-gradient(180deg,#ffd27a,#f0a53a);color:#3a2200}
    #studioDlg button.b.del{background:rgba(255,80,80,.22)}
    #studioDlg .mine{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
    #studioDlg .dz{background:rgba(255,210,122,.08);border:1px dashed rgba(255,210,122,.45);border-radius:14px;padding:12px}
    #studioDlg .dz .ok{font:600 13px/1.4 Inter,sans-serif;color:#b9f6ca;margin-bottom:8px}
    #studioDlg .c.go2{background:linear-gradient(180deg,#ffd27a,#f0a53a);color:#3a2200;border:0}
    #studioDlg .dbs{font:500 13px/1.5 Inter,sans-serif;color:#e8dccd;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:10px 12px;margin-bottom:14px}
    #studioDlg .dbs .warn{color:#ffd27a}#studioDlg .dbs b{color:#fff}
    #studioDlg .lnk{border:0;background:none;color:#ffd27a;font:600 13px Inter,sans-serif;text-decoration:underline;cursor:pointer;padding:0 2px}
    #studioDlg .msg{font:500 13px Inter,sans-serif;color:#ffd27a;min-height:18px;margin-top:6px}
    @media (max-width:760px){#studioDlg .sb{grid-template-columns:1fr}}`;
    document.head.appendChild(s);
  }
  const blank = S => ({ id: '', name: 'Template Saya', layout: 'L1', bg: 'cream', bgImg: '', overlay: '', logo: '', font: 'serif', color: 'auto', title: '', sub: '', round: true, design: '', dw: 0, dh: 0, slots: [] });

  async function openStudio(o) {
    css();
    let d = document.getElementById('studioDlg');
    if (!d) { d = document.createElement('dialog'); d.id = 'studioDlg'; document.body.appendChild(d); }
    let cfg = blank(), dirty = false;
    const ph = [0, 1, 2, 3].map(i => PB.placeholder(i));
    const chips = (name, obj, cur) => Object.entries(obj).map(([k, v]) => `<button class="c" data-k="${name}" data-v="${k}" aria-pressed="${k === cur}">${v.label}</button>`).join('');
    const sw = cur => Object.entries(BGS).map(([k, v]) => `<button class="sw" title="${v.label}" data-k="bg" data-v="${k}" aria-pressed="${k === cur && !cfg.bgImg}" style="background:${v.paint || `linear-gradient(135deg,${v.grad.join(',')})`}"></button>`).join('');
    const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    function dbLine() {
      const nCloud = list.filter(t => t.cloud).length, nLocal = list.length - nCloud;
      if (!api()) return '📱 Google Drive belum dihubungkan — template hanya tersimpan di perangkat ini.';
      if (syncing) return '⟳ Menyinkronkan dengan database…';
      if (lastSync.ok === false) return `⚠️ Database tidak bisa dihubungi (${esc(lastSync.err)}). <button class="lnk" data-sync="1">Coba lagi</button>`;
      const head = `☁️ <b>Database template</b> di Google Drive: ${nCloud} template`;
      if (!canWrite()) return head + '. <span class="warn">Isi <b>kata kunci panitia</b> di Pengaturan agar bisa menyimpan & menghapus template di database.</span>' + (nLocal ? ` (${nLocal} hanya di perangkat ini)` : '');
      return head + (nLocal ? `, ${nLocal} belum terunggah.` : ' · semua tersinkron ✓') + ` <button class="lnk" data-sync="1">⟳ Sinkronkan</button>`;
    }
    function render() {
      const isImg = cfg.layout === 'IMG' && cfg.design && cfg.slots && cfg.slots.length;
      d.innerHTML = `<div class="sh"><h2>Studio Template</h2><button class="sx" aria-label="Tutup">&times;</button></div>
      <div class="sb"><div class="pv"><canvas id="scv"></canvas></div><div>
        <div class="dbs" id="sDb">${dbLine()}</div>
        ${list.length ? `<div class="f"><label>Template di database</label><div class="mine">${list.map(t => `<button class="c" data-edit="${t.id}" aria-pressed="${t.id === cfg.id}" title="${t.cloud ? 'Tersimpan di database (Google Drive)' : 'Baru ada di perangkat ini'}">${t.cloud ? '☁️' : '📱'} ${esc(t.name)}</button>`).join('')}<button class="c" data-new="1">+ Baru</button></div></div>` : ''}
        <div class="f"><label>Nama template</label><input type="text" id="sName" maxlength="28" value="${esc(cfg.name)}"></div>
        <div class="f dz"><label>Desain sendiri dari Gemini, Canva, dll.</label>
          ${isImg ? `<div class="ok">✓ ${cfg.slots.length} kotak foto ditemukan — foto dipasang otomatis di kotak putih desainmu.</div>
            <div class="up"><button class="c" data-up="design">⬆ Ganti desain…</button><button class="c" data-clear="design">Hapus desain</button></div>`
          : `<div class="up"><button class="c go2" data-up="design">⬆ Unggah desain bingkai…</button><small>Gambar dengan kotak foto <b>putih</b> atau transparan</small></div>`}
        </div>
        ${isImg ? '' : `        <div class="f"><label>Tata letak</label><div class="chips">${chips('layout', LAYOUTS, cfg.layout)}</div></div>
        <div class="f"><label>Latar</label><div class="chips">${sw(cfg.bg)}</div>
          <div class="up" style="margin-top:8px"><button class="c" data-up="bgImg">🖼 Gambar latar…</button>${cfg.bgImg ? '<button class="c" data-clear="bgImg">Hapus gambar</button>' : ''}</div></div>
        <div class="f"><label>Logo acara (opsional)</label><div class="up"><button class="c" data-up="logo">⬆ Unggah logo…</button>${cfg.logo ? '<button class="c" data-clear="logo">Hapus logo</button>' : ''}<small>PNG transparan paling bagus</small></div></div>
        <div class="f"><label>Bingkai PNG dari Canva dll. (opsional)</label><div class="up"><button class="c" data-up="overlay">⬆ Unggah bingkai…</button>${cfg.overlay ? '<button class="c" data-clear="overlay">Hapus bingkai</button>' : ''}<small>Dipasang di atas foto, ukuran penuh</small></div></div>
        <div class="f"><label>Tulisan</label><input type="text" id="sTitle" placeholder="Judul (kosong = ikut judul acara)" value="${cfg.title.replace(/"/g, '&quot;')}" style="margin-bottom:8px">
          <input type="text" id="sSub" placeholder="Keterangan (kosong = ikut keterangan acara)" value="${cfg.sub.replace(/"/g, '&quot;')}"></div>
        <div class="f"><label>Gaya huruf</label><div class="chips">${chips('font', FONTS, cfg.font)}</div></div>
        <div class="f"><label>Warna tulisan</label><div class="chips">${[['auto', 'Otomatis'], ['#2B1D14', 'Gelap'], ['#FFFFFF', 'Putih'], ['#B8862E', 'Emas'], ['#C2185B', 'Merah muda']].map(([v, l]) => `<button class="c" data-k="color" data-v="${v}" aria-pressed="${v === cfg.color}">${l}</button>`).join('')}</div></div>
`}
        <div class="row">${cfg.id ? '<button class="b del" id="sDel">Hapus template</button>' : ''}<button class="b" id="sCancel">Tutup</button><button class="b go" id="sSave">${cfg.id ? 'Simpan perubahan' : 'Simpan & pakai'}</button></div>
        <div class="msg" id="sMsg"></div>
      </div></div><input type="file" id="sFile" accept="image/*" hidden>`;
      bind(); draw();
    }
    async function draw() {
      const t = build(cfg, { bg: await loadImg(cfg.bgImg), overlay: await loadImg(cfg.overlay), logo: await loadImg(cfg.logo), design: await loadImg(cfg.design) });
      const S = Object.assign({}, o.S); const c = await PB.compose(t, ph, S);
      const cv = d.querySelector('#scv'); if (!cv) return; cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0);
    }
    function bind() {
      const msg = t => { const m = d.querySelector('#sMsg'); if (m) m.textContent = t; };
      d.querySelector('.sx').onclick = d.querySelector('#sCancel').onclick = () => d.close();
      d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { cfg[b.dataset.k] = b.dataset.v; if (b.dataset.k === 'bg') cfg.bgImg = ''; dirty = true; render(); });
      d.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => { cfg = Object.assign(blank(), read().find(t => t.id === b.dataset.edit)); render(); });
      d.querySelector('[data-new]') && (d.querySelector('[data-new]').onclick = () => { cfg = blank(); render(); });
      d.querySelectorAll('[data-clear]').forEach(b => b.onclick = () => { cfg[b.dataset.clear] = ''; if (b.dataset.clear === 'design') { cfg.layout = 'L1'; cfg.slots = []; } render(); });
      ['sName', 'sTitle', 'sSub'].forEach(id => d.querySelector('#' + id) && (d.querySelector('#' + id).oninput = e => {
        cfg[id === 'sName' ? 'name' : id === 'sTitle' ? 'title' : 'sub'] = e.target.value; if (id !== 'sName') draw();
      }));
      const file = d.querySelector('#sFile'); let target = '';
      d.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { target = b.dataset.up; file.value = ''; file.click(); });
      file.onchange = async () => {
        const f = file.files[0]; if (!f) return; msg('Memproses gambar…');
        if (target === 'design') {
          msg('Mencari kotak foto di desain…');
          try {
            const img = await fileToImg(f); await new Promise(r => setTimeout(r, 30));
            const r = analyzeDesign(img);
            if (!r.slots.length) return msg('Kotak foto tidak ditemukan. Pastikan desain punya kotak foto berwarna putih polos (atau transparan) yang dikelilingi bingkai.');
            Object.assign(cfg, { layout: 'IMG', design: r.src, dw: r.w, dh: r.h, slots: r.slots });
            if (!cfg.id && (!cfg.name || cfg.name === 'Template Saya')) cfg.name = (f.name || 'Desain').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 28);
            render(); msg(`✓ ${r.slots.length} kotak foto ditemukan.`);
          } catch (e) { msg(e.message || 'Gagal membaca desain'); }
          return;
        }
        try {
          const L = LAYOUTS[cfg.layout];
          cfg[target] = target === 'logo' ? await shrink(f, 600, 'image/png') : target === 'overlay' ? await shrink(f, Math.max(L.w, L.h), 'image/png') : await shrink(f, 1800, 'image/jpeg', .85);
          render();
        } catch (e) { msg(e.message || 'Gagal membaca gambar'); }
      };
      d.querySelector('#sSave').onclick = async () => {
        cfg.name = (cfg.name || '').trim() || 'Template Saya';
        if (!cfg.id) cfg.id = 'c_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        cfg.updated = Date.now(); cfg.cloud = false;
        const btn = d.querySelector('#sSave'); btn.disabled = true;
        try { await putLocal(cfg); } catch (e) { btn.disabled = false; return msg('Gagal menyimpan di perangkat: ' + (e.message || e)); }
        await register(cfg);
        let note = '';
        if (canWrite()) { msg('Menyimpan ke database…'); try { await pushOne(cfg); note = 'db'; } catch (e) { note = 'Tersimpan di perangkat, tapi belum masuk database (' + e.message + '). Akan dicoba lagi otomatis.'; } }
        else note = api() ? 'Tersimpan di perangkat ini. Isi kata kunci panitia di Pengaturan agar masuk database.' : 'Tersimpan di perangkat ini.';
        o.onSaved && o.onSaved(cfg.id, note); d.close();
      };
      const del = d.querySelector('#sDel');
      if (del) del.onclick = async () => {
        const saved = list.find(t => t.id === cfg.id);
        if (saved && saved.cloud && !canWrite()) return msg('Template ini ada di database. Untuk menghapusnya, isi kata kunci panitia di Pengaturan.');
        if (!confirm(`Hapus template "${cfg.name}"${saved && saved.cloud ? ' dari database (semua perangkat)' : ''}?`)) return;
        if (saved && saved.cloud) { msg('Menghapus dari database…'); try { await remote('tplDelete', { id: cfg.id }); } catch (e) { return msg('Gagal menghapus: ' + e.message); } }
        await dropLocal(cfg.id);
        o.onSaved && o.onSaved(null); cfg = blank(); render();
      };
      d.querySelectorAll('[data-sync]').forEach(b => b.onclick = async () => { const p = sync(); render(); await p; render(); });
    }
    if (o.edit) cfg = Object.assign(blank(), read().find(t => t.id === o.edit) || {});
    render(); d.showModal();
    if (api() && !syncing && Date.now() - lastSync.at > 15000) { const p = sync(); render(); p.then(() => d.open && render()); }
  }

  window.PBCustom = { load, sync, configure, status: () => ({ ...lastSync, total: list.length, cloud: list.filter(t => t.cloud).length }), openStudio, watermark, prepWatermark, shrink, LOGO_KEY, isCustom: id => /^c_/.test(id || '') };
})();
