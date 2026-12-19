(function () {
  var wrap = G.$('#bw'), cv = G.$('#cv'), ctx = cv.getContext('2d');
  var ov = G.$('#ov'), ovt = G.$('#ovt'), ovp = G.$('#ovp'), ovb = G.$('#ovb'), scoreEl = G.$('#score'), bestEl = G.$('#best');
  var W = 320, H = 480, GROUND = 62, R = 14, BX = 92, GAP = 148, PW = 58, SPACING = 200;
  var GRAV = 1500, JUMP = -410;
  var bird, pipes, score, speed, t, state = 'idle', last = 0, raf = 0, best = G.get('flap.best', 0), groundX = 0, clouds = [], shake = 0;
  bestEl.textContent = best;
  for (var i = 0; i < 5; i++) clouds.push({ x: Math.random() * W, y: 40 + Math.random() * 200, s: 0.6 + Math.random() * 0.8 });

  function fit() {
    var cw = wrap.parentNode.clientWidth, maxH = Math.max(340, window.innerHeight - 240);
    var w = Math.max(240, Math.min(cw, 380, maxH / 1.5)), dpr = window.devicePixelRatio || 1;
    cv.style.width = w + 'px'; cv.style.height = (w * H / W) + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr);
    ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    wrap.style.width = w + 'px'; wrap.style.margin = '0 auto'; draw();
  }
  function reset() { bird = { y: H / 2 - 30, vy: 0, rot: 0 }; pipes = []; score = 0; speed = 125; t = 0; scoreEl.textContent = 0; addPipe(W + 120); }
  function addPipe(x) {
    var lo = 90, hi = H - GROUND - GAP - 70, top = lo + Math.random() * (hi - lo);
    pipes.push({ x: x, top: top, passed: false });
  }
  function begin() { reset(); state = 'ready'; ov.classList.remove('show'); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function flap() {
    if (state === 'ready') state = 'play';
    if (state !== 'play') return;
    bird.vy = JUMP;
    try { navigator.vibrate && navigator.vibrate(6); } catch (e) {}
  }
  function hit() {
    if (state !== 'play') return; state = 'dead'; shake = 0.3;
    if (score > best) { best = score; G.set('flap.best', best); bestEl.textContent = best; }
    setTimeout(function () {
      ovt.textContent = 'Game over'; ovp.textContent = 'Score ' + score + (score && score >= best ? ' - new best!' : '. Best ' + best + '.'); ovb.textContent = 'Play again'; ov.classList.add('show');
    }, 700);
  }
  function circleRect(cx, cy, r, rx, ry, rw, rh) {
    var nx = Math.max(rx, Math.min(cx, rx + rw)), ny = Math.max(ry, Math.min(cy, ry + rh)), dx = cx - nx, dy = cy - ny;
    return dx * dx + dy * dy < r * r;
  }
  function loop(now) {
    var dt = Math.min(0.033, (now - last) / 1000); last = now; t += dt;
    clouds.forEach(function (c) { c.x -= 8 * c.s * dt; if (c.x < -60) { c.x = W + 40; c.y = 40 + Math.random() * 200; } });
    if (state === 'ready') { bird.y = H / 2 - 30 + Math.sin(t * 5) * 7; bird.rot = 0; groundX = (groundX - speed * dt) % 24; }
    if (state === 'play') {
      speed = 125 + Math.min(score * 2.2, 70);
      bird.vy += GRAV * dt; bird.y += bird.vy * dt; bird.rot = Math.max(-0.45, Math.min(1.2, bird.vy / 520));
      groundX = (groundX - speed * dt) % 24;
      pipes.forEach(function (p) { p.x -= speed * dt; });
      if (pipes[pipes.length - 1].x < W - SPACING + 10) addPipe(W + 30);
      pipes = pipes.filter(function (p) { return p.x > -PW - 10; });
      if (bird.y < R) { bird.y = R; if (bird.vy < 0) bird.vy = 0; }
      pipes.forEach(function (p) {
        if (!p.passed && p.x + PW < BX - R) { p.passed = true; score++; scoreEl.textContent = score; }
        if (circleRect(BX, bird.y, R - 2, p.x, 0, PW, p.top) || circleRect(BX, bird.y, R - 2, p.x, p.top + GAP, PW, H)) hit();
      });
      if (bird.y + R >= H - GROUND) { bird.y = H - GROUND - R; hit(); }
    } else if (state === 'dead') {
      bird.vy += GRAV * dt; bird.y = Math.min(H - GROUND - R, bird.y + bird.vy * dt); bird.rot = Math.min(1.5, bird.rot + dt * 4);
    }
    shake = Math.max(0, shake - dt);
    draw();
    if (state !== 'idle') raf = requestAnimationFrame(loop);
  }
  function pipe(x, y, w, h, capTop) {
    ctx.fillStyle = '#22b573'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(x + 6, y, 8, h);
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(x + w - 10, y, 10, h);
    var cy = capTop ? y : y + h - 22; ctx.fillStyle = '#34d399'; ctx.fillRect(x - 5, cy, w + 10, 22);
    ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(x - 5, cy + 18, w + 10, 4);
  }
  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - .5) * 8 * (shake / .3), (Math.random() - .5) * 8 * (shake / .3));
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#38bdf8'); g.addColorStop(1, '#bae6fd'); ctx.fillStyle = g; ctx.fillRect(-10, -10, W + 20, H + 20);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    (clouds || []).forEach(function (c) { var r = 16 * c.s; ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.arc(c.x + r, c.y + 4, r * .8, 0, 7); ctx.arc(c.x - r, c.y + 5, r * .7, 0, 7); ctx.fill(); });
    (pipes || []).forEach(function (p) { pipe(p.x, -4, PW, p.top + 4, false); pipe(p.x, p.top + GAP, PW, H - GROUND - p.top - GAP, true); });
    ctx.fillStyle = '#d6b27a'; ctx.fillRect(-10, H - GROUND, W + 20, GROUND + 10);
    ctx.fillStyle = '#84cc16'; ctx.fillRect(-10, H - GROUND, W + 20, 12);
    ctx.fillStyle = '#65a30d'; for (var x = groundX - 24; x < W + 24; x += 24) { ctx.beginPath(); ctx.moveTo(x, H - GROUND); ctx.lineTo(x + 12, H - GROUND + 12); ctx.lineTo(x + 24, H - GROUND); ctx.fill(); }
    if (bird) {
      ctx.save(); ctx.translate(BX, bird.y); ctx.rotate(bird.rot);
      ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.ellipse(-4, 3, 7, 5, -0.4 + Math.sin(t * 20) * (state === 'play' ? .35 : 0), 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(5, -4, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(7, -4, 2.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(21, 3); ctx.lineTo(10, 7); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    if (state === 'ready') { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.font = '800 20px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Tap to flap', W / 2, 150); }
    if (state === 'play' || state === 'dead') { ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 5; ctx.font = '800 44px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.strokeText(score, W / 2, 70); ctx.fillText(score, W / 2, 70); }
  }
  wrap.addEventListener('pointerdown', function (e) { if (e.target.closest('.overlay.show')) return; e.preventDefault(); flap(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { if (e.target.tagName === 'BUTTON' && e.key === ' ') return; e.preventDefault(); if (state === 'idle') begin(); else flap(); }
  });
  ovb.addEventListener('click', begin);
  window.addEventListener('resize', fit);
  reset(); fit();
  ovt.textContent = 'Flap Hop'; ovp.textContent = 'Tap to flap and glide through the gaps. Do not touch the pillars.'; ovb.textContent = 'Play'; ov.classList.add('show');

  window.__kzReward = { can: function () { return state === 'dead'; }, apply: function () {
    if (state !== 'dead') return false;
    bird.y = H / 2 - 30; bird.vy = 0; bird.rot = 0; shake = 0;
    pipes = pipes.filter(function (p) { return p.x + PW < BX - 70 || p.x > BX + 170; });
    state = 'ready'; ov.classList.remove('show'); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); return true; } };
})();
