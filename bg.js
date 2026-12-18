/* Ganti latar belakang tanpa green screen.
   Orang dipisahkan dari latar oleh MediaPipe Selfie Segmentation (Apache-2.0, disimpan di folder seg/),
   lalu ditempel di atas latar yang digambar sendiri (semua gambar latar di sini orisinal, digambar dengan kode). */
(function () {
  const LIST = {
    none:    { label: 'Asli' },
    blur:    { label: '🌫️ Blur halus' },
    studio:  { label: '📸 Studio' },
    pantai:  { label: '🌅 Pantai senja' },
    gunung:  { label: '🏔️ Pegunungan' },
    taman:   { label: '🌸 Taman bunga' },
    pesta:   { label: '🎉 Pesta', anim: true },
    salju:   { label: '❄️ Salju', anim: true },
    malam:   { label: '🌙 Langit bintang', anim: true },
    lebaran: { label: '🕌 Lebaran', anim: true },
    custom:  { label: '🖼️ Foto sendiri' }
  };
  const CUSTOM_KEY = 'pb-bg-custom';
  const api = { LIST, state: 'idle', CUSTOM_KEY };

  /* ---------- model ---------- */
  let seg = null, loading = null, waiter = null, chain = Promise.resolve();
  api.load = function () {
    if (loading) return loading;
    api.state = 'loading';
    loading = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = 'seg/selfie_segmentation.js';
      s.onload = res; s.onerror = () => rej(new Error('model latar gagal dimuat'));
      document.head.appendChild(s);
    }).then(async () => {
      seg = new window.SelfieSegmentation({ locateFile: f => 'seg/' + f });
      seg.setOptions({ modelSelection: 0, selfieMode: false });
      seg.onResults(r => { const w = waiter; waiter = null; w && w(r.segmentationMask); });
      await seg.initialize();
      const warm = document.createElement('canvas'); warm.width = 320; warm.height = 320;   // pemanasan sekali
      await seg.send({ image: warm });
      api.state = 'ready';
    }).catch(e => { api.state = 'error'; loading = null; throw e; });
    return loading;
  };

  /* masker (alpha = orang). Gambar diperkecil dulu: cepat & cukup untuk tepi yang halus. */
  const inC = document.createElement('canvas'), IN = 320;
  api.segment = function (img, max = 512) {
    const run = () => new Promise((res, rej) => {
      /* ukuran masukan selalu sama (model bekerja di 256×256): tidak ada inisialisasi ulang yang lambat saat ukuran berubah */
      if (inC.width !== IN) { inC.width = IN; inC.height = IN; }
      inC.getContext('2d').drawImage(img, 0, 0, IN, IN);
      const to = setTimeout(() => { waiter = null; rej(new Error('segmentasi terlalu lama')); }, 15000);
      waiter = m => {
        clearTimeout(to);
        const out = document.createElement('canvas'); out.width = m.width; out.height = m.height;
        const x = out.getContext('2d', { willReadFrequently: true }); x.drawImage(m, 0, 0);
        res(refine(out, x));
      };
      seg.send({ image: inC }).catch(e => { clearTimeout(to); waiter = null; rej(e); });
    });
    const p = chain.then(run, run); chain = p.catch(() => {}); return p;
  };
  /* rapikan tepi: alpha dibuat sedikit lebih tegas supaya tidak ada "hantu" latar lama */
  const LUT = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) { const t = Math.min(1, Math.max(0, (i / 255 - .32) / .42)); LUT[i] = Math.round(255 * t * t * (3 - 2 * t)); }
  function refine(c, x) {
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = LUT[p[i + 3]]; }
    x.putImageData(d, 0, 0); return c;
  }
  /* pratinjau: haluskan kedipan masker antar-frame */
  api.blendMask = function (prev, next, k = .35) {
    if (!prev || prev.width !== next.width || prev.height !== next.height) return next;
    const x = next.getContext('2d'); x.globalAlpha = k; x.drawImage(prev, 0, 0); x.globalAlpha = 1; return next;
  };

  /* ---------- latar ---------- */
  const rnd = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const lin = (x, x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const rad = (x, cx, cy, r0, r1, stops) => { const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const glow = (x, cx, cy, r, col, a = 1) => { x.save(); x.globalAlpha = a; x.fillStyle = rad(x, cx, cy, 0, r, [[0, col], [1, col.replace(/[\d.]+\)$/, '0)')]]); x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore(); };
  const ridge = (x, W, H, base, amp, seed, col, step) => {
    const r = rnd(seed); x.fillStyle = col; x.beginPath(); x.moveTo(0, H);
    let y = base; for (let px = 0; px <= W + step; px += step) { y += (r() - .5) * amp; y = Math.min(base + amp, Math.max(base - amp * 1.6, y)); x.lineTo(px, y); }
    x.lineTo(W, H); x.closePath(); x.fill();
  };

  const PAINT = {
    studio(x, W, H, u) {
      x.fillStyle = rad(x, W / 2, H * .42, 0, Math.max(W, H) * .75, [[0, '#efe8de'], [.45, '#cfc5b8'], [1, '#6f665d']]); x.fillRect(0, 0, W, H);
      x.fillStyle = lin(x, 0, H * .78, 0, H, [[0, 'rgba(60,50,40,0)'], [1, 'rgba(60,50,40,.35)']]); x.fillRect(0, H * .78, W, H * .22);
      glow(x, W * .28, H * .3, u * .6, 'rgba(255,248,235,.55)');
    },
    pantai(x, W, H, u) {
      const hz = H * .6;
      x.fillStyle = lin(x, 0, 0, 0, hz, [[0, '#2d1d52'], [.38, '#8d3f7a'], [.7, '#f2716a'], [1, '#ffc37d']]); x.fillRect(0, 0, W, hz);
      glow(x, W * .5, hz - u * .02, u * .55, 'rgba(255,214,140,.85)');
      x.fillStyle = '#ffe3a6'; x.beginPath(); x.arc(W * .5, hz - u * .02, u * .085, 0, 7); x.fill();
      x.fillStyle = 'rgba(70,30,70,.55)'; [[.08, .2, .05], [.78, .26, .04]].forEach(([a, b, h]) => { x.beginPath(); x.ellipse(W * (a + b / 2), hz, W * b / 2, u * h, 0, Math.PI, 0); x.fill(); });
      x.fillStyle = lin(x, 0, hz, 0, H, [[0, '#7a4c8a'], [.35, '#3b3470'], [1, '#141a3d']]); x.fillRect(0, hz, W, H - hz);
      const r = rnd(7); x.fillStyle = 'rgba(255,214,150,.55)';
      for (let i = 0; i < 70; i++) { const yy = hz + Math.pow(r(), 1.6) * (H - hz) * .9, spread = (yy - hz) / (H - hz); const w = u * (.02 + r() * .08) * (1 + spread * 2); x.fillRect(W * .5 + (r() - .5) * u * (.15 + spread * .9) - w / 2, yy, w, Math.max(1, u * .004)); }
      x.fillStyle = lin(x, 0, H * .9, 0, H, [[0, '#2a1d2e'], [1, '#120c18']]); x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .9); x.quadraticCurveTo(W * .5, H * .86, W, H * .92); x.lineTo(W, H); x.fill();
      const palm = (bx, by, s, dir) => {
        x.strokeStyle = '#130c17'; x.lineCap = 'round'; x.lineWidth = s * .055;
        const tx = bx + dir * s * .28, ty = by - s; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + dir * s * .02, by - s * .6, tx, ty); x.stroke();
        x.fillStyle = '#130c17';
        for (let k = 0; k < 7; k++) {
          const a = -Math.PI / 2 + (k - 3) * .5 + (dir > 0 ? .15 : -.15), L = s * (.55 + (k % 2) * .12);
          const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .55 + L * .32;
          x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(tx + Math.cos(a) * L * .55, ty + Math.sin(a) * L * .55 - s * .1, ex, ey);
          x.quadraticCurveTo(tx + Math.cos(a) * L * .5, ty + Math.sin(a) * L * .4, tx, ty + s * .02); x.fill();
        }
      };
      palm(W * .05, H * 1.02, u * .5, 1); palm(W * .96, H * 1.03, u * .42, -1);
    },
    gunung(x, W, H, u) {
      x.fillStyle = lin(x, 0, 0, 0, H * .7, [[0, '#7fb9e8'], [.6, '#cfe6f2'], [1, '#fff1dc']]); x.fillRect(0, 0, W, H);
      glow(x, W * .72, H * .22, u * .5, 'rgba(255,240,205,.9)');
      [[.5, .07, 11, '#9fb5cc'], [.58, .08, 23, '#7c97b2'], [.68, .07, 37, '#5a7792'], [.8, .06, 41, '#3d5a73'], [.92, .05, 53, '#2a4257']]
        .forEach(([b, a, s, c], i) => { ridge(x, W, H, H * b, u * a * 2.2, s, c, W / (26 - i * 3));
          if (i < 4) { x.fillStyle = lin(x, 0, H * b - u * .12, 0, H, [[0, 'rgba(235,242,248,0)'], [.5, 'rgba(235,242,248,.28)'], [1, 'rgba(235,242,248,.1)']]); x.fillRect(0, H * b - u * .12, W, H); } });
      x.strokeStyle = 'rgba(40,50,70,.7)'; x.lineWidth = Math.max(1.5, u * .004); x.lineCap = 'round';
      [[.18, .2], [.23, .17], [.27, .22], [.8, .32]].forEach(([a, b]) => { const s = u * .018, bx = W * a, by = H * b; x.beginPath(); x.moveTo(bx - s, by - s * .5); x.quadraticCurveTo(bx - s * .4, by - s * .7, bx, by); x.quadraticCurveTo(bx + s * .4, by - s * .7, bx + s, by - s * .5); x.stroke(); });
    },
    taman(x, W, H, u) {
      x.fillStyle = lin(x, 0, 0, 0, H, [[0, '#d7ecc4'], [.45, '#9cc98a'], [1, '#3e6f3b']]); x.fillRect(0, 0, W, H);
      const r = rnd(5);
      for (let i = 0; i < 46; i++) glow(x, r() * W, r() * H * .8, u * (.04 + r() * .1), r() < .5 ? 'rgba(255,255,230,.6)' : 'rgba(200,240,180,.55)', .9);
      const flower = (cx, cy, s, col) => { x.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k * 1.2566; x.beginPath(); x.ellipse(cx + Math.cos(a) * s * .55, cy + Math.sin(a) * s * .55, s * .5, s * .32, a, 0, 7); x.fill(); } x.fillStyle = '#f7c948'; x.beginPath(); x.arc(cx, cy, s * .28, 0, 7); x.fill(); };
      const cols = ['#ff8fb1', '#ffffff', '#ffb3c7', '#f5a3ff', '#ffd1dc'];
      for (let i = 0; i < 90; i++) { const side = r(), xx = side < .5 ? r() * W * .3 : W - r() * W * .3, yy = H * (.55 + r() * .45); flower(xx, yy, u * (.02 + r() * .035) * (yy / H), cols[i % cols.length]); }
      for (let i = 0; i < 40; i++) flower(r() * W, H * (.86 + r() * .14), u * (.025 + r() * .03), cols[i % cols.length]);
    },
    pesta(x, W, H, u, t) {
      x.fillStyle = rad(x, W / 2, H * .45, 0, Math.max(W, H) * .8, [[0, '#3b1456'], [.6, '#1d0a2c'], [1, '#0a0410']]); x.fillRect(0, 0, W, H);
      for (let row = 0; row < 2; row++) {
        const y0 = H * (.07 + row * .1), sag = H * (.07 + row * .02); x.strokeStyle = 'rgba(30,20,30,.9)'; x.lineWidth = Math.max(1, u * .003);
        x.beginPath(); x.moveTo(0, y0); x.quadraticCurveTo(W / 2, y0 + sag * 2, W, y0); x.stroke();
      }
    },
    salju(x, W, H, u, t) {
      x.fillStyle = lin(x, 0, 0, 0, H, [[0, '#0a1a36'], [.6, '#23477a'], [1, '#6d8fb8']]); x.fillRect(0, 0, W, H);
      glow(x, W * .78, H * .16, u * .3, 'rgba(220,235,255,.55)'); x.fillStyle = '#eef4ff'; x.beginPath(); x.arc(W * .78, H * .16, u * .05, 0, 7); x.fill();
      const r = rnd(9);
      const pine = (cx, base, h) => { x.fillStyle = '#0d2238'; for (let k = 0; k < 4; k++) { const yy = base - h * (k * .22), w = h * (.42 - k * .08); x.beginPath(); x.moveTo(cx, yy - h * .42); x.lineTo(cx - w, yy); x.lineTo(cx + w, yy); x.fill();
          x.fillStyle = 'rgba(235,244,255,.85)'; x.beginPath(); x.moveTo(cx, yy - h * .42); x.lineTo(cx - w * .5, yy - h * .2); x.lineTo(cx + w * .4, yy - h * .22); x.fill(); x.fillStyle = '#0d2238'; } };
      for (let i = 0; i < 9; i++) { const left = i % 2 === 0, cx = left ? r() * W * .28 : W - r() * W * .28; pine(cx, H * (.8 + r() * .12), u * (.25 + r() * .25)); }
      x.fillStyle = lin(x, 0, H * .86, 0, H, [[0, '#dfe9f7'], [1, '#b8cbe4']]); x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .9); x.quadraticCurveTo(W * .3, H * .85, W * .6, H * .9); x.quadraticCurveTo(W * .85, H * .94, W, H * .88); x.lineTo(W, H); x.fill();
    },
    malam(x, W, H, u, t) {
      x.fillStyle = lin(x, 0, 0, 0, H, [[0, '#040714'], [.55, '#141a46'], [1, '#43285e']]); x.fillRect(0, 0, W, H);
      x.save(); x.translate(W * .5, H * .4); x.rotate(-.5); x.fillStyle = rad(x, 0, 0, 0, Math.max(W, H) * .6, [[0, 'rgba(150,140,255,.18)'], [1, 'rgba(0,0,0,0)']]); x.scale(1, .25); x.beginPath(); x.arc(0, 0, Math.max(W, H) * .6, 0, 7); x.fill(); x.restore();
      x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(W * .2, H * .18, u * .06, 0, 7); x.fill(); x.fillStyle = '#0c1130'; x.beginPath(); x.arc(W * .2 + u * .025, H * .18 - u * .012, u * .055, 0, 7); x.fill();
      glow(x, W * .2, H * .18, u * .22, 'rgba(255,240,200,.18)');
      ridge(x, W, H, H * .93, u * .04, 77, '#0b0e22', W / 30);
    },
    lebaran(x, W, H, u, t) {
      x.fillStyle = lin(x, 0, 0, 0, H, [[0, '#062a20'], [.6, '#0d4a37'], [1, '#14634a']]); x.fillRect(0, 0, W, H);
      glow(x, W * .5, H * .62, u * .9, 'rgba(255,214,120,.22)');
      const gold = lin(x, 0, 0, 0, H, [[0, '#ffe39a'], [1, '#d9a441']]);
      x.fillStyle = gold; x.beginPath(); x.arc(W * .8, H * .2, u * .075, 0, 7); x.fill(); x.fillStyle = '#073024'; x.beginPath(); x.arc(W * .8 + u * .03, H * .2 - u * .015, u * .066, 0, 7); x.fill();
      const star = (cx, cy, s) => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? s * .45 : s; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); };
      x.fillStyle = gold; star(W * .865, H * .155, u * .022);
      const ket = (cx, cy, s, sw) => { x.strokeStyle = 'rgba(255,214,120,.8)'; x.lineWidth = Math.max(1, u * .002); x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx + sw, cy - s); x.stroke();
        x.save(); x.translate(cx + sw, cy); x.rotate(sw / (s * 6)); x.fillStyle = '#c9a54a'; x.beginPath(); x.moveTo(0, -s); x.lineTo(s * .75, 0); x.lineTo(0, s); x.lineTo(-s * .75, 0); x.fill();
        x.strokeStyle = '#6e8f2e'; x.lineWidth = s * .12; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(-s * .75 + (k + 2) * s * .19, -s * .25 * (2 - Math.abs(k)) / 2 - s * .5 + Math.abs(k) * s * .25); x.lineTo(s * .02 + k * s * .19, s * .6 - Math.abs(k) * s * .2); x.stroke(); }
        x.strokeStyle = 'rgba(255,240,190,.6)'; x.lineWidth = s * .05; x.beginPath(); x.moveTo(0, -s); x.lineTo(s * .75, 0); x.lineTo(0, s); x.lineTo(-s * .75, 0); x.closePath(); x.stroke(); x.restore(); };
      [[.08, .2], [.18, .3], [.9, .34], [.97, .22]].forEach(([a, b], i) => ket(W * a, H * b, u * .045, Math.sin(t * .06 + i) * u * .01));
      const lamp = (cx, cy, s, on) => { glow(x, cx, cy, s * 3, 'rgba(255,200,100,.5)', on); x.fillStyle = '#e9b44c'; x.beginPath(); x.moveTo(cx - s * .6, cy - s); x.lineTo(cx + s * .6, cy - s); x.lineTo(cx + s * .8, cy + s * .4); x.lineTo(cx, cy + s * 1.1); x.lineTo(cx - s * .8, cy + s * .4); x.fill(); x.fillStyle = `rgba(255,245,200,${.6 + .4 * on})`; x.fillRect(cx - s * .35, cy - s * .6, s * .7, s * .8); };
      [[.3, .12], [.7, .1]].forEach(([a, b], i) => { x.strokeStyle = 'rgba(255,214,120,.7)'; x.beginPath(); x.moveTo(W * a, 0); x.lineTo(W * a, H * b - u * .03); x.stroke(); lamp(W * a, H * b, u * .03, .6 + .4 * Math.sin(t * .1 + i * 2)); });
      const base = H * .97, M = '#04201a';
      x.fillStyle = M; x.fillRect(0, base - u * .05, W, H);
      const dome = (cx, w, h, yb) => { x.beginPath(); x.moveTo(cx - w, yb); x.bezierCurveTo(cx - w, yb - h * .7, cx - w * .2, yb - h * .85, cx, yb - h); x.bezierCurveTo(cx + w * .2, yb - h * .85, cx + w, yb - h * .7, cx + w, yb); x.fill(); x.fillRect(cx - u * .003, yb - h - u * .04, u * .006, u * .04); };
      const minar = (cx, h) => { x.fillRect(cx - u * .018, base - h, u * .036, h); x.fillRect(cx - u * .028, base - h * .7, u * .056, u * .012); dome(cx, u * .022, u * .05, base - h); };
      [[.03, .55], [.97, .55], [.17, .4], [.83, .4]].forEach(([a, h]) => minar(W * a, u * h));
      x.fillRect(W * .06, base - u * .14, W * .2, u * .14); x.fillRect(W * .74, base - u * .14, W * .2, u * .14);
      dome(W * .16, u * .07, u * .13, base - u * .14); dome(W * .84, u * .07, u * .13, base - u * .14);
      x.strokeStyle = 'rgba(255,214,120,.35)'; x.lineWidth = Math.max(1, u * .0025);
      x.beginPath(); x.moveTo(0, base - u * .05); x.lineTo(W, base - u * .05); x.stroke();
    }
  };

  const cache = new Map();
  function layer(id, W, H, t) {
    const key = id + W + 'x' + H;
    if (id === 'custom') return customLayer(W, H);
    let c = cache.get(key);
    if (!c) {
      c = document.createElement('canvas'); c.width = W; c.height = H;
      const u = Math.min(W, H) * 1.25; (PAINT[id] || PAINT.studio)(c.getContext('2d'), W, H, u, 0);
      if (cache.size > 14) cache.delete(cache.keys().next().value);
      cache.set(key, c);
    }
    return c;
  }
  /* partikel bergerak (salju turun, bintang berkelip) di atas lapisan diam */
  function overlay(x, id, W, H, t) {
    const u = Math.min(W, H) * 1.25;
    if (id === 'salju') { const r = rnd(21); x.fillStyle = 'rgba(255,255,255,.9)';
      for (let i = 0; i < 140; i++) { const sp = .4 + r() * .9, s = u * (.0025 + r() * .006), px = (r() * W + Math.sin(t * .03 * sp + i) * u * .02) % W, py = (r() * H + t * sp * H * .004) % H; x.globalAlpha = .5 + r() * .5; x.beginPath(); x.arc(px, py, s, 0, 7); x.fill(); } x.globalAlpha = 1; }
    if (id === 'malam') { const r = rnd(31); x.fillStyle = '#fff';
      for (let i = 0; i < 220; i++) { const px = r() * W, py = r() * H * .9, s = u * (.0015 + r() * .004), a = .35 + .65 * Math.abs(Math.sin(t * (.02 + r() * .05) + i)); x.globalAlpha = a; x.beginPath(); x.arc(px, py, s, 0, 7); x.fill(); } x.globalAlpha = 1;
      const k = (t * .7) % 400; if (k < 30) { const p = k / 30; x.strokeStyle = `rgba(255,255,255,${1 - p})`; x.lineWidth = u * .003; x.beginPath(); x.moveTo(W * (.55 + p * .3), H * (.08 + p * .12)); x.lineTo(W * (.55 + p * .3) - u * .08, H * (.08 + p * .12) - u * .03); x.stroke(); } }
    if (id === 'pesta') { const r = rnd(3), C = ['rgba(255,120,190,', 'rgba(255,205,110,', 'rgba(120,220,255,', 'rgba(190,140,255,'];
      for (let i = 0; i < 34; i++) { const ph = r() * 6.28, bx = r() * W, by = r() * H, br = u * (.04 + r() * .11); glow(x, bx, by, br, C[i % 4] + '.9)', .3 + .28 * Math.sin(t * .08 + ph)); }
      for (let row = 0; row < 2; row++) { const y0 = H * (.07 + row * .1), sag = H * (.07 + row * .02), n = Math.round(W / (u * .07));
        for (let k = 1; k < n; k++) { const p = k / n, bx = p * W, by = (1 - p) * (1 - p) * y0 + 2 * (1 - p) * p * (y0 + sag * 2) + p * p * y0 + u * .015, on = .55 + .45 * Math.sin(t * .15 + k * 1.7 + row);
          glow(x, bx, by, u * .05, 'rgba(255,214,140,.9)', on); x.fillStyle = `rgba(255,235,190,${.6 + on * .4})`; x.beginPath(); x.arc(bx, by, u * .009, 0, 7); x.fill(); } } }
    if (id === 'lebaran') { const r = rnd(4);
      for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,230,160,${.3 + .5 * Math.abs(Math.sin(t * .05 + i))})`; x.beginPath(); x.arc(r() * W, r() * H * .5, u * (.002 + r() * .004), 0, 7); x.fill(); }
      [[.3, .12], [.7, .1]].forEach(([a, b], i) => glow(x, W * a, H * b, u * .09, 'rgba(255,200,100,.5)', .3 + .3 * Math.sin(t * .1 + i * 2))); }
  }
  let customImg = null, customSrc = '';
  function customLayer(W, H) {
    let src = ''; try { src = localStorage.getItem(CUSTOM_KEY) || ''; } catch (e) {}
    const key = 'custom' + W + 'x' + H + src.length + src.slice(-24);
    let c = cache.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    if (src !== customSrc) { customSrc = src; customImg = null; if (src) { const im = new Image(); im.onload = () => { customImg = im; }; im.src = src; } }
    if (customImg && customImg.complete && customImg.naturalWidth) {
      const r = Math.max(W / customImg.naturalWidth, H / customImg.naturalHeight), w = customImg.naturalWidth * r, h = customImg.naturalHeight * r;
      x.drawImage(customImg, (W - w) / 2, (H - h) / 2, w, h); cache.set(key, c);
    } else PAINT.studio(x, W, H, Math.min(W, H) * 1.25);
    return c;
  }
  api.hasCustom = () => { try { return !!localStorage.getItem(CUSTOM_KEY); } catch (e) { return false; } };
  api.preloadCustom = () => new Promise(res => { let src = ''; try { src = localStorage.getItem(CUSTOM_KEY) || ''; } catch (e) {}
    if (!src) return res(); customSrc = src; const im = new Image(); im.onload = () => { customImg = im; res(); }; im.onerror = () => res(); im.src = src; });

  /* tempel: latar dulu, lalu orang (frame dipotong masker) di atasnya */
  const pC = document.createElement('canvas'), sC = document.createElement('canvas');
  api.compose = function (x, frame, mask, W, H, id, t = 0) {
    if (!id || id === 'none' || !mask) return;
    if (pC.width !== W || pC.height !== H) { pC.width = W; pC.height = H; }
    const p = pC.getContext('2d'); p.globalCompositeOperation = 'copy'; p.drawImage(frame, 0, 0, W, H);
    p.globalCompositeOperation = 'destination-in'; p.drawImage(mask, 0, 0, W, H); p.globalCompositeOperation = 'source-over';
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
    if (id === 'blur') {
      const sw = Math.max(8, Math.round(W / 14)), sh = Math.max(8, Math.round(H / 14)); sC.width = sw; sC.height = sh;
      const s = sC.getContext('2d'); s.imageSmoothingQuality = 'high'; s.drawImage(frame, 0, 0, sw, sh);
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(sC, 0, 0, W, H);
      x.fillStyle = 'rgba(255,245,230,.06)'; x.fillRect(0, 0, W, H);
    } else {
      x.drawImage(layer(id, W, H, t), 0, 0);
      if (LIST[id]?.anim) overlay(x, id, W, H, t);
    }
    /* bayangan lembut di belakang orang: menyatu dengan latar */
    x.globalAlpha = .28; x.filter !== undefined && (x.filter = 'blur(' + Math.round(Math.min(W, H) * .02) + 'px)');
    x.globalCompositeOperation = 'source-over'; x.drawImage(maskShadow(mask, W, H), Math.round(W * .008), Math.round(H * .012), W, H);
    x.filter = 'none'; x.globalAlpha = 1;
    x.drawImage(pC, 0, 0);
    x.restore();
  };
  const shC = document.createElement('canvas');
  function maskShadow(mask, W, H) {
    const sw = Math.round(W / 4), sh = Math.round(H / 4); if (shC.width !== sw || shC.height !== sh) { shC.width = sw; shC.height = sh; }
    const s = shC.getContext('2d'); s.globalCompositeOperation = 'copy'; s.drawImage(mask, 0, 0, sw, sh);
    s.globalCompositeOperation = 'source-in'; s.fillStyle = 'rgba(0,0,0,1)'; s.fillRect(0, 0, sw, sh); s.globalCompositeOperation = 'source-over';
    return shC;
  }
  /* kecil untuk ikon pilihan latar */
  api.swatch = function (id, w = 120, h = 90) {
    if (id === 'none' || id === 'blur') return '';
    try { return layer(id, w, h, 0).toDataURL('image/jpeg', .7); } catch (e) { return ''; }
  };
  window.BG = api;
})();
