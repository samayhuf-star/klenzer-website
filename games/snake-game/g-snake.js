(function () {
  var cv = G.$('#cv'), ctx = cv.getContext('2d'), N = 20;
  var ov = G.$('#ov'), ovt = G.$('#ovt'), ovp = G.$('#ovp'), ovb = G.$('#ovb');
  var scoreEl = G.$('#score'), bestEl = G.$('#best');
  var speeds = { easy: 150, normal: 105, fast: 72 }, mode = G.get('snake.mode', 'normal'), wrap = G.get('snake.wrap', false);
  var snake, dir, queue, apple, score, timer, running = false, paused = false, dead = false, cell;
  var bestKey = function () { return 'snake.best.' + mode + (wrap ? '.w' : ''); };

  function fit() {
    var w = Math.min(cv.parentNode.clientWidth, 560), dpr = window.devicePixelRatio || 1;
    cell = Math.floor(w / N); var px = cell * N;
    cv.style.width = px + 'px'; cv.style.height = px + 'px'; cv.width = px * dpr; cv.height = px * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw();
  }
  function updateBest() { bestEl.textContent = G.get(bestKey(), 0); }
  function reset() {
    snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }]; dir = { x: 1, y: 0 }; queue = []; score = 0;
    scoreEl.textContent = 0; dead = false; paused = false; placeApple(); updateBest(); draw();
  }
  function placeApple() {
    var free = []; for (var x = 0; x < N; x++) for (var y = 0; y < N; y++) free.push({ x: x, y: y });
    free = free.filter(function (p) { return !snake.some(function (s) { return s.x === p.x && s.y === p.y; }); });
    apple = free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }
  function start() {
    clearInterval(timer); if (dead || !snake) reset();
    ov.classList.remove('show'); running = true; paused = false;
    timer = setInterval(tick, speeds[mode]);
  }
  function pause() { if (!running || dead) return; running = false; paused = true; clearInterval(timer); ovt.textContent = 'Paused'; ovp.textContent = 'Press Space or tap Play to continue.'; ovb.textContent = 'Resume'; ov.classList.add('show'); }
  function turn(d) {
    if (dead) return;
    if (!running && !paused) start();
    if (paused) { start(); }
    var last = queue.length ? queue[queue.length - 1] : dir;
    if ((d.x === -last.x && d.y === -last.y) || (d.x === last.x && d.y === last.y)) return;
    if (queue.length < 3) queue.push(d);
  }
  function tick() {
    if (queue.length) dir = queue.shift();
    var h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (wrap) { h.x = (h.x + N) % N; h.y = (h.y + N) % N; }
    else if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N) return die();
    var ate = apple && h.x === apple.x && h.y === apple.y;
    var body = ate ? snake : snake.slice(0, -1);
    if (body.some(function (s) { return s.x === h.x && s.y === h.y; })) return die();
    snake.unshift(h);
    if (ate) { score++; scoreEl.textContent = score; placeApple(); if (!apple) return die(true); } else snake.pop();
    draw();
  }
  function die(win) {
    clearInterval(timer); running = false; dead = true; draw();
    var b = G.get(bestKey(), 0), nb = score > b; if (nb) { G.set(bestKey(), score); updateBest(); }
    ovt.textContent = win ? 'You filled the board!' : 'Game over';
    ovp.textContent = 'Score ' + score + (nb && score > 0 ? ' — new best!' : '. Best ' + Math.max(b, score) + '.');
    ovb.textContent = 'Play again'; ov.classList.add('show');
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function draw() {
    if (!cell) return; var px = cell * N;
    ctx.fillStyle = '#0f1630'; ctx.fillRect(0, 0, px, px);
    for (var x = 0; x < N; x++) for (var y = 0; y < N; y++) { if ((x + y) % 2) { ctx.fillStyle = 'rgba(255,255,255,.035)'; ctx.fillRect(x * cell, y * cell, cell, cell); } }
    if (wrap) { ctx.strokeStyle = 'rgba(34,211,238,.35)'; ctx.setLineDash([6, 6]); ctx.strokeRect(1, 1, px - 2, px - 2); ctx.setLineDash([]); }
    if (apple) {
      var ax = apple.x * cell + cell / 2, ay = apple.y * cell + cell / 2;
      ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(ax, ay + 1, cell * .38, 0, 7); ctx.fill();
      ctx.fillStyle = '#34d399'; ctx.beginPath(); ctx.ellipse(ax + cell * .1, ay - cell * .36, cell * .12, cell * .07, -.6, 0, 7); ctx.fill();
    }
    if (!snake) return;
    for (var i = snake.length - 1; i >= 0; i--) {
      var s = snake[i], t = 1 - i / Math.max(snake.length, 8) * .55, pad = i === 0 ? 1 : 2;
      ctx.fillStyle = dead ? '#64748b' : 'hsl(' + (150 - i * 1.5) + ',70%,' + (38 + t * 18) + '%)';
      rr(s.x * cell + pad, s.y * cell + pad, cell - pad * 2, cell - pad * 2, cell * .32); ctx.fill();
    }
    var h = snake[0], ex = dir.y ? [-.2, .2] : [0, 0], ey = dir.x ? [-.2, .2] : [0, 0];
    ctx.fillStyle = '#fff';
    for (var k = 0; k < 2; k++) {
      var cx = h.x * cell + cell / 2 + (dir.x * .18 + (dir.y ? ex[k] : 0)) * cell, cy = h.y * cell + cell / 2 + (dir.y * .18 + (dir.x ? ey[k] : 0)) * cell;
      ctx.beginPath(); ctx.arc(cx, cy, cell * .1, 0, 7); ctx.fill();
      ctx.fillStyle = '#0b0f1d'; ctx.beginPath(); ctx.arc(cx + dir.x * cell * .03, cy + dir.y * cell * .03, cell * .05, 0, 7); ctx.fill(); ctx.fillStyle = '#fff';
    }
  }
  var D = { left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, up: { x: 0, y: -1 }, down: { x: 0, y: 1 } };
  var keys = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down' };
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = keys[e.key] || keys[(e.key || '').toLowerCase()];
    if (k) { e.preventDefault(); turn(D[k]); }
    else if (e.key === ' ') { e.preventDefault(); if (running) pause(); else if (!dead) start(); else { reset(); start(); } }
  });
  G.swipe(G.$('#bw'), function (d) { turn(D[d]); }, 18);
  Array.prototype.forEach.call(document.querySelectorAll('[data-d]'), function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); turn(D[b.dataset.d]); }); });
  ovb.addEventListener('click', function () { if (dead) reset(); start(); });
  G.$('#pause').addEventListener('click', function () { if (running) pause(); else if (!dead && snake) start(); });
  function setMode(m) {
    mode = m; G.set('snake.mode', m);
    Array.prototype.forEach.call(document.querySelectorAll('#modes button'), function (b) { b.classList.toggle('on', b.dataset.m === m); });
    clearInterval(timer); running = false; reset(); showStart();
  }
  function showStart() { ovt.textContent = 'Snake'; ovp.textContent = 'Swipe, use arrow keys or the pad to steer. Eat apples, avoid yourself' + (wrap ? '.' : ' and the walls.'); ovb.textContent = 'Play'; ov.classList.add('show'); }
  Array.prototype.forEach.call(document.querySelectorAll('#modes button'), function (b) { b.addEventListener('click', function () { setMode(b.dataset.m); }); });
  var wb = G.$('#wrap'); wb.setAttribute('aria-pressed', wrap);
  wb.addEventListener('click', function () { wrap = !wrap; G.set('snake.wrap', wrap); wb.setAttribute('aria-pressed', wrap); clearInterval(timer); running = false; reset(); showStart(); });
  window.addEventListener('resize', fit); document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  Array.prototype.forEach.call(document.querySelectorAll('#modes button'), function (b) { b.classList.toggle('on', b.dataset.m === mode); });
  reset(); fit(); showStart();

  window.__kzReward = { can: function () { return dead && ovt.textContent !== 'You filled the board!'; }, apply: function () {
    if (!dead) return false;
    var D = [dir, {x:1,y:0}, {x:-1,y:0}, {x:0,y:1}, {x:0,y:-1}], nd = null;
    for (var k = 0; k < D.length && !nd; k++) { var d = D[k]; if (d.x === -dir.x && d.y === -dir.y) continue;
      var h = { x: snake[0].x + d.x, y: snake[0].y + d.y };
      if (wrap) { h.x = (h.x + N) % N; h.y = (h.y + N) % N; } else if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N) continue;
      var body = snake.slice(0, -1); if (body.some(function (s) { return s.x === h.x && s.y === h.y; })) continue; nd = d; }
    if (!nd) return false;
    dir = nd; queue = []; dead = false; ov.classList.remove('show'); running = true; paused = false; clearInterval(timer); timer = setInterval(tick, speeds[mode]); draw(); return true; } };
})();
