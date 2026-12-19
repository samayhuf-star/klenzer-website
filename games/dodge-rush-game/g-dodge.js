(function () {
  var wrap = G.$('#bw'), cv = G.$('#cv'), ctx = cv.getContext('2d');
  var ov = G.$('#ov'), ovt = G.$('#ovt'), ovp = G.$('#ovp'), ovb = G.$('#ovb'), scoreEl = G.$('#score'), bestEl = G.$('#best');
  var W = 320, H = 480, SY = H - 78, SR = 13;
  var ship, rocks, stars, parts, lives, time, stl, rl, sl, stars_n, score, state = 'idle', last = 0, raf = 0, best = G.get('dodge.best', 0), target = W / 2, keyDir = 0, hurt = 0, shake = 0, bg = [];
  bestEl.textContent = best;
  for (var i = 0; i < 40; i++) bg.push({ x: Math.random() * W, y: Math.random() * H, s: 0.4 + Math.random() * 1.2 });

  function fit() {
    var cw = wrap.parentNode.clientWidth, maxH = Math.max(340, window.innerHeight - 240);
    var w = Math.max(240, Math.min(cw, 380, maxH / 1.5)), dpr = window.devicePixelRatio || 1;
    cv.style.width = w + 'px'; cv.style.height = (w * H / W) + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr);
    ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    wrap.style.width = w + 'px'; wrap.style.margin = '0 auto'; draw();
  }
  function reset() { ship = { x: W / 2 }; target = W / 2; rocks = []; stars = []; parts = []; lives = 3; time = 0; rl = 0.6; sl = 2; stars_n = 0; score = 0; hurt = 0; shake = 0; scoreEl.textContent = 0; }
  function begin() { reset(); state = 'play'; ov.classList.remove('show'); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function spawnRock() {
    var r = 11 + Math.random() * 15, sp = 150 + Math.min(time * 6, 260) + Math.random() * 50;
    rocks.push({ x: r + Math.random() * (W - 2 * r), y: -r, r: r, vy: sp, vx: (Math.random() - .5) * 50, rot: Math.random() * 6, vr: (Math.random() - .5) * 3, seed: Math.random() * 1000 });
  }
  function burst(x, y, col, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, s = 40 + Math.random() * 140; parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5 + Math.random() * 0.4, col: col }); } }
  function over() {
    state = 'over'; shake = 0.4; burst(ship.x, SY, '#fbbf24', 26);
    if (score > best) { best = score; G.set('dodge.best', best); bestEl.textContent = best; }
    try { navigator.vibrate && navigator.vibrate(80); } catch (e) {}
    setTimeout(function () {
      ovt.textContent = 'Crashed!'; ovp.textContent = 'Score ' + score + (score && score >= best ? ' - new best!' : '. Best ' + best + '.'); ovb.textContent = 'Play again'; ov.classList.add('show');
    }, 800);
  }
  function loop(now) {
    var dt = Math.min(0.033, (now - last) / 1000); last = now;
    bg.forEach(function (b) { b.y += (60 + (state === 'play' ? Math.min(time * 4, 120) : 0)) * b.s * dt; if (b.y > H) { b.y = 0; b.x = Math.random() * W; } });
    if (state === 'play') {
      time += dt;
      if (keyDir) target = Math.max(SR, Math.min(W - SR, target + keyDir * 340 * dt));
      ship.x += (target - ship.x) * Math.min(1, dt * 16);
      rl -= dt; if (rl <= 0) { spawnRock(); rl = Math.max(0.24, 0.72 - time * 0.011) * (0.7 + Math.random() * 0.6); }
      sl -= dt; if (sl <= 0) { stars.push({ x: 16 + Math.random() * (W - 32), y: -12, vy: 130 + Math.min(time * 3, 90), t: 0 }); sl = 2 + Math.random() * 1.8; }
      hurt = Math.max(0, hurt - dt);
      rocks.forEach(function (r) {
        r.y += r.vy * dt; r.x += r.vx * dt; r.rot += r.vr * dt;
        if (r.x < r.r || r.x > W - r.r) r.vx = -r.vx;
        var dx = r.x - ship.x, dy = r.y - SY, rr = r.r * 0.85 + SR - 3;
        if (!hurt && dx * dx + dy * dy < rr * rr) {
          lives--; hurt = 1.3; shake = 0.25; burst(r.x, r.y, '#fb923c', 14); r.y = H + 100; try { navigator.vibrate && navigator.vibrate(40); } catch (e) {}
          if (lives <= 0) over();
        }
      });
      stars.forEach(function (s) {
        s.y += s.vy * dt; s.t += dt; var dx = s.x - ship.x, dy = s.y - SY;
        if (dx * dx + dy * dy < 24 * 24) { s.y = H + 100; stars_n++; burst(s.x, s.y > H ? SY : s.y, '#fde047', 10); }
      });
      rocks = rocks.filter(function (r) { return r.y < H + 60; }); stars = stars.filter(function (s) { return s.y < H + 40; });
      score = Math.floor(time * 10) + stars_n * 25; scoreEl.textContent = score;
    }
    parts.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }); parts = parts.filter(function (p) { return p.life > 0; });
    shake = Math.max(0, shake - dt);
    draw();
    if (state === 'play' || (state === 'over' && (parts.length || shake > 0))) raf = requestAnimationFrame(loop);
  }
  function star(x, y, r, rot) {
    ctx.beginPath(); for (var i = 0; i < 10; i++) { var a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
  }
  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - .5) * 8 * (shake / .4), (Math.random() - .5) * 8 * (shake / .4));
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1030'); g.addColorStop(1, '#2a1458'); ctx.fillStyle = g; ctx.fillRect(-10, -10, W + 20, H + 20);
    ctx.fillStyle = '#fff'; bg.forEach(function (b) { ctx.globalAlpha = 0.25 + b.s * 0.3; ctx.fillRect(b.x, b.y, b.s * 1.6, b.s * 1.6 + (state === 'play' ? 2 : 0)); }); ctx.globalAlpha = 1;
    (stars || []).forEach(function (s) { ctx.fillStyle = '#fde047'; star(s.x, s.y, 11, s.t * 2); });
    (rocks || []).forEach(function (r) {
      ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.rot); ctx.fillStyle = '#7c6f9c'; ctx.beginPath();
      for (var i = 0; i < 9; i++) { var a = i / 9 * 6.283, rr = r.r * (0.82 + 0.18 * Math.sin(r.seed + i * 2.3)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.arc(r.r * .25, r.r * .2, r.r * .28, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(-r.r * .3, -r.r * .25, r.r * .16, 0, 7); ctx.fill(); ctx.restore();
    });
    if (ship && state !== 'over') {
      if (!(hurt > 0 && Math.floor(hurt * 12) % 2)) {
        var fl = 8 + Math.random() * 8; ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.moveTo(ship.x - 6, SY + 12); ctx.lineTo(ship.x, SY + 12 + fl + 6); ctx.lineTo(ship.x + 6, SY + 12); ctx.fill();
        ctx.fillStyle = '#22d3ee'; ctx.beginPath(); ctx.moveTo(ship.x, SY - 18); ctx.lineTo(ship.x + 15, SY + 13); ctx.lineTo(ship.x, SY + 7); ctx.lineTo(ship.x - 15, SY + 13); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.arc(ship.x, SY - 2, 4.5, 0, 7); ctx.fill();
      }
    }
    parts.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.life * 1.6); ctx.fillStyle = p.col; ctx.fillRect(p.x - 2, p.y - 2, 4, 4); }); ctx.globalAlpha = 1;
    ctx.restore();
    ctx.font = '18px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fb7185';
    var h = ''; for (var i = 0; i < (lives || 0); i++) h += '♥ '; ctx.fillText(h, 10, 26);
    if (state === 'play' && time < 3) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = '700 16px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Drag left and right to steer', W / 2, H - 20); }
  }
  function moveTo(e) { var r = cv.getBoundingClientRect(); target = Math.max(SR, Math.min(W - SR, (e.clientX - r.left) * W / r.width)); }
  var dragging = false;
  wrap.addEventListener('pointerdown', function (e) { if (e.target.closest('.overlay.show')) return; dragging = true; try { wrap.setPointerCapture(e.pointerId); } catch (x) {} moveTo(e); e.preventDefault(); });
  wrap.addEventListener('pointermove', function (e) { if (dragging || e.pointerType === 'mouse' && state === 'play') moveTo(e); });
  ['pointerup', 'pointercancel'].forEach(function (n) { wrap.addEventListener(n, function () { dragging = false; }); });
  document.addEventListener('keydown', function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === 'ArrowLeft' || k === 'a') { keyDir = -1; e.preventDefault(); } else if (k === 'ArrowRight' || k === 'd') { keyDir = 1; e.preventDefault(); }
    else if ((e.key === ' ' || e.key === 'Enter') && state !== 'play' && e.target.tagName !== 'BUTTON' && (state === 'idle' || ov.classList.contains('show'))) { e.preventDefault(); begin(); }
  });
  document.addEventListener('keyup', function (e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if ((k === 'ArrowLeft' || k === 'a') && keyDir < 0) keyDir = 0; if ((k === 'ArrowRight' || k === 'd') && keyDir > 0) keyDir = 0; });
  ovb.addEventListener('click', begin);
  window.addEventListener('resize', fit);
  reset(); fit();
  ovt.textContent = 'Dodge Rush'; ovp.textContent = 'Drag to steer your ship. Dodge the rocks, grab the stars.'; ovb.textContent = 'Play'; ov.classList.add('show');

  window.__kzReward = { can: function () { return state === 'over'; }, apply: function () {
    if (state !== 'over') return false;
    lives = 1; hurt = 2; rocks = []; parts = []; state = 'play'; ov.classList.remove('show'); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); return true; } };
})();
