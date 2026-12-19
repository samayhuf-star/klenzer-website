(function () {
  var LV = { easy: { r: 9, c: 9, m: 10 }, medium: { r: 12, c: 12, m: 26 }, hard: { r: 16, c: 16, m: 40 } };
  var level = G.get('ms.level', 'easy'), R, C, M, cells, started, over, flagMode = false, opened, flags, time, timer;
  var boardEl = G.$('#mb'), ov = G.$('#ov'), ovt = G.$('#ovt'), ovp = G.$('#ovp'), ovb = G.$('#ovb');
  var minesEl = G.$('#mines'), timeEl = G.$('#time'), bestEl = G.$('#best'), face = G.$('#face');

  function idx(r, c) { return r * C + c; }
  function neighbors(r, c) { var n = []; for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; var rr = r + dr, cc = c + dc; if (rr >= 0 && cc >= 0 && rr < R && cc < C) n.push([rr, cc]); } return n; }
  function size() {
    var avail = Math.min(boardEl.parentNode.clientWidth, 560), gap = 2, cs = Math.floor((avail - gap * (C + 1)) / C);
    cs = Math.min(cs, 44); boardEl.style.setProperty('--cs', cs + 'px'); boardEl.style.setProperty('--fs', Math.max(12, Math.floor(cs * .55)) + 'px');
  }
  function build() {
    var L = LV[level]; R = L.r; C = L.c; M = L.m; cells = []; started = false; over = false; opened = 0; flags = 0; time = 0; clearInterval(timer);
    for (var i = 0; i < R * C; i++) cells.push({ mine: false, open: false, flag: false, n: 0 });
    boardEl.style.gridTemplateColumns = 'repeat(' + C + ',var(--cs))'; boardEl.innerHTML = '';
    for (i = 0; i < R * C; i++) { var b = document.createElement('button'); b.type = 'button'; b.className = 'mc'; b.dataset.i = i; b.setAttribute('aria-label', 'Hidden cell'); boardEl.appendChild(b); }
    size(); ov.classList.remove('show'); face.textContent = '🙂'; updateHud();
    bestEl.textContent = (G.get('ms.best.' + level, 0) || '--');
    Array.prototype.forEach.call(document.querySelectorAll('#levels button'), function (b) { b.classList.toggle('on', b.dataset.l === level); });
  }
  function updateHud() { minesEl.textContent = String(Math.max(-99, M - flags)).padStart(3, '0'); timeEl.textContent = String(Math.min(time, 999)).padStart(3, '0'); }
  function plant(sr, sc) {
    var safe = {}; safe[idx(sr, sc)] = 1; neighbors(sr, sc).forEach(function (p) { safe[idx(p[0], p[1])] = 1; });
    var pool = []; for (var i = 0; i < R * C; i++) if (!safe[i]) pool.push(i);
    for (i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    pool.slice(0, M).forEach(function (k) { cells[k].mine = true; });
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) cells[idx(r, c)].n = neighbors(r, c).filter(function (p) { return cells[idx(p[0], p[1])].mine; }).length;
    started = true; timer = setInterval(function () { time++; updateHud(); }, 1000);
  }
  function paint(i) {
    var cl = cells[i], el = boardEl.children[i];
    el.className = 'mc' + (cl.open ? ' open' : '') + (cl.flag ? ' flag' : '') + (cl.open && cl.mine ? ' boom' : '');
    el.textContent = cl.open ? (cl.mine ? '💣' : (cl.n || '')) : (cl.flag ? '🚩' : '');
    if (cl.open && !cl.mine && cl.n) el.dataset.n = cl.n; else delete el.dataset.n;
    el.setAttribute('aria-label', cl.open ? (cl.mine ? 'Mine' : cl.n + ' nearby') : (cl.flag ? 'Flag' : 'Hidden cell'));
  }
  function reveal(r, c) {
    var stack = [[r, c]];
    while (stack.length) {
      var p = stack.pop(), i = idx(p[0], p[1]), cl = cells[i]; if (cl.open || cl.flag) continue;
      cl.open = true; opened++; paint(i);
      if (cl.n === 0 && !cl.mine) neighbors(p[0], p[1]).forEach(function (q) { stack.push(q); });
    }
  }
  function lose(i) { window.__kzReward && (window.__kzReward._lost = i);
    over = true; clearInterval(timer); face.textContent = '😵';
    cells.forEach(function (cl, k) { if (cl.mine && !cl.flag) { cl.open = true; paint(k); } else if (!cl.mine && cl.flag) { boardEl.children[k].textContent = '❌'; } });
    boardEl.children[i].classList.add('boom');
    ovt.textContent = 'Boom!'; ovp.textContent = 'You hit a mine after ' + time + 's. Try again?'; ovb.textContent = 'Play again'; setTimeout(function () { if (over) ov.classList.add('show'); }, 700);
  }
  function win() {
    over = true; clearInterval(timer); face.textContent = '😎';
    cells.forEach(function (cl, k) { if (cl.mine && !cl.flag) { cl.flag = true; paint(k); } }); flags = M; updateHud();
    var b = G.get('ms.best.' + level, 0), nb = !b || time < b; if (nb) { G.set('ms.best.' + level, time); bestEl.textContent = time; }
    ovt.textContent = 'Cleared!'; ovp.textContent = 'Board cleared in ' + time + 's' + (nb ? ' — a new best!' : '. Best ' + b + 's.'); ovb.textContent = 'Play again';
    setTimeout(function () { ov.classList.add('show'); }, 500);
  }
  function check() { if (opened === R * C - M) win(); }
  function open(i) {
    if (over) return; var r = Math.floor(i / C), c = i % C, cl = cells[i];
    if (cl.flag) return;
    if (cl.open) { chord(r, c); return; }
    if (!started) plant(r, c);
    if (cl.mine) { cl.open = true; paint(i); lose(i); return; }
    reveal(r, c); check();
  }
  function chord(r, c) {
    var cl = cells[idx(r, c)]; if (!cl.n) return; var ns = neighbors(r, c), f = ns.filter(function (p) { return cells[idx(p[0], p[1])].flag; }).length;
    if (f !== cl.n) return;
    for (var k = 0; k < ns.length; k++) { var p = ns[k], q = cells[idx(p[0], p[1])]; if (q.flag || q.open) continue; if (q.mine) { q.open = true; paint(idx(p[0], p[1])); lose(idx(p[0], p[1])); return; } reveal(p[0], p[1]); }
    check();
  }
  function flag(i) {
    if (over) return; var cl = cells[i]; if (cl.open) return;
    cl.flag = !cl.flag; flags += cl.flag ? 1 : -1; paint(i); updateHud();
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
  }
  var pressT, longFired = false;
  boardEl.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('.mc'); if (!b || e.button === 2) return; longFired = false; clearTimeout(pressT);
    pressT = setTimeout(function () { longFired = true; flag(+b.dataset.i); }, 420);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { boardEl.addEventListener(n, function () { clearTimeout(pressT); }); });
  boardEl.addEventListener('click', function (e) {
    var b = e.target.closest('.mc'); if (!b) return; if (longFired) { longFired = false; return; }
    var i = +b.dataset.i; if (flagMode && !cells[i].open) flag(i); else open(i);
  });
  boardEl.addEventListener('contextmenu', function (e) { var b = e.target.closest('.mc'); if (b) { e.preventDefault(); flag(+b.dataset.i); } });
  G.$('#flagmode').addEventListener('click', function () { flagMode = !flagMode; this.setAttribute('aria-pressed', flagMode); this.textContent = flagMode ? '🚩 Flag mode: on' : '🚩 Flag mode: off'; });
  face.addEventListener('click', build); ovb.addEventListener('click', build);
  Array.prototype.forEach.call(document.querySelectorAll('#levels button'), function (b) { b.addEventListener('click', function () { level = b.dataset.l; G.set('ms.level', level); build(); }); });
  window.addEventListener('resize', size); build();

  window.__kzReward = { _lost: -1, can: function () { return over && window.__kzReward._lost >= 0; }, apply: function () {
    var R_ = window.__kzReward; if (!over || R_._lost < 0) return false;
    cells.forEach(function (cl, k) { if (cl.mine && cl.open && !cl.flag) { cl.open = false; } if (!cl.mine && cl.flag) { cl.flag = false; flags++; } paint(k); });
    var li = R_._lost; cells[li].flag = true; flags++; paint(li); boardEl.children[li].classList.remove('boom');
    R_._lost = -1; over = false; face.textContent = '\u{1F642}'; ov.classList.remove('show'); clearInterval(timer); timer = setInterval(function () { time++; updateHud(); }, 1000); updateHud(); check(); return true; } };
})();
