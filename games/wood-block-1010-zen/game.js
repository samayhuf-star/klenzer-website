(function () {
  'use strict';
  var C = window.Core, TGB = window.TGFB, W = 400, H = 700, N = 10;
  var bx = 0, by = 0, cell = 30, trayY = 0, trayS = 20, slotW = 100, btnY = 0;
  var board, tray, sel = -1, drag = null, hover = null, undoSt = null, freeUndo = 1, freeShuf = 1, clearAnim = [], placeAnim = [], chain = 0, dead = false, busy = false;
  var SHAPES = [
    [[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]],
    [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
    [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
    [[0, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]], [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
    [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
    [[0, 0], [1, 0], [2, 0], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 1], [0, 2]], [[1, 0], [0, 1], [1, 1], [1, 2]]
  ];
  var WEIGHT = SHAPES.map(function (s) { return s.length <= 2 ? 1.4 : s.length === 3 ? 1.3 : s.length === 4 ? 1.1 : s.length === 9 ? 0.5 : 0.8; });
  var WOODS = [['#e8b878', '#c98c4a', '#9a6428'], ['#d9a066', '#b87333', '#8a5220'], ['#f0c88e', '#d49a58', '#a8702e'], ['#c98a5a', '#a0623a', '#7a4426'], ['#e6c08a', '#b8884a', '#8c5f2c'], ['#d2a679', '#a87a4c', '#7d5530']];
  var bg = [];
  function dims(s) { var w = 0, h = 0; s.forEach(function (p) { w = Math.max(w, p[0] + 1); h = Math.max(h, p[1] + 1); }); return [w, h]; }
  function newBoard() { var b = []; for (var i = 0; i < N; i++) { b.push([]); for (var j = 0; j < N; j++) b[i].push(-1); } return b; }
  function fits(b, s, cx, cy) { for (var k = 0; k < s.length; k++) { var x = cx + s[k][0], y = cy + s[k][1]; if (x < 0 || y < 0 || x >= N || y >= N || b[y][x] >= 0) return false; } return true; }
  function canPlaceAnywhere(b, s) { for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (fits(b, s, x, y)) return true; return false; }
  function pick() { var t = 0, i; WEIGHT.forEach(function (w) { t += w; }); var r = Math.random() * t; for (i = 0; i < SHAPES.length; i++) { r -= WEIGHT[i]; if (r <= 0) break; } i = Math.min(i, SHAPES.length - 1); return { shape: SHAPES[i], col: Math.floor(Math.random() * WOODS.length), used: false }; }
  function deal() {
    for (var tries = 0; tries < 30; tries++) {
      var t = [pick(), pick(), pick()];
      if (t.some(function (p) { return canPlaceAnywhere(board, p.shape); }) || tries === 29) { tray = t; return; }
    }
  }
  function cloneBoard(b) { return b.map(function (r) { return r.slice(); }); }
  function snap() { undoSt = { board: cloneBoard(board), tray: tray.map(function (p) { return { shape: p.shape, col: p.col, used: p.used }; }), score: C.score }; }
  function reset() { board = newBoard(); deal(); sel = -1; drag = null; hover = null; undoSt = null; freeUndo = 1; freeShuf = 1; clearAnim = []; placeAnim = []; chain = 0; dead = false; busy = false; }
  function layout() {
    var pad = 12, top = 114, bottomNeed = 210;
    var B = Math.min(W - pad * 2, H - top - bottomNeed, 520); B = Math.max(B, 200); cell = B / N; bx = (W - B) / 2; by = top;
    var ty0 = by + B + 14, avail = H - 96 - ty0; slotW = Math.min(W - 24, 540) / 3;
    trayS = Math.max(12, Math.min(cell * 0.66, slotW / 5.6, avail / 5.3)); trayY = ty0 + avail / 2; btnY = H - 56;
  }
  function slotCenter(i) { return [W / 2 + (i - 1) * slotW, trayY]; }
  function pieceRect(i) { var c = slotCenter(i); return { x: c[0] - slotW / 2, y: c[1] - trayS * 2.8, w: slotW, h: trayS * 5.6 }; }
  function btnPos(k) { var w = Math.min(W - 24, 540); return [W / 2 + (k - 0.5) * Math.min(w / 2, 190), btnY]; }
  function woodTile(c, x, y, s, ci, a, glow) {
    var w = WOODS[ci % WOODS.length]; var g = c.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, w[0]); g.addColorStop(0.55, w[1]); g.addColorStop(1, w[2]);
    c.globalAlpha = a == null ? 1 : a; c.fillStyle = g; rr(c, x + 1, y + 1, s - 2, s - 2, s * 0.14); c.fill();
    c.strokeStyle = 'rgba(255,240,210,.45)'; c.lineWidth = Math.max(1, s * 0.05); c.beginPath(); c.moveTo(x + s * 0.14, y + s * 0.1); c.lineTo(x + s * 0.86, y + s * 0.1); c.stroke();
    c.strokeStyle = 'rgba(60,30,8,.22)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + s * 0.18, y + s * 0.38); c.bezierCurveTo(x + s * 0.4, y + s * 0.3, x + s * 0.6, y + s * 0.5, x + s * 0.84, y + s * 0.42); c.moveTo(x + s * 0.16, y + s * 0.68); c.bezierCurveTo(x + s * 0.4, y + s * 0.6, x + s * 0.6, y + s * 0.76, x + s * 0.86, y + s * 0.66); c.stroke();
    if (glow) { c.fillStyle = 'rgba(255,255,255,' + glow + ')'; rr(c, x + 1, y + 1, s - 2, s - 2, s * 0.14); c.fill(); }
    c.globalAlpha = 1;
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function wood(n, k) { // soft wood click + chime
    C.noise(0.05, 0.22, 1100 + (k || 0) * 60); C.tone(180 + (k || 0) * 14, 0.09, 'triangle', 0.16, 110);
  }
  var PENT = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568];
  function chime(n) { for (var i = 0; i < n; i++) C.tone(PENT[Math.min(i + chain, PENT.length - 1)], 0.5, 'sine', 0.11, 0, i * 0.08); C.tone(PENT[0] / 2, 0.6, 'triangle', 0.08); }
  function cellAt(x, y) { var cx = Math.floor((x - bx) / cell), cy = Math.floor((y - by) / cell); return (cx >= 0 && cy >= 0 && cx < N && cy < N) ? [cx, cy] : null; }
  function anchorFor(i, cx, cy) { var d = dims(tray[i].shape); return [cx - Math.floor(d[0] / 2), cy - Math.floor(d[1] / 2)]; }
  function place(i, ox, oy) {
    var p = tray[i]; if (!p || p.used || !fits(board, p.shape, ox, oy)) return false;
    snap(); p.used = true; sel = -1;
    p.shape.forEach(function (q) { var x = ox + q[0], y = oy + q[1]; board[y][x] = p.col; placeAnim.push({ x: x, y: y, t: 0 }); });
    wood('place', p.shape.length); C.haptic('light');
    var cx0 = bx + (ox + dims(p.shape)[0] / 2) * cell, cy0 = by + (oy + dims(p.shape)[1] / 2) * cell;
    C.add(p.shape.length, cx0, cy0 - 10);
    // clears
    var rows = [], cols = [], y, x;
    for (y = 0; y < N; y++) if (board[y].every(function (v) { return v >= 0; })) rows.push(y);
    for (x = 0; x < N; x++) { var full = true; for (y = 0; y < N; y++) if (board[y][x] < 0) { full = false; break; } if (full) cols.push(x); }
    var L = rows.length + cols.length;
    if (L > 0) {
      chain++; var cells = {}; rows.forEach(function (r) { for (var i2 = 0; i2 < N; i2++) cells[r * 10 + i2] = 1; }); cols.forEach(function (c2) { for (var j = 0; j < N; j++) cells[j * 10 + c2] = 1; });
      var keys = Object.keys(cells), mult = L * (1 + (chain - 1) * 0.5), pts = Math.round(keys.length * 10 * mult);
      keys.forEach(function (k, idx) {
        var cy2 = Math.floor(k / 10), cx2 = k % 10, col = board[cy2][cx2]; board[cy2][cx2] = -1;
        clearAnim.push({ x: cx2, y: cy2, t: -idx * 0.012, col: col });
        C.burst(bx + (cx2 + .5) * cell, by + (cy2 + .5) * cell, WOODS[col % WOODS.length][0], 5, 200, 0.7, 3.2, 520);
      });
      C.score += pts; C.combo = chain; C.mult = Math.min(8, 1 + L);
      var label = ['', 'NICE', 'DOUBLE!', 'TRIPLE!!', 'QUAD!!!', 'ZEN MASTER!!', 'LEGENDARY!!'][Math.min(L, 6)];
      C.text(W / 2, by + cell * 4.2, label + ' +' + pts, '#ffe08a', 26 + L * 2);
      if (chain > 1) C.text(W / 2, by + cell * 5.4, 'CHAIN x' + chain, '#9be37a', 22);
      chime(Math.min(L + 2, 8)); C.shake(3 + L * 2.5, 0.3); C.haptic(L > 1 ? 'heavy' : 'medium');
      C.sfx('combo', Math.min(L, 5));
    } else chain = 0;
    if (tray.every(function (q) { return q.used; })) { deal(); }
    checkDead();
    return true;
  }
  function checkDead() {
    var any = tray.some(function (p) { return !p.used && canPlaceAnywhere(board, p.shape); });
    if (!any && !dead) { dead = true; setTimeout(function () { if (C.state === 'play') C.over(); }, 500); }
  }
  function doUndo() {
    if (!undoSt || dead) { C.toast('Nothing to undo'); return; }
    var run = function () { board = undoSt.board; tray = undoSt.tray; C.score = undoSt.score; undoSt = null; chain = 0; sel = -1; C.sfx('whoosh'); C.toast('↶ Undone'); };
    if (freeUndo > 0) { freeUndo--; run(); } else { TGB.showRewarded('undo').then(function (ok) { if (ok && undoSt) run(); else if (!ok) C.toast('Ad not available'); }); }
  }
  function doShuffle() {
    if (dead) return;
    var run = function () { var used = tray.map(function (p) { return p.used; }); deal(); if (used.some(function (u) { return u; }) && !used.every(function (u) { return u; })) tray.forEach(function (p, i) { if (used[i]) p.used = true; }); sel = -1; C.sfx('whoosh'); C.toast('🔀 New pieces'); checkDead(); };
    if (freeShuf > 0) { freeShuf--; run(); } else { TGB.showRewarded('shuffle').then(function (ok) { if (ok) run(); else C.toast('Ad not available'); }); }
  }
  function pieceAt(x, y) { for (var i = 0; i < 3; i++) { var r = pieceRect(i); if (!tray[i].used && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i; } return -1; }
  function previewAt(i, x, y, touchOff) {
    var d = dims(tray[i].shape), off = touchOff ? cell * 1.7 : 0;
    var gx = Math.round((x - d[0] * cell / 2 - bx) / cell), gy = Math.round((y - off - d[1] * cell / 2 - by) / cell);
    for (var r = 0; r <= 1; r++) for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) if (fits(board, tray[i].shape, gx + dx, gy + dy)) return [gx + dx, gy + dy, true];
    return [gx, gy, false];
  }
  var G = {
    init: function () { for (var i = 0; i < 24; i++) bg.push({ x: Math.random(), y: Math.random(), r: 40 + Math.random() * 120, a: 0.03 + Math.random() * 0.05 }); reset(); },
    resize: function (w, h) { W = w; H = h; layout(); },
    start: function () { reset(); layout(); C.toast('Drag pieces onto the board · or tap, then tap to place'); },
    revive: function () {
      // clear the 3 fullest rows to open space and deal fresh pieces
      var rs = [], i, j; for (i = 0; i < N; i++) rs.push([board[i].filter(function (v) { return v >= 0; }).length, i]);
      rs.sort(function (a, b) { return b[0] - a[0]; });
      for (var k = 0; k < 3; k++) { var y = rs[k][1]; for (j = 0; j < N; j++) { if (board[y][j] >= 0) { C.burst(bx + (j + .5) * cell, by + (y + .5) * cell, '#ffe08a', 4, 220, 0.7, 3, 400); board[y][j] = -1; } } }
      deal(); dead = false; sel = -1; undoSt = null; chain = 0; C.shake(8, 0.3); chime(5);
    },
    onDown: function (x, y, id) {
      if (dead) return;
      for (var k = 0; k < 2; k++) { var b = btnPos(k); if (Math.hypot(x - b[0], y - b[1]) < 34) { k === 0 ? doUndo() : doShuffle(); return; } }
      var i = pieceAt(x, y);
      if (i >= 0) { sel = i; drag = { i: i, x: x, y: y, sx: x, sy: y, moved: false, touch: true }; C.sfx('tap'); return; }
      if (sel >= 0) { var c = cellAt(x, y); if (c) { var a = anchorFor(sel, c[0], c[1]), ok = place(sel, a[0], a[1]); if (!ok) { // try near anchors
              var pv = previewAt(sel, x, y, false); if (pv[2]) place(sel, pv[0], pv[1]); else { C.sfx('hit'); C.toast("Doesn't fit there"); } } } else sel = -1; }
    },
    onMove: function (x, y, id, down) {
      if (drag) { drag.x = x; drag.y = y; if (Math.hypot(x - drag.sx, y - drag.sy) > 9) drag.moved = true; if (drag.moved) hover = previewAt(drag.i, x, y, true); }
      else if (sel >= 0 && !down) { hover = previewAt(sel, x, y, false); }
    },
    onUp: function (x, y) {
      if (!drag) return; var d = drag; drag = null;
      if (d.moved) { var pv = previewAt(d.i, x, y, true); hover = null; if (pv[2]) { place(d.i, pv[0], pv[1]); } else { sel = -1; C.sfx('whoosh'); } }
      else { /* tap: keep selected */ }
    },
    onKey: function (e) { if (e.key === 'u') doUndo(); if (e.key === 's') doShuffle(); },
    idle: function (dt) { },
    update: function (dt) {
      var i; for (i = placeAnim.length - 1; i >= 0; i--) { placeAnim[i].t += dt * 5; if (placeAnim[i].t >= 1) placeAnim.splice(i, 1); }
      for (i = clearAnim.length - 1; i >= 0; i--) { clearAnim[i].t += dt * 2.6; if (clearAnim[i].t >= 1) clearAnim.splice(i, 1); }
    },
    verdict: function (m) { return null; },
    draw: function (c, w, h, t) {
      var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a2414'); g.addColorStop(1, '#1c100a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      bg.forEach(function (b) { c.fillStyle = 'rgba(255,200,130,' + b.a + ')'; c.beginPath(); c.ellipse(b.x * w, b.y * h, b.r, b.r * 0.35, 0.2, 0, 6.3); c.fill(); });
      var B = cell * N;
      c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, bx - 8, by - 4, B + 16, B + 18, 16); c.fill();
      var fg = c.createLinearGradient(bx, by, bx, by + B); fg.addColorStop(0, '#6a4426'); fg.addColorStop(1, '#4a2e18'); c.fillStyle = fg; rr(c, bx - 8, by - 8, B + 16, B + 16, 16); c.fill();
      c.fillStyle = '#2b1a0e'; rr(c, bx - 2, by - 2, B + 4, B + 4, 8); c.fill();
      var y, x, i;
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
        c.fillStyle = (x + y) % 2 ? 'rgba(255,220,170,.07)' : 'rgba(255,220,170,.12)'; rr(c, bx + x * cell + 1.5, by + y * cell + 1.5, cell - 3, cell - 3, cell * 0.12); c.fill();
      }
      // ghost preview
      var pi = drag && drag.moved ? drag.i : sel;
      if (pi >= 0 && hover && tray[pi] && !tray[pi].used) {
        var hs = tray[pi].shape, okp = hover[2];
        hs.forEach(function (q) { var gx = hover[0] + q[0], gy = hover[1] + q[1]; if (gx < 0 || gy < 0 || gx >= N || gy >= N) return; c.fillStyle = okp ? 'rgba(160,255,140,.35)' : 'rgba(255,90,90,.28)'; rr(c, bx + gx * cell + 1.5, by + gy * cell + 1.5, cell - 3, cell - 3, cell * 0.12); c.fill(); });
        if (okp) { // highlight lines that would clear
          var tb = cloneBoard(board); hs.forEach(function (q) { tb[hover[1] + q[1]][hover[0] + q[0]] = 0; });
          for (y = 0; y < N; y++) if (tb[y].every(function (v) { return v >= 0; })) { c.fillStyle = 'rgba(255,230,120,.2)'; c.fillRect(bx, by + y * cell, B, cell); }
          for (x = 0; x < N; x++) { var f = true; for (y = 0; y < N; y++) if (tb[y][x] < 0) f = false; if (f) { c.fillStyle = 'rgba(255,230,120,.2)'; c.fillRect(bx + x * cell, by, cell, B); } }
        }
      }
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) if (board[y][x] >= 0) {
        var pa = 0; for (i = 0; i < placeAnim.length; i++) if (placeAnim[i].x === x && placeAnim[i].y === y) pa = 1 - placeAnim[i].t;
        woodTile(c, bx + x * cell, by + y * cell, cell, board[y][x], 1, pa * 0.5);
      }
      clearAnim.forEach(function (a) {
        if (a.t < 0) return; var s = cell * (1 + a.t * 0.5), o = 1 - a.t; c.save(); c.translate(bx + (a.x + .5) * cell, by + (a.y + .5) * cell); c.rotate(a.t * 0.6 * ((a.x + a.y) % 2 ? 1 : -1)); woodTile(c, -s / 2, -s / 2, s, a.col, o, 0.6 * o); c.restore();
      });
      // tray
      c.fillStyle = 'rgba(0,0,0,.25)'; var tw = Math.min(W - 24, 540); rr(c, (W - tw) / 2, trayY - trayS * 3, tw, trayS * 6, 18); c.fill();
      for (i = 0; i < 3; i++) {
        var p = tray[i]; if (p.used) continue; var d = dims(p.shape), cc = slotCenter(i), isDrag = drag && drag.moved && drag.i === i, dead1 = !canPlaceAnywhere(board, p.shape);
        var ss = isDrag ? cell : trayS, px = isDrag ? drag.x - d[0] * ss / 2 : cc[0] - d[0] * ss / 2, py = isDrag ? drag.y - cell * 1.7 - d[1] * ss / 2 : cc[1] - d[1] * ss / 2;
        if (sel === i && !isDrag) { c.fillStyle = 'rgba(255,224,138,.18)'; var rc = pieceRect(i); rr(c, rc.x + 4, rc.y + 4, rc.w - 8, rc.h - 8, 14); c.fill(); c.strokeStyle = '#ffe08a'; c.lineWidth = 2; c.stroke(); py -= 3 * Math.sin(t * 6) + 3; }
        p.shape.forEach(function (q) { woodTile(c, px + q[0] * ss, py + q[1] * ss, ss, p.col, dead1 && !isDrag ? 0.35 : 1); });
      }
      // buttons
      for (var k = 0; k < 2; k++) {
        var b = btnPos(k), free = k === 0 ? freeUndo : freeShuf, can = k === 0 ? !!undoSt : true;
        c.beginPath(); c.arc(b[0], b[1], 28, 0, 6.3); c.fillStyle = 'rgba(255,230,190,.12)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = can ? '#e8b878' : 'rgba(255,255,255,.2)'; c.stroke();
        c.globalAlpha = can ? 1 : 0.4; c.fillStyle = '#fff'; c.font = '24px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k ? '🔀' : '↶', b[0], b[1] + 1); c.globalAlpha = 1;
        c.font = '800 11px system-ui'; c.fillStyle = free > 0 ? '#9be37a' : '#ffb44a'; c.fillText(free > 0 ? 'FREE' : '🎬 AD', b[0], b[1] + 40);
      }
      c.textBaseline = 'alphabetic';
      c.fillStyle = 'rgba(255,230,190,.5)'; c.font = '700 12px system-ui'; c.textAlign = 'center';
      if (chain > 1) { c.fillStyle = '#9be37a'; c.fillText('CHAIN x' + chain, W / 2, by - 14); }
    }
  };
  C.dbg = function () { return { tray: tray.map(function (p, i) { return { used: p.used, c: slotCenter(i), n: p.shape.length }; }), cell: cell, bx: bx, by: by, dead: dead, chain: chain, board: board }; };
  C.init({ slug: 'wood-block-1010-zen', title: 'Wood Block 1010 Zen', tagline: 'Soothing wooden block puzzle. Clear lines, find your zen.', hint: 'Drag pieces (or tap piece, tap board) · fill rows & columns', accent: '#f0b46a', accent2: '#c97b3d', defaultTarget: 400, comboWindow: 99, reviveLabel: '🎬 Revive: clear 3 rows (watch ad)', overTitle: 'NO MOVES LEFT' }, G);
})();
