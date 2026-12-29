(function () {
  'use strict';
  var C = window.Core, W = 800, H = 600, R = 40, CX = 400, CY = 300, SQ = Math.sqrt(3);
  var cells = [], nb = [], board = [], pop = [], flights = [], nv = 2, bombs = 1, rerolls = 1, mode = null, busy = false, stepT = 0, active = -1, chain = 0, floaters = [];
  var COL = { 2: '#4cc9f0', 4: '#4895ef', 8: '#7b5cff', 16: '#c455ff', 32: '#ff4fd8', 64: '#ff4f7a', 128: '#ff7a3c', 256: '#ffb02e', 512: '#ffe14a', 1024: '#a6ff4a', 2048: '#5dff9a' };
  function colOf(v) { return COL[v] || '#ffffff'; }
  for (var q = -2; q <= 2; q++) for (var r = -2; r <= 2; r++) if (Math.abs(q + r) <= 2) cells.push({ q: q, r: r });
  cells.forEach(function (c, i) {
    nb[i] = []; cells.forEach(function (d, j) { var dq = d.q - c.q, dr = d.r - c.r; if (i !== j && Math.abs(dq) <= 1 && Math.abs(dr) <= 1 && Math.abs(dq + dr) <= 1) nb[i].push(j); });
  });
  function pos(i) { var c = cells[i]; return [CX + R * SQ * (c.q + c.r / 2), CY + R * 1.5 * c.r]; }
  function maxV() { return Math.max.apply(null, board.concat([2])); }
  function rollNext() {
    var m = maxV(), x = Math.random();
    if (m >= 64 && x < 0.08) return 16; if (m >= 16 && x < 0.2) return 8; if (x < 0.62) return 2; return 4;
  }
  function empties() { var e = []; board.forEach(function (v, i) { if (!v) e.push(i); }); return e; }
  function reset() {
    board = cells.map(function () { return 0; }); pop = cells.map(function () { return 0; }); flights = []; bombs = 1; rerolls = 1; mode = null; busy = false; chain = 0;
    var e = empties().sort(function () { return Math.random() - 0.5; }); for (var i = 0; i < 4; i++) { board[e[i]] = Math.random() < 0.7 ? 2 : 4; pop[e[i]] = 1; }
    nv = rollNext();
  }
  function hexPath(c, x, y, s) { c.beginPath(); for (var k = 0; k < 6; k++) { var a = Math.PI / 6 + k * Math.PI / 3 - Math.PI / 2 + Math.PI / 6 * 0; var px = x + s * Math.cos(a + Math.PI / 6 * 0), py = y + s * Math.sin(a); if (k) c.lineTo(px, py); else c.moveTo(px, py); } c.closePath(); }
  function hexPt(x, y, s, k) { var a = -Math.PI / 2 + k * Math.PI / 3; return [x + s * Math.cos(a), y + s * Math.sin(a)]; }
  function hex(c, x, y, s) { c.beginPath(); for (var k = 0; k < 6; k++) { var p = hexPt(x, y, s, k); if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } c.closePath(); }
  function tile(c, x, y, v, s, a) {
    var col = colOf(v); c.save(); c.globalAlpha = a == null ? 1 : a;
    c.shadowColor = col; c.shadowBlur = 16; var g = c.createLinearGradient(x, y - s, x, y + s); g.addColorStop(0, '#ffffffcc'); g.addColorStop(0.25, col); g.addColorStop(1, col);
    hex(c, x, y, s); c.fillStyle = g; c.fill(); c.shadowBlur = 0; c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke();
    c.fillStyle = '#fff'; c.font = '900 ' + Math.round(s * (v >= 1000 ? 0.62 : v >= 100 ? 0.76 : 0.95)) + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 4; c.fillText(v, x, y + s * 0.04); c.restore();
  }
  function cellAt(x, y) { var best = -1, bd = R * R * 0.85; for (var i = 0; i < cells.length; i++) { var p = pos(i), d = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y); if (d < bd) { bd = d; best = i; } } return best; }
  function btnPos(k) { return [CX + (k ? 1 : -1) * R * 3.3, CY + R * 5.3]; }
  function place(i) {
    board[i] = nv; pop[i] = 1; C.sfx('tap'); C.haptic('light'); nv = rollNext(); active = i; chain = 0; busy = true; stepT = 0.2;
  }
  function step() {
    var v = board[active], seen = {}, q = [active], grp = [active]; seen[active] = 1;
    while (q.length) { var a = q.pop(); nb[a].forEach(function (j) { if (!seen[j] && board[j] === v) { seen[j] = 1; q.push(j); grp.push(j); } }); }
    if (grp.length >= 2) {
      var nvv = v * (grp.length >= 3 ? 4 : 2), p = pos(active); chain++;
      grp.forEach(function (j) { if (j !== active) { var pj = pos(j); flights.push({ x0: pj[0], y0: pj[1], x1: p[0], y1: p[1], t: 0, v: v }); board[j] = 0; } });
      board[active] = nvv; pop[active] = 1;
      var pts = C.hit(nvv * chain, p[0], p[1] - R);
      C.sfx('pop', chain); C.haptic(chain > 2 ? 'heavy' : 'medium'); C.burst(p[0], p[1], colOf(nvv), 16 + chain * 6, 240 + chain * 40, 0.7, 4);
      if (chain > 1) C.text(p[0], p[1] - R * 1.7, 'CHAIN x' + chain, '#ffd84a', 20);
      if (nvv >= 64) C.shake(5 + Math.min(10, nvv / 64), 0.3);
      if (chain === 3) { if (Math.random() < 0.5) bombs++; else rerolls++; C.text(CX, CY - R * 4.6, '+ POWER-UP!', '#5dff9a', 26); C.sfx('win'); }
      stepT = 0.3; return;
    }
    busy = false; if (chain === 0) C.missCombo();
    if (!empties().length) { if (bombs > 0) { mode = 'bomb'; C.toast('Board full! Use the bomb 💣'); } else C.over(); }
  }
  function bomb(i) {
    var set = [i].concat(nb[i]), tot = 0, p;
    set.forEach(function (j) { if (board[j]) { tot += board[j]; p = pos(j); C.burst(p[0], p[1], colOf(board[j]), 14, 260, 0.7, 4); board[j] = 0; } });
    var pc = pos(i); C.burst(pc[0], pc[1], '#ffb02e', 30, 380, 0.7, 5); C.shake(12, 0.35); C.sfx('boom'); C.haptic('heavy');
    C.add(Math.round(tot / 2), pc[0], pc[1]); bombs--; mode = null;
  }
  var G = {
    init: function () { reset(); for (var i = 0; i < 14; i++) floaters.push({ x: Math.random(), y: Math.random(), s: 0.3 + Math.random(), v: 0.01 + Math.random() * 0.03 }); },
    resize: function (w, h) { W = w; H = h; R = Math.max(26, Math.min(w * 0.92 / (SQ * 5), h * 0.5 / 8, 62)); CX = w / 2; CY = h * 0.42; },
    start: function () { reset(); },
    revive: function () {
      var idx = []; board.forEach(function (v, i) { if (v) idx.push(i); }); idx.sort(function (a, b) { return board[a] - board[b]; });
      idx.slice(0, 7).forEach(function (i) { var p = pos(i); C.burst(p[0], p[1], colOf(board[i]), 12, 220, 0.6, 4); board[i] = 0; });
      mode = null; busy = false; C.shake(8, 0.3);
    },
    onDown: function (x, y) {
      if (busy && !flights.length && stepT <= 0) busy = false;
      var b0 = btnPos(0), b1 = btnPos(1), br = R * 0.8;
      if (Math.hypot(x - b0[0], y - b0[1]) < br) { if (bombs > 0) { mode = mode ? null : 'bomb'; C.sfx('tap'); } else C.toast('No bombs left — chain 3+ merges to earn more'); return; }
      if (Math.hypot(x - b1[0], y - b1[1]) < br) { if (rerolls > 0 && !busy) { rerolls--; nv = rollNext(); C.sfx('whoosh'); } else if (!rerolls) C.toast('No re-rolls left'); return; }
      if (busy) return; var i = cellAt(x, y); if (i < 0) return;
      if (mode === 'bomb') { bomb(i); if (!empties().length && bombs === 0) C.over(); return; }
      if (board[i]) { C.sfx('thud'); return; } place(i);
    },
    idle: function (dt) { G.fx(dt); },
    fx: function (dt) {
      for (var i = 0; i < pop.length; i++) if (pop[i] > 0) pop[i] = Math.max(0, pop[i] - dt * 3);
      for (i = flights.length - 1; i >= 0; i--) { flights[i].t += dt / 0.2; if (flights[i].t >= 1) flights.splice(i, 1); }
      for (i = 0; i < floaters.length; i++) { var f = floaters[i]; f.y -= f.v * dt; if (f.y < -0.1) f.y = 1.1; }
    },
    update: function (dt) { G.fx(dt); if (busy && stepT > 0) { stepT -= dt; if (stepT <= 0) step(); } },
    draw: function (c, w, h, t) {
      var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#190b3a'); g.addColorStop(1, '#2a0a3f'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (var i = 0; i < floaters.length; i++) { var f = floaters[i]; hex(c, f.x * w, f.y * h, 30 * f.s); c.strokeStyle = 'rgba(180,120,255,.12)'; c.lineWidth = 2; c.stroke(); }
      for (i = 0; i < cells.length; i++) {
        var p = pos(i); hex(c, p[0], p[1], R * 0.97); c.fillStyle = 'rgba(255,255,255,.05)'; c.fill(); c.strokeStyle = mode === 'bomb' ? 'rgba(255,176,46,.6)' : 'rgba(160,140,255,.35)'; c.lineWidth = 2; c.stroke();
        if (!board[i] && !busy && C.state === 'play') { c.fillStyle = 'rgba(255,255,255,' + (0.12 + 0.1 * Math.sin(t * 3 + i)) + ')'; c.font = '700 ' + R * 0.6 + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('+', p[0], p[1]); }
      }
      for (i = 0; i < cells.length; i++) if (board[i]) { p = pos(i); var s = R * 0.92 * (1 + 0.25 * Math.sin(Math.PI * pop[i])); tile(c, p[0], p[1], board[i], s); }
      for (i = 0; i < flights.length; i++) { var fl = flights[i], e = fl.t * fl.t; tile(c, fl.x0 + (fl.x1 - fl.x0) * e, fl.y0 + (fl.y1 - fl.y0) * e, fl.v, R * 0.92 * (1 - 0.3 * fl.t), 1 - fl.t * 0.5); }
      // bottom UI
      var by = CY + R * 5.3; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.6)'; c.font = '700 ' + Math.max(11, R * 0.3) + 'px system-ui'; c.fillText('NEXT', CX, by - R * 1.15);
      tile(c, CX, by, nv, R * 0.85 * (1 + 0.04 * Math.sin(t * 4)));
      for (var k = 0; k < 2; k++) {
        var b = btnPos(k), cnt = k ? rerolls : bombs, on = k === 0 && mode === 'bomb';
        c.beginPath(); c.arc(b[0], b[1], R * 0.78, 0, 6.3); c.fillStyle = on ? 'rgba(255,176,46,.5)' : 'rgba(255,255,255,.1)'; c.fill(); c.lineWidth = 3; c.strokeStyle = on ? '#ffb02e' : cnt ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.15)'; c.stroke();
        c.globalAlpha = cnt ? 1 : 0.35; c.font = R * 0.8 + 'px system-ui'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(k ? '🔄' : '💣', b[0], b[1] + 2); c.globalAlpha = 1;
        c.beginPath(); c.arc(b[0] + R * 0.6, b[1] - R * 0.6, R * 0.28, 0, 6.3); c.fillStyle = '#ff4f7a'; c.fill(); c.fillStyle = '#fff'; c.font = '800 ' + R * 0.36 + 'px system-ui'; c.fillText(cnt, b[0] + R * 0.6, b[1] - R * 0.58);
      }
      c.textBaseline = 'alphabetic';
    }
  };
  C.init({ slug: 'hexa-merge-blitz', title: 'Hexa Merge Blitz', tagline: 'Drop tiles, merge matching hexes, chain huge combos!', hint: 'Tap an empty hex to place · 3+ chain merges earn power-ups', accent: '#c455ff', accent2: '#4cc9f0', defaultTarget: 300, comboWindow: 9 }, G);
})();
