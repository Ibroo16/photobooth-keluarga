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
    L('PENUMPANG', S.title, 1430, 215, 400);
    L('TUJUAN', 'Kebahagiaan', 1430, 345);
    L('TANGGAL', S.subtitle, 1430, 475, 400);
    L('GERBANG', 'A1', 1430, 605, 150); L('KURSI', 'Keluarga', 1610, 605, 220);
    const r = rng(77); let bx = 1430; x.fillStyle = '#1d3557';
    while (bx < 1820) { const w = 2 + Math.floor(r() * 6); x.fillRect(bx, 760, w, 140); bx += w + 3 + Math.floor(r() * 5); }
  }
});

/* urutan tampil */
const ORDER = ['klasik', 'minimal', 'polaroid', 'scrapbook', 'film', 'pastel', 'neon', 'retro', 'komik', 'memphis', 'emas', 'museum', 'kawung', 'tropis', 'boho', 'bunga', 'konfeti', 'majalah', 'sosmed', 'tiket', 'tiga'];
T.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));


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
