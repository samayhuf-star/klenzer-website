/* Deterministic crossword-style layout: crosses words where possible, tiny separate islands otherwise. */
function wlcLayout(words) {
  var ws = words.slice().sort(function (a, b) { return b.length - a.length; });
  var cells = {}, placed = [];
  function key(x, y) { return x + ',' + y; }
  function canPlace(w, x, y, d) {
    var dx = d ? 0 : 1, dy = d ? 1 : 0, cross = 0, k;
    if (cells[key(x - dx, y - dy)] || cells[key(x + dx * w.length, y + dy * w.length)]) return -1;
    for (var i = 0; i < w.length; i++) {
      var cx = x + dx * i, cy = y + dy * i, c = cells[key(cx, cy)];
      if (c) { if (c.ch !== w[i] || c.dirs[d]) return -1; cross++; }
      else {
        var n1 = cells[key(cx + dy, cy + dx)], n2 = cells[key(cx - dy, cy - dx)];
        if (n1 || n2) return -1;
      }
    }
    return cross;
  }
  function put(w, x, y, d) {
    var dx = d ? 0 : 1, dy = d ? 1 : 0;
    for (var i = 0; i < w.length; i++) { var k = key(x + dx * i, y + dy * i); if (!cells[k]) cells[k] = { ch: w[i], dirs: [0, 0] }; cells[k].dirs[d] = 1; }
    placed.push({ w: w, x: x, y: y, d: d });
  }
  function bounds(extra) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    Object.keys(cells).forEach(function (k) { var p = k.split(','); x0 = Math.min(x0, +p[0]); x1 = Math.max(x1, +p[0]); y0 = Math.min(y0, +p[1]); y1 = Math.max(y1, +p[1]); });
    if (extra) { x0 = Math.min(x0, extra.x0); x1 = Math.max(x1, extra.x1); y0 = Math.min(y0, extra.y0); y1 = Math.max(y1, extra.y1); }
    return { x0: x0, y0: y0, x1: x1, y1: y1 };
  }
  put(ws[0], 0, 0, 0);
  for (var n = 1; n < ws.length; n++) {
    var w = ws[n], best = null, bs = -1e9;
    for (var p = 0; p < placed.length; p++) {
      var pw = placed[p], d = 1 - pw.d;
      for (var i = 0; i < pw.w.length; i++) for (var j = 0; j < w.length; j++) {
        if (pw.w[i] !== w[j]) continue;
        var x = pw.d ? pw.x - j : pw.x + i, y = pw.d ? pw.y + i : pw.y - j;
        var cr = canPlace(w, x, y, d); if (cr < 1) continue;
        var dx = d ? 0 : 1, dy = d ? 1 : 0, b = bounds({ x0: x, y0: y, x1: x + dx * (w.length - 1), y1: y + dy * (w.length - 1) });
        var wd = b.x1 - b.x0 + 1, ht = b.y1 - b.y0 + 1, sc = cr * 10 - Math.max(wd, ht) * 3 - Math.abs(wd - ht) * 2;
        if (sc > bs) { bs = sc; best = [x, y, d]; }
      }
    }
    if (!best) { var b2 = bounds(); best = [b2.x0, b2.y1 + 2, 0]; }
    put(w, best[0], best[1], best[2]);
  }
  var b = bounds(); placed.forEach(function (q) { q.x -= b.x0; q.y -= b.y0; });
  return { placed: placed, cols: b.x1 - b.x0 + 1, rows: b.y1 - b.y0 + 1 };
}

(function () {
  'use strict';
  var C = window.Core, TGB = window.TGFB, W = 400, H = 700;
  var LV = [{"l":"CAT","w":["act","cat"],"b":[]},{"l":"TEA","w":["eat","tea","ate"],"b":[]},{"l":"ARM","w":["arm","ram","mar"],"b":[]},{"l":"POT","w":["pot","top","opt"],"b":[]},{"l":"STAR","w":["star","rat","sat","tar","art"],"b":["arts","rats"]},{"l":"LAMP","w":["lamp","palm","map","lap","pal"],"b":["alp"]},{"l":"NOTE","w":["note","tone","ten","net","toe","one"],"b":["eon","not","ton"]},{"l":"SNOW","w":["snow","owns","now","own","won","sow"],"b":["son"]},{"l":"PEAR","w":["pear","reap","pare","ape","are","ear","pea"],"b":["era","par","rap","rep"]},{"l":"TIDE","w":["tide","diet","edit","tie","die"],"b":["tied"]},{"l":"PLANT","w":["plant","plan","pant","pat","lap","ant","tan"],"b":["alp","nap","pal","pan","tap"]},{"l":"HEART","w":["heart","earth","hate","heat","hear","tear","rate"],"b":["are","art","ate","ear","eat","era","hare","hat","hater","her","rat","tar","tea"]},{"l":"STONE","w":["stone","notes","tones","onset","set","net","ten","one"],"b":["eon","eons","nest","nets","nose","not","note","ones","sent","snot","son","tens","toe","toes","ton","tone"]},{"l":"BREAD","w":["bread","beard","bear","read","dare","bare"],"b":["are","bad","bar","bared","bed","dear","ear","era","red"]},{"l":"CLOUD","w":["cloud","could","loud","old","cod"],"b":[]},{"l":"DREAM","w":["dream","armed","made","dear","read","mare"],"b":["are","arm","dam","dare","ear","era","mad","mar","ram","ream","red"]},{"l":"SMILE","w":["smile","miles","slime","lime","mile","isle"],"b":["elm","lie","slim"]},{"l":"TRAIN","w":["train","rain","rant","air","tin","ran"],"b":["ant","art","nit","rat","tan","tar"]},{"l":"WATER","w":["water","wear","rate","tear","wet","war","are"],"b":["art","ate","ear","eat","era","rat","tar","tea"]},{"l":"GRAPE","w":["grape","gear","page","pear","age","rap"],"b":["ape","are","ear","era","gap","par","pare","pea","peg","rag","rage","reap","rep"]},{"l":"PLANET","w":["planet","plane","panel","plant","plate","petal","lane"],"b":["alp","ant","ape","ate","eat","lap","late","lean","leap","lent","let","nap","neat","net","pal","pale","pan","pane","pant","pat","pea","peal","pelt","pen","pet","plan","plea","tale","tan","tap","tape","tea","teal","ten"]},{"l":"MASTER","w":["master","stream","steam","tame","mast","mate","tram"],"b":["are","arm","art","arts","aster","ate","ear","east","eat","eats","era","mar","mare","mart","mat","meat","met","ram","rat","rate","rates","rats","ream","rest","same","sat","sate","sea","seat","set","star","stare","stem","tamer","tar","tea","team","tear","tears","teas","term"]},{"l":"FRIEND","w":["friend","fried","fire","find","fine","ride","fend"],"b":["den","die","diner","dire","end","fed","fern","fin","finder","fir","nerd","red","rid","rind"]},{"l":"STRONG","w":["strong","snort","tongs","song","sort"],"b":["got","nor","not","rot","rots","snot","son","ton","tong","torn"]},{"l":"GARDEN","w":["garden","danger","grand","anger","range","drag","near"],"b":["are","dare","dean","dear","den","ear","earn","end","era","gander","gear","nag","nerd","rag","rage","ran","ranged","read","red"]},{"l":"CASTLE","w":["castle","scale","least","steal","slate","case","cast"],"b":["act","acts","ate","cat","cats","cleat","east","eat","eats","lace","late","lest","let","lets","sale","salt","sat","sate","scat","sea","seal","seat","set","stale","tale","tales","tea","teal","teas"]},{"l":"SILVER","w":["silver","sliver","liver","lives","evil","vile","rise"],"b":["isle","lie","live","sir","sire","veil","vie"]},{"l":"BRIGHT","w":["bright","right","girth","grit","bit","rib"],"b":["big","bight","hit","rig"]},{"l":"THREAD","w":["thread","hatred","death","tread","trade","dart","heat"],"b":["are","art","ate","dare","dear","drat","ear","earth","eat","era","had","hare","hat","hate","hater","head","hear","heard","heart","her","rat","rate","read","red","tad","tar","tea","tear"]},{"l":"WINTER","w":["winter","write","twine","wine","wire","tire","rent"],"b":["inert","net","new","newt","nit","ten","tern","tie","tier","tin","twin","went","wet","win","wit","wren","writ"]},{"l":"ORANGE","w":["orange","organ","groan","anger","range","gone","near"],"b":["are","argon","ear","earn","eon","era","gear","nag","nor","oar","one","ore","rag","rage","ran"]},{"l":"MARKET","w":["market","maker","take","make","rake","mark","meat","team","tame"],"b":["are","arm","art","ate","ear","eat","era","mar","mare","mart","mat","mate","met","ram","rat","rate","ream","tamer","tar","tea","teak","tear","term","tram"]}];
  var lvIdx = 0, lv, layout, letters, order, found, bonusFound, chain, dragging, tapMode, timeLeft, flips, hinted, wave, cleared, clearT, adBusy, shakeW, badFlash, bgL = [], coinsShown = 0, L = {}, curWord = '';
  function lvl(i) { return LV[i < LV.length ? i : 10 + (i - LV.length) % (LV.length - 10)]; }
  function setLevel(i) {
    lvIdx = i; lv = lvl(i); layout = wlcLayout(lv.w); letters = lv.l.split(''); order = letters.map(function (_, k) { return k; });
    found = {}; bonusFound = {}; chain = []; dragging = false; tapMode = false; flips = {}; hinted = {}; wave = null; cleared = false; clearT = 0; shakeW = 0; badFlash = 0; curWord = '';
    timeLeft = Math.min(40 + 22 * lv.w.length, 220); computeLayout();
    var ex = C.menuExtra(); if (ex) ex.innerHTML = '<div class="stats"><span>🧩 Level <b>' + (lvIdx + 1) + '</b> / ' + LV.length + (lvIdx >= LV.length ? '+' : '') + '</span></div>';
  }
  function shuffleWheel() { for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; } }
  function computeLayout() {
    var wide = W > H * 1.1;
    L.wide = wide; var n = letters.length;
    if (wide) { L.R = Math.min(W * 0.2, H * 0.32, 170); L.cx = W * 0.74; L.cy = H * 0.56; L.gx = 24; L.gy = 124; L.gw = W * 0.5 - 40; L.gh = H - 124 - 24; L.py = L.cy - L.R - 42; }
    else { L.R = Math.max(70, Math.min(W * 0.34, H * 0.165, 150)); L.cx = W / 2; L.cy = H - L.R - 84; L.py = L.cy - L.R - 36; L.gx = 12; L.gy = 142; L.gw = W - 24; L.gh = L.py - 30 - L.gy; }
    L.cell = Math.max(18, Math.min(L.gw / layout.cols, L.gh / layout.rows, 64));
    L.ox = L.gx + (L.gw - L.cell * layout.cols) / 2; L.oy = L.gy + (L.gh - L.cell * layout.rows) / 2;
    L.lr = Math.min(L.R * 0.24, 36); L.hint = [L.wide ? L.cx - L.R - 10 : 44, H - 44]; L.skip = [L.wide ? L.cx + L.R + 10 : W - 44, H - 44];
    if (L.wide) { L.hint = [L.cx - 90, H - 44]; L.skip = [L.cx + 90, H - 44]; L.py = Math.max(110, L.cy - L.R - 52); }
  }
  function lpos(k) { var n = letters.length, a = -Math.PI / 2 + k * 2 * Math.PI / n, r = L.R * 0.66; return [L.cx + Math.cos(a) * r, L.cy + Math.sin(a) * r]; }
  function cellKey(x, y) { return x + ',' + y; }
  function wordCells(p) { var r = []; for (var k = 0; k < p.w.length; k++) r.push([p.x + (p.d ? 0 : k), p.y + (p.d ? k : 0), p.w[k]]); return r; }
  function cellState(x, y) { // 'full' if some found word covers it
    for (var i = 0; i < layout.placed.length; i++) { var p = layout.placed[i]; if (!found[p.w]) continue; var cs = wordCells(p); for (var k = 0; k < cs.length; k++) if (cs[k][0] === x && cs[k][1] === y) return 2; }
    return hinted[cellKey(x, y)] ? 1 : 0;
  }
  var PENT = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
  function tick(i) { C.tone(PENT[i % PENT.length], 0.18, 'triangle', 0.1); }
  function submit() {
    var w = chain.map(function (k) { return letters[order[k]]; }).join('').toLowerCase(); var wasTap = tapMode; chain = []; tapMode = false; curWord = '';
    if (w.length < 3) { if (w.length) { badFlash = 0.4; C.sfx('hit'); C.toast('Words need 3+ letters'); } return; }
    var p = null; layout.placed.forEach(function (q) { if (q.w === w) p = q; });
    if (p) {
      if (found[w]) { shakeW = 0.4; C.sfx('hit'); C.toast('Already found'); return; }
      found[w] = 1; var cs = wordCells(p), base = performance.now() / 1000;
      cs.forEach(function (c, k) { flips[cellKey(c[0], c[1])] = { t: -k * 0.1 }; var X = L.ox + (c[0] + .5) * L.cell, Y = L.oy + (c[1] + .5) * L.cell; setTimeout(function () { C.burst(X, Y, '#ffca28', 6, 180, 0.6, 3); C.sfx('coin', k); }, k * 100); });
      var pts = C.hit(w.length * 10, L.ox + L.cell * (p.x + (p.d ? .5 : w.length / 2)), L.oy + L.cell * (p.y - 0.2 + (p.d ? 0 : 0)));
      C.save.coins += w.length; timeLeft += 6; C.text(W / 2, L.py - 28, '+' + w.length + ' 🪙', '#ffd84a', 22); C.haptic('medium');
      if (Object.keys(found).length === lv.w.length) levelDone();
    } else if (lv.b.indexOf(w) >= 0 || lv.w.indexOf(w) >= 0) {
      if (bonusFound[w] || found[w]) { shakeW = 0.4; C.toast('Already found'); return; }
      bonusFound[w] = 1; C.hit(15, W / 2, L.py - 40); C.save.coins += 5; timeLeft += 4; C.text(W / 2, L.py - 62, '⭐ BONUS WORD +5 🪙', '#ffd84a', 20); C.sfx('win'); C.burst(L.cx, L.py, '#ffd84a', 18, 260, 0.7, 3.5); C.persist();
    } else { shakeW = 0.4; badFlash = 0.4; C.missCombo(); C.sfx('hit'); C.haptic('error'); C.toast(wasTap || w.length ? '“' + w.toUpperCase() + '” is not in the list' : ''); }
  }
  function levelDone() {
    cleared = true; clearT = 2.0; wave = 0; var bonus = Math.round(timeLeft * 2); C.score += 50 + bonus; C.save.coins += 10;
    var ex = C.save.extra; ex.wlcLevel = lvIdx + 1; ex.wlcBest = Math.max(ex.wlcBest || 0, lvIdx + 1); C.persist();
    C.text(W / 2, H * 0.3, 'LEVEL ' + (lvIdx + 1) + ' COMPLETE!', '#7dff9a', 32); C.text(W / 2, H * 0.3 + 34, '+' + (50 + bonus) + ' · +10 🪙', '#ffd84a', 22);
    [523, 659, 784, 1047, 1319].forEach(function (f, i) { C.tone(f, 0.4, 'sine', 0.1, 0, i * 0.1); }); C.haptic('success'); C.shake(5, 0.25);
    for (var i = 0; i < 30; i++) C.burst(Math.random() * W, H * 0.25 + Math.random() * 120, 'hsl(' + (i * 41 % 360) + ',90%,60%)', 1, 300, 1, 4, 500);
  }
  function hitLetter(x, y) { for (var k = 0; k < letters.length; k++) { var p = lpos(k); if (Math.hypot(x - p[0], y - p[1]) < L.lr * 1.2) return k; } return -1; }
  function useHint() {
    if (cleared) return; var cand = []; layout.placed.forEach(function (p) { if (found[p.w]) return; wordCells(p).forEach(function (c) { if (!hinted[cellKey(c[0], c[1])] && cellState(c[0], c[1]) < 2) cand.push(c); }); });
    if (!cand.length) { C.toast('No hints needed!'); return; }
    var c = cand[Math.floor(Math.random() * cand.length)]; hinted[cellKey(c[0], c[1])] = 1; flips[cellKey(c[0], c[1])] = { t: 0 }; C.sfx('win'); C.burst(L.ox + (c[0] + .5) * L.cell, L.oy + (c[1] + .5) * L.cell, '#9fe8ff', 12, 200, 0.6, 3);
  }
  function askHint() {
    if (adBusy) return; if (C.save.coins >= 40) { C.save.coins -= 40; C.persist(); useHint(); return; }
    adBusy = true; TGB.showRewarded('hint').then(function (ok) { adBusy = false; if (ok && C.state === 'play') useHint(); else if (!ok) C.toast('Ad not available'); });
  }
  function askSkip() {
    if (adBusy || cleared) return; adBusy = true;
    TGB.showRewarded('skip').then(function (ok) { adBusy = false; if (ok && C.state === 'play') { C.toast('⏭ Level skipped'); var ex = C.save.extra; ex.wlcLevel = lvIdx + 1; C.persist(); setLevel(lvIdx + 1); C.sfx('whoosh'); } else if (!ok) C.toast('Ad not available'); });
  }
  var G = {
    init: function () { for (var i = 0; i < 18; i++) bgL.push({ x: Math.random(), y: Math.random(), s: 30 + Math.random() * 70, c: 'ABCDEFGHIKLMNOPRSTW'[i], v: 0.01 + Math.random() * 0.02 }); setLevel(0); },
    onLoad: function () { setLevel(Math.min(C.save.extra.wlcLevel || 0, 400)); },
    resize: function (w, h) { W = w; H = h; if (lv) computeLayout(); },
    start: function () { setLevel(Math.min(C.save.extra.wlcLevel || 0, 400)); },
    revive: function () { timeLeft = 30; chain = []; tapMode = false; C.text(W / 2, H * 0.3, '+30s', '#ffd84a', 30); },
    onDown: function (x, y) {
      if (Math.hypot(x - L.hint[0], y - L.hint[1]) < 34) { askHint(); return; }
      if (Math.hypot(x - L.skip[0], y - L.skip[1]) < 34) { askSkip(); return; }
      if (cleared) return;
      if (Math.hypot(x - L.cx, y - L.cy) < L.R * 0.22) { shuffleWheel(); chain = []; tapMode = false; C.sfx('whoosh'); C.haptic('light'); return; }
      if (tapMode && chain.length >= 1 && Math.abs(y - L.py) < 26 && Math.abs(x - L.cx) < 150) { submit(); return; }
      var k = hitLetter(x, y);
      if (tapMode) {
        if (k < 0) { chain = []; tapMode = false; return; }
        var at = chain.indexOf(k);
        if (at === chain.length - 1 && chain.length > 1) submit(); else if (at >= 0) chain.length = at + 1; else { chain.push(k); tick(chain.length); C.haptic('light'); }
        return;
      }
      if (k >= 0) { chain = [k]; dragging = true; tick(0); C.haptic('light'); }
    },
    onMove: function (x, y, id, down) {
      if (!dragging || !down) return; var k = hitLetter(x, y); if (k < 0) return; var at = chain.indexOf(k);
      if (at < 0) { chain.push(k); tick(chain.length - 1); C.haptic('light'); } else if (at === chain.length - 2) { chain.pop(); C.sfx('tap'); }
    },
    onUp: function () { if (!dragging) return; dragging = false; if (chain.length >= 2) submit(); else if (chain.length === 1) tapMode = true; },
    onKey: function (e) {
      if (cleared) return; var k = e.key;
      if (k === 'Enter') submit(); else if (k === 'Backspace') chain.pop(); else if (k === ' ') { shuffleWheel(); chain = []; }
      else if (/^[a-zA-Z]$/.test(k)) { for (var i = 0; i < letters.length; i++) if (letters[order[i]].toLowerCase() === k.toLowerCase() && chain.indexOf(i) < 0) { chain.push(i); tapMode = true; tick(chain.length - 1); break; } }
    },
    idle: function () { },
    update: function (dt) {
      if (!adBusy && !cleared) { timeLeft -= dt; if (timeLeft <= 0) { timeLeft = 0; C.over(); return; } }
      if (shakeW > 0) shakeW -= dt; if (badFlash > 0) badFlash -= dt;
      Object.keys(flips).forEach(function (k) { var f = flips[k]; f.t += dt * 2.2; if (f.t > 1.2) f.t = 1.2; });
      if (cleared) { wave += dt; clearT -= dt; if (clearT <= 0) { setLevel(lvIdx + 1); C.sfx('start'); C.text(W / 2, H * 0.32, 'LEVEL ' + (lvIdx + 1), '#fff', 34); } }
    },
    draw: function (c, w, h, t) {
      var g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0d1b3d'); g.addColorStop(1, '#1f0f3d'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.textAlign = 'center'; c.textBaseline = 'middle'; bgL.forEach(function (b) { c.fillStyle = 'rgba(255,255,255,.035)'; c.font = '900 ' + b.s * 2 + 'px system-ui'; c.fillText(b.c, b.x * w, ((b.y + t * b.v) % 1.2 - 0.1) * h); });
      c.textBaseline = 'alphabetic';
      // timer + level
      var bw = Math.min(w - 28, 520), bx = (w - bw) / 2, tf = Math.max(0, timeLeft / Math.min(40 + 22 * lv.w.length + 60, 280)); if (L.wide) { bx = 24; bw = w * 0.5 - 40; }
      c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(bx, 106, bw, 8); c.fillStyle = timeLeft < 15 ? '#ff5a5a' : '#46e8c8'; c.fillRect(bx, 106, bw * Math.min(1, tf), 8);
      c.font = '800 13px system-ui'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText('LEVEL ' + (lvIdx + 1), bx, 130); c.textAlign = 'right'; c.fillText(Math.ceil(timeLeft) + 's  ·  🪙 ' + C.save.coins + '  ·  ⭐ ' + Object.keys(bonusFound).length, bx + bw, 130);
      // grid
      var cs = L.cell, x, y; var fs = Math.round(cs * 0.6);
      var slots = {}; layout.placed.forEach(function (p) { wordCells(p).forEach(function (cc) { slots[cellKey(cc[0], cc[1])] = cc[2]; }); });
      Object.keys(slots).forEach(function (k) {
        var p = k.split(','), X = L.ox + (+p[0]) * cs, Y = L.oy + (+p[1]) * cs, st = cellState(+p[0], +p[1]), f = flips[k], sx = 1, show = st;
        var pre = hinted[k] ? 1 : 0; if (f && f.t < 1) { if (f.t < 0) { show = pre; } else { sx = Math.abs(Math.cos(f.t * Math.PI)); show = f.t < 0.5 ? pre : st; } }
        var bounce = 0; if (wave != null && cleared) { var dd = wave - ((+p[0]) + (+p[1])) * 0.07; if (dd > 0 && dd < 0.5) bounce = -Math.sin(dd / 0.5 * Math.PI) * cs * 0.3; }
        c.save(); c.translate(X + cs / 2, Y + cs / 2 + bounce); c.scale(Math.max(0.02, sx), 1);
        var r = cs * 0.16, hs = cs / 2 - 2;
        if (show === 2) { var tg = c.createLinearGradient(-hs, -hs, hs, hs); tg.addColorStop(0, '#ffe082'); tg.addColorStop(1, '#ff9a3c'); c.fillStyle = tg; }
        else if (show === 1) c.fillStyle = 'rgba(120,200,255,.3)'; else c.fillStyle = 'rgba(255,255,255,.1)';
        rr(c, -hs, -hs, hs * 2, hs * 2, r); c.fill(); c.strokeStyle = show === 2 ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.25)'; c.lineWidth = 1.5; c.stroke();
        if (show) { c.fillStyle = show === 2 ? '#3a1d00' : 'rgba(255,255,255,.7)'; c.font = '900 ' + fs + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(slots[k].toUpperCase(), 0, 1); c.textBaseline = 'alphabetic'; }
        c.restore();
      });
      // preview
      var word = chain.map(function (k) { return letters[order[k]]; }).join('').toUpperCase(), sh = shakeW > 0 ? Math.sin(shakeW * 60) * 8 * shakeW / 0.4 : 0;
      if (word) { c.font = '900 28px system-ui'; var tw = c.measureText(word).width + 40; c.fillStyle = badFlash > 0 ? 'rgba(255,80,80,.5)' : 'rgba(255,255,255,.16)'; rr(c, L.cx - tw / 2 + sh, L.py - 24, tw, 48, 24); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(word, L.cx + sh, L.py + 2); c.textBaseline = 'alphabetic'; if (tapMode && chain.length > 1) { c.font = '700 11px system-ui'; c.fillStyle = '#ffd84a'; c.fillText('tap word to submit', L.cx, L.py + 40); } }
      else if (shakeW <= 0) { c.font = '700 13px system-ui'; c.fillStyle = 'rgba(255,255,255,.5)'; c.textAlign = 'center'; c.fillText('Swipe letters to link a word', L.cx, L.py + 4); }
      // wheel
      var wg = c.createRadialGradient(L.cx, L.cy, 10, L.cx, L.cy, L.R); wg.addColorStop(0, 'rgba(255,255,255,.14)'); wg.addColorStop(1, 'rgba(255,255,255,.06)'); c.fillStyle = wg; c.beginPath(); c.arc(L.cx, L.cy, L.R, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; c.stroke();
      if (chain.length > 1) { c.strokeStyle = '#ffca28'; c.lineWidth = L.lr * 0.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = '#ffca28'; c.shadowBlur = 12; c.beginPath(); chain.forEach(function (k, i) { var p = lpos(k); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); c.shadowBlur = 0; }
      for (var k = 0; k < letters.length; k++) {
        var p = lpos(k), on = chain.indexOf(k) >= 0; c.beginPath(); c.arc(p[0], p[1], L.lr, 0, 6.3); c.fillStyle = on ? '#ffca28' : 'rgba(255,255,255,.92)'; c.fill();
        c.fillStyle = on ? '#3a1d00' : '#1a1a3a'; c.font = '900 ' + Math.round(L.lr * 1.15) + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(letters[order[k]], p[0], p[1] + 2); c.textBaseline = 'alphabetic';
      }
      c.beginPath(); c.arc(L.cx, L.cy, L.R * 0.2, 0, 6.3); c.fillStyle = 'rgba(70,232,200,.25)'; c.fill(); c.strokeStyle = '#46e8c8'; c.lineWidth = 2; c.stroke(); c.font = Math.round(L.R * 0.2) + 'px system-ui'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🔀', L.cx, L.cy + 2); c.textBaseline = 'alphabetic';
      // buttons
      [[L.hint, '💡', C.save.coins >= 40 ? '40 🪙' : '🎬 AD'], [L.skip, '⏭', '🎬 SKIP']].forEach(function (b) {
        c.beginPath(); c.arc(b[0][0], b[0][1], 27, 0, 6.3); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(); c.strokeStyle = '#ffb44a'; c.lineWidth = 2.5; c.stroke(); c.font = '22px system-ui'; c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.fillText(b[1], b[0][0], b[0][1] + 1); c.textBaseline = 'alphabetic'; c.font = '800 10px system-ui'; c.fillStyle = '#ffb44a'; c.fillText(b[2], b[0][0], b[0][1] - 33);
      });
    }
  };
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  C.dbg = function () { return { lv: lvIdx, letters: letters, order: order, pos: letters.map(function (_, k) { return lpos(k); }), words: lv.w, bonus: lv.b, found: Object.keys(found), cleared: cleared, time: timeLeft }; };
  C.init({ slug: 'word-link-cascade', title: 'Word Link Cascade', tagline: 'Link letters on the wheel to fill the crossword!', hint: 'Swipe across letters (or tap them) · find bonus words for 🪙', accent: '#4dd0e1', accent2: '#ffca28', defaultTarget: 300, comboWindow: 12, reviveLabel: '🎬 +30s Revive (watch ad)', overTitle: "TIME'S UP!" }, G);
})();
