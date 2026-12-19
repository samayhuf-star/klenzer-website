(function () {
  var W = 10, H = 20, cv = G.$('#cv'), ctx = cv.getContext('2d'), nx = G.$('#next'), nctx = nx.getContext('2d'), hd = G.$('#hold'), hctx = hd.getContext('2d');
  var ov = G.$('#ov'), ovt = G.$('#ovt'), ovp = G.$('#ovp'), ovb = G.$('#ovb');
  var S = { score: G.$('#score'), level: G.$('#level'), lines: G.$('#lines'), best: G.$('#best') };
  var SHAPES = {
    I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], O: [[1, 1], [1, 1]], T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
    S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]]
  };
  var COL = { I: '#22d3ee', O: '#fbbf24', T: '#a78bfa', S: '#34d399', Z: '#fb7185', J: '#60a5fa', L: '#fb923c' };
  var cell, board, cur, bag = [], queue = [], holdP = null, canHold, score, lines, level, best = G.get('bd.best', 0);
  var running = false, paused = false, over = false, acc = 0, last = 0, flash = null, raf;

  function fit() {
    var avail = Math.min(G.$('#bw').parentNode.clientWidth - 150, 300); cell = Math.max(14, Math.floor(Math.min(avail, 300) / W));
    var dpr = window.devicePixelRatio || 1;
    [[cv, W * cell, H * cell], [nx, 4 * 22, 3 * 22 + 6], [hd, 4 * 22, 3 * 22 + 6]].forEach(function (a) {
      a[0].style.width = a[1] + 'px'; a[0].style.height = a[2] + 'px'; a[0].width = a[1] * dpr; a[0].height = a[2] * dpr;
      a[0].getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    G.$('#bw').style.width = W * cell + 'px'; drawAll();
  }
  function rot(m, dirn) {
    var n = m.length, r = []; for (var i = 0; i < n; i++) { r.push([]); for (var j = 0; j < n; j++) r[i].push(dirn > 0 ? m[n - 1 - j][i] : m[j][n - 1 - i]); } return r;
  }
  function refill() { var k = Object.keys(SHAPES); for (var i = k.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = k[i]; k[i] = k[j]; k[j] = t; } bag = bag.concat(k); }
  function nextType() { if (bag.length < 2) refill(); return bag.shift(); }
  function spawn(type) {
    type = type || queue.shift(); while (queue.length < 3) queue.push(nextType());
    var m = SHAPES[type].map(function (r) { return r.slice(); });
    cur = { t: type, m: m, x: Math.floor((W - m.length) / 2), y: type === 'I' ? -1 : 0 };
    if (hit(cur.m, cur.x, cur.y)) { gameOver(); return false; } return true;
  }
  function hit(m, x, y) {
    for (var r = 0; r < m.length; r++) for (var c = 0; c < m.length; c++) if (m[r][c]) {
      var bx = x + c, by = y + r; if (bx < 0 || bx >= W || by >= H) return true; if (by >= 0 && board[by][bx]) return true;
    } return false;
  }
  function move(dx, dy) { if (!hit(cur.m, cur.x + dx, cur.y + dy)) { cur.x += dx; cur.y += dy; return true; } return false; }
  function rotate(d) {
    if (cur.t === 'O') return; var m = rot(cur.m, d), kicks = [0, -1, 1, -2, 2];
    for (var i = 0; i < kicks.length; i++) { if (!hit(m, cur.x + kicks[i], cur.y)) { cur.m = m; cur.x += kicks[i]; return; } }
    if (!hit(m, cur.x, cur.y - 1)) { cur.m = m; cur.y--; }
  }
  function ghostY() { var y = cur.y; while (!hit(cur.m, cur.x, y + 1)) y++; return y; }
  function lock() {
    for (var r = 0; r < cur.m.length; r++) for (var c = 0; c < cur.m.length; c++) if (cur.m[r][c]) { var by = cur.y + r; if (by < 0) { gameOver(); return; } board[by][cur.x + c] = cur.t; }
    var full = []; for (var y = 0; y < H; y++) if (board[y].every(Boolean)) full.push(y);
    canHold = true;
    if (full.length) {
      var pts = [0, 100, 300, 500, 800][full.length] * level; score += pts; lines += full.length; level = Math.floor(lines / 10) + 1;
      flash = { rows: full, t: 0 };
    } else if (!spawn()) return;
    ui();
  }
  function afterFlash() {
    flash.rows.forEach(function (y) { board.splice(y, 1); board.unshift(new Array(W).fill(null)); });
    flash = null; spawn(); ui();
  }
  function gravityMs() { return Math.max(70, 800 * Math.pow(0.84, level - 1)); }
  function hard() { if (!running || flash) return; var y = ghostY(); score += (y - cur.y) * 2; cur.y = y; lock(); acc = 0; }
  function soft() { if (!running || flash) return; if (move(0, 1)) { score++; ui(); } else { lock(); } acc = 0; }
  function hold() {
    if (!running || flash || !canHold) return; var t = cur.t; canHold = false;
    if (holdP) { var h = holdP; holdP = t; spawn(h); } else { holdP = t; spawn(); } drawSide();
  }
  function ui() {
    S.score.textContent = score; S.level.textContent = level; S.lines.textContent = lines;
    if (score > best) { best = score; G.set('bd.best', best); } S.best.textContent = best;
  }
  function newGame() {
    board = []; for (var y = 0; y < H; y++) board.push(new Array(W).fill(null));
    bag = []; queue = []; holdP = null; canHold = true; score = 0; lines = 0; level = 1; over = false; paused = false; flash = null; acc = 0;
    while (queue.length < 3) queue.push(nextType()); spawn(); ui(); drawAll();
  }
  function begin() { if (over || !board) newGame(); ov.classList.remove('show'); running = true; paused = false; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function pause() { if (!running) return; running = false; paused = true; ovt.textContent = 'Paused'; ovp.textContent = 'Take a breath.'; ovb.textContent = 'Resume'; ov.classList.add('show'); }
  function gameOver() {
    running = false; over = true; var nb = score >= best && score > 0;
    ovt.textContent = 'Game over'; ovp.textContent = 'Score ' + score + ' · ' + lines + ' lines' + (nb ? ' — new best!' : '.'); ovb.textContent = 'Play again'; ov.classList.add('show'); ui();
  }
  function loop(t) {
    if (!running) return; var dt = t - last; last = t; if (dt > 100) dt = 100;
    if (flash) { flash.t += dt; if (flash.t > 220) afterFlash(); }
    else { acc += dt; if (acc >= gravityMs()) { acc = 0; if (!move(0, 1)) lock(); } }
    drawAll(); raf = requestAnimationFrame(loop);
  }
  function block(c, x, y, s, col, a) {
    c.globalAlpha = a || 1; c.fillStyle = col; c.fillRect(x + 1, y + 1, s - 2, s - 2);
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x + 1, y + 1, s - 2, Math.max(2, s * .16)); c.fillRect(x + 1, y + 1, Math.max(2, s * .16), s - 2);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x + 1, y + s - 1 - Math.max(2, s * .16), s - 2, Math.max(2, s * .16)); c.globalAlpha = 1;
  }
  function drawAll() {
    if (!board || !cell) return; var pw = W * cell, ph = H * cell;
    ctx.fillStyle = '#0d1328'; ctx.fillRect(0, 0, pw, ph);
    ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 1; ctx.beginPath();
    for (var x = 1; x < W; x++) { ctx.moveTo(x * cell + .5, 0); ctx.lineTo(x * cell + .5, ph); } for (var y = 1; y < H; y++) { ctx.moveTo(0, y * cell + .5); ctx.lineTo(pw, y * cell + .5); } ctx.stroke();
    for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) if (board[r][c]) block(ctx, c * cell, r * cell, cell, COL[board[r][c]]);
    if (flash) { ctx.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(flash.t / 18)) + ')'; flash.rows.forEach(function (y) { ctx.fillRect(0, y * cell, pw, cell); }); }
    else if (cur && !over) {
      var gy = ghostY(); for (r = 0; r < cur.m.length; r++) for (c = 0; c < cur.m.length; c++) if (cur.m[r][c]) {
        if (gy + r >= 0) block(ctx, (cur.x + c) * cell, (gy + r) * cell, cell, COL[cur.t], .22);
      }
      for (r = 0; r < cur.m.length; r++) for (c = 0; c < cur.m.length; c++) if (cur.m[r][c] && cur.y + r >= 0) block(ctx, (cur.x + c) * cell, (cur.y + r) * cell, cell, COL[cur.t]);
    }
    drawSide();
  }
  function mini(c, canvas, type) {
    var w = 4 * 22, h = 3 * 22 + 6; c.clearRect(0, 0, w, h); if (!type) return; var m = SHAPES[type], n = m.length, minC = 9, maxC = 0, minR = 9, maxR = 0;
    for (var r = 0; r < n; r++) for (var q = 0; q < n; q++) if (m[r][q]) { minC = Math.min(minC, q); maxC = Math.max(maxC, q); minR = Math.min(minR, r); maxR = Math.max(maxR, r); }
    var s = 18, ox = (w - (maxC - minC + 1) * s) / 2, oy = (h - (maxR - minR + 1) * s) / 2;
    for (r = minR; r <= maxR; r++) for (q = minC; q <= maxC; q++) if (m[r][q]) block(c, ox + (q - minC) * s, oy + (r - minR) * s, s, COL[type]);
  }
  function drawSide() { mini(nctx, nx, queue[0]); mini(hctx, hd, holdP); }

  var keys = {
    ArrowLeft: function () { if (running && !flash) move(-1, 0); }, ArrowRight: function () { if (running && !flash) move(1, 0); },
    ArrowDown: soft, ArrowUp: function () { if (running && !flash) rotate(1); }, x: function () { if (running && !flash) rotate(1); }, z: function () { if (running && !flash) rotate(-1); },
    ' ': hard, c: hold, Shift: hold
  };
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return; var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === 'p' || k === 'Escape') { if (running) pause(); else if (paused) begin(); return; }
    if (k === 'Enter' && !running && ov.classList.contains('show')) { e.preventDefault(); begin(); return; }
    var f = keys[k]; if (f) { e.preventDefault(); if (!running && ov.classList.contains('show') && !paused && k !== ' ') { return; } if (running) { f(); drawAll(); } }
  });
  G.hold(G.$('#bl'), function () { if (running && !flash) { move(-1, 0); drawAll(); } }, 170, 60);
  G.hold(G.$('#br'), function () { if (running && !flash) { move(1, 0); drawAll(); } }, 170, 60);
  G.hold(G.$('#bd'), function () { soft(); drawAll(); }, 150, 45);
  [['#brot', function () { if (running && !flash) rotate(1); }], ['#bdrop', hard], ['#bhold', hold]].forEach(function (p) {
    G.$(p[0]).addEventListener('pointerdown', function (e) { e.preventDefault(); p[1](); drawAll(); });
  });
  G.$('#bw').addEventListener('pointerdown', function (e) { if (running && !flash && e.target === cv) { rotate(1); drawAll(); } });
  G.$('#pause').addEventListener('click', function () { if (running) pause(); else if (paused) begin(); });
  ovb.addEventListener('click', begin);
  window.addEventListener('resize', fit); document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  best = G.get('bd.best', 0); S.best.textContent = best; newGame(); fit();
  ovt.textContent = 'Block Drop'; ovp.textContent = 'Stack the falling blocks and clear lines. Arrow keys or the pad below.'; ovb.textContent = 'Play'; ov.classList.add('show');

  window.__kzReward = { can: function () { return over; }, apply: function () {
    if (!over || !board) return false;
    for (var y = 0; y < Math.ceil(H / 2); y++) board[y] = new Array(W).fill(null);
    over = false; flash = null; acc = 0; spawn(); ov.classList.remove('show'); running = true; paused = false; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); ui(); drawAll(); return true; } };
})();
