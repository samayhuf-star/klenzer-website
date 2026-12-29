/* Shared game shell: loop, UI, audio, particles, shake, score/combo, streak, friend target, ads/share hooks. */
(function () {
  'use strict';
  var TG = window.TGFB, C = window.Core = {};
  var cfg, game, cv, cx, DPR = 1, last = 0, plays = 0, revived = false, runCoins = 0, doubled = false, lastHit = 0, scoreShown = -1;
  var parts = [], texts = [], shakeT = 0, shakeM = 0, ac = null;
  C.W = 0; C.H = 0; C.score = 0; C.combo = 0; C.mult = 1; C.state = 'menu'; C.time = 0;
  C.save = { best: 0, streak: 0, lastDay: '', coins: 0, games: 0, muted: false, extra: {} };
  C.target = { score: 0, name: 'Rival Bot', real: false };
  var $ = function (s) { return document.querySelector(s); };
  var rnd = Math.random;
  function dstr(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function today() { return dstr(new Date()); }
  function yest() { var d = new Date(); d.setDate(d.getDate() - 1); return dstr(d); }
  function shownStreak() { var l = C.save.lastDay; return (l === today() || l === yest()) ? C.save.streak : 0; }
  C.persist = function () { TG.save(C.save); };
  C.toast = function (m) { TG.toast(m); };
  C.haptic = function (k) { TG.haptic(k); };

  /* ---------- audio ---------- */
  function unlock() {
    if (!ac) { var A = window.AudioContext || window.webkitAudioContext; if (A) { try { ac = new A(); } catch (e) {} } }
    if (ac && ac.state === 'suspended') ac.resume().catch(function () {});
  }
  C.tone = function (f, d, type, v, to, delay) {
    if (!ac || C.save.muted) return;
    var t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
    g.gain.setValueAtTime(v == null ? 0.12 : v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.03);
  };
  C.noise = function (d, v, lp) {
    if (!ac || C.save.muted) return;
    var n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0);
    for (var i = 0; i < n; i++) a[i] = (rnd() * 2 - 1) * (1 - i / n);
    var s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = lp || 1800; g.gain.value = v || 0.2; s.buffer = b;
    s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
  };
  C.sfx = function (n, k) {
    k = k || 0;
    switch (n) {
      case 'tap': C.tone(520, 0.06, 'square', 0.06, 760); break;
      case 'start': C.tone(330, 0.12, 'triangle', 0.12, 660); C.tone(660, 0.18, 'triangle', 0.1, 990, 0.08); break;
      case 'coin': C.tone(660 + Math.min(k, 12) * 50, 0.09, 'triangle', 0.12); C.tone(990 + Math.min(k, 12) * 60, 0.12, 'sine', 0.09, 0, 0.06); break;
      case 'pop': C.tone(300 + Math.min(k, 10) * 60, 0.12, 'sine', 0.16, 90 + k * 20); break;
      case 'hit': C.noise(0.12, 0.25, 1400); C.tone(180, 0.1, 'square', 0.1, 80); break;
      case 'boom': C.noise(0.45, 0.35, 900); C.tone(120, 0.4, 'sawtooth', 0.12, 40); break;
      case 'die': C.tone(400, 0.5, 'sawtooth', 0.14, 60); C.noise(0.3, 0.2, 700); break;
      case 'win': [523, 659, 784, 1047].forEach(function (f, i) { C.tone(f, 0.22, 'triangle', 0.13, 0, i * 0.09); }); break;
      case 'combo': C.tone(440 + k * 80, 0.1, 'square', 0.07); C.tone(880 + k * 80, 0.16, 'triangle', 0.09, 0, 0.07); break;
      case 'whoosh': C.tone(900, 0.12, 'sine', 0.06, 200); break;
      case 'pour': C.tone(500 + k * 30, 0.5, 'sine', 0.06, 340); break;
      case 'thud': C.tone(140, 0.12, 'sine', 0.18, 60); break;
    }
  };

  /* ---------- fx ---------- */
  C.shake = function (m, d) { shakeM = Math.max(shakeM * (shakeT > 0 ? 1 : 0), m); shakeT = d || 0.3; };
  C.burst = function (x, y, color, n, speed, life, size, grav) {
    n = n || 14; speed = speed || 220; life = life || 0.6; size = size || 4;
    for (var i = 0; i < n && parts.length < 600; i++) {
      var a = rnd() * 6.2832, s = speed * (0.3 + rnd() * 0.7);
      parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: life * (0.6 + rnd() * 0.6), max: life, size: size * (0.5 + rnd()), color: color, g: grav || 0 });
    }
  };
  C.text = function (x, y, s, color, size) { texts.push({ x: x, y: y, s: s, color: color || '#fff', life: 0.9, size: size || 22 }); };
  function updateFx(dt) {
    for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985; }
    for (i = texts.length - 1; i >= 0; i--) { var t = texts[i]; t.life -= dt; t.y -= 40 * dt; if (t.life <= 0) texts.splice(i, 1); }
  }
  function drawFx(c) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (var i = 0; i < parts.length; i++) { var p = parts[i]; c.globalAlpha = Math.max(0, p.life / p.max); c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.size, 0, 6.2832); c.fill(); }
    c.restore(); c.save(); c.textAlign = 'center'; c.lineJoin = 'round';
    for (i = 0; i < texts.length; i++) { var t = texts[i]; c.globalAlpha = Math.min(1, t.life * 2); c.font = '900 ' + t.size + 'px system-ui,sans-serif'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText(t.s, t.x, t.y); c.fillStyle = t.color; c.fillText(t.s, t.x, t.y); }
    c.restore();
  }

  /* ---------- score / combo ---------- */
  C.hit = function (base, x, y) {
    C.combo++; lastHit = C.time; C.mult = Math.min(8, 1 + Math.floor(C.combo / 4));
    var pts = Math.round(base * C.mult); C.score += pts;
    if (x != null) C.text(x, y, '+' + pts, C.mult > 1 ? '#ffd84a' : '#fff');
    if (C.combo > 0 && C.combo % 4 === 0) { C.sfx('combo', Math.min(C.mult, 6)); C.haptic('medium'); if (C.W) C.text(C.W / 2, C.H * 0.3, 'COMBO x' + C.mult + '!', '#ffd84a', 30); }
    return pts;
  };
  C.add = function (n, x, y) { C.score += n; if (x != null) C.text(x, y, '+' + n, '#9fe8ff'); };
  C.missCombo = function () { C.combo = 0; C.mult = 1; };
  C.addCoins = function (n) { runCoins += n; };
  C.menuExtra = function () { return $('#menu-extra'); };

  /* ---------- lifecycle ---------- */
  function setState(s) { C.state = s; }
  C.start = function () {
    if (C.state === 'play') return;
    unlock();
    var s = C.save, t = today();
    if (s.lastDay !== t) { s.streak = s.lastDay === yest() ? s.streak + 1 : 1; s.lastDay = t; C.persist(); }
    C.score = 0; C.combo = 0; C.mult = 1; revived = false; doubled = false; runCoins = 0; parts.length = 0; texts.length = 0; scoreShown = -1;
    $('#menu').classList.add('hidden'); $('#over').classList.add('hidden'); $('#hud').classList.remove('hidden');
    game.start(); setState('play'); C.sfx('start'); C.haptic('light'); refreshTarget(); TG.start();
  };
  C.over = function () {
    if (C.state !== 'play') return;
    setState('over'); C.shake(14, 0.4); C.sfx('die'); C.haptic('error');
    var s = C.save, nb = C.score > s.best; if (nb) s.best = C.score; s.games++; s.coins += runCoins; C.persist();
    if (game.onOver) game.onOver();
    setTimeout(function () { showOver(nb); }, 700);
  };
  async function showOver(nb) {
    if (C.state !== 'over') return;
    plays++;
    if (plays % TG_CFG().interstitialEvery === 0) { await TG.showInterstitial(); }
    $('#o-score').textContent = C.score;
    var msg = nb && C.score > 0 ? '🏆 NEW BEST!' : '';
    if (C.score > C.target.score && C.target.score > 0) { msg = '🎉 You beat ' + C.target.name + '!'; TG.haptic('success'); C.sfx('win'); }
    else if (C.target.score > 0) msg = msg || ('Only ' + (C.target.score - C.score) + ' to beat ' + C.target.name);
    if (game.verdict) { var vm = game.verdict(msg); if (vm) msg = vm; }
    $('#o-msg').textContent = msg;
    $('#o-stats').innerHTML = '<span>🏆 Best <b>' + C.save.best + '</b></span><span>🪙 +<b id="o-coins">' + runCoins + '</b></span><span>🔥 <b>' + shownStreak() + '</b> day streak</span>';
    $('#revive-btn').classList.toggle('hidden', revived || !!cfg.noRevive);
    var d = $('#double-btn'); d.classList.toggle('hidden', runCoins <= 0); d.disabled = false;
    $('#over').classList.remove('hidden'); $('#hud').classList.add('hidden'); updateMenu();
  }
  function TG_CFG() { return window.TGFB_CONFIG; }
  function snapshot() {
    try { var o = document.createElement('canvas'); o.width = 400; o.height = Math.round(400 * cv.height / cv.width); o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height); return o.toDataURL('image/jpeg', 0.6); } catch (e) { return ''; }
  }
  function updateMenu() {
    $('#m-best').textContent = C.save.best; $('#m-streak').textContent = shownStreak(); refreshTarget();
    $('#m-coins').textContent = C.save.coins;
  }
  function refreshTarget() {
    var t = C.target;
    if (!t.real) { t.score = Math.max(cfg.defaultTarget || 20, Math.ceil(C.save.best * 1.15)); t.name = 'Rival Bot'; }
    $('#m-target').textContent = '🎯 Beat ' + t.name + ': ' + t.score;
    var h = $('#tgt'); if (h) { h.textContent = '🎯 ' + t.name + ' ' + t.score; h.classList.toggle('beat', C.score > t.score); }
  }
  function updateHud() {
    if (C.score !== scoreShown) { scoreShown = C.score; $('#score').textContent = C.score; refreshTargetLite(); }
    $('#combo').textContent = C.combo >= 2 ? ('🔥 ' + C.combo + ' combo · x' + C.mult) : '';
    if (C.combo > 0 && C.time - lastHit > (cfg.comboWindow || 3)) C.missCombo();
  }
  function refreshTargetLite() { var h = $('#tgt'); if (h) h.classList.toggle('beat', C.score > C.target.score); }

  /* ---------- UI ---------- */
  function mount() {
    var st = document.documentElement.style; st.setProperty('--a', cfg.accent); st.setProperty('--b', cfg.accent2);
    document.title = cfg.title;
    $('#app').innerHTML =
      '<canvas id="game"></canvas>' +
      '<div id="hud" class="hidden"><div id="score">0</div><div id="combo"></div><div id="tgt"></div></div>' +
      '<button id="mute-btn" data-action="mute" aria-label="Toggle sound">🔊</button>' +
      '<div id="menu" class="panel"><div class="logo">' + cfg.title + '</div><div class="tag">' + cfg.tagline + '</div>' +
      '<div class="stats"><span>🏆 Best <b id="m-best">0</b></span><span>🔥 <b id="m-streak">0</b> day streak</span><span>🪙 <b id="m-coins">0</b></span></div>' +
      '<div id="m-target" class="target"></div><div id="menu-extra"></div>' +
      '<button id="play-btn" data-action="play" class="big">▶ PLAY</button>' +
      '<button data-action="challenge" class="ghost">⚔ Challenge a Friend</button><div class="hint">' + cfg.hint + '</div></div>' +
      '<div id="over" class="panel hidden"><div class="logo sm">' + (cfg.overTitle || 'GAME OVER') + '</div><div id="o-score" class="bigscore">0</div><div id="o-msg"></div><div id="o-stats" class="stats"></div>' +
      '<button id="revive-btn" data-action="revive" class="ad">' + (cfg.reviveLabel || '🎬 Revive (watch ad)') + '</button>' +
      '<button id="double-btn" data-action="double" class="ad">🎬 2x Coins (watch ad)</button>' +
      '<button id="replay-btn" data-action="replay" class="big">↻ PLAY AGAIN</button>' +
      '<button data-action="challenge" class="ghost">⚔ Challenge a Friend</button></div>' +
      '<div id="toast"></div>';
    cv = $('#game'); cx = cv.getContext('2d');
    $('#mute-btn').textContent = C.save.muted ? '🔇' : '🔊';
  }
  async function act(a) {
    unlock();
    if (a === 'play' || a === 'replay') C.start();
    else if (a === 'mute') { C.save.muted = !C.save.muted; $('#mute-btn').textContent = C.save.muted ? '🔇' : '🔊'; C.persist(); C.sfx('tap'); }
    else if (a === 'challenge') {
      var sc = Math.max(C.state === 'over' ? C.score : 0, C.save.best);
      TG.challenge({ score: sc, image: snapshot() });
    } else if (a === 'revive') {
      var ok = await TG.showRewarded('revive');
      if (ok && C.state === 'over') { revived = true; $('#over').classList.add('hidden'); $('#hud').classList.remove('hidden'); game.revive(); setState('play'); C.sfx('win'); }
      else if (!ok) C.toast('Ad not available');
    } else if (a === 'double') {
      var d = $('#double-btn'); if (doubled) return; d.disabled = true;
      var ok2 = await TG.showRewarded('coins');
      if (ok2) { doubled = true; C.save.coins += runCoins; runCoins *= 2; C.persist(); $('#o-coins').textContent = runCoins; d.classList.add('hidden'); C.sfx('coin', 5); updateMenu(); }
      else { d.disabled = false; C.toast('Ad not available'); }
    }
  }
  function resize() {
    var app = $('#app'); DPR = Math.min(window.devicePixelRatio || 1, 3);
    C.W = app.clientWidth || window.innerWidth; C.H = app.clientHeight || window.innerHeight;
    cv.width = Math.round(C.W * DPR); cv.height = Math.round(C.H * DPR);
    if (game.resize) game.resize(C.W, C.H);
  }
  function frame(ts) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; C.time += dt;
    try {
      if (C.state === 'play') { game.update(dt); updateHud(); } else if (game.idle) game.idle(dt);
      updateFx(dt);
      cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.save();
      if (shakeT > 0) { shakeT -= dt; var m = shakeM * Math.max(0, shakeT / 0.3); cx.translate((rnd() - 0.5) * m, (rnd() - 0.5) * m); }
      game.draw(cx, C.W, C.H, C.time); drawFx(cx); cx.restore();
    } catch (e) { if (!C._err) { C._err = 1; console.error(e); } }
  }
  C.init = function (conf, g) {
    cfg = conf; game = g; C.cfg = conf;
    mount(); resize(); window.addEventListener('resize', resize);
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-action]'); if (b) act(b.dataset.action); });
    function pt(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    cv.addEventListener('pointerdown', function (e) { unlock(); if (C.state !== 'play') return; try { cv.setPointerCapture(e.pointerId); } catch (x) {} var p = pt(e); if (game.onDown) game.onDown(p[0], p[1], e.pointerId); e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (C.state !== 'play') return; var p = pt(e); if (game.onMove) game.onMove(p[0], p[1], e.pointerId, e.buttons > 0); });
    var up = function (e) { if (C.state !== 'play') return; var p = pt(e); if (game.onUp) game.onUp(p[0], p[1], e.pointerId); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    window.addEventListener('keydown', function (e) {
      unlock();
      if (C.state === 'menu' && (e.key === 'Enter' || e.key === ' ')) { C.start(); e.preventDefault(); return; }
      if (C.state === 'play') { if (game.onKey) game.onKey(e); if (e.key === ' ' || e.key.indexOf('Arrow') === 0) e.preventDefault(); }
    });
    window.addEventListener('keyup', function (e) { if (C.state === 'play' && game.onKeyUp) game.onKeyUp(e); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && ac) ac.suspend().catch(function () {}); else if (ac) ac.resume().catch(function () {}); });
    game.init && game.init(C);
    updateMenu(); requestAnimationFrame(frame);
    (async function () {
      TG.progress(20); await TG.init(); TG.progress(60);
      var saved = await TG.load();
      if (saved && typeof saved === 'object') {
        var best = Math.max(saved.best || 0, C.save.best);
        C.save = Object.assign(C.save, saved, { best: best, extra: Object.assign({}, saved.extra || {}, C.save.extra) });
        $('#mute-btn').textContent = C.save.muted ? '🔇' : '🔊';
      }
      var ch = await TG.getChallenge(); if (ch && ch.score > 0) { C.target = { score: ch.score, name: ch.name, real: true }; }
      if (game.onLoad) game.onLoad();
      updateMenu(); TG.progress(100); TG.start(); C.ready = true;
    })().catch(function () { C.ready = true; });
  };
})();
