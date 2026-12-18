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

  /* ---------- wajah glowing ----------
   * Penghalusan & pencerahan memakai MASKER WARNA KULIT (bukan sekadar elips), jadi merata
   * di seluruh kulit wajah + leher, sementara mata, alis, rambut, kacamata dan latar tetap tajam. */
  function sample(d, bw, X, Y, px, py, r) {
    let R = 0, G = 0, B = 0, n = 0;
    for (let y = Math.round(py - r); y <= py + r; y += 2) for (let x = Math.round(px - r); x <= px + r; x += 2) {
      const xx = x - X, yy = y - Y; if (xx < 0 || yy < 0 || xx >= bw || yy >= d.length / 4 / bw) continue;
      const i = (yy * bw + xx) * 4; R += d[i]; G += d[i + 1]; B += d[i + 2]; n++;
    }
    return n ? [R / n, G / n, B / n] : null;
  }
  const cbcr = (r, g, b) => [128 - .168736 * r - .331264 * g + .5 * b, 128 + .5 * r - .418688 * g - .081312 * b];
  function glow(ctx, g, W, H, k) {
    const faceH = g.chin.y - g.top.y, X = Math.max(0, Math.floor(g.c.x - g.rx * 1.45)), Y = Math.max(0, Math.floor(g.top.y - faceH * .08));
    const X2 = Math.min(W, Math.ceil(g.c.x + g.rx * 1.45)), Y2 = Math.min(H, Math.ceil(g.chin.y + faceH * .5)), bw = X2 - X, bh = Y2 - Y;
    if (bw < 8 || bh < 8) return;
    const im = ctx.getImageData(X, Y, bw, bh), s = im.data;
    // salinan buram (kecilkan-besarkan) untuk penghalusan kulit
    const div = Math.max(3, g.fw / 50), sw = Math.max(4, Math.round(bw / div)), sh = Math.max(4, Math.round(bh / div));
    const small = mk(sw, sh); small.getContext('2d').drawImage(ctx.canvas, X, Y, bw, bh, 0, 0, sw, sh);
    const soft = mk(bw, bh), sx = soft.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(small, 0, 0, bw, bh);
    const bl = sx.getImageData(0, 0, bw, bh).data;
    // warna kulit acuan: rata-rata pipi kiri, pipi kanan, dahi
    const u = g.fw, pts = [[g.e1.x, g.e1.y + u * .2], [g.e2.x, g.e2.y + u * .2], [g.brow.x, g.brow.y - u * .1]];
    const refs = pts.map(([px, py]) => sample(s, bw, X, Y, px, py, u * .05)).filter(Boolean);
    if (!refs.length) return;
    const ref = refs.map(c => cbcr(c[0], c[1], c[2])), tol = 13, soft2 = 16;
    // wilayah: elips besar wajah + leher dengan tepi sangat lembut
    const ecx = g.c.x - X, ecy = (g.top.y + g.chin.y + faceH * .2) / 2 - Y, erx = g.rx * 1.25, ery = (faceH * 1.2) / 2 + faceH * .08;
    /* natural: haluskan noda & pori kasar, tapi sisakan tekstur halus (tidak seperti plastik);
       cerahkan dengan mengangkat bayangan sambil menjaga warna kulit (tidak pucat/keabuan) */
    const amt = .5 * k, keep = .35, lift = .07 * k;
    const nose = mid(g.eyes, g.chin);
    const spots = [[g.e1.x - u * .05, g.e1.y + u * .19, u * .11, .05], [g.e2.x + u * .05, g.e2.y + u * .19, u * .11, .05],
      [nose.x, nose.y - u * .06, u * .05, .05], [(g.brow.x + g.top.x) / 2, (g.brow.y + g.top.y) / 2, u * .14, .035]].map(([x, y, r, s]) => [x - X, y - Y, r, s * k]);
    const chinY = g.chin.y - Y, neckFade = faceH * .25;
    for (let yy = 0; yy < bh; yy++) {
      const ny = (yy - ecy) / ery, below = yy > chinY ? Math.max(.35, 1 - (yy - chinY) / neckFade) : 1;
      for (let xx = 0; xx < bw; xx++) {
        const nx = (xx - ecx) / erx, rr = Math.sqrt(nx * nx + ny * ny); if (rr >= 1) continue;
        const wr = (rr < .65 ? 1 : 1 - (rr - .65) / .35) * below;
        const i = (yy * bw + xx) * 4, r = s[i], gg = s[i + 1], b = s[i + 2], lum = .299 * r + .587 * gg + .114 * b;
        if (lum < 35) continue;
        const [cb, cr] = cbcr(r, gg, b);
        let dm = 1e9; for (const q of ref) { const dd = Math.hypot(cb - q[0], cr - q[1]); if (dd < dm) dm = dd; }
        const ws = dm <= tol ? 1 : dm >= tol + soft2 ? 0 : 1 - (dm - tol) / soft2;
        const a = ws * wr; if (a <= 0) continue;
        const lb = .299 * bl[i] + .587 * bl[i + 1] + .114 * bl[i + 2], edge = Math.abs(lb - lum);
        const m = a * amt * (edge >= 22 ? 0 : 1 - edge / 22);
        // halus + sisa tekstur
        let R = r + (bl[i] - r) * m * (1 - keep * .5), G = gg + (bl[i + 1] - gg) * m * (1 - keep * .5), B = b + (bl[i + 2] - b) * m * (1 - keep * .5);
        // angkat bayangan, warna tetap (kali, bukan campur putih)
        const L = (.299 * R + .587 * G + .114 * B) / 255, f = 1 + a * lift * (1.15 - L);
        R *= f; G *= f; B *= f;
        // kilau lembut hanya di titik yang memang terkena cahaya
        let sp = 0; for (const q of spots) { const dx = xx - q[0], dy = yy - q[1], t = 1 - (dx * dx + dy * dy) / (q[2] * q[2]); if (t > 0) sp += q[3] * t * t; }
        if (sp > 0) { const h = a * sp * Math.min(1, L * 1.4); R += (255 - R) * h; G += (250 - G) * h; B += (242 - B) * h; }
        s[i] = R; s[i + 1] = G; s[i + 2] = B;
      }
    }
    ctx.putImageData(im, X, Y);
  }

  /* ---------- hidung mancung ----------
   * Bekerja di sistem koordinat hidung sendiri: sumbu dari pangkal (titik 27) ke ujung hidung,
   * garis tengah mengikuti titik 27-28-29-30-33 (ikut saat kepala miring / menoleh),
   * lebar kiri & kanan diukur terpisah dari cuping hidung (31 & 35). */
  function nose(ctx, f, g, W, H, k) {
    if (!f.n30) return noseLegacy(ctx, f, g, W, H, k);
    const br = P(f, 'bridge', W, H), a1 = P(f, 'n28', W, H), a2 = P(f, 'n29', W, H), tip = P(f, 'n30', W, H), sub = P(f, 'nose', W, H);
    const nl = P(f, 'nl', W, H), nr = P(f, 'nr', W, H);
    let ux = sub.x - br.x, uy = sub.y - br.y; const L = Math.hypot(ux, uy); if (L < 8) return; ux /= L; uy /= L;
    let vx = -uy, vy = ux; if ((nr.x - sub.x) * vx + (nr.y - sub.y) * vy < 0) { vx = -vx; vy = -vy; }
    const S = p => (p.x - br.x) * ux + (p.y - br.y) * uy, Tt = p => (p.x - br.x) * vx + (p.y - br.y) * vy;
    const line = [br, a1, a2, tip, sub].map(p => [S(p), Tt(p)]).sort((a, b) => a[0] - b[0]);
    const cOff = s => { if (s <= line[0][0]) return line[0][1]; for (let i = 1; i < line.length; i++) if (s <= line[i][0]) { const [s0, t0] = line[i - 1], [s1, t1] = line[i]; return t0 + (t1 - t0) * (s - s0) / ((s1 - s0) || 1); } return line[line.length - 1][1]; };
    const sW = S(nl), cW = cOff(sW), wL = Math.max(3, Math.abs(Tt(nl) - cW)), wR = Math.max(3, Math.abs(Tt(nr) - cOff(S(nr))));
    const amt = .22 * k, reach = 1.9, below = L * .32;
    const rw = (s, side) => { const t = Math.min(1, Math.max(0, s / L)); return (side < 0 ? wL : wR) * reach * (.55 + .45 * t); };
    // kotak kerja
    const ext = Math.max(wL, wR) * reach * 1.05, corners = [[0, -ext], [0, ext], [L + below, -ext], [L + below, ext]].map(([s, t]) => ({ x: br.x + ux * s + vx * t, y: br.y + uy * s + vy * t }));
    const X = Math.floor(Math.min(...corners.map(c => c.x))), Y = Math.floor(Math.min(...corners.map(c => c.y)));
    const X2 = Math.ceil(Math.max(...corners.map(c => c.x))), Y2 = Math.ceil(Math.max(...corners.map(c => c.y)));
    warp(ctx, X, Y, X2 - X, Y2 - Y, q => {
      const s = (q.x - br.x) * ux + (q.y - br.y) * uy; if (s < 0 || s > L + below) return;
      const c = cOff(s), t = (q.x - br.x) * vx + (q.y - br.y) * vy - c, r = Math.abs(t) / rw(s, t); if (r >= 1) return;
      const wy = s <= L ? (.3 + .7 * (s / L)) : Math.max(0, 1 - (s - L) / below), fall = (1 - r * r) * (1 - r * r);
      const ts = t * (1 + amt * wy * fall), d = ts - t;
      q.x += vx * d; q.y += vy * d;
    });
    // kontur cahaya mengikuti garis tengah hidung + bayangan tipis sejajar di kedua sisi
    if (!blurOK(ctx)) { spot(ctx, tip.x, tip.y, Math.min(wL, wR) * .4, 'rgba(255,250,242,A)', .1 * k); return; }
    const P2 = (s, t) => ({ x: br.x + ux * s + vx * (cOff(s) + t), y: br.y + uy * s + vy * (cOff(s) + t) });
    const w = (wL + wR) / 2, s0 = L * .12, s1 = S(tip) - L * .04;
    ctx.save(); ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'screen'; ctx.filter = `blur(${Math.max(1.5, w * .2)}px)`;
    ctx.strokeStyle = `rgba(255,248,238,${.14 * k})`; ctx.lineWidth = w * .26; ctx.beginPath();
    for (let i = 0; i <= 8; i++) { const p = P2(s0 + (s1 - s0) * i / 8, 0); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); } ctx.stroke();
    ctx.filter = 'none'; spot(ctx, tip.x, tip.y, w * .35, 'rgba(255,250,242,A)', .1 * k);
    ctx.globalCompositeOperation = 'multiply'; ctx.filter = `blur(${Math.max(2, w * .3)}px)`;
    ctx.strokeStyle = `rgba(150,110,90,${.09 * k})`; ctx.lineWidth = w * .4;
    [[-1, wL], [1, wR]].forEach(([sgn, ws]) => { ctx.beginPath(); for (let i = 0; i <= 8; i++) { const ss = L * .1 + (S(tip) - L * .25) * i / 8, p = P2(ss, sgn * ws * (.5 + .25 * i / 8)); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); } ctx.stroke(); });
    ctx.restore();
  }

  /* hidung (cara lama, untuk data titik wajah lama) */
  function noseLegacy(ctx, f, g, W, H, k) {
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

  /* ---------- warp umum dengan sampling bilinear ---------- */
  function warp(ctx, X, Y, bw, bh, map) {
    const W = ctx.canvas.width, H = ctx.canvas.height;
    X = Math.max(0, X | 0); Y = Math.max(0, Y | 0); bw = Math.min(W - X, bw | 0); bh = Math.min(H - Y, bh | 0); if (bw < 4 || bh < 4) return;
    const src = ctx.getImageData(X, Y, bw, bh), dst = ctx.createImageData(bw, bh), s = src.data, d = dst.data, q = { x: 0, y: 0 };
    for (let yy = 0; yy < bh; yy++) for (let xx = 0; xx < bw; xx++) {
      q.x = xx + X; q.y = yy + Y; map(q);
      let fx = q.x - X, fy = q.y - Y; fx = fx < 0 ? 0 : fx > bw - 1.001 ? bw - 1.001 : fx; fy = fy < 0 ? 0 : fy > bh - 1.001 ? bh - 1.001 : fy;
      const x0 = fx | 0, y0 = fy | 0, ax = fx - x0, ay = fy - y0, i00 = (y0 * bw + x0) * 4, i10 = i00 + 4, i01 = i00 + bw * 4, i11 = i01 + 4, o = (yy * bw + xx) * 4;
      for (let c = 0; c < 3; c++) d[o + c] = (s[i00 + c] * (1 - ax) + s[i10 + c] * ax) * (1 - ay) + (s[i01 + c] * (1 - ax) + s[i11 + c] * ax) * ay;
      d[o + 3] = 255;
    }
    ctx.putImageData(dst, X, Y);
  }
  /* wajah tirus: tarik garis rahang ke dalam, makin kuat ke arah dagu */
  function slim(ctx, g, k) {
    const cx = (g.j1.x + g.j2.x) / 2, half = g.fw * .5, eyeY = g.eyes.y, chinY = g.chin.y, s = .06 * k;
    const X = cx - half * 1.5, Y = eyeY, bw = half * 3, bh = (chinY - eyeY) * 1.25;
    warp(ctx, X, Y, bw, bh, q => {
      const wy = Math.min(1, Math.max(0, (q.y - eyeY) / (chinY - eyeY))) ** .9 * (q.y > chinY ? Math.max(0, 1 - (q.y - chinY) / ((chinY - eyeY) * .25)) : 1);
      const dx = q.x - cx, r = Math.abs(dx) / (half * (1 - .25 * wy)), gk = Math.exp(-(((r - .95) / .32) ** 2));
      q.x = cx + dx * (1 + s * gk * wy);
    });
  }
  /* mata besar: perbesar area mata secara halus */
  function eyes(ctx, f, W, H, k) {
    [['e1a', 'e1b', 'e1'], ['e2a', 'e2b', 'e2']].forEach(([a, b, c]) => {
      if (!f[a]) return;
      const A = P(f, a, W, H), B = P(f, b, W, H), C = P(f, c, W, H), R = dist(A, B) * 1.05, s = .11 * k;
      warp(ctx, C.x - R, C.y - R, R * 2, R * 2, q => {
        const dx = q.x - C.x, dy = q.y - C.y, r = Math.hypot(dx, dy) / R; if (r >= 1) return;
        const m = 1 - s * (1 - r * r); q.x = C.x + dx * m; q.y = C.y + dy * m;
      });
    });
  }
  /* bibir merona: warna bibir asli diperkuat & digeser sedikit ke mawar, terang-gelap tetap (tidak seperti dicat) */
  function lips(ctx, f, g, W, H, k) {
    if (!f.L48 || !f.mL) return;
    const O = [], I = []; for (let n = 48; n <= 59; n++) O.push(P(f, 'L' + n, W, H)); for (let n = 60; n <= 67; n++) I.push(P(f, 'L' + n, W, H));
    const w = dist(O[0], O[6]); if (w < 10) return;
    const xs = O.map(p => p.x), ys = O.map(p => p.y), pad = Math.max(3, w * .12);
    const X = Math.max(0, Math.floor(Math.min(...xs) - pad)), Y = Math.max(0, Math.floor(Math.min(...ys) - pad));
    const X2 = Math.min(W, Math.ceil(Math.max(...xs) + pad)), Y2 = Math.min(H, Math.ceil(Math.max(...ys) + pad)), bw = X2 - X, bh = Y2 - Y;
    if (bw < 6 || bh < 4) return;
    const m = mk(bw, bh), x = m.getContext('2d', { willReadFrequently: true }); x.translate(-X, -Y);
    const smoothPath = pts => { x.beginPath(); const n = pts.length; for (let a = 0; a < n; a++) { const p0 = pts[a], p1 = pts[(a + 1) % n], mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2; a ? x.quadraticCurveTo(p0.x, p0.y, mx, my) : x.moveTo(mx, my); } x.closePath(); };
    if (blurOK(x)) x.filter = `blur(${Math.max(.8, w * .025)}px)`;
    x.fillStyle = '#fff'; smoothPath(O); x.fill();
    if (dist(I[2], I[6]) > w * .05) { x.globalCompositeOperation = 'destination-out'; smoothPath(I); x.fill(); }   // gigi / bagian dalam mulut tidak diwarnai
    x.setTransform(1, 0, 0, 1, 0, 0);
    const mask = x.getImageData(0, 0, bw, bh).data;
    const im = ctx.getImageData(X, Y, bw, bh), d = im.data, amt = .62 * k;
    const tr = 190, tg = 78, tb = 98, tY = .299 * tr + .587 * tg + .114 * tb;   // mawar alami
    for (let p = 0; p < d.length; p += 4) {
      const a = mask[p + 3] / 255 * amt; if (a <= .01) continue;
      const r = d[p], gg = d[p + 1], b = d[p + 2], Yl = .299 * r + .587 * gg + .114 * b;
      // kroma asli diperkuat sedikit, lalu dicampur ke kroma mawar dengan terang yang sama
      const cr = (r - Yl) * 1.25, cg = (gg - Yl) * 1.25, cb = (b - Yl) * 1.25, sc = Math.min(1.2, Yl / tY);
      const nr = Yl + cr + ((tr - tY) * sc - cr) * .6, ng = Yl + cg + ((tg - tY) * sc - cg) * .6, nb = Yl + cb + ((tb - tY) * sc - cb) * .6;
      const dk = 1 - .04 * a;
      d[p] = (r + (nr - r) * a) * dk; d[p + 1] = (gg + (ng - gg) * a) * dk; d[p + 2] = (b + (nb - b) * a) * dk;
    }
    ctx.putImageData(im, X, Y);
  }
  /* pipi merona: sapuan lonjong di tulang pipi, miring ke pelipis, sangat tipis (seperti blush on asli) */
  function blush(ctx, g, k) {
    const u = g.fw;
    [[g.e1, -1], [g.e2, 1]].forEach(([e, sgn]) => {
      const cx = e.x + sgn * u * .03, cy = e.y + u * .26, rx = u * .17, ry = u * .085;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(g.ang + sgn * -.35); ctx.scale(1, ry / rx);
      const grad = (c, a) => { const r = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); r.addColorStop(0, c + a + ')'); r.addColorStop(.45, c + a * .65 + ')'); r.addColorStop(1, c + '0)'); return r; };
      ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = grad('rgba(232,140,148,', .24 * k); ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = grad('rgba(255,135,148,', .2 * k); ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill();
      ctx.restore();
    });
  }

  function apply(ctx, faces, W, H, o) {
    if (!faces || !faces.length || !(o.glow || o.nose || o.slim || o.eyes || o.lips || o.blush)) return;
    for (const f of faces) {
      if (!f || !f.e1 || !f.chin) continue;
      const g = geo(f, W, H);
      if (g.fw < 14) continue;              // wajah terlalu kecil untuk diproses
      if (o.slim) slim(ctx, g, 1);            // bentuk dulu, baru warna
      if (o.eyes) eyes(ctx, f, W, H, 1);
      if (o.nose) nose(ctx, f, g, W, H, 1);
      if (o.blush) blush(ctx, g, 1);
      if (o.lips) lips(ctx, f, g, W, H, 1);
      if (o.glow) glow(ctx, g, W, H, 1);
    }
  }
  window.BEAUTY = { apply };
})();
