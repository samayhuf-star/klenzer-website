/* Nut & Bolt Sort — Krosz HTML5 game (Playgama Bridge via KroszPlaygama wrapper) */
(function () {
  'use strict';
  var CAP = 4;
  var LEVELS = [[[],[1,0,0],[0],[1,1,1,0]],[[0,0,0,1],[0,1],[],[1,1]],[[0,0,1],[],[2,1],[2,2,2,1],[0,0,1]],[[1,1,0],[1,2,2,1],[0,2,2,0],[],[0]],[[0,0,1],[],[2,2,0],[2,2,1],[1,0,1]],[[0,0,3,2],[],[2,2,3,1],[],[0,0,1,3],[1,1,2,3]],[[],[1,2,3,1],[2,1],[3,3,0,1],[2,0],[0,3,2,0]],[[0,0,2,3],[],[3,1],[3,1],[2,2,2,1],[0,0,3,1]],[[0,1,1,2],[1,1,2],[2],[3,0,0,2],[],[3,3,3,0]],[[],[1,0],[2,2,3,1],[3,3,0,1],[4,2,2,0],[4,4,4,0],[3,1]],[[0,0,2,1],[],[],[3,3,2,4],[4,4,3,1],[0,0,4,1],[2,2,1,3]],[[0,0,2,4],[1,1,4,3],[2,2,2,1],[],[],[0,0,1,3],[4,3,4,3]],[[1,0,1,0],[3,3,3,2],[2,2,2,4],[4,4,0,1],[4,3,0,1],[],[]],[[0,1,0,1],[2,4],[2,4,0,1],[3,3,2],[4,4,1,2],[],[3,3,0]],[[0,0,2],[2,2,0],[],[3,3,3,5],[4,1,0],[5,5,1,2],[1,5,1],[4,4,4,3]],[[0,0,2],[0,0,5],[2,2,4,3],[3,3,3,1],[4,2,5,1],[1,5],[4,4,5,1],[]],[[0,0,0,1],[],[2,1],[3,3,5],[4,4,4,3],[5,5,1],[2,2,2,5],[3,0,4,1]],[[0,1,5,4],[1,1,1,5],[0,0,5],[3,3,3,4],[],[5,4],[2,2,0,4],[2,2,3]],[[0,0,1,4],[1,1,2,5],[2,2,2,3],[3,5,5,4],[],[4,5],[0,0,1],[3,3,4]],[[0,4,5],[1,1,1,3],[3,3,3,4],[6,5],[4,5,6],[],[1,0,0,6],[2,2,6,5],[2,2,4,0]],[[5,5,5,2],[1,1,3,0],[2,2,2,1],[],[4,4,4,0],[5,4,3],[6,1,0],[0,3],[6,6,6,3]],[[0,0,3,6],[6,5,6,2],[1,6,1],[3,3,2],[4,4,4,5],[5,5,1],[],[4,0,3],[2,2,0,1]],[[0,0,0,3],[1,6,2],[],[3,3,3,1],[4,4,4,2],[5,5,5,0],[6,6,2,4],[5,2],[1,1,6]],[[0,5,1,3],[1,1,2,6],[],[4,0,2,3],[],[5,4,4,3],[6,6,6,5],[0,0,1,3],[2,4,5,2]],[[0,0,0,6],[5,5,2],[],[3,3,1,4],[4,4,3],[5,5,1,3],[6,7,7,0],[7,7,4],[2,2,1,2],[6,6,1]],[[0,4],[1,0,0,5],[2,0,3],[6,6,6,5],[4,7,4],[5,5,7,4],[],[7,6,1,7],[2,2,2,1],[3,3,3,1]],[[0,2,0],[1,1,4,2],[],[3,3,3,7],[4,4,6],[5,5,5,3],[6,6,1],[7,7,7,0],[5,2,4,1],[2,0,6]],[[1],[1],[2,2,2,0],[3,3,3,2],[4,4,7,4],[5,5,4,1],[6,5,3,0],[0,1],[7,7,7,0],[6,6,6,5]],[[0,0,1,2],[1,1,1,6],[2,3],[],[4,4,3],[5,5,5,6],[6,0,4,2],[7,0,5,4],[7,7,7,3],[6,3,2]],[[0,1,1,7],[1,5,6],[2,2,2,0],[3,3,3,0],[],[5,4,4,6],[4,5],[7,7,7,6],[0,2,5],[3,1,6,4]],[[0,0,0,2],[],[2,2,8,1],[3,3,3,5],[4,1,6,6],[5,5,5,2],[],[7,7,4,8],[8,1,6,1],[4,3,6,8],[7,7,0,4]],[[0,5,4,2],[1,1,8,6],[2,2,6,3],[3,7,2,1],[],[0,0,0,5],[],[7,7,4,6],[8,8,1,4],[8,3,3,6],[5,5,4,7]],[[0,0,8,1],[],[2,2,2,4],[3,5,5,3],[4,1],[5,3,1],[4,4,3,7],[7,7,1],[8,8,8,5],[6,6,6,7],[0,0,2,6]],[[0,4,7,6],[1,1,5],[2,2,4,6],[3,0,0,4],[3,5,1],[5,5,6],[],[7,7,3,7],[8,4,3,6],[2,0,1],[8,8,8,2]],[[0,8],[1,0,6],[2,1,3,6],[3,3,6,8],[4,4,4,0],[5,5,5,0],[],[7,7,7,4],[8,6,8],[2,2,2,5],[1,1,7,3]],[[],[1,1,1,3],[2,2,0,7],[3,3,3,2],[4,2,1,8],[5,5,0,8],[6,6,6,7],[7,7,5,8],[5,0,8,0],[4,4,4,6],[]],[[0,0,0,5],[8,8,7,3],[2,4,1],[],[5,8,4,3],[5,5,6,4],[6,7,7,3],[7,6,3],[8,1,6],[4,0,1],[2,2,2,1]],[[0,0,0,3],[1,4,4,1],[2,2,2,3],[3,0],[4,4,3,7],[5,5,5,8],[6,6,6,2],[7,7,6,1],[8,8,1],[],[5,8,7]],[[0,0,1],[1],[2,2,2,3],[1],[4,6,1],[5,5,5,7],[6,3,3,0],[7,7,7,0],[8,8,2,6],[3,8,8,6],[4,4,4,5]],[[0,0,8,4],[1,1,2,3],[5,5,0,3],[],[4,4,3],[5,5,1],[6,6,8,7],[7,7,7,0],[8,8,2,6],[2,3],[6,4,2,1]]];

  /* ---------- Playgama wrapper access (safe stub if missing) ---------- */
  var K = window.KroszPlaygama || {
    ready: function () {}, gameplayStart: function () {}, gameplayStop: function () {},
    showRewarded: function () { return Promise.resolve(false); },
    showInterstitial: function () { return Promise.resolve(false); },
    rewardedAvailable: function () { return false; }, isPaused: function () { return false; }
  };

  /* ---------- storage ---------- */
  function sget(k, d) { try { var v = localStorage.getItem('nbs.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function sset(k, v) { try { localStorage.setItem('nbs.' + k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- DOM ---------- */
  var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  var elLevel = document.getElementById('hud-level'), elMoves = document.getElementById('hud-moves'), elBest = document.getElementById('hud-best');
  var btnUndo = document.getElementById('btn-undo'), undoCount = document.getElementById('undo-count');
  var btnRestart = document.getElementById('btn-restart'), btnMute = document.getElementById('btn-mute');
  var rwExtra = document.getElementById('rw-extra-bolt'), rwUndo = document.getElementById('rw-undo'), rwSkip = document.getElementById('rw-skip');
  var overlay = document.getElementById('overlay'), ovText = document.getElementById('ov-text'), ovStars = document.getElementById('ov-stars'), ovTitle = document.getElementById('ov-title');
  var btnNext = document.getElementById('btn-next'), toastEl = document.getElementById('toast');

  /* ---------- audio ---------- */
  var AC = null, master = null, muted = !!sget('muted', false);
  function audio() {
    if (!AC) {
      try {
        var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
        AC = new C(); master = AC.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(AC.destination);
      } catch (e) { AC = null; }
    }
    if (AC && AC.state === 'suspended' && !paused) { try { AC.resume(); } catch (e) {} }
    return AC;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    var ac = audio(); if (!ac || muted) return;
    try {
      var t0 = ac.currentTime + (delay || 0);
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.3, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) {}
  }
  function noise(dur, vol, hp, delay) {
    var ac = audio(); if (!ac || muted) return;
    try {
      var t0 = ac.currentTime + (delay || 0);
      var n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      var src = ac.createBufferSource(); src.buffer = buf;
      var f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 2000;
      var g = ac.createGain(); g.gain.value = vol || 0.2;
      src.connect(f); f.connect(g); g.connect(master); src.start(t0);
    } catch (e) {}
  }
  var SFX = {
    pick: function () { tone(1800, 0.07, 'triangle', 0.25, 2600); noise(0.04, 0.12, 3500); },
    drop: function (k) { tone(900 - k * 40, 0.12, 'triangle', 0.35, 420); noise(0.06, 0.18, 2500); tone(2400, 0.05, 'sine', 0.12, 1800, 0.01); },
    spin: function () { tone(600, 0.18, 'sawtooth', 0.05, 1200); },
    back: function () { tone(1200, 0.06, 'triangle', 0.18, 800); },
    error: function () { tone(160, 0.18, 'square', 0.18, 110); },
    click: function () { tone(1000, 0.05, 'sine', 0.15, 1400); },
    boltDone: function () { [1318, 1661, 2093].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.22, 0, i * 0.06); }); noise(0.12, 0.1, 5000); },
    win: function () { [523, 659, 784, 1046, 1318].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.28, 0, i * 0.1); }); },
    reward: function () { [880, 1174, 1568].forEach(function (f, i) { tone(f, 0.2, 'sine', 0.25, 0, i * 0.07); }); }
  };
  function applyMute() { if (master) master.gain.value = muted ? 0 : 0.5; btnMute.innerHTML = muted ? '&#128263;' : '&#128266;'; }

  /* ---------- palette ---------- */
  var COLORS = [
    ['#ff4d5e', '#a3122a'], ['#3b9dff', '#1246b8'], ['#ffd23b', '#c98a00'], ['#3ddc84', '#0f8a45'],
    ['#c77dff', '#6d28d9'], ['#ff9a3b', '#c2510a'], ['#22e0e0', '#0b7f8c'], ['#ff6fd8', '#b0187f'],
    ['#c6f04a', '#6a9a0a'], ['#a0aec0', '#4a5568'], ['#f5f0e6', '#9c9484'], ['#8b5a2b', '#4a2c10']
  ];

  /* ---------- state ---------- */
  var S = {
    level: 1, bolts: [], moves: 0, selected: -1, extraBolts: 0, freeUndos: 3, history: [],
    solved: false, completedLevels: 0, highest: 1, best: {}, anims: [], particles: [], confetti: [],
    shake: {}, doneFlags: [], completedCount: 0, adPending: false, levelsSinceInterstitial: 0, advancing: false, started: false
  };
  var paused = false;
  var layout = { pos: [], nutH: 20, nutW: 40, boltW: 18, top: 0, bottom: 0 };

  function clone(b) { return b.map(function (x) { return x.slice(); }); }
  function topRun(b) { if (!b.length) return 0; var c = b[b.length - 1], n = 1; while (n < b.length && b[b.length - 1 - n] === c) n++; return n; }
  function isMonoFull(b) { if (b.length !== CAP) return false; for (var i = 1; i < b.length; i++) if (b[i] !== b[0]) return false; return true; }
  function isSolved(bolts) { for (var i = 0; i < bolts.length; i++) { var b = bolts[i]; if (!b.length) continue; if (!isMonoFull(b)) return false; } return true; }

  /* ---------- level generation ---------- */
  function rngFrom(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function procedural(level) {
    var nc = Math.min(11, 9 + Math.floor((level - 41) / 6)), empty = 2;
    for (var t = 0; t < 60; t++) {
      var rng = rngFrom(level * 7919 + t * 131 + 17);
      var bolts = []; for (var c = 0; c < nc; c++) { var b = []; for (var k = 0; k < CAP; k++) b.push(c); bolts.push(b); }
      for (var e = 0; e < empty; e++) bolts.push([]);
      var steps = 30 + Math.min(60, level);
      for (var s = 0; s < steps; s++) {
        var cands = [];
        for (var i = 0; i < bolts.length; i++) {
          var S0 = bolts[i]; if (!S0.length) continue;
          var col = S0[S0.length - 1], run = topRun(S0);
          for (var m = 1; m <= run; m++) {
            var belowOk = (m === S0.length) || (S0[S0.length - 1 - m] === col);
            if (!belowOk) continue;
            for (var j = 0; j < bolts.length; j++) { if (i === j || bolts[j].length + m > CAP) continue; cands.push([i, j, m]); }
          }
        }
        if (!cands.length) break;
        var ch = cands[Math.floor(rng() * cands.length)];
        var mv = bolts[ch[0]].splice(bolts[ch[0]].length - ch[2], ch[2]);
        bolts[ch[1]] = bolts[ch[1]].concat(mv);
      }
      if (isSolved(bolts)) continue;
      var done = bolts.some(isMonoFull); if (done) continue;
      return bolts;
    }
    return LEVELS[LEVELS.length - 1].map(function (x) { return x.slice(); });
  }
  function levelData(level) {
    if (level <= LEVELS.length) return clone(LEVELS[level - 1]);
    return procedural(level);
  }

  function loadLevel(n) {
    n = Math.max(1, Math.floor(n || 1));
    S.level = n; S.bolts = levelData(n); S.moves = 0; S.selected = -1; S.extraBolts = 0; S.freeUndos = 3; S.history = [];
    S.solved = false; S.anims = []; S.particles = []; S.confetti = []; S.shake = {}; S.advancing = false;
    S.doneFlags = S.bolts.map(isMonoFull);
    overlay.classList.remove('show');
    layoutBolts(); updateHud(); save();
  }
  function save() {
    sset('level', S.level); sset('highest', S.highest); sset('best', S.best); sset('completed', S.completedLevels);
  }
  function updateHud() {
    elLevel.textContent = S.level; elMoves.textContent = S.moves;
    var b = S.best[S.level]; elBest.textContent = b ? b : '-';
    undoCount.textContent = S.freeUndos > 0 ? S.freeUndos : 'AD';
    undoCount.className = 'badge ' + (S.freeUndos > 0 ? 'free' : '');
    rwExtra.disabled = S.extraBolts >= 2 || S.solved;
    rwSkip.disabled = S.solved;
    btnUndo.disabled = S.solved;
  }

  /* ---------- layout ---------- */
  var W = 0, H = 0, DPR = 1;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2.5);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    layoutBolts();
  }
  function layoutBolts() {
    var n = S.bolts.length; if (!n) return;
    var topPad = 66, botPad = 96;
    var availH = H - topPad - botPad, availW = W - 16;
    var rows = 1;
    if (n > 6 || (W < 600 && n > 4)) rows = 2;
    if (W < 600 && n > 10) rows = 3;
    if (W >= 600 && n > 12) rows = 2;
    var perRow = Math.ceil(n / rows);
    // balance rows
    var counts = []; var left = n;
    for (var r = 0; r < rows; r++) { var c = Math.ceil(left / (rows - r)); counts.push(c); left -= c; }
    var nutW = Math.min(availW / (perRow * 1.32), (availH / rows) / 3.5, 150);
    nutW = Math.max(26, nutW);
    var nutH = nutW * 0.46;
    var boltH = nutH * CAP + nutH * 1.9;
    var rowH = availH / rows;
    layout.pos = []; layout.nutW = nutW; layout.nutH = nutH; layout.boltW = nutW * 0.36;
    var idx = 0;
    // pack rows together vertically and centre the group
    var groupH = rows * boltH + (rows - 1) * nutH * 1.6;
    var groupTop = topPad + Math.max(0, (availH - groupH) / 2);
    for (var rr = 0; rr < rows; rr++) {
      var cnt = counts[rr];
      var spacing = Math.min(nutW * 1.45, availW / cnt);
      var totalW = spacing * cnt;
      var x0 = (W - totalW) / 2 + spacing / 2;
      var baseY = groupTop + rr * (boltH + nutH * 1.6) + boltH - nutH * 0.2;
      for (var k = 0; k < cnt; k++) { layout.pos.push({ x: x0 + spacing * k, baseY: baseY, boltH: boltH }); idx++; }
    }
  }
  function nutY(p, slot) { return p.baseY - layout.nutH * 0.55 - slot * layout.nutH; }
  function boltHit(x, y) {
    var best = -1, bd = 1e9;
    for (var i = 0; i < layout.pos.length; i++) {
      var p = layout.pos[i];
      var halfW = layout.nutW * 0.68;
      var top = p.baseY - p.boltH - layout.nutH * 2.2, bot = p.baseY + layout.nutH * 0.8;
      if (x >= p.x - halfW && x <= p.x + halfW && y >= top && y <= bot) {
        var d = Math.abs(x - p.x); if (d < bd) { bd = d; best = i; }
      }
    }
    return best;
  }

  /* ---------- animation helpers ---------- */
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function busy() { return S.anims.length > 0; }
  function hoverY(p) { return p.baseY - p.boltH - layout.nutH * 0.9; }

  // lifted group for selection: rendered separately
  var lift = null; // {bolt, count, color, t, state:'up'|'idle'|'down'}

  function startLift(i) {
    var b = S.bolts[i]; var cnt = topRun(b);
    lift = { bolt: i, count: cnt, color: b[b.length - 1], t: 0, state: 'up' };
    S.selected = i; SFX.pick(); SFX.spin();
  }
  function dropBack() {
    if (!lift) return; lift.state = 'down'; lift.t = 0; SFX.back(); S.selected = -1;
  }

  function burst(x, y, color, n) {
    for (var i = 0; i < (n || 26); i++) {
      var a = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 260;
      S.particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, life: 0.7 + Math.random() * 0.5, age: 0, c: Math.random() < 0.3 ? '#ffffff' : color, r: 2 + Math.random() * 3.5 });
    }
  }
  function confettiBurst() {
    var cols = ['#ff4d5e', '#ffd23b', '#3ddc84', '#3b9dff', '#c77dff', '#ff9a3b', '#22e0e0'];
    for (var i = 0; i < 140; i++) {
      S.confetti.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 80, vy: 120 + Math.random() * 200, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, c: cols[i % cols.length], w: 6 + Math.random() * 6, h: 9 + Math.random() * 6, age: 0 });
    }
  }

  /* ---------- moves ---------- */
  function canMove(from, to) {
    if (from === to || from < 0 || to < 0) return false;
    var a = S.bolts[from], b = S.bolts[to];
    if (!a.length || b.length >= CAP) return false;
    if (isMonoFull(a)) return false;
    if (b.length && b[b.length - 1] !== a[a.length - 1]) return false;
    return true;
  }
  function doMove(from, to) {
    var a = S.bolts[from], b = S.bolts[to];
    var color = a[a.length - 1];
    var k = Math.min(topRun(a), CAP - b.length);
    S.history.push({ bolts: clone(S.bolts), moves: S.moves });
    var srcStart = a.length - k, dstStart = b.length;
    var moving = a.splice(a.length - k, k);
    S.bolts[to] = b.concat(moving);
    S.moves++;
    var pf = layout.pos[from], pt = layout.pos[to];
    S.anims.push({ from: from, to: to, k: k, color: color, srcStart: srcStart, dstStart: dstStart, t: 0, dur: 0.46, phase: 0 });
    lift = null; S.selected = -1;
    updateHud();
  }
  function tapBolt(i) {
    if (S.solved || busy() || S.adPending || overlay.classList.contains('show')) return;
    if (lift && lift.state !== 'idle' && lift.state !== 'up') return;
    if (!S.started) { S.started = true; K.gameplayStart(); }
    audio();
    if (i < 0) { if (lift) dropBack(); return; }
    if (S.selected === -1) {
      if (!S.bolts[i].length || isMonoFull(S.bolts[i])) { if (S.bolts[i].length) { SFX.click(); } return; }
      startLift(i); return;
    }
    if (S.selected === i) { dropBack(); return; }
    if (canMove(S.selected, i)) { doMove(S.selected, i); return; }
    // invalid: maybe switch selection to tapped bolt if it has nuts
    S.shake[i] = 0.35; SFX.error();
    var prev = S.selected;
    dropBack();
    if (S.bolts[i].length && !isMonoFull(S.bolts[i])) { /* keep simple */ }
    void prev;
  }

  function finishAnim(an) {
    var t = an.to;
    SFX.drop(an.k);
    if (isMonoFull(S.bolts[t]) && !S.doneFlags[t]) {
      S.doneFlags[t] = true;
      var p = layout.pos[t];
      burst(p.x, nutY(p, CAP - 1) - layout.nutH, COLORS[S.bolts[t][0] % COLORS.length][0], 34);
      SFX.boltDone();
    }
    S.doneFlags = S.bolts.map(function (b, i) { return isMonoFull(b); });
    if (isSolved(S.bolts)) levelComplete(false);
  }

  function levelComplete(skipped) {
    if (S.solved) return;
    S.solved = true;
    S.completedLevels++;
    S.levelsSinceInterstitial++;
    if (S.level >= S.highest) S.highest = S.level + 1;
    var prevBest = S.best[S.level];
    if (!skipped && (!prevBest || S.moves < prevBest)) S.best[S.level] = S.moves;
    save();
    lift = null; S.selected = -1;
    confettiBurst(); SFX.win();
    K.gameplayStop();
    var stars = skipped ? 1 : (S.moves <= minMovesGuess() ? 3 : 2);
    ovTitle.textContent = skipped ? 'Level Skipped!' : 'Level ' + S.level + ' Complete!';
    ovStars.textContent = skipped ? '\u2605' : (stars === 3 ? '\u2605\u2605\u2605' : '\u2605\u2605');
    ovText.textContent = skipped ? 'On to the next challenge.' : ('Solved in ' + S.moves + ' moves' + (S.best[S.level] ? '  ·  Best ' + S.best[S.level] : ''));
    setTimeout(function () { overlay.classList.add('show'); updateHud(); }, skipped ? 250 : 650);
    updateHud();
  }
  function minMovesGuess() { var n = 0; S.bolts.forEach(function (b) { n += b.length; }); return Math.ceil(n * 1.6); }

  function undo(free) {
    if (S.solved || busy() || !S.history.length) return false;
    var h = S.history.pop();
    var restored = h.bolts;
    // keep rewarded spare bolts that were added after the recorded move
    while (restored.length < S.bolts.length) restored.push([]);
    S.bolts = restored; S.moves = h.moves;
    lift = null; S.selected = -1;
    S.doneFlags = S.bolts.map(isMonoFull);
    layoutBolts(); SFX.back(); updateHud();
    return true;
  }

  function addExtraBolt() {
    if (S.extraBolts >= 2) return false;
    S.bolts.push([]); S.doneFlags.push(false); S.extraBolts++;
    lift = null; S.selected = -1;
    layoutBolts();
    var p = layout.pos[layout.pos.length - 1];
    burst(p.x, p.baseY - p.boltH / 2, '#22d3ee', 30);
    updateHud(); return true;
  }

  function restart() {
    if (busy()) return;
    SFX.click();
    var eb = S.extraBolts;
    loadLevel(S.level);
    for (var i = 0; i < eb; i++) { S.bolts.push([]); S.doneFlags.push(false); S.extraBolts++; }
    layoutBolts(); updateHud();
    K.showInterstitial('restart');
  }

  function nextLevel() {
    if (S.advancing) return; S.advancing = true;
    SFX.click();
    overlay.classList.remove('show');
    var go = function () { loadLevel(S.level + 1); K.gameplayStart(); };
    if (S.levelsSinceInterstitial >= 2) {
      S.levelsSinceInterstitial = 0;
      K.showInterstitial('level_next').then(go, go);
    } else go();
  }

  /* ---------- rewarded ---------- */
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { toastEl.classList.remove('show'); }, 1800); }
  function rewarded(placement, apply, btn) {
    if (S.adPending) return;
    S.adPending = true; if (btn) btn.disabled = true;
    audio();
    var p;
    try { p = Promise.resolve(K.showRewarded(placement)); } catch (e) { p = Promise.resolve(false); }
    p.then(function (ok) {
      S.adPending = false; if (btn) btn.disabled = false;
      if (ok) { var done = false; try { done = apply() !== false; } catch (e) { done = false; } if (done) { SFX.reward(); } else toast('Reward could not be applied'); }
      else toast('Ad not completed - no reward');
      updateHud();
    }, function () { S.adPending = false; if (btn) btn.disabled = false; toast('Ad not available'); updateHud(); });
  }
  rwExtra.addEventListener('click', function () {
    if (S.solved || S.extraBolts >= 2 || busy()) return;
    rewarded('extra_bolt', function () { return addExtraBolt(); }, rwExtra);
  });
  rwUndo.addEventListener('click', function () {
    if (S.solved || busy()) return;
    if (!S.history.length) { toast('Nothing to undo'); return; }
    rewarded('undo', function () { return undo(false); }, rwUndo);
  });
  rwSkip.addEventListener('click', function () {
    if (S.solved || busy()) return;
    rewarded('skip_level', function () { levelComplete(true); return true; }, rwSkip);
  });
  btnUndo.addEventListener('click', function () {
    if (S.solved || busy() || S.adPending) return;
    if (!S.history.length) { toast('Nothing to undo'); SFX.error(); return; }
    if (S.freeUndos > 0) { S.freeUndos--; undo(true); }
    else rewarded('undo', function () { return undo(false); }, btnUndo);
  });
  btnRestart.addEventListener('click', restart);
  btnNext.addEventListener('click', nextLevel);
  btnMute.addEventListener('click', function () { muted = !muted; sset('muted', muted); audio(); applyMute(); });

  /* ---------- input ---------- */
  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    var r = cv.getBoundingClientRect();
    tapBolt(boltHit(e.clientX - r.left, e.clientY - r.top));
  });
  window.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k >= '1' && k <= '9') { var i = parseInt(k, 10) - 1; if (i < S.bolts.length) tapBolt(i); }
    else if (k === 'z' || k === 'Z' || ((k === 'z') && e.ctrlKey)) { btnUndo.click(); }
    else if (k === 'r' || k === 'R') { if (!S.solved) restart(); }
    else if (k === 'Enter' && overlay.classList.contains('show')) { nextLevel(); }
    else if (k === 'Escape') { if (lift) dropBack(); }
  });
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', function () { setTimeout(resize, 100); });

  /* pause / visibility */
  window.addEventListener('krosz:pause', function () { paused = true; });
  window.addEventListener('krosz:resume', function () { paused = false; lastT = performance.now(); });

  /* ---------- drawing ---------- */
  function hexPath(x, y, w, h) {
    // hex nut seen from front: flat-ish hexagon with chamfered sides
    var hw = w / 2, hh = h / 2, c = w * 0.22;
    ctx.beginPath();
    ctx.moveTo(x - hw + c, y - hh); ctx.lineTo(x + hw - c, y - hh); ctx.lineTo(x + hw, y);
    ctx.lineTo(x + hw - c, y + hh); ctx.lineTo(x - hw + c, y + hh); ctx.lineTo(x - hw, y);
    ctx.closePath();
  }
  function drawNut(x, y, color, w, h, rot, glow) {
    var pal = COLORS[color % COLORS.length];
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot * 0.0);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,.35)'; hexPath(0, h * 0.14, w, h); ctx.fill();
    // body
    var g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    g.addColorStop(0, pal[1]); g.addColorStop(0.28, pal[0]); g.addColorStop(0.5, shade(pal[0], 30)); g.addColorStop(0.72, pal[0]); g.addColorStop(1, pal[1]);
    hexPath(0, 0, w, h); ctx.fillStyle = g; ctx.fill();
    // top face bevel
    var g2 = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g2.addColorStop(0, 'rgba(255,255,255,.38)'); g2.addColorStop(0.45, 'rgba(255,255,255,0)'); g2.addColorStop(1, 'rgba(0,0,0,.35)');
    hexPath(0, 0, w, h); ctx.fillStyle = g2; ctx.fill();
    ctx.lineWidth = Math.max(1, w * 0.025); ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.stroke();
    // hole
    ctx.beginPath(); ctx.ellipse(0, 0, w * 0.17, h * 0.30, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(10,12,28,.85)'; ctx.fill();
    ctx.lineWidth = Math.max(1, w * 0.02); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.stroke();
    // specular highlight
    ctx.beginPath(); ctx.ellipse(-w * 0.27, -h * 0.22, w * 0.12, h * 0.09, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(w * 0.3, -h * 0.18, w * 0.05, h * 0.05, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
    // color-blind symbol
    drawSymbol(color, w, h);
    if (glow) { ctx.shadowColor = pal[0]; ctx.shadowBlur = 18; hexPath(0, 0, w, h); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  }
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16), r = Math.min(255, (n >> 16) + amt), g = Math.min(255, ((n >> 8) & 255) + amt), b = Math.min(255, (n & 255) + amt);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function drawSymbol(color, w, h) {
    var s = h * 0.16, pts = [[-w * 0.33, h * 0.22], [w * 0.33, h * 0.22]];
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (var q = 0; q < pts.length; q++) {
      var x = pts[q][0], y = pts[q][1];
      ctx.beginPath();
      switch (color % 6) {
        case 0: ctx.arc(x, y, s * 0.6, 0, Math.PI * 2); break;
        case 1: ctx.moveTo(x, y - s * 0.7); ctx.lineTo(x + s * 0.7, y + s * 0.5); ctx.lineTo(x - s * 0.7, y + s * 0.5); ctx.closePath(); break;
        case 2: ctx.rect(x - s * 0.55, y - s * 0.55, s * 1.1, s * 1.1); break;
        case 3: ctx.moveTo(x, y - s * 0.8); ctx.lineTo(x + s * 0.6, y); ctx.lineTo(x, y + s * 0.8); ctx.lineTo(x - s * 0.6, y); ctx.closePath(); break;
        case 4: ctx.rect(x - s * 0.8, y - s * 0.22, s * 1.6, s * 0.44); ctx.rect(x - s * 0.22, y - s * 0.8, s * 0.44, s * 1.6); break;
        default: ctx.moveTo(x - s * 0.7, y + s * 0.5); ctx.lineTo(x, y - s * 0.6); ctx.lineTo(x + s * 0.7, y + s * 0.5); ctx.closePath(); break;
      }
      ctx.fill();
    }
  }
  function drawBolt(p, i, done) {
    var bw = layout.boltW, nh = layout.nutH;
    var topY = p.baseY - p.boltH, x = p.x;
    var sh = S.shake[i] || 0;
    if (sh > 0) x += Math.sin(sh * 60) * 6 * sh / 0.35;
    // base plate
    var bg = ctx.createLinearGradient(0, p.baseY - nh * 0.25, 0, p.baseY + nh * 0.35);
    bg.addColorStop(0, '#9aa6c4'); bg.addColorStop(0.5, '#5b6688'); bg.addColorStop(1, '#2c3352');
    ctx.fillStyle = bg;
    roundRect(x - layout.nutW * 0.62, p.baseY - nh * 0.22, layout.nutW * 1.24, nh * 0.55, nh * 0.2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; roundRect(x - layout.nutW * 0.58, p.baseY - nh * 0.2, layout.nutW * 1.16, nh * 0.12, nh * 0.06); ctx.fill();
    // shaft
    var sg = ctx.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
    sg.addColorStop(0, '#3d4666'); sg.addColorStop(0.3, '#aeb8d4'); sg.addColorStop(0.5, '#e6ebf7'); sg.addColorStop(0.7, '#8d99ba'); sg.addColorStop(1, '#2f3754');
    ctx.fillStyle = sg;
    roundRect(x - bw / 2, topY, bw, p.baseY - topY, bw * 0.3); ctx.fill();
    // threads
    ctx.strokeStyle = 'rgba(20,25,50,.45)'; ctx.lineWidth = Math.max(1, nh * 0.06);
    for (var y = topY + nh * 0.5; y < p.baseY - nh * 0.2; y += nh * 0.32) { ctx.beginPath(); ctx.moveTo(x - bw / 2 + 1, y); ctx.lineTo(x + bw / 2 - 1, y + nh * 0.12); ctx.stroke(); }
    // rounded tip highlight
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - bw * 0.12, topY + bw * 0.35, bw * 0.12, bw * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    if (done) {
      ctx.save(); ctx.shadowColor = '#ffd23b'; ctx.shadowBlur = 22;
      ctx.strokeStyle = 'rgba(255,210,59,.85)'; ctx.lineWidth = 3;
      roundRect(x - layout.nutW * 0.66, p.baseY - nh * 0.3, layout.nutW * 1.32, nh * 0.68, nh * 0.22); ctx.stroke(); ctx.restore();
      // cap nut on top
      ctx.fillStyle = '#d7def2'; ctx.beginPath(); ctx.ellipse(x, topY + bw * 0.1, bw * 0.62, bw * 0.36, 0, 0, Math.PI * 2); ctx.fill();
    }
    // number label
    if (i < 9) {
      ctx.fillStyle = 'rgba(200,210,245,.55)'; ctx.font = '700 ' + Math.max(10, nh * 0.5) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), x, p.baseY + nh * 0.62);
    }
  }
  function roundRect(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function background() {
    var g = ctx.createRadialGradient(W * 0.8, 0, 10, W * 0.5, H * 0.5, Math.max(W, H));
    g.addColorStop(0, '#232a5c'); g.addColorStop(0.5, '#121739'); g.addColorStop(1, '#080a1c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // subtle grid
    ctx.strokeStyle = 'rgba(120,140,220,.05)'; ctx.lineWidth = 1;
    var step = 40;
    for (var x = 0; x < W; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (var y = 0; y < H; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }

  var lastT = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    if (paused) dt = 0;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  function update(dt) {
    // lift animation
    if (lift) {
      if (lift.state === 'up') { lift.t += dt / 0.18; if (lift.t >= 1) { lift.t = 1; lift.state = 'idle'; } }
      else if (lift.state === 'down') { lift.t += dt / 0.16; if (lift.t >= 1) { lift = null; } }
    }
    // move animations
    for (var i = S.anims.length - 1; i >= 0; i--) {
      var a = S.anims[i]; a.t += dt / a.dur;
      if (a.t >= 1) { S.anims.splice(i, 1); finishAnim(a); }
    }
    for (var k in S.shake) { S.shake[k] -= dt; if (S.shake[k] <= 0) delete S.shake[k]; }
    for (var p = S.particles.length - 1; p >= 0; p--) {
      var q = S.particles[p]; q.age += dt; if (q.age >= q.life) { S.particles.splice(p, 1); continue; }
      q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
    }
    for (var c = S.confetti.length - 1; c >= 0; c--) {
      var f = S.confetti[c]; f.age += dt; f.x += f.vx * dt + Math.sin(f.age * 5) * 0.6; f.y += f.vy * dt; f.rot += f.vr * dt;
      if (f.y > H + 30) S.confetti.splice(c, 1);
    }
  }
  function draw() {
    background();
    var nw = layout.nutW, nh = layout.nutH;
    // which nuts are hidden because animating
    var hidden = {}; // bolt -> count from top hidden
    S.anims.forEach(function (a) { hidden[a.to] = (hidden[a.to] || 0) + a.k; });
    var liftedBolt = lift ? lift.bolt : -1;
    for (var i = 0; i < S.bolts.length; i++) {
      var p = layout.pos[i]; if (!p) continue;
      drawBolt(p, i, !!S.doneFlags[i] && !hidden[i]);
      var b = S.bolts[i];
      var visible = b.length - (hidden[i] || 0);
      if (liftedBolt === i) visible -= lift.count;
      for (var s = 0; s < visible; s++) drawNut(p.x + (S.shake[i] ? Math.sin(S.shake[i] * 60) * 6 * S.shake[i] / 0.35 : 0), nutY(p, s), b[s], nw, nh, 0, false);
    }
    // lifted nuts
    if (lift && layout.pos[lift.bolt]) {
      var lp = layout.pos[lift.bolt], b2 = S.bolts[lift.bolt];
      var prog = lift.state === 'down' ? 1 - easeOut(Math.min(1, lift.t)) : easeOut(Math.min(1, lift.t));
      var bob = lift.state === 'idle' ? Math.sin(performance.now() / 260) * nh * 0.08 : 0;
      var baseSlot = b2.length - lift.count;
      for (var m = 0; m < lift.count; m++) {
        var slot = baseSlot + m;
        var y0 = nutY(lp, slot), y1 = hoverY(lp) - (lift.count - 1 - m) * nh;
        var yy = y0 + (y1 - y0) * prog + bob;
        drawNut(lp.x, yy, b2[slot], nw, nh, 0, true);
      }
    }
    // moving nuts
    S.anims.forEach(function (a) {
      var pf = layout.pos[a.from], pt = layout.pos[a.to]; if (!pf || !pt) return;
      var t = Math.min(1, a.t);
      for (var m = 0; m < a.k; m++) {
        // each nut: rise, travel, drop; staggered slightly
        var tt = Math.max(0, Math.min(1, t * 1.15 - m * 0.07));
        var sx = pf.x, sy = hoverY(pf) - (a.k - 1 - m) * nh;
        var syStart = nutY(pf, a.srcStart + m);
        var ex = pt.x, ey = nutY(pt, a.dstStart + m);
        var eyTop = hoverY(pt) - (a.k - 1 - m) * nh;
        var x, y, rot = 0;
        if (tt < 0.28) { var u = easeOut(tt / 0.28); x = sx; y = syStart + (sy - syStart) * u; }
        else if (tt < 0.72) { var v = easeInOut((tt - 0.28) / 0.44); x = sx + (ex - sx) * v; var arc = Math.min(sy, eyTop) - nh * 1.2; y = sy + (eyTop - sy) * v - Math.sin(v * Math.PI) * (Math.min(sy, eyTop) - arc) * 0.6; rot = v * Math.PI * 2; }
        else { var w = (tt - 0.72) / 0.28; var e2 = w * w; y = eyTop + (ey - eyTop) * e2; if (w > 0.85) y -= Math.sin((w - 0.85) / 0.15 * Math.PI) * nh * 0.12; x = ex; }
        drawNut(x, y, a.color, nw, nh, rot, false);
      }
    });
    // particles
    S.particles.forEach(function (q) {
      ctx.globalAlpha = Math.max(0, 1 - q.age / q.life); ctx.fillStyle = q.c;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    S.confetti.forEach(function (f) {
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.fillStyle = f.c; ctx.fillRect(-f.w / 2, -f.h / 2, f.w, f.h); ctx.restore();
    });
  }

  /* ---------- test hooks ---------- */
  window.__game = {
    getState: function () {
      return {
        level: S.level, moves: S.moves, bolts: clone(S.bolts), capacity: CAP, extraBolts: S.extraBolts, freeUndos: S.freeUndos,
        undoStackSize: S.history.length, solved: S.solved, completedLevels: S.completedLevels, selected: S.selected,
        history: S.history.length, boltCount: S.bolts.length, overlay: overlay.classList.contains('show'), adPending: S.adPending
      };
    },
    boltScreenPos: function (i) { var p = layout.pos[i]; if (!p) return null; var r = cv.getBoundingClientRect(); return { x: r.left + p.x, y: r.top + p.baseY - layout.nutH * 1.5 }; },
    isBusy: function () { return busy() || !!(lift && lift.state !== 'idle'); },
    loadLevel: function (n) { loadLevel(n); K.gameplayStart(); },
    tapBolt: function (i) { tapBolt(i); },
    rewardedButtons: { extraBolt: '#rw-extra-bolt', undo: '#rw-undo', skip: '#rw-skip' }
  };

  /* ---------- boot ---------- */
  S.highest = sget('highest', 1) || 1;
  S.best = sget('best', {}) || {};
  S.completedLevels = sget('completed', 0) || 0;
  var startLevel = sget('level', 1) || 1;
  applyMute();
  resize();
  loadLevel(startLevel);
  requestAnimationFrame(frame);
  setTimeout(function () { try { K.ready(); } catch (e) {} }, 0);
})();
