(function () {
  var board = G.$('#b2048'), layer = G.$('#tl'), bw = G.$('#bw');
  var ov = G.$('#ov'), ovt = G.$('#ovt'), ovp = G.$('#ovp'), ovb = G.$('#ovb'), ovb2 = G.$('#ovb2');
  var scoreEl = G.$('#score'), bestEl = G.$('#best');
  var tiles = [], grid, score = 0, best = G.get('2048.best', 0), nextId = 1, won = false, keep = false, undoSnap = null, over = false;

  for (var i = 0; i < 16; i++) { var c = document.createElement('div'); c.className = 'cell'; board.insertBefore(c, layer); }

  function emptyGrid() { var g = []; for (var r = 0; r < 4; r++) { g.push([null, null, null, null]); } return g; }
  function place(t) {
    t.el.style.left = (t.c * 25) + '%'; t.el.style.top = (t.r * 25) + '%';
    t.el.dataset.v = t.v > 2048 ? 'big' : t.v; t.el.firstChild.textContent = t.v;
  }
  function mk(r, c, v, isNew) {
    var el = document.createElement('div'); el.className = 'tile' + (isNew ? ' new' : '');
    el.appendChild(document.createElement('div'));
    var t = { id: nextId++, r: r, c: c, v: v, el: el };
    place(t); layer.appendChild(el); tiles.push(t); grid[r][c] = t; return t;
  }
  function clearAll() { layer.innerHTML = ''; tiles = []; grid = emptyGrid(); }
  function snapshot() { return { s: score, cells: tiles.map(function (t) { return [t.r, t.c, t.v]; }) }; }
  function restore(sn) { clearAll(); score = sn.s; sn.cells.forEach(function (x) { mk(x[0], x[1], x[2], false); }); updateScore(); }
  function save() { var sn = snapshot(); sn.won = won; sn.keep = keep; G.set('2048.state', over ? null : sn); }
  function updateScore() {
    scoreEl.textContent = score;
    if (score > best) { best = score; G.set('2048.best', best); }
    bestEl.textContent = best;
  }
  function spawn() {
    var empty = []; for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) if (!grid[r][c]) empty.push([r, c]);
    if (!empty.length) return;
    var p = empty[Math.floor(Math.random() * empty.length)];
    mk(p[0], p[1], Math.random() < 0.9 ? 2 : 4, true);
  }
  function canMove() {
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
      var t = grid[r][c]; if (!t) return true;
      if (c < 3 && grid[r][c + 1] && grid[r][c + 1].v === t.v) return true;
      if (r < 3 && grid[r + 1][c] && grid[r + 1][c].v === t.v) return true;
    }
    return false;
  }
  function lines(dir) {
    var out = [];
    for (var a = 0; a < 4; a++) {
      var l = [];
      for (var b = 0; b < 4; b++) {
        if (dir === 'left') l.push([a, b]); else if (dir === 'right') l.push([a, 3 - b]);
        else if (dir === 'up') l.push([b, a]); else l.push([3 - b, a]);
      }
      out.push(l);
    }
    return out;
  }
  function showOverlay(title, text, b1, b2) {
    ovt.textContent = title; ovp.textContent = text; ovb.textContent = b1;
    ovb2.style.display = b2 ? '' : 'none'; if (b2) ovb2.textContent = b2;
    ov.classList.add('show');
  }
  function move(dir) {
    if (over || ov.classList.contains('show')) return;
    var before = snapshot(), moved = false, gained = 0, dead = [];
    lines(dir).forEach(function (line) {
      var inLine = []; line.forEach(function (p) { var t = grid[p[0]][p[1]]; if (t) inLine.push(t); });
      var outs = [];
      inLine.forEach(function (t) { var l = outs[outs.length - 1]; if (l && !l.m && l.t.v === t.v) l.m = t; else outs.push({ t: t, m: null }); });
      outs.forEach(function (o, k) {
        var p = line[k];
        if (o.t.r !== p[0] || o.t.c !== p[1]) moved = true;
        o.t.r = p[0]; o.t.c = p[1];
        if (o.m) { moved = true; o.m.r = p[0]; o.m.c = p[1]; dead.push(o.m); o.t.v *= 2; gained += o.t.v; o.t.merged = true; }
      });
    });
    if (!moved) return;
    undoSnap = before; score += gained;
    grid = emptyGrid();
    tiles = tiles.filter(function (t) { return dead.indexOf(t) < 0; });
    tiles.forEach(function (t) { grid[t.r][t.c] = t; });
    tiles.forEach(function (t) { place(t); if (t.merged) { t.merged = false; t.el.classList.remove('pop'); void t.el.offsetWidth; t.el.classList.add('pop'); } });
    dead.forEach(function (t) { place(t); setTimeout(function () { if (t.el.parentNode) t.el.parentNode.removeChild(t.el); }, 140); });
    spawn(); updateScore();
    if (!won && !keep && tiles.some(function (t) { return t.v >= 2048; })) {
      won = true; showOverlay('You made 2048!', 'Score ' + score + '. Keep going for a bigger tile, or start fresh.', 'Keep going', 'New game'); save(); return;
    }
    if (!canMove()) { over = true; G.set('2048.state', null); showOverlay('Game over', 'No moves left. Final score ' + score + '. Best ' + best + '.', 'Try again'); return; }
    save();
  }
  function newGame() {
    clearAll(); score = 0; won = false; keep = false; over = false; undoSnap = null; ov.classList.remove('show');
    spawn(); spawn(); updateScore(); save();
  }
  ovb.addEventListener('click', function () { if (won && !keep && !over) { keep = true; ov.classList.remove('show'); save(); } else newGame(); });
  ovb2.addEventListener('click', newGame);
  G.$('#new').addEventListener('click', newGame);
  G.$('#undo').addEventListener('click', function () {
    if (!undoSnap || over) { G.toast('Nothing to undo'); return; }
    restore(undoSnap); undoSnap = null; save();
  });
  var keys = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down', A: 'left', D: 'right', W: 'up', S: 'down' };
  document.addEventListener('keydown', function (e) {
    var d = keys[e.key]; if (!d || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); move(d);
  });
  G.swipe(bw, move, 20);

  var st = G.get('2048.state', null);
  if (st && st.cells && st.cells.length) { grid = emptyGrid(); restore(st); won = !!st.won; keep = !!st.keep; }
  else { grid = emptyGrid(); newGame(); }
  updateScore();

  window.__kzReward = { can: function () { return over && !!undoSnap; }, apply: function () {
    if (!over || !undoSnap) return false;
    restore(undoSnap); undoSnap = null; over = false; ov.classList.remove('show'); save(); return true; } };
})();
