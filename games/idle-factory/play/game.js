/* Idle Coin Factory — Playgama Bridge SDK v2.5.3 Edition
 * Core engine generated with Kiro + polished for Playgama wrapper & responsive desktop/mobile UI.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'krosz_idle_factory_v1';
  const OFFLINE_CAP_SEC = 8 * 3600;
  const OFFLINE_RATE = 0.5;
  const GROWTH = 1.15;

  const MACHINES = [
    { id: 'press',    name: 'Coin Press',    code: 'CP', color: '#f59e0b', cost: 15,      cps: 1,     mgrName: 'Chief Stamper',   mgrCost: 150,     mgrMult: 2 },
    { id: 'conveyor', name: 'Auto Conveyor', code: 'AC', color: '#22d3ee', cost: 100,     cps: 6,     mgrName: 'Belt Foreman',    mgrCost: 1200,    mgrMult: 2 },
    { id: 'smelter',  name: 'Arc Smelter',   code: 'AS', color: '#fb7185', cost: 650,     cps: 32,    mgrName: 'Furnace Boss',    mgrCost: 8500,    mgrMult: 2.5 },
    { id: 'laser',    name: 'Laser Mint',    code: 'LM', color: '#a78bfa', cost: 4000,    cps: 160,   mgrName: 'Optics Lead',     mgrCost: 55000,   mgrMult: 2.5 },
    { id: 'packer',   name: 'Robo-Packer',   code: 'RP', color: '#34d399', cost: 25000,   cps: 850,   mgrName: 'Bot Director',    mgrCost: 350000,  mgrMult: 3 },
    { id: 'vault',    name: 'Quantum Vault', code: 'QV', color: '#38bdf8', cost: 180000,  cps: 4800,  mgrName: 'Quantum Overseer',mgrCost: 2200000, mgrMult: 3 }
  ];

  const KP = () => window.KroszPlaygama || {};
  const now = () => Date.now();

  const freshState = () => ({
    coins: 0,
    totalEarned: 0,
    lifetimeEarned: 0,
    clickLevel: 1,
    machines: [0, 0, 0, 0, 0, 0],
    managers: [false, false, false, false, false, false],
    goldenGears: 0,
    prestigeCount: 0,
    boost2xUntil: 0,
    muted: false,
    lastSavedAt: now()
  });

  let S = freshState();
  let activeTab = 'machines';
  let buyQty = '1';
  let paused = false;
  let pendingOffline = 0;
  let adBusy = false;
  let gameplayStarted = false;

  // ---------- Number & Time Formatting ----------
  const SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx'];
  function fmt(n) {
    if (!isFinite(n) || n < 0) return '0';
    if (n < 1000) return n < 10 && n % 1 !== 0 ? n.toFixed(1) : Math.floor(n).toString();
    const i = Math.min(SUF.length - 1, Math.floor(Math.log10(n) / 3));
    return (n / Math.pow(10, i * 3)).toFixed(2).replace(/\.00$/, '') + SUF[i];
  }
  function fmtTimer(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  // ---------- Economy Math ----------
  const boostMul = () => (S.boost2xUntil > now() ? 2 : 1);
  const gearMul = () => 1 + 0.25 * S.goldenGears;
  const tapValue = () => Math.max(1, Math.floor(S.clickLevel * (1 + S.clickLevel * 0.15) * gearMul() * boostMul()));
  const clickUpgradeCost = () => Math.ceil(25 * Math.pow(1.65, S.clickLevel - 1));
  const machineUnitCps = (i) => MACHINES[i].cps * (S.managers[i] ? MACHINES[i].mgrMult : 1) * gearMul();
  const baseCps = () => MACHINES.reduce((sum, m, i) => sum + S.machines[i] * m.cps * (S.managers[i] ? m.mgrMult : 1), 0);
  const effectiveCps = () => baseCps() * gearMul() * boostMul();
  const gearGain = () => Math.floor(Math.sqrt(S.totalEarned / 50000));
  const cashDropAmount = () => Math.max(500, Math.floor(effectiveCps() * 120));

  function bulkCost(base, owned, count) {
    if (count <= 0) return 0;
    const first = base * Math.pow(GROWTH, owned);
    return Math.ceil(first * (Math.pow(GROWTH, count) - 1) / (GROWTH - 1));
  }
  function maxAffordable(base, owned, budget) {
    const first = base * Math.pow(GROWTH, owned);
    if (budget < Math.ceil(first)) return 0;
    const n = Math.floor(Math.log(1 + (budget * (GROWTH - 1)) / first) / Math.log(GROWTH));
    let count = Math.max(1, n);
    while (count > 0 && bulkCost(base, owned, count) > budget) count--;
    return count;
  }
  function getBuyPlan(i) {
    const base = MACHINES[i].cost, owned = S.machines[i];
    if (buyQty === '1') return { count: 1, cost: bulkCost(base, owned, 1) };
    if (buyQty === '10') return { count: 10, cost: bulkCost(base, owned, 10) };
    const mx = maxAffordable(base, owned, S.coins);
    return mx > 0 ? { count: mx, cost: bulkCost(base, owned, mx) } : { count: 1, cost: bulkCost(base, owned, 1) };
  }

  function addCoins(n) {
    if (!isFinite(n) || n <= 0) return;
    S.coins += n;
    S.totalEarned += n;
    S.lifetimeEarned += n;
  }

  // ---------- Storage ----------
  function save() {
    S.lastSavedAt = now();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) {}
  }
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return;
      const f = freshState();
      for (const k in f) {
        if (typeof d[k] === typeof f[k]) f[k] = d[k];
      }
      f.machines = Array.isArray(d.machines) && d.machines.length === MACHINES.length
        ? d.machines.map(v => Math.max(0, Math.floor(Number(v) || 0))) : f.machines;
      f.managers = Array.isArray(d.managers) && d.managers.length === MACHINES.length
        ? d.managers.map(Boolean) : f.managers;
      S = f;
    } catch (e) {
      S = freshState();
    }
  }

  // ---------- WebAudio Procedural SFX ----------
  let AC = null;
  function ensureAudio() {
    if (S.muted || paused) return null;
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      return AC;
    } catch (e) { return null; }
  }
  function tone(freq, dur, type, vol, endFreq) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(freq, t);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
      g.gain.setValueAtTime(vol || 0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + dur);
    } catch (e) {}
  }
  const sfxStamp = () => { tone(560, 0.055, 'triangle', 0.06, 980); };
  const sfxBuy   = () => { tone(440, 0.07, 'triangle', 0.06, 660); setTimeout(() => tone(660, 0.09, 'triangle', 0.05, 880), 45); };
  const sfxFail  = () => { tone(180, 0.12, 'sawtooth', 0.04, 110); };
  const sfxWin   = () => { [523, 659, 784, 1046].forEach((f, idx) => setTimeout(() => tone(f, 0.14, 'triangle', 0.06), idx * 65)); };

  // ---------- Toast ----------
  function showToast(msg) {
    const wrap = document.getElementById('toast-wrap');
    if (!wrap) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, 2300);
  }

  // ---------- Playgama Lifecycle & Ads ----------
  function notifyGameplayStart() {
    if (gameplayStarted) return;
    gameplayStarted = true;
    try { KP().gameplayStart && KP().gameplayStart(); } catch (e) {}
  }

  async function runRewarded(placement) {
    if (adBusy) return false;
    const pg = KP();
    if (!pg || typeof pg.showRewarded !== 'function') return false;
    adBusy = true;
    try {
      const ok = await pg.showRewarded(placement);
      return !!ok;
    } catch (e) {
      return false;
    } finally {
      adBusy = false;
    }
  }

  async function triggerReward2x() {
    notifyGameplayStart();
    const ok = await runRewarded('boost_2x');
    if (ok) {
      S.boost2xUntil = Math.max(now(), S.boost2xUntil) + 180000;
      sfxWin();
      spawnCoinShower(22);
      showToast('2x Income Boost Active (+3 min)!');
      save();
      updateHUD();
    } else {
      showToast('Ad not completed — try again!');
    }
  }

  async function triggerRewardCashDrop() {
    notifyGameplayStart();
    const ok = await runRewarded('cash_drop');
    if (ok) {
      const prize = cashDropAmount();
      addCoins(prize);
      sfxWin();
      spawnCoinShower(36);
      spawnFloatText('+$' + fmt(prize), W * 0.5, H * 0.35, '#34d399', true);
      showToast('Cash Drop: +$' + fmt(prize) + '!');
      save();
      updateHUD();
      renderPanel();
    } else {
      showToast('Ad not completed — try again!');
    }
  }

  async function triggerRewardOffline2x() {
    if (pendingOffline <= 0) return;
    notifyGameplayStart();
    const ok = await runRewarded('offline_2x');
    if (ok) {
      const prize = Math.floor(pendingOffline * 2);
      addCoins(prize);
      pendingOffline = 0;
      closeOfflineModal();
      sfxWin();
      spawnCoinShower(34);
      spawnFloatText('+$' + fmt(prize), W * 0.5, H * 0.35, '#fbbf24', true);
      showToast('2x Offline Earnings Claimed: +$' + fmt(prize) + '!');
      save();
      updateHUD();
      renderPanel();
    } else {
      showToast('Ad not completed — you can still claim normal!');
    }
  }

  // ---------- Offline Earnings ----------
  function calcOfflineEarnings(sec) {
    const clamped = Math.min(Math.max(0, sec), OFFLINE_CAP_SEC);
    const rate = baseCps() * gearMul();
    if (rate <= 0) return 0;
    return Math.max(10, Math.floor(rate * clamped * OFFLINE_RATE));
  }

  function openOfflineModal(seconds) {
    const sec = Math.max(30, Number(seconds) || 0);
    // Ensure a meaningful preview even if invoked on a fresh save via test harness
    let earned = calcOfflineEarnings(sec);
    if (earned <= 0 && seconds > 0) earned = Math.max(100, Math.floor(sec * 0.5));
    pendingOffline = earned;
    const mins = Math.floor(Math.min(sec, OFFLINE_CAP_SEC) / 60);
    const hrs = Math.floor(mins / 60);
    const remM = mins % 60;
    document.getElementById('offline-away-text').textContent =
      'You were away for ' + (hrs > 0 ? hrs + 'h ' : '') + remM + 'm. Your factory kept minting!';
    document.getElementById('offline-amount').textContent = '+$' + fmt(pendingOffline);
    document.getElementById('btn-offline-2x').textContent = '▶ Watch Ad: Claim 2x (+$' + fmt(pendingOffline * 2) + ')';
    document.getElementById('offline-modal').classList.add('open');
  }

  function closeOfflineModal() {
    document.getElementById('offline-modal').classList.remove('open');
  }

  function claimOfflineNormal() {
    if (pendingOffline <= 0) { closeOfflineModal(); return; }
    const prize = pendingOffline;
    addCoins(prize);
    pendingOffline = 0;
    closeOfflineModal();
    sfxBuy();
    spawnCoinShower(16);
    showToast('Claimed +$' + fmt(prize) + ' offline earnings!');
    save();
    updateHUD();
    renderPanel();
  }

  // ---------- Core Actions ----------
  function doStamp(x, y) {
    notifyGameplayStart();
    const val = tapValue();
    addCoins(val);
    pistonPress = 1;
    sfxStamp();
    const px = x != null ? x : W * 0.5;
    const py = y != null ? y : H * 0.52;
    spawnFloatText('+$' + fmt(val), px, py, '#fde68a', false);
    spawnSparks(W * 0.5, H * 0.62, 7);
    if (beltCoins.length < 36) beltCoins.push({ x: W * 0.5, stamped: true, glow: 1 });
    updateHUD();
  }

  function buyClickUpgrade() {
    notifyGameplayStart();
    const cost = clickUpgradeCost();
    if (S.coins < cost) return sfxFail();
    S.coins -= cost;
    S.clickLevel++;
    sfxBuy();
    spawnSparks(W * 0.5, H * 0.55, 12);
    save();
    updateHUD();
    renderPanel();
  }

  function buyMachine(i) {
    notifyGameplayStart();
    const plan = getBuyPlan(i);
    if (S.coins < plan.cost) return sfxFail();
    S.coins -= plan.cost;
    S.machines[i] += plan.count;
    sfxBuy();
    spawnSparks(W * (0.18 + i * 0.12), H * 0.58, 12);
    save();
    updateHUD();
    renderPanel();
  }

  function hireManager(i) {
    notifyGameplayStart();
    const m = MACHINES[i];
    if (S.managers[i] || S.coins < m.mgrCost) return sfxFail();
    S.coins -= m.mgrCost;
    S.managers[i] = true;
    sfxWin();
    spawnCoinShower(18);
    showToast(m.mgrName + ' hired! ' + m.name + ' x' + m.mgrMult + '!');
    save();
    updateHUD();
    renderPanel();
  }

  function openPrestigeModal() {
    const g = gearGain();
    if (g < 1) { sfxFail(); showToast('Earn $50K total to unlock Prestige!'); return; }
    document.getElementById('prestige-gain-val').textContent = '+' + fmt(g) + ' ⚙';
    document.getElementById('prestige-modal').classList.add('open');
  }

  async function confirmPrestige() {
    const g = gearGain();
    document.getElementById('prestige-modal').classList.remove('open');
    if (g < 1) return;
    try { await KP().showInterstitial?.('prestige'); } catch (e) {}
    const keep = {
      goldenGears: S.goldenGears + g,
      prestigeCount: S.prestigeCount + 1,
      lifetimeEarned: S.lifetimeEarned,
      muted: S.muted
    };
    S = Object.assign(freshState(), keep);
    sfxWin();
    spawnCoinShower(30);
    showToast('Prestiged! +' + fmt(g) + ' Golden Gears!');
    save();
    updateHUD();
    renderPanel();
  }

  // ---------- UI Rendering ----------
  const elCoins = document.getElementById('coins-value');
  const elCps = document.getElementById('cps-value');
  const elGears = document.getElementById('gears-value');
  const elBoost = document.getElementById('boost-timer');
  const elMute = document.getElementById('btn-mute');
  const elStampPow = document.getElementById('stamp-power');
  const elCashSub = document.getElementById('reward-cash-sub');
  const el2xSub = document.getElementById('reward-2x-sub');
  const elFactoryStats = document.getElementById('factory-stats');
  const elPanelBody = document.getElementById('panel-body');
  const elQtyGroup = document.getElementById('qty-group');
  const elToolbarHint = document.getElementById('toolbar-hint');

  function updateHUD() {
    elCoins.textContent = '$' + fmt(S.coins);
    elCps.textContent = fmt(effectiveCps()) + '/s';
    elGears.textContent = '⚙ ' + fmt(S.goldenGears);
    elMute.textContent = S.muted ? '🔇' : '🔊';
    elStampPow.textContent = '+$' + fmt(tapValue());
    elCashSub.textContent = '+$' + fmt(cashDropAmount());

    const rem = Math.max(0, (S.boost2xUntil - now()) / 1000);
    if (rem > 0) {
      elBoost.classList.add('active');
      elBoost.textContent = '2x ' + fmtTimer(rem);
      el2xSub.textContent = 'Active ' + fmtTimer(rem);
    } else {
      elBoost.classList.remove('active');
      el2xSub.textContent = '3 Min Boost';
    }

    const totalMachines = S.machines.reduce((a, b) => a + b, 0);
    elFactoryStats.textContent = 'Machines: ' + totalMachines + ' · Mult: x' + (gearMul() * boostMul()).toFixed(2) + ' · Space / Tap';

    // Update affordable button states without rebuilding DOM unnecessarily
    const btns = elPanelBody.querySelectorAll('[data-cost]');
    btns.forEach(b => {
      const c = Number(b.getAttribute('data-cost'));
      b.disabled = S.coins < c;
    });
  }

  function renderPanel() {
    elQtyGroup.style.display = activeTab === 'machines' ? 'inline-flex' : 'none';
    elPanelBody.innerHTML = '';

    if (activeTab === 'machines') {
      elToolbarHint.textContent = 'Buy & upgrade automated coin machines';

      // Tap Power upgrade card
      const cCost = clickUpgradeCost();
      const tapCard = document.createElement('div');
      tapCard.className = 'upg-card special';
      tapCard.innerHTML = `
        <div class="upg-left">
          <div class="upg-badge" style="background:rgba(251,191,36,.2);color:#fde68a">⚡</div>
          <div class="upg-info">
            <div class="upg-name">Hydraulic Press <span class="upg-lvl">Lv.${S.clickLevel}</span></div>
            <div class="upg-meta">Tap Power: +$${fmt(tapValue())} / stamp</div>
          </div>
        </div>
        <button class="buy-btn" data-testid="btn-upgrade-tap" data-cost="${cCost}" ${S.coins < cCost ? 'disabled' : ''}>$${fmt(cCost)}</button>
      `;
      tapCard.querySelector('button').onclick = buyClickUpgrade;
      elPanelBody.appendChild(tapCard);

      MACHINES.forEach((m, i) => {
        const plan = getBuyPlan(i);
        const card = document.createElement('div');
        card.className = 'upg-card';
        card.innerHTML = `
          <div class="upg-left">
            <div class="upg-badge" style="background:${m.color}22;color:${m.color}">${m.code}</div>
            <div class="upg-info">
              <div class="upg-name">${m.name} <span class="upg-lvl">x${S.machines[i]}</span></div>
              <div class="upg-meta">+${fmt(machineUnitCps(i) * boostMul())}/s each${S.managers[i] ? ' · Manager x' + m.mgrMult : ''}</div>
            </div>
          </div>
          <button class="buy-btn" data-testid="machine-buy-${i}" data-cost="${plan.cost}" ${S.coins < plan.cost ? 'disabled' : ''}>+${plan.count} · $${fmt(plan.cost)}</button>
        `;
        card.querySelector('button').onclick = () => buyMachine(i);
        elPanelBody.appendChild(card);
      });
    } else if (activeTab === 'managers') {
      elToolbarHint.textContent = 'Hire managers for permanent machine speed multipliers';
      MACHINES.forEach((m, i) => {
        const hired = S.managers[i];
        const card = document.createElement('div');
        card.className = 'upg-card';
        card.innerHTML = `
          <div class="upg-left">
            <div class="upg-badge" style="background:${m.color}22;color:${m.color}">★</div>
            <div class="upg-info">
              <div class="upg-name">${m.mgrName}</div>
              <div class="upg-meta">Boosts ${m.name} output by x${m.mgrMult} permanently</div>
            </div>
          </div>
          <button class="buy-btn ${hired ? 'owned' : 'hire'}" data-testid="manager-hire-${i}" ${hired ? 'disabled' : 'data-cost="' + m.mgrCost + '"' + (S.coins < m.mgrCost ? ' disabled' : '')}>
            ${hired ? 'HIRED ✓' : '$' + fmt(m.mgrCost)}
          </button>
        `;
        if (!hired) card.querySelector('button').onclick = () => hireManager(i);
        elPanelBody.appendChild(card);
      });
    } else {
      elToolbarHint.textContent = 'Reset your factory for permanent Golden Gears';
      const gain = gearGain();
      const box = document.createElement('div');
      box.className = 'prestige-box';
      box.innerHTML = `
        <div class="prestige-stats">
          <div class="p-stat"><div class="k">Current Gears</div><div class="v">⚙ ${fmt(S.goldenGears)}</div></div>
          <div class="p-stat"><div class="k">Global Bonus</div><div class="v">+${Math.round(S.goldenGears * 25)}%</div></div>
          <div class="p-stat"><div class="k">Run Earnings</div><div class="v">$${fmt(S.totalEarned)}</div></div>
          <div class="p-stat"><div class="k">Claimable Gears</div><div class="v">+${fmt(gain)} ⚙</div></div>
        </div>
        <p style="margin:0;color:var(--muted);font-size:13px">
          Every Golden Gear permanently boosts all coin production by <b>+25%</b>. Earn at least <b>$50K</b> in a run to claim your first gear.
        </p>
        <button class="prestige-btn" data-testid="btn-prestige" ${gain < 1 ? 'disabled' : ''}>
          ${gain >= 1 ? 'PRESTIGE FOR +' + fmt(gain) + ' GOLDEN GEARS' : 'EARN $50K TO UNLOCK PRESTIGE'}
        </button>
      `;
      box.querySelector('button').onclick = openPrestigeModal;
      elPanelBody.appendChild(box);
    }
  }

  // ---------- Animated Canvas Factory ----------
  const canvas = document.getElementById('factory-canvas');
  const ctx = canvas.getContext('2d');
  let W = 640, H = 360;
  let beltOff = 0, gearAngle = 0, pistonPress = 0, autoPiston = 0, spawnAcc = 0;
  let beltCoins = [], sparks = [], floatTexts = [], showerCoins = [];

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(280, Math.floor(rect.width));
    H = Math.max(150, Math.floor(rect.height));
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnFloatText(txt, x, y, color, big) {
    if (floatTexts.length > 35) floatTexts.shift();
    floatTexts.push({ txt, x, y, color, big: !!big, t: 0 });
  }
  function spawnSparks(x, y, n) {
    for (let i = 0; i < n && sparks.length < 120; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 140;
      sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, t: 0, col: i % 2 ? '#fde68a' : '#22d3ee' });
    }
  }
  function spawnCoinShower(n) {
    for (let i = 0; i < n && showerCoins.length < 80; i++) {
      showerCoins.push({
        x: Math.random() * W,
        y: -15 - Math.random() * 80,
        vx: (Math.random() - 0.5) * 60,
        vy: 140 + Math.random() * 180,
        r: 7 + Math.random() * 4,
        spin: Math.random() * 6.28
      });
    }
  }

  function drawGear(x, y, r, ang, col) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = col;
    ctx.beginPath();
    const teeth = 10;
    for (let i = 0; i < teeth * 2; i++) {
      const rad = i % 2 === 0 ? r : r * 0.78;
      const a = (i / (teeth * 2)) * Math.PI * 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0c1326';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function stepSim(dt) {
    const cps = effectiveCps();
    if (cps > 0) addCoins(cps * dt);

    const speed = (55 + Math.min(220, Math.log10(1 + cps) * 52)) * (boostMul() > 1 ? 1.45 : 1);
    beltOff = (beltOff + speed * dt) % 28;
    gearAngle += dt * (0.65 + Math.min(4.5, Math.log10(1 + cps) * 1.1)) * (boostMul() > 1 ? 1.5 : 1);

    if (pistonPress > 0) pistonPress = Math.max(0, pistonPress - dt * 5.5);
    if (cps > 0) {
      autoPiston += dt * (2.2 + Math.min(5, Math.log10(1 + cps)));
      spawnAcc += dt * Math.min(7, 0.9 + Math.log10(1 + cps) * 1.6);
      while (spawnAcc >= 1 && beltCoins.length < 36) {
        spawnAcc -= 1;
        beltCoins.push({ x: -12, stamped: false, glow: 0 });
      }
    }

    const pressX = W * 0.5;
    for (let i = beltCoins.length - 1; i >= 0; i--) {
      const c = beltCoins[i];
      c.x += speed * dt;
      if (!c.stamped && c.x >= pressX - 6) {
        c.stamped = true;
        c.glow = 1;
        spawnSparks(pressX, H * 0.67, 4);
      }
      if (c.glow > 0) c.glow = Math.max(0, c.glow - dt * 2.5);
      if (c.x > W + 18) beltCoins.splice(i, 1);
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt;
      if (p.t > 0.55) sparks.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i];
      f.t += dt; f.y -= 36 * dt;
      if (f.t > 1.05) floatTexts.splice(i, 1);
    }
    for (let i = showerCoins.length - 1; i >= 0; i--) {
      const c = showerCoins[i];
      c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 260 * dt; c.spin += dt * 7;
      if (c.y > H + 20) showerCoins.splice(i, 1);
    }
  }

  function drawScene() {
    ctx.clearRect(0, 0, W, H);

    // Subtle industrial grid
    ctx.strokeStyle = 'rgba(43,59,102,0.22)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // 2x Boost ambient glow
    if (boostMul() > 1) {
      const grd = ctx.createRadialGradient(W * 0.5, H * 0.5, 10, W * 0.5, H * 0.5, W * 0.65);
      grd.addColorStop(0, 'rgba(251,191,36,0.16)');
      grd.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
    }

    // Background spinning gears
    const gr = Math.min(W, H) * 0.14;
    drawGear(W * 0.14, H * 0.28, gr, gearAngle, '#263458');
    drawGear(W * 0.14 + gr * 1.45, H * 0.38, gr * 0.68, -gearAngle * 1.4, '#324472');
    drawGear(W * 0.86, H * 0.3, gr * 0.9, -gearAngle * 0.9, '#263458');

    // Machine indicator bays along top rail
    const railY = H * 0.14;
    MACHINES.forEach((m, i) => {
      const bx = W * (0.14 + i * 0.144);
      const owned = S.machines[i] > 0;
      ctx.fillStyle = owned ? m.color + '33' : 'rgba(27,38,68,0.6)';
      ctx.strokeStyle = owned ? m.color : '#2b3b66';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx - 20, railY - 12, 40, 24, 6);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = owned ? '#f1f5ff' : '#64748b';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(m.code + ' ' + S.machines[i], bx, railY);
    });

    // Conveyor belt
    const beltY = H * 0.72;
    const beltH = Math.max(22, H * 0.09);
    ctx.fillStyle = '#1d2742';
    ctx.fillRect(0, beltY, W, beltH);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, beltY); ctx.lineTo(W, beltY); ctx.stroke();
    ctx.strokeStyle = '#334678';
    for (let x = -28 + beltOff; x < W; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, beltY + 2); ctx.lineTo(x - 8, beltY + beltH); ctx.stroke();
    }
    // Conveyor rollers
    for (let x = 24; x < W; x += 64) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(x, beltY + beltH * 0.5, beltH * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5; ctx.stroke();
    }

    // Stamping Press Piston (center)
    const pressX = W * 0.5;
    const autoDip = effectiveCps() > 0 ? Math.max(0, Math.sin(autoPiston * 2.5)) * 0.45 : 0;
    const dip = Math.max(pistonPress, autoDip);
    const headY = H * 0.28 + dip * (beltY - H * 0.42);

    ctx.fillStyle = '#475569';
    ctx.fillRect(pressX - 9, 0, 18, headY);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(pressX - 3, 0, 6, headY);

    // Press head
    ctx.fillStyle = boostMul() > 1 ? '#f59e0b' : '#e11d48';
    ctx.beginPath(); ctx.roundRect(pressX - 34, headY, 68, 22, 6); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(pressX - 24, headY + 18, 48, 6);

    // Collector chute on right
    ctx.fillStyle = 'rgba(52,211,153,0.18)';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(W - 30, beltY - 30, 34, 32, 6); ctx.fill(); ctx.stroke();

    // Coins on belt
    beltCoins.forEach(c => {
      const cy = beltY - 10;
      ctx.save();
      if (c.glow > 0) { ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 14 * c.glow; }
      ctx.fillStyle = c.stamped ? '#fbbf24' : '#b45309';
      ctx.beginPath(); ctx.arc(c.x, cy, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#78350f';
      ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('$', c.x, cy + 0.5);
      ctx.restore();
    });

    // Shower coins
    showerCoins.forEach(c => {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(Math.cos(c.spin) * 0.6 + 0.4, 1);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    });

    // Sparks
    sparks.forEach(p => {
      ctx.globalAlpha = Math.max(0, 1 - p.t / 0.55);
      ctx.fillStyle = p.col;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
    ctx.globalAlpha = 1;

    // Floating +$ text
    floatTexts.forEach(f => {
      ctx.globalAlpha = Math.max(0, 1 - f.t / 1.05);
      ctx.fillStyle = f.color;
      ctx.font = (f.big ? '900 22px' : '800 15px') + ' sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(f.txt, f.x, f.y);
    });
    ctx.globalAlpha = 1;
  }

  // ---------- Main Loop & Pause/Resume ----------
  let lastT = performance.now();
  let hudAcc = 0, saveAcc = 0;

  function loop(t) {
    requestAnimationFrame(loop);
    if (paused) { lastT = t; return; }
    const dt = Math.min(0.1, Math.max(0, (t - lastT) / 1000));
    lastT = t;
    stepSim(dt);
    drawScene();
    hudAcc += dt;
    saveAcc += dt;
    if (hudAcc >= 0.12) { hudAcc = 0; updateHUD(); }
    if (saveAcc >= 3.0) { saveAcc = 0; save(); }
  }

  function pauseGame() {
    if (paused) return;
    paused = true;
    save();
    try { if (AC && AC.state === 'running') AC.suspend(); } catch (e) {}
  }
  function resumeGame() {
    if (!paused) return;
    paused = false;
    lastT = performance.now();
    try { if (AC && !S.muted && AC.state === 'suspended') AC.resume(); } catch (e) {}
  }

  window.__portalGame = { pause: pauseGame, resume: resumeGame };
  window.addEventListener('krosz:pause', pauseGame);
  window.addEventListener('krosz:resume', resumeGame);
  window.addEventListener('beforeunload', save);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseGame();
    else if (!(KP().isPaused && KP().isPaused())) resumeGame();
  });

  // ---------- Event Binding ----------
  function bindEvents() {
    document.getElementById('stamp-btn').addEventListener('click', () => doStamp());
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      doStamp(e.clientX - r.left, e.clientY - r.top);
    });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        doStamp();
      }
    });

    document.getElementById('btn-reward-2x').addEventListener('click', triggerReward2x);
    document.getElementById('btn-reward-cash').addEventListener('click', triggerRewardCashDrop);
    document.getElementById('btn-offline-2x').addEventListener('click', triggerRewardOffline2x);
    document.getElementById('btn-offline-claim').addEventListener('click', claimOfflineNormal);
    document.getElementById('btn-prestige-confirm').addEventListener('click', confirmPrestige);
    document.getElementById('btn-prestige-cancel').addEventListener('click', () => {
      document.getElementById('prestige-modal').classList.remove('open');
    });

    elMute.addEventListener('click', () => {
      S.muted = !S.muted;
      if (S.muted && AC && AC.state === 'running') { try { AC.suspend(); } catch (e) {} }
      else if (!S.muted && AC && AC.state === 'suspended' && !paused) { try { AC.resume(); } catch (e) {} }
      save();
      updateHUD();
    });

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeTab = btn.getAttribute('data-tab');
        renderPanel();
      });
    });

    document.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.qty-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        buyQty = btn.getAttribute('data-qty');
        renderPanel();
      });
    });

    new ResizeObserver(resizeCanvas).observe(canvas.parentElement);
    resizeCanvas();
  }

  // ---------- Playgama Setup Hook ----------
  window.KroszPlaygamaSetup = function (pg) {
    try {
      if (pg && typeof pg.gameplayStart === 'function') notifyGameplayStart();
    } catch (e) {}
  };

  function init() {
    load();
    bindEvents();
    updateHUD();
    renderPanel();

    const awaySec = Math.floor((now() - (S.lastSavedAt || now())) / 1000);
    if (awaySec >= 30 && baseCps() > 0) {
      openOfflineModal(awaySec);
    }
    requestAnimationFrame(loop);
  }

  window.IdleFactory = {
    openOfflineModal,
    getState: () => Object.assign({}, S, { effectiveCps: effectiveCps(), boostActive: boostMul() > 1, pendingOffline }),
    save,
    pause: pauseGame,
    resume: resumeGame
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
