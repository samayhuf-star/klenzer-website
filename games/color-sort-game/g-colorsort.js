(function () {
  var CAP = 4, PAL = ['#ff5d6c', '#ff9a3c', '#ffd23f', '#34d399', '#22d3ee', '#5b8cff', '#a96bff', '#ff7ac8', '#a3e635', '#e2e8f0'];
  var NAMES = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple', 'pink', 'lime', 'white'];
  var box = G.$('#tubes'), ov = G.$('#ov'), ovt = G.$('#ovt'), ovp = G.$('#ovp'), ovb = G.$('#ovb');
  var lvlEl = G.$('#lvl'), movesEl = G.$('#moves'), bestEl = G.$('#best'), undoB = G.$('#undo'), addB = G.$('#addtube'), restartB = G.$('#restart');
  var level, tubes, start, hist, moves, extra, sel = -1, locked = false;

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function colorsFor(l) { return Math.min(3 + Math.floor((l - 1) / 2), PAL.length); }
  function solved(t) { return t.every(function (x) { return x.length === 0 || (x.length === CAP && x.every(function (c) { return c === x[0]; })); }); }
  function run(t) { var n = 0, c = t[t.length - 1]; for (var i = t.length - 1; i >= 0 && t[i] === c; i--) n++; return n; }
  function canPour(a, b) {
    if (a === b || !a.length || b.length >= CAP) return false;
    return !b.length || b[b.length - 1] === a[a.length - 1];
  }
  /* Rough solvability check (depth-first, capped). If the cap is hit we assume it is solvable; the extra-tube button is the safety net. */
  function solvable(init) {
    var seen = {}, nodes = 0, cut = false;
    function key(s) { return s.map(function (t) { return t.join(''); }).sort().join('|'); }
    function go(s) {
      if (solved(s)) return true;
      var k = key(s); if (seen[k]) return false; seen[k] = 1;
      if (++nodes > 25000) { cut = true; return true; }
      for (var i = 0; i < s.length; i++) {
        if (!s[i].length) continue;
        var pure = s[i].every(function (c) { return c === s[i][0]; });
        for (var j = 0; j < s.length; j++) {
          if (!canPour(s[i], s[j])) continue;
          if (pure && !s[j].length) continue;
          var n = s.map(function (t) { return t.slice(); }), m = Math.min(run(n[i]), CAP - n[j].length);
          for (var q = 0; q < m; q++) n[j].push(n[i].pop());
          if (go(n)) return true;
        }
      }
      return false;
    }
    return go(init) || cut;
  }
  function make(l) {
    var n = colorsFor(l), tries = 0, t;
    do {
      var balls = []; for (var c = 0; c < n; c++) for (var k = 0; k < CAP; k++) balls.push(c);
      shuffle(balls); t = [];
      for (var i = 0; i < n; i++) t.push(balls.slice(i * CAP, i * CAP + CAP));
      t.push([]); t.push([]);
      tries++;
    } while (tries < 40 && (t.some(function (x) { return x.length === CAP && x.every(function (c) { return c === x[0]; }); }) || !solvable(t)));
    return t;
  }
  function copy(t) { return t.map(function (x) { return x.slice(); }); }
  function save() { G.set('colorsort.s', { level: level, tubes: tubes, start: start, moves: moves, extra: extra }); }
  function bestLevel() { return G.get('colorsort.best', 1); }
  function newLevel(l, keep) {
    level = l; sel = -1; hist = []; moves = 0; extra = false; locked = false;
    start = make(l); tubes = copy(start);
    ov.classList.remove('show'); render(); save();
  }
  function valid(s) {
    if (!s || !Array.isArray(s.tubes) || !s.tubes.length || typeof s.level !== 'number') return false;
    return s.tubes.every(function (t) { return Array.isArray(t) && t.length <= CAP && t.every(function (c) { return typeof c === 'number' && c >= 0 && c < PAL.length; }); });
  }
  function render() {
    lvlEl.textContent = level; movesEl.textContent = moves; bestEl.textContent = bestLevel();
    undoB.disabled = !hist.length; addB.disabled = extra;
    var h = '';
    tubes.forEach(function (t, i) {
      var cls = 'tube' + (i === sel ? ' sel' : '') + (t.length === CAP && t.every(function (c) { return c === t[0]; }) ? ' done' : '');
      var label = 'Tube ' + (i + 1) + ': ' + (t.length ? t.map(function (c) { return NAMES[c]; }).join(', ') + ' (top last)' : 'empty');
      h += '<button type="button" class="' + cls + '" data-i="' + i + '" aria-label="' + label + '">';
      t.forEach(function (c, k) {
        var top = i === sel && k >= t.length - run(t);
        h += '<span class="ball' + (top ? ' lift' : '') + '" style="--c:' + PAL[c] + '"></span>';
      });
      h += '</button>';
    });
    box.innerHTML = h;
  }
  function pour(a, b) {
    var n = Math.min(run(tubes[a]), CAP - tubes[b].length);
    for (var k = 0; k < n; k++) tubes[b].push(tubes[a].pop());
    hist.push({ a: a, b: b, n: n }); moves++;
    sel = -1; render(); save();
    try { navigator.vibrate && navigator.vibrate(10); } catch (e) {}
    if (solved(tubes)) win();
  }
  function win() {
    locked = true;
    if (level + 1 > bestLevel()) G.set('colorsort.best', level + 1);
    G.set('colorsort.s', null);
    setTimeout(function () {
      ovt.textContent = 'Level ' + level + ' cleared!'; ovp.textContent = moves + ' moves. Ready for level ' + (level + 1) + '?';
      ovb.textContent = 'Next level'; ov.classList.add('show'); bestEl.textContent = bestLevel();
    }, 450);
  }
  function tap(i) {
    if (locked) return;
    if (sel === -1) { if (tubes[i].length) { sel = i; render(); } return; }
    if (sel === i) { sel = -1; render(); return; }
    if (canPour(tubes[sel], tubes[i])) pour(sel, i);
    else if (tubes[i].length) { sel = i; render(); }
    else { sel = -1; render(); }
  }
  box.addEventListener('click', function (e) { var b = e.target.closest('.tube'); if (b) tap(+b.getAttribute('data-i')); });
  undoB.addEventListener('click', function () {
    if (locked || !hist.length) return;
    var h = hist.pop(); for (var k = 0; k < h.n; k++) tubes[h.a].push(tubes[h.b].pop());
    moves = Math.max(0, moves - 1); sel = -1; render(); save();
  });
  restartB.addEventListener('click', function () { if (locked) return; tubes = copy(start); hist = []; moves = 0; sel = -1; extra = false; render(); save(); });
  addB.addEventListener('click', function () { if (locked || extra) return; tubes.push([]); extra = true; sel = -1; render(); save(); G.toast('Extra tube added'); });
  ovb.addEventListener('click', function () { newLevel(level + 1); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'z' || (e.key === 'Z')) undoB.click();
    var d = parseInt(e.key, 10); if (d >= 1 && d <= tubes.length && d <= 9) tap(d - 1);
  });

  var s = G.get('colorsort.s', null);
  if (valid(s) && !solved(s.tubes)) {
    level = s.level; tubes = s.tubes; start = valid({ level: 1, tubes: s.start }) ? s.start : copy(s.tubes); moves = s.moves | 0; extra = !!s.extra; hist = []; sel = -1; render();
  } else newLevel(Math.max(1, s && typeof s.level === 'number' ? s.level : (bestLevel() > 1 ? bestLevel() : 1)));

  window.__kzReward = { can: function () { return !extra && !locked; }, apply: function () {
    if (extra || locked) return false; tubes.push([]); extra = true; sel = -1; render(); save(); return true; } };
})();
