(function () {
  var wrap = G.$('#bw'), cv = G.$('#cv'), ctx = cv.getContext('2d');
  var ov = G.$('#ov'), ovt = G.$('#ovt'), ovp = G.$('#ovp'), ovb = G.$('#ovb'), scoreEl = G.$('#score'), bestEl = G.$('#best');
  var W = 300, H = 480, BH = 22, BASE_W = 200, BASE_Y = H - BH - 34;
  var stack, cur, dir, score, combo, camY, camT, pieces, floats, flash, state = 'idle', hue0, last = 0, raf = 0, best = G.get('stack.best', 0), scale = 1;
  bestEl.textContent = best;

  function fit() {
    var cw = wrap.parentNode.clientWidth, maxH = Math.max(320, window.innerHeight - 250);
    var w = Math.max(240, Math.min(cw, 380, maxH / 1.6)), dpr = window.devicePixelRatio || 1;
    scale = w / W; cv.style.width = w + 'px'; cv.style.height = (w * H / W) + 'px';
    cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr);
    ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    wrap.style.width = w + 'px'; wrap.style.margin = '0 auto';
    draw();
  }
  function color(h, l) { return 'hsl(' + (h % 360) + ',78%,' + (l || 58) + '%)'; }
  function reset() {
    hue0 = Math.floor(Math.random() * 360);
    stack = [{ x: (W - BASE_W) / 2, w: BASE_W, h: hue0 }]; score = 0; combo = 0; camY = 0; camT = 0; pieces = []; floats = []; flash = 0;
    scoreEl.textContent = 0; spawn();
  }
  function spawn() {
    var top = stack[stack.length - 1], n = stack.length;
    cur = { w: top.w, x: -top.w * 0.4, h: hue0 + n * 9, v: Math.min(150 + n * 6, 400), dir: 1 };
  }
  function begin() {
    reset(); state = 'play'; ov.classList.remove('show'); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function drop() {
    if (state !== 'play') return;
    var top = stack[stack.length - 1], l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w), ov_ = r - l;
    if (ov_ <= 0) { pieces.push({ x: cur.x, w: cur.w, y: BASE_Y - stack.length * BH, vy: 0, vx: 0, h: cur.h }); cur = null; return over(); }
    var placed;
    if (Math.abs(cur.x - top.x) <= 5) {
      combo++; placed = { x: top.x, w: top.w, h: cur.h }; flash = 1;
      if (combo >= 3 && placed.w < BASE_W) { var g = Math.min(8, BASE_W - placed.w); placed.x -= g / 2; placed.w += g; }
      floats = [{ t: combo > 1 ? 'PERFECT x' + combo : 'PERFECT', y: BASE_Y - stack.length * BH, a: 1 }];
      score += 2;
    } else {
      combo = 0; placed = { x: l, w: ov_, h: cur.h }; score += 1;
      var cutX = cur.x < top.x ? cur.x : r, cutW = cur.w - ov_;
      pieces.push({ x: cutX, w: cutW, y: BASE_Y - stack.length * BH, vy: 0, vx: cur.x < top.x ? -30 : 30, h: cur.h });
    }
    stack.push(placed); scoreEl.textContent = score;
    try { navigator.vibrate && navigator.vibrate(8); } catch (e) {}
    camT = Math.max(0, (stack.length - 1) * BH - 150);
    spawn();
  }
  function over() {
    state = 'over'; if (score > best) { best = score; G.set('stack.best', best); bestEl.textContent = best; }
    setTimeout(function () {
      ovt.textContent = 'Tower fell!'; ovp.textContent = 'Height ' + score + (score >= best && score > 0 ? ' - new best!' : '. Best ' + best + '.'); ovb.textContent = 'Play again'; ov.classList.add('show');
    }, 650);
  }
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (state === 'play' && cur) {
      cur.x += cur.dir * cur.v * dt;
      var lo = -30, hi = W - cur.w + 30;
      if (cur.x > hi) { cur.x = hi; cur.dir = -1; } else if (cur.x < lo) { cur.x = lo; cur.dir = 1; }
    }
    camY += (camT - camY) * Math.min(1, dt * 6);
    pieces.forEach(function (p) { p.vy += 1100 * dt; p.y += p.vy * dt; p.x += p.vx * dt; });
    pieces = pieces.filter(function (p) { return p.y - camY < H + 80; });
    floats.forEach(function (f) { f.y -= 40 * dt; f.a -= dt * 1.2; }); floats = floats.filter(function (f) { return f.a > 0; });
    flash = Math.max(0, flash - dt * 3);
    draw();
    if (state === 'play' || pieces.length || Math.abs(camT - camY) > 0.5 || floats.length) raf = requestAnimationFrame(loop);
  }
  function block(x, y, w, h, hue, a) {
    ctx.globalAlpha = a == null ? 1 : a;
    ctx.fillStyle = color(hue, 56); ctx.fillRect(x, y, w, BH - 1);
    ctx.fillStyle = color(hue, 70); ctx.fillRect(x, y, w, 5);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x, y + BH - 5, w, 4);
    ctx.globalAlpha = 1;
  }
  function draw() {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    var t = Math.min(1, (stack ? stack.length : 0) / 60);
    g.addColorStop(0, 'hsl(' + (235 - t * 40) + ',55%,' + (22 - t * 12) + '%)'); g.addColorStop(1, 'hsl(' + (255 - t * 30) + ',60%,' + (38 - t * 18) + '%)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (!stack) return;
    ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(0, BASE_Y + BH - camY, W, H);
    stack.forEach(function (b, i) { block(b.x, BASE_Y - i * BH + camY, b.w, BH, b.h); });
    if (flash > 0) { var tb = stack[stack.length - 1], ty = BASE_Y - (stack.length - 1) * BH + camY; ctx.strokeStyle = 'rgba(255,255,255,' + flash + ')'; ctx.lineWidth = 3; ctx.strokeRect(tb.x - 2 - (1 - flash) * 6, ty - 2 - (1 - flash) * 6, tb.w + 4 + (1 - flash) * 12, BH + 3 + (1 - flash) * 12); }
    if (state === 'play' && cur) block(cur.x, BASE_Y - stack.length * BH + camY, cur.w, BH, cur.h);
    pieces.forEach(function (p) { block(p.x, p.y + camY, p.w, BH, p.h, 0.9); });
    ctx.textAlign = 'center'; ctx.font = '800 15px system-ui,sans-serif';
    floats.forEach(function (f) { ctx.globalAlpha = Math.max(0, f.a); ctx.fillStyle = '#fff'; ctx.fillText(f.t, W / 2, f.y + camY - 8); }); ctx.globalAlpha = 1;
    if (state === 'play' && stack.length === 1) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '700 16px system-ui,sans-serif'; ctx.fillText('Tap to drop the block', W / 2, 70); }
  }
  wrap.addEventListener('pointerdown', function (e) { if (e.target.closest('.overlay.show')) return; if (state === 'play') { e.preventDefault(); drop(); } });
  document.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') { if (e.target.tagName === 'BUTTON') return; e.preventDefault(); if (state === 'play') drop(); else begin(); }
  });
  ovb.addEventListener('click', begin);
  window.addEventListener('resize', fit);
  reset(); fit();
  ovt.textContent = 'Stack Tower'; ovp.textContent = 'Tap to drop each block. Stack it high and keep the edges lined up.'; ovb.textContent = 'Play'; ov.classList.add('show');

  window.__kzReward = { can: function () { return state === 'over'; }, apply: function () {
    if (state !== 'over') return false;
    pieces = []; spawn(); state = 'play'; ov.classList.remove('show'); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); return true; } };
})();
