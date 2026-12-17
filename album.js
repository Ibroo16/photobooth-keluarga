/* Album PDF otomatis — Photobooth Keluarga
 * PBAlbum.open({ title, subtitle, getItems: async () => [{ src | load(), time, likes }], hasLikes })
 * Setiap halaman digambar di kanvas A4 (200 dpi) lalu disusun jadi PDF dengan jsPDF.
 */
(function () {
  const PW = 1654, PH = 2339;                     // A4 @ 200 dpi
  const PAPER = '#F7F1E8', INK = '#2B1D14', MUTED = '#8A7A6B', ACCENT = '#C9853A';
  const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const fmtDate = d => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  const fmtTime = d => `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
  const rnd = i => { const s = Math.sin(i * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s); };

  function loadScript(src) {
    return new Promise((res, rej) => { if (window.jspdf) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Gagal memuat ' + src)); document.head.appendChild(s); });
  }
  function loadImg(src) {
    return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  }

  /* ---------- gambar halaman ---------- */
  function paper(x) {
    x.fillStyle = PAPER; x.fillRect(0, 0, PW, PH);
    const g = x.createRadialGradient(PW / 2, PH / 2, PH * .3, PW / 2, PH / 2, PH * .75);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,90,60,.10)');
    x.fillStyle = g; x.fillRect(0, 0, PW, PH);
  }
  // foto berbingkai putih + bayangan, pas di dalam kotak (cx,cy,w,h)
  function framed(x, img, cx, cy, maxW, maxH, rot, border) {
    const b = border ?? Math.round(Math.min(maxW, maxH) * .035);
    const ar = img.width / img.height;
    let w = maxW - 2 * b, h = w / ar;
    if (h > maxH - 2 * b) { h = maxH - 2 * b; w = h * ar; }
    x.save(); x.translate(cx, cy); x.rotate(rot || 0);
    x.shadowColor = 'rgba(60,40,20,.28)'; x.shadowBlur = 38; x.shadowOffsetY = 14;
    x.fillStyle = '#fff'; x.fillRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b);
    x.shadowColor = 'transparent';
    x.drawImage(img, -w / 2, -h / 2, w, h);
    x.restore();
    return { w: w + 2 * b, h: h + 2 * b };
  }
  function caption(x, it, cx, y, hasLikes) {
    const d = new Date(it.time || Date.now());
    let t = fmtTime(d);
    if (hasLikes && it.likes > 0) t += `   ♥ ${it.likes}`;
    x.font = '500 30px Inter, sans-serif'; x.fillStyle = MUTED; x.textAlign = 'center'; x.fillText(t, cx, y);
  }
  function header(x, title, page) {
    x.font = '600 34px Fraunces, serif'; x.fillStyle = INK; x.textAlign = 'left'; x.fillText(title, 120, 130);
    x.font = '500 30px Inter, sans-serif'; x.fillStyle = MUTED; x.textAlign = 'right'; x.fillText(String(page), PW - 120, 130);
    x.strokeStyle = 'rgba(43,29,20,.15)'; x.lineWidth = 2; x.beginPath(); x.moveTo(120, 160); x.lineTo(PW - 120, 160); x.stroke();
  }
  function wrapText(x, text, maxW) {
    const words = text.split(' '), lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line); return lines;
  }

  function drawCover(x, o, hero, count, dateTxt) {
    paper(x);
    x.fillStyle = ACCENT; x.font = '700 34px Inter, sans-serif'; x.textAlign = 'center';
    x.fillText('ALBUM FOTO', PW / 2, 250);
    x.font = '600 132px Fraunces, serif'; x.fillStyle = INK;
    const lines = wrapText(x, o.title || 'Photobooth Keluarga', PW - 240);
    lines.forEach((l, i) => x.fillText(l, PW / 2, 420 + i * 140));
    let y = 420 + lines.length * 140;
    if (o.subtitle) { x.font = '500 46px Inter, sans-serif'; x.fillStyle = MUTED; x.fillText(o.subtitle, PW / 2, y); y += 70; }
    if (hero) framed(x, hero, PW / 2, y + 640, 1180, 1150, -.025, 46);
    x.font = '500 40px Inter, sans-serif'; x.fillStyle = MUTED;
    x.fillText(`${dateTxt}  ·  ${count} foto`, PW / 2, PH - 200);
    x.strokeStyle = ACCENT; x.lineWidth = 3; x.beginPath(); x.moveTo(PW / 2 - 60, PH - 280); x.lineTo(PW / 2 + 60, PH - 280); x.stroke();
  }
  function drawEnd(x, o, imgs, dateTxt) {
    paper(x);
    const n = Math.min(imgs.length, 6);
    for (let i = 0; i < n; i++) {
      const col = i % 3, row = Math.floor(i / 3);
      framed(x, imgs[i], 360 + col * 467, 560 + row * 520, 420, 460, (rnd(i) - .5) * .12, 16);
    }
    x.textAlign = 'center'; x.fillStyle = INK; x.font = '600 110px Fraunces, serif';
    x.fillText('Terima kasih', PW / 2, 1500);
    x.font = '500 46px Inter, sans-serif'; x.fillStyle = MUTED;
    x.fillText('sudah hadir dan mengabadikan momen bersama', PW / 2, 1590);
    x.font = '600 40px Fraunces, serif'; x.fillStyle = INK; x.fillText(o.title || '', PW / 2, 1760);
    x.font = '500 34px Inter, sans-serif'; x.fillStyle = MUTED; x.fillText(dateTxt, PW / 2, 1820);
    x.font = '500 28px Inter, sans-serif'; x.fillStyle = 'rgba(138,122,107,.7)'; x.fillText('Dibuat dengan Photobooth Keluarga', PW / 2, PH - 140);
  }
  // tata letak halaman isi
  function drawPage(x, o, items, imgs, page, mode, hasLikes) {
    paper(x); header(x, o.title || 'Album Foto', page);
    const top = 220, bottom = PH - 140, L = 120, R = PW - 120, W = R - L, H = bottom - top;
    const tilt = i => mode === 'mix' ? (rnd(page * 7 + i) - .5) * .05 : 0;
    if (imgs.length === 1) {
      const f = framed(x, imgs[0], PW / 2, top + H / 2 - 40, W, H - 120, tilt(0));
      caption(x, items[0], PW / 2, top + H / 2 - 40 + f.h / 2 + 70, hasLikes);
    } else if (imgs.length === 2) {
      const portrait = imgs.every(im => im.height > im.width * 1.05);
      if (portrait) {
        imgs.forEach((im, i) => { const cx = L + W / 4 + i * W / 2, cy = top + H / 2 - 30, f = framed(x, im, cx, cy, W / 2 - 40, H - 160, tilt(i)); caption(x, items[i], cx, cy + f.h / 2 + 64, hasLikes); });
      } else {
        imgs.forEach((im, i) => { const cx = PW / 2, cy = top + H / 4 + i * H / 2 - 20, f = framed(x, im, cx, cy, W, H / 2 - 130, tilt(i)); caption(x, items[i], cx, cy + f.h / 2 + 60, hasLikes); });
      }
    } else {
      imgs.forEach((im, i) => { const cx = L + W / 4 + (i % 2) * W / 2, cy = top + H / 4 + Math.floor(i / 2) * H / 2 - 20, f = framed(x, im, cx, cy, W / 2 - 50, H / 2 - 140, tilt(i)); caption(x, items[i], cx, cy + f.h / 2 + 56, hasLikes); });
    }
  }
  function plan(n, mode) {
    const per = mode === 'one' ? [1] : mode === 'four' ? [4] : [1, 2, 4, 2];
    const out = []; let i = 0, k = 0;
    while (i < n) { const c = Math.min(per[k % per.length], n - i); out.push([i, i + c]); i += c; k++; }
    return out;
  }

  async function build(o, mode, items, progress) {
    await loadScript('jspdf.umd.min.js');
    try { await Promise.all([document.fonts.load('600 80px Fraunces'), document.fonts.load('500 30px Inter'), document.fonts.load('700 30px Inter')]); } catch (e) {}
    // muat semua gambar
    const imgs = [], kept = [];
    for (let i = 0; i < items.length; i++) {
      progress(`Memuat foto ${i + 1}/${items.length}…`, i / items.length * .6);
      const src = items[i].src || (items[i].load ? await items[i].load() : null);
      const im = src ? await loadImg(src) : null;
      if (im && im.width) { imgs.push(im); kept.push(items[i]); }
    }
    if (!imgs.length) throw new Error('Tidak ada foto yang bisa dimuat');
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
    const c = document.createElement('canvas'); c.width = PW; c.height = PH; const x = c.getContext('2d');
    const times = kept.map(it => it.time || Date.now()), d0 = new Date(Math.min(...times)), d1 = new Date(Math.max(...times));
    const dateTxt = fmtDate(d0) === fmtDate(d1) ? fmtDate(d0) : `${fmtDate(d0)} – ${fmtDate(d1)}`;
    const heroIdx = o.hasLikes ? kept.reduce((b, it, i) => (it.likes || 0) > (kept[b].likes || 0) ? i : b, 0) : 0;
    const add = (first) => { if (!first) pdf.addPage('a4', 'portrait'); pdf.addImage(c.toDataURL('image/jpeg', .88), 'JPEG', 0, 0, 210, 297, undefined, 'FAST'); };
    drawCover(x, o, imgs[heroIdx], imgs.length, dateTxt); add(true);
    const pages = plan(imgs.length, mode);
    for (let p = 0; p < pages.length; p++) {
      const [a, b] = pages[p];
      progress(`Menyusun halaman ${p + 2}/${pages.length + 2}…`, .6 + p / pages.length * .38);
      drawPage(x, o, kept.slice(a, b), imgs.slice(a, b), p + 2, mode, o.hasLikes);
      add(false); await new Promise(r => setTimeout(r, 0));
    }
    drawEnd(x, o, imgs.slice().sort(() => 0).filter((_, i) => i % Math.max(1, Math.floor(imgs.length / 6)) === 0), dateTxt); add(false);
    progress('Selesai ✓', 1);
    return pdf.output('blob');
  }

  /* ---------- dialog ---------- */
  function ui() {
    let d = document.getElementById('albumDlg'); if (d) return d;
    const st = document.createElement('style');
    st.textContent = `
    #albumDlg{border:none;padding:0;border-radius:28px;width:min(520px,92vw);color:#fff;
      background:linear-gradient(180deg,rgba(60,42,80,.82),rgba(30,20,44,.9));-webkit-backdrop-filter:blur(26px) saturate(1.6);backdrop-filter:blur(26px) saturate(1.6);
      box-shadow:0 30px 80px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.3);outline:1px solid rgba(255,255,255,.22)}
    #albumDlg::backdrop{background:rgba(10,6,16,.55)}
    #albumDlg .ab{padding:26px 26px 24px}
    #albumDlg h2{font:600 28px Fraunces,serif;margin:0 0 6px}
    #albumDlg p{margin:0 0 16px;color:rgba(255,255,255,.75);font:400 15px/1.45 Inter,sans-serif}
    #albumDlg .opts{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:18px}
    #albumDlg .opt{border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.07);color:#fff;border-radius:18px;padding:12px 8px;cursor:pointer;font:600 14px Inter,sans-serif;text-align:center}
    #albumDlg .opt small{display:block;font-weight:400;color:rgba(255,255,255,.65);margin-top:4px;font-size:12px}
    #albumDlg .opt[aria-pressed=true]{background:linear-gradient(180deg,#ffd27a,#f0a53a);color:#3a2200;border-color:transparent}
    #albumDlg .opt[aria-pressed=true] small{color:#5a3b00}
    #albumDlg .ico{display:flex;gap:3px;justify-content:center;height:30px;margin-bottom:6px}
    #albumDlg .ico i{display:block;background:currentColor;opacity:.75;border-radius:3px}
    #albumDlg .bar{height:8px;border-radius:8px;background:rgba(255,255,255,.12);overflow:hidden;margin:4px 0 8px;display:none}
    #albumDlg .bar b{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd27a,#ff8a5c);transition:width .25s}
    #albumDlg .msg{min-height:20px;font:500 14px Inter,sans-serif;color:rgba(255,255,255,.8);margin-bottom:14px}
    #albumDlg .row{display:flex;gap:10px;justify-content:flex-end}
    #albumDlg button.b{border:none;border-radius:999px;padding:12px 20px;font:600 15px Inter,sans-serif;cursor:pointer;background:rgba(255,255,255,.14);color:#fff}
    #albumDlg button.b.go{background:linear-gradient(180deg,#ffd27a,#f0a53a);color:#3a2200}
    #albumDlg button.b:disabled{opacity:.5;cursor:default}`;
    document.head.appendChild(st);
    d = document.createElement('dialog'); d.id = 'albumDlg';
    d.innerHTML = `<div class="ab"><h2>Album PDF</h2><p id="abInfo"></p>
      <div class="opts">
        <button class="opt" data-m="mix" aria-pressed="true"><span class="ico"><i style="width:16px"></i><i style="width:8px"></i><i style="width:8px"></i></span>Campur<small>gaya album</small></button>
        <button class="opt" data-m="one" aria-pressed="false"><span class="ico"><i style="width:22px"></i></span>1 foto<small>per halaman</small></button>
        <button class="opt" data-m="four" aria-pressed="false"><span class="ico" style="flex-wrap:wrap;width:30px;margin:0 auto 6px"><i style="width:13px;height:13px"></i><i style="width:13px;height:13px"></i><i style="width:13px;height:13px"></i><i style="width:13px;height:13px"></i></span>Kolase<small>4 per halaman</small></button>
      </div>
      <div class="bar"><b></b></div><div class="msg" id="abMsg"></div>
      <div class="row"><button class="b" id="abClose">Tutup</button><button class="b go" id="abGo">Buat album</button></div></div>`;
    document.body.appendChild(d);
    d.querySelectorAll('.opt').forEach(b => b.onclick = () => d.querySelectorAll('.opt').forEach(x => x.setAttribute('aria-pressed', x === b)));
    d.querySelector('#abClose').onclick = () => d.close();
    return d;
  }

  window.PBAlbum = {
    async open(o) {
      const d = ui(), go = d.querySelector('#abGo'), msg = d.querySelector('#abMsg'), bar = d.querySelector('.bar'), fill = bar.querySelector('b');
      msg.textContent = ''; bar.style.display = 'none'; fill.style.width = '0'; go.disabled = false; go.textContent = 'Buat album';
      d.querySelector('#abInfo').textContent = 'Semua foto disusun jadi album siap cetak (A4): sampul, halaman foto, dan halaman penutup. Video tidak ikut.';
      d.showModal();
      go.onclick = async () => {
        const mode = d.querySelector('.opt[aria-pressed=true]').dataset.m;
        go.disabled = true; bar.style.display = 'block';
        const progress = (t, f) => { msg.textContent = t; fill.style.width = Math.round(f * 100) + '%'; };
        try {
          progress('Mengumpulkan foto…', .02);
          const items = await o.getItems();
          if (!items.length) throw new Error('Belum ada foto untuk dijadikan album');
          const blob = await build(o, mode, items, progress);
          const name = 'Album ' + (o.title || 'Photobooth Keluarga').replace(/[^\p{L}\p{N} _-]/gu, '').trim() + '.pdf';
          const url = URL.createObjectURL(blob), a = document.createElement('a');
          a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 60000);
          msg.textContent = `Selesai ✓ ${name} (${(blob.size / 1048576).toFixed(1)} MB) sudah diunduh.`;
          go.textContent = 'Buat lagi';
        } catch (e) { msg.textContent = 'Gagal: ' + (e.message || e); }
        go.disabled = false;
      };
    }
  };
})();
