/* Photobooth Keluarga — efek kecantikan berbasis titik wajah
 * BEAUTY.apply(ctx, faces, W, H, { glow, nose })
 *   glow : wajah halus & bercahaya (dewy glow) di dalam area wajah saja
 *   nose : hidung tampak lebih ramping & mancung (warp halus + kontur cahaya)
 * faces: hasil STICKERS.detect (koordinat 0..1)
 */
(function () {
  'use strict';
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
  const P = (f, k, W, H) => ({ x: f[k].x * W, y: f[k].y * H });
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  let _blur = null; const blurOK = x => { if (_blur === null) { try { const t = mk(2, 2).getContext('2d'); t.filter = 'blur(1px)'; _blur = t.filter === 'blur(1px)'; } catch (e) { _blur = false; } } return _blur; };

  function geo(f, W, H) {
    const e1 = P(f, 'e1', W, H), e2 = P(f, 'e2', W, H), chin = P(f, 'chin', W, H), j1 = P(f, 'j1', W, H), j2 = P(f, 'j2', W, H);
    const b1 = P(f, 'b1', W, H), b2 = P(f, 'b2', W, H), eyes = mid(e1, e2), brow = mid(b1, b2);
    const fw = dist(j1, j2) * 1.12, ang = Math.atan2(e2.y - e1.y, e2.x - e1.x);
    const top = { x: brow.x - (chin.x - brow.x) * .32, y: brow.y - (chin.y - brow.y) * .32 };   // perkiraan dahi
    const c = mid(top, chin), rx = fw * .56, ry = dist(top, chin) * .56;
    return { e1, e2, eyes, brow, chin, j1, j2, fw, ang, c, rx, ry, top };
  }
  function maskEllipse(x, g, feather) {   // isi elips wajah dengan tepi lembut (dipakai sebagai alpha)
    x.save(); x.translate(g.c.x, g.c.y); x.rotate(g.ang); x.scale(1, g.ry / g.rx);
    const r = x.createRadialGradient(0, 0, g.rx * (1 - feather), 0, 0, g.rx);
    r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = r; x.beginPath(); x.arc(0, 0, g.rx, 0, 7); x.fill(); x.restore();
  }
  function spot(x, cx, cy, r, col, a) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }

  /* ---------- wajah glowing ---------- */
  function glow(ctx, g, W, H, k) {
    const pad = g.fw * .2, X = Math.max(0, Math.floor(g.c.x - g.rx - pad)), Y = Math.max(0, Math.floor(g.c.y - g.ry - pad));
    const X2 = Math.min(W, Math.ceil(g.c.x + g.rx + pad)), Y2 = Math.min(H, Math.ceil(g.c.y + g.ry + pad)), bw = X2 - X, bh = Y2 - Y;
    if (bw < 8 || bh < 8) return;
    // 1) haluskan kulit: salinan buram, hanya di dalam elips wajah
    const div = Math.max(3, g.fw / 55), sw = Math.max(4, Math.round(bw / div)), sh = Math.max(4, Math.round(bh / div));
    const small = mk(sw, sh); small.getContext('2d').drawImage(ctx.canvas, X, Y, bw, bh, 0, 0, sw, sh);
    const soft = mk(bw, bh), sx = soft.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(small, 0, 0, bw, bh);
    sx.globalCompositeOperation = 'destination-in'; sx.translate(-X, -Y); maskEllipse(sx, g, .35);
    ctx.save(); ctx.globalAlpha = .5 * k; ctx.drawImage(soft, X, Y); ctx.restore();
    // 2) kilau sehat: cerahkan & hangatkan wajah lembut
    const lit = mk(bw, bh), lx = lit.getContext('2d'); lx.translate(-X, -Y);
    lx.fillStyle = 'rgba(255,236,226,1)'; maskEllipse(lx, g, .5);
    lx.globalCompositeOperation = 'source-in'; lx.fillStyle = 'rgba(255,236,226,1)'; lx.fillRect(X, Y, bw, bh);
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .55 * k; ctx.drawImage(lit, X, Y); ctx.restore();
    // 3) titik cahaya "dewy": dahi, tulang pipi, batang hidung, dagu
    const u = g.fw, nose = mid(g.eyes, g.chin);
    const cheekL = { x: g.e1.x - u * .06, y: g.e1.y + u * .2 }, cheekR = { x: g.e2.x + u * .06, y: g.e2.y + u * .2 };
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const col = 'rgba(255,250,240,A)';
    spot(ctx, (g.brow.x + g.top.x) / 2, (g.brow.y + g.top.y) / 2, u * .2, col, .22 * k);
    spot(ctx, cheekL.x, cheekL.y, u * .14, col, .26 * k); spot(ctx, cheekR.x, cheekR.y, u * .14, col, .26 * k);
    spot(ctx, nose.x, nose.y - u * .05, u * .07, col, .22 * k);
    spot(ctx, g.chin.x, g.chin.y - u * .08, u * .08, col, .14 * k);
    ctx.restore();
    // 4) pendar lembut di sekeliling wajah
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .1 * k;
    const halo = mk(bw, bh), hx = halo.getContext('2d'); hx.drawImage(small, 0, 0, bw, bh); hx.globalCompositeOperation = 'destination-in'; hx.translate(-X, -Y); maskEllipse(hx, g, .8);
    ctx.drawImage(halo, X, Y); ctx.restore();
  }

  /* ---------- hidung mancung ---------- */
  function nose(ctx, f, g, W, H, k) {
    const br = P(f, 'bridge', W, H), tip = P(f, 'nose', W, H);
    const nl = f.nl ? P(f, 'nl', W, H) : { x: tip.x - g.fw * .09, y: tip.y }, nr = f.nr ? P(f, 'nr', W, H) : { x: tip.x + g.fw * .09, y: tip.y };
    const half = Math.max(4, dist(nl, nr) * .5), len = Math.max(6, dist(br, tip));
    const rw = half * 1.9, X = Math.max(0, Math.floor(Math.min(br.x, tip.x) - rw)), Y = Math.max(0, Math.floor(br.y - len * .05));
    const X2 = Math.min(W, Math.ceil(Math.max(br.x, tip.x) + rw)), Y2 = Math.min(H, Math.ceil(tip.y + len * .3)), bw = X2 - X, bh = Y2 - Y;
    if (bw < 6 || bh < 6) return;
    // 1) warp: tarik sisi hidung ke garis tengah (makin kuat di cuping hidung)
    const src = ctx.getImageData(X, Y, bw, bh), dst = ctx.createImageData(bw, bh), s = src.data, d = dst.data;
    const amt = .26 * k;
    for (let yy = 0; yy < bh; yy++) {
      const gy = Y + yy, t = Math.min(1, Math.max(0, (gy - br.y) / (tip.y - br.y || 1)));
      const cx = br.x + (tip.x - br.x) * t - X;
      const wy = gy > tip.y ? Math.max(0, 1 - (gy - tip.y) / (len * .3)) : (.35 + .65 * t);   // lebih kuat di bawah
      for (let xx = 0; xx < bw; xx++) {
        const dx = xx - cx, r = Math.abs(dx) / rw; let sxp = xx;
        if (r < 1) { const fall = (1 - r * r) * (1 - r * r); sxp = cx + dx * (1 + amt * wy * fall); }
        const sxi = Math.min(bw - 1, Math.max(0, sxp)), x0 = sxi | 0, x1 = Math.min(bw - 1, x0 + 1), fr = sxi - x0;
        const o = (yy * bw + xx) * 4, a0 = (yy * bw + x0) * 4, a1 = (yy * bw + x1) * 4;
        d[o] = s[a0] + (s[a1] - s[a0]) * fr; d[o + 1] = s[a0 + 1] + (s[a1 + 1] - s[a0 + 1]) * fr; d[o + 2] = s[a0 + 2] + (s[a1 + 2] - s[a0 + 2]) * fr; d[o + 3] = 255;
      }
    }
    ctx.putImageData(dst, X, Y);
    // 2) kontur: garis cahaya di batang hidung + bayangan tipis di kedua sisi
    if (!blurOK(ctx)) { spot(ctx, tip.x, tip.y - len * .08, half * .4, 'rgba(255,250,242,A)', .28 * k); return; }
    const lw = half * .32, bl = { x: br.x, y: br.y + len * .12 }, tl = { x: tip.x, y: tip.y - len * .14 };
    ctx.save(); ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'screen'; ctx.filter = `blur(${Math.max(1.5, lw * .6)}px)`;
    ctx.strokeStyle = `rgba(255,248,238,${.35 * k})`; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(bl.x, bl.y); ctx.lineTo(tl.x, tl.y); ctx.stroke();
    spot(ctx, tl.x, tl.y + len * .06, half * .38, 'rgba(255,250,242,A)', .3 * k);
    ctx.globalCompositeOperation = 'multiply'; ctx.filter = `blur(${Math.max(2, half * .35)}px)`;
    ctx.strokeStyle = `rgba(150,110,90,${.22 * k})`; ctx.lineWidth = half * .45;
    [-1, 1].forEach(sgn => { ctx.beginPath(); ctx.moveTo(br.x + sgn * half * .55, br.y + len * .1); ctx.lineTo(tip.x + sgn * half * .75, tip.y - len * .2); ctx.stroke(); });
    ctx.restore();
  }

  function apply(ctx, faces, W, H, o) {
    if (!faces || !faces.length || !(o.glow || o.nose)) return;
    for (const f of faces) {
      if (!f || !f.e1 || !f.chin) continue;
      const g = geo(f, W, H);
      if (g.fw < 30) continue;              // wajah terlalu kecil
      if (o.nose) nose(ctx, f, g, W, H, 1);
      if (o.glow) glow(ctx, g, W, H, 1);
    }
  }
  window.BEAUTY = { apply };
})();
