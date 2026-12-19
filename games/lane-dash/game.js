/* Neon Lane Dash — Synthwave 3-Lane Endless Runner (Playgama Bridge SDK v2.5.3) */
(function () {
  'use strict';

  var STORAGE_KEY = 'neon_lane_dash_v1';
  var SKINS = [
    { id: 'cyber_cyan',    name: 'Cyber Cyan',    cost: 0,   primary: '#00f0ff', accent: '#ff2a85', trail: 'rgba(0,240,255,0.55)' },
    { id: 'solar_flare',   name: 'Solar Flare',   cost: 50,  primary: '#ffae00', accent: '#ff3b00', trail: 'rgba(255,174,0,0.55)' },
    { id: 'toxic_pulse',   name: 'Toxic Pulse',   cost: 120, primary: '#39ff14', accent: '#00ffd5', trail: 'rgba(57,255,20,0.55)' },
    { id: 'plasma_violet', name: 'Plasma Violet', cost: 250, primary: '#c44dff', accent: '#ff66cc', trail: 'rgba(196,77,255,0.55)' },
    { id: 'crimson_ghost', name: 'Crimson Ghost', cost: 400, primary: '#ff1744', accent: '#f8fafc', trail: 'rgba(255,23,68,0.55)' },
    { id: 'hyper_gold',    name: 'Hyper Gold',    cost: 650, primary: '#ffd700', accent: '#00f5ff', trail: 'rgba(255,215,0,0.6)' }
  ];

  /* ---------- Persistence (routed via Playgama wrapper localStorage shim) ---------- */
  var save = {
    highScore: 0,
    coins: 0,
    unlockedSkins: ['cyber_cyan'],
    equippedSkin: 'cyber_cyan',
    muted: false
  };

  function loadSave() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (typeof parsed.highScore === 'number' && isFinite(parsed.highScore)) save.highScore = Math.max(0, Math.floor(parsed.highScore));
        if (typeof parsed.coins === 'number' && isFinite(parsed.coins)) save.coins = Math.max(0, Math.floor(parsed.coins));
        if (Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length) {
          save.unlockedSkins = parsed.unlockedSkins.filter(function (id) { return SKINS.some(function (s) { return s.id === id; }); });
          if (save.unlockedSkins.indexOf('cyber_cyan') === -1) save.unlockedSkins.unshift('cyber_cyan');
        }
        if (typeof parsed.equippedSkin === 'string' && save.unlockedSkins.indexOf(parsed.equippedSkin) !== -1) {
          save.equippedSkin = parsed.equippedSkin;
        }
        save.muted = !!parsed.muted;
      }
    } catch (e) {}
  }

  function writeSave() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (e) {}
  }

  function getSkin() {
    for (var i = 0; i < SKINS.length; i++) {
      if (SKINS[i].id === save.equippedSkin) return SKINS[i];
    }
    return SKINS[0];
  }

  /* ---------- Procedural WebAudio Synth SFX ---------- */
  var audioCtx = null;
  var externalPaused = false;

  function ensureAudio() {
    if (save.muted || externalPaused) return null;
    try {
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playTone(type, f1, f2, dur, vol, delay) {
    var ctx = ensureAudio();
    if (!ctx) return;
    try {
      var t0 = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(f1, t0);
      if (f2 && f2 !== f1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol || 0.12, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch (e) {}
  }

  function sfxLane()   { playTone('triangle', 260, 440, 0.075, 0.08); }
  function sfxJump()   { playTone('sine', 240, 680, 0.16, 0.11); playTone('triangle', 360, 820, 0.12, 0.06, 0.02); }
  function sfxSlide()  { playTone('sawtooth', 320, 110, 0.14, 0.08); }
  function sfxCoin(combo) {
    var base = 660 + Math.min(combo || 0, 8) * 45;
    playTone('sine', base, base * 1.35, 0.09, 0.10);
    playTone('triangle', base * 1.5, base * 1.8, 0.08, 0.06, 0.035);
  }
  function sfxPower()  { playTone('sine', 440, 880, 0.16, 0.12); playTone('triangle', 660, 1320, 0.18, 0.10, 0.06); }
  function sfxShieldBreak() { playTone('sawtooth', 520, 140, 0.24, 0.14); playTone('square', 280, 90, 0.18, 0.08, 0.04); }
  function sfxBoost()  { playTone('sawtooth', 180, 740, 0.32, 0.12); playTone('sine', 360, 1120, 0.35, 0.10, 0.05); }
  function sfxSmash()  { playTone('square', 220, 75, 0.14, 0.11); }
  function sfxCrash()  { playTone('sawtooth', 180, 38, 0.38, 0.18); playTone('square', 95, 28, 0.34, 0.12, 0.03); }
  function sfxClick()  { playTone('triangle', 520, 680, 0.05, 0.07); }
  function sfxUnlock() { playTone('sine', 523, 659, 0.12, 0.11, 0); playTone('sine', 659, 784, 0.12, 0.11, 0.09); playTone('sine', 784, 1046, 0.22, 0.13, 0.18); }

  /* ---------- Playgama Wrapper Helpers ---------- */
  function pg() { return window.KroszPlaygama || null; }
  function pgGameplayStart() { try { var p = pg(); if (p && p.gameplayStart) p.gameplayStart(); } catch (e) {} }
  function pgGameplayStop()  { try { var p = pg(); if (p && p.gameplayStop) p.gameplayStop(); } catch (e) {} }
  function pgInterstitial(placement) {
    try {
      var p = pg();
      if (p && typeof p.showInterstitial === 'function') return p.showInterstitial(placement);
    } catch (e) {}
    return Promise.resolve(false);
  }
  function pgRewarded(placement) {
    try {
      var p = pg();
      if (p && typeof p.showRewarded === 'function') return p.showRewarded(placement);
    } catch (e) {}
    return Promise.resolve(false);
  }

  /* ---------- DOM References ---------- */
  var canvas = document.getElementById('gameCanvas');
  var ctx = canvas.getContext('2d');
  var hudScore = document.getElementById('hudScore');
  var hudCoins = document.getElementById('hudCoins');
  var hudSpeed = document.getElementById('hudSpeed');
  var buffBar = document.getElementById('buffBar');
  var touchControls = document.getElementById('touchControls');
  var btnMute = document.getElementById('btnMute');
  var btnPause = document.getElementById('btnPause');

  var titleOverlay = document.getElementById('titleOverlay');
  var pauseOverlay = document.getElementById('pauseOverlay');
  var gameOverOverlay = document.getElementById('gameOverOverlay');
  var skinOverlay = document.getElementById('skinOverlay');

  var titleBest = document.getElementById('titleBest');
  var titleCoins = document.getElementById('titleCoins');
  var titleSkinName = document.getElementById('titleSkinName');
  var btnPlay = document.getElementById('btnPlay');
  var btnHeadstart = document.getElementById('btnHeadstart');
  var btnDoubleTitle = document.getElementById('btnDoubleTitle');
  var btnSkinsTitle = document.getElementById('btnSkinsTitle');

  var btnResume = document.getElementById('btnResume');
  var btnPauseMenu = document.getElementById('btnPauseMenu');

  var goScore = document.getElementById('goScore');
  var goBest = document.getElementById('goBest');
  var goCoins = document.getElementById('goCoins');
  var goDoubleAmt = document.getElementById('goDoubleAmt');
  var btnRevive = document.getElementById('btnRevive');
  var btnDoubleCoins = document.getElementById('btnDoubleCoins');
  var btnRetry = document.getElementById('btnRetry');
  var btnSkinsGo = document.getElementById('btnSkinsGo');
  var btnMenu = document.getElementById('btnMenu');

  var shopCoins = document.getElementById('shopCoins');
  var skinGrid = document.getElementById('skinGrid');
  var btnCloseSkins = document.getElementById('btnCloseSkins');
  var toastEl = document.getElementById('toast');

  var toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ---------- Game State ---------- */
  var state = {
    mode: 'title', // 'title' | 'playing' | 'paused' | 'gameover'
    returnOverlayFromSkins: 'title',
    width: 1280,
    height: 800,
    dpr: 1,

    // Player physics
    lane: 0,           // -1, 0, +1
    lanePos: 0,        // smoothly interpolated -1..1
    lean: 0,
    y: 0,              // jump height (0 = ground, >0 = air)
    vy: 0,
    slideTimer: 0,     // >0 when sliding
    runPhase: 0,

    // Run metrics
    score: 0,
    distance: 0,
    runCoins: 0,
    coinCombo: 0,
    coinComboTimer: 0,
    speed: 1.0,        // world z-units per second multiplier
    gridOffset: 0,
    shake: 0,
    flashAlpha: 0,
    flashColor: '#00f0ff',

    // Power-ups & Rewarded hooks
    shield: false,
    magnetTimer: 0,
    invincibleTimer: 0,
    headstartTimer: 0,
    doubleCoinsNextRun: false,
    doubleCoinsActive: false,
    runCoinsDoubledPost: false,
    revivedThisRun: false,
    adBusy: false,

    // Entities
    obstacles: [],
    pickups: [],
    particles: [],
    stars: [],
    spawnTimer: 0,
    waveIndex: 0
  };

  function initStars() {
    state.stars = [];
    for (var i = 0; i < 65; i++) {
      state.stars.push({
        x: Math.random(),
        y: Math.random() * 0.44,
        r: 0.8 + Math.random() * 1.6,
        twinkle: Math.random() * Math.PI * 2
      });
    }
  }

  function resize() {
    var w = window.innerWidth || 1280;
    var h = window.innerHeight || 800;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = w;
    state.height = h;
    state.dpr = dpr;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ---------- UI Sync ---------- */
  function syncMuteUI() {
    btnMute.textContent = save.muted ? '🔇' : '🔊';
  }

  function syncTitleUI() {
    titleBest.textContent = String(save.highScore);
    titleCoins.textContent = String(save.coins);
    titleSkinName.textContent = getSkin().name;
    if (state.doubleCoinsNextRun) {
      btnDoubleTitle.classList.add('active-perk');
      btnDoubleTitle.innerHTML = '✓ 2X COIN RUN ARMED';
      btnDoubleTitle.disabled = true;
    } else {
      btnDoubleTitle.classList.remove('active-perk');
      btnDoubleTitle.innerHTML = '<span class="ad-tag">▶ AD</span> 2X COIN RUN';
      btnDoubleTitle.disabled = false;
    }
  }

  function syncGameOverUI() {
    goScore.textContent = String(Math.floor(state.score));
    goBest.textContent = String(save.highScore);
    goCoins.textContent = '+' + state.runCoins;

    if (state.revivedThisRun) {
      btnRevive.style.display = 'none';
    } else {
      btnRevive.style.display = 'inline-flex';
      btnRevive.disabled = false;
    }

    if (state.runCoins > 0 && !state.doubleCoinsActive && !state.runCoinsDoubledPost) {
      btnDoubleCoins.style.display = 'inline-flex';
      btnDoubleCoins.disabled = false;
      goDoubleAmt.textContent = String(state.runCoins);
    } else {
      btnDoubleCoins.style.display = 'none';
    }
  }

  function syncHud() {
    hudScore.textContent = String(Math.floor(state.score));
    hudCoins.textContent = String(state.mode === 'playing' || state.mode === 'paused' ? state.runCoins : save.coins);
    var effSpeed = state.speed * (state.headstartTimer > 0 ? 1.65 : 1.0);
    hudSpeed.textContent = effSpeed.toFixed(1) + 'x';

    var html = '';
    if (state.headstartTimer > 0) html += '<span class="buff boost">⚡ BOOST ' + state.headstartTimer.toFixed(1) + 's</span>';
    if (state.shield) html += '<span class="buff shield">🛡 SHIELD</span>';
    if (state.magnetTimer > 0) html += '<span class="buff magnet">🧲 MAGNET ' + state.magnetTimer.toFixed(1) + 's</span>';
    if (state.doubleCoinsActive) html += '<span class="buff x2">2X COINS</span>';
    buffBar.innerHTML = html;
  }

  function setOverlays(which) {
    titleOverlay.classList.toggle('open', which === 'title');
    pauseOverlay.classList.toggle('open', which === 'paused');
    gameOverOverlay.classList.toggle('open', which === 'gameover');
    skinOverlay.classList.toggle('open', which === 'skins');
    touchControls.classList.toggle('visible', which === 'none');
    btnPause.style.visibility = (which === 'none' || which === 'paused') ? 'visible' : 'hidden';
  }

  /* ---------- Skin Shop ---------- */
  function renderSkins() {
    shopCoins.textContent = String(save.coins);
    skinGrid.innerHTML = '';
    SKINS.forEach(function (skin) {
      var owned = save.unlockedSkins.indexOf(skin.id) !== -1;
      var equipped = save.equippedSkin === skin.id;
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'skin-card' + (equipped ? ' equipped' : owned ? ' owned' : '');
      card.dataset.skinId = skin.id;
      var statusText = equipped ? 'EQUIPPED' : owned ? 'EQUIP' : '🪙 ' + skin.cost;
      card.innerHTML =
        '<div class="skin-swatch" style="background:linear-gradient(135deg,' + skin.primary + ',' + skin.accent + ');"></div>' +
        '<div class="skin-name">' + skin.name + '</div>' +
        '<div class="skin-status">' + statusText + '</div>';
      card.addEventListener('click', function () {
        sfxClick();
        if (owned) {
          save.equippedSkin = skin.id;
          writeSave();
          renderSkins();
          syncTitleUI();
          showToast('Equipped ' + skin.name);
        } else if (save.coins >= skin.cost) {
          save.coins -= skin.cost;
          save.unlockedSkins.push(skin.id);
          save.equippedSkin = skin.id;
          writeSave();
          sfxUnlock();
          renderSkins();
          syncTitleUI();
          syncHud();
          showToast('Unlocked ' + skin.name + '!');
        } else {
          showToast('Need ' + (skin.cost - save.coins) + ' more coins');
        }
      });
      skinGrid.appendChild(card);
    });
  }

  function openSkins(from) {
    state.returnOverlayFromSkins = from || 'title';
    renderSkins();
    setOverlays('skins');
  }

  function closeSkins() {
    syncTitleUI();
    syncGameOverUI();
    setOverlays(state.returnOverlayFromSkins);
  }

  /* ---------- Run Lifecycle ---------- */
  function startRun(opts) {
    opts = opts || {};
    state.mode = 'playing';
    state.lane = 0;
    state.lanePos = 0;
    state.lean = 0;
    state.y = 0;
    state.vy = 0;
    state.slideTimer = 0;
    state.runPhase = 0;

    state.score = 0;
    state.distance = 0;
    state.runCoins = 0;
    state.coinCombo = 0;
    state.coinComboTimer = 0;
    state.speed = 1.0;
    state.shake = 0;
    state.flashAlpha = 0;

    state.shield = !!opts.headstart;
    state.magnetTimer = 0;
    state.invincibleTimer = opts.headstart ? 5.5 : 0;
    state.headstartTimer = opts.headstart ? 5.0 : 0;
    state.doubleCoinsActive = state.doubleCoinsNextRun || !!opts.doubleCoins;
    state.doubleCoinsNextRun = false;
    state.runCoinsDoubledPost = false;
    state.revivedThisRun = false;

    state.obstacles = [];
    state.pickups = [];
    state.particles = [];
    state.spawnTimer = 0.55;
    state.waveIndex = 0;

    setOverlays('none');
    syncHud();
    if (opts.headstart) {
      sfxBoost();
      triggerFlash('#00f0ff', 0.35);
      showToast('⚡ HEADSTART SHIELD + HYPER BOOST!');
    } else if (state.doubleCoinsActive) {
      showToast('🪙 2X COIN RUN ACTIVE!');
    }
    pgGameplayStart();
  }

  function endRun() {
    if (state.mode !== 'playing') return;
    state.mode = 'gameover';
    sfxCrash();
    state.shake = 18;
    triggerFlash('#ff2a85', 0.45);
    spawnExplosion(state.lanePos, 0.92, '#ff2a85', 26);

    var finalScore = Math.floor(state.score);
    if (finalScore > save.highScore) save.highScore = finalScore;
    save.coins += state.runCoins;
    writeSave();

    pgGameplayStop();
    syncGameOverUI();
    syncTitleUI();
    syncHud();
    setOverlays('gameover');
  }

  function reviveRun() {
    if (state.mode !== 'gameover' || state.revivedThisRun) return;
    state.revivedThisRun = true;
    // Revert the banked runCoins until the run actually finishes again so we don't double-count
    save.coins = Math.max(0, save.coins - state.runCoins);
    writeSave();

    // Clear nearby obstacles so player has a clean runway
    state.obstacles = state.obstacles.filter(function (o) { return o.z < 0.25; });
    state.invincibleTimer = 2.6;
    state.y = 0;
    state.vy = 0;
    state.slideTimer = 0;
    state.mode = 'playing';

    sfxPower();
    triggerFlash('#00f0ff', 0.35);
    setOverlays('none');
    syncHud();
    showToast('⚡ SECOND CHANCE REVIVE!');
    pgGameplayStart();
  }

  function pauseGame(silent) {
    if (state.mode !== 'playing') return;
    state.mode = 'paused';
    pgGameplayStop();
    if (!silent) setOverlays('paused');
  }

  function resumeGame() {
    if (state.mode !== 'paused') return;
    state.mode = 'playing';
    setOverlays('none');
    pgGameplayStart();
  }

  /* ---------- Player Actions ---------- */
  function switchLane(dir) {
    if (state.mode !== 'playing') return;
    var next = Math.max(-1, Math.min(1, state.lane + dir));
    if (next !== state.lane) {
      state.lane = next;
      state.lean = dir * 0.38;
      sfxLane();
    }
  }

  function doJump() {
    if (state.mode !== 'playing') return;
    if (state.y <= 0.02) {
      state.vy = 3.25;
      state.slideTimer = 0;
      sfxJump();
      spawnBurst(state.lanePos, 0.90, getSkin().primary, 10);
    }
  }

  function doSlide() {
    if (state.mode !== 'playing') return;
    if (state.y > 0.05) {
      // Fast slam down into slide
      state.vy = -5.5;
    }
    state.slideTimer = 0.62;
    sfxSlide();
    spawnBurst(state.lanePos, 0.92, '#ff2a85', 8);
  }

  /* ---------- Particles & Feedback ---------- */
  function triggerFlash(color, alpha) {
    state.flashColor = color;
    state.flashAlpha = alpha;
  }

  function spawnBurst(lanePos, z, color, count) {
    var pt = project(lanePos, z, 0.08);
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 40 + Math.random() * 140;
      state.particles.push({
        x: pt.x, y: pt.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        r: 2 + Math.random() * 3.5,
        color: color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6
      });
    }
  }

  function spawnExplosion(lanePos, z, color, count) {
    var pt = project(lanePos, z, 0.14);
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 70 + Math.random() * 240;
      state.particles.push({
        x: pt.x, y: pt.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        r: 3 + Math.random() * 4.5,
        color: i % 2 === 0 ? color : '#00f0ff',
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  /* ---------- Spawner (Fair, Dynamic Synthwave Waves) ---------- */
  function spawnWave() {
    state.waveIndex++;
    var lanes = [-1, 0, 1];
    // Shuffle lanes
    for (var i = lanes.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = lanes[i]; lanes[i] = lanes[j]; lanes[j] = tmp;
    }

    var obsCount = Math.random() < Math.min(0.68, 0.34 + state.waveIndex * 0.015) ? 2 : 1;
    var types = ['barrier', 'laser', 'block'];

    for (var k = 0; k < obsCount; k++) {
      var t = types[Math.floor(Math.random() * types.length)];
      // Never block all 3 lanes with impassable blocks; max 2 obstacles leaves 1 open lane guaranteed
      state.obstacles.push({
        lane: lanes[k],
        z: 0.02,
        type: t,
        hit: false
      });

      // Sometimes place a jump-arc coin over a low barrier
      if (t === 'barrier' && Math.random() < 0.55) {
        state.pickups.push({ lane: lanes[k], xPos: lanes[k], z: 0.02, y: 0.48, kind: 'coin', taken: false });
      }
    }

    // Coin line in the open lane
    var openLane = lanes[2];
    if (Math.random() < 0.78) {
      var coinCount = 3 + Math.floor(Math.random() * 3);
      for (var c = 0; c < coinCount; c++) {
        state.pickups.push({
          lane: openLane,
          xPos: openLane,
          z: 0.02 - c * 0.055,
          y: 0.14,
          kind: 'coin',
          taken: false
        });
      }
    }

    // Occasional Shield or Coin Magnet power-up
    if (state.waveIndex % 7 === 0) {
      var pKind = Math.random() < 0.5 ? 'shield' : 'magnet';
      state.pickups.push({
        lane: openLane,
        xPos: openLane,
        z: -0.05,
        y: 0.22,
        kind: pKind,
        taken: false
      });
    }
  }

  /* ---------- Pseudo-3D Projection ---------- */
  // z = 0 is horizon, z = 1 is bottom edge of screen; player sits at z = 0.86
  function project(lanePos, z, height) {
    var w = state.width;
    var h = state.height;
    var horizonY = h * 0.36;
    var roadBottomY = h * 0.98;
    var persp = Math.pow(Math.max(0.001, z), 1.68);
    var y = horizonY + persp * (roadBottomY - horizonY);
    var roadHalfW = (w * (w < 600 ? 0.46 : 0.34)) * (0.07 + persp * 0.93);
    var laneWidth = (roadHalfW * 2) / 3;
    var x = w * 0.5 + lanePos * laneWidth;
    var scale = 0.12 + persp * 1.15;
    var lift = (height || 0) * scale * (h * 0.16);
    return { x: x, y: y - lift, groundY: y, scale: scale, laneWidth: laneWidth, roadHalfW: roadHalfW };
  }

  /* ---------- Simulation Step ---------- */
  function update(dt) {
    // Background animation runs even on title screen
    var idleSpeed = state.mode === 'playing'
      ? state.speed * (state.headstartTimer > 0 ? 1.65 : 1.0)
      : 0.38;

    state.gridOffset = (state.gridOffset + dt * idleSpeed * 1.45) % 1;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 42);
    if (state.flashAlpha > 0) state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.8);

    // Update particles
    for (var p = state.particles.length - 1; p >= 0; p--) {
      var pt = state.particles[p];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 320 * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(p, 1);
    }

    if (state.mode !== 'playing') return;

    // Escalate speed smoothly
    state.speed = Math.min(2.35, 1.0 + state.distance * 0.00055);
    var zRate = 0.56 * state.speed * (state.headstartTimer > 0 ? 1.65 : 1.0);

    state.distance += dt * 26 * state.speed * (state.headstartTimer > 0 ? 1.65 : 1.0);
    state.score += dt * 32 * state.speed * (state.headstartTimer > 0 ? 1.8 : 1.0);
    state.runPhase += dt * (11 + state.speed * 4);

    // Smooth lane lerp & lean decay
    var laneDiff = state.lane - state.lanePos;
    state.lanePos += laneDiff * Math.min(1, dt * 16);
    state.lean += (laneDiff * 0.35 - state.lean) * Math.min(1, dt * 12);

    // Jump physics
    if (state.y > 0 || state.vy !== 0) {
      state.y += state.vy * dt;
      state.vy -= 9.8 * dt;
      if (state.y <= 0) {
        state.y = 0;
        state.vy = 0;
      }
    }

    // Timers
    if (state.slideTimer > 0) state.slideTimer = Math.max(0, state.slideTimer - dt);
    if (state.magnetTimer > 0) state.magnetTimer = Math.max(0, state.magnetTimer - dt);
    if (state.invincibleTimer > 0) state.invincibleTimer = Math.max(0, state.invincibleTimer - dt);
    if (state.headstartTimer > 0) {
      state.headstartTimer = Math.max(0, state.headstartTimer - dt);
      if (Math.random() < 0.65) spawnBurst(state.lanePos, 0.89, '#ffd447', 1);
    }
    if (state.coinComboTimer > 0) {
      state.coinComboTimer -= dt;
      if (state.coinComboTimer <= 0) state.coinCombo = 0;
    }

    // Spawn waves
    state.spawnTimer -= dt * (state.headstartTimer > 0 ? 1.35 : 1.0);
    if (state.spawnTimer <= 0) {
      spawnWave();
      state.spawnTimer = Math.max(0.42, 0.96 - (state.speed - 1.0) * 0.34);
    }

    var playerZ = 0.86;

    // Move & collide obstacles
    for (var i = state.obstacles.length - 1; i >= 0; i--) {
      var o = state.obstacles[i];
      o.z += zRate * dt;
      if (o.z > 1.18) {
        state.obstacles.splice(i, 1);
        continue;
      }
      if (!o.hit && Math.abs(o.z - playerZ) < 0.055 && Math.abs(o.lane - state.lanePos) < 0.44) {
        var cleared = false;
        if (o.type === 'barrier' && state.y > 0.24) cleared = true;
        if (o.type === 'laser' && state.slideTimer > 0 && state.y < 0.1) cleared = true;

        if (!cleared) {
          o.hit = true;
          if (state.headstartTimer > 0) {
            // Hyper-boost smashes right through obstacles for bonus score!
            state.score += 150;
            state.shake = 7;
            sfxSmash();
            spawnExplosion(o.lane, o.z, '#ffd447', 16);
            state.obstacles.splice(i, 1);
          } else if (state.invincibleTimer > 0) {
            // Invincible blink passes through cleanly
          } else if (state.shield) {
            state.shield = false;
            state.invincibleTimer = 1.4;
            state.shake = 12;
            sfxShieldBreak();
            triggerFlash('#00f0ff', 0.35);
            spawnExplosion(o.lane, o.z, '#00f0ff', 18);
            state.obstacles.splice(i, 1);
            showToast('🛡 SHIELD ABSORBED HIT!');
          } else {
            endRun();
            return;
          }
        }
      }
    }

    // Move & collect pickups
    for (var j = state.pickups.length - 1; j >= 0; j--) {
      var pk = state.pickups[j];
      pk.z += zRate * dt;
      if (pk.z > 1.16) {
        state.pickups.splice(j, 1);
        continue;
      }
      // Coin Magnet pull
      if (pk.kind === 'coin' && state.magnetTimer > 0 && pk.z > 0.38 && pk.z < 0.96) {
        pk.xPos += (state.lanePos - pk.xPos) * Math.min(1, dt * 11);
        pk.y += (Math.max(0.14, state.y + 0.14) - pk.y) * Math.min(1, dt * 9);
      }

      if (!pk.taken && Math.abs(pk.z - playerZ) < 0.068 && Math.abs(pk.xPos - state.lanePos) < 0.48) {
        if (pk.kind === 'coin') {
          var yDist = Math.abs((state.y + 0.15) - pk.y);
          if (yDist < 0.46 || state.magnetTimer > 0) {
            pk.taken = true;
            var val = state.doubleCoinsActive ? 2 : 1;
            state.runCoins += val;
            state.score += 25 * val;
            state.coinCombo++;
            state.coinComboTimer = 1.1;
            sfxCoin(state.coinCombo);
            spawnBurst(pk.xPos, pk.z, '#ffd447', 6);
            state.pickups.splice(j, 1);
          }
        } else if (pk.kind === 'shield') {
          pk.taken = true;
          state.shield = true;
          state.score += 100;
          sfxPower();
          triggerFlash('#00f0ff', 0.22);
          spawnBurst(pk.xPos, pk.z, '#00f0ff', 14);
          showToast('🛡 SHIELD ACTIVATED!');
          state.pickups.splice(j, 1);
        } else if (pk.kind === 'magnet') {
          pk.taken = true;
          state.magnetTimer = 8.0;
          state.score += 100;
          sfxPower();
          triggerFlash('#ff66cc', 0.22);
          spawnBurst(pk.xPos, pk.z, '#ff66cc', 14);
          showToast('🧲 COIN MAGNET (8s)!');
          state.pickups.splice(j, 1);
        }
      }
    }

    syncHud();
  }

  /* ---------- Rendering ---------- */
  function render() {
    var w = state.width;
    var h = state.height;
    var horizonY = h * 0.36;

    ctx.save();
    if (state.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    // 1. Synthwave Sky
    var sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, '#050212');
    sky.addColorStop(0.55, '#130734');
    sky.addColorStop(1, '#3b0b5e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 4);

    // Stars
    var tNow = performance.now() * 0.002;
    for (var s = 0; s < state.stars.length; s++) {
      var st = state.stars[s];
      var a = 0.4 + 0.55 * Math.sin(tNow + st.twinkle);
      ctx.fillStyle = 'rgba(215, 238, 255,' + a.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Retro Sliced Sun
    var sunR = Math.min(w, h) * 0.135;
    var sunX = w * 0.5;
    var sunY = horizonY - sunR * 0.35;
    var sunGrad = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY + sunR);
    sunGrad.addColorStop(0, '#fff066');
    sunGrad.addColorStop(0.45, '#ff7b00');
    sunGrad.addColorStop(1, '#ff1a8c');
    ctx.save();
    ctx.shadowColor = '#ff2a85';
    ctx.shadowBlur = 34;
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sun scanline slices
    ctx.fillStyle = '#290846';
    for (var sl = 0; sl < 5; sl++) {
      var sy = sunY + sunR * (0.18 + sl * 0.15);
      var sh = 2 + sl * 1.4;
      ctx.fillRect(sunX - sunR - 2, sy, sunR * 2 + 4, sh);
    }

    // Distant Wireframe Mountains
    ctx.fillStyle = '#0d0424';
    ctx.strokeStyle = 'rgba(255, 42, 133, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    var peaks = [0.08, 0.17, 0.28, 0.37, 0.63, 0.74, 0.85, 0.94, 1.0];
    var peakH = [0.09, 0.04, 0.12, 0.03, 0.04, 0.11, 0.05, 0.09, 0.0];
    for (var m = 0; m < peaks.length; m++) {
      ctx.lineTo(w * peaks[m], horizonY - h * peakH[m]);
    }
    ctx.lineTo(w, horizonY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Ground Plane + Perspective Grid
    var ground = ctx.createLinearGradient(0, horizonY, 0, h);
    ground.addColorStop(0, '#160530');
    ground.addColorStop(0.4, '#0b041d');
    ground.addColorStop(1, '#060312');
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Horizon Glow
    var hGlow = ctx.createLinearGradient(0, horizonY - 12, 0, horizonY + 26);
    hGlow.addColorStop(0, 'rgba(255, 42, 133, 0)');
    hGlow.addColorStop(0.45, 'rgba(255, 42, 133, 0.55)');
    hGlow.addColorStop(1, 'rgba(0, 240, 255, 0)');
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, horizonY - 12, w, 38);

    // Side Cyber Grid lines outside highway
    var topEdge = project(-1.5, 0.001, 0);
    var topRight = project(1.5, 0.001, 0);
    var botLeft = project(-1.5, 1.02, 0);
    var botRight = project(1.5, 1.02, 0);

    // Highway dark asphalt
    ctx.fillStyle = 'rgba(8, 6, 26, 0.94)';
    ctx.beginPath();
    ctx.moveTo(topEdge.x, topEdge.y);
    ctx.lineTo(topRight.x, topRight.y);
    ctx.lineTo(botRight.x, botRight.y);
    ctx.lineTo(botLeft.x, botLeft.y);
    ctx.closePath();
    ctx.fill();

    // Subtle highlight on active lane
    var aL1 = project(state.lane - 0.5, 0.01, 0);
    var aR1 = project(state.lane + 0.5, 0.01, 0);
    var aL2 = project(state.lane - 0.5, 1.02, 0);
    var aR2 = project(state.lane + 0.5, 1.02, 0);
    var laneGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    laneGrad.addColorStop(0, 'rgba(0, 240, 255, 0.01)');
    laneGrad.addColorStop(1, 'rgba(0, 240, 255, 0.12)');
    ctx.fillStyle = laneGrad;
    ctx.beginPath();
    ctx.moveTo(aL1.x, aL1.y);
    ctx.lineTo(aR1.x, aR1.y);
    ctx.lineTo(aR2.x, aR2.y);
    ctx.lineTo(aL2.x, aL2.y);
    ctx.closePath();
    ctx.fill();

    // Scrolling horizontal perspective lines (across whole ground + highway)
    var numRows = 14;
    for (var r = 0; r < numRows; r++) {
      var gz = (r + state.gridOffset) / numRows;
      var pRow = project(0, gz, 0);
      var alpha = 0.12 + gz * 0.42;
      ctx.strokeStyle = 'rgba(168, 85, 247,' + (alpha * 0.65).toFixed(2) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, pRow.groundY);
      ctx.lineTo(w, pRow.groundY);
      ctx.stroke();

      // Brighter cyan strip inside highway
      var hl = project(-1.5, gz, 0);
      var hr = project(1.5, gz, 0);
      ctx.strokeStyle = 'rgba(0, 240, 255,' + (alpha * 0.72).toFixed(2) + ')';
      ctx.lineWidth = 1 + gz * 1.4;
      ctx.beginPath();
      ctx.moveTo(hl.x, hl.groundY);
      ctx.lineTo(hr.x, hr.groundY);
      ctx.stroke();
    }

    // Highway outer neon rails & lane dividers
    var rails = [-1.5, -0.5, 0.5, 1.5];
    for (var rl = 0; rl < rails.length; rl++) {
      var isOuter = (rl === 0 || rl === 3);
      var pTop = project(rails[rl], 0.001, 0);
      var pBot = project(rails[rl], 1.02, 0);
      ctx.save();
      ctx.strokeStyle = isOuter ? '#ff2a85' : 'rgba(0, 240, 255, 0.55)';
      ctx.lineWidth = isOuter ? 3.5 : 2;
      if (isOuter) { ctx.shadowColor = '#ff2a85'; ctx.shadowBlur = 14; }
      ctx.beginPath();
      ctx.moveTo(pTop.x, pTop.y);
      ctx.lineTo(pBot.x, pBot.y);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Draw depth-sorted Pickups & Obstacles (far -> near)
    var drawList = [];
    for (var i = 0; i < state.obstacles.length; i++) {
      if (state.obstacles[i].z > 0.01) drawList.push({ z: state.obstacles[i].z, kind: 'obs', ref: state.obstacles[i] });
    }
    for (var j = 0; j < state.pickups.length; j++) {
      if (state.pickups[j].z > 0.01) drawList.push({ z: state.pickups[j].z, kind: 'pk', ref: state.pickups[j] });
    }
    drawList.push({ z: 0.86, kind: 'player', ref: null });
    drawList.sort(function (a, b) { return a.z - b.z; });

    for (var d = 0; d < drawList.length; d++) {
      var item = drawList[d];
      if (item.kind === 'obs') drawObstacle(item.ref);
      else if (item.kind === 'pk') drawPickup(item.ref);
      else drawPlayer();
    }

    // 4. Particles
    for (var ptIdx = 0; ptIdx < state.particles.length; ptIdx++) {
      var pObj = state.particles[ptIdx];
      var pa = Math.max(0, pObj.life / pObj.maxLife);
      ctx.globalAlpha = pa;
      ctx.fillStyle = pObj.color;
      ctx.beginPath();
      ctx.arc(pObj.x, pObj.y, pObj.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 5. Speed lines during high speed or headstart boost
    if (state.mode === 'playing' && (state.speed > 1.5 || state.headstartTimer > 0)) {
      var intensity = state.headstartTimer > 0 ? 0.42 : (state.speed - 1.5) * 0.25;
      ctx.strokeStyle = state.headstartTimer > 0 ? 'rgba(255, 212, 71,' + intensity.toFixed(2) + ')' : 'rgba(0, 240, 255,' + intensity.toFixed(2) + ')';
      ctx.lineWidth = 2;
      for (var sln = 0; sln < 8; sln++) {
        var ang = (sln / 8) * Math.PI * 2 + (tNow * 0.3);
        var r1 = Math.min(w, h) * 0.34;
        var r2 = Math.max(w, h) * 0.65;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + Math.cos(ang) * r1, h * 0.45 + Math.sin(ang) * r1);
        ctx.lineTo(w * 0.5 + Math.cos(ang) * r2, h * 0.45 + Math.sin(ang) * r2);
        ctx.stroke();
      }
    }

    // 6. Screen Flash
    if (state.flashAlpha > 0.01) {
      ctx.fillStyle = state.flashColor;
      ctx.globalAlpha = state.flashAlpha;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawObstacle(o) {
    var pt = project(o.lane, o.z, 0);
    var bw = pt.laneWidth * 0.78;
    ctx.save();

    if (o.type === 'barrier') {
      // Low glowing orange-red jump barrier
      var bh = pt.scale * 34;
      ctx.fillStyle = '#240b18';
      ctx.strokeStyle = '#ff5a1f';
      ctx.lineWidth = Math.max(1.5, pt.scale * 2.5);
      ctx.shadowColor = '#ff5a1f';
      ctx.shadowBlur = 14 * pt.scale;
      ctx.fillRect(pt.x - bw * 0.5, pt.groundY - bh, bw, bh);
      ctx.strokeRect(pt.x - bw * 0.5, pt.groundY - bh, bw, bh);

      // Neon hazard chevron bar
      ctx.fillStyle = '#ffae00';
      ctx.fillRect(pt.x - bw * 0.45, pt.groundY - bh * 0.68, bw * 0.9, bh * 0.24);
    } else if (o.type === 'laser') {
      // Overhead magenta laser gate (slide underneath!)
      var postH = pt.scale * 92;
      var beamY = pt.groundY - postH * 0.72;
      var beamH = Math.max(4, pt.scale * 16);
      var postW = Math.max(3, pt.scale * 8);

      // Side pylons
      ctx.fillStyle = '#1e1038';
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 1.5;
      ctx.fillRect(pt.x - bw * 0.5, pt.groundY - postH, postW, postH);
      ctx.strokeRect(pt.x - bw * 0.5, pt.groundY - postH, postW, postH);
      ctx.fillRect(pt.x + bw * 0.5 - postW, pt.groundY - postH, postW, postH);
      ctx.strokeRect(pt.x + bw * 0.5 - postW, pt.groundY - postH, postW, postH);

      // Glowing laser beam across top
      ctx.shadowColor = '#ff2a85';
      ctx.shadowBlur = 18 * pt.scale;
      ctx.fillStyle = '#ff2a85';
      ctx.fillRect(pt.x - bw * 0.46, beamY, bw * 0.92, beamH);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(pt.x - bw * 0.46, beamY + beamH * 0.3, bw * 0.92, beamH * 0.35);
    } else {
      // Full Cyber Block (must switch lane)
      var mh = pt.scale * 96;
      var grad = ctx.createLinearGradient(pt.x, pt.groundY - mh, pt.x, pt.groundY);
      grad.addColorStop(0, '#ff1744');
      grad.addColorStop(0.5, '#5b1256');
      grad.addColorStop(1, '#1a082c');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#ff3b7f';
      ctx.lineWidth = Math.max(1.5, pt.scale * 2.5);
      ctx.shadowColor = '#ff1744';
      ctx.shadowBlur = 16 * pt.scale;
      ctx.fillRect(pt.x - bw * 0.46, pt.groundY - mh, bw * 0.92, mh);
      ctx.strokeRect(pt.x - bw * 0.46, pt.groundY - mh, bw * 0.92, mh);

      // Inner X warning emblem
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = Math.max(1.5, pt.scale * 2);
      var pad = bw * 0.22;
      ctx.beginPath();
      ctx.moveTo(pt.x - bw * 0.46 + pad, pt.groundY - mh * 0.78);
      ctx.lineTo(pt.x + bw * 0.46 - pad, pt.groundY - mh * 0.24);
      ctx.moveTo(pt.x + bw * 0.46 - pad, pt.groundY - mh * 0.78);
      ctx.lineTo(pt.x - bw * 0.46 + pad, pt.groundY - mh * 0.24);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPickup(pk) {
    var bob = Math.sin(performance.now() * 0.006 + pk.z * 8) * 0.04;
    var pt = project(pk.xPos, pk.z, pk.y + bob);
    var r = Math.max(4, pt.scale * 14);
    ctx.save();

    if (pk.kind === 'coin') {
      var spinW = Math.max(0.28, Math.abs(Math.cos(performance.now() * 0.006 + pk.z * 6)));
      ctx.shadowColor = '#ffd447';
      ctx.shadowBlur = 12 * pt.scale;
      ctx.fillStyle = '#ffd447';
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, r * spinW, r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff7cc';
      ctx.lineWidth = Math.max(1, pt.scale * 1.8);
      ctx.stroke();
    } else if (pk.kind === 'shield') {
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 18 * pt.scale;
      ctx.fillStyle = 'rgba(0, 240, 255, 0.28)';
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = Math.max(2, pt.scale * 2.5);
      ctx.beginPath();
      for (var k = 0; k < 6; k++) {
        var ang = (k / 6) * Math.PI * 2 - Math.PI / 2;
        var hx = pt.x + Math.cos(ang) * r * 1.35;
        var hy = pt.y + Math.sin(ang) * r * 1.35;
        if (k === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (pk.kind === 'magnet') {
      ctx.shadowColor = '#ff66cc';
      ctx.shadowBlur = 18 * pt.scale;
      ctx.strokeStyle = '#ff66cc';
      ctx.lineWidth = Math.max(2.5, pt.scale * 4);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r * 1.15, Math.PI * 0.15, Math.PI * 0.85, true);
      ctx.stroke();
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPlayer() {
    var skin = getSkin();
    var pt = project(state.lanePos, 0.86, state.y);
    var groundPt = project(state.lanePos, 0.86, 0);
    var sc = pt.scale;

    // Blink during invincibility
    if (state.invincibleTimer > 0 && state.headstartTimer <= 0 && Math.floor(performance.now() / 80) % 2 === 0) {
      return;
    }

    ctx.save();
    // Ground shadow
    var shadowScale = Math.max(0.35, 1 - state.y * 0.9);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.beginPath();
    ctx.ellipse(groundPt.x, groundPt.groundY + 4, sc * 28 * shadowScale, sc * 10 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(pt.x, pt.y);
    ctx.rotate(state.lean);

    var sliding = state.slideTimer > 0 && state.y < 0.08;
    var bob = (state.y === 0 && !sliding) ? Math.sin(state.runPhase) * 4 * sc : 0;

    // Hyper-Boost golden afterglow
    if (state.headstartTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#ffd447';
      ctx.shadowColor = '#ffd447';
      ctx.shadowBlur = 24;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -34 * sc, 44 * sc, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Magnet pulse ring
    if (state.magnetTimer > 0) {
      var pulse = (performance.now() * 0.003) % 1;
      ctx.strokeStyle = 'rgba(255, 102, 204,' + (1 - pulse).toFixed(2) + ')';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -32 * sc, (26 + pulse * 36) * sc, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (sliding) {
      // Sleek low cyber-slide pose
      ctx.shadowColor = skin.primary;
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#120e29';
      ctx.strokeStyle = skin.primary;
      ctx.lineWidth = 2.5;
      roundRect(ctx, -28 * sc, -26 * sc, 56 * sc, 24 * sc, 10 * sc);
      ctx.fill();
      ctx.stroke();

      // Visor streak
      ctx.fillStyle = skin.accent;
      ctx.fillRect(-16 * sc, -19 * sc, 32 * sc, 7 * sc);
    } else {
      // Legs animated stride
      var legSwing = Math.sin(state.runPhase) * 9 * sc;
      ctx.strokeStyle = skin.accent;
      ctx.lineWidth = 6 * sc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-9 * sc, -24 * sc + bob);
      ctx.lineTo(-11 * sc, -4 * sc + Math.max(0, legSwing));
      ctx.moveTo(9 * sc, -24 * sc + bob);
      ctx.lineTo(11 * sc, -4 * sc + Math.max(0, -legSwing));
      ctx.stroke();

      // Cyber torso
      ctx.shadowColor = skin.primary;
      ctx.shadowBlur = 18;
      var bodyGrad = ctx.createLinearGradient(0, -64 * sc, 0, -20 * sc);
      bodyGrad.addColorStop(0, skin.primary);
      bodyGrad.addColorStop(1, '#151036');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = skin.primary;
      ctx.lineWidth = 2.2;
      roundRect(ctx, -19 * sc, -60 * sc + bob, 38 * sc, 38 * sc, 10 * sc);
      ctx.fill();
      ctx.stroke();

      // Glowing back-pack / jet-core
      ctx.fillStyle = skin.accent;
      roundRect(ctx, -9 * sc, -50 * sc + bob, 18 * sc, 16 * sc, 5 * sc);
      ctx.fill();

      // Cyber Helmet
      ctx.fillStyle = '#0e0a24';
      ctx.strokeStyle = skin.primary;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -72 * sc + bob, 14 * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Neon visor strip
      ctx.fillStyle = skin.accent;
      ctx.fillRect(-10 * sc, -75 * sc + bob, 20 * sc, 5 * sc);
    }

    // Active Shield Hex Bubble
    if (state.shield) {
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 18;
      ctx.fillStyle = 'rgba(0, 240, 255, 0.14)';
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -40 * sc, 46 * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  /* ---------- Main Loop ---------- */
  var lastTime = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    if (!externalPaused) {
      update(dt);
      render();
    }
    requestAnimationFrame(loop);
  }

  /* ---------- Rewarded Ad Flows ---------- */
  function runRewarded(placement, onGranted) {
    if (state.adBusy) return;
    state.adBusy = true;
    sfxClick();
    pgRewarded(placement).then(function (ok) {
      state.adBusy = false;
      if (ok) {
        onGranted();
      } else {
        showToast('Rewarded ad not completed');
      }
    }).catch(function () {
      state.adBusy = false;
      showToast('Ad unavailable right now');
    });
  }

  /* ---------- Event Wiring ---------- */
  btnPlay.addEventListener('click', function () {
    sfxClick();
    startRun({});
  });

  // Rewarded Hook #1: Headstart Shield
  btnHeadstart.addEventListener('click', function () {
    runRewarded('headstart_shield', function () {
      startRun({ headstart: true });
    });
  });

  // Rewarded Hook #3a: 2x Coin Run (Title)
  btnDoubleTitle.addEventListener('click', function () {
    runRewarded('double_coins', function () {
      state.doubleCoinsNextRun = true;
      sfxPower();
      syncTitleUI();
      showToast('🪙 2X COIN RUN ARMED FOR NEXT RUN!');
    });
  });

  // Rewarded Hook #2: Second Chance Revive (Game Over)
  btnRevive.addEventListener('click', function () {
    runRewarded('revive', function () {
      reviveRun();
    });
  });

  // Rewarded Hook #3b: 2x Run Coins (Game Over)
  btnDoubleCoins.addEventListener('click', function () {
    if (state.runCoins <= 0 || state.runCoinsDoubledPost) return;
    runRewarded('double_coins', function () {
      var bonus = state.runCoins;
      state.runCoins += bonus;
      state.runCoinsDoubledPost = true;
      save.coins += bonus;
      writeSave();
      sfxUnlock();
      syncGameOverUI();
      syncTitleUI();
      syncHud();
      showToast('🪙 DOUBLED! +' + bonus + ' BONUS COINS ADDED!');
    });
  });

  btnRetry.addEventListener('click', function () {
    sfxClick();
    pgInterstitial('game_over').then(function () {
      startRun({});
    });
  });

  btnMenu.addEventListener('click', function () {
    sfxClick();
    pgInterstitial('restart').then(function () {
      state.mode = 'title';
      syncTitleUI();
      syncHud();
      setOverlays('title');
    });
  });

  btnSkinsTitle.addEventListener('click', function () { sfxClick(); openSkins('title'); });
  btnSkinsGo.addEventListener('click', function () { sfxClick(); openSkins('gameover'); });
  btnCloseSkins.addEventListener('click', function () { sfxClick(); closeSkins(); });

  btnMute.addEventListener('click', function () {
    save.muted = !save.muted;
    writeSave();
    syncMuteUI();
    if (save.muted && audioCtx && audioCtx.state === 'running') {
      try { audioCtx.suspend(); } catch (e) {}
    } else if (!save.muted) {
      sfxClick();
    }
  });

  btnPause.addEventListener('click', function () {
    sfxClick();
    if (state.mode === 'playing') pauseGame(false);
    else if (state.mode === 'paused') resumeGame();
  });

  btnResume.addEventListener('click', function () { sfxClick(); resumeGame(); });
  btnPauseMenu.addEventListener('click', function () {
    sfxClick();
    state.mode = 'title';
    pgGameplayStop();
    syncTitleUI();
    syncHud();
    setOverlays('title');
  });

  // On-screen tap controls
  function bindCtrl(id, fn) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); fn(); });
  }
  bindCtrl('btnLeft',  function () { switchLane(-1); });
  bindCtrl('btnRight', function () { switchLane(1); });
  bindCtrl('btnJump',  doJump);
  bindCtrl('btnSlide', doSlide);

  // Keyboard controls
  window.addEventListener('keydown', function (e) {
    if (e.repeat) return;
    var k = e.code || e.key;
    if (k === 'ArrowLeft' || k === 'KeyA')  { e.preventDefault(); switchLane(-1); }
    else if (k === 'ArrowRight' || k === 'KeyD') { e.preventDefault(); switchLane(1); }
    else if (k === 'ArrowUp' || k === 'KeyW' || k === 'Space') { e.preventDefault(); doJump(); }
    else if (k === 'ArrowDown' || k === 'KeyS') { e.preventDefault(); doSlide(); }
    else if (k === 'KeyP' || k === 'Escape') {
      if (state.mode === 'playing') pauseGame(false);
      else if (state.mode === 'paused') resumeGame();
    }
  });

  // Touch swipe controls on canvas
  var touchStart = null;
  var touchHandled = false;
  canvas.addEventListener('touchstart', function (e) {
    if (!e.touches || !e.touches.length) return;
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    touchHandled = false;
  }, { passive: true });

  canvas.addEventListener('touchmove', function (e) {
    if (!touchStart || touchHandled || !e.touches || !e.touches.length) return;
    var dx = e.touches[0].clientX - touchStart.x;
    var dy = e.touches[0].clientY - touchStart.y;
    var thresh = 26;
    if (Math.abs(dx) > thresh || Math.abs(dy) > thresh) {
      touchHandled = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        switchLane(dx > 0 ? 1 : -1);
      } else {
        if (dy < 0) doJump();
        else doSlide();
      }
    }
  }, { passive: true });

  canvas.addEventListener('touchend', function () {
    touchStart = null;
    touchHandled = false;
  }, { passive: true });

  /* ---------- Pause / Mute Integration with Playgama Wrapper & Tab Visibility ---------- */
  function handleExternalPause() {
    externalPaused = true;
    if (audioCtx && audioCtx.state === 'running') { try { audioCtx.suspend(); } catch (e) {} }
    if (state.mode === 'playing') pauseGame(true);
  }
  function handleExternalResume() {
    externalPaused = false;
    lastTime = performance.now();
    if (!save.muted && audioCtx && audioCtx.state === 'suspended') { try { audioCtx.resume(); } catch (e) {} }
    if (state.mode === 'paused' && !pauseOverlay.classList.contains('open')) resumeGame();
  }

  window.__portalGame = { pause: handleExternalPause, resume: handleExternalResume };
  window.addEventListener('krosz:pause', handleExternalPause);
  window.addEventListener('krosz:resume', handleExternalResume);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) handleExternalPause();
    else handleExternalResume();
  });

  /* ---------- Testability Helper ---------- */
  window.__neonLaneDash = {
    getState: function () {
      return {
        mode: state.mode,
        lane: state.lane,
        y: state.y,
        slideTimer: state.slideTimer,
        score: Math.floor(state.score),
        distance: Math.floor(state.distance),
        runCoins: state.runCoins,
        coins: save.coins,
        highScore: save.highScore,
        shield: state.shield,
        magnetTimer: state.magnetTimer,
        headstartTimer: state.headstartTimer,
        doubleCoinsNextRun: state.doubleCoinsNextRun,
        doubleCoinsActive: state.doubleCoinsActive,
        runCoinsDoubledPost: state.runCoinsDoubledPost,
        revivedThisRun: state.revivedThisRun,
        unlockedSkins: save.unlockedSkins.slice(),
        equippedSkin: save.equippedSkin,
        muted: save.muted,
        paused: state.mode === 'paused' || externalPaused
      };
    },
    startRun: startRun,
    triggerCrashForTest: function () {
      if (state.mode === 'playing') {
        state.shield = false;
        state.invincibleTimer = 0;
        state.headstartTimer = 0;
        if (state.runCoins === 0) state.runCoins = 12;
        if (state.score < 250) state.score = 320;
        endRun();
      }
    },
    addCoinsForTest: function (n) {
      save.coins += (n || 0);
      writeSave();
      syncTitleUI();
      syncHud();
    },
    openSkins: openSkins,
    closeSkins: closeSkins,
    switchLane: switchLane,
    jump: doJump,
    slide: doSlide
  };

  /* ---------- Boot ---------- */
  loadSave();
  initStars();
  resize();
  window.addEventListener('resize', resize);
  syncMuteUI();
  syncTitleUI();
  syncHud();
  setOverlays('title');
  requestAnimationFrame(loop);
})();
