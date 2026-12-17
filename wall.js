/* Photobooth Keluarga — Dinding Foto 3D untuk TV / proyektor
 * PBWall.open({ title, files: () => [{id,...}], thumb: (id, size) => url, qrUrl, onClose })
 * PBWall.push(file)  : foto baru "terbang masuk" lalu bergabung ke dinding
 */
(function () {
  'use strict';
  let root = null, raf = 0, rows = [], opts = null, queue = [], flying = false, t0 = 0;
  const ROWS = 3, PER = 12;

  function css() {
    if (document.getElementById('wallCss')) return;
    const s = document.createElement('style'); s.id = 'wallCss';
    s.textContent = `
    #wall{position:fixed;inset:0;z-index:9999;overflow:hidden;background:#0b0714;color:#fff;font-family:Inter,system-ui,sans-serif}
    #wall .aur{position:absolute;inset:-20%;filter:blur(60px);opacity:.75;
      background:radial-gradient(35% 40% at 20% 30%,#ff7a4a66,transparent 70%),radial-gradient(40% 45% at 80% 25%,#8b5cf677,transparent 70%),
      radial-gradient(45% 45% at 55% 90%,#f0a53a55,transparent 70%),radial-gradient(35% 35% at 10% 90%,#2dd4bf44,transparent 70%);animation:wAur 16s ease-in-out infinite alternate}
    @keyframes wAur{to{transform:translate(4%,-3%) scale(1.1) rotate(4deg)}}
    #wall .dots{position:absolute;inset:0;background-image:radial-gradient(circle,rgba(255,255,255,.5) 1px,transparent 1.6px);background-size:46px 46px;opacity:.08}
    #wall .stage{position:absolute;inset:0;perspective:1500px;perspective-origin:50% 42%}
    #wall .world{position:absolute;left:50%;top:50%;transform-style:preserve-3d}
    #wall .row{position:absolute;left:0;top:0;transform-style:preserve-3d}
    #wall .card{position:absolute;left:0;top:0;transform-style:preserve-3d;border-radius:14px;padding:8px;background:#fff;
      box-shadow:0 20px 50px rgba(0,0,0,.45);will-change:transform,opacity}
    #wall .card img{display:block;width:100%;height:100%;object-fit:cover;border-radius:8px;background:#ddd}
    #wall .hd{position:absolute;top:4vh;left:0;right:0;text-align:center;pointer-events:none;z-index:3}
    #wall .hd small{display:block;font:700 clamp(12px,1.1vw,18px)/1 Inter,sans-serif;letter-spacing:.35em;color:#ffd27a;margin-bottom:1.2vh}
    #wall .hd b{font:600 clamp(28px,4.2vw,72px)/1.05 Fraunces,Georgia,serif;text-shadow:0 6px 30px rgba(0,0,0,.5)}
    #wall .qr{position:absolute;left:3vw;bottom:4vh;display:flex;align-items:center;gap:16px;z-index:3;padding:14px 20px 14px 14px;border-radius:22px;
      background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.06));-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.25)}
    #wall .qr .q{background:#fff;padding:8px;border-radius:12px}#wall .qr .q img{display:block;width:clamp(84px,8vw,140px);height:auto;image-rendering:pixelated}
    #wall .qr p{flex:0 0 auto;width:clamp(170px,15vw,270px);margin:0;font:600 clamp(13px,1.2vw,20px)/1.35 Inter,sans-serif}#wall .qr p span{display:block;font-weight:400;opacity:.75;font-size:.8em}
    #wall .live{position:absolute;right:3vw;bottom:4vh;z-index:3;font:600 clamp(13px,1.1vw,18px) Inter,sans-serif;padding:12px 18px;border-radius:999px;
      background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);display:flex;gap:10px;align-items:center}
    #wall .live i{width:10px;height:10px;border-radius:50%;background:#ff4d6d;box-shadow:0 0 0 0 #ff4d6d;animation:wPulse 1.6s infinite}
    @keyframes wPulse{70%{box-shadow:0 0 0 12px rgba(255,77,109,0)}100%{box-shadow:0 0 0 0 rgba(255,77,109,0)}}
    #wall .x{position:absolute;top:2.4vh;right:2vw;z-index:4;width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.3);color:#fff;font-size:26px;cursor:pointer;opacity:.5}
    #wall .x:hover{opacity:1}
    #wall .fly{position:absolute;left:50%;top:52%;z-index:5;padding:14px;background:#fff;border-radius:22px;transform:translate(-50%,-50%);
      box-shadow:0 0 0 2px rgba(255,210,122,.8),0 0 80px rgba(255,190,90,.65),0 40px 90px rgba(0,0,0,.6)}
    #wall .fly img{display:block;max-width:56vw;max-height:58vh;border-radius:12px}
    #wall .fly .tag{position:absolute;left:50%;top:-22px;transform:translateX(-50%);white-space:nowrap;background:linear-gradient(180deg,#ffd27a,#f0a53a);color:#3a2200;
      font:800 clamp(13px,1.2vw,20px) Inter,sans-serif;letter-spacing:.12em;padding:9px 18px;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
    #wall .fly.in{animation:wIn 1.1s cubic-bezier(.2,.9,.25,1.15) both}
    #wall .fly.out{animation:wOut .9s cubic-bezier(.6,0,.8,.4) both}
    @keyframes wIn{from{opacity:0;transform:translate(-50%,-50%) perspective(1200px) translateZ(-1800px) rotateY(-50deg) rotateZ(-8deg)}to{opacity:1;transform:translate(-50%,-50%)}}
    @keyframes wOut{to{opacity:0;transform:translate(-50%,-40%) perspective(1200px) translateZ(-1400px) rotateY(40deg)}}
    #wall .flash{position:absolute;inset:0;background:#fff;opacity:0;z-index:4;pointer-events:none}
    #wall .flash.go{animation:wFlash .7s ease-out}@keyframes wFlash{0%{opacity:.7}100%{opacity:0}}`;
    document.head.appendChild(s);
  }

  function dims() {
    const vw = innerWidth, vh = innerHeight, ch = Math.min(vh * .2, vw * .14), cw = ch * .8;
    return { cw, ch, R: Math.max(vw * .42, cw * PER / 6.0), gap: ch * 1.2 };
  }
  function build() {
    const world = root.querySelector('.world'); world.innerHTML = ''; rows = [];
    const list = opts.files().slice(0, ROWS * PER), D = dims();
    if (!list.length) return;
    for (let r = 0; r < ROWS; r++) {
      const row = document.createElement('div'); row.className = 'row'; world.appendChild(row);
      const cards = [];
      for (let i = 0; i < PER; i++) {
        const f = list[(r * PER + i) % list.length], c = document.createElement('div'); c.className = 'card';
        c.style.width = D.cw + 'px'; c.style.height = D.ch + 'px'; c.style.marginLeft = -D.cw / 2 + 'px'; c.style.marginTop = -D.ch / 2 + 'px';
        c.innerHTML = `<img alt="" loading="eager" src="${opts.thumb(f.id, 600)}">`; c.dataset.id = f.id;
        row.appendChild(c); cards.push(c);
      }
      rows.push({ el: row, cards, y: (r - (ROWS - 1) / 2) * D.gap, speed: (r % 2 ? -1 : 1) * (0.045 + r * 0.012), off: r * 0.37 });
    }
  }
  function tick(now) {
    const t = (now - t0) / 1000, D = dims();
    const tilt = Math.sin(t * .12) * 4;
    root.querySelector('.world').style.transform = `translateZ(${-D.R * .55}px) rotateX(${-6 + tilt * .4}deg)`;
    rows.forEach(rw => {
      const base = t * rw.speed + rw.off, n = rw.cards.length;
      rw.cards.forEach((c, i) => {
        const a = base + i * Math.PI * 2 / n, z = Math.cos(a), x = Math.sin(a);
        c.style.transform = `translate3d(${x * D.R}px,${rw.y + Math.sin(t * .6 + i) * 6}px,${z * D.R}px) rotateY(${a * 180 / Math.PI}deg)`;
        const k = (z + 1) / 2; c.style.opacity = (.18 + .82 * k).toFixed(3); c.style.filter = `brightness(${(.45 + .55 * k).toFixed(3)})`;
        c.style.zIndex = Math.round(k * 100);
      });
    });
    raf = requestAnimationFrame(tick);
  }
  function nextFly() {
    if (flying || !queue.length || !root) return;
    flying = true; const f = queue.shift();
    const fl = document.createElement('div'); fl.className = 'fly in';
    fl.innerHTML = `<div class="tag">✨ FOTO BARU</div><img alt="" src="${opts.thumb(f.id, 1400)}">`;
    root.appendChild(fl); const fx = root.querySelector('.flash'); fx.classList.remove('go'); void fx.offsetWidth; fx.classList.add('go');
    setTimeout(() => { fl.classList.remove('in'); fl.classList.add('out'); }, 4200);
    setTimeout(() => {
      fl.remove(); flying = false;
      const rw = rows[0]; if (rw) {   // ganti kartu paling belakang dengan foto baru
        let far = 0, best = 2; rw.cards.forEach((c, i) => { const o = parseFloat(c.style.opacity || 1); if (o < best) { best = o; far = i; } });
        const c = rw.cards[far]; c.dataset.id = f.id; c.querySelector('img').src = opts.thumb(f.id, 600);
      } else build();
      nextFly();
    }, 5150);
  }

  window.PBWall = {
    open(o) {
      opts = o; css(); queue = [];
      root = document.createElement('div'); root.id = 'wall';
      root.innerHTML = `<div class="aur"></div><div class="dots"></div><div class="stage"><div class="world"></div></div><div class="flash"></div>
        <div class="hd"><small>GALERI LIVE</small><b></b></div>
        <div class="qr"><div class="q"></div><p>Scan untuk lihat & kasih ❤<span>Foto baru muncul otomatis</span></p></div>
        <div class="live"><i></i><span class="n"></span></div><button class="x" aria-label="Tutup">&times;</button>`;
      root.querySelector('.hd b').textContent = o.title || 'Photobooth Keluarga';
      if (o.qrUrl && window.qrcode) { const q = qrcode(0, 'M'); q.addData(o.qrUrl); q.make(); root.querySelector('.q').innerHTML = q.createImgTag(5, 0); }
      else root.querySelector('.qr').style.display = 'none';
      document.body.appendChild(root);
      root.querySelector('.x').onclick = () => PBWall.close();
      document.addEventListener('keydown', esc);
      addEventListener('resize', build);
      build(); PBWall.count(); t0 = performance.now(); raf = requestAnimationFrame(tick);
      document.documentElement.requestFullscreen?.().catch(() => {});
    },
    push(f) { if (!root) return; if (!rows.length) build(); queue.push(f); PBWall.count(); nextFly(); },
    count() { if (!root) return; const n = opts.files().length; root.querySelector('.live .n').textContent = `LIVE · ${n} foto`; },
    close() {
      if (!root) return; cancelAnimationFrame(raf); root.remove(); root = null; rows = []; queue = []; flying = false;
      document.removeEventListener('keydown', esc); removeEventListener('resize', build);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      opts && opts.onClose && opts.onClose();
    },
    isOpen: () => !!root,
  };
  function esc(e) { if (e.key === 'Escape') PBWall.close(); }
})();
