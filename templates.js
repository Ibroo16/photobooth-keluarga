/* Photobooth Keluarga — 10 template bingkai foto
 * Setiap template: { id, name, shots, w, h, slots[], bg(x,W,H,S), fg(x,W,H,S) }
 * slot: { x, y, w, h, r (sudut bulat), rot (derajat) }
 */
(function () {
'use strict';

/* ---------- helper gambar ---------- */
function rr(x, X, Y, W, H, r) {
  r = Math.min(r || 0, W / 2, H / 2);
  x.beginPath();
  x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r);
  x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath();
}
function rng(seed) { // mulberry32 — pola acak tapi selalu sama
  return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function setSpacing(x, px) { if ('letterSpacing' in x) x.letterSpacing = (px || 0) + 'px'; }
/* teks satu baris, mengecil otomatis bila terlalu panjang */
function text(x, str, o) {
  if (!str) return 0;
  let size = o.size;
  x.save();
  x.fillStyle = o.color || '#000'; x.textAlign = o.align || 'center'; x.textBaseline = 'middle';
  x.globalAlpha = o.alpha == null ? 1 : o.alpha;
  setSpacing(x, o.spacing);
  const s = o.upper ? str.toUpperCase() : str;
  do { x.font = `${o.weight || 400} ${size}px ${o.font}`; size -= 2; } while (o.max && x.measureText(s).width > o.max && size > 10);
  if (o.shadow) { x.shadowColor = o.shadow; x.shadowBlur = o.blur || 18; x.shadowOffsetY = 2; }
  x.fillText(s, o.x, o.y);
  x.restore();
  return size + 2;
}
function shadowRect(x, X, Y, W, H, r, fill, sh) {
  x.save(); x.shadowColor = sh || 'rgba(0,0,0,.22)'; x.shadowBlur = 30; x.shadowOffsetY = 10;
  x.fillStyle = fill; rr(x, X, Y, W, H, r); x.fill(); x.restore();
}
function heart(x, cx, cy, s, color) {
  x.save(); x.translate(cx, cy); x.scale(s / 20, s / 20); x.fillStyle = color;
  x.beginPath(); x.moveTo(0, 6); x.bezierCurveTo(-14, -4, -8, -16, 0, -8); x.bezierCurveTo(8, -16, 14, -4, 0, 6); x.fill(); x.restore();
}
function snowflake(x, cx, cy, s, a) {
  x.save(); x.translate(cx, cy); x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = Math.max(1.5, s / 9); x.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -s);
    x.moveTo(0, -s * .55); x.lineTo(-s * .25, -s * .78); x.moveTo(0, -s * .55); x.lineTo(s * .25, -s * .78); x.stroke();
  }
  x.restore();
}
function leafSprig(x, X, Y, len, ang, flip, c1, c2) {
  x.save(); x.translate(X, Y); x.rotate(ang); if (flip) x.scale(-1, 1);
  x.strokeStyle = c1; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * .3, -len * .5, len * .1, -len); x.stroke();
  for (let i = 1; i <= 6; i++) {
    const t = i / 7, px = len * .3 * 2 * t * (1 - t) + len * .1 * t * t, py = -len * t;
    [-1, 1].forEach(side => {
      x.save(); x.translate(px, py); x.rotate(side * .9 - .2); x.fillStyle = (i + side) % 2 ? c1 : c2;
      x.beginPath(); x.ellipse(side * 22, 0, 26, 11, 0, 0, Math.PI * 2); x.fill(); x.restore();
    });
  }
  x.restore();
}
const rad = d => d * Math.PI / 180;
function rotPt(px, py, deg) { const a = rad(deg); return { x: px * Math.cos(a) - py * Math.sin(a), y: px * Math.sin(a) + py * Math.cos(a) }; }
const SERIF = 'Fraunces, Georgia, serif', SANS = 'Inter, system-ui, -apple-system, sans-serif',
      HAND = 'Caveat, "Comic Sans MS", cursive', DISPLAY = '"Bebas Neue", Impact, "Arial Narrow", sans-serif';
const yearOf = () => String(new Date().getFullYear());

/* ---------- 10 template ---------- */
const T = [];

/* 1. Klasik Krem */
T.push({
  id: 'klasik', name: 'Klasik Krem', shots: 1, w: 1800, h: 1400,
  slots: [{ x: 60, y: 60, w: 1680, h: 1120 }],
  bg(x, W, H) { x.fillStyle = '#fbf6ee'; x.fillRect(0, 0, W, H); },
  fg(x, W, H, S) {
    x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 3; x.strokeRect(84, 84, 1632, 1072);
    text(x, S.title, { font: SERIF, weight: 600, size: 82, color: '#3b2a1a', x: W / 2, y: 1262, max: 1600 });
    x.fillStyle = '#b89a76'; x.fillRect(W / 2 - 220, 1322, 140, 2); x.fillRect(W / 2 + 80, 1322, 140, 2);
    x.save(); x.translate(W / 2, 1323); x.rotate(Math.PI / 4); x.fillRect(-6, -6, 12, 12); x.restore();
    text(x, S.subtitle, { font: SANS, size: 30, color: '#7a6450', x: W / 2, y: 1362, max: 1400, spacing: 4, upper: true });
  }
});

/* 2. Polaroid */
(function () {
  const cx = 750, cy = 870, th = -2.5, pc = rotPt(0, -120, th);
  T.push({
    id: 'polaroid', name: 'Polaroid', shots: 1, w: 1500, h: 1800,
    slots: [{ x: cx + pc.x - 540, y: cy + pc.y - 540, w: 1080, h: 1080, rot: th }],
    bg(x, W, H) {
      x.fillStyle = '#e7e1d7'; x.fillRect(0, 0, W, H);
      const r = rng(7); x.fillStyle = 'rgba(120,100,80,.07)';
      for (let i = 0; i < 900; i++) { x.beginPath(); x.arc(r() * W, r() * H, r() * 2.4 + .6, 0, 7); x.fill(); }
      x.save(); x.translate(cx, cy); x.rotate(rad(th));
      shadowRect(x, -600, -720, 1200, 1440, 6, '#fffdf8', 'rgba(0,0,0,.28)');
      x.restore();
    },
    fg(x, W, H, S) {
      x.save(); x.translate(cx, cy); x.rotate(rad(th));
      text(x, S.title, { font: HAND, weight: 700, size: 112, color: '#2d2a26', x: 0, y: 552, max: 1080 });
      text(x, S.subtitle, { font: HAND, size: 58, color: '#7b736a', x: 0, y: 640, max: 1000 });
      x.save(); x.translate(10, -712); x.rotate(rad(4)); x.fillStyle = 'rgba(244,222,140,.78)'; x.fillRect(-160, -42, 320, 84); x.restore();
      x.restore();
    }
  });
})();

/* 3. Film Klasik (strip 4) */
(function () {
  const ys = [90, 503, 916, 1329];
  T.push({
    id: 'film', name: 'Film Klasik', shots: 4, w: 720, h: 2200,
    slots: ys.map(y => ({ x: 80, y, w: 560, h: 373 })),
    bg(x, W, H) {
      x.fillStyle = '#121110'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#e8e2d4';
      for (let y = 18; y < H - 20; y += 52) { rr(x, 22, y, 30, 24, 5); x.fill(); rr(x, W - 52, y, 30, 24, 5); x.fill(); }
    },
    fg(x, W, H, S) {
      ys.forEach((y, i) => text(x, `${String(i + 1).padStart(2, '0')}A`, { font: SANS, weight: 700, size: 18, color: '#f29a2e', x: 640, y: y + 373 + 20, align: 'right' }));
      text(x, S.title, { font: DISPLAY, size: 92, color: '#f6f1e7', x: W / 2, y: 1860, max: 560, spacing: 2 });
      text(x, S.subtitle, { font: SANS, weight: 600, size: 24, color: '#f29a2e', x: W / 2, y: 1950, max: 560, spacing: 5, upper: true });
      text(x, 'FILM KELUARGA · 400', { font: SANS, weight: 700, size: 16, color: '#6f6a62', x: W / 2, y: 2120, spacing: 6 });
    }
  });
})();

/* 4. Strip Pastel (strip 4) */
(function () {
  const ys = [80, 500, 920, 1340];
  T.push({
    id: 'pastel', name: 'Strip Pastel', shots: 4, w: 720, h: 2200,
    slots: ys.map(y => ({ x: 80, y, w: 560, h: 380, r: 26 })),
    bg(x, W, H) {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffd6df'); g.addColorStop(1, '#ffe8d2');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      ys.forEach(y => shadowRect(x, 68, y - 12, 584, 404, 34, '#fff', 'rgba(176,74,100,.18)'));
      const r = rng(11);
      for (let i = 0; i < 26; i++) {
        const side = i % 2 ? r() * 46 + 12 : W - 12 - r() * 46;
        heart(x, side, 40 + r() * 1720, 14 + r() * 14, ['#ff8fab', '#ffb3c6', '#f7a072'][i % 3]);
      }
    },
    fg(x, W, H, S) {
      heart(x, W / 2, 1810, 46, '#e5677f');
      text(x, S.title, { font: HAND, weight: 700, size: 88, color: '#b04a64', x: W / 2, y: 1905, max: 600 });
      text(x, S.subtitle, { font: SANS, weight: 600, size: 26, color: '#c07a89', x: W / 2, y: 1995, max: 600, spacing: 3 });
      const r = rng(5);
      for (let i = 0; i < 9; i++) heart(x, 60 + r() * 600, 2060 + r() * 110, 12 + r() * 14, ['#ff8fab', '#ffc2d1', '#f7a072'][i % 3]);
    }
  });
})();

/* 5. Emas Elegan (2x2) */
(function () {
  const p = 110, g = 30, pw = 775, ph = 517, ys = [110, 657];
  const slots = [0, 1, 2, 3].map(i => ({ x: p + (i % 2) * (pw + g), y: ys[i >> 1], w: pw, h: ph }));
  const gold = '#d6b46e';
  T.push({
    id: 'emas', name: 'Emas Elegan', shots: 4, w: 1800, h: 1560, slots,
    bg(x, W, H) {
      const rg = x.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1100); rg.addColorStop(0, '#1a2e50'); rg.addColorStop(1, '#0c172b');
      x.fillStyle = rg; x.fillRect(0, 0, W, H);
      x.strokeStyle = gold; x.lineWidth = 3; x.strokeRect(30, 30, W - 60, H - 60);
      x.lineWidth = 1.2; x.strokeRect(46, 46, W - 92, H - 92);
      [[46, 46, 0], [W - 46, 46, 1], [W - 46, H - 46, 2], [46, H - 46, 3]].forEach(([cx, cy, k]) => {
        x.save(); x.translate(cx, cy); x.rotate(k * Math.PI / 2);
        for (let r = 22; r <= 52; r += 15) { x.beginPath(); x.arc(0, 0, r, 0, Math.PI / 2); x.stroke(); }
        for (let a = 0; a <= 4; a++) { const t = a / 4 * Math.PI / 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(t) * 52, Math.sin(t) * 52); x.stroke(); }
        x.restore();
      });
    },
    fg(x, W, H, S) {
      x.strokeStyle = gold; x.lineWidth = 2; slots.forEach(s => x.strokeRect(s.x - 9, s.y - 9, s.w + 18, s.h + 18));
      text(x, S.title, { font: SERIF, weight: 600, size: 98, color: '#e4c88a', x: W / 2, y: 1316, max: 1500 });
      x.fillStyle = gold; x.fillRect(W / 2 - 300, 1398, 250, 1.5); x.fillRect(W / 2 + 50, 1398, 250, 1.5);
      x.save(); x.translate(W / 2, 1399); x.rotate(Math.PI / 4); x.strokeStyle = gold; x.lineWidth = 2; x.strokeRect(-9, -9, 18, 18); x.restore();
      text(x, S.subtitle, { font: SANS, size: 30, color: '#cdbf9f', x: W / 2, y: 1462, max: 1400, spacing: 8, upper: true });
    }
  });
})();

/* 6. Batik Kawung */
T.push({
  id: 'kawung', name: 'Batik Kawung', shots: 1, w: 1800, h: 1480,
  slots: [{ x: 84, y: 84, w: 1632, h: 1088 }],
  bg(x, W, H) {
    x.fillStyle = '#4a2a16'; x.fillRect(0, 0, W, H);
    const t = 120;
    for (let gy = 0; gy <= H + t; gy += t) for (let gx = 0; gx <= W + t; gx += t) {
      for (let k = 0; k < 4; k++) {
        const a = Math.PI / 4 + k * Math.PI / 2;
        x.save(); x.translate(gx + Math.cos(a) * 31, gy + Math.sin(a) * 31); x.rotate(a);
        x.beginPath(); x.ellipse(0, 0, 33, 19, 0, 0, Math.PI * 2);
        x.fillStyle = '#6a3f22'; x.fill(); x.strokeStyle = '#8c5a34'; x.lineWidth = 3; x.stroke();
        x.beginPath(); x.arc(8, 0, 4, 0, 7); x.fillStyle = '#c4945a'; x.fill();
        x.restore();
      }
      x.beginPath(); x.arc(gx, gy, 6, 0, 7); x.fillStyle = '#c4945a'; x.fill();
    }
    shadowRect(x, 70, 70, 1660, 1116, 4, '#f3e6cc', 'rgba(0,0,0,.4)');
  },
  fg(x, W, H, S) {
    x.fillStyle = 'rgba(36,19,8,.9)'; x.fillRect(70, 1232, 1660, 196);
    x.fillStyle = '#d8b98a'; x.fillRect(70, 1244, 1660, 2); x.fillRect(70, 1414, 1660, 2);
    text(x, S.title, { font: SERIF, weight: 600, size: 80, color: '#f3e6cc', x: W / 2, y: 1308, max: 1500 });
    text(x, S.subtitle, { font: SANS, size: 30, color: '#d8b98a', x: W / 2, y: 1375, max: 1400, spacing: 5, upper: true });
  }
});

/* 7. Konfeti Ceria (2x2) */
(function () {
  const p = 100, g = 30, pw = 785, ph = 523, ys = [100, 653];
  const slots = [0, 1, 2, 3].map(i => ({ x: p + (i % 2) * (pw + g), y: ys[i >> 1], w: pw, h: ph, r: 18 }));
  const C = ['#ff6b6b', '#ffc93c', '#5ec27a', '#4d96ff', '#b779ff', '#ff9f1c'];
  T.push({
    id: 'konfeti', name: 'Konfeti Ceria', shots: 4, w: 1800, h: 1560, slots,
    bg(x, W, H) {
      x.fillStyle = '#fffaf2'; x.fillRect(0, 0, W, H);
      const r = rng(3);
      for (let i = 0; i < 340; i++) {
        const cx = r() * W, cy = r() * H;
        if (cy > 1230 && cy < 1480 && cx > 220 && cx < 1580) continue;
        x.save(); x.translate(cx, cy); x.rotate(r() * 6.3); x.fillStyle = C[i % C.length]; x.globalAlpha = .85;
        if (i % 3 === 0) { x.beginPath(); x.arc(0, 0, 5 + r() * 6, 0, 7); x.fill(); } else x.fillRect(-10, -4, 16 + r() * 12, 8);
        x.restore();
      }
      slots.forEach(s => shadowRect(x, s.x - 12, s.y - 12, s.w + 24, s.h + 24, 26, '#fff', 'rgba(0,0,0,.12)'));
    },
    fg(x, W, H, S) {
      const str = (S.title || '').toUpperCase(); let size = 132;
      x.save(); x.textBaseline = 'middle'; x.textAlign = 'left';
      const widthAt = sz => { x.font = `400 ${sz}px ${DISPLAY}`; return [...str].reduce((a, ch) => a + x.measureText(ch).width + 4, -4); };
      while (widthAt(size) > 1560 && size > 20) size -= 2;
      let cx = W / 2 - widthAt(size) / 2, k = 0;
      for (const ch of str) { x.fillStyle = ch === ' ' ? 'transparent' : C[k++ % C.length]; x.fillText(ch, cx, 1318); cx += x.measureText(ch).width + 4; }
      x.restore();
      text(x, S.subtitle, { font: SANS, weight: 600, size: 34, color: '#4a4a55', x: W / 2, y: 1430, max: 1500, spacing: 3 });
    }
  });
})();

/* 8. Sampul Majalah */
T.push({
  id: 'majalah', name: 'Sampul Majalah', shots: 1, w: 1200, h: 1600,
  slots: [{ x: 0, y: 0, w: 1200, h: 1600 }],
  bg(x, W, H) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); },
  fg(x, W, H, S) {
    let g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 560);
    g = x.createLinearGradient(0, 1000, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.8)'); x.fillStyle = g; x.fillRect(0, 1000, W, 600);
    text(x, S.title, { font: DISPLAY, size: 250, color: '#fff', x: W / 2, y: 165, max: 1100, upper: true, shadow: 'rgba(0,0,0,.35)' });
    text(x, S.subtitle, { font: SANS, weight: 600, size: 28, color: '#fff', x: W / 2, y: 300, max: 1000, spacing: 7, upper: true });
    x.fillStyle = '#f2c94c'; x.fillRect(70, 1188, 380, 54);
    text(x, 'EDISI SPESIAL ' + yearOf(), { font: SANS, weight: 700, size: 26, color: '#1b1b1b', x: 86, y: 1216, align: 'left', spacing: 2 });
    text(x, 'Senyum Paling', { font: SERIF, weight: 600, size: 96, color: '#fff', x: 66, y: 1320, align: 'left', max: 860 });
    text(x, 'Lebar Tahun Ini', { font: SERIF, weight: 600, size: 96, color: '#fff', x: 66, y: 1420, align: 'left', max: 860 });
    text(x, 'Liputan eksklusif keluarga besar  ·  Hal. 1', { font: SANS, size: 24, color: '#e6e6e6', x: 70, y: 1508, align: 'left' });
    x.fillStyle = '#fff'; x.fillRect(990, 1440, 160, 110); x.fillStyle = '#111';
    const r = rng(21); let bx = 1002; while (bx < 1138) { const w = 2 + Math.floor(r() * 4); x.fillRect(bx, 1452, w, 70); bx += w + 2 + Math.floor(r() * 3); }
    text(x, yearOf(), { font: SANS, weight: 700, size: 16, color: '#111', x: 1070, y: 1536, spacing: 4 });
  }
});

/* 23. Tiga Momen (3 foto) */
T.push({
  id: 'tiga', name: 'Tiga Momen', shots: 3, w: 1800, h: 1500,
  slots: [{ x: 80, y: 80, w: 1060, h: 1000, r: 16 }, { x: 1170, y: 80, w: 550, h: 485, r: 16 }, { x: 1170, y: 595, w: 550, h: 485, r: 16 }],
  bg(x, W, H) { x.fillStyle = '#e2e9d9'; x.fillRect(0, 0, W, H); },
  fg(x, W, H, S) {
    leafSprig(x, 150, 1470, 300, -.35, false, '#6f8f5c', '#9ab585');
    leafSprig(x, W - 150, 1470, 300, .35, true, '#6f8f5c', '#9ab585');
    text(x, S.title, { font: SERIF, weight: 600, size: 94, color: '#2f4a2c', x: W / 2, y: 1240, max: 1200 });
    text(x, S.subtitle, { font: SANS, size: 32, color: '#5d7558', x: W / 2, y: 1330, max: 1100, spacing: 4, upper: true });
  }
});

/* ---------- helper tambahan ---------- */
function shapePath(x, X, Y, W, H, r, shape) {
  if (shape === 'arch') {
    const R = W / 2; x.beginPath();
    x.moveTo(X, Y + H); x.lineTo(X, Y + R); x.arc(X + R, Y + R, R, Math.PI, 0); x.lineTo(X + W, Y + H); x.closePath();
  } else if (shape === 'circle') { x.beginPath(); x.ellipse(X + W / 2, Y + H / 2, W / 2, H / 2, 0, 0, Math.PI * 2); }
  else rr(x, X, Y, W, H, r);
}
function heartPath(x, cx, cy, s) {
  x.beginPath(); x.moveTo(cx, cy + s * .3);
  x.bezierCurveTo(cx - s * .7, cy - s * .2, cx - s * .4, cy - s * .8, cx, cy - s * .4);
  x.bezierCurveTo(cx + s * .4, cy - s * .8, cx + s * .7, cy - s * .2, cx, cy + s * .3);
}
function star(x, cx, cy, n, R, r0, rot) {
  x.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = (rot || -Math.PI / 2) + i * Math.PI / n, rr2 = i % 2 ? r0 : R; x.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); }
  x.closePath();
}
function tropLeaf(x, cx, cy, len, wid, ang, color, vein) {
  x.save(); x.translate(cx, cy); x.rotate(ang);
  x.beginPath(); x.moveTo(0, 0);
  x.bezierCurveTo(wid, -len * .25, wid * .85, -len * .8, 0, -len);
  x.bezierCurveTo(-wid * .85, -len * .8, -wid, -len * .25, 0, 0);
  x.fillStyle = color; x.fill();
  x.strokeStyle = vein; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -len * .97); x.stroke();
  x.lineWidth = 2.5;
  for (let i = 1; i < 9; i++) { const y = -len * i / 10, w = wid * Math.sin(Math.PI * i / 10) * .8; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y - len * .06); x.moveTo(0, y); x.lineTo(-w, y - len * .06); x.stroke(); }
  x.restore();
}
function flower(x, cx, cy, r, petal, center, n) {
  n = n || 6; x.save(); x.translate(cx, cy);
  for (let i = 0; i < n; i++) { x.rotate(Math.PI * 2 / n); x.beginPath(); x.ellipse(0, -r * .55, r * .36, r * .55, 0, 0, Math.PI * 2); x.fillStyle = petal; x.fill(); }
  x.beginPath(); x.arc(0, 0, r * .28, 0, 7); x.fillStyle = center; x.fill(); x.restore();
}
function grain(x, W, H, seed, n, color) {
  const r = rng(seed); x.fillStyle = color;
  for (let i = 0; i < n; i++) x.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 2.2);
}
function frameStroke(x, s, pad, color, lw, r, shape) {
  x.save(); x.strokeStyle = color; x.lineWidth = lw;
  shapePath(x, s.x - pad, s.y - pad, s.w + pad * 2, s.h + pad * 2 + (shape === 'arch' ? 0 : 0), (r || 0) + pad, shape); x.stroke(); x.restore();
}

/* 11. Minimalis */
T.push({
  id: 'minimal', name: 'Minimalis', shots: 1, w: 1200, h: 1800,
  slots: [{ x: 120, y: 120, w: 960, h: 1280 }],
  bg(x, W, H) { x.fillStyle = '#f5f3ef'; x.fillRect(0, 0, W, H); },
  fg(x, W, H, S) {
    x.fillStyle = '#1a1a1a'; x.fillRect(120, 1452, 960, 2);
    text(x, S.title, { font: SERIF, weight: 600, size: 74, color: '#151515', x: 120, y: 1530, align: 'left', max: 960 });
    text(x, S.subtitle, { font: SANS, size: 24, color: '#6b6b6b', x: 120, y: 1610, align: 'left', max: 600, spacing: 6, upper: true });
    text(x, 'ARSIP KELUARGA', { font: SANS, weight: 600, size: 20, color: '#9a9a9a', x: 1080, y: 1610, align: 'right', spacing: 6 });
    text(x, 'No. 01', { font: SERIF, weight: 600, size: 26, color: '#9a9a9a', x: 1080, y: 80, align: 'right' });
  }
});

/* 12. Scrapbook */
(function () {
  const P = [{ cx: 560, cy: 590, w: 820, h: 600, rot: -3 }, { cx: 1340, cy: 420, w: 640, h: 460, rot: 4 }, { cx: 1300, cy: 990, w: 620, h: 450, rot: -2.5 }];
  T.push({
    id: 'scrapbook', name: 'Scrapbook', shots: 3, w: 1800, h: 1500,
    slots: P.map(p => ({ x: p.cx - p.w / 2, y: p.cy - p.h / 2, w: p.w, h: p.h, rot: p.rot })),
    bg(x, W, H) {
      x.fillStyle = '#c9a87b'; x.fillRect(0, 0, W, H);
      grain(x, W, H, 31, 9000, 'rgba(90,60,30,.12)'); grain(x, W, H, 32, 5000, 'rgba(255,240,210,.18)');
      P.forEach(p => { x.save(); x.translate(p.cx, p.cy); x.rotate(rad(p.rot)); shadowRect(x, -p.w / 2 - 24, -p.h / 2 - 24, p.w + 48, p.h + 48, 3, '#fffdf7', 'rgba(60,35,10,.35)'); x.restore(); });
    },
    fg(x, W, H, S) {
      P.forEach((p, i) => { x.save(); x.translate(p.cx, p.cy); x.rotate(rad(p.rot + (i % 2 ? -6 : 5))); x.fillStyle = ['rgba(240,214,140,.8)', 'rgba(170,210,200,.8)', 'rgba(240,170,170,.8)'][i]; x.fillRect(-90, -p.h / 2 - 50, 180, 56); x.restore(); });
      text(x, S.title, { font: HAND, weight: 700, size: 124, color: '#3d2a17', x: 500, y: 1190, max: 820 });
      text(x, S.subtitle, { font: HAND, size: 64, color: '#5a3e22', x: 500, y: 1300, max: 760 });
      x.strokeStyle = '#3d2a17'; x.lineWidth = 4; x.lineCap = 'round'; x.lineJoin = 'round';
      star(x, 140, 1080, 5, 34, 14); x.stroke(); star(x, 880, 1390, 5, 24, 10); x.stroke();
      x.beginPath(); x.moveTo(900, 1130); x.quadraticCurveTo(960, 1060, 1010, 1080); x.stroke();
      x.beginPath(); x.moveTo(990, 1060); x.lineTo(1012, 1081); x.lineTo(985, 1097); x.stroke();
    }
  });
})();

/* 13. Neon Malam (2x2) */
(function () {
  const p = 70, g = 24, pw = 518, ph = 650, ys = [210, 884];
  const slots = [0, 1, 2, 3].map(i => ({ x: p + (i % 2) * (pw + g), y: ys[i >> 1], w: pw, h: ph, r: 22 }));
  const pink = '#ff3ea5', cyan = '#2de2e6';
  T.push({
    id: 'neon', name: 'Neon Malam', shots: 4, w: 1200, h: 1800, slots,
    bg(x, W, H) {
      const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a0614'); gr.addColorStop(1, '#1c0a33');
      x.fillStyle = gr; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(160,80,255,.16)'; x.lineWidth = 2;
      for (let gx = 0; gx <= W; gx += 60) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
      for (let gy = 0; gy <= H; gy += 60) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
    },
    fg(x, W, H, S) {
      slots.forEach((s, i) => {
        const c = (i === 0 || i === 3) ? pink : cyan;
        x.save(); x.shadowColor = c; x.shadowBlur = 28; x.strokeStyle = c; x.lineWidth = 7;
        rr(x, s.x - 8, s.y - 8, s.w + 16, s.h + 16, 28); x.stroke(); x.stroke(); x.restore();
      });
      for (let k = 0; k < 2; k++) text(x, S.title, { font: HAND, weight: 700, size: 116, color: '#ffe3f3', x: W / 2, y: 112, max: 1060, shadow: pink, blur: 34 });
      for (let k = 0; k < 2; k++) text(x, S.subtitle, { font: SANS, weight: 600, size: 30, color: '#c9fbfc', x: W / 2, y: 1640, max: 1000, spacing: 8, upper: true, shadow: cyan, blur: 22 });
      x.save(); x.shadowColor = pink; x.shadowBlur = 24; x.strokeStyle = pink; x.lineWidth = 6; heartPath(x, W / 2, 1735, 60); x.stroke(); x.stroke(); x.restore();
    }
  });
})();

/* 14. Retro 70-an */
T.push({
  id: 'retro', name: 'Retro 70-an', shots: 1, w: 1800, h: 1400,
  slots: [{ x: 150, y: 110, w: 1500, h: 940, r: 70 }],
  bg(x, W, H) {
    x.fillStyle = '#f4e4c1'; x.fillRect(0, 0, W, H);
    const C = ['#2e4057', '#66a182', '#edae49', '#ed7d3a', '#d1495b'];
    [[0, H, 1], [W, 0, 1]].forEach(([cx, cy]) => C.forEach((c, i) => { x.beginPath(); x.arc(cx, cy, 320 - i * 55, 0, Math.PI * 2); x.fillStyle = c; x.fill(); }));
    x.beginPath(); x.arc(0, H, 45, 0, 7); x.arc(W, 0, 45, 0, 7); x.fillStyle = '#f4e4c1'; x.fill();
    x.fillStyle = '#2e4057'; rr(x, 150 + 16, 110 + 18, 1500, 940, 70); x.fill();
  },
  fg(x, W, H, S) {
    x.strokeStyle = '#2e4057'; x.lineWidth = 8; rr(x, 150, 110, 1500, 940, 70); x.stroke();
    text(x, S.title, { font: DISPLAY, size: 150, color: '#2e4057', x: W / 2 + 6, y: 1196, max: 1160, upper: true, spacing: 3 });
    text(x, S.title, { font: DISPLAY, size: 150, color: '#d1495b', x: W / 2, y: 1190, max: 1160, upper: true, spacing: 3 });
    text(x, S.subtitle, { font: SANS, weight: 700, size: 30, color: '#2e4057', x: W / 2, y: 1300, max: 1100, spacing: 8, upper: true });
  }
});

/* 15. Pop Art Komik (4 panel) */
(function () {
  const slots = [{ x: 60, y: 60, w: 1000, h: 640 }, { x: 1090, y: 60, w: 650, h: 640 }, { x: 60, y: 730, w: 650, h: 460 }, { x: 740, y: 730, w: 1000, h: 460 }];
  T.push({
    id: 'komik', name: 'Pop Art Komik', shots: 4, w: 1800, h: 1460, slots,
    bg(x, W, H) {
      x.fillStyle = '#ffd60a'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#ff7b00';
      for (let y = 0, row = 0; y < H + 30; y += 26, row++) for (let gx = (row % 2) * 13; gx < W + 30; gx += 26) {
        const rr2 = 2 + 7 * (y / H); x.beginPath(); x.arc(gx, y, rr2, 0, 7); x.fill();
      }
      slots.forEach(s => { x.fillStyle = '#111'; x.fillRect(s.x - 10, s.y - 10, s.w + 20, s.h + 20); });
    },
    fg(x, W, H, S) {
      // balon kata
      x.save(); x.fillStyle = '#fff'; x.strokeStyle = '#111'; x.lineWidth = 7;
      x.beginPath(); x.ellipse(300, 150, 200, 90, 0, 0, Math.PI * 2); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(330, 232); x.lineTo(400, 320); x.lineTo(410, 226); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.ellipse(300, 150, 196, 86, 0, 0, Math.PI * 2); x.fill(); x.restore();
      text(x, 'SERU BANGET!', { font: DISPLAY, size: 70, color: '#111', x: 300, y: 156, max: 330 });
      // ledakan WOW
      x.save(); star(x, 1620, 1120, 14, 150, 95); x.fillStyle = '#ef233c'; x.fill(); x.lineWidth = 7; x.strokeStyle = '#111'; x.stroke(); x.restore();
      x.save(); x.translate(1620, 1124); x.rotate(rad(-10)); text(x, 'WOW!', { font: DISPLAY, size: 92, color: '#ffd60a', x: 0, y: 0 }); x.restore();
      // judul
      x.save(); x.translate(W / 2, 1305); x.rotate(rad(-1.2));
      x.fillStyle = '#111'; x.fillRect(-640 + 10, -70 + 10, 1280, 140); x.fillStyle = '#fff'; x.fillRect(-640, -70, 1280, 140);
      x.strokeStyle = '#111'; x.lineWidth = 6; x.strokeRect(-640, -70, 1280, 140);
      text(x, S.title, { font: DISPLAY, size: 110, color: '#111', x: 0, y: 4, max: 1200, upper: true, spacing: 2 });
      x.restore();
      x.fillStyle = '#111'; x.fillRect(W / 2 - 300, 1392, 600, 48);
      text(x, S.subtitle, { font: SANS, weight: 700, size: 24, color: '#ffd60a', x: W / 2, y: 1417, max: 560, spacing: 6, upper: true });
    }
  });
})();

/* 16. Memphis Geometris (3 foto) */
(function () {
  const ys = [120, 600, 1080];
  const slots = ys.map(y => ({ x: 120, y, w: 960, h: 440 }));
  T.push({
    id: 'memphis', name: 'Memphis Geometris', shots: 3, w: 1200, h: 1800, slots,
    bg(x, W, H) {
      x.fillStyle = '#fdf0d5'; x.fillRect(0, 0, W, H);
      const r = rng(17), C = ['#ff595e', '#1982c4', '#6a4c93', '#ffca3a', '#8ac926'];
      for (let i = 0; i < 70; i++) {
        const cx = r() * W, cy = r() * H; if (cy > 1560 && cy < 1790 && cx > 120 && cx < 1080) continue;
        const c = C[i % 5], k = i % 4; x.save(); x.translate(cx, cy); x.rotate(r() * 6.3);
        if (k === 0) { x.beginPath(); x.arc(0, 0, 14 + r() * 22, 0, 7); x.fillStyle = c; x.fill(); }
        else if (k === 1) { x.beginPath(); x.moveTo(0, -26); x.lineTo(24, 18); x.lineTo(-24, 18); x.closePath(); x.strokeStyle = c; x.lineWidth = 6; x.stroke(); }
        else if (k === 2) { x.beginPath(); for (let j = 0; j < 6; j++) x.lineTo(j * 14 - 35, j % 2 ? -10 : 10); x.strokeStyle = c; x.lineWidth = 6; x.lineJoin = 'round'; x.stroke(); }
        else { x.fillStyle = c; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { x.beginPath(); x.arc(a * 16, b * 16, 4, 0, 7); x.fill(); } }
        x.restore();
      }
      slots.forEach((s, i) => { x.fillStyle = ['#ff595e', '#1982c4', '#ffca3a'][i]; x.fillRect(s.x + 22, s.y + 22, s.w, s.h); x.fillStyle = '#1b1b1b'; x.fillRect(s.x - 6, s.y - 6, s.w + 12, s.h + 12); });
    },
    fg(x, W, H, S) {
      x.save(); x.translate(W / 2, 1650); x.rotate(rad(-2)); x.fillStyle = '#ffca3a'; x.fillRect(-470, -58, 940, 116); x.restore();
      text(x, S.title, { font: DISPLAY, size: 118, color: '#1b1b1b', x: W / 2, y: 1652, max: 980, upper: true, spacing: 2 });
      text(x, S.subtitle, { font: SANS, weight: 700, size: 28, color: '#1b1b1b', x: W / 2, y: 1752, max: 1000, spacing: 6, upper: true });
    }
  });
})();

/* 17. Galeri Museum */
T.push({
  id: 'museum', name: 'Galeri Museum', shots: 1, w: 1500, h: 1800,
  slots: [{ x: 290, y: 250, w: 920, h: 1160 }],
  bg(x, W, H) {
    x.fillStyle = '#2c4236'; x.fillRect(0, 0, W, H);
    for (let gx = 0; gx < W; gx += 50) { x.fillStyle = (gx / 50) % 2 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.05)'; x.fillRect(gx, 0, 50, H); }
    const sp = x.createRadialGradient(W / 2, 120, 50, W / 2, 500, 1000); sp.addColorStop(0, 'rgba(255,240,200,.30)'); sp.addColorStop(1, 'rgba(0,0,0,.35)');
    x.fillStyle = sp; x.fillRect(0, 0, W, H);
    const gold = x.createLinearGradient(210, 170, 1290, 1490);
    gold.addColorStop(0, '#7a5a22'); gold.addColorStop(.3, '#e7cb83'); gold.addColorStop(.55, '#9b7633'); gold.addColorStop(.8, '#f0d896'); gold.addColorStop(1, '#6e501d');
    x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 50; x.shadowOffsetY = 25; x.fillStyle = gold; x.fillRect(210, 170, 1080, 1320); x.restore();
    x.strokeStyle = 'rgba(60,40,10,.55)'; x.lineWidth = 3;
    [[228, 188, 1044, 1284], [252, 212, 996, 1236], [270, 230, 960, 1200]].forEach(r => x.strokeRect(...r));
    x.strokeStyle = 'rgba(255,240,200,.55)'; x.lineWidth = 2; x.strokeRect(240, 200, 1020, 1260);
    [[240, 200], [1260, 200], [240, 1460], [1260, 1460]].forEach(([cx, cy]) => { x.beginPath(); x.arc(cx, cy, 26, 0, 7); x.fillStyle = gold; x.fill(); x.stroke(); });
    x.fillStyle = '#1d140a'; x.fillRect(278, 238, 944, 1184);
  },
  fg(x, W, H, S) {
    shadowRect(x, 500, 1570, 500, 160, 4, '#fbf8f1', 'rgba(0,0,0,.45)');
    text(x, S.title, { font: SERIF, weight: 600, size: 36, color: '#1b1b1b', x: W / 2, y: 1618, max: 440 });
    text(x, S.subtitle, { font: SANS, size: 20, color: '#555', x: W / 2, y: 1662, max: 440 });
    text(x, 'Senyum di atas kanvas, ' + yearOf(), { font: SANS, size: 18, color: '#888', x: W / 2, y: 1698, max: 440 });
  }
});

/* 18. Tropis */
T.push({
  id: 'tropis', name: 'Tropis', shots: 1, w: 1500, h: 1800,
  slots: [{ x: 250, y: 170, w: 1000, h: 1200, shape: 'arch' }],
  bg(x, W, H) {
    x.fillStyle = '#f7e3cf'; x.fillRect(0, 0, W, H);
    x.beginPath(); x.arc(W - 260, 300, 220, 0, 7); x.fillStyle = '#f2b38f'; x.fill();
    [[150, 420, 520, 190, -.5, '#3f7d5a'], [1350, 1280, 560, 200, 2.4, '#2d6a4f'], [80, 1500, 480, 170, .4, '#52906a']].forEach(a => tropLeaf(x, a[0], a[1], a[2], a[3], a[4], a[5], 'rgba(255,255,255,.35)'));
  },
  fg(x, W, H, S) {
    x.strokeStyle = '#2d6a4f'; x.lineWidth = 6; shapePath(x, 230, 150, 1040, 1240, 0, 'arch'); x.stroke();
    tropLeaf(x, 1440, 120, 460, 170, -2.3, '#2d6a4f', 'rgba(255,255,255,.35)');
    tropLeaf(x, 1500, 330, 380, 140, -1.7, '#52906a', 'rgba(255,255,255,.35)');
    tropLeaf(x, 40, 1290, 440, 160, .9, '#3f7d5a', 'rgba(255,255,255,.35)');
    tropLeaf(x, 150, 1420, 360, 130, .35, '#74a57f', 'rgba(255,255,255,.35)');
    text(x, S.title, { font: SERIF, weight: 600, size: 96, color: '#24473a', x: W / 2, y: 1525, max: 1100 });
    text(x, S.subtitle, { font: SANS, weight: 600, size: 30, color: '#b5654a', x: W / 2, y: 1625, max: 1000, spacing: 6, upper: true });
  }
});

/* 19. Boho Lengkung (3 foto) */
(function () {
  const xs = [150, 660, 1170], slots = xs.map(sx => ({ x: sx, y: 170, w: 480, h: 760, shape: 'arch' }));
  T.push({
    id: 'boho', name: 'Boho Lengkung', shots: 3, w: 1800, h: 1400, slots,
    bg(x, W, H) {
      x.fillStyle = '#efe3d3'; x.fillRect(0, 0, W, H); grain(x, W, H, 41, 4000, 'rgba(140,90,50,.08)');
      x.beginPath(); x.arc(W / 2, 0, 130, 0, Math.PI); x.fillStyle = '#e3a873'; x.fill();
      x.strokeStyle = '#e3a873'; x.lineWidth = 5; x.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9; x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * 150, Math.sin(a) * 150); x.lineTo(W / 2 + Math.cos(a) * 190, Math.sin(a) * 190); x.stroke(); }
      slots.forEach((s, i) => { x.fillStyle = ['#c8714d', '#d9a35b', '#8fa58a'][i]; shapePath(x, s.x + 18, s.y + 18, s.w, s.h, 0, 'arch'); x.fill(); });
    },
    fg(x, W, H, S) {
      slots.forEach(s => { x.strokeStyle = '#8a4b2c'; x.lineWidth = 3; shapePath(x, s.x - 12, s.y - 12, s.w + 24, s.h + 24, 0, 'arch'); x.stroke(); });
      [[230, 1260], [W - 230, 1260]].forEach(([cx, cy]) => ['#c8714d', '#d9a35b', '#8fa58a'].forEach((c, i) => { x.beginPath(); x.arc(cx, cy, 90 - i * 24, Math.PI, 0); x.strokeStyle = c; x.lineWidth = 16; x.lineCap = 'butt'; x.stroke(); }));
      text(x, S.title, { font: SERIF, weight: 600, size: 92, color: '#7a3f22', x: W / 2, y: 1085, max: 1100 });
      text(x, S.subtitle, { font: SANS, weight: 600, size: 30, color: '#a8775a', x: W / 2, y: 1180, max: 1000, spacing: 6, upper: true });
      x.fillStyle = '#c8714d'; for (let i = -3; i <= 3; i++) { x.beginPath(); x.arc(W / 2 + i * 40, 1260, i === 0 ? 8 : 5, 0, 7); x.fill(); }
    }
  });
})();

/* 20. Taman Bunga (2x2) */
(function () {
  const p = 100, g = 30, pw = 785, ph = 523, ys = [100, 653];
  const slots = [0, 1, 2, 3].map(i => ({ x: p + (i % 2) * (pw + g), y: ys[i >> 1], w: pw, h: ph, r: 22 }));
  const F = [['#f4a6b7', '#f7d774'], ['#f9c784', '#c0603b'], ['#cdb4db', '#f7d774'], ['#ffffff', '#f2b134'], ['#f28482', '#ffe8a3']];
  T.push({
    id: 'bunga', name: 'Taman Bunga', shots: 4, w: 1800, h: 1560, slots,
    bg(x, W, H) {
      x.fillStyle = '#fff6ee'; x.fillRect(0, 0, W, H);
      slots.forEach(s => shadowRect(x, s.x - 12, s.y - 12, s.w + 24, s.h + 24, 30, '#fff', 'rgba(156,74,91,.16)'));
    },
    fg(x, W, H, S) {
      const r = rng(23);
      const cluster = (cx, cy, n, spread) => {
        for (let i = 0; i < n; i++) { const a = r() * 6.3, d = r() * spread; tropLeaf(x, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 70 + r() * 40, 26, r() * 6.3, '#8fb98b', 'rgba(255,255,255,.3)'); }
        for (let i = 0; i < n; i++) { const a = r() * 6.3, d = r() * spread, f = F[Math.floor(r() * F.length)]; flower(x, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 34 + r() * 30, f[0], f[1], 5 + (i % 2)); }
      };
      cluster(90, 90, 7, 90); cluster(W - 90, 90, 7, 90); cluster(W / 2, 640, 6, 70); cluster(90, 1470, 6, 80); cluster(W - 90, 1470, 6, 80);
      text(x, S.title, { font: SERIF, weight: 600, size: 96, color: '#9c4a5b', x: W / 2, y: 1320, max: 1300 });
      text(x, S.subtitle, { font: SANS, weight: 600, size: 30, color: '#b07c6e', x: W / 2, y: 1425, max: 1200, spacing: 5, upper: true });
    }
  });
})();

/* 21. Postingan Sosmed */
(function () {
  const handle = s => (s || 'keluarga').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '').slice(0, 26) || 'keluarga';
  T.push({
    id: 'sosmed', name: 'Postingan Sosmed', shots: 1, w: 1200, h: 1640,
    slots: [{ x: 0, y: 180, w: 1200, h: 1200 }],
    bg(x, W, H) { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); },
    fg(x, W, H, S) {
      const ring = x.createLinearGradient(40, 140, 140, 40); ring.addColorStop(0, '#f9a825'); ring.addColorStop(.5, '#ee2a7b'); ring.addColorStop(1, '#6228d7');
      x.beginPath(); x.arc(90, 90, 50, 0, 7); x.fillStyle = ring; x.fill();
      x.beginPath(); x.arc(90, 90, 44, 0, 7); x.fillStyle = '#fff'; x.fill();
      x.beginPath(); x.arc(90, 90, 39, 0, 7); x.fillStyle = '#f2b45a'; x.fill();
      text(x, (S.title || 'K').trim().charAt(0).toUpperCase(), { font: SERIF, weight: 600, size: 42, color: '#fff', x: 90, y: 92 });
      text(x, handle(S.title), { font: SANS, weight: 700, size: 32, color: '#111', x: 166, y: 74, align: 'left', max: 860 });
      text(x, S.subtitle, { font: SANS, size: 24, color: '#666', x: 166, y: 112, align: 'left', max: 860 });
      x.fillStyle = '#111'; [0, 1, 2].forEach(i => { x.beginPath(); x.arc(1110 + i * 22, 90, 5, 0, 7); x.fill(); });
      const y = 1445; x.lineWidth = 4.5; x.strokeStyle = '#111'; x.lineJoin = 'round'; x.lineCap = 'round';
      heartPath(x, 66, y + 4, 62); x.fillStyle = '#ed2d4f'; x.fill();
      x.beginPath(); x.arc(160, y, 25, rad(40), rad(380)); x.lineTo(184, y + 26); x.closePath(); x.stroke();
      x.beginPath(); x.moveTo(228, y - 22); x.lineTo(282, y - 24); x.lineTo(252, y + 26); x.lineTo(246, y - 2); x.closePath(); x.stroke();
      x.beginPath(); x.moveTo(1118, y - 26); x.lineTo(1158, y - 26); x.lineTo(1158, y + 26); x.lineTo(1138, y + 10); x.lineTo(1118, y + 26); x.closePath(); x.stroke();
      text(x, 'Disukai oleh Nenek dan 99+ anggota keluarga lainnya', { font: SANS, weight: 700, size: 27, color: '#111', x: 40, y: 1515, align: 'left', max: 1120 });
      x.save(); x.font = `700 27px ${SANS}`; x.textBaseline = 'middle'; x.fillStyle = '#111'; const hn = handle(S.title); x.fillText(hn, 40, 1562);
      const wN = x.measureText(hn + '  ').width; x.restore();
      text(x, S.title, { font: SANS, size: 27, color: '#222', x: 40 + wN, y: 1562, align: 'left', max: 1120 - wN });
      text(x, 'BARU SAJA', { font: SANS, size: 19, color: '#999', x: 40, y: 1606, align: 'left', spacing: 2 });
    }
  });
})();

/* 22. Tiket Kebahagiaan */
T.push({
  id: 'tiket', name: 'Tiket Kebahagiaan', shots: 1, w: 1900, h: 1000,
  slots: [{ x: 90, y: 175, w: 1240, h: 745, r: 14 }],
  bg(x, W, H) {
    x.fillStyle = '#1d3557'; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(255,255,255,.06)'; x.lineWidth = 2;
    for (let i = -H; i < W; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H, H); x.stroke(); }
    shadowRect(x, 40, 40, 1820, 920, 34, '#fdf6ec', 'rgba(0,0,0,.4)');
    x.save(); rr(x, 40, 40, 1820, 920, 34); x.clip(); x.fillStyle = '#e63946'; x.fillRect(40, 40, 1820, 110); x.restore();
  },
  fg(x, W, H, S) {
    text(x, 'BOARDING PASS  ·  TIKET KEBAHAGIAAN', { font: DISPLAY, size: 58, color: '#fff', x: 90, y: 98, align: 'left', spacing: 3, max: 1240 });
    text(x, 'KELAS VIP', { font: DISPLAY, size: 52, color: '#fff', x: 1620, y: 98, spacing: 3 });
    x.fillStyle = '#1d3557'; [[1380, 40], [1380, 960]].forEach(([cx, cy]) => { x.beginPath(); x.arc(cx, cy, 34, 0, 7); x.fill(); });
    x.save(); x.setLineDash([16, 12]); x.strokeStyle = '#b8b0a3'; x.lineWidth = 4; x.beginPath(); x.moveTo(1380, 160); x.lineTo(1380, 930); x.stroke(); x.restore();
    const L = (label, value, X, Y, max) => { text(x, label, { font: SANS, weight: 600, size: 20, color: '#8d8578', x: X, y: Y, align: 'left', spacing: 4 }); text(x, value, { font: DISPLAY, size: 54, color: '#1d3557', x: X, y: Y + 50, align: 'left', max: max || 400, spacing: 1 }); };
    L('PENUMPANG', S.guest || S.title, 1430, 215, 400);
    L('TUJUAN', S.guest ? S.title : 'Kebahagiaan', 1430, 345, 400);
    L('TANGGAL', (S.guest ? S.baseSubtitle : S.subtitle), 1430, 475, 400);
    L('GERBANG', 'A1', 1430, 605, 150); L('KURSI', 'Keluarga', 1610, 605, 220);
    const r = rng(77); let bx = 1430; x.fillStyle = '#1d3557';
    while (bx < 1820) { const w = 2 + Math.floor(r() * 6); x.fillRect(bx, 760, w, 140); bx += w + 3 + Math.floor(r() * 5); }
  }
});

/* ================= 16 template tambahan ================= */
const MONO = '"Courier New", ui-monospace, monospace';
const BULAN = ['JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI', 'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
/* teks paragraf yang membungkus otomatis */
function wrap(x, str, X, Y, maxW, lh, font, color, align) {
  x.save(); x.font = font; x.fillStyle = color; x.textBaseline = 'top'; x.textAlign = align || 'left';
  const words = String(str || '').split(/\s+/); let line = '', y = Y;
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (x.measureText(t).width > maxW && line) { x.fillText(line, X, y); line = w; y += lh; } else line = t;
  }
  if (line) { x.fillText(line, X, y); y += lh; }
  x.restore(); return y;
}
function pixelHeart(x, X, Y, s, color) {
  const P = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000'];
  x.fillStyle = color; P.forEach((row, j) => [...row].forEach((c, i) => { if (c === '1') x.fillRect(X + i * s, Y + j * s, s, s); }));
}

/* 22. Poster Film */
T.push({
  id: 'film2', name: 'Poster Film', shots: 1, w: 1200, h: 1800,
  slots: [{ x: 0, y: 0, w: 1200, h: 1380 }],
  bg(x, W, H) { x.fillStyle = '#050505'; x.fillRect(0, 0, W, H); },
  fg(x, W, H, S) {
    let g = x.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, 'rgba(0,0,0,.65)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 300);
    g = x.createLinearGradient(0, 980, 0, 1380); g.addColorStop(0, 'rgba(5,5,5,0)'); g.addColorStop(1, 'rgba(5,5,5,1)'); x.fillStyle = g; x.fillRect(0, 980, W, 400);
    text(x, 'KELUARGA BESAR MEMPERSEMBAHKAN', { font: SANS, weight: 600, size: 26, color: '#e8e2d8', x: W / 2, y: 90, spacing: 10 });
    text(x, S.title, { font: DISPLAY, size: 210, color: '#f6f1e7', x: W / 2, y: 1400, max: 1100, upper: true, spacing: 4, shadow: 'rgba(0,0,0,.8)', blur: 30 });
    text(x, 'SEBUAH KISAH TENTANG CINTA, TAWA & MAKAN BESAR', { font: SANS, weight: 600, size: 26, color: '#f2b45a', x: W / 2, y: 1530, max: 1080, spacing: 5 });
    wrap(x, 'DIBINTANGI SELURUH KELUARGA  ·  SUTRADARA NENEK  ·  PRODUSER KAKEK  ·  MUSIK TAWA ANAK-ANAK  ·  KONSUMSI TANTE & OM  ·  DOKUMENTASI PHOTOBOOTH', W / 2, 1585, 980, 30, `600 19px ${SANS}`, '#8f887d', 'center');
    x.fillStyle = '#f2b45a'; for (let i = 0; i < 5; i++) { star(x, W / 2 - 120 + i * 60, 1690, 5, 22, 9); x.fill(); }
    text(x, 'TAYANG ' + (S.subtitle || ''), { font: DISPLAY, size: 52, color: '#f6f1e7', x: W / 2, y: 1755, max: 1000, upper: true, spacing: 4 });
  }
});

/* 23. Vaporwave */
T.push({
  id: 'vapor', name: 'Vaporwave', shots: 1, w: 1200, h: 1600,
  slots: [{ x: 230, y: 250, w: 740, h: 740, r: 8 }],
  bg(x, W, H) {
    let g = x.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, '#1a0638'); g.addColorStop(.55, '#b02a8a'); g.addColorStop(1, '#ff9a76');
    x.fillStyle = g; x.fillRect(0, 0, W, 1100);
    const r = rng(12); x.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { x.globalAlpha = .3 + r() * .7; x.fillRect(r() * W, r() * 600, 2, 2); } x.globalAlpha = 1;
    x.save(); x.beginPath(); x.arc(600, 760, 470, 0, Math.PI * 2); x.clip();
    g = x.createLinearGradient(0, 290, 0, 1230); g.addColorStop(0, '#ffe36e'); g.addColorStop(1, '#ff3ea5'); x.fillStyle = g; x.fillRect(0, 280, W, 960);
    for (let i = 0; i < 9; i++) { const y = 840 + i * 30, hh = 6 + i * 3; x.clearRect(0, y, W, hh); x.fillStyle = '#c0398e'; x.fillRect(0, y, W, hh); }
    x.restore();
    g = x.createLinearGradient(0, 1100, 0, H); g.addColorStop(0, '#2a0845'); g.addColorStop(1, '#0d0221'); x.fillStyle = g; x.fillRect(0, 1100, W, H - 1100);
    x.strokeStyle = '#ff3ea5'; x.lineWidth = 3; x.shadowColor = '#ff3ea5'; x.shadowBlur = 12;
    for (let i = 0; i < 14; i++) { const y = 1100 + Math.pow(i / 13, 1.8) * 500; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    for (let i = -12; i <= 12; i++) { x.beginPath(); x.moveTo(600 + i * 22, 1100); x.lineTo(600 + i * 190, H); x.stroke(); }
    x.shadowBlur = 0;
  },
  fg(x, W, H, S) {
    x.save(); x.strokeStyle = '#2de2e6'; x.lineWidth = 8; x.shadowColor = '#2de2e6'; x.shadowBlur = 30; x.strokeRect(222, 242, 756, 756); x.strokeRect(222, 242, 756, 756); x.restore();
    const t = (S.title || '').toUpperCase(); let size = 150; x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; setSpacing(x, 6);
    do { x.font = `400 ${size}px ${DISPLAY}`; size -= 2; } while (x.measureText(t).width > 1080 && size > 30);
    x.fillStyle = '#ff3ea5'; x.fillText(t, W / 2 + 6, 1206);
    const cg = x.createLinearGradient(0, 1140, 0, 1260); cg.addColorStop(0, '#e0fbff'); cg.addColorStop(.48, '#7ef0ff'); cg.addColorStop(.52, '#2b6cb0'); cg.addColorStop(1, '#e0fbff');
    x.fillStyle = cg; x.fillText(t, W / 2, 1200); x.restore();
    text(x, S.subtitle, { font: SANS, weight: 700, size: 30, color: '#7ef0ff', x: W / 2, y: 1330, max: 1000, spacing: 12, upper: true, shadow: '#2de2e6', blur: 14 });
    text(x, 'ＫＥＬＵＡＲＧＡ', { font: SANS, weight: 700, size: 34, color: '#ffffff', x: W / 2, y: 140, spacing: 14, alpha: .85 });
  }
});

/* 24. Koran Keluarga */
T.push({
  id: 'koran', name: 'Koran Keluarga', shots: 2, w: 1500, h: 1900,
  slots: [{ x: 60, y: 430, w: 900, h: 640 }, { x: 990, y: 720, w: 450, h: 340 }],
  bg(x, W, H) { x.fillStyle = '#f2ede1'; x.fillRect(0, 0, W, H); grain(x, W, H, 51, 6000, 'rgba(90,70,40,.08)'); },
  fg(x, W, H, S) {
    const ink = '#1d1a16';
    text(x, 'Kabar Keluarga', { font: SERIF, weight: 600, size: 150, color: ink, x: W / 2, y: 120, max: 1380 });
    x.fillStyle = ink; x.fillRect(60, 210, W - 120, 5); x.fillRect(60, 222, W - 120, 1.5);
    text(x, 'EDISI ' + (S.subtitle || ''), { font: SANS, weight: 700, size: 20, color: ink, x: 60, y: 248, align: 'left', spacing: 3, upper: true, max: 600 });
    text(x, 'No. 1  ·  TERBIT SEKALI SEUMUR HIDUP', { font: SANS, weight: 700, size: 20, color: ink, x: W / 2, y: 248, spacing: 3 });
    text(x, 'HARGA: GRATIS', { font: SANS, weight: 700, size: 20, color: ink, x: W - 60, y: 248, align: 'right', spacing: 3 });
    x.fillRect(60, 272, W - 120, 1.5);
    text(x, (S.title || '') + ' Berlangsung Meriah!', { font: SERIF, weight: 600, size: 84, color: ink, x: W / 2, y: 345, max: 1380 });
    wrap(x, 'Foto: Seluruh keluarga kompak tersenyum lebar di depan kamera. (Dok. Photobooth)', 60, 1084, 900, 26, `400 20px ${SANS}`, '#5b5449');
    text(x, 'BERITA UTAMA', { font: DISPLAY, size: 44, color: '#b3261e', x: 990, y: 460, align: 'left', spacing: 2 });
    wrap(x, 'Suasana hangat menyelimuti acara keluarga hari ini. Tawa, cerita lama, dan masakan andalan Nenek membuat semua betah berlama-lama. Menurut sumber terpercaya, foto ini adalah yang terbaik tahun ini.', 990, 500, 450, 30, `400 21px ${SERIF}`, ink);
    wrap(x, 'Momen tak terlupakan, terekam abadi.', 990, 1072, 450, 26, `400 19px ${SANS}`, '#5b5449');
    x.fillStyle = ink; x.fillRect(60, 1140, W - 120, 1.5);
    const cols = [['CUACA', 'Cerah berawan, 100% kemungkinan tawa. Angin sepoi-sepoi dari dapur membawa aroma rendang.'],
      ['RESEP PEKAN INI', 'Rendang rahasia Nenek. Bahan utama: kesabaran, cinta, dan tiga jam mengaduk tanpa henti.'],
      ['IKLAN BARIS', 'DICARI: relawan cuci piring setelah makan besar. Imbalan: pahala & sisa kue. Hub. Ibu.']];
    cols.forEach(([h, b], i) => {
      const X = 60 + i * 470; if (i) x.fillRect(X - 18, 1170, 1.5, 640);
      text(x, h, { font: DISPLAY, size: 40, color: ink, x: X, y: 1200, align: 'left', spacing: 2 });
      const y = wrap(x, b, X, 1240, 430, 32, `400 23px ${SERIF}`, ink);
      for (let k = 0; k < 9; k++) { x.fillStyle = 'rgba(29,26,22,.18)'; x.fillRect(X, y + 20 + k * 40, 430 - (k % 3) * 60, 12); }
    });
    x.fillStyle = ink; x.fillRect(60, 1840, W - 120, 5);
  }
});

/* 25. Layar Ponsel */
T.push({
  id: 'ponsel', name: 'Layar Ponsel', shots: 1, w: 1080, h: 1920,
  slots: [{ x: 0, y: 0, w: 1080, h: 1920 }],
  bg(x, W, H) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); },
  fg(x, W, H, S) {
    let g = x.createLinearGradient(0, 0, 0, 620); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 620);
    g = x.createLinearGradient(0, 1250, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = g; x.fillRect(0, 1250, W, H - 1250);
    const d = new Date(), hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
    text(x, `${hh}:${mm}`, { font: SANS, weight: 600, size: 36, color: '#fff', x: 80, y: 62, align: 'left' });
    x.fillStyle = '#fff'; [0, 1, 2, 3].forEach(i => x.fillRect(W - 210 + i * 16, 74 - i * 7, 10, 10 + i * 7)); rr(x, W - 130, 50, 62, 30, 8); x.fill();
    text(x, `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()].charAt(0) + BULAN[d.getMonth()].slice(1).toLowerCase()}`, { font: SANS, weight: 600, size: 44, color: '#fff', x: W / 2, y: 230, shadow: 'rgba(0,0,0,.4)' });
    text(x, `${hh}:${mm}`, { font: SANS, weight: 700, size: 230, color: '#fff', x: W / 2, y: 390, shadow: 'rgba(0,0,0,.35)', blur: 30 });
    const note = (y, who, msg, t) => {
      x.save(); x.fillStyle = 'rgba(245,245,250,.78)'; rr(x, 50, y, W - 100, 170, 42); x.fill(); x.restore();
      const ig = x.createLinearGradient(90, y + 40, 170, y + 120); ig.addColorStop(0, '#f2b45a'); ig.addColorStop(1, '#ff6b8b'); x.fillStyle = ig; rr(x, 90, y + 45, 80, 80, 20); x.fill();
      text(x, (S.title || 'K').charAt(0).toUpperCase(), { font: SERIF, weight: 600, size: 44, color: '#fff', x: 130, y: y + 87 });
      text(x, S.title, { font: SANS, weight: 700, size: 32, color: '#111', x: 200, y: y + 62, align: 'left', max: 560 });
      text(x, t, { font: SANS, size: 26, color: '#666', x: W - 90, y: y + 62, align: 'right' });
      text(x, `${who}: ${msg}`, { font: SANS, size: 32, color: '#222', x: 200, y: y + 112, align: 'left', max: W - 300 });
    };
    note(1330, 'Nenek', 'Fotonya bagus banget!', 'sekarang');
    note(1520, 'Tante', 'Kirim ke grup ya, cantik semua', '1 mnt lalu');
    [[150, 'senter'], [W - 150, 'kamera']].forEach(([cx]) => { x.fillStyle = 'rgba(30,30,30,.55)'; x.beginPath(); x.arc(cx, 1790, 62, 0, 7); x.fill(); });
    x.strokeStyle = '#fff'; x.lineWidth = 5; rr(x, 133, 1762, 34, 56, 8); x.stroke(); rr(x, W - 182, 1772, 64, 44, 10); x.stroke(); x.beginPath(); x.arc(W - 150, 1794, 13, 0, 7); x.stroke();
    x.fillStyle = '#fff'; rr(x, W / 2 - 140, 1880, 280, 10, 5); x.fill();
  }
});

/* 26. Kartu Anggota Keluarga */
T.push({
  id: 'kartu', name: 'Kartu Anggota', shots: 1, w: 1800, h: 1150,
  slots: [{ x: 170, y: 310, w: 520, h: 650, r: 18 }],
  bg(x, W, H) {
    x.fillStyle = '#20343a'; x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(100, 100, 1700, 1050); g.addColorStop(0, '#fbf3df'); g.addColorStop(1, '#e8dcc0');
    x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 50; x.shadowOffsetY = 20; x.fillStyle = g; rr(x, 100, 100, 1600, 950, 48); x.fill(); x.restore();
    x.save(); rr(x, 100, 100, 1600, 950, 48); x.clip();
    x.strokeStyle = 'rgba(30,90,110,.10)'; x.lineWidth = 2;
    for (let k = 0; k < 26; k++) { x.beginPath(); for (let X = 100; X <= 1700; X += 8) { const Y = 300 + k * 30 + Math.sin(X / 60 + k * .5) * 22; X === 100 ? x.moveTo(X, Y) : x.lineTo(X, Y); } x.stroke(); }
    const hg = x.createLinearGradient(100, 0, 1700, 0); hg.addColorStop(0, '#16425b'); hg.addColorStop(1, '#2f6690'); x.fillStyle = hg; x.fillRect(100, 100, 1600, 160);
    x.restore();
  },
  fg(x, W, H, S) {
    text(x, 'KARTU ANGGOTA KELUARGA', { font: DISPLAY, size: 76, color: '#fff', x: 170, y: 160, align: 'left', spacing: 4 });
    text(x, 'REPUBLIK KELUARGA BAHAGIA  ·  BERLAKU SEUMUR HIDUP', { font: SANS, weight: 600, size: 22, color: '#cfe3ee', x: 170, y: 220, align: 'left', spacing: 4 });
    x.save(); x.translate(1600, 180); x.strokeStyle = '#f2c14e'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 52, 0, 7); x.stroke(); x.fillStyle = '#f2c14e'; star(x, 0, 0, 5, 30, 12); x.fill(); x.restore();
    x.strokeStyle = '#16425b'; x.lineWidth = 4; rr(x, 162, 302, 536, 666, 22); x.stroke();
    const F = (label, value, y) => { text(x, label, { font: SANS, weight: 700, size: 22, color: '#7a6f5c', x: 760, y, align: 'left', spacing: 4 }); text(x, value, { font: DISPLAY, size: 58, color: '#16425b', x: 760, y: y + 50, align: 'left', max: 880, spacing: 1 }); };
    F('NAMA', S.guest || 'Anggota Kesayangan', 330); F('ACARA', S.title, 450); F('TANGGAL', (S.guest ? S.baseSubtitle : S.subtitle), 570); F('STATUS', 'Bahagia Selamanya', 690);
    text(x, 'Nenek', { font: HAND, weight: 700, size: 84, color: '#1d3557', x: 1440, y: 860 });
    x.fillStyle = '#7a6f5c'; x.fillRect(1290, 905, 300, 2);
    text(x, 'TANDA TANGAN KETUA KELUARGA', { font: SANS, weight: 700, size: 16, color: '#7a6f5c', x: 1440, y: 930, spacing: 3 });
    const hg = x.createLinearGradient(560, 820, 720, 980); ['rgba(255,120,200,.45)', 'rgba(120,220,255,.45)', 'rgba(255,240,120,.45)', 'rgba(160,255,170,.45)'].forEach((c, i) => hg.addColorStop(i / 3, c));
    x.fillStyle = hg; x.beginPath(); x.arc(640, 900, 74, 0, 7); x.fill();
    text(x, '<<KELUARGA<<BESAR<<<<<<<<<<<<<<<<<<<<<<<<' + yearOf() + '<<<<<<<<<<', { font: MONO, weight: 700, size: 30, color: '#3d3a33', x: 170, y: 1010, align: 'left', max: 1460 });
  }
});

/* 27. Arcade 8-bit */
T.push({
  id: 'arcade', name: 'Arcade 8-bit', shots: 1, w: 1200, h: 1500,
  slots: [{ x: 110, y: 230, w: 980, h: 860 }],
  bg(x, W, H) {
    x.fillStyle = '#0c0a1f'; x.fillRect(0, 0, W, H);
    const r = rng(8); for (let i = 0; i < 120; i++) { x.fillStyle = ['#ffffff', '#ffd60a', '#2de2e6', '#ff3ea5'][i % 4]; const s = 3 + Math.floor(r() * 3) * 3; x.fillRect(Math.floor(r() * W / 6) * 6, Math.floor(r() * H / 6) * 6, s, s); }
    const c = ['#2de2e6', '#ff3ea5'];
    for (let k = 0; k < 3; k++) { x.fillStyle = c[k % 2]; const p = 12 * (k + 1); x.fillRect(110 - p, 230 - p, 980 + p * 2, 12); x.fillRect(110 - p, 1090 + p - 12, 980 + p * 2, 12); x.fillRect(110 - p, 230 - p, 12, 860 + p * 2); x.fillRect(1090 + p - 12, 230 - p, 12, 860 + p * 2); }
  },
  fg(x, W, H, S) {
    text(x, '1UP  00' + (new Date().getDate()) + '00', { font: MONO, weight: 700, size: 40, color: '#ff3ea5', x: 80, y: 90, align: 'left' });
    text(x, 'HI-SCORE  999999', { font: MONO, weight: 700, size: 40, color: '#ffd60a', x: W - 80, y: 90, align: 'right' });
    [0, 1, 2].forEach(i => pixelHeart(x, 80 + i * 80, 140, 8, '#ff3ea5'));
    text(x, 'x3', { font: MONO, weight: 700, size: 34, color: '#fff', x: 330, y: 166, align: 'left' });
    text(x, 'LEVEL UP!', { font: MONO, weight: 700, size: 40, color: '#2de2e6', x: W - 80, y: 166, align: 'right' });
    text(x, 'PLAYER: ' + (S.guest || S.title || '').toUpperCase(), { font: MONO, weight: 700, size: 66, color: '#ff3ea5', x: W / 2 + 5, y: 1220 + 5, max: 1100 });
    text(x, 'PLAYER: ' + (S.guest || S.title || '').toUpperCase(), { font: MONO, weight: 700, size: 66, color: '#ffd60a', x: W / 2, y: 1220, max: 1100 });
    text(x, ((S.guest ? S.title + '  ·  ' + S.baseSubtitle : S.subtitle) || '').toUpperCase(), { font: MONO, weight: 700, size: 34, color: '#ffffff', x: W / 2, y: 1310, max: 1000 });
    text(x, '▶ PRESS START TO HUG', { font: MONO, weight: 700, size: 34, color: '#2de2e6', x: W / 2, y: 1400 });
  }
});

/* 28. Galaksi (4 foto bulat) */
(function () {
  const C = [[430, 470], [1070, 470], [430, 1100], [1070, 1100]], R = 290;
  T.push({
    id: 'galaksi', name: 'Galaksi', shots: 4, w: 1500, h: 1800,
    slots: C.map(([cx, cy]) => ({ x: cx - R, y: cy - R, w: R * 2, h: R * 2, shape: 'circle' })),
    bg(x, W, H) {
      let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#080320'); g.addColorStop(1, '#1a0b3b'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      [[300, 300, 600, 'rgba(140,60,255,.35)'], [1250, 900, 700, 'rgba(30,200,255,.22)'], [600, 1500, 600, 'rgba(255,60,170,.25)']].forEach(([cx, cy, r, c]) => { const n = x.createRadialGradient(cx, cy, 0, cx, cy, r); n.addColorStop(0, c); n.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = n; x.fillRect(0, 0, W, H); });
      const r = rng(4); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,255,255,${.3 + r() * .7})`; const s = r() * 2.4 + .5; x.beginPath(); x.arc(r() * W, r() * H, s, 0, 7); x.fill(); }
      x.save(); x.translate(1330, 1640); const pg = x.createRadialGradient(-40, -40, 10, 0, 0, 170); pg.addColorStop(0, '#ffb86b'); pg.addColorStop(1, '#c2410c'); x.fillStyle = pg; x.beginPath(); x.arc(0, 0, 160, 0, 7); x.fill();
      x.rotate(-.35); x.strokeStyle = 'rgba(255,220,170,.8)'; x.lineWidth = 14; x.beginPath(); x.ellipse(0, 0, 260, 60, 0, 0, 7); x.stroke(); x.restore();
      x.fillStyle = '#d9d4ff'; x.beginPath(); x.arc(150, 1650, 46, 0, 7); x.fill(); x.fillStyle = 'rgba(120,110,170,.5)'; x.beginPath(); x.arc(135, 1640, 10, 0, 7); x.arc(165, 1665, 7, 0, 7); x.fill();
    },
    fg(x, W, H, S) {
      C.forEach(([cx, cy], i) => { x.save(); x.strokeStyle = ['#a78bfa', '#38bdf8', '#f472b6', '#facc15'][i]; x.lineWidth = 8; x.shadowColor = x.strokeStyle; x.shadowBlur = 30; x.beginPath(); x.arc(cx, cy, R + 10, 0, 7); x.stroke(); x.stroke(); x.restore(); });
      text(x, S.title, { font: DISPLAY, size: 120, color: '#fff', x: W / 2, y: 1520, max: 1000, upper: true, spacing: 8, shadow: '#a78bfa', blur: 30 });
      text(x, S.subtitle, { font: SANS, weight: 600, size: 30, color: '#7dd3fc', x: W / 2, y: 1620, max: 900, spacing: 10, upper: true });
    }
  });
})();

/* 29. Tembok Grafiti (3 foto) */
(function () {
  const P = [{ cx: 380, cy: 830, rot: -3 }, { cx: 900, cy: 800, rot: 2 }, { cx: 1420, cy: 830, rot: -2 }], PW = 460, PH = 580;
  T.push({
    id: 'grafiti', name: 'Tembok Grafiti', shots: 3, w: 1800, h: 1400,
    slots: P.map(p => ({ x: p.cx - PW / 2, y: p.cy - PH / 2, w: PW, h: PH, rot: p.rot })),
    bg(x, W, H) {
      x.fillStyle = '#b8a48c'; x.fillRect(0, 0, W, H);
      const r = rng(19), bw = 180, bh = 64;
      for (let row = 0; row * bh < H; row++) for (let col = -1; col * bw < W; col++) {
        const X = col * bw + (row % 2 ? bw / 2 : 0), Y = row * bh, s = .85 + r() * .25;
        x.fillStyle = `rgb(${150 * s | 0},${62 * s | 0},${44 * s | 0})`; x.fillRect(X + 4, Y + 4, bw - 8, bh - 8);
      }
      grain(x, W, H, 20, 7000, 'rgba(0,0,0,.12)');
      const sp = rng(33), cols = ['#ff3ea5', '#2de2e6', '#ffd60a', '#7bd389'];
      for (let i = 0; i < 160; i++) { x.fillStyle = cols[i % 4]; x.globalAlpha = .7; const cx = sp() * W, cy = sp() * H; x.beginPath(); x.arc(cx, cy, sp() * 6 + 1, 0, 7); x.fill(); } x.globalAlpha = 1;
      P.forEach(p => { x.save(); x.translate(p.cx, p.cy); x.rotate(rad(p.rot)); shadowRect(x, -PW / 2 - 18, -PH / 2 - 18, PW + 36, PH + 36, 2, '#f8f6f0', 'rgba(0,0,0,.5)'); x.restore(); });
    },
    fg(x, W, H, S) {
      P.forEach((p, i) => { x.save(); x.translate(p.cx, p.cy); x.rotate(rad(p.rot)); x.fillStyle = 'rgba(230,230,220,.75)'; [[-PW / 2, -PH / 2], [PW / 2, -PH / 2]].forEach(([a, b], k) => { x.save(); x.translate(a, b); x.rotate(k ? .7 : -.7); x.fillRect(-60, -20, 120, 40); x.restore(); }); x.restore(); });
      const t = S.title || ''; let size = 170; x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
      do { x.font = `700 ${size}px ${HAND}`; size -= 2; } while (x.measureText(t).width > 1640 && size > 30);
      x.lineWidth = 18; x.strokeStyle = '#111'; x.lineJoin = 'round'; x.strokeText(t, W / 2, 210);
      const g = x.createLinearGradient(W / 2 - 700, 0, W / 2 + 700, 0); g.addColorStop(0, '#ff3ea5'); g.addColorStop(.5, '#ffd60a'); g.addColorStop(1, '#2de2e6');
      x.fillStyle = g; x.fillText(t, W / 2, 210);
      const tw = x.measureText(t).width, dr = rng(5);
      for (let i = 0; i < 14; i++) { const dx = W / 2 - tw / 2 + dr() * tw, len = 30 + dr() * 90; x.strokeStyle = ['#ff3ea5', '#ffd60a', '#2de2e6'][i % 3]; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(dx, 270); x.lineTo(dx, 270 + len); x.stroke(); x.fillStyle = x.strokeStyle; x.beginPath(); x.arc(dx, 270 + len, 7, 0, 7); x.fill(); }
      x.restore();
      text(x, S.subtitle, { font: DISPLAY, size: 64, color: '#fff', x: W / 2, y: 1270, max: 1200, spacing: 6, upper: true, shadow: '#000', blur: 8 });
    }
  });
})();

/* 30. Kertas Bertumpuk */
T.push({
  id: 'kertas', name: 'Kertas Bertumpuk', shots: 1, w: 1500, h: 1800,
  slots: [{ x: 170, y: 300, w: 1160, h: 1000, r: 40 }],
  bg(x, W, H) {
    const C = ['#ffcdb2', '#ffb4a2', '#e5989b', '#b5838d', '#6d6875'];
    x.fillStyle = '#fff4ec'; x.fillRect(0, 0, W, H);
    const layer = (yBase, amp, freq, ph, color, fromTop) => {
      x.save(); x.shadowColor = 'rgba(80,40,50,.25)'; x.shadowBlur = 30; x.shadowOffsetY = fromTop ? 10 : -10; x.fillStyle = color; x.beginPath();
      if (fromTop) { x.moveTo(0, 0); for (let X = 0; X <= W; X += 10) x.lineTo(X, yBase + Math.sin(X / freq + ph) * amp); x.lineTo(W, 0); }
      else { x.moveTo(0, H); for (let X = 0; X <= W; X += 10) x.lineTo(X, yBase + Math.sin(X / freq + ph) * amp); x.lineTo(W, H); }
      x.closePath(); x.fill(); x.restore();
    };
    C.forEach((c, i) => layer(250 - i * 45, 26, 140 + i * 20, i, c, true));
    C.slice().reverse().forEach((c, i) => layer(1380 + i * 75, 30, 160 + i * 15, i * 1.3, c, false));
    shadowRect(x, 150, 280, 1200, 1040, 54, '#ffffff', 'rgba(80,40,50,.3)');
  },
  fg(x, W, H, S) {
    text(x, S.title, { font: SERIF, weight: 600, size: 96, color: '#fff', x: W / 2, y: 1610, max: 1300, shadow: 'rgba(0,0,0,.25)' });
    text(x, S.subtitle, { font: SANS, weight: 700, size: 32, color: '#ffffff', x: W / 2, y: 1705, max: 1200, spacing: 8, upper: true, shadow: 'rgba(60,30,40,.5)', blur: 10 });
  }
});

/* 31. Gradasi Kaca (2 foto) */
T.push({
  id: 'kaca', name: 'Gradasi Kaca', shots: 2, w: 1500, h: 1800,
  slots: [{ x: 150, y: 170, w: 1200, h: 620, r: 30 }, { x: 150, y: 830, w: 1200, h: 620, r: 30 }],
  bg(x, W, H) {
    x.fillStyle = '#1b1035'; x.fillRect(0, 0, W, H);
    [[200, 300, 800, 'rgba(99,102,241,.9)'], [1300, 500, 800, 'rgba(236,72,153,.85)'], [400, 1500, 900, 'rgba(251,146,60,.85)'], [1300, 1600, 700, 'rgba(45,212,191,.7)']].forEach(([cx, cy, r, c]) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); });
    grain(x, W, H, 61, 9000, 'rgba(255,255,255,.05)');
    [[130, 150, 1240, 660], [130, 810, 1240, 660], [200, 1520, 1100, 220]].forEach(([X, Y, w, h]) => { x.save(); x.fillStyle = 'rgba(255,255,255,.16)'; x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2; rr(x, X, Y, w, h, 48); x.fill(); x.stroke(); x.restore(); });
  },
  fg(x, W, H, S) {
    text(x, S.title, { font: SERIF, weight: 600, size: 84, color: '#fff', x: W / 2, y: 1600, max: 1000 });
    text(x, S.subtitle, { font: SANS, weight: 600, size: 28, color: 'rgba(255,255,255,.85)', x: W / 2, y: 1680, max: 1000, spacing: 8, upper: true });
  }
});

/* 32. Kartu Pos */
T.push({
  id: 'kartupos', name: 'Kartu Pos', shots: 1, w: 1900, h: 1200,
  slots: [{ x: 120, y: 120, w: 990, h: 960 }],
  bg(x, W, H) {
    x.fillStyle = '#d8c3a5'; x.fillRect(0, 0, W, H); grain(x, W, H, 71, 6000, 'rgba(90,60,30,.1)');
    shadowRect(x, 60, 60, W - 120, H - 120, 6, '#fffaf0', 'rgba(60,40,20,.45)');
    x.save(); rr(x, 60, 60, W - 120, H - 120, 6); x.clip(); x.lineWidth = 26;
    for (let i = -40; i < 160; i++) { x.strokeStyle = i % 2 ? '#c1121f' : '#1d4e89'; const o = i * 60; x.beginPath(); x.moveTo(o, 60); x.lineTo(o + 60, 60); x.stroke(); x.beginPath(); x.moveTo(o, H - 60); x.lineTo(o + 60, H - 60); x.stroke(); }
    for (let i = -20; i < 40; i++) { x.strokeStyle = i % 2 ? '#c1121f' : '#1d4e89'; const o = i * 60; x.beginPath(); x.moveTo(60, o); x.lineTo(60, o + 60); x.stroke(); x.beginPath(); x.moveTo(W - 60, o); x.lineTo(W - 60, o + 60); x.stroke(); }
    x.restore(); x.fillStyle = '#fffaf0'; x.fillRect(84, 84, W - 168, H - 168);
  },
  fg(x, W, H, S) {
    x.fillStyle = '#b9ad98'; x.fillRect(1170, 140, 2, 920);
    text(x, 'KARTU POS', { font: SERIF, weight: 600, size: 44, color: '#1d4e89', x: 1230, y: 160, align: 'left', spacing: 6 });
    const sx = 1560, sy = 140, sw = 220, sh = 260;
    x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i <= 22; i++) { x.arc(sx + i * 10, sy, 5, 0, Math.PI, true); } x.fillRect(sx - 5, sy, sw + 10, sh); x.fill();
    x.fillStyle = '#f2b45a'; x.fillRect(sx + 12, sy + 12, sw - 24, sh - 24);
    x.fillStyle = '#ffe9a8'; x.beginPath(); x.arc(sx + sw / 2, sy + 110, 50, 0, 7); x.fill();
    x.fillStyle = '#3f7d5a'; x.beginPath(); x.ellipse(sx + 60, sy + sh - 12, 110, 70, 0, Math.PI, 0); x.fill(); x.fillStyle = '#2d6a4f'; x.beginPath(); x.ellipse(sx + 170, sy + sh - 12, 90, 55, 0, Math.PI, 0); x.fill();
    text(x, 'Rp 2.026', { font: SANS, weight: 700, size: 22, color: '#1d1a16', x: sx + sw / 2, y: sy + 40 });
    x.save(); x.translate(1540, 380); x.rotate(-.25); x.strokeStyle = 'rgba(29,78,137,.75)'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 95, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 70, 0, 7); x.stroke();
    text(x, 'KELUARGA', { font: SANS, weight: 700, size: 20, color: 'rgba(29,78,137,.85)', x: 0, y: -2, spacing: 3 });
    for (let k = 0; k < 4; k++) { x.beginPath(); for (let X = 105; X < 240; X += 6) x.lineTo(X, -30 + k * 20 + Math.sin(X / 18) * 6); x.stroke(); }
    x.restore();
    const endY = wrap(x, `Salam hangat dari ${S.title}! Hari ini seru banget — makan enak, ketawa terus, dan foto-foto bareng. Kangen kalian semua!`, 1230, 470, 560, 58, `700 46px ${HAND}`, '#2b2b2b');
    text(x, '— Keluarga Besar ♥', { font: HAND, weight: 700, size: 46, color: '#c1121f', x: 1230, y: endY + 20, align: 'left' });
    [900, 970, 1040].forEach((y, i) => { x.fillStyle = '#b9ad98'; x.fillRect(1230, y, 560, 2); });
    text(x, 'Untuk: Seluruh Keluarga Tercinta', { font: HAND, weight: 700, size: 44, color: '#1d4e89', x: 1240, y: 880, align: 'left', max: 540 });
    text(x, S.subtitle, { font: HAND, weight: 700, size: 44, color: '#1d4e89', x: 1240, y: 950, align: 'left', max: 540 });
  }
});

/* 33. Jemuran Foto (4 foto) */
(function () {
  const P = [{ cx: 270, cy: 500, rot: -4 }, { cx: 680, cy: 530, rot: 3 }, { cx: 1110, cy: 530, rot: -2 }, { cx: 1530, cy: 500, rot: 4 }], CW = 380, CH = 470, PHW = 340, PHH = 370;
  const slotOf = p => { const c = rotPt(0, -CH / 2 + 20 + PHH / 2, p.rot); return { x: p.cx + c.x - PHW / 2, y: p.cy + c.y - PHH / 2, w: PHW, h: PHH, rot: p.rot }; };
  const curveY = X => 200 + Math.pow((X - 900) / 900, 2) * -60 + 60;
  T.push({
    id: 'jemuran', name: 'Jemuran Foto', shots: 4, w: 1800, h: 1300,
    slots: P.map(slotOf),
    bg(x, W, H) {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b2238'); g.addColorStop(1, '#46304a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.strokeStyle = '#d9c7a7'; x.lineWidth = 4; x.beginPath(); for (let X = 0; X <= W; X += 10) x.lineTo(X, curveY(X)); x.stroke();
      for (let X = 40; X < W; X += 70) { const y = curveY(X) + 14, g2 = x.createRadialGradient(X, y, 0, X, y, 34); g2.addColorStop(0, 'rgba(255,214,120,.9)'); g2.addColorStop(1, 'rgba(255,214,120,0)'); x.fillStyle = g2; x.fillRect(X - 34, y - 34, 68, 68); x.fillStyle = '#ffe9a8'; x.beginPath(); x.arc(X, y, 7, 0, 7); x.fill(); }
      P.forEach(p => { x.save(); x.translate(p.cx, p.cy); x.rotate(rad(p.rot)); shadowRect(x, -CW / 2, -CH / 2, CW, CH, 4, '#fffdf7', 'rgba(0,0,0,.45)'); x.restore(); });
    },
    fg(x, W, H, S) {
      P.forEach(p => { x.save(); x.translate(p.cx, p.cy); x.rotate(rad(p.rot)); x.fillStyle = '#c08a52'; rr(x, -16, -CH / 2 - 40, 32, 80, 6); x.fill(); x.fillStyle = '#9a6b3c'; x.fillRect(-16, -CH / 2 - 4, 32, 6); x.restore(); });
      text(x, S.title, { font: HAND, weight: 700, size: 130, color: '#fff3d6', x: W / 2, y: 980, max: 1600, shadow: 'rgba(255,200,120,.6)', blur: 24 });
      text(x, S.subtitle, { font: SANS, weight: 600, size: 32, color: '#e9c98f', x: W / 2, y: 1090, max: 1400, spacing: 8, upper: true });
      for (let X = 120; X < W; X += 90) { const y = 1190 + Math.sin(X / 140) * 30, g2 = x.createRadialGradient(X, y, 0, X, y, 30); g2.addColorStop(0, 'rgba(255,170,200,.85)'); g2.addColorStop(1, 'rgba(255,170,200,0)'); x.fillStyle = g2; x.fillRect(X - 30, y - 30, 60, 60); x.fillStyle = '#ffd6e4'; x.beginPath(); x.arc(X, y, 6, 0, 7); x.fill(); }
    }
  });
})();

/* 34. Kalender */
T.push({
  id: 'kalender', name: 'Kalender', shots: 1, w: 1500, h: 2000,
  slots: [{ x: 0, y: 60, w: 1500, h: 1040 }],
  bg(x, W, H) { x.fillStyle = '#fffdf8'; x.fillRect(0, 0, W, H); x.fillStyle = '#2b2b2b'; x.fillRect(0, 0, W, 60); },
  fg(x, W, H, S) {
    for (let i = 0; i < 18; i++) { const X = 70 + i * 80; x.fillStyle = '#fffdf8'; x.beginPath(); x.arc(X, 30, 12, 0, 7); x.fill(); x.strokeStyle = '#9aa0a6'; x.lineWidth = 7; x.beginPath(); x.arc(X, 22, 18, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
    const d = new Date(), Y = d.getFullYear(), M = d.getMonth(), today = d.getDate();
    text(x, BULAN[M], { font: DISPLAY, size: 140, color: '#c1121f', x: 80, y: 1200, align: 'left', spacing: 6 });
    text(x, String(Y), { font: DISPLAY, size: 140, color: '#2b2b2b', x: W - 80, y: 1200, align: 'right', spacing: 6 });
    const days = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'], cw = (W - 160) / 7, gy = 1310;
    days.forEach((t, i) => text(x, t, { font: SANS, weight: 700, size: 26, color: i === 0 ? '#c1121f' : '#555', x: 80 + cw * i + cw / 2, y: gy, spacing: 3 }));
    x.fillStyle = '#ddd'; x.fillRect(80, gy + 30, W - 160, 2);
    const first = new Date(Y, M, 1).getDay(), dim = new Date(Y, M + 1, 0).getDate();
    for (let n = 1; n <= dim; n++) {
      const k = first + n - 1, col = k % 7, row = Math.floor(k / 7), cx = 80 + cw * col + cw / 2, cy = gy + 90 + row * 92;
      text(x, String(n), { font: SERIF, weight: 600, size: 44, color: col === 0 ? '#c1121f' : '#2b2b2b', x: cx, y: cy });
      if (n === today) {
        x.save(); x.strokeStyle = '#e63946'; x.lineWidth = 6; x.translate(cx, cy); x.rotate(-.12); x.beginPath(); x.ellipse(0, 2, 62, 44, 0, .3, Math.PI * 2 + .1); x.stroke(); x.restore();
        x.fillStyle = '#e63946'; heartPath(x, cx + 50, cy - 40, 30); x.fill();
      }
    }
    text(x, '♥ ' + (S.title || ''), { font: HAND, weight: 700, size: 70, color: '#e63946', x: W / 2, y: 1930, max: 1300 });
  }
});

/* 35. Bento Grid (4 foto) */
T.push({
  id: 'bento', name: 'Bento Grid', shots: 4, w: 1800, h: 1500,
  slots: [{ x: 60, y: 60, w: 900, h: 860, r: 36 }, { x: 984, y: 60, w: 756, h: 418, r: 36 }, { x: 984, y: 502, w: 366, h: 418, r: 36 }, { x: 1374, y: 502, w: 366, h: 418, r: 36 }],
  bg(x, W, H) {
    x.fillStyle = '#efeae1'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#1f2937'; rr(x, 60, 944, 1062, 496, 36); x.fill();
    const g = x.createLinearGradient(1146, 944, 1740, 1440); g.addColorStop(0, '#f2b45a'); g.addColorStop(1, '#ef6f52'); x.fillStyle = g; rr(x, 1146, 944, 594, 496, 36); x.fill();
  },
  fg(x, W, H, S) {
    text(x, 'MOMEN KELUARGA', { font: SANS, weight: 700, size: 24, color: '#f2b45a', x: 120, y: 1030, align: 'left', spacing: 8 });
    const t = S.title || ''; let size = 96; x.save(); do { x.font = `600 ${size}px ${SERIF}`; size -= 2; } while (x.measureText(t).width > 1900 && size > 30); x.restore();
    wrap(x, t, 120, 1070, 940, size * 1.1, `600 ${Math.min(96, size)}px ${SERIF}`, '#fff');
    text(x, S.subtitle, { font: SANS, size: 28, color: '#cbd5e1', x: 120, y: 1385, align: 'left', max: 940, spacing: 3 });
    const d = new Date();
    text(x, String(d.getDate()), { font: DISPLAY, size: 300, color: '#fff', x: 1443, y: 1170 });
    text(x, BULAN[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(), { font: SANS, weight: 700, size: 34, color: '#fff', x: 1443, y: 1345, spacing: 8 });
  }
});

/* 36. TV Jadul */
T.push({
  id: 'tvjadul', name: 'TV Jadul', shots: 1, w: 1600, h: 1400,
  slots: [{ x: 270, y: 260, w: 860, h: 680, r: 70 }],
  bg(x, W, H) {
    for (let X = 0; X < W; X += 80) { x.fillStyle = (X / 80) % 2 ? '#cfd8b6' : '#c3cea8'; x.fillRect(X, 0, 80, H); }
    x.strokeStyle = '#3a3a3a'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(800, 180); x.lineTo(620, 30); x.moveTo(800, 180); x.lineTo(1000, 20); x.stroke();
    x.fillStyle = '#3a3a3a'; x.beginPath(); x.ellipse(800, 185, 70, 30, 0, Math.PI, 0); x.fill();
    const g = x.createLinearGradient(0, 180, 0, 1060); g.addColorStop(0, '#8b5a2b'); g.addColorStop(1, '#5c3a1a');
    x.save(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 40; x.shadowOffsetY = 20; x.fillStyle = g; rr(x, 180, 180, 1240, 880, 70); x.fill(); x.restore();
    x.strokeStyle = 'rgba(0,0,0,.15)'; x.lineWidth = 3; for (let y = 200; y < 1050; y += 22) { x.beginPath(); x.moveTo(190, y); x.bezierCurveTo(500, y + 8, 900, y - 8, 1410, y); x.stroke(); }
    x.fillStyle = '#2b2b2b'; rr(x, 240, 230, 920, 740, 90); x.fill();
    x.fillStyle = '#d9cdb5'; rr(x, 1200, 240, 180, 720, 20); x.fill();
    [330, 480].forEach(y => { x.fillStyle = '#3a3a3a'; x.beginPath(); x.arc(1290, y, 52, 0, 7); x.fill(); x.fillStyle = '#c9c1af'; x.beginPath(); x.arc(1290, y, 40, 0, 7); x.fill(); x.fillStyle = '#3a3a3a'; x.fillRect(1286, y - 38, 8, 30); });
    x.fillStyle = '#8f846f'; for (let y = 600; y < 930; y += 22) rr(x, 1230, y, 120, 8, 4), x.fill();
    x.fillStyle = '#3a2410'; x.fillRect(300, 1060, 40, 90); x.fillRect(1260, 1060, 40, 90);
  },
  fg(x, W, H, S) {
    x.save(); rr(x, 270, 260, 860, 680, 70); x.clip();
    x.fillStyle = 'rgba(0,0,0,.14)'; for (let y = 260; y < 940; y += 4) x.fillRect(270, y, 860, 2);
    const g = x.createRadialGradient(700, 600, 200, 700, 600, 600); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = g; x.fillRect(270, 260, 860, 680);
    x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.ellipse(520, 360, 300, 90, -.3, 0, 7); x.fill();
    x.restore();
    text(x, S.title, { font: SERIF, weight: 600, size: 76, color: '#2f3a1f', x: W / 2, y: 1240, max: 1400 });
    text(x, 'SIARAN LANGSUNG  ·  ' + (S.subtitle || ''), { font: SANS, weight: 700, size: 26, color: '#55603f', x: W / 2, y: 1325, max: 1300, spacing: 6, upper: true });
  }
});

/* 37. Sampul Album */
T.push({
  id: 'album', name: 'Sampul Album', shots: 1, w: 1500, h: 1500,
  slots: [{ x: 90, y: 150, w: 1000, h: 1000 }],
  bg(x, W, H) {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c1917'); g.addColorStop(1, '#0c0a09'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.translate(1170, 650);
    x.fillStyle = '#0a0a0a'; x.beginPath(); x.arc(0, 0, 480, 0, 7); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 2; for (let r = 200; r < 470; r += 9) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 30; x.beginPath(); x.arc(0, 0, 340, -1.1, -.6); x.stroke();
    const lg = x.createRadialGradient(0, 0, 0, 0, 0, 170); lg.addColorStop(0, '#f2b45a'); lg.addColorStop(1, '#e07a4f'); x.fillStyle = lg; x.beginPath(); x.arc(0, 0, 165, 0, 7); x.fill();
    x.fillStyle = '#0a0a0a'; x.beginPath(); x.arc(0, 0, 14, 0, 7); x.fill();
    x.restore();
    x.save(); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 50; x.shadowOffsetX = 20; x.fillStyle = '#222'; x.fillRect(90, 150, 1000, 1000); x.restore();
  },
  fg(x, W, H, S) {
    let g = x.createLinearGradient(0, 150, 0, 420); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(90, 150, 1000, 270);
    text(x, S.title, { font: DISPLAY, size: 120, color: '#fff', x: 130, y: 240, align: 'left', max: 920, upper: true, spacing: 4 });
    text(x, 'ALBUM KENANGAN  ·  ' + yearOf(), { font: SANS, weight: 700, size: 24, color: '#f2b45a', x: 130, y: 320, align: 'left', spacing: 8 });
    x.save(); x.fillStyle = '#fff'; x.fillRect(880, 1050, 180, 74); x.fillStyle = '#000'; x.fillRect(886, 1056, 168, 62);
    text(x, 'DIPUTAR', { font: SANS, weight: 700, size: 18, color: '#fff', x: 970, y: 1072, spacing: 3 }); text(x, 'KERAS-KERAS', { font: SANS, weight: 700, size: 18, color: '#fff', x: 970, y: 1100, spacing: 2 }); x.restore();
    const tracks = ['1. Kumpul Dulu', '2. Makan Besar', '3. Foto Bareng', '4. Cerita Lama', '5. Pulang (Belum Mau)'];
    text(x, S.subtitle, { font: SANS, weight: 700, size: 26, color: '#a8a29e', x: 90, y: 1215, align: 'left', spacing: 6, upper: true, max: 1300 });
    tracks.forEach((t, i) => text(x, t, { font: SANS, weight: 600, size: 30, color: '#e7e5e4', x: 90 + (i % 3) * 450, y: 1290 + Math.floor(i / 3) * 60, align: 'left' }));
  }
});

/* ================= 15 template tambahan (gelombang 3) ================= */
function zigzag(x, X1, X2, Y, depth, step, down) { for (let X = X1; X <= X2; X += step) x.lineTo(X + step / 2, Y + (down ? depth : -depth)), x.lineTo(Math.min(X2, X + step), Y); }
function dashed(x, X1, X2, Y, color) { x.save(); x.strokeStyle = color; x.lineWidth = 3; x.setLineDash([12, 10]); x.beginPath(); x.moveTo(X1, Y); x.lineTo(X2, Y); x.stroke(); x.restore(); }
function star4(x, cx, cy, r, fill) { x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx + r * .12, cy - r * .12, cx + r, cy); x.quadraticCurveTo(cx + r * .12, cy + r * .12, cx, cy + r); x.quadraticCurveTo(cx - r * .12, cy + r * .12, cx - r, cy); x.quadraticCurveTo(cx - r * .12, cy - r * .12, cx, cy - r); x.fillStyle = fill; x.fill(); }
function butterfly(x, cx, cy, s, c1, c2, ang) {
  x.save(); x.translate(cx, cy); x.rotate(ang || 0);
  [-1, 1].forEach(k => { x.save(); x.scale(k, 1); x.fillStyle = c1; x.beginPath(); x.ellipse(s * .5, -s * .35, s * .55, s * .42, -.5, 0, 7); x.fill(); x.fillStyle = c2; x.beginPath(); x.ellipse(s * .4, s * .3, s * .38, s * .3, .5, 0, 7); x.fill(); x.restore(); });
  x.fillStyle = '#3a2a3a'; x.beginPath(); x.ellipse(0, 0, s * .08, s * .55, 0, 0, 7); x.fill(); x.restore();
}

/* 38. Struk Belanja */
T.push({
  id: 'struk', name: 'Struk Belanja', shots: 1, w: 900, h: 1900,
  slots: [{ x: 150, y: 270, w: 600, h: 600 }],
  bg(x, W, H) {
    x.fillStyle = '#cfc8b8'; x.fillRect(0, 0, W, H); grain(x, W, H, 81, 4000, 'rgba(0,0,0,.08)');
    x.save(); x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = 30; x.shadowOffsetY = 12; x.fillStyle = '#fdfcf8';
    x.beginPath(); x.moveTo(90, 70);
    for (let X = 90; X < 810; X += 30) { x.lineTo(X + 15, 56); x.lineTo(X + 30, 70); }
    x.lineTo(810, 1830);
    for (let X = 810; X > 90; X -= 30) { x.lineTo(X - 15, 1844); x.lineTo(X - 30, 1830); }
    x.closePath(); x.fill(); x.restore();
  },
  fg(x, W, H, S) {
    const ink = '#2b2b2b', M = MONO;
    text(x, 'TOKO KELUARGA BAHAGIA', { font: M, weight: 700, size: 38, color: ink, x: W / 2, y: 150, max: 680 });
    text(x, 'Jl. Kenangan No. 1  ·  Buka Selamanya', { font: M, weight: 700, size: 20, color: ink, x: W / 2, y: 195, max: 680 });
    dashed(x, 130, 770, 232, '#888');
    dashed(x, 130, 770, 905, '#888');
    [['PELUKAN', 'x10'], ['TAWA LEPAS', 'x99'], ['CERITA LAMA', 'x7'], ['MAKAN BESAR', 'x3'], ['FOTO BARENG', 'x1']].forEach(([a, b], i) => {
      const y = 955 + i * 48;
      text(x, a, { font: M, weight: 700, size: 28, color: ink, x: 140, y, align: 'left' });
      text(x, b, { font: M, weight: 700, size: 28, color: ink, x: 560, y, align: 'right' });
      text(x, 'GRATIS', { font: M, weight: 700, size: 28, color: ink, x: 760, y, align: 'right' });
    });
    dashed(x, 130, 770, 1210, '#888');
    text(x, 'TOTAL', { font: M, weight: 700, size: 44, color: ink, x: 140, y: 1265, align: 'left' });
    text(x, 'BAHAGIA', { font: M, weight: 700, size: 44, color: ink, x: 760, y: 1265, align: 'right' });
    text(x, 'TUNAI', { font: M, weight: 700, size: 26, color: ink, x: 140, y: 1320, align: 'left' }); text(x, 'CINTA', { font: M, weight: 700, size: 26, color: ink, x: 760, y: 1320, align: 'right' });
    text(x, 'KEMBALI', { font: M, weight: 700, size: 26, color: ink, x: 140, y: 1362, align: 'left' }); text(x, 'KANGEN', { font: M, weight: 700, size: 26, color: ink, x: 760, y: 1362, align: 'right' });
    dashed(x, 130, 770, 1400, '#888');
    text(x, (S.title || '').toUpperCase(), { font: M, weight: 700, size: 34, color: ink, x: W / 2, y: 1455, max: 680 });
    text(x, S.subtitle, { font: M, weight: 700, size: 24, color: ink, x: W / 2, y: 1500, max: 680 });
    const r = rng(9); let bx = 200; x.fillStyle = ink; while (bx < 700) { const w = 2 + Math.floor(r() * 6); x.fillRect(bx, 1540, w, 100); bx += w + 3 + Math.floor(r() * 5); }
    text(x, 'TERIMA KASIH SUDAH DATANG', { font: M, weight: 700, size: 26, color: ink, x: W / 2, y: 1695 });
    text(x, '* SIMPAN STRUK INI SELAMANYA *', { font: M, weight: 700, size: 20, color: ink, x: W / 2, y: 1740 });
  }
});

/* 39. Kaset Pita */
T.push({
  id: 'kaset', name: 'Kaset Pita', shots: 1, w: 1600, h: 1100,
  slots: [{ x: 250, y: 300, w: 1100, h: 360, r: 10 }],
  bg(x, W, H) {
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2b1b4a'); g.addColorStop(1, '#b23a6b'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; x.shadowOffsetY = 20; x.fillStyle = '#26232b'; rr(x, 120, 120, 1360, 860, 40); x.fill(); x.restore();
    x.fillStyle = '#3a3640'; rr(x, 140, 140, 1320, 820, 30); x.fill();
    [[165, 165], [1435, 165], [165, 935], [1435, 935]].forEach(([cx, cy]) => { x.fillStyle = '#1b1a1f'; x.beginPath(); x.arc(cx, cy, 13, 0, 7); x.fill(); x.strokeStyle = '#5a5660'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 8, cy); x.lineTo(cx + 8, cy); x.stroke(); });
    x.fillStyle = '#f4ead7'; rr(x, 200, 180, 1200, 560, 18); x.fill();
    x.fillStyle = '#e85d3f'; x.fillRect(200, 250, 1200, 22); x.fillStyle = '#f2b134'; x.fillRect(200, 272, 1200, 12);
    x.fillStyle = '#1b1a1f'; x.beginPath(); x.moveTo(380, 980); x.lineTo(450, 820); x.lineTo(1150, 820); x.lineTo(1220, 980); x.closePath(); x.fill();
  },
  fg(x, W, H, S) {
    text(x, S.title, { font: HAND, weight: 700, size: 64, color: '#1d3557', x: 300, y: 220, align: 'left', max: 900 });
    x.fillStyle = '#1d3557'; x.beginPath(); x.arc(250, 215, 32, 0, 7); x.fill(); text(x, 'A', { font: SANS, weight: 700, size: 36, color: '#f4ead7', x: 250, y: 217 });
    text(x, '90 MIN', { font: SANS, weight: 700, size: 26, color: '#e85d3f', x: 1360, y: 215, align: 'right', spacing: 3 });
    text(x, S.subtitle, { font: HAND, weight: 700, size: 46, color: '#5b4a3a', x: 800, y: 705, max: 1000 });
    x.fillStyle = '#2b2830'; rr(x, 460, 760, 680, 140, 60); x.fill();
    x.fillStyle = '#6b3e1f'; x.fillRect(560, 800, 480, 60);
    [560, 1040].forEach(cx => { x.fillStyle = '#f4ead7'; x.beginPath(); x.arc(cx, 830, 58, 0, 7); x.fill(); x.fillStyle = '#2b2830'; x.beginPath(); x.arc(cx, 830, 30, 0, 7); x.fill();
      x.fillStyle = '#f4ead7'; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; x.fillRect(cx + Math.cos(a) * 22 - 4, 830 + Math.sin(a) * 22 - 4, 8, 8); } });
    [520, 1080].forEach(cx => { x.fillStyle = '#0e0d10'; x.beginPath(); x.arc(cx, 945, 16, 0, 7); x.fill(); });
  }
});

/* 40. Kartu Koleksi */
T.push({
  id: 'koleksi', name: 'Kartu Koleksi', shots: 1, w: 1100, h: 1540,
  slots: [{ x: 140, y: 210, w: 820, h: 590 }],
  bg(x, W, H) {
    const rg = x.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1000); rg.addColorStop(0, '#2d2a4a'); rg.addColorStop(1, '#0e0c1a'); x.fillStyle = rg; x.fillRect(0, 0, W, H);
    const holo = x.createLinearGradient(70, 70, 1030, 1470); ['#ffd166', '#ef476f', '#7b5cff', '#06d6a0', '#ffd166', '#f78c6b'].forEach((c, i, a) => holo.addColorStop(i / (a.length - 1), c));
    x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 40; x.fillStyle = holo; rr(x, 70, 70, 960, 1400, 44); x.fill(); x.restore();
    const ig = x.createLinearGradient(0, 100, 0, 1440); ig.addColorStop(0, '#fff2c4'); ig.addColorStop(1, '#ffd98a'); x.fillStyle = ig; rr(x, 96, 96, 908, 1348, 28); x.fill();
    const fr = x.createLinearGradient(130, 200, 970, 810); fr.addColorStop(0, '#e9e9ef'); fr.addColorStop(.5, '#a5a8b6'); fr.addColorStop(1, '#f5f5fa'); x.fillStyle = fr; x.fillRect(126, 196, 848, 618);
  },
  fg(x, W, H, S) {
    const sh = x.createLinearGradient(140, 210, 960, 800); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.45, 'rgba(255,120,220,.16)'); sh.addColorStop(.55, 'rgba(120,220,255,.2)'); sh.addColorStop(.65, 'rgba(255,255,255,0)');
    x.fillStyle = sh; x.fillRect(140, 210, 820, 590);
    text(x, S.guest || S.title, { font: SERIF, weight: 600, size: 52, color: '#2b2118', x: 130, y: 150, align: 'left', max: 500 });
    text(x, 'KASIH 999', { font: DISPLAY, size: 50, color: '#d62839', x: 900, y: 152, align: 'right', spacing: 1 });
    x.fillStyle = '#d62839'; heartPath(x, 945, 150, 46); x.fill();
    x.fillStyle = 'rgba(160,120,40,.25)'; rr(x, 140, 822, 820, 44, 10); x.fill();
    text(x, 'Tipe: Keluarga  ·  Level 100  ·  Super Langka', { font: SANS, weight: 600, size: 22, color: '#5a4520', x: W / 2, y: 845 });
    const atk = (y, name, desc, dmg, n) => {
      for (let k = 0; k < n; k++) { x.fillStyle = ['#ef476f', '#ffd166', '#06d6a0'][k]; x.beginPath(); x.arc(160 + k * 46, y, 18, 0, 7); x.fill(); x.strokeStyle = '#2b2118'; x.lineWidth = 2; x.stroke(); }
      text(x, name, { font: SERIF, weight: 600, size: 44, color: '#2b2118', x: 160 + n * 46 + 10, y, align: 'left' });
      text(x, dmg, { font: DISPLAY, size: 64, color: '#2b2118', x: 950, y, align: 'right' });
      wrap(x, desc, 160, y + 36, 760, 30, `400 24px ${SANS}`, '#4a3a20');
    };
    atk(930, 'Pelukan Hangat', 'Memulihkan semua rasa kangen. Bisa dipakai berkali-kali tanpa batas.', '120', 2);
    x.fillStyle = 'rgba(43,33,24,.25)'; x.fillRect(150, 1050, 800, 2);
    atk(1100, 'Tawa Berantai', 'Semua yang melihat foto ini ikut tertawa. Efek tahan lama.', '99', 3);
    x.fillStyle = 'rgba(43,33,24,.25)'; x.fillRect(150, 1220, 800, 2);
    text(x, 'Kelemahan: Rindu ×2', { font: SANS, weight: 700, size: 22, color: '#2b2118', x: 160, y: 1260, align: 'left' });
    text(x, 'Ketahanan: Drama −30', { font: SANS, weight: 700, size: 22, color: '#2b2118', x: 940, y: 1260, align: 'right' });
    x.strokeStyle = '#b08a3a'; x.lineWidth = 2; rr(x, 150, 1295, 800, 90, 10); x.stroke();
    wrap(x, (S.guest ? S.title + ' · ' + S.baseSubtitle : (S.subtitle || '')) + ' · Kartu edisi terbatas, hanya ada satu di dunia.', W / 2, 1312, 760, 28, `600 21px ${SANS}`, '#5a4520', 'center');
    text(x, '001/001 ★', { font: SANS, weight: 700, size: 20, color: '#5a4520', x: 960, y: 1415, align: 'right' });
  }
});

/* 41. Poster Buronan */
T.push({
  id: 'buronan', name: 'Poster Buronan', shots: 1, w: 1200, h: 1650,
  slots: [{ x: 200, y: 370, w: 800, h: 700 }],
  bg(x, W, H) {
    x.fillStyle = '#5b3b22'; x.fillRect(0, 0, W, H);
    for (let X = 0; X < W; X += 60) { x.fillStyle = (X / 60) % 2 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.04)'; x.fillRect(X, 0, 60, H); }
    x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 30; x.fillStyle = '#ead6a6'; x.beginPath();
    const r = rng(14); x.moveTo(80, 70); for (let X = 80; X < 1120; X += 40) x.lineTo(X + 40, 70 + r() * 12); for (let Y = 70; Y < 1580; Y += 40) x.lineTo(1120 + r() * 10, Y + 40);
    for (let X = 1120; X > 80; X -= 40) x.lineTo(X - 40, 1580 - r() * 12); for (let Y = 1580; Y > 70; Y -= 40) x.lineTo(80 - r() * 10, Y - 40); x.closePath(); x.fill(); x.restore();
    const vg = x.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 900); vg.addColorStop(0, 'rgba(120,70,20,0)'); vg.addColorStop(1, 'rgba(120,70,20,.45)');
    x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = vg; x.fillRect(80, 60, 1050, 1530); x.restore();
    const st = rng(4); for (let i = 0; i < 7; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); x.fillStyle = 'rgba(140,90,40,.12)'; x.beginPath(); x.ellipse(150 + st() * 900, 150 + st() * 1350, 40 + st() * 80, 30 + st() * 60, st() * 3, 0, 7); x.fill(); }
    x.fillStyle = '#2b1a0e'; x.fillRect(188, 358, 824, 724);
  },
  fg(x, W, H, S) {
    const ink = '#3b2412';
    text(x, 'DICARI', { font: SERIF, weight: 600, size: 190, color: ink, x: W / 2, y: 200, spacing: 10 });
    text(x, 'HIDUP ATAU KANGEN', { font: SANS, weight: 700, size: 34, color: ink, x: W / 2, y: 310, spacing: 12 });
    text(x, 'PENCURI HATI', { font: DISPLAY, size: 64, color: '#8b1e1e', x: W / 2, y: 1130, spacing: 8 });
    text(x, S.guest || S.title, { font: SERIF, weight: 600, size: 76, color: ink, x: W / 2, y: 1215, max: 960 });
    text(x, 'HADIAH', { font: SANS, weight: 700, size: 32, color: ink, x: W / 2, y: 1310, spacing: 14 });
    text(x, 'PELUKAN GRATIS SEUMUR HIDUP', { font: DISPLAY, size: 78, color: ink, x: W / 2, y: 1385, max: 960, spacing: 3 });
    text(x, 'Terakhir terlihat: ' + (S.guest ? S.title + ', ' + S.baseSubtitle : (S.subtitle || '')), { font: SERIF, weight: 600, size: 32, color: ink, x: W / 2, y: 1470, max: 900 });
    [[110, 100], [1090, 100], [110, 1550], [1090, 1550]].forEach(([cx, cy]) => { x.fillStyle = '#6b6b6b'; x.beginPath(); x.arc(cx, cy, 12, 0, 7); x.fill(); x.fillStyle = '#bdbdbd'; x.beginPath(); x.arc(cx - 3, cy - 3, 4, 0, 7); x.fill(); });
  }
});

/* 42. Panggilan Video (4 foto) */
(function () {
  const slots = [{ x: 40, y: 100, w: 750, h: 430, r: 22 }, { x: 810, y: 100, w: 750, h: 430, r: 22 }, { x: 40, y: 550, w: 750, h: 430, r: 22 }, { x: 810, y: 550, w: 750, h: 430, r: 22 }];
  T.push({
    id: 'vcall', name: 'Panggilan Video', shots: 4, w: 1600, h: 1100, slots,
    bg(x, W, H) { x.fillStyle = '#18181b'; x.fillRect(0, 0, W, H); },
    fg(x, W, H, S) {
      x.fillStyle = '#ef4444'; x.beginPath(); x.arc(60, 50, 9, 0, 7); x.fill();
      text(x, 'REC 00:42', { font: SANS, weight: 700, size: 24, color: '#fca5a5', x: 80, y: 51, align: 'left' });
      text(x, S.title, { font: SANS, weight: 700, size: 30, color: '#fff', x: W / 2, y: 51, max: 900 });
      text(x, '4 peserta', { font: SANS, weight: 600, size: 24, color: '#a1a1aa', x: W - 50, y: 51, align: 'right' });
      x.strokeStyle = '#22c55e'; x.lineWidth = 6; rr(x, 37, 97, 756, 436, 24); x.stroke();
      ['Nenek', 'Tante', 'Kakak', S.guest || 'Anda'].forEach((n, i) => {
        const s = slots[i]; x.save(); x.font = `600 24px ${SANS}`; const tw = x.measureText(n).width; x.restore();
        x.fillStyle = 'rgba(0,0,0,.55)'; rr(x, s.x + 16, s.y + s.h - 56, tw + (i === 1 ? 70 : 36), 40, 12); x.fill();
        text(x, n, { font: SANS, weight: 600, size: 24, color: '#fff', x: s.x + 34, y: s.y + s.h - 36, align: 'left' });
        if (i === 1) { x.strokeStyle = '#f87171'; x.lineWidth = 3; const mx = s.x + 34 + tw + 18, my = s.y + s.h - 36; rr(x, mx - 6, my - 12, 12, 18, 6); x.stroke(); x.beginPath(); x.moveTo(mx - 12, my - 14); x.lineTo(mx + 12, my + 14); x.stroke(); }
      });
      const by = 1040; [[W / 2 - 220, '#3f3f46'], [W / 2 - 110, '#3f3f46'], [W / 2, '#ef4444'], [W / 2 + 110, '#3f3f46'], [W / 2 + 220, '#3f3f46']].forEach(([cx, c], i) => {
        x.fillStyle = c; x.beginPath(); x.arc(cx, by, 34, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3.5; x.lineCap = 'round';
        if (i === 0) { rr(x, cx - 8, by - 16, 16, 24, 8); x.stroke(); x.beginPath(); x.arc(cx, by + 2, 14, .2, Math.PI - .2); x.stroke(); }
        if (i === 1) { rr(x, cx - 18, by - 11, 24, 22, 4); x.stroke(); x.beginPath(); x.moveTo(cx + 8, by - 4); x.lineTo(cx + 18, by - 10); x.lineTo(cx + 18, by + 10); x.lineTo(cx + 8, by + 4); x.stroke(); }
        if (i === 2) { x.beginPath(); x.moveTo(cx - 18, by + 4); x.quadraticCurveTo(cx, by - 14, cx + 18, by + 4); x.lineWidth = 8; x.stroke(); }
        if (i === 3) { rr(x, cx - 17, by - 14, 34, 24, 8); x.stroke(); }
        if (i === 4) { x.fillStyle = '#fbbf24'; heartPath(x, cx, by + 4, 34); x.fill(); }
      });
      text(x, S.subtitle, { font: SANS, weight: 600, size: 24, color: '#a1a1aa', x: 50, y: by, align: 'left', max: 500 });
    }
  });
})();

/* 43. Adegan Film (letterbox) */
T.push({
  id: 'adegan', name: 'Adegan Film', shots: 1, w: 1920, h: 1080,
  slots: [{ x: 0, y: 130, w: 1920, h: 820 }],
  bg(x, W, H) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); },
  fg(x, W, H, S) {
    x.save(); x.globalCompositeOperation = 'soft-light';
    const g = x.createLinearGradient(0, 130, 0, 950); g.addColorStop(0, 'rgba(0,140,160,.5)'); g.addColorStop(1, 'rgba(255,140,40,.5)'); x.fillStyle = g; x.fillRect(0, 130, W, 820); x.restore();
    x.fillStyle = '#000'; x.fillRect(0, 0, W, 130); x.fillRect(0, 950, W, 130);
    text(x, 'SEBUAH FILM KELUARGA', { font: SANS, weight: 600, size: 24, color: '#9a9a9a', x: W / 2, y: 66, spacing: 14 });
    x.save(); x.font = `600 46px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = 'rgba(0,0,0,.85)'; x.lineJoin = 'round';
    const line = '[ semua tertawa bahagia ]'; x.strokeText(line, W / 2, 880); x.fillStyle = '#fff36b'; x.fillText(line, W / 2, 880); x.restore();
    text(x, S.title, { font: DISPLAY, size: 52, color: '#e5e5e5', x: 60, y: 1016, align: 'left', spacing: 6, upper: true, max: 1100 });
    text(x, S.subtitle, { font: SANS, weight: 600, size: 26, color: '#9a9a9a', x: W - 60, y: 1016, align: 'right', spacing: 6, upper: true, max: 700 });
  }
});

/* 44. Stiker Y2K */
T.push({
  id: 'y2k', name: 'Stiker Y2K', shots: 1, w: 1500, h: 1800,
  slots: [{ x: 230, y: 300, w: 1040, h: 1040, r: 70, rot: -3 }],
  bg(x, W, H) {
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#ffc8dd'); g.addColorStop(.5, '#cdb4db'); g.addColorStop(1, '#a2d2ff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2; for (let X = 0; X < W; X += 60) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, H); x.stroke(); } for (let Y = 0; Y < H; Y += 60) { x.beginPath(); x.moveTo(0, Y); x.lineTo(W, Y); x.stroke(); }
    x.save(); x.translate(750, 820); x.rotate(rad(-3)); x.shadowColor = 'rgba(80,40,120,.35)'; x.shadowBlur = 40; x.shadowOffsetY = 20; x.fillStyle = '#fff'; rr(x, -560, -560, 1120, 1120, 100); x.fill(); x.restore();
  },
  fg(x, W, H, S) {
    const chrome = (cx, cy, r) => { const g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, '#b8c0d8'); g.addColorStop(.55, '#6b7390'); g.addColorStop(1, '#f2f4ff'); star4(x, cx, cy, r, g); };
    chrome(180, 230, 110); chrome(1340, 1300, 130); chrome(1300, 220, 60); chrome(170, 1250, 55);
    butterfly(x, 1290, 520, 90, '#ff8fc7', '#ffd6ec', .3); butterfly(x, 200, 980, 70, '#8fd3ff', '#d6f0ff', -.3);
    x.fillStyle = '#ff5fa2'; heartPath(x, 1250, 1500, 90); x.fill(); x.fillStyle = '#7b5cff'; heartPath(x, 260, 1530, 60); x.fill();
    x.save(); x.translate(1180, 380); x.rotate(.18); x.fillStyle = '#fff'; rr(x, -150, -50, 300, 100, 50); x.fill(); x.strokeStyle = '#ff5fa2'; x.lineWidth = 6; x.stroke();
    text(x, 'SO CUTE!', { font: DISPLAY, size: 56, color: '#ff5fa2', x: 0, y: 4, spacing: 3 }); x.restore();
    const t = (S.title || '').toUpperCase(); let size = 140; x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; setSpacing(x, 4);
    do { x.font = `400 ${size}px ${DISPLAY}`; size -= 2; } while (x.measureText(t).width > 1300 && size > 30);
    x.fillStyle = '#5a7bff'; x.fillText(t, W / 2 + 8, 1528); x.lineWidth = 18; x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.strokeText(t, W / 2, 1520); x.fillStyle = '#ff4fa0'; x.fillText(t, W / 2, 1520); x.restore();
    x.fillStyle = 'rgba(255,255,255,.85)'; rr(x, W / 2 - 300, 1615, 600, 64, 32); x.fill();
    text(x, S.subtitle, { font: SANS, weight: 700, size: 28, color: '#7b5cff', x: W / 2, y: 1648, max: 560, spacing: 6, upper: true });
  }
});

/* 45. Billboard Kota */
T.push({
  id: 'billboard', name: 'Billboard Kota', shots: 1, w: 1800, h: 1350,
  slots: [{ x: 330, y: 210, w: 1140, h: 640 }],
  bg(x, W, H) {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1e1b4b'); g.addColorStop(.55, '#7c3aed'); g.addColorStop(.8, '#f472b6'); g.addColorStop(1, '#fb923c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const r = rng(27); x.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { x.globalAlpha = .3 + r() * .7; x.fillRect(r() * W, r() * 500, 2, 2); } x.globalAlpha = 1;
    const sky = rng(3); let X = 0; while (X < W) { const w = 70 + sky() * 120, h = 180 + sky() * 380; x.fillStyle = '#140f2e'; x.fillRect(X, H - h, w, h);
      for (let wy = H - h + 20; wy < H - 20; wy += 34) for (let wx = X + 12; wx < X + w - 16; wx += 26) if (sky() < .45) { x.fillStyle = sky() < .7 ? '#fde68a' : '#93c5fd'; x.fillRect(wx, wy, 12, 16); }
      X += w + 6; }
    x.fillStyle = '#2a2440'; x.fillRect(560, 860, 40, 500); x.fillRect(1200, 860, 40, 500); x.fillRect(480, 880, 840, 18);
    x.fillStyle = '#e5e7eb'; x.fillRect(300, 180, 1200, 700); x.fillStyle = '#9ca3af'; x.fillRect(300, 870, 1200, 10);
    [480, 900, 1320].forEach(lx => { x.fillStyle = '#374151'; x.fillRect(lx - 4, 140, 8, 50); x.fillRect(lx - 30, 130, 60, 16);
      const lg = x.createLinearGradient(0, 146, 0, 600); lg.addColorStop(0, 'rgba(255,245,200,.55)'); lg.addColorStop(1, 'rgba(255,245,200,0)'); x.fillStyle = lg; x.beginPath(); x.moveTo(lx - 26, 146); x.lineTo(lx + 26, 146); x.lineTo(lx + 220, 600); x.lineTo(lx - 220, 600); x.closePath(); x.fill(); });
  },
  fg(x, W, H, S) {
    [480, 900, 1320].forEach(lx => { const lg = x.createLinearGradient(0, 210, 0, 520); lg.addColorStop(0, 'rgba(255,245,200,.28)'); lg.addColorStop(1, 'rgba(255,245,200,0)'); x.fillStyle = lg; x.beginPath(); x.moveTo(lx - 60, 210); x.lineTo(lx + 60, 210); x.lineTo(lx + 200, 520); x.lineTo(lx - 200, 520); x.closePath(); x.fill(); });
    const band = x.createLinearGradient(0, 960, 0, 1230); band.addColorStop(0, 'rgba(20,12,46,0)'); band.addColorStop(.3, 'rgba(20,12,46,.82)'); band.addColorStop(1, 'rgba(20,12,46,.82)'); x.fillStyle = band; x.fillRect(0, 960, W, 270);
    text(x, S.title, { font: DISPLAY, size: 110, color: '#fff', x: W / 2, y: 1060, max: 1500, upper: true, spacing: 8, shadow: '#f472b6', blur: 30 });
    text(x, S.subtitle, { font: SANS, weight: 700, size: 30, color: '#fde68a', x: W / 2, y: 1150, max: 1300, spacing: 10, upper: true });
  }
});

/* 46. Peta Harta Karun (2 foto) */
(function () {
  const P = [{ cx: 470, cy: 430, w: 560, h: 420, rot: -4 }, { cx: 1250, cy: 830, w: 560, h: 420, rot: 3 }];
  T.push({
    id: 'peta', name: 'Peta Harta Karun', shots: 2, w: 1700, h: 1300,
    slots: P.map(p => ({ x: p.cx - p.w / 2, y: p.cy - p.h / 2, w: p.w, h: p.h, rot: p.rot })),
    bg(x, W, H) {
      x.fillStyle = '#e7d3a1'; x.fillRect(0, 0, W, H); grain(x, W, H, 44, 8000, 'rgba(120,80,30,.1)');
      const vg = x.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1000); vg.addColorStop(0, 'rgba(120,70,20,0)'); vg.addColorStop(1, 'rgba(120,70,20,.5)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
      x.save(); x.strokeStyle = 'rgba(70,110,140,.35)'; x.lineWidth = 3; for (let k = 0; k < 5; k++) { x.beginPath(); for (let X = 0; X < W; X += 20) x.lineTo(X, 1150 + k * 30 + Math.sin(X / 40 + k) * 8); x.stroke(); } x.restore();
      x.save(); x.strokeStyle = '#8b1e1e'; x.lineWidth = 7; x.setLineDash([22, 18]); x.lineCap = 'round'; x.beginPath(); x.moveTo(470, 680); x.bezierCurveTo(500, 1000, 900, 950, 980, 830); x.bezierCurveTo(1050, 600, 1400, 480, 1500, 300); x.stroke(); x.restore();
      P.forEach(p => { x.save(); x.translate(p.cx, p.cy); x.rotate(rad(p.rot)); shadowRect(x, -p.w / 2 - 20, -p.h / 2 - 20, p.w + 40, p.h + 40, 4, '#f6ead0', 'rgba(80,50,20,.45)'); x.restore(); });
    },
    fg(x, W, H, S) {
      x.save(); x.translate(1500, 300); x.strokeStyle = '#8b1e1e'; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); x.moveTo(-40, -40); x.lineTo(40, 40); x.moveTo(40, -40); x.lineTo(-40, 40); x.stroke(); x.restore();
      text(x, 'Harta: Kebersamaan', { font: HAND, weight: 700, size: 52, color: '#8b1e1e', x: 1500, y: 390 });
      x.save(); x.translate(1520, 1080); x.fillStyle = 'rgba(60,40,20,.85)'; star(x, 0, 0, 4, 110, 22, -Math.PI / 2); x.fill(); x.fillStyle = 'rgba(60,40,20,.5)'; star(x, 0, 0, 4, 70, 16, -Math.PI / 4); x.fill();
      text(x, 'U', { font: SERIF, weight: 600, size: 40, color: '#3b2412', x: 0, y: -140 }); x.restore();
      text(x, S.title, { font: SERIF, weight: 600, size: 74, color: '#3b2412', x: 1250, y: 140, max: 820 });
      text(x, 'Peta Kenangan  ·  ' + (S.subtitle || ''), { font: HAND, weight: 700, size: 46, color: '#5b3b22', x: 1250, y: 215, max: 820 });
      text(x, 'Pulau Tawa', { font: HAND, weight: 700, size: 46, color: '#3b2412', x: 470, y: 720 });
      text(x, 'Teluk Rindu', { font: HAND, weight: 700, size: 46, color: '#3b2412', x: 760, y: 1090 });
    }
  });
})();

/* 47. Buku Harian (2 foto) */
(function () {
  const P = [{ cx: 560, cy: 560, w: 660, h: 500, rot: -3 }, { cx: 960, cy: 1110, w: 660, h: 500, rot: 3 }];
  T.push({
    id: 'diary', name: 'Buku Harian', shots: 2, w: 1500, h: 1900,
    slots: P.map(p => ({ x: p.cx - p.w / 2, y: p.cy - p.h / 2, w: p.w, h: p.h, rot: p.rot })),
    bg(x, W, H) {
      x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(80,140,200,.35)'; x.lineWidth = 2; for (let Y = 160; Y < H; Y += 56) { x.beginPath(); x.moveTo(0, Y); x.lineTo(W, Y); x.stroke(); }
      x.strokeStyle = 'rgba(230,80,80,.6)'; x.beginPath(); x.moveTo(150, 0); x.lineTo(150, H); x.stroke();
      [300, 950, 1600].forEach(y => { x.fillStyle = '#e8e2d4'; x.beginPath(); x.arc(70, y, 26, 0, 7); x.fill(); });
      P.forEach(p => { x.save(); x.translate(p.cx, p.cy); x.rotate(rad(p.rot)); shadowRect(x, -p.w / 2 - 16, -p.h / 2 - 16, p.w + 32, p.h + 32, 3, '#ffffff', 'rgba(0,0,0,.22)'); x.restore(); });
    },
    fg(x, W, H, S) {
      P.forEach((p, i) => { x.save(); x.translate(p.cx, p.cy); x.rotate(rad(p.rot)); x.save(); x.translate(0, -p.h / 2 - 14); x.rotate(i ? .08 : -.06);
        const tp = x.createLinearGradient(-110, 0, 110, 0); tp.addColorStop(0, i ? 'rgba(160,210,190,.85)' : 'rgba(255,190,200,.85)'); tp.addColorStop(1, i ? 'rgba(200,235,220,.85)' : 'rgba(255,220,230,.85)');
        x.fillStyle = tp; x.fillRect(-110, -26, 220, 52); x.restore(); x.restore(); });
      text(x, 'Dear Diary,', { font: HAND, weight: 700, size: 84, color: '#2f3e66', x: 1000, y: 200, align: 'left' });
      text(x, S.subtitle, { font: HAND, weight: 700, size: 52, color: '#e05570', x: 1000, y: 280, align: 'left', max: 460 });
      wrap(x, `Hari ini ${S.title}! Semua kumpul, makan enak, ketawa sampai perut sakit. Aku pengen hari kayak gini terulang terus ♥`, 190, 1430, 1200, 56, `700 50px ${HAND}`, '#2f3e66');
      x.fillStyle = '#ff6b8b'; heartPath(x, 1350, 420, 70); x.fill(); heartPath(x, 260, 1050, 50); x.fill();
      x.strokeStyle = '#f2b134'; x.lineWidth = 5; star(x, 1340, 600, 5, 40, 16); x.stroke(); star(x, 240, 1290, 5, 30, 12); x.stroke();
    }
  });
})();

/* 48. Komik Strip (3 foto) */
(function () {
  const slots = [0, 1, 2].map(i => ({ x: 40 + i * 620, y: 130, w: 580, h: 690 }));
  T.push({
    id: 'komikstrip', name: 'Komik Strip', shots: 3, w: 1900, h: 920, slots,
    bg(x, W, H) { x.fillStyle = '#fffef7'; x.fillRect(0, 0, W, H); slots.forEach(s => { x.fillStyle = '#111'; x.fillRect(s.x - 8, s.y - 8, s.w + 16, s.h + 16); }); },
    fg(x, W, H, S) {
      text(x, (S.title || '').toUpperCase() + ': EPISODE 1', { font: DISPLAY, size: 72, color: '#111', x: W / 2, y: 68, max: 1800, spacing: 4 });
      ['Awalnya, semua santai…', 'Lalu tiba-tiba…', 'Dan akhirnya!'].forEach((c, i) => {
        const s = slots[i]; x.save(); x.font = `700 30px ${HAND}`; const tw = x.measureText(c).width; x.restore();
        x.fillStyle = '#ffe14d'; x.fillRect(s.x, s.y, tw + 40, 56); x.strokeStyle = '#111'; x.lineWidth = 5; x.strokeRect(s.x, s.y, tw + 40, 56);
        text(x, c, { font: HAND, weight: 700, size: 30, color: '#111', x: s.x + 20, y: s.y + 30, align: 'left' });
      });
      const s = slots[2], bx = s.x + s.w - 170, by = s.y + 150;
      x.fillStyle = '#fff'; x.strokeStyle = '#111'; x.lineWidth = 6; x.beginPath(); x.ellipse(bx, by, 140, 70, 0, 0, 7); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(bx - 40, by + 62); x.lineTo(bx - 90, by + 140); x.lineTo(bx, by + 66); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.ellipse(bx, by, 136, 66, 0, 0, 7); x.fill();
      text(x, 'SERU BANGET!', { font: DISPLAY, size: 46, color: '#111', x: bx, y: by + 3 });
      text(x, S.subtitle, { font: SANS, weight: 700, size: 24, color: '#555', x: W / 2, y: 875, spacing: 8, upper: true, max: 1200 });
    }
  });
})();

/* 49. Karpet Merah */
T.push({
  id: 'karpet', name: 'Karpet Merah', shots: 1, w: 1500, h: 1800,
  slots: [{ x: 210, y: 210, w: 1080, h: 860 }],
  bg(x, W, H) {
    for (let X = 0; X < W; X += 50) { const g = x.createLinearGradient(X, 0, X + 50, 0); g.addColorStop(0, '#5a0a14'); g.addColorStop(.5, '#9b1a2a'); g.addColorStop(1, '#5a0a14'); x.fillStyle = g; x.fillRect(X, 0, 50, H); }
    [[250, '#fff6d6'], [1250, '#fff6d6']].forEach(([sx, c]) => { const lg = x.createLinearGradient(0, 0, 0, 1200); lg.addColorStop(0, 'rgba(255,246,214,.5)'); lg.addColorStop(1, 'rgba(255,246,214,0)'); x.fillStyle = lg; x.beginPath(); x.moveTo(sx - 40, 0); x.lineTo(sx + 40, 0); x.lineTo(sx + (sx < 700 ? 600 : -200), 1200); x.lineTo(sx + (sx < 700 ? 200 : -600), 1200); x.closePath(); x.fill(); });
    const gold = x.createLinearGradient(180, 180, 1320, 1100); gold.addColorStop(0, '#a07a2c'); gold.addColorStop(.4, '#f6dc8f'); gold.addColorStop(.7, '#b8892e'); gold.addColorStop(1, '#f6dc8f');
    x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; x.fillStyle = gold; x.fillRect(180, 180, 1140, 920); x.restore();
    x.fillStyle = '#1a0408'; x.fillRect(200, 200, 1100, 880);
    x.fillStyle = '#1b1b1b'; x.fillRect(450, 1160, 600, 580);
  },
  fg(x, W, H, S) {
    const cx = 750, cy = 1440; x.save(); x.fillStyle = '#f4a7b9'; star(x, cx, cy, 5, 250, 105); x.fill(); x.lineWidth = 10; x.strokeStyle = '#d4af37'; x.stroke(); x.restore();
    x.fillStyle = '#d4af37'; x.beginPath(); x.arc(cx, cy + 60, 36, 0, 7); x.fill(); x.fillStyle = '#1b1b1b'; x.beginPath(); x.arc(cx, cy + 60, 22, 0, 7); x.fill();
    text(x, S.title, { font: DISPLAY, size: 64, color: '#7a0f1f', x: cx, y: cy - 10, max: 300, upper: true, spacing: 1 });
    text(x, 'BINTANG KELUARGA', { font: SANS, weight: 700, size: 22, color: '#f6dc8f', x: W / 2, y: 1130, spacing: 10 });
    text(x, S.subtitle, { font: SANS, weight: 700, size: 28, color: '#f6dc8f', x: W / 2, y: 1770, spacing: 8, upper: true, max: 1200 });
  }
});

/* 50. Pantai Senja (2 foto) */
(function () {
  const P = [{ cx: 560, cy: 540, w: 600, h: 500, rot: -4 }, { cx: 1240, cy: 560, w: 600, h: 500, rot: 4 }];
  T.push({
    id: 'pantai', name: 'Pantai Senja', shots: 2, w: 1800, h: 1300,
    slots: P.map(p => ({ x: p.cx - p.w / 2, y: p.cy - p.h / 2, w: p.w, h: p.h, rot: p.rot })),
    bg(x, W, H) {
      let g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, '#3a1c71'); g.addColorStop(.45, '#d76d77'); g.addColorStop(1, '#ffaf7b'); x.fillStyle = g; x.fillRect(0, 0, W, 760);
      x.fillStyle = '#ffe29f'; x.beginPath(); x.arc(900, 760, 170, Math.PI, 0); x.fill();
      g = x.createLinearGradient(0, 760, 0, 1050); g.addColorStop(0, '#5b4b8a'); g.addColorStop(1, '#2c3e70'); x.fillStyle = g; x.fillRect(0, 760, W, 290);
      for (let k = 0; k < 9; k++) { x.fillStyle = `rgba(255,226,159,${.6 - k * .06})`; const w = 300 - k * 25; x.fillRect(900 - w / 2, 780 + k * 28, w, 8); }
      g = x.createLinearGradient(0, 1050, 0, H); g.addColorStop(0, '#f2c48d'); g.addColorStop(1, '#d9a066'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 1060); x.quadraticCurveTo(900, 1000, W, 1070); x.lineTo(W, H); x.lineTo(0, H); x.fill();
      const palm = (bx, by, s, flip) => { x.save(); x.translate(bx, by); if (flip) x.scale(-1, 1); x.strokeStyle = '#1a1030'; x.lineWidth = 22 * s; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(60 * s, -300 * s, 20 * s, -620 * s); x.stroke();
        x.fillStyle = '#1a1030'; for (let k = 0; k < 7; k++) { x.save(); x.translate(20 * s, -620 * s); x.rotate(-2.6 + k * .55); x.beginPath(); x.ellipse(150 * s, 0, 160 * s, 26 * s, .25, 0, 7); x.fill(); x.restore(); } x.restore(); };
      palm(120, 1240, 1, false); palm(1700, 1260, .9, true);
      P.forEach(p => { x.save(); x.translate(p.cx, p.cy); x.rotate(rad(p.rot)); shadowRect(x, -p.w / 2 - 22, -p.h / 2 - 22, p.w + 44, p.h + 44, 4, '#fffaf0', 'rgba(40,10,40,.45)'); x.restore(); });
    },
    fg(x, W, H, S) {
      text(x, S.title, { font: HAND, weight: 700, size: 120, color: '#fff7e8', x: W / 2, y: 1150, max: 1500, shadow: 'rgba(80,30,60,.5)', blur: 20 });
      text(x, S.subtitle, { font: SANS, weight: 700, size: 30, color: '#3a1c71', x: W / 2, y: 1250, max: 1300, spacing: 10, upper: true });
    }
  });
})();

/* 51. Papan Skor (2 foto) */
T.push({
  id: 'skor', name: 'Papan Skor', shots: 2, w: 1800, h: 1200,
  slots: [{ x: 110, y: 250, w: 640, h: 600, r: 16 }, { x: 1050, y: 250, w: 640, h: 600, r: 16 }],
  bg(x, W, H) {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1220'); g.addColorStop(1, '#1a2b1a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    [[200, 0], [1600, 0]].forEach(([lx]) => { const lg = x.createRadialGradient(lx, 0, 0, lx, 0, 700); lg.addColorStop(0, 'rgba(255,255,230,.45)'); lg.addColorStop(1, 'rgba(255,255,230,0)'); x.fillStyle = lg; x.fillRect(0, 0, W, H); });
    x.fillStyle = '#1f6f3a'; x.fillRect(0, 1060, W, 140); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 1100); x.lineTo(W, 1100); x.stroke();
    x.fillStyle = '#111827'; rr(x, 60, 140, 1680, 900, 30); x.fill(); x.strokeStyle = '#374151'; x.lineWidth = 8; x.stroke();
  },
  fg(x, W, H, S) {
    text(x, S.title, { font: DISPLAY, size: 64, color: '#fbbf24', x: W / 2, y: 195, max: 1500, upper: true, spacing: 6 });
    x.save(); x.shadowColor = '#f97316'; x.shadowBlur = 30; text(x, '10', { font: DISPLAY, size: 230, color: '#fb923c', x: 900, y: 450 }); text(x, '0', { font: DISPLAY, size: 230, color: '#fb923c', x: 900, y: 720 }); x.restore();
    x.fillStyle = '#fb923c'; x.fillRect(860, 580, 80, 12);
    text(x, 'KELUARGA', { font: DISPLAY, size: 64, color: '#fff', x: 430, y: 910, spacing: 6 });
    text(x, 'KESEPIAN', { font: DISPLAY, size: 64, color: '#9ca3af', x: 1370, y: 910, spacing: 6 });
    x.fillStyle = '#fbbf24'; x.fillRect(60, 970, 1680, 70);
    text(x, 'FULL TIME  ·  ' + (S.subtitle || '') + '  ·  KEMENANGAN TELAK UNTUK KEBERSAMAAN', { font: SANS, weight: 700, size: 28, color: '#111827', x: W / 2, y: 1006, max: 1620, spacing: 3, upper: true });
  }
});

/* 52. Oval Antik */
T.push({
  id: 'oval', name: 'Oval Antik', shots: 1, w: 1400, h: 1800,
  slots: [{ x: 300, y: 250, w: 800, h: 1040, shape: 'circle' }],
  bg(x, W, H) {
    x.fillStyle = '#1f3b33'; x.fillRect(0, 0, W, H);
    for (let gy = 0; gy < H + 160; gy += 160) for (let gx = 0; gx < W + 160; gx += 160) {
      const ox = gx + ((gy / 160) % 2 ? 80 : 0); x.save(); x.translate(ox, gy); x.fillStyle = 'rgba(214,180,110,.1)';
      for (let k = 0; k < 4; k++) { x.rotate(Math.PI / 2); x.beginPath(); x.ellipse(0, -30, 14, 30, 0, 0, 7); x.fill(); } x.beginPath(); x.arc(0, 0, 9, 0, 7); x.fill(); x.restore();
    }
    const gold = x.createLinearGradient(260, 210, 1140, 1330); gold.addColorStop(0, '#8a6a2a'); gold.addColorStop(.3, '#f3d98b'); gold.addColorStop(.55, '#a37b2c'); gold.addColorStop(.8, '#f7e3a1'); gold.addColorStop(1, '#7a5a1e');
    x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 50; x.shadowOffsetY = 20; x.fillStyle = gold; x.beginPath(); x.ellipse(700, 770, 470, 600, 0, 0, 7); x.fill(); x.restore();
    x.fillStyle = '#2b1c0c'; x.beginPath(); x.ellipse(700, 770, 412, 532, 0, 0, 7); x.fill();
    x.fillStyle = '#f7e3a1'; for (let k = 0; k < 56; k++) { const a = k / 56 * Math.PI * 2; x.beginPath(); x.arc(700 + Math.cos(a) * 442, 770 + Math.sin(a) * 568, 7, 0, 7); x.fill(); }
    [[700, 165], [700, 1375]].forEach(([cx, cy], i) => { x.save(); x.translate(cx, cy); x.fillStyle = gold; x.beginPath(); for (let k = 0; k < 5; k++) { x.ellipse((k - 2) * 34, 0, 26, 40, (k - 2) * .4, 0, 7); } x.fill(); x.restore(); });
    const pg = x.createLinearGradient(400, 1460, 1000, 1640); pg.addColorStop(0, '#b8892e'); pg.addColorStop(.5, '#f6dc8f'); pg.addColorStop(1, '#a07a2c');
    x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 20; x.fillStyle = pg; rr(x, 330, 1460, 740, 200, 26); x.fill(); x.restore();
    x.strokeStyle = 'rgba(90,60,20,.6)'; x.lineWidth = 3; rr(x, 348, 1478, 704, 164, 18); x.stroke();
  },
  fg(x, W, H, S) {
    text(x, S.title, { font: SERIF, weight: 600, size: 54, color: '#3b2a10', x: W / 2, y: 1535, max: 660 });
    text(x, S.subtitle, { font: SANS, weight: 700, size: 24, color: '#5b4520', x: W / 2, y: 1600, max: 640, spacing: 8, upper: true });
  }
});

/* ================= Template HP Pro Max ================= */
function phoneBody(x, cx, cy, w, h, rot, metal) {
  x.save(); x.translate(cx, cy); x.rotate(rad(rot));
  const R = w * .19;
  x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = w * .12; x.shadowOffsetY = w * .06; x.fillStyle = '#111'; rr(x, -w / 2, -h / 2, w, h, R); x.fill(); x.restore();
  const g = x.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); metal.forEach((c, i) => g.addColorStop(i / (metal.length - 1), c));
  x.fillStyle = g; rr(x, -w / 2, -h / 2, w, h, R); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = w * .004; rr(x, -w / 2 + w * .006, -h / 2 + w * .006, w - w * .012, h - w * .012, R * .97); x.stroke();
  x.fillStyle = metal[2]; const bw = w * .012;
  [[-.34, .05], [-.25, .09], [-.13, .09]].forEach(([p, l]) => rr(x, -w / 2 - bw, h * p, bw * 1.6, h * l, bw), x.fill());
  [[-.2, .12], [.12, .06]].forEach(([p, l]) => rr(x, w / 2 - bw * .6, h * p, bw * 1.6, h * l, bw), x.fill());
  x.fillStyle = '#050505'; rr(x, -w / 2 + w * .018, -h / 2 + w * .018, w - w * .036, h - w * .036, R * .9); x.fill();
  x.restore();
}
function phoneUI(x, cx, cy, sw, sh, rot, S, light) {
  x.save(); x.translate(cx, cy); x.rotate(rad(rot));
  const L = -sw / 2, T = -sh / 2, u = sw / 100, d = new Date(), hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
  rr(x, L, T, sw, sh, sw * .165); x.clip();
  let g = x.createLinearGradient(0, T, 0, T + sh * .38); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(L, T, sw, sh * .38);
  g = x.createLinearGradient(0, T + sh * .72, 0, T + sh); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = g; x.fillRect(L, T + sh * .72, sw, sh * .28);
  x.fillStyle = '#000'; rr(x, -u * 13, T + u * 3.4, u * 26, u * 7.4, u * 3.7); x.fill();
  x.fillStyle = '#1b1b22'; x.beginPath(); x.arc(u * 8.5, T + u * 7.1, u * 1.9, 0, 7); x.fill();
  text(x, `${hh}:${mm}`, { font: SANS, weight: 700, size: u * 4.4, color: '#fff', x: L + u * 11, y: T + u * 7.3, align: 'left' });
  x.fillStyle = '#fff'; [0, 1, 2, 3].forEach(i => x.fillRect(sw / 2 - u * 21 + i * u * 2.2, T + u * 8.6 - u * (1 + i * .8), u * 1.4, u * (1 + i * .8)));
  rr(x, sw / 2 - u * 10.5, T + u * 5.7, u * 6.6, u * 3.2, u * .9); x.fill();
  const BL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], HR = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  text(x, `${HR[d.getDay()]}, ${d.getDate()} ${BL[d.getMonth()]}`, { font: SANS, weight: 600, size: u * 5, color: 'rgba(255,255,255,.92)', x: 0, y: T + sh * .115, shadow: 'rgba(0,0,0,.35)' });
  text(x, `${hh}:${mm}`, { font: SANS, weight: 700, size: u * 25, color: 'rgba(255,255,255,.95)', x: 0, y: T + sh * .2, shadow: 'rgba(0,0,0,.3)', blur: u * 4 });
  x.save(); x.fillStyle = 'rgba(250,250,255,.78)'; rr(x, L + u * 5, T + sh * .74, sw - u * 10, u * 17, u * 6); x.fill(); x.restore();
  const ig = x.createLinearGradient(L + u * 8, 0, L + u * 18, 0); ig.addColorStop(0, '#f2b45a'); ig.addColorStop(1, '#ff6b8b'); x.fillStyle = ig; rr(x, L + u * 8, T + sh * .74 + u * 3.5, u * 10, u * 10, u * 2.6); x.fill();
  text(x, (S.title || 'K').charAt(0).toUpperCase(), { font: SERIF, weight: 600, size: u * 6, color: '#fff', x: L + u * 13, y: T + sh * .74 + u * 8.7 });
  text(x, S.title, { font: SANS, weight: 700, size: u * 3.9, color: '#111', x: L + u * 21, y: T + sh * .74 + u * 6, align: 'left', max: sw - u * 42 });
  text(x, 'sekarang', { font: SANS, size: u * 3.2, color: '#666', x: sw / 2 - u * 8, y: T + sh * .74 + u * 6, align: 'right' });
  text(x, 'Nenek: Fotonya keren banget!', { font: SANS, size: u * 3.8, color: '#222', x: L + u * 21, y: T + sh * .74 + u * 11.5, align: 'left', max: sw - u * 30 });
  [[-1], [1]].forEach(([s]) => { x.fillStyle = 'rgba(40,40,46,.55)'; x.beginPath(); x.arc(s * (sw / 2 - u * 14), T + sh - u * 15, u * 7, 0, 7); x.fill(); });
  x.strokeStyle = '#fff'; x.lineWidth = u * .7; rr(x, -(sw / 2 - u * 14) - u * 1.8, T + sh - u * 18.5, u * 3.6, u * 6.5, u * 1); x.stroke();
  rr(x, (sw / 2 - u * 14) - u * 3.5, T + sh - u * 17.5, u * 7, u * 5, u * 1.2); x.stroke(); x.beginPath(); x.arc(sw / 2 - u * 14, T + sh - u * 15, u * 1.4, 0, 7); x.stroke();
  x.fillStyle = '#fff'; rr(x, -u * 17, T + sh - u * 3.4, u * 34, u * 1.2, u * .6); x.fill();
  x.save(); rr(x, L, T, sw, sh, u * 13); x.clip();
  const gl = x.createLinearGradient(L, T, L + sw, T + sh * .6); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(.42, 'rgba(255,255,255,0)'); gl.addColorStop(.5, 'rgba(255,255,255,.16)'); gl.addColorStop(.6, 'rgba(255,255,255,0)');
  x.fillStyle = gl; x.fillRect(L, T, sw, sh); x.restore();
  x.restore();
}
const TITAN = ['#d9d9de', '#f6f6f8', '#9a9aa2', '#e8e8ec', '#b8b8c0'];
const DEEPBLUE = ['#2a3550', '#5b6b8f', '#1c2438', '#46557a', '#2a3550'];
const ORANGE = ['#c8551e', '#f39a5b', '#9e3d12', '#e8783a', '#c8551e'];

/* HP Pro Max */
(function () {
  const cx = 700, cy = 900, w = 760, h = 1640, sw = w - 52, sh = h - 52;
  T.push({
    id: 'promax', name: 'HP Pro Max', shots: 1, w: 1400, h: 2000,
    slots: [{ x: cx - sw / 2, y: cy - sh / 2, w: sw, h: sh, r: 122 }],
    bg(x, W, H) {
      const g = x.createRadialGradient(W / 2, 800, 100, W / 2, 900, 1300); g.addColorStop(0, '#fbe3c8'); g.addColorStop(.55, '#e7b9a2'); g.addColorStop(1, '#6b4a6e'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const gl = x.createRadialGradient(cx, cy, 300, cx, cy, 900); gl.addColorStop(0, 'rgba(255,255,255,.55)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H);
      phoneBody(x, cx, cy, w, h, 0, TITAN);
    },
    fg(x, W, H, S) {
      phoneUI(x, cx, cy, sw, sh, 0, S);
      text(x, S.title, { font: SERIF, weight: 600, size: 76, color: '#fff', x: W / 2, y: 1830, max: 1240, shadow: 'rgba(60,30,60,.45)', blur: 18 });
      text(x, S.subtitle, { font: SANS, weight: 700, size: 28, color: '#fff3ea', x: W / 2, y: 1915, max: 1100, spacing: 10, upper: true });
    }
  });
})();

/* HP Pro Max Duo (2 foto) */
(function () {
  const P = [{ cx: 560, cy: 700, rot: -7, m: DEEPBLUE }, { cx: 1240, cy: 720, rot: 7, m: ORANGE }], w = 560, h = 1210, sw = w - 40, sh = h - 40;
  T.push({
    id: 'promaxduo', name: 'HP Pro Max Duo', shots: 2, w: 1800, h: 1550,
    slots: P.map(p => ({ x: p.cx - sw / 2, y: p.cy - sh / 2, w: sw, h: sh, r: 84, rot: p.rot })),
    bg(x, W, H) {
      const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0f172a'); g.addColorStop(.5, '#312e81'); g.addColorStop(1, '#7c2d12'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      [[560, 700, 'rgba(99,102,241,.45)'], [1240, 720, 'rgba(249,115,22,.4)']].forEach(([a, b, c]) => { const r = x.createRadialGradient(a, b, 0, a, b, 700); r.addColorStop(0, c); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, W, H); });
      x.fillStyle = 'rgba(255,255,255,.06)'; x.beginPath(); x.ellipse(W / 2, 1380, 760, 60, 0, 0, 7); x.fill();
      P.forEach(p => phoneBody(x, p.cx, p.cy, w, h, p.rot, p.m));
    },
    fg(x, W, H, S) {
      P.forEach(p => phoneUI(x, p.cx, p.cy, sw, sh, p.rot, S));
      text(x, S.title, { font: SANS, weight: 700, size: 78, color: '#fff', x: W / 2, y: 1420, max: 1600, spacing: 1 });
      text(x, S.subtitle, { font: SANS, weight: 600, size: 28, color: 'rgba(255,255,255,.75)', x: W / 2, y: 1500, max: 1400, spacing: 10, upper: true });
    }
  });
})();

/* urutan tampil */
const ORDER = ['klasik', 'minimal', 'polaroid', 'kertas', 'kaca', 'bento', 'y2k', 'scrapbook', 'jemuran', 'diary', 'film', 'pastel', 'neon', 'vapor', 'retro', 'kaset', 'arcade', 'komik', 'komikstrip', 'memphis', 'grafiti', 'emas', 'oval', 'museum', 'karpet', 'kawung', 'tropis', 'boho', 'bunga', 'pantai', 'konfeti', 'galaksi', 'billboard', 'majalah', 'film2', 'adegan', 'album', 'koran', 'kalender', 'kartupos', 'peta', 'kartu', 'koleksi', 'buronan', 'struk', 'promax', 'promaxduo', 'ponsel', 'vcall', 'sosmed', 'tiket', 'skor', 'tvjadul', 'tiga'];
const ord = id => { const i = ORDER.indexOf(id); return i < 0 ? 999 : i; };
T.sort((a, b) => ord(a.id) - ord(b.id));


/* ---------- PAKET MEWAH ---------- */
const GOLD = ['#7a5a1e', '#c9a24a', '#f3d98b', '#fff4cf', '#d8b25c', '#8a6a2a', '#e6c26a'];
function goldFill(x, x0, y0, x1, y1) { const g = x.createLinearGradient(x0, y0, x1, y1); GOLD.forEach((c, i) => g.addColorStop(i / (GOLD.length - 1), c)); return g; }
function goldText(x, str, o) {
  if (!str) return;
  x.save(); setSpacing(x, o.spacing); const s = o.upper ? str.toUpperCase() : str;
  let size = o.size; do { x.font = `${o.weight || 600} ${size}px ${o.font}`; size -= 2; } while (o.max && x.measureText(s).width > o.max && size > 10);
  const tw = x.measureText(s).width; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (o.shadow !== false) { x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 10; x.shadowOffsetY = 3; }
  x.fillStyle = goldFill(x, o.x - tw / 2, o.y - size, o.x + tw / 2, o.y + size); x.fillText(s, o.x, o.y); x.restore();
}
function goldStroke(x, X, Y, W, H, r, lw) { x.save(); x.strokeStyle = goldFill(x, X, Y, X + W, Y + H); x.lineWidth = lw; rr(x, X, Y, W, H, r); x.stroke(); x.restore(); }
function divider(x, cx, y, half, col) {
  x.save(); x.fillStyle = col; x.strokeStyle = col; x.lineWidth = 2;
  x.beginPath(); x.moveTo(cx - half, y); x.lineTo(cx - 22, y); x.moveTo(cx + 22, y); x.lineTo(cx + half, y); x.stroke();
  x.translate(cx, y); x.rotate(Math.PI / 4); x.fillRect(-8, -8, 16, 16); x.restore();
}
function decoCorner(x, X, Y, sx, sy, s, fill) {   // ornamen art-deco bertingkat
  x.save(); x.translate(X, Y); x.scale(sx, sy); x.strokeStyle = fill; x.lineWidth = 3;
  for (let i = 0; i < 3; i++) { const o = i * s * .18; x.beginPath(); x.moveTo(o, s); x.lineTo(o, o); x.lineTo(s, o); x.stroke(); }
  x.beginPath(); x.arc(s * .55, s * .55, s * .09, 0, 7); x.fillStyle = fill; x.fill(); x.restore();
}
function flourish(x, X, Y, sx, sy, s, col) {     // ukiran sudut gaya undangan
  x.save(); x.translate(X, Y); x.scale(sx, sy); x.strokeStyle = col; x.lineWidth = 3.2; x.lineCap = 'round';
  x.beginPath(); x.moveTo(0, s); x.bezierCurveTo(0, s * .3, s * .3, 0, s, 0); x.stroke();
  x.beginPath(); x.moveTo(s * .18, s * .7); x.bezierCurveTo(s * .2, s * .32, s * .42, s * .2, s * .7, s * .18); x.stroke();
  [[.22, .22, .12], [.45, .08, .07], [.08, .45, .07]].forEach(([a, b, r]) => { x.beginPath(); x.arc(s * a, s * b, s * r, 0, Math.PI * 1.6); x.stroke(); });
  x.fillStyle = col; [[1, 0], [0, 1], [.7, .18], [.18, .7]].forEach(([a, b]) => { x.beginPath(); x.arc(s * a, s * b, 5, 0, 7); x.fill(); });
  x.restore();
}
function sparkles(x, W, H, n, seed, cols, avoid) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    let cx, cy, k = 0; do { cx = r() * W; cy = r() * H; k++; } while (avoid && avoid(cx, cy) && k < 20);
    const s = 3 + r() * 11, c = cols[i % cols.length];
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, s * 3); g.addColorStop(0, c); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, s * 3, 0, 7); x.fill();
    if (r() < .45) { x.save(); x.translate(cx, cy); x.fillStyle = '#fffbe8'; [0, Math.PI / 2].forEach(a => { x.save(); x.rotate(a); x.beginPath(); x.ellipse(0, 0, s * 2.4, s * .22, 0, 0, 7); x.fill(); x.restore(); }); x.restore(); }
  }
}
function marble(x, W, H, seed) {
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f7f5f1'); g.addColorStop(.5, '#ecebe7'); g.addColorStop(1, '#f5f3ee'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const r = rng(seed);
  for (let i = 0; i < 26; i++) {
    let px = r() * W, py = r() * H * .2 - H * .1; const a = .35 + r() * .5, len = H * (.6 + r() * .8);
    x.save(); x.strokeStyle = `rgba(${110 + r() * 40},${105 + r() * 35},${100 + r() * 30},${.08 + r() * .22})`; x.lineWidth = .8 + r() * (i < 5 ? 5 : 2.2);
    x.shadowColor = 'rgba(120,110,100,.25)'; x.shadowBlur = 6; x.beginPath(); x.moveTo(px, py);
    for (let t = 0; t < 14; t++) { const nx = px + Math.cos(a + (r() - .5) * 1.4) * len / 14, ny = py + Math.sin(a + (r() - .5) * 1.4) * len / 14 + len / 20; x.quadraticCurveTo((px + nx) / 2 + (r() - .5) * 40, (py + ny) / 2, nx, ny); px = nx; py = ny; }
    x.stroke(); x.restore();
  }
}
function velvet(x, W, H, c0, c1, seed) {
  const g = x.createRadialGradient(W / 2, H * .4, 0, W / 2, H * .45, Math.hypot(W, H) * .65); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const r = rng(seed); x.save(); x.globalAlpha = .06;
  for (let i = 0; i < 18; i++) { const y = r() * H, gg = x.createLinearGradient(0, y - 120, 0, y + 120); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(.5, 'rgba(255,255,255,1)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.fillRect(0, y - 120, W, 240); }
  x.restore();
}
function kawungGold(x, W, H, step, alpha) {
  x.save(); x.globalAlpha = alpha; x.strokeStyle = '#d8b25c'; x.lineWidth = 2;
  for (let yy = 0; yy < H + step; yy += step) for (let xx = 0; xx < W + step; xx += step) {
    const q = step * .3;
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => { x.beginPath(); x.ellipse(xx + dx * q, yy + dy * q, dx ? q : q * .55, dy ? q : q * .55, 0, 0, 7); x.stroke(); });
    x.beginPath(); x.arc(xx, yy, 3, 0, 7); x.fillStyle = '#d8b25c'; x.fill();
  }
  x.restore();
}
function photoFrame(x, s, inner, outer) {    // bingkai emas di sekeliling slot
  goldStroke(x, s.x - inner, s.y - inner, s.w + inner * 2, s.h + inner * 2, (s.r || 0) + inner, 4);
  if (outer) goldStroke(x, s.x - outer, s.y - outer, s.w + outer * 2, s.h + outer * 2, (s.r || 0) + outer, 1.5);
}

/* M1. Emas Foil — hitam & emas art-deco */
(function () {
  const W = 1500, H = 1940, s = { x: 150, y: 190, w: 1200, h: 1250, r: 6 };
  T.push({
    id: 'luxgold', name: 'Mewah · Emas Foil', shots: 1, w: W, h: H, slots: [s],
    bg(x) {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#15120d'); g.addColorStop(1, '#070605'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.save(); x.globalAlpha = .1; x.strokeStyle = '#d8b25c'; x.lineWidth = 2;
      for (let i = 0; i < 26; i++) { const a = Math.PI + i * Math.PI / 25; x.beginPath(); x.moveTo(W / 2, H + 40); x.lineTo(W / 2 + Math.cos(a) * 2400, H + 40 + Math.sin(a) * 2400); x.stroke(); }
      x.restore();
      sparkles(x, W, H, 30, 41, ['rgba(255,220,140,.55)', 'rgba(255,245,210,.5)'], (cx, cy) => (cx > s.x - 30 && cx < s.x + s.w + 30 && cy > s.y - 30 && cy < s.y + s.h + 30) || (cy > 1500 && cy < 1790 && cx > 120 && cx < W - 120));
    },
    fg(x, W2, H2, S) {
      goldStroke(x, 40, 40, W - 80, H - 80, 0, 6); goldStroke(x, 62, 62, W - 124, H - 124, 0, 1.5);
      photoFrame(x, s, 14, 30);
      const cf = goldFill(x, 0, 0, W, H);
      decoCorner(x, 80, 80, 1, 1, 90, cf); decoCorner(x, W - 80, 80, -1, 1, 90, cf); decoCorner(x, 80, H - 80, 1, -1, 90, cf); decoCorner(x, W - 80, H - 80, -1, -1, 90, cf);
      goldText(x, S.title, { font: SERIF, weight: 600, size: 100, x: W / 2, y: 1585, max: 1240 });
      divider(x, W / 2, 1670, 300, '#c9a24a');
      goldText(x, S.subtitle, { font: SANS, weight: 600, size: 34, x: W / 2, y: 1740, max: 1100, spacing: 8, upper: true, shadow: false });
    }
  });
})();

/* M2. Marmer Emas — marmer putih, garis emas tipis */
(function () {
  const W = 1800, H = 1460, s = { x: 110, y: 110, w: 1580, h: 1000, r: 4 };
  T.push({
    id: 'luxmarmer', name: 'Mewah · Marmer Emas', shots: 1, w: W, h: H, slots: [s],
    bg(x) { marble(x, W, H, 77); },
    fg(x, W2, H2, S) {
      photoFrame(x, s, 16, 34);
      text(x, S.title, { font: SERIF, weight: 600, size: 84, color: '#2a2420', x: W / 2, y: 1240, max: 1500 });
      divider(x, W / 2, 1312, 260, '#b8923e');
      text(x, S.subtitle, { font: SANS, weight: 600, size: 30, color: '#7d6c58', x: W / 2, y: 1370, max: 1400, spacing: 7, upper: true });
    }
  });
})();

/* M3. Beludru Merah — 2 foto, bingkai emas */
(function () {
  const W = 1240, H = 1900, A = { x: 140, y: 150, w: 960, h: 680, r: 6 }, B = { x: 140, y: 900, w: 960, h: 680, r: 6 };
  T.push({
    id: 'luxbeludru', name: 'Mewah · Beludru Merah', shots: 2, w: W, h: H, slots: [A, B],
    bg(x) { velvet(x, W, H, '#8e1b2b', '#2c050b', 9); },
    fg(x, W2, H2, S) {
      goldStroke(x, 44, 44, W - 88, H - 88, 26, 5); goldStroke(x, 66, 66, W - 132, H - 132, 18, 1.5);
      photoFrame(x, A, 12, 0); photoFrame(x, B, 12, 0);
      const cf = goldFill(x, 0, 0, W, H); flourish(x, 84, 84, 1, 1, 110, cf); flourish(x, W - 84, 84, -1, 1, 110, cf); flourish(x, 84, H - 84, 1, -1, 110, cf); flourish(x, W - 84, H - 84, -1, -1, 110, cf);
      goldText(x, S.title, { font: SERIF, weight: 600, size: 78, x: W / 2, y: 1692, max: 1000 });
      goldText(x, S.subtitle, { font: SANS, weight: 600, size: 28, x: W / 2, y: 1772, max: 900, spacing: 6, upper: true, shadow: false });
    }
  });
})();

/* M4. Batik Emas — navy dengan kawung emas, 4 foto */
(function () {
  const W = 1800, H = 1760, S4 = [0, 1, 2, 3].map(i => ({ x: 120 + (i % 2) * 800, y: 120 + Math.floor(i / 2) * 590, w: 760, h: 550, r: 8 }));
  T.push({
    id: 'luxbatik', name: 'Mewah · Batik Emas', shots: 4, w: W, h: H, slots: S4,
    bg(x) {
      const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#13213f'); g.addColorStop(1, '#0a1226'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      kawungGold(x, W, H, 120, .13);
    },
    fg(x, W2, H2, S) {
      goldStroke(x, 40, 40, W - 80, H - 80, 0, 5); goldStroke(x, 62, 62, W - 124, H - 124, 0, 1.5);
      S4.forEach(s => photoFrame(x, s, 10, 0));
      x.save(); x.fillStyle = 'rgba(10,18,38,.75)'; x.fillRect(80, 1330, W - 160, 340); x.restore();
      goldText(x, S.title, { font: SERIF, weight: 600, size: 96, x: W / 2, y: 1445, max: 1560 });
      divider(x, W / 2, 1530, 320, '#c9a24a');
      goldText(x, S.subtitle, { font: SANS, weight: 600, size: 32, x: W / 2, y: 1595, max: 1400, spacing: 8, upper: true, shadow: false });
    }
  });
})();

/* M5. Undangan Klasik — gading, foto melengkung, kaligrafi */
(function () {
  const W = 1500, H = 2040, s = { x: 250, y: 250, w: 1000, h: 1250, shape: 'arch' };
  T.push({
    id: 'luxundangan', name: 'Mewah · Undangan Klasik', shots: 1, w: W, h: H, slots: [s],
    bg(x) {
      const g = x.createRadialGradient(W / 2, H * .45, 100, W / 2, H / 2, H * .8); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#efe3cc'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.save(); x.globalAlpha = .05; const r = rng(5); for (let i = 0; i < 2200; i++) { x.fillStyle = r() < .5 ? '#000' : '#a07a3a'; x.fillRect(r() * W, r() * H, 2, 2); } x.restore();
    },
    fg(x, W2, H2, S) {
      x.save(); x.strokeStyle = goldFill(x, s.x, s.y, s.x + s.w, s.y + s.h); x.lineWidth = 5;
      shapePath(x, s.x - 18, s.y - 18, s.w + 36, s.h + 36, 0, 'arch'); x.stroke(); x.lineWidth = 1.6; shapePath(x, s.x - 38, s.y - 38, s.w + 76, s.h + 76, 0, 'arch'); x.stroke(); x.restore();
      const cf = goldFill(x, 0, 0, W, H); flourish(x, 70, 70, 1, 1, 170, cf); flourish(x, W - 70, 70, -1, 1, 170, cf); flourish(x, 70, H - 70, 1, -1, 170, cf); flourish(x, W - 70, H - 70, -1, -1, 170, cf);
      text(x, S.title, { font: HAND, weight: 700, size: 130, color: '#6b4a16', x: W / 2, y: 1680, max: 1250 });
      divider(x, W / 2, 1775, 230, '#b8923e');
      text(x, S.subtitle, { font: SERIF, weight: 600, size: 40, color: '#7d6440', x: W / 2, y: 1850, max: 1100, spacing: 3 });
      heart(x, W / 2, 150, 34, '#c9a24a');
    }
  });
})();

/* M6. Champagne — kilau sampanye, foto bulat-lembut */
(function () {
  const W = 1600, H = 1880, s = { x: 150, y: 150, w: 1300, h: 1300, r: 60 };
  T.push({
    id: 'luxchampagne', name: 'Mewah · Champagne', shots: 1, w: W, h: H, slots: [s],
    bg(x) {
      const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#fbf0dc'); g.addColorStop(.55, '#efd6ad'); g.addColorStop(1, '#d9b47c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      sparkles(x, W, H, 70, 23, ['rgba(255,255,255,.75)', 'rgba(255,236,190,.7)', 'rgba(255,214,150,.6)'], (cx, cy) => (cx > s.x && cx < s.x + s.w && cy > s.y && cy < s.y + s.h) || (cy > 1520 && cy < 1760 && cx > 100 && cx < W - 100));
    },
    fg(x, W2, H2, S) {
      x.save(); x.strokeStyle = '#fff'; x.lineWidth = 14; rr(x, s.x - 7, s.y - 7, s.w + 14, s.h + 14, s.r + 7); x.stroke(); x.restore();
      photoFrame(x, s, 24, 0);
      text(x, S.title, { font: HAND, weight: 700, size: 120, color: '#7a5320', x: W / 2, y: 1600, max: 1400, shadow: 'rgba(255,255,255,.6)', blur: 6 });
      text(x, S.subtitle, { font: SANS, weight: 600, size: 32, color: '#8d6a3a', x: W / 2, y: 1705, max: 1300, spacing: 8, upper: true });
    }
  });
})();

/* paket mewah tampil paling depan */
{ const L = T.filter(t => t.id.startsWith('lux')); L.reverse().forEach(t => { T.splice(T.indexOf(t), 1); T.unshift(t); }); }

/* ---------- penyusun ---------- */
function drawCover(x, img, dx, dy, dw, dh) {
  const iw = img.width, ih = img.height, r = Math.max(dw / iw, dh / ih), sw = dw / r, sh = dh / r;
  x.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, dx, dy, dw, dh);
}
let fontsReady = null;
function loadFonts() {
  if (!fontsReady) fontsReady = Promise.all(['600 64px Fraunces', '400 30px Inter', '600 30px Inter', '700 30px Inter', '400 64px Caveat', '700 64px Caveat', '400 64px "Bebas Neue"']
    .map(f => document.fonts ? document.fonts.load(f).catch(() => {}) : 0)).then(() => {});
  return fontsReady;
}
async function compose(tpl, frames, S) {
  await loadFonts();
  const c = document.createElement('canvas'); c.width = tpl.w; c.height = tpl.h;
  const x = c.getContext('2d');
  tpl.bg(x, tpl.w, tpl.h, S);
  tpl.slots.forEach((s, i) => {
    const img = frames[i] || frames[frames.length - 1];
    x.save(); x.translate(s.x + s.w / 2, s.y + s.h / 2); if (s.rot) x.rotate(rad(s.rot));
    shapePath(x, -s.w / 2, -s.h / 2, s.w, s.h, s.r || 0, s.shape); x.clip();
    drawCover(x, img, -s.w / 2, -s.h / 2, s.w, s.h);
    x.restore();
  });
  if (tpl.fg) tpl.fg(x, tpl.w, tpl.h, S);
  return c;
}
/* foto contoh untuk pratinjau template */
function placeholder(i) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 480; const x = c.getContext('2d');
  const hues = [28, 200, 150, 330];
  const g = x.createLinearGradient(0, 0, 640, 480); g.addColorStop(0, `hsl(${hues[i % 4]},35%,72%)`); g.addColorStop(1, `hsl(${hues[i % 4] + 30},30%,52%)`);
  x.fillStyle = g; x.fillRect(0, 0, 640, 480);
  x.fillStyle = 'rgba(255,255,255,.55)';
  [[220, 1], [320, 1.15], [420, .95]].forEach(([cx, s]) => {
    x.beginPath(); x.arc(cx, 230 - 20 * s, 42 * s, 0, 7); x.fill();
    x.beginPath(); x.ellipse(cx, 400, 78 * s, 110 * s, 0, Math.PI, 0); x.fill();
  });
  return c;
}

window.PB = { templates: T, compose, placeholder, loadFonts, byId: id => T.find(t => t.id === id) || T[0] };
})();
