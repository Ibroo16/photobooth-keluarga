/* Photobooth Keluarga — stiker yang menempel di wajah
 * Deteksi wajah: face-api (TinyFaceDetector + 68 titik wajah), dimuat hanya saat stiker dipakai.
 * Semua posisi wajah disimpan dalam koordinat 0..1 agar bisa dipakai di ukuran kanvas mana pun.
 */
(function () {
'use strict';
const LIST = {
  none: 'Tanpa Stiker', kacamata: 'Kacamata Keren', hati: 'Kacamata Hati', pesta: 'Topi Pesta',
  mahkota: 'Mahkota', kelinci: 'Telinga Kelinci', kumis: 'Kumis', merona: 'Pipi Merona'
};
let state = 'idle', loading = null, opts = null, fullLM = false;

function loadScript(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('gagal memuat ' + src)); document.head.appendChild(s); });
}
function load() {
  if (loading) return loading;
  state = 'loading';
  loading = (async () => {
    if (!window.faceapi) await loadScript('face-api.js');
    try { await faceapi.tf.setBackend('webgl'); } catch (e) {}
    await faceapi.tf.ready();
    await faceapi.nets.tinyFaceDetector.loadFromUri('./');
    // model titik wajah penuh (lebih presisi untuk efek kecantikan); mini sebagai cadangan
    try { await faceapi.nets.faceLandmark68Net.loadFromUri('./'); fullLM = true; }
    catch (e) { await faceapi.nets.faceLandmark68TinyNet.loadFromUri('./'); fullLM = false; }
    opts = new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.35 });
    state = 'ready';
  })().catch(e => { state = 'error'; loading = null; throw e; });
  return loading;
}

const avg = (pts, a, b) => { let x = 0, y = 0; for (let i = a; i <= b; i++) { x += pts[i].x; y += pts[i].y; } const n = b - a + 1; return { x: x / n, y: y / n }; };
/* ambil titik penting wajah, dinormalisasi 0..1 */
function summarize(lm, W, H) {
  const p = lm.positions.map(q => ({ x: q.x / W, y: q.y / H }));
  return {
    e1: avg(p, 36, 41), e2: avg(p, 42, 47), b1: avg(p, 17, 21), b2: avg(p, 22, 26),
    nose: p[33], lipTop: p[51], chin: p[8], j1: p[2], j2: p[14], bridge: p[27], nl: p[31], nr: p[35], n28: p[28], n29: p[29], n30: p[30],
    mL: p[48], mR: p[54], lipBot: p[57], inTop: p[62], inBot: p[66], e1a: p[36], e1b: p[39], e2a: p[42], e2b: p[45],
    ...Object.fromEntries(Array.from({ length: 20 }, (_, i) => ['L' + (48 + i), p[48 + i]]))   // garis bibir lengkap (luar 48-59, dalam 60-67)
  };
}
const optCache = {};
async function detect(input, size) {
  if (state !== 'ready') return [];
  const W = input.width || input.videoWidth, H = input.height || input.videoHeight;
  const o = size ? (optCache[size] = optCache[size] || new faceapi.TinyFaceDetectorOptions({ inputSize: size, scoreThreshold: 0.35 })) : opts;
  const raw = await faceapi.detectAllFaces(input, o).withFaceLandmarks(!fullLM);
  // buang deteksi ganda: kotak yang sebagian besar menumpuk wajah lain yang lebih yakin
  const res = raw.slice().sort((a, b) => b.detection.score - a.detection.score).filter((r, i, arr) => {
    const A = r.detection.box;
    return !arr.slice(0, i).some(q => { const B = q.detection.box, ix = Math.max(0, Math.min(A.right, B.right) - Math.max(A.left, B.left)), iy = Math.max(0, Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top));
      return ix * iy / Math.min(A.area, B.area) > .35; });
  });
  return res.map(r => summarize(r.landmarks, W, H));
}
/* haluskan gerakan antara deteksi */
function smooth(prev, next, k) {
  if (!prev || !prev.length) return next;
  return next.map(f => {
    let best = null, bd = 1e9;
    prev.forEach(o => { const d = Math.hypot(o.bridge.x - f.bridge.x, o.bridge.y - f.bridge.y); if (d < bd) { bd = d; best = o; } });
    if (!best || bd > .15) return f;
    const out = {};
    for (const key in f) out[key] = { x: best[key].x + (f[key].x - best[key].x) * k, y: best[key].y + (f[key].y - best[key].y) * k };
    return out;
  });
}

/* ---------- gambar stiker ---------- */
function rr(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
function heart(x, cx, cy, s) { x.beginPath(); x.moveTo(cx, cy + s * .35); x.bezierCurveTo(cx - s * .75, cy - s * .15, cx - s * .45, cy - s * .85, cx, cy - s * .4); x.bezierCurveTo(cx + s * .45, cy - s * .85, cx + s * .75, cy - s * .15, cx, cy + s * .35); }
function spark(x, cx, cy, r) { x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill(); }

function drawOne(x, f, id, W, H) {
  const P = q => ({ x: q.x * W, y: q.y * H });
  const e1 = P(f.e1), e2 = P(f.e2), b1 = P(f.b1), b2 = P(f.b2), nose = P(f.nose), lip = P(f.lipTop), chin = P(f.chin), j1 = P(f.j1), j2 = P(f.j2);
  const u = Math.hypot(e2.x - e1.x, e2.y - e1.y); if (u < 6) return;
  let ang = Math.atan2(e2.y - e1.y, e2.x - e1.x);
  const ec = { x: (e1.x + e2.x) / 2, y: (e1.y + e2.y) / 2 }, bc = { x: (b1.x + b2.x) / 2, y: (b1.y + b2.y) / 2 };
  const faceH = Math.hypot(chin.x - bc.x, chin.y - bc.y);
  const up = { x: Math.sin(ang), y: -Math.cos(ang) };            // arah "ke atas" kepala
  const top = { x: bc.x + up.x * faceH * .62, y: bc.y + up.y * faceH * .62 };
  const at = (c, fn) => { x.save(); x.translate(c.x, c.y); x.rotate(ang); fn(); x.restore(); };
  x.save(); x.lineJoin = 'round'; x.lineCap = 'round';

  if (id === 'kacamata') at(ec, () => {
    const w = u * .9, h = u * .6;
    x.lineWidth = u * .07; x.strokeStyle = '#111';
    x.beginPath(); x.moveTo(-u * .5 - w / 2, -h * .2); x.lineTo(-u * 1.08, -h * .32); x.moveTo(u * .5 + w / 2, -h * .2); x.lineTo(u * 1.08, -h * .32); x.stroke();
    [-1, 1].forEach(s => {
      const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#2a2f3a'); g.addColorStop(1, '#05060a');
      rr(x, s * u * .5 - w / 2, -h / 2, w, h, h * .35); x.fillStyle = g; x.fill(); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(s * u * .5 - w * .18, -h * .15, w * .14, h * .08, -.5, 0, 7); x.fill();
    });
    x.beginPath(); x.moveTo(-u * .08, -h * .25); x.quadraticCurveTo(0, -h * .45, u * .08, -h * .25); x.stroke();
  });

  if (id === 'hati') at(ec, () => {
    const s = u * .95;
    x.lineWidth = u * .06; x.strokeStyle = '#b3123c';
    [-1, 1].forEach(sg => {
      heart(x, sg * u * .5, s * .1, s);
      const g = x.createLinearGradient(0, -s / 2, 0, s / 2); g.addColorStop(0, 'rgba(255,90,140,.92)'); g.addColorStop(1, 'rgba(220,20,80,.92)');
      x.fillStyle = g; x.fill(); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(sg * u * .5 - s * .18, -s * .1, s * .09, s * .05, -.6, 0, 7); x.fill();
    });
    x.beginPath(); x.moveTo(-u * .1, -s * .05); x.lineTo(u * .1, -s * .05); x.stroke();
  });

  if (id === 'pesta') at(top, () => {
    x.rotate(-.18);
    const bw = u * 1.5, hh = u * 2.0;
    x.save(); x.beginPath(); x.moveTo(-bw / 2, 0); x.lineTo(0, -hh); x.lineTo(bw / 2, 0); x.closePath(); x.clip();
    x.fillStyle = '#4d96ff'; x.fillRect(-bw, -hh, bw * 2, hh);
    const C = ['#ffc93c', '#ff6b6b', '#5ec27a'];
    for (let i = 0; i < 7; i++) { x.fillStyle = C[i % 3]; x.save(); x.translate(0, -hh * (i / 7)); x.rotate(-.35); x.fillRect(-bw, -u * .06, bw * 2, u * .12); x.restore(); }
    x.restore();
    x.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(-bw / 2 + bw * i / 8, 0, u * .09, 0, 7); x.fill(); }
    x.fillStyle = '#ff6b8b'; x.beginPath(); x.arc(0, -hh, u * .17, 0, 7); x.fill();
  });

  if (id === 'mahkota') at(top, () => {
    const w = u * 1.7, h = u * .75, y0 = h * .25;
    const g = x.createLinearGradient(0, -h, 0, y0); g.addColorStop(0, '#fff1a8'); g.addColorStop(.5, '#f2c14e'); g.addColorStop(1, '#b8860b');
    x.beginPath(); x.moveTo(-w / 2, y0); x.lineTo(-w / 2, -h * .35); x.lineTo(-w * .3, -h * .05); x.lineTo(-w * .17, -h); x.lineTo(0, -h * .2); x.lineTo(w * .17, -h); x.lineTo(w * .3, -h * .05); x.lineTo(w / 2, -h * .35); x.lineTo(w / 2, y0); x.closePath();
    x.fillStyle = g; x.fill(); x.lineWidth = u * .035; x.strokeStyle = '#8a6200'; x.stroke();
    [['#e63946', 0], ['#2a9df4', -w * .3], ['#2a9df4', w * .3]].forEach(([c, px]) => { x.fillStyle = c; x.beginPath(); x.arc(px, y0 - h * .22, u * .09, 0, 7); x.fill(); });
    x.fillStyle = '#fff'; [-w * .17, w * .17].forEach(px => { x.beginPath(); x.arc(px, -h, u * .07, 0, 7); x.fill(); });
  });

  if (id === 'kelinci') at(top, () => {
    [-1, 1].forEach(s => {
      x.save(); x.translate(s * u * .45, u * .15); x.rotate(s * .22);
      x.fillStyle = '#fff'; x.strokeStyle = '#e8d6d6'; x.lineWidth = u * .04;
      x.beginPath(); x.ellipse(0, -u * .85, u * .3, u * .9, 0, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#ffb3c6'; x.beginPath(); x.ellipse(0, -u * .82, u * .15, u * .68, 0, 0, 7); x.fill();
      x.restore();
    });
  });

  if (id === 'kumis') {
    const c = { x: nose.x + (lip.x - nose.x) * .55, y: nose.y + (lip.y - nose.y) * .55 };
    at(c, () => {
      x.fillStyle = '#2b1a10';
      [-1, 1].forEach(s => {
        x.save(); x.scale(s, 1); x.beginPath();
        x.moveTo(0, -u * .05);
        x.bezierCurveTo(u * .2, -u * .22, u * .45, -u * .18, u * .58, -u * .02);
        x.bezierCurveTo(u * .66, u * .08, u * .74, u * .02, u * .76, -u * .1);
        x.bezierCurveTo(u * .8, u * .1, u * .62, u * .2, u * .48, u * .1);
        x.bezierCurveTo(u * .32, u * .02, u * .16, u * .1, 0, u * .08);
        x.closePath(); x.fill(); x.restore();
      });
    });
  }

  if (id === 'merona') {
    const side = (eye, jaw) => ({ x: eye.x + (jaw.x - eye.x) * .45 + (nose.x - eye.x) * .05, y: eye.y + (jaw.y - eye.y) * .45 + u * .12 });
    [side(e1, j1), side(e2, j2)].forEach(c => at(c, () => {
      const g = x.createRadialGradient(0, 0, 0, 0, 0, u * .32); g.addColorStop(0, 'rgba(255,100,140,.55)'); g.addColorStop(1, 'rgba(255,100,140,0)');
      x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, u * .34, u * .22, 0, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.85)'; [[-.12, -.04, .035], [.06, .05, .025], [.14, -.06, .02]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a * u, b * u, r * u, 0, 7); x.fill(); });
    }));
    at(top, () => {
      x.fillStyle = '#ff6b8b'; heart(x, -u * .8, u * .25, u * .32); x.fill(); heart(x, u * .85, u * .05, u * .24); x.fill();
      x.fillStyle = '#ffd166'; spark(x, u * .6, -u * .25, u * .16); spark(x, -u * .55, -u * .2, u * .11);
    });
  }
  x.restore();
}
function draw(x, faces, id, W, H) {
  if (!faces || !faces.length || !id || id === 'none') return;
  faces.forEach(f => drawOne(x, f, id, W, H));
}

window.STICKERS = { LIST, load, detect, draw, smooth, get state() { return state; } };
})();
