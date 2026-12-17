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
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  const write = list => { localStorage.setItem(KEY, JSON.stringify(list)); };
  const lum = hex => { const n = parseInt(hex.slice(1), 16); return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; };

  function fitText(x, str, font, weight, size, max) {
    let s = size; do { x.font = `${weight} ${s}px ${font}`; s -= 2; } while (x.measureText(str).width > max && s > 12); return s + 2;
  }
  function cover(x, img, dx, dy, dw, dh) {
    const r = Math.max(dw / img.width, dh / img.height), sw = dw / r, sh = dh / r;
    x.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, dx, dy, dw, dh);
  }

  /* ---------- dari konfigurasi jadi template ---------- */
  function build(cfg, imgs) {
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
    const imgs = { bg: await loadImg(cfg.bgImg), overlay: await loadImg(cfg.overlay), logo: await loadImg(cfg.logo) };
    const t = build(cfg, imgs), T = PB.templates, i = T.findIndex(x => x.id === cfg.id);
    if (i >= 0) T[i] = t; else T.unshift(t);
    return t;
  }
  async function load() {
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
    #studioDlg .msg{font:500 13px Inter,sans-serif;color:#ffd27a;min-height:18px;margin-top:6px}
    @media (max-width:760px){#studioDlg .sb{grid-template-columns:1fr}}`;
    document.head.appendChild(s);
  }
  const blank = S => ({ id: '', name: 'Template Saya', layout: 'L1', bg: 'cream', bgImg: '', overlay: '', logo: '', font: 'serif', color: 'auto', title: '', sub: '', round: true });

  async function openStudio(o) {
    css();
    let d = document.getElementById('studioDlg');
    if (!d) { d = document.createElement('dialog'); d.id = 'studioDlg'; document.body.appendChild(d); }
    let cfg = blank(), dirty = false;
    const ph = [0, 1, 2, 3].map(i => PB.placeholder(i));
    const chips = (name, obj, cur) => Object.entries(obj).map(([k, v]) => `<button class="c" data-k="${name}" data-v="${k}" aria-pressed="${k === cur}">${v.label}</button>`).join('');
    const sw = cur => Object.entries(BGS).map(([k, v]) => `<button class="sw" title="${v.label}" data-k="bg" data-v="${k}" aria-pressed="${k === cur && !cfg.bgImg}" style="background:${v.paint || `linear-gradient(135deg,${v.grad.join(',')})`}"></button>`).join('');
    function render() {
      const list = read();
      d.innerHTML = `<div class="sh"><h2>Studio Template</h2><button class="sx" aria-label="Tutup">&times;</button></div>
      <div class="sb"><div class="pv"><canvas id="scv"></canvas></div><div>
        ${list.length ? `<div class="f"><label>Template saya</label><div class="mine">${list.map(t => `<button class="c" data-edit="${t.id}" aria-pressed="${t.id === cfg.id}">★ ${t.name}</button>`).join('')}<button class="c" data-new="1">+ Baru</button></div></div>` : ''}
        <div class="f"><label>Nama template</label><input type="text" id="sName" maxlength="28" value="${cfg.name.replace(/"/g, '&quot;')}"></div>
        <div class="f"><label>Tata letak</label><div class="chips">${chips('layout', LAYOUTS, cfg.layout)}</div></div>
        <div class="f"><label>Latar</label><div class="chips">${sw(cfg.bg)}</div>
          <div class="up" style="margin-top:8px"><button class="c" data-up="bgImg">🖼 Gambar latar…</button>${cfg.bgImg ? '<button class="c" data-clear="bgImg">Hapus gambar</button>' : ''}</div></div>
        <div class="f"><label>Logo acara (opsional)</label><div class="up"><button class="c" data-up="logo">⬆ Unggah logo…</button>${cfg.logo ? '<button class="c" data-clear="logo">Hapus logo</button>' : ''}<small>PNG transparan paling bagus</small></div></div>
        <div class="f"><label>Bingkai PNG dari Canva dll. (opsional)</label><div class="up"><button class="c" data-up="overlay">⬆ Unggah bingkai…</button>${cfg.overlay ? '<button class="c" data-clear="overlay">Hapus bingkai</button>' : ''}<small>Dipasang di atas foto, ukuran penuh</small></div></div>
        <div class="f"><label>Tulisan</label><input type="text" id="sTitle" placeholder="Judul (kosong = ikut judul acara)" value="${cfg.title.replace(/"/g, '&quot;')}" style="margin-bottom:8px">
          <input type="text" id="sSub" placeholder="Keterangan (kosong = ikut keterangan acara)" value="${cfg.sub.replace(/"/g, '&quot;')}"></div>
        <div class="f"><label>Gaya huruf</label><div class="chips">${chips('font', FONTS, cfg.font)}</div></div>
        <div class="f"><label>Warna tulisan</label><div class="chips">${[['auto', 'Otomatis'], ['#2B1D14', 'Gelap'], ['#FFFFFF', 'Putih'], ['#B8862E', 'Emas'], ['#C2185B', 'Merah muda']].map(([v, l]) => `<button class="c" data-k="color" data-v="${v}" aria-pressed="${v === cfg.color}">${l}</button>`).join('')}</div></div>
        <div class="row">${cfg.id ? '<button class="b del" id="sDel">Hapus template</button>' : ''}<button class="b" id="sCancel">Tutup</button><button class="b go" id="sSave">${cfg.id ? 'Simpan perubahan' : 'Simpan & pakai'}</button></div>
        <div class="msg" id="sMsg"></div>
      </div></div><input type="file" id="sFile" accept="image/*" hidden>`;
      bind(); draw();
    }
    async function draw() {
      const t = build(cfg, { bg: await loadImg(cfg.bgImg), overlay: await loadImg(cfg.overlay), logo: await loadImg(cfg.logo) });
      const S = Object.assign({}, o.S); const c = await PB.compose(t, ph, S);
      const cv = d.querySelector('#scv'); if (!cv) return; cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0);
    }
    function bind() {
      const msg = t => { const m = d.querySelector('#sMsg'); if (m) m.textContent = t; };
      d.querySelector('.sx').onclick = d.querySelector('#sCancel').onclick = () => d.close();
      d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { cfg[b.dataset.k] = b.dataset.v; if (b.dataset.k === 'bg') cfg.bgImg = ''; dirty = true; render(); });
      d.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => { cfg = Object.assign(blank(), read().find(t => t.id === b.dataset.edit)); render(); });
      d.querySelector('[data-new]') && (d.querySelector('[data-new]').onclick = () => { cfg = blank(); render(); });
      d.querySelectorAll('[data-clear]').forEach(b => b.onclick = () => { cfg[b.dataset.clear] = ''; render(); });
      ['sName', 'sTitle', 'sSub'].forEach(id => d.querySelector('#' + id).oninput = e => {
        cfg[id === 'sName' ? 'name' : id === 'sTitle' ? 'title' : 'sub'] = e.target.value; if (id !== 'sName') draw();
      });
      const file = d.querySelector('#sFile'); let target = '';
      d.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { target = b.dataset.up; file.value = ''; file.click(); });
      file.onchange = async () => {
        const f = file.files[0]; if (!f) return; msg('Memproses gambar…');
        try {
          const L = LAYOUTS[cfg.layout];
          cfg[target] = target === 'logo' ? await shrink(f, 600, 'image/png') : target === 'overlay' ? await shrink(f, Math.max(L.w, L.h), 'image/png') : await shrink(f, 1800, 'image/jpeg', .85);
          render();
        } catch (e) { msg(e.message || 'Gagal membaca gambar'); }
      };
      d.querySelector('#sSave').onclick = async () => {
        cfg.name = (cfg.name || '').trim() || 'Template Saya';
        if (!cfg.id) cfg.id = 'c_' + Date.now().toString(36);
        const list = read(), i = list.findIndex(t => t.id === cfg.id);
        if (i >= 0) list[i] = cfg; else list.unshift(cfg);
        try { write(list); } catch (e) { return msg('Penyimpanan penuh. Pakai gambar lebih kecil atau hapus template lain.'); }
        await register(cfg); o.onSaved && o.onSaved(cfg.id); d.close();
      };
      const del = d.querySelector('#sDel');
      if (del) del.onclick = () => {
        if (!confirm(`Hapus template "${cfg.name}"?`)) return;
        write(read().filter(t => t.id !== cfg.id));
        const T = PB.templates, i = T.findIndex(t => t.id === cfg.id); if (i >= 0) T.splice(i, 1);
        o.onSaved && o.onSaved(null); cfg = blank(); render();
      };
    }
    if (o.edit) cfg = Object.assign(blank(), read().find(t => t.id === o.edit) || {});
    render(); d.showModal();
  }

  window.PBCustom = { load, openStudio, watermark, prepWatermark, shrink, LOGO_KEY, isCustom: id => /^c_/.test(id || '') };
})();
