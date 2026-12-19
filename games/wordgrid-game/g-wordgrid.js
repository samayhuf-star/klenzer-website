(function () {
  var ANS = window.WG_ANS.split(' '), VALID = {}; window.WG_VALID.split(' ').forEach(function (w) { VALID[w] = 1; }); ANS.forEach(function (w) { VALID[w] = 1; });
  var gridEl = G.$('#wgrid'), kbEl = G.$('#kb'), msg = G.$('#msg');
  var mode = G.get('wg.mode', 'daily'), target, rows, cur, done, keyState, today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
  var ROWS = ['qwertyuiop', 'asdfghjkl', '+zxcvbnm-'];

  function dailyWord() { return ANS[(today * 7919 + 101) % ANS.length]; }
  function stats() { return G.get('wg.stats', { played: 0, won: 0, streak: 0, best: 0, last: -1 }); }
  function showStats() { var s = stats(); G.$('#sPlayed').textContent = s.played; G.$('#sWin').textContent = s.played ? Math.round(s.won / s.played * 100) + '%' : '0%'; G.$('#sStreak').textContent = s.streak; G.$('#sBest').textContent = s.best; }

  function build() {
    gridEl.innerHTML = '';
    for (var r = 0; r < 6; r++) { var row = document.createElement('div'); row.className = 'wrow'; for (var c = 0; c < 5; c++) { var t = document.createElement('div'); t.className = 'wt'; row.appendChild(t); } gridEl.appendChild(row); }
    kbEl.innerHTML = '';
    ROWS.forEach(function (r) {
      var d = document.createElement('div'); d.className = 'krow';
      r.split('').forEach(function (ch) {
        var b = document.createElement('button'); b.type = 'button';
        if (ch === '+') { b.textContent = 'Enter'; b.dataset.k = 'Enter'; b.className = 'wide'; }
        else if (ch === '-') { b.textContent = '⌫'; b.dataset.k = 'Backspace'; b.className = 'wide'; b.setAttribute('aria-label', 'Backspace'); }
        else { b.textContent = ch; b.dataset.k = ch; }
        d.appendChild(b);
      });
      kbEl.appendChild(d);
    });
  }
  function save() { G.set('wg.state.' + mode, { target: target, rows: rows, done: done, day: today }); }
  function start(m, fresh) {
    mode = m; G.set('wg.mode', m);
    Array.prototype.forEach.call(document.querySelectorAll('#modes button'), function (b) { b.classList.toggle('on', b.dataset.m === m); });
    G.$('#again').style.display = m === 'random' ? '' : 'none';
    var st = fresh ? null : G.get('wg.state.' + m, null);
    if (m === 'daily') { if (st && st.day === today && st.target === dailyWord()) { target = st.target; rows = st.rows; done = st.done; } else { target = dailyWord(); rows = []; done = ''; } }
    else if (st && st.target && !st.done) { target = st.target; rows = st.rows; done = ''; }
    else { target = ANS[Math.floor(Math.random() * ANS.length)]; rows = []; done = ''; }
    cur = ''; keyState = {}; build();
    rows.forEach(function (g, i) { paintRow(i, g, false); });
    if (done) finishMsg(false); else say(m === 'daily' ? 'Today’s word: 5 letters, 6 tries.' : 'Practice word: 5 letters, 6 tries.');
    renderCur();
  }
  function say(t) { msg.textContent = t; }
  function score(g) {
    var res = ['x', 'x', 'x', 'x', 'x'], left = {}, i;
    for (i = 0; i < 5; i++) { if (g[i] === target[i]) res[i] = 'g'; else left[target[i]] = (left[target[i]] || 0) + 1; }
    for (i = 0; i < 5; i++) { if (res[i] === 'x' && left[g[i]] > 0) { res[i] = 'y'; left[g[i]]--; } }
    return res;
  }
  var RANK = { x: 1, y: 2, g: 3 };
  function paintRow(i, g, animate) {
    var res = score(g), tiles = gridEl.children[i].children;
    for (var c = 0; c < 5; c++) (function (c) {
      var t = tiles[c]; t.textContent = g[c];
      var apply = function () { t.className = 'wt ' + res[c]; };
      if (animate) { t.classList.add('flip'); t.style.animationDelay = (c * 0.2) + 's'; setTimeout(apply, c * 200 + 250); } else apply();
      if (!keyState[g[c]] || RANK[res[c]] > RANK[keyState[g[c]]]) keyState[g[c]] = res[c];
    })(c);
    setTimeout(paintKeys, animate ? 1300 : 0);
  }
  function paintKeys() { Array.prototype.forEach.call(kbEl.querySelectorAll('button'), function (b) { var s = keyState[b.dataset.k]; if (s) b.className = (b.className.replace(/\b[gyx]\b/g, '') + ' ' + s).trim(); }); }
  function renderCur() {
    if (done) return; var r = rows.length; if (r > 5) return;
    var tiles = gridEl.children[r].children;
    for (var c = 0; c < 5; c++) { tiles[c].textContent = cur[c] || ''; tiles[c].className = 'wt' + (cur[c] ? ' fill' : ''); }
  }
  function shake() { var row = gridEl.children[rows.length]; row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); }
  function key(k) {
    if (done) return;
    if (k === 'Backspace') { cur = cur.slice(0, -1); renderCur(); return; }
    if (k === 'Enter') {
      if (cur.length < 5) { say('Not enough letters'); shake(); return; }
      if (!VALID[cur]) { say('Not in the word list'); shake(); return; }
      var g = cur; rows.push(g); cur = ''; paintRow(rows.length - 1, g, true);
      if (g === target) done = 'win'; else if (rows.length === 6) done = 'lose';
      save(); if (done) { record(); setTimeout(function () { finishMsg(true); }, 1500); } else say('');
      return;
    }
    if (/^[a-z]$/.test(k) && cur.length < 5) { cur += k; renderCur(); }
  }
  function record() {
    if (mode !== 'daily') return; var s = stats(); if (s.last === today) return;
    s.played++; if (done === 'win') { s.won++; s.streak = s.last === today - 1 ? s.streak + 1 : 1; s.best = Math.max(s.best, s.streak); } else s.streak = 0;
    s.last = today; G.set('wg.stats', s); showStats();
  }
  function finishMsg() {
    if (done === 'win') say('Solved in ' + rows.length + ' ' + (rows.length === 1 ? 'try' : 'tries') + '. Nice!'); else say('The word was ' + target.toUpperCase() + '.');
    G.$('#share').style.display = '';
  }
  function shareText() {
    var map = { g: '🟩', y: '🟨', x: '⬛' };
    var head = 'WordGrid ' + (mode === 'daily' ? '#' + (today - 20000) : 'practice') + ' ' + (done === 'win' ? rows.length : 'X') + '/6\n\n';
    return head + rows.map(function (g) { return score(g).map(function (x) { return map[x]; }).join(''); }).join('\n') + '';
  }
  G.$('#share').addEventListener('click', function () {
    var t = shareText();
    if (navigator.share) { navigator.share({ text: t }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { G.toast('Result copied'); }, function () { G.toast('Could not copy'); });
  });
  G.$('#again').addEventListener('click', function () { G.$('#share').style.display = 'none'; start('random', true); });
  kbEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) key(b.dataset.k); });
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Enter' || e.key === 'Backspace') { if (document.activeElement && document.activeElement.tagName === 'BUTTON' && e.key === 'Enter') return; e.preventDefault(); key(e.key); }
    else if (/^[a-zA-Z]$/.test(e.key)) key(e.key.toLowerCase());
  });
  Array.prototype.forEach.call(document.querySelectorAll('#modes button'), function (b) { b.addEventListener('click', function () { G.$('#share').style.display = 'none'; start(b.dataset.m, false); }); });
  showStats(); start(mode, false);

  window.__kzReward = { can: function () { if (done || !target) return false; for (var i = 0; i < 5; i++) { if (cur.indexOf(target[i]) < 0 && !rows.some(function (g) { return g[i] === target[i]; })) return true; } return false; },
    apply: function () { if (done || !target) return false;
      for (var i = 0; i < 5; i++) { if (cur.indexOf(target[i]) < 0 && !rows.some(function (g) { return g[i] === target[i]; })) { cur += target[i];
        var rowEl = gridEl.children[rows.length]; if (rowEl) { var t = rowEl.children[cur.length - 1]; if (t) { t.textContent = target[i].toUpperCase(); t.classList.add('filled'); } }
        msg.textContent = 'Hint: letter ' + (i + 1) + ' is ' + target[i].toUpperCase(); save(); return true; } }
      return false; } };
})();
