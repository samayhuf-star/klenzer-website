/* Tower Guard TD — Tactical HTML5 Canvas + WebAudio Tower Defense (Playgama Bridge SDK v2.5.3) */
(function () {
  'use strict';

  const COLS = 12;
  const ROWS = 8;
  const MAX_WAVES = 30;
  const STORAGE_KEY = 'krosz_tower_guard_td_v1';

  // Winding S-curve path (29 tiles, clear tactical bends)
  const PATH_CELLS = [
    [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [9, 1], [10, 1],
    [10, 2], [10, 3],
    [9, 3], [8, 3], [7, 3], [6, 3], [5, 3], [4, 3], [3, 3], [2, 3], [1, 3],
    [1, 4], [1, 5], [1, 6],
    [2, 6], [3, 6], [4, 6], [5, 6], [6, 6], [7, 6], [8, 6], [9, 6], [10, 6], [11, 6]
  ];
  const PATH_SET = new Set(PATH_CELLS.map(([c, r]) => c + ',' + r));

  // Tower specifications (Lv 1, Lv 2, Lv 3)
  const TOWER_SPECS = {
    pulse: {
      name: 'Pulse Turret',
      color: '#22d3ee',
      accent: '#67e8f9',
      cost: 50,
      levels: [
        { dmg: 18, range: 2.7, rate: 0.42, upgCost: 45 },
        { dmg: 32, range: 3.1, rate: 0.34, upgCost: 85 },
        { dmg: 54, range: 3.6, rate: 0.26, upgCost: 0 }
      ]
    },
    cannon: {
      name: 'Cannon Mortar',
      color: '#f97316',
      accent: '#fdba74',
      cost: 85,
      levels: [
        { dmg: 42, range: 2.5, rate: 1.35, splash: 1.15, upgCost: 70 },
        { dmg: 76, range: 2.85, rate: 1.18, splash: 1.4, upgCost: 120 },
        { dmg: 132, range: 3.2, rate: 1.0, splash: 1.65, upgCost: 0 }
      ]
    },
    cryo: {
      name: 'Cryo Tower',
      color: '#60a5fa',
      accent: '#bfdbfe',
      cost: 75,
      levels: [
        { dmg: 10, range: 2.35, rate: 1.05, slow: 0.42, slowDur: 2.2, upgCost: 60 },
        { dmg: 18, range: 2.75, rate: 0.92, slow: 0.50, slowDur: 2.7, upgCost: 105 },
        { dmg: 30, range: 3.15, rate: 0.80, slow: 0.58, slowDur: 3.2, upgCost: 0 }
      ]
    },
    tesla: {
      name: 'Tesla Coil',
      color: '#a855f7',
      accent: '#e9d5ff',
      cost: 120,
      levels: [
        { dmg: 30, range: 2.6, rate: 0.65, chains: 2, upgCost: 95 },
        { dmg: 54, range: 3.0, rate: 0.55, chains: 3, upgCost: 155 },
        { dmg: 92, range: 3.4, rate: 0.45, chains: 4, upgCost: 0 }
      ]
    }
  };

  // DOM Elements
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const arenaWrap = document.getElementById('arenaWrap');
  const hudWave = document.getElementById('hudWave');
  const hudGold = document.getElementById('hudGold');
  const hudLives = document.getElementById('hudLives');
  const hudScore = document.getElementById('hudScore');
  const hudBest = document.getElementById('hudBest');
  const btnSpeed = document.getElementById('btnSpeed');
  const btnMute = document.getElementById('btnMute');
  const btnPause = document.getElementById('btnPause');
  const btnStartWave = document.getElementById('btnStartWave');
  const btnMeteor = document.getElementById('btnMeteor');
  const btnGoldDrop = document.getElementById('btnGoldDrop');
  const towerBtns = Array.from(document.querySelectorAll('.tbtn[data-tower]'));
  const upgradePanel = document.getElementById('upgradePanel');
  const upgTitle = document.getElementById('upgTitle');
  const upgStats = document.getElementById('upgStats');
  const btnUpgrade = document.getElementById('btnUpgrade');
  const btnSell = document.getElementById('btnSell');
  const btnUpgClose = document.getElementById('btnUpgClose');
  const startOverlay = document.getElementById('startOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const endOverlay = document.getElementById('endOverlay');
  const endTitle = document.getElementById('endTitle');
  const endStats = document.getElementById('endStats');
  const btnPlay = document.getElementById('btnPlay');
  const btnResume = document.getElementById('btnResume');
  const btnRestartPause = document.getElementById('btnRestartPause');
  const btnRevive = document.getElementById('btnRevive');
  const btnPlayAgain = document.getElementById('btnPlayAgain');
  const toastEl = document.getElementById('toast');

  // Persistent save
  let saveData = { bestWave: 0, highScore: 0, muted: false };
  function loadSave() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          saveData.bestWave = Number(parsed.bestWave) || 0;
          saveData.highScore = Number(parsed.highScore) || 0;
          saveData.muted = !!parsed.muted;
        }
      }
    } catch (e) {}
  }
  function persistSave() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (e) {}
  }

  // Procedural WebAudio Engine
  let audioCtx = null;
  function ensureAudio() {
    if (saveData.muted) return null;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(function () {});
      }
    } catch (e) {}
    return audioCtx;
  }
  function playTone(freq, freqEnd, dur, type, vol) {
    if (saveData.muted || paused || platformPaused) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (freqEnd && freqEnd !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
      }
      g.gain.setValueAtTime(vol || 0.08, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(t);
      osc.stop(t + dur);
    } catch (e) {}
  }
  const SFX = {
    pulse: () => playTone(680, 260, 0.07, 'triangle', 0.05),
    cannon: () => playTone(150, 42, 0.18, 'sawtooth', 0.09),
    cryo: () => playTone(920, 1280, 0.14, 'sine', 0.05),
    tesla: () => playTone(440, 880, 0.08, 'square', 0.045),
    pop: () => playTone(320, 520, 0.06, 'sine', 0.04),
    build: () => playTone(360, 620, 0.1, 'triangle', 0.08),
    upgrade: () => { playTone(440, 660, 0.09, 'triangle', 0.08); setTimeout(() => playTone(660, 990, 0.12, 'triangle', 0.08), 70); },
    sell: () => playTone(520, 300, 0.1, 'sine', 0.07),
    gold: () => { playTone(780, 1040, 0.1, 'sine', 0.09); setTimeout(() => playTone(1040, 1320, 0.14, 'sine', 0.09), 80); },
    meteor: () => { playTone(120, 32, 0.35, 'sawtooth', 0.12); playTone(260, 70, 0.25, 'square', 0.07); },
    boss: () => { playTone(110, 82, 0.35, 'sawtooth', 0.1); setTimeout(() => playTone(98, 73, 0.35, 'sawtooth', 0.1), 180); },
    hurt: () => playTone(180, 80, 0.16, 'sawtooth', 0.1),
    victory: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, f * 1.02, 0.16, 'triangle', 0.09), i * 110)); },
    defeat: () => { [330, 277, 220, 165].forEach((f, i) => setTimeout(() => playTone(f, f * 0.96, 0.2, 'sawtooth', 0.08), i * 130)); }
  };

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  // Game State
  let gameState = 'menu'; // 'menu' | 'playing' | 'paused' | 'defeat' | 'victory'
  let paused = false;
  let platformPaused = false;
  let speedMult = 1;
  let wave = 1;
  let waveActive = false;
  let gold = 180;
  let lives = 20;
  let score = 0;
  let selectedTowerType = 'pulse';
  let inspectedTower = null;
  let hoverCell = null;
  let shakeTime = 0;
  let shakeAmp = 0;
  let animTime = 0;
  let adBusy = false;

  let towers = [];
  let enemies = [];
  let projectiles = [];
  let particles = [];
  let beams = [];
  let rings = [];
  let floatTexts = [];
  let spawnQueue = [];
  let spawnTimer = 0;
  let nextEnemyId = 1;

  // Canvas layout metrics
  let tileSize = 64;
  let gridW = COLS * tileSize;
  let gridH = ROWS * tileSize;
  let dpr = 1;

  function resizeCanvas() {
    const rect = arenaWrap.getBoundingClientRect();
    const availW = Math.max(240, rect.width - 8);
    const availH = Math.max(160, rect.height - 8);
    tileSize = Math.floor(Math.min(availW / COLS, availH / ROWS));
    tileSize = Math.max(20, tileSize);
    gridW = tileSize * COLS;
    gridH = tileSize * ROWS;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(gridW * dpr);
    canvas.height = Math.round(gridH * dpr);
    canvas.style.width = gridW + 'px';
    canvas.style.height = gridH + 'px';
  }

  function cellCenter(c, r) {
    return { x: (c + 0.5) * tileSize, y: (r + 0.5) * tileSize };
  }

  function pathPos(progress) {
    const maxIdx = PATH_CELLS.length - 1;
    const clamped = Math.max(0, Math.min(maxIdx, progress));
    const i = Math.min(maxIdx - 1, Math.floor(clamped));
    const t = clamped - i;
    const [c0, r0] = PATH_CELLS[i];
    const [c1, r1] = PATH_CELLS[i + 1];
    return {
      x: (c0 + (c1 - c0) * t + 0.5) * tileSize,
      y: (r0 + (r1 - r0) * t + 0.5) * tileSize
    };
  }

  function isBuildable(c, r) {
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return false;
    if (PATH_SET.has(c + ',' + r)) return false;
    return !towers.some(t => t.c === c && t.r === r);
  }

  function getFirstBuildableTile() {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (isBuildable(c, r)) return { c, r };
      }
    }
    return null;
  }

  // Wave Generator (30 waves, Boss on 5, 10, 15, 20, 25, 30)
  function buildWaveQueue(w) {
    const q = [];
    const scale = Math.pow(1.16, w - 1);
    const isBossWave = (w % 5 === 0);
    const count = 8 + Math.floor(w * 1.35);

    for (let i = 0; i < count; i++) {
      let kind = 'scout';
      if (w >= 2 && i % 4 === 2) kind = 'trooper';
      if (w >= 4 && i % 5 === 3) kind = 'speeder';
      if (w >= 6 && i % 6 === 4) kind = 'tank';
      if (w >= 9 && i % 7 === 5) kind = 'drone';

      const base = {
        scout:   { hp: 38,  speed: 1.55, reward: 10, color: '#38bdf8', rad: 0.24, name: 'Scout' },
        trooper: { hp: 68,  speed: 1.25, reward: 14, color: '#fb923c', rad: 0.27, name: 'Trooper' },
        speeder: { hp: 44,  speed: 2.15, reward: 15, color: '#facc15', rad: 0.23, name: 'Speeder' },
        tank:    { hp: 145, speed: 0.92, reward: 22, color: '#f43f5e', rad: 0.32, name: 'Tank' },
        drone:   { hp: 110, speed: 1.50, reward: 24, color: '#c084fc', rad: 0.28, name: 'Drone' }
      }[kind];

      q.push({
        kind,
        maxHp: Math.round(base.hp * scale),
        speed: base.speed + Math.min(0.45, w * 0.012),
        reward: Math.round(base.reward + w * 0.6),
        color: base.color,
        rad: base.rad,
        isBoss: false,
        delay: Math.max(0.28, 0.82 - w * 0.015)
      });
    }

    if (isBossWave) {
      const bossTier = w / 5;
      q.push({
        kind: 'boss',
        name: 'BOSS MK-' + bossTier,
        maxHp: Math.round(520 * Math.pow(1.48, bossTier - 1) * (1 + w * 0.04)),
        speed: 0.78 + bossTier * 0.04,
        reward: 90 + bossTier * 35,
        color: '#ff2e63',
        rad: 0.42,
        isBoss: true,
        delay: 1.1
      });
    }
    return q;
  }

  function spawnEnemy(spec) {
    enemies.push({
      id: nextEnemyId++,
      kind: spec.kind,
      name: spec.name || spec.kind,
      hp: spec.maxHp,
      maxHp: spec.maxHp,
      speed: spec.speed,
      reward: spec.reward,
      color: spec.color,
      rad: spec.rad,
      isBoss: !!spec.isBoss,
      progress: 0,
      slowFactor: 1,
      slowTimer: 0,
      hitFlash: 0
    });
  }

  // Visual FX helpers
  function addParticles(x, y, color, count, speedMax) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * (speedMax || 90);
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.25 + Math.random() * 0.35,
        maxLife: 0.6,
        color,
        size: 2 + Math.random() * 3.5
      });
    }
  }
  function addRing(x, y, maxR, color, dur) {
    rings.push({ x, y, r: 4, maxR, color, life: dur || 0.35, maxLife: dur || 0.35 });
  }
  function addFloatText(x, y, text, color) {
    floatTexts.push({ x, y, text, color: color || '#fff', life: 1.05, maxLife: 1.05 });
  }
  function triggerShake(amp, dur) {
    shakeAmp = Math.max(shakeAmp, amp);
    shakeTime = Math.max(shakeTime, dur);
  }

  // UI Sync
  function syncHud() {
    hudWave.textContent = wave + '/' + MAX_WAVES;
    hudGold.textContent = String(gold);
    hudLives.textContent = String(lives);
    hudScore.textContent = String(score);
    hudBest.textContent = String(saveData.bestWave);
    btnSpeed.textContent = speedMult + 'x';
    btnSpeed.classList.toggle('active', speedMult === 2);
    btnMute.textContent = saveData.muted ? '🔇' : '🔊';

    btnStartWave.disabled = waveActive || gameState !== 'playing';
    btnStartWave.textContent = waveActive
      ? ('Wave ' + wave + (wave % 5 === 0 ? ' ☠' : '…'))
      : ('▶ Wave ' + wave + (wave % 5 === 0 ? ' BOSS' : ''));

    towerBtns.forEach(btn => {
      const k = btn.getAttribute('data-tower');
      const spec = TOWER_SPECS[k];
      btn.classList.toggle('selected', selectedTowerType === k);
      btn.classList.toggle('cant-afford', gold < spec.cost);
    });

    if (inspectedTower) {
      const spec = TOWER_SPECS[inspectedTower.type];
      const lvl = spec.levels[inspectedTower.level];
      upgTitle.textContent = spec.name + ' Lv ' + (inspectedTower.level + 1);
      upgStats.textContent = 'DMG ' + lvl.dmg + ' · RNG ' + lvl.range.toFixed(1) + (lvl.splash ? ' · AoE' : lvl.slow ? ' · Slow ' + Math.round(lvl.slow * 100) + '%' : lvl.chains ? ' · Chain ' + lvl.chains : '');
      if (inspectedTower.level < 2) {
        btnUpgrade.disabled = gold < lvl.upgCost;
        btnUpgrade.textContent = '⬆ Lv ' + (inspectedTower.level + 2) + ' ($' + lvl.upgCost + ')';
      } else {
        btnUpgrade.disabled = true;
        btnUpgrade.textContent = '★ MAX LV';
      }
      const refund = Math.round(inspectedTower.invested * 0.7);
      btnSell.textContent = 'Sell +$' + refund;
    }
  }

  function openUpgradePanel(tower) {
    inspectedTower = tower;
    upgradePanel.classList.add('open');
    syncHud();
  }
  function closeUpgradePanel() {
    inspectedTower = null;
    upgradePanel.classList.remove('open');
  }

  // Core Actions
  function resetGame() {
    wave = 1;
    waveActive = false;
    gold = 180;
    lives = 20;
    score = 0;
    speedMult = 1;
    towers = [];
    enemies = [];
    projectiles = [];
    particles = [];
    beams = [];
    rings = [];
    floatTexts = [];
    spawnQueue = [];
    spawnTimer = 0;
    closeUpgradePanel();
    syncHud();
  }

  function startGame() {
    ensureAudio();
    resetGame();
    gameState = 'playing';
    paused = false;
    startOverlay.classList.remove('open');
    pauseOverlay.classList.remove('open');
    endOverlay.classList.remove('open');
    if (window.KroszPlaygama) window.KroszPlaygama.gameplayStart();
    syncHud();
  }

  function startNextWave() {
    if (gameState !== 'playing' || waveActive) return;
    ensureAudio();
    spawnQueue = buildWaveQueue(wave);
    spawnTimer = 0.05;
    waveActive = true;
    if (wave % 5 === 0) {
      SFX.boss();
      showToast('⚠️ BOSS WAVE ' + wave + ' INCOMING!');
      triggerShake(5, 0.35);
    } else {
      SFX.build();
    }
    syncHud();
  }

  function placeTower(c, r) {
    if (gameState !== 'playing') return false;
    const existing = towers.find(t => t.c === c && t.r === r);
    if (existing) {
      openUpgradePanel(existing);
      return true;
    }
    if (!isBuildable(c, r)) {
      closeUpgradePanel();
      return false;
    }
    const spec = TOWER_SPECS[selectedTowerType];
    if (gold < spec.cost) {
      showToast('Need $' + spec.cost + ' for ' + spec.name);
      return false;
    }
    ensureAudio();
    gold -= spec.cost;
    const t = {
      c, r,
      type: selectedTowerType,
      level: 0,
      invested: spec.cost,
      cooldown: 0,
      angle: 0,
      recoil: 0
    };
    towers.push(t);
    const pos = cellCenter(c, r);
    addRing(pos.x, pos.y, tileSize * 0.75, spec.color, 0.3);
    addParticles(pos.x, pos.y, spec.accent, 10, 70);
    SFX.build();
    closeUpgradePanel();
    syncHud();
    return true;
  }

  function upgradeInspectedTower() {
    if (!inspectedTower || inspectedTower.level >= 2) return;
    const spec = TOWER_SPECS[inspectedTower.type];
    const lvl = spec.levels[inspectedTower.level];
    if (gold < lvl.upgCost) {
      showToast('Not enough gold!');
      return;
    }
    gold -= lvl.upgCost;
    inspectedTower.invested += lvl.upgCost;
    inspectedTower.level += 1;
    const pos = cellCenter(inspectedTower.c, inspectedTower.r);
    addRing(pos.x, pos.y, tileSize * 0.95, '#fbbf24', 0.35);
    addParticles(pos.x, pos.y, '#fbbf24', 14, 90);
    addFloatText(pos.x, pos.y - 10, 'LV ' + (inspectedTower.level + 1) + '!', '#fde047');
    SFX.upgrade();
    syncHud();
  }

  function sellInspectedTower() {
    if (!inspectedTower) return;
    const refund = Math.round(inspectedTower.invested * 0.7);
    const pos = cellCenter(inspectedTower.c, inspectedTower.r);
    gold += refund;
    towers = towers.filter(t => t !== inspectedTower);
    addFloatText(pos.x, pos.y, '+$' + refund, '#fbbf24');
    addParticles(pos.x, pos.y, '#fbbf24', 10, 70);
    SFX.sell();
    closeUpgradePanel();
    syncHud();
  }

  function toggleSpeed() {
    speedMult = speedMult === 1 ? 2 : 1;
    syncHud();
  }

  function toggleMute() {
    saveData.muted = !saveData.muted;
    persistSave();
    syncHud();
  }

  function setUserPaused(wantPause) {
    if (gameState !== 'playing' && gameState !== 'paused') return;
    paused = wantPause;
    gameState = paused ? 'paused' : 'playing';
    pauseOverlay.classList.toggle('open', paused);
    if (window.KroszPlaygama) {
      if (paused) window.KroszPlaygama.gameplayStop();
      else window.KroszPlaygama.gameplayStart();
    }
  }

  function triggerEnd(isVictory) {
    gameState = isVictory ? 'victory' : 'defeat';
    waveActive = false;
    closeUpgradePanel();
    if (wave > saveData.bestWave) saveData.bestWave = wave;
    if (score > saveData.highScore) saveData.highScore = score;
    persistSave();
    syncHud();

    endTitle.textContent = isVictory ? '🏆 VICTORY! NEXUS SAVED' : '💥 BASE BREACHED';
    endStats.textContent = 'Wave ' + wave + '/' + MAX_WAVES + ' · Score ' + score + ' · Best Wave ' + saveData.bestWave;
    btnRevive.style.display = isVictory ? 'none' : 'inline-flex';
    endOverlay.classList.add('open');

    if (isVictory) SFX.victory(); else SFX.defeat();
    if (window.KroszPlaygama) window.KroszPlaygama.gameplayStop();
  }

  // Playgama Rewarded Ad Helper
  async function runRewardedHook(placement, onReward) {
    if (adBusy) return false;
    adBusy = true;
    try {
      let rewarded = false;
      if (window.KroszPlaygama && typeof window.KroszPlaygama.showRewarded === 'function') {
        rewarded = await window.KroszPlaygama.showRewarded(placement);
      } else {
        rewarded = true;
      }
      if (rewarded) {
        onReward();
        return true;
      } else {
        showToast('Ad not completed — reward skipped');
        return false;
      }
    } finally {
      adBusy = false;
    }
  }

  // Rewarded Hook 1: Meteor Strike
  function applyMeteorStrike() {
    ensureAudio();
    SFX.meteor();
    triggerShake(10, 0.55);
    const targets = enemies.slice();
    if (targets.length > 0) {
      let killed = 0;
      targets.forEach(e => {
        const pos = pathPos(e.progress);
        const dmg = e.isBoss ? Math.round(e.maxHp * 0.45) : Math.max(250, e.maxHp);
        e.hp -= dmg;
        e.hitFlash = 0.25;
        addRing(pos.x, pos.y, tileSize * 1.1, '#f97316', 0.45);
        addParticles(pos.x, pos.y, '#fb923c', 14, 130);
        addParticles(pos.x, pos.y, '#fde047', 6, 90);
        if (e.hp <= 0) killed++;
      });
      // Clean dead enemies immediately for snappy reward feedback
      const survivors = [];
      for (const e of enemies) {
        if (e.hp <= 0) {
          gold += e.reward;
          score += e.reward * 5;
        } else {
          survivors.push(e);
        }
      }
      enemies = survivors;
      addFloatText(gridW * 0.5, gridH * 0.35, '☄️ METEOR STRIKE! (' + killed + ' KO)', '#fb923c');
      showToast('☄️ Meteor Strike eliminated ' + killed + ' enemies!');
    } else {
      // Visual barrage along path + bonus gold so it always has clear effect
      for (let i = 0; i < 6; i++) {
        const idx = Math.floor((i + 0.5) * (PATH_CELLS.length / 6));
        const pos = pathPos(idx);
        addRing(pos.x, pos.y, tileSize * 1.1, '#f97316', 0.45);
        addParticles(pos.x, pos.y, '#fb923c', 14, 120);
      }
      gold += 25;
      addFloatText(gridW * 0.5, gridH * 0.35, '☄️ METEOR BARRAGE +$25', '#fb923c');
      showToast('☄️ Meteor Barrage launched! (+$25 salvage)');
    }
    syncHud();
  }

  // Rewarded Hook 2: +150 Gold Supply Drop
  function applyGoldSupply() {
    ensureAudio();
    gold += 150;
    SFX.gold();
    addFloatText(gridW * 0.5, gridH * 0.42, '💰 +150 GOLD!', '#fde047');
    addParticles(gridW * 0.5, gridH * 0.42, '#fbbf24', 18, 120);
    showToast('💰 Supply Drop received: +150 Gold!');
    syncHud();
  }

  // Rewarded Hook 3: Revive Base (+10 Lives & Clear Exit)
  function applyReviveBase() {
    ensureAudio();
    lives = 10;
    const cutoff = (PATH_CELLS.length - 1) * 0.55;
    let cleared = 0;
    enemies = enemies.filter(e => {
      if (e.progress >= cutoff) {
        const pos = pathPos(e.progress);
        addRing(pos.x, pos.y, tileSize * 0.9, '#22d3ee', 0.4);
        addParticles(pos.x, pos.y, '#22d3ee', 12, 110);
        cleared++;
        return false;
      }
      return true;
    });
    const basePos = cellCenter(PATH_CELLS[PATH_CELLS.length - 1][0], PATH_CELLS[PATH_CELLS.length - 1][1]);
    addRing(basePos.x, basePos.y, tileSize * 2.2, '#34d399', 0.55);
    addFloatText(gridW * 0.5, gridH * 0.4, '🛡️ BASE REVIVED (+10 LIVES)', '#34d399');
    triggerShake(6, 0.35);
    SFX.upgrade();

    endOverlay.classList.remove('open');
    gameState = 'playing';
    paused = false;
    waveActive = enemies.length > 0 || spawnQueue.length > 0;
    if (window.KroszPlaygama) window.KroszPlaygama.gameplayStart();
    showToast('🛡️ Base Revived! +10 Lives' + (cleared ? ' & ' + cleared + ' threats purged' : ''));
    syncHud();
  }

  // Update Simulation
  function update(dt) {
    animTime += dt;
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      if (shakeTime === 0) shakeAmp = 0;
    }

    // Always animate visual effects
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life -= dt;
      r.r = r.maxR * (1 - r.life / r.maxLife);
      if (r.life <= 0) rings.splice(i, 1);
    }
    for (let i = beams.length - 1; i >= 0; i--) {
      beams[i].life -= dt;
      if (beams[i].life <= 0) beams.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i];
      f.y -= 28 * dt;
      f.life -= dt;
      if (f.life <= 0) floatTexts.splice(i, 1);
    }

    if (gameState !== 'playing' || paused || platformPaused) return;

    const simDt = dt * speedMult;

    // Spawning
    if (waveActive && spawnQueue.length > 0) {
      spawnTimer -= simDt;
      if (spawnTimer <= 0) {
        const next = spawnQueue.shift();
        spawnEnemy(next);
        spawnTimer = next.delay;
      }
    }

    // Move enemies
    const maxProgress = PATH_CELLS.length - 1;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - simDt);
      if (e.slowTimer > 0) {
        e.slowTimer -= simDt;
        if (e.slowTimer <= 0) e.slowFactor = 1;
      }
      e.progress += e.speed * e.slowFactor * simDt;
      if (e.progress >= maxProgress) {
        enemies.splice(i, 1);
        const dmg = e.isBoss ? 5 : 1;
        lives = Math.max(0, lives - dmg);
        triggerShake(7, 0.25);
        SFX.hurt();
        syncHud();
        if (lives <= 0) {
          triggerEnd(false);
          return;
        }
      }
    }

    // Towers attack
    for (const t of towers) {
      if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - simDt * 6);
      t.cooldown -= simDt;
      if (t.cooldown > 0) continue;

      const spec = TOWER_SPECS[t.type];
      const lvl = spec.levels[t.level];
      const tPos = cellCenter(t.c, t.r);
      const rangePx = lvl.range * tileSize;

      // Find furthest-along enemy in range
      const inRange = [];
      for (const e of enemies) {
        const ePos = pathPos(e.progress);
        const dx = ePos.x - tPos.x;
        const dy = ePos.y - tPos.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= rangePx) inRange.push({ e, ePos, dist });
      }
      if (inRange.length === 0) continue;
      inRange.sort((a, b) => b.e.progress - a.e.progress);

      const primary = inRange[0];
      t.angle = Math.atan2(primary.ePos.y - tPos.y, primary.ePos.x - tPos.x);
      t.cooldown = lvl.rate;
      t.recoil = 1;

      if (t.type === 'pulse') {
        SFX.pulse();
        projectiles.push({
          x: tPos.x, y: tPos.y,
          targetId: primary.e.id,
          tx: primary.ePos.x, ty: primary.ePos.y,
          speed: tileSize * 11,
          dmg: lvl.dmg,
          color: spec.color,
          splash: 0
        });
      } else if (t.type === 'cannon') {
        SFX.cannon();
        projectiles.push({
          x: tPos.x, y: tPos.y,
          targetId: primary.e.id,
          tx: primary.ePos.x, ty: primary.ePos.y,
          speed: tileSize * 7.2,
          dmg: lvl.dmg,
          color: spec.color,
          splash: lvl.splash * tileSize
        });
      } else if (t.type === 'cryo') {
        SFX.cryo();
        addRing(tPos.x, tPos.y, rangePx, '#60a5fa', 0.35);
        inRange.forEach(({ e, ePos }) => {
          e.hp -= lvl.dmg;
          e.slowFactor = Math.min(e.slowFactor, 1 - lvl.slow);
          e.slowTimer = Math.max(e.slowTimer, lvl.slowDur);
          e.hitFlash = 0.15;
          addParticles(ePos.x, ePos.y, '#93c5fd', 4, 45);
        });
      } else if (t.type === 'tesla') {
        SFX.tesla();
        const hits = inRange.slice(0, lvl.chains);
        let prevX = tPos.x, prevY = tPos.y;
        hits.forEach(({ e, ePos }) => {
          e.hp -= lvl.dmg;
          e.hitFlash = 0.15;
          beams.push({ x1: prevX, y1: prevY, x2: ePos.x, y2: ePos.y, color: '#c084fc', life: 0.16 });
          addParticles(ePos.x, ePos.y, '#e9d5ff', 5, 65);
          prevX = ePos.x; prevY = ePos.y;
        });
      }
    }

    // Update projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      const tgt = enemies.find(e => e.id === p.targetId);
      if (tgt) {
        const pos = pathPos(tgt.progress);
        p.tx = pos.x; p.ty = pos.y;
      }
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const dist = Math.hypot(dx, dy);
      const step = p.speed * simDt;
      if (dist <= step || dist < 4) {
        if (p.splash > 0) {
          addRing(p.tx, p.ty, p.splash, '#f97316', 0.28);
          addParticles(p.tx, p.ty, '#fb923c', 10, 95);
          for (const e of enemies) {
            const ep = pathPos(e.progress);
            if (Math.hypot(ep.x - p.tx, ep.y - p.ty) <= p.splash) {
              e.hp -= p.dmg;
              e.hitFlash = 0.16;
            }
          }
        } else if (tgt) {
          tgt.hp -= p.dmg;
          tgt.hitFlash = 0.12;
          addParticles(p.tx, p.ty, p.color, 4, 55);
        }
        projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
      }
    }

    // Collect dead enemies
    let goldChanged = false;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.hp <= 0) {
        const pos = pathPos(e.progress);
        gold += e.reward;
        score += e.reward * (e.isBoss ? 12 : 5);
        goldChanged = true;
        SFX.pop();
        addParticles(pos.x, pos.y, e.color, e.isBoss ? 22 : 9, e.isBoss ? 140 : 80);
        addFloatText(pos.x, pos.y - 6, '+$' + e.reward, '#fbbf24');
        enemies.splice(i, 1);
      }
    }

    // Check wave completion
    if (waveActive && spawnQueue.length === 0 && enemies.length === 0) {
      waveActive = false;
      const bonus = 25 + wave * 5;
      gold += bonus;
      score += wave * 50;
      if (wave > saveData.bestWave) saveData.bestWave = wave;
      if (score > saveData.highScore) saveData.highScore = score;
      persistSave();

      if (wave >= MAX_WAVES) {
        triggerEnd(true);
        return;
      }
      addFloatText(gridW * 0.5, gridH * 0.45, 'WAVE ' + wave + ' CLEARED! +$' + bonus, '#34d399');
      SFX.gold();
      wave += 1;
      goldChanged = true;
    }

    if (goldChanged) syncHud();
  }

  // Rendering
  function render() {
    ctx.save();
    ctx.scale(dpr, dpr);

    // Screen shake
    if (shakeTime > 0) {
      const sx = (Math.random() - 0.5) * shakeAmp * 2;
      const sy = (Math.random() - 0.5) * shakeAmp * 2;
      ctx.translate(sx, sy);
    }

    // Background
    ctx.fillStyle = '#080e1c';
    ctx.fillRect(0, 0, gridW, gridH);

    // Draw grid pads
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = c * tileSize;
        const y = r * tileSize;
        const isPath = PATH_SET.has(c + ',' + r);
        if (isPath) {
          ctx.fillStyle = '#131f38';
          ctx.fillRect(x, y, tileSize, tileSize);
        } else {
          ctx.fillStyle = '#0d1629';
          ctx.fillRect(x + 2, y + 2, tileSize - 4, tileSize - 4);
          ctx.strokeStyle = 'rgba(51, 75, 118, 0.45)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 2.5, y + 2.5, tileSize - 5, tileSize - 5);
          // Subtle center buildable dot
          ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
          ctx.beginPath();
          ctx.arc(x + tileSize * 0.5, y + tileSize * 0.5, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Draw glowing path centerline & animated chevrons
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    PATH_CELLS.forEach(([c, r], idx) => {
      const p = cellCenter(c, r);
      if (idx === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.18)';
    ctx.lineWidth = tileSize * 0.56;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 12]);
    ctx.lineDashOffset = -animTime * 32;
    ctx.stroke();
    ctx.restore();

    // Spawn Portal (start)
    const startP = cellCenter(PATH_CELLS[0][0], PATH_CELLS[0][1]);
    ctx.save();
    const pulse = 0.85 + Math.sin(animTime * 4) * 0.15;
    ctx.fillStyle = 'rgba(168, 85, 247, 0.25)';
    ctx.beginPath();
    ctx.arc(startP.x, startP.y, tileSize * 0.42 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(startP.x, startP.y, tileSize * 0.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Fortified Nexus Core (exit)
    const endP = cellCenter(PATH_CELLS[PATH_CELLS.length - 1][0], PATH_CELLS[PATH_CELLS.length - 1][1]);
    ctx.save();
    ctx.fillStyle = lives > 7 ? 'rgba(52, 211, 153, 0.22)' : 'rgba(251, 113, 133, 0.26)';
    ctx.beginPath();
    ctx.arc(endP.x, endP.y, tileSize * 0.44 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lives > 7 ? '#34d399' : '#fb7185';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const hx = endP.x + Math.cos(a) * tileSize * 0.3;
      const hy = endP.y + Math.sin(a) * tileSize * 0.3;
      if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Hover preview on buildable tile
    if (hoverCell && gameState === 'playing' && isBuildable(hoverCell.c, hoverCell.r)) {
      const spec = TOWER_SPECS[selectedTowerType];
      const pos = cellCenter(hoverCell.c, hoverCell.r);
      const canAfford = gold >= spec.cost;
      ctx.save();
      ctx.fillStyle = canAfford ? 'rgba(34, 211, 238, 0.12)' : 'rgba(251, 113, 133, 0.12)';
      ctx.strokeStyle = canAfford ? spec.color : '#fb7185';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, spec.levels[0].range * tileSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Inspected tower range circle
    if (inspectedTower) {
      const spec = TOWER_SPECS[inspectedTower.type];
      const lvl = spec.levels[inspectedTower.level];
      const pos = cellCenter(inspectedTower.c, inspectedTower.r);
      ctx.save();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.10)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, lvl.range * tileSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Draw Towers
    for (const t of towers) {
      const spec = TOWER_SPECS[t.type];
      const pos = cellCenter(t.c, t.r);
      const r = tileSize * 0.34;

      ctx.save();
      ctx.translate(pos.x, pos.y);

      // Base platform
      ctx.fillStyle = '#18243e';
      ctx.strokeStyle = t === inspectedTower ? '#fff' : spec.color;
      ctx.lineWidth = t === inspectedTower ? 2.6 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating turret body
      ctx.save();
      ctx.rotate(t.angle);
      const kick = -t.recoil * 3;
      if (t.type === 'pulse') {
        ctx.fillStyle = spec.color;
        ctx.fillRect(kick, -3.5, r * 1.1, 7);
        if (t.level >= 1) {
          ctx.fillStyle = spec.accent;
          ctx.fillRect(kick, -6, r * 0.85, 2.5);
          ctx.fillRect(kick, 3.5, r * 0.85, 2.5);
        }
      } else if (t.type === 'cannon') {
        ctx.fillStyle = spec.color;
        ctx.fillRect(kick - 2, -6.5, r * 1.15, 13);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(kick + r * 0.8, -4.5, 4, 9);
      } else if (t.type === 'cryo') {
        ctx.rotate(animTime * 1.4);
        ctx.strokeStyle = spec.accent;
        ctx.lineWidth = 2.2;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85);
          ctx.stroke();
        }
      } else if (t.type === 'tesla') {
        ctx.fillStyle = spec.color;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = spec.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r * (0.7 + Math.sin(animTime * 12) * 0.1), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Level pips
      for (let i = 0; i <= t.level; i++) {
        const px = (i - t.level / 2) * 7;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(px, r + 4, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // Draw Rings
    for (const ring of rings) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ring.life / ring.maxLife);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw Enemies
    let activeBoss = null;
    for (const e of enemies) {
      if (e.isBoss) activeBoss = e;
      const pos = pathPos(e.progress);
      const er = tileSize * e.rad;
      ctx.save();
      ctx.translate(pos.x, pos.y);

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 3, er, 0, Math.PI * 2);
      ctx.fill();

      // Body
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : (e.slowTimer > 0 ? '#60a5fa' : e.color);
      ctx.strokeStyle = e.isBoss ? '#fde047' : '#0f172a';
      ctx.lineWidth = e.isBoss ? 3 : 2;
      ctx.beginPath();
      if (e.isBoss) {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + animTime * 0.8;
          const rr = i % 2 === 0 ? er : er * 0.78;
          if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
      } else {
        ctx.arc(0, 0, er, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();

      // HP Bar
      const bw = er * 2.2;
      const bh = e.isBoss ? 6 : 4;
      const ratio = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(-bw / 2, -er - 9, bw, bh);
      ctx.fillStyle = ratio > 0.5 ? '#34d399' : (ratio > 0.25 ? '#fbbf24' : '#fb7185');
      ctx.fillRect(-bw / 2, -er - 9, bw * ratio, bh);

      ctx.restore();
    }

    // Draw Projectiles
    for (const p of projectiles) {
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.splash > 0 ? 5.2 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw Tesla Lightning Beams
    for (const b of beams) {
      ctx.save();
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      const midX = (b.x1 + b.x2) / 2 + (Math.random() - 0.5) * 14;
      const midY = (b.y1 + b.y2) / 2 + (Math.random() - 0.5) * 14;
      ctx.lineTo(midX, midY);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw Particles
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating Texts
    for (const f of floatTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = '800 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    // Dedicated Boss Health Bar at top of canvas
    if (activeBoss) {
      const barW = Math.min(gridW * 0.65, 340);
      const barH = 14;
      const bx = (gridW - barW) / 2;
      const by = 8;
      const ratio = Math.max(0, activeBoss.hp / activeBoss.maxHp);
      ctx.save();
      ctx.fillStyle = 'rgba(7, 12, 24, 0.85)';
      ctx.fillRect(bx - 4, by - 4, barW + 8, barH + 8);
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx - 4, by - 4, barW + 8, barH + 8);
      ctx.fillStyle = '#e11d48';
      ctx.fillRect(bx, by, barW * ratio, barH);
      ctx.font = '800 10px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.fillText(activeBoss.name + '  ' + Math.ceil(activeBoss.hp) + '/' + activeBoss.maxHp, gridW / 2, by + 10.5);
      ctx.restore();
    }

    ctx.restore();
  }

  // Main Loop
  let lastTs = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Pointer & Keyboard Controls
  function getCanvasCell(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const c = Math.floor(((clientX - rect.left) / rect.width) * COLS);
    const r = Math.floor(((clientY - rect.top) / rect.height) * ROWS);
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return null;
    return { c, r };
  }

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') hoverCell = getCanvasCell(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointerleave', () => { hoverCell = null; });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const cell = getCanvasCell(e.clientX, e.clientY);
    if (cell) placeTower(cell.c, cell.r);
  });

  towerBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      selectedTowerType = btn.getAttribute('data-tower');
      closeUpgradePanel();
      syncHud();
    });
  });

  btnStartWave.addEventListener('click', startNextWave);
  btnSpeed.addEventListener('click', toggleSpeed);
  btnMute.addEventListener('click', toggleMute);
  btnPause.addEventListener('click', () => setUserPaused(!paused));
  btnUpgrade.addEventListener('click', upgradeInspectedTower);
  btnSell.addEventListener('click', sellInspectedTower);
  btnUpgClose.addEventListener('click', closeUpgradePanel);

  btnPlay.addEventListener('click', startGame);
  btnResume.addEventListener('click', () => setUserPaused(false));

  async function restartWithAd(placement) {
    if (window.KroszPlaygama && typeof window.KroszPlaygama.showInterstitial === 'function') {
      await window.KroszPlaygama.showInterstitial(placement);
    }
    startGame();
  }
  btnRestartPause.addEventListener('click', () => restartWithAd('restart'));
  btnPlayAgain.addEventListener('click', () => restartWithAd(gameState === 'victory' ? 'victory' : 'game_over'));

  btnMeteor.addEventListener('click', () => {
    if (gameState !== 'playing') return;
    runRewardedHook('meteor_strike', applyMeteorStrike);
  });
  btnGoldDrop.addEventListener('click', () => {
    if (gameState !== 'playing') return;
    runRewardedHook('gold_supply', applyGoldSupply);
  });
  btnRevive.addEventListener('click', () => {
    if (gameState !== 'defeat') return;
    runRewardedHook('revive_base', applyReviveBase);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === '1') { selectedTowerType = 'pulse'; closeUpgradePanel(); syncHud(); }
    else if (e.key === '2') { selectedTowerType = 'cannon'; closeUpgradePanel(); syncHud(); }
    else if (e.key === '3') { selectedTowerType = 'cryo'; closeUpgradePanel(); syncHud(); }
    else if (e.key === '4') { selectedTowerType = 'tesla'; closeUpgradePanel(); syncHud(); }
    else if (e.code === 'Space') { e.preventDefault(); startNextWave(); }
    else if (e.key === 'f' || e.key === 'F') { toggleSpeed(); }
    else if (e.key === 'p' || e.key === 'P') { setUserPaused(!paused); }
    else if (e.key === 'Escape') { closeUpgradePanel(); }
  });

  // Playgama Pause / Resume & Visibility Integration
  window.__portalGame = {
    pause: function () { platformPaused = true; },
    resume: function () { platformPaused = false; lastTs = 0; }
  };
  window.addEventListener('krosz:pause', function () { platformPaused = true; });
  window.addEventListener('krosz:resume', function () { platformPaused = false; lastTs = 0; });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) platformPaused = true;
    else { platformPaused = false; lastTs = 0; }
  });

  // Automated smoke-test inspection hook
  window.__TD_DEBUG = function () {
    return {
      state: gameState,
      wave: wave,
      waveActive: waveActive,
      gold: gold,
      lives: lives,
      score: score,
      speed: speedMult,
      towersCount: towers.length,
      enemiesCount: enemies.length,
      firstBuildableTile: getFirstBuildableTile(),
      tileCenterClient: function (c, r) {
        const rect = canvas.getBoundingClientRect();
        return {
          x: rect.left + ((c + 0.5) / COLS) * rect.width,
          y: rect.top + ((r + 0.5) / ROWS) * rect.height
        };
      },
      triggerDefeatForTest: function () {
        lives = 0;
        triggerEnd(false);
      }
    };
  };

  window.addEventListener('resize', resizeCanvas);
  loadSave();
  resizeCanvas();
  syncHud();
  requestAnimationFrame(loop);
})();
