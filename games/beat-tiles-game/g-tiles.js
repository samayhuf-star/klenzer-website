(function () {
  var wrap = G.$('#bw'), cv = G.$('#cv'), ctx = cv.getContext('2d');
  var ov = G.$('#ov'), ovt = G.$('#ovt'), ovp = G.$('#ovp'), ovb = G.$('#ovb'), scoreEl = G.$('#score'), bestEl = G.$('#best');
  var W = 320, H = 480, COLS = 4, CW = W / COLS, TH = 120;
  var rows, score, speed, running, state = 'idle', last = 0, raf = 0, best = G.get('tiles.best', 0), bad = null, flashes = [], prevCol = -1;
  bestEl.textContent = best;

  function fit() {
    var cw = wrap.parentNode.clientWidth, maxH = Math.max(340, window.innerHeight - 240);
    var w = Math.max(240, Math.min(cw, 380, maxH / 1.5)), dpr = window.devicePixelRatio || 1;
    cv.style.width = w + 'px'; cv.style.height = (w * H / W) + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr);
    ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    wrap.style.width = w + 'px'; wrap.style.margin = '0 auto'; draw();
  }
  function pick() { var c; do { c = Math.floor(Math.random() * COLS); } while (c === prevCol && Math.random() < 0.6); prevCol = c; return c; }
  function reset() {
    rows = []; score = 0; speed = 210; running = false; bad = null; flashes = []; prevCol = -1; scoreEl.textContent = 0;
    for (var y = H - TH; y > -TH; y -= TH) rows.push({ y: y, col: pick(), done: false });
  }
  function begin() { reset(); state = 'play'; ov.classList.remove('show'); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function lowest() { for (var i = 0; i < rows.length; i++) if (!rows[i].done) return rows[i]; return null; }
  function fail(row, col) {
    if (state !== 'play') return; state = 'over'; bad = { row: row, col: col, t: 0 };
    try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
    if (score > best) { best = score; G.set('tiles.best', best); bestEl.textContent = best; }
    setTimeout(function () {
      ovt.textContent = 'Missed!'; ovp.textContent = 'You hit ' + score + ' tile' + (score === 1 ? '' : 's') + (score && score >= best ? ' - new best!' : '. Best ' + best + '.'); ovb.textContent = 'Play again'; ov.classList.add('show');
    }, 650);
  }
  function tapAt(px, py) {
    if (state !== 'play') return;
    var col = Math.max(0, Math.min(COLS - 1, Math.floor(px / CW))), row = null;
    for (var i = 0; i < rows.length; i++) if (py >= rows[i].y && py < rows[i].y + TH) { row = rows[i]; break; }
    if (!row) return;
    if (row.done) return;
    var low = lowest();
    if (row === low && row.col === col) {
      row.done = true; score++; scoreEl.textContent = score; running = true; flashes.push({ x: col * CW, y: row.y, a: 1 });
      speed = Math.min(210 + score * 4.2, 540);
      try { navigator.vibrate && navigator.vibrate(5); } catch (e) {}
    } else fail(row, col);
  }
  function loop(now) {
    var dt = Math.min(0.04, (now - last) / 1000); last = now;
    if (state === 'play' && running) {
      rows.forEach(function (r) { r.y += speed * dt; });
      var low = lowest(); if (low && low.y + TH > H + 6) { fail(low, low.col); }
      while (rows.length && rows[0].y > H + 4) rows.shift();
      var top = rows[rows.length - 1]; while (top.y > -TH) { rows.push({ y: top.y - TH, col: pick(), done: false }); top = rows[rows.length - 1]; }
    }
    flashes.forEach(function (f) { f.a -= dt * 4; }); flashes = flashes.filter(function (f) { return f.a > 0; });
    if (bad) bad.t += dt;
    draw();
    if (state === 'play' || (state === 'over' && bad && bad.t < 1)) raf = requestAnimationFrame(loop);
  }
  function draw() {
    ctx.fillStyle = '#eef1ff'; ctx.fillRect(0, 0, W, H);
    (rows || []).forEach(function (r) {
      if (r.y > H || r.y + TH < 0) return;
      ctx.fillStyle = r.done ? '#c9d2f5' : '#141a37'; ctx.fillRect(r.col * CW + 2, r.y + 2, CW - 4, TH - 4);
      if (!r.done) { ctx.fillStyle = 'rgba(124,92,255,.35)'; ctx.fillRect(r.col * CW + 2, r.y + 2, CW - 4, 10); }
      if (!running && !r.done && r === lowest()) { ctx.fillStyle = '#fff'; ctx.font = '800 22px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('TAP', r.col * CW + CW / 2, r.y + TH / 2 + 8); }
    });
    ctx.strokeStyle = 'rgba(20,26,55,.14)'; ctx.lineWidth = 1;
    for (var c = 1; c < COLS; c++) { ctx.beginPath(); ctx.moveTo(c * CW, 0); ctx.lineTo(c * CW, H); ctx.stroke(); }
    flashes.forEach(function (f) { ctx.fillStyle = 'rgba(124,92,255,' + (f.a * 0.5) + ')'; ctx.fillRect(f.x, f.y, CW, TH); });
    if (bad) { var on = Math.floor(bad.t * 8) % 2 === 0; ctx.fillStyle = on ? '#fb7185' : '#fecdd3'; ctx.fillRect(bad.col * CW + 2, bad.row.y + 2, CW - 4, TH - 4); }
  }
  wrap.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.overlay.show')) return; e.preventDefault();
    var r = cv.getBoundingClientRect(); tapAt((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height);
  });
  var keys = { d: 0, f: 1, j: 2, k: 3, a: 0, s: 1, l: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if ((state === 'idle' || (state === 'over' && ov.classList.contains('show'))) && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); return begin(); }
    if (keys[k] == null || state !== 'play') return; e.preventDefault();
    var low = lowest(); if (!low) return;
    tapAt(keys[k] * CW + CW / 2, low.y + TH / 2);
  });
  ovb.addEventListener('click', begin);
  window.addEventListener('resize', fit);
  reset(); fit();
  ovt.textContent = 'Beat Tiles'; ovp.textContent = 'Tap the dark tiles as they fall. Never tap a white tile and never let one slip past.'; ovb.textContent = 'Play'; ov.classList.add('show');

  window.__kzReward = { can: function () { return state === 'over'; }, apply: function () {
    if (state !== 'over') return false;
    if (bad && bad.row) { bad.row.done = true; }
    bad = null; rows = rows.filter(function (r) { return r.y < H + 4; });
    var top = rows[rows.length - 1]; while (top && top.y > -TH) { rows.push({ y: top.y - TH, col: pick(), done: false }); top = rows[rows.length - 1]; }
    state = 'play'; running = true; ov.classList.remove('show'); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); return true; } };
})();
