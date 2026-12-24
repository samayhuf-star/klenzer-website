(() => {
  'use strict';
  const C = document.getElementById('game-canvas');
  const X = C.getContext('2d');
  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = 'krosz_brick_breaker_neon_v1';

  const COLS = 7, ROWS = 9, W = 420, H = 680;
  const CW = W / COLS, TOP = 48, CH = (H - TOP - 64) / ROWS, R = 7, DL = TOP + ROWS * CH;
  C.width = W;
  C.height = H;

  let sv = { highScore: 0, bestWave: 0, muted: false };
  try { Object.assign(sv, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sv)); } catch (e) {} };

  let S, bricks, balls, parts, orbs, beams, popups;
  let aim = -Math.PI / 2, drag = false, shake = 0, fast = false, paused = false, over = false;
  let launchX = W / 2, queue = 0, qT = 0, retX = null, combo = 0, comboT = 0, dbl = false;
  let running = false, AC = null, last = 0, toastT = null;

  const PG = () => window.KroszPlaygama || {};
  const callPG = (fn, ...args) => {
    try {
      const f = PG()[fn];
      return typeof f === 'function' ? f(...args) : undefined;
    } catch (e) { return undefined; }
  };

  const toast = (msg) => {
    const t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.style.display = 'block';
    t.style.opacity = '1';
    clearTimeout(toastT);
    toastT = setTimeout(() => {
      t.style.opacity = '0';
      setTimeout(() => { t.style.display = 'none'; }, 180);
    }, 1800);
  };

  const snd = (freq, dur = 0.08, type = 'square', vol = 0.05, slide = 0) => {
    if (sv.muted || paused) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      const o = AC.createOscillator();
      const g = AC.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, AC.currentTime);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), AC.currentTime + dur);
      g.gain.setValueAtTime(vol, AC.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + dur);
      o.connect(g);
      g.connect(AC.destination);
      o.start();
      o.stop(AC.currentTime + dur);
    } catch (e) {}
  };

  const show = (id, on) => {
    const el = $(id);
    if (el) el.style.display = on ? 'flex' : 'none';
  };

  const brickColors = (b) => {
    if (b.t === 'B') return { stroke: '#ffb703', fill: 'rgba(255,183,3,0.22)' };
    if (b.t === 'H' || b.t === 'V') return { stroke: '#00e5ff', fill: 'rgba(0,229,255,0.22)' };
    const h = (195 + (b.hp * 19)) % 360;
    return { stroke: 'hsl(' + h + ',100%,60%)', fill: 'hsla(' + h + ',100%,55%,0.22)' };
  };

  const hud = () => {
    const set = (id, v) => { const e = $(id); if (e) e.textContent = v; };
    set('hud-score', S.score);
    set('hud-best', sv.highScore);
    set('hud-wave', S.wave);
    set('hud-balls', dbl ? (S.n + '×2') : String(S.n));
    set('hud-combo', 'x' + Math.max(1, combo));
    const m = $('btn-mute');
    if (m) m.textContent = sv.muted ? '🔇' : '🔊';
    const b2 = $('btn-2x-balls');
    if (b2) b2.classList.toggle('active', dbl);
    const rec = $('btn-recall');
    if (rec) {
      const txt = rec.querySelector('.pwr-txt');
      if (txt) txt.textContent = fast ? 'Recall' : '2x Speed';
    }
  };

  const bx = (b) => b.c * CW;
  const by = (b) => TOP + b.r * CH;

  function burst(x, y, col, n = 12, sp = 4.2) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = Math.random() * sp + 1;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, c: col });
    }
  }

  function addPopup(x, y, text, col = '#ffffff') {
    popups.push({ x, y, text, col, l: 1 });
  }

  function reset() {
    S = { score: 0, wave: 0, n: 1 };
    bricks = [];
    balls = [];
    parts = [];
    orbs = [];
    beams = [];
    popups = [];
    queue = 0;
    qT = 0;
    aim = -Math.PI / 2;
    drag = false;
    shake = 0;
    fast = false;
    over = false;
    launchX = W / 2;
    retX = null;
    combo = 0;
    comboT = 0;
    dbl = false;
    newWave(true);
    hud();
  }

  function newWave(first) {
    if (!first) {
      bricks.forEach((b) => { b.r++; });
      orbs.forEach((o) => { o.r++; });
      orbs = orbs.filter((o) => o.r < ROWS);
    }
    S.wave++;
    if (S.wave > sv.bestWave) { sv.bestWave = S.wave; save(); }
    const free = [...Array(COLS).keys()].sort(() => Math.random() - 0.5);
    const count = 2 + Math.floor(Math.random() * 3);
    free.slice(0, Math.min(COLS, count + 2)).forEach((c, i) => {
      if (i === 0) {
        orbs.push({ c, r: 0, hit: false });
      } else {
        const roll = Math.random();
        const t = roll < 0.08 ? 'H' : roll < 0.16 ? 'V' : roll < 0.22 ? 'B' : 'N';
        const hp = t === 'N' ? Math.max(1, Math.round(S.wave * (Math.random() < 0.22 ? 2 : 1) * (0.8 + Math.random() * 0.5))) : 1;
        bricks.push({ c, r: 0, t, hp, flash: 0 });
      }
    });
    if (bricks.some((b) => b.r >= ROWS)) gameOver();
  }

  function kill(b, pts = 10) {
    const idx = bricks.indexOf(b);
    if (idx === -1) return;
    bricks.splice(idx, 1);
    const col = brickColors(b).stroke;
    const cx = bx(b) + CW / 2, cy = by(b) + CH / 2;
    burst(cx, cy, col, 14, 4.5);
    const gained = pts * Math.max(1, combo);
    if (gained > 0) {
      S.score += gained;
      if (S.score > sv.highScore) { sv.highScore = S.score; }
      addPopup(cx, cy, '+' + gained, col);
    }
    snd(320 + Math.random() * 180, 0.11, 'triangle', 0.055, -100);
  }

  function hit2(q) {
    if (!bricks.includes(q)) return;
    if (q.t === 'N') {
      q.hp -= Math.max(3, Math.ceil(S.wave * 0.5));
      q.flash = 1;
      if (q.hp <= 0) kill(q, 15);
    } else {
      kill(q, 20);
    }
  }

  function hit(b, d = 1) {
    if (!bricks.includes(b)) return;
    combo++;
    comboT = 2.0;
    if (b.t === 'N') {
      b.hp -= d;
      b.flash = 1;
      shake = Math.max(shake, 3);
      snd(220 + Math.min(combo, 25) * 22, 0.055, 'square', 0.038);
      if (b.hp <= 0) kill(b, 10);
      else {
        S.score += 1;
        if (S.score > sv.highScore) sv.highScore = S.score;
      }
    } else {
      const cx = b.c, cy = b.r;
      const px = bx(b) + CW / 2, py = by(b) + CH / 2;
      kill(b, 20);
      shake = Math.max(shake, 8);
      snd(95, 0.28, 'sawtooth', 0.075, -45);
      if (b.t === 'H') beams.push({ type: 'H', pos: py, l: 1 });
      if (b.t === 'V') beams.push({ type: 'V', pos: px, l: 1 });
      if (b.t === 'B') burst(px, py, '#ffb703', 36, 6.8);
      bricks.slice().forEach((q) => {
        if ((b.t === 'H' && q.r === cy) ||
            (b.t === 'V' && q.c === cx) ||
            (b.t === 'B' && Math.abs(q.c - cx) <= 1 && Math.abs(q.r - cy) <= 1)) {
          hit2(q);
        }
      });
    }
    hud();
  }

  function fire() {
    if (over || paused || queue > 0 || balls.length > 0 || !running) return;
    queue = S.n * (dbl ? 2 : 1);
    dbl = false;
    qT = 0;
    retX = null;
    fast = false;
    snd(520, 0.09, 'sine', 0.05, 280);
    hud();
  }

  function gameOver() {
    if (over) return;
    over = true;
    running = false;
    if (S.score > sv.highScore) sv.highScore = S.score;
    save();
    const set = (id, v) => { const e = $(id); if (e) e.textContent = v; };
    set('go-score', S.score);
    set('go-best', sv.highScore);
    set('go-wave', S.wave);
    show('overlay-gameover', true);
    callPG('gameplayStop');
    snd(130, 0.55, 'sawtooth', 0.09, -85);
    hud();
  }

  function endTurn() {
    fast = false;
    if (retX != null) launchX = Math.min(W - R - 4, Math.max(R + 4, retX));
    const gained = orbs.filter((o) => o.hit).length;
    S.n += gained;
    orbs = orbs.filter((o) => !o.hit);
    save();
    newWave(false);
    hud();
  }

  function step(dt) {
    if (queue > 0) {
      qT -= dt;
      if (qT <= 0) {
        balls.push({ x: launchX, y: DL - R, vx: Math.cos(aim) * 9.2, vy: Math.sin(aim) * 9.2, done: false });
        queue--;
        qT = 0.055;
        snd(680, 0.035, 'sine', 0.025);
      }
    }

    const sub = fast ? 3 : 1;
    for (let s = 0; s < sub; s++) {
      for (const b of balls) {
        if (b.done) continue;
        const n = 4;
        for (let i = 0; i < n; i++) {
          b.x += (b.vx * dt * 60) / n;
          b.y += (b.vy * dt * 60) / n;
          if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx); snd(190, 0.03, 'sine', 0.02); }
          if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx); snd(190, 0.03, 'sine', 0.02); }
          if (b.y < TOP + R) { b.y = TOP + R; b.vy = Math.abs(b.vy); snd(190, 0.03, 'sine', 0.02); }
          if (b.y >= DL - R && b.vy > 0) {
            b.done = true;
            if (retX == null) retX = b.x;
            break;
          }
          for (const q of bricks) {
            const x = bx(q), y = by(q);
            const nx = Math.max(x + 2, Math.min(b.x, x + CW - 2));
            const ny = Math.max(y + 2, Math.min(b.y, y + CH - 2));
            const dx = b.x - nx, dy = b.y - ny;
            if (dx * dx + dy * dy < R * R) {
              if (Math.abs(dx) > Math.abs(dy)) b.vx = Math.sign(dx || 1) * Math.abs(b.vx);
              else b.vy = Math.sign(dy || 1) * Math.abs(b.vy);
              b.x += dx * 0.5;
              b.y += dy * 0.5;
              hit(q, 1);
              break;
            }
          }
          for (const o of orbs) {
            if (!o.hit) {
              const ox = bx(o) + CW / 2, oy = by(o) + CH / 2;
              if ((b.x - ox) ** 2 + (b.y - oy) ** 2 < (R + 10) ** 2) {
                o.hit = true;
                S.score += 5;
                if (S.score > sv.highScore) sv.highScore = S.score;
                snd(880, 0.14, 'sine', 0.055, 380);
                burst(ox, oy, '#4cff8f', 12, 3.8);
                addPopup(ox, oy, '+1 BALL', '#4cff8f');
              }
            }
          }
        }
      }
    }

    if (!queue && balls.length > 0 && balls.every((b) => b.done)) {
      balls = [];
      endTurn();
    }

    if (comboT > 0) {
      comboT -= dt;
      if (comboT <= 0) { combo = 0; hud(); }
    }

    for (const b of bricks) { if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 5); }
    for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.11; p.l -= 0.028; }
    parts = parts.filter((p) => p.l > 0);
    for (const bm of beams) { bm.l -= dt * 4.2; }
    beams = beams.filter((bm) => bm.l > 0);
    for (const pp of popups) { pp.y -= 0.7; pp.l -= dt * 1.4; }
    popups = popups.filter((pp) => pp.l > 0);
    shake *= 0.88;
  }

  function traj() {
    const pts = [];
    let x = launchX, y = DL - R, vx = Math.cos(aim), vy = Math.sin(aim), bounces = 0;
    for (let i = 0; i < 240; i++) {
      x += vx * 4;
      y += vy * 4;
      if (x < R || x > W - R) {
        if (bounces++ >= 1) break;
        vx = -vx;
        x = Math.max(R, Math.min(W - R, x));
      }
      if (y < TOP + R) break;
      if (bricks.some((q) => x > bx(q) + 2 && x < bx(q) + CW - 2 && y > by(q) + 2 && y < by(q) + CH - 2)) break;
      if (i % 3 === 0) pts.push([x, y]);
    }
    return pts;
  }

  function draw() {
    X.save();
    X.clearRect(0, 0, W, H);
    X.fillStyle = '#060712';
    X.fillRect(0, 0, W, H);
    if (shake > 0.3) X.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    // Subtle neon grid
    X.strokeStyle = 'rgba(0, 229, 255, 0.055)';
    X.lineWidth = 1;
    for (let c = 1; c < COLS; c++) {
      X.beginPath(); X.moveTo(c * CW, TOP); X.lineTo(c * CW, DL); X.stroke();
    }
    for (let r = 0; r <= ROWS; r++) {
      X.beginPath(); X.moveTo(0, TOP + r * CH); X.lineTo(W, TOP + r * CH); X.stroke();
    }

    // Top ceiling line
    X.strokeStyle = 'rgba(0, 229, 255, 0.35)';
    X.lineWidth = 2;
    X.beginPath(); X.moveTo(0, TOP); X.lineTo(W, TOP); X.stroke();

    // Glowing danger line
    X.save();
    X.strokeStyle = '#ff2a6d';
    X.shadowColor = '#ff2a6d';
    X.shadowBlur = 12;
    X.lineWidth = 2;
    X.setLineDash([7, 6]);
    X.beginPath(); X.moveTo(0, DL); X.lineTo(W, DL); X.stroke();
    X.restore();

    // Laser beams
    beams.forEach((bm) => {
      X.save();
      X.globalAlpha = Math.max(0, bm.l);
      X.strokeStyle = '#00f0ff';
      X.shadowColor = '#00f0ff';
      X.shadowBlur = 18;
      X.lineWidth = 6 * bm.l;
      X.beginPath();
      if (bm.type === 'H') { X.moveTo(0, bm.pos); X.lineTo(W, bm.pos); }
      else { X.moveTo(bm.pos, TOP); X.lineTo(bm.pos, DL); }
      X.stroke();
      X.restore();
    });

    // Bricks
    X.textAlign = 'center';
    X.textBaseline = 'middle';
    bricks.forEach((b) => {
      const x = bx(b) + 3, y = by(b) + 3, w = CW - 6, h = CH - 6;
      const col = brickColors(b);
      X.save();
      X.shadowColor = col.stroke;
      X.shadowBlur = b.flash > 0 ? 22 : 12;
      X.strokeStyle = b.flash > 0 ? '#ffffff' : col.stroke;
      X.fillStyle = b.flash > 0 ? 'rgba(255,255,255,0.35)' : col.fill;
      X.lineWidth = 2;
      X.beginPath();
      if (X.roundRect) X.roundRect(x, y, w, h, 7);
      else X.rect(x, y, w, h);
      X.fill();
      X.stroke();
      X.shadowBlur = 0;
      X.fillStyle = '#ffffff';
      X.font = '800 17px system-ui, sans-serif';
      const label = b.t === 'N' ? String(b.hp) : b.t === 'B' ? '✹' : b.t === 'H' ? '↔' : '↕';
      X.fillText(label, x + w / 2, y + h / 2 + 1);
      X.restore();
    });

    // +1 Ball Orbs
    orbs.forEach((o) => {
      if (o.hit) return;
      const x = bx(o) + CW / 2, y = by(o) + CH / 2;
      X.save();
      X.shadowColor = '#4cff8f';
      X.shadowBlur = 14;
      X.strokeStyle = '#4cff8f';
      X.fillStyle = 'rgba(76, 255, 143, 0.16)';
      X.lineWidth = 2.5;
      X.beginPath(); X.arc(x, y, 11, 0, Math.PI * 2); X.fill(); X.stroke();
      X.shadowBlur = 0;
      X.fillStyle = '#4cff8f';
      X.font = '800 11px system-ui, sans-serif';
      X.fillText('+1', x, y + 0.5);
      X.restore();
    });

    // Dotted aim trajectory
    if (!balls.length && !queue && running && !over) {
      const pts = traj();
      X.save();
      pts.forEach((p, idx) => {
        const alpha = Math.max(0.18, 0.9 - idx * 0.015);
        X.fillStyle = dbl ? 'rgba(0,240,255,' + alpha + ')' : 'rgba(255,255,255,' + alpha + ')';
        X.beginPath(); X.arc(p[0], p[1], 2.4, 0, Math.PI * 2); X.fill();
      });
      X.restore();
    }

    // Active balls & launcher ball
    X.save();
    X.shadowColor = dbl ? '#00f0ff' : '#ffffff';
    X.shadowBlur = 12;
    X.fillStyle = dbl ? '#00f0ff' : '#ffffff';
    balls.forEach((b) => {
      if (b.done) return;
      X.beginPath(); X.arc(b.x, b.y, R * 0.85, 0, Math.PI * 2); X.fill();
    });
    if (!balls.length) {
      X.beginPath(); X.arc(launchX, DL - R, R * 0.9, 0, Math.PI * 2); X.fill();
      X.shadowBlur = 0;
      X.fillStyle = dbl ? '#00f0ff' : '#a5b4fc';
      X.font = '800 12px system-ui, sans-serif';
      X.fillText('x' + (S.n * (dbl ? 2 : 1)) + (dbl ? ' (2X!)' : ''), launchX, DL + 18);
    }
    X.restore();

    // Sparks
    parts.forEach((p) => {
      X.globalAlpha = Math.max(0, p.l);
      X.fillStyle = p.c;
      X.fillRect(p.x - 1.5, p.y - 1.5, 3.5, 3.5);
    });
    X.globalAlpha = 1;

    // Floating popups
    popups.forEach((pp) => {
      X.save();
      X.globalAlpha = Math.max(0, pp.l);
      X.fillStyle = pp.col;
      X.font = '800 12px system-ui, sans-serif';
      X.fillText(pp.text, pp.x, pp.y);
      X.restore();
    });

    // Top banner combo
    if (combo > 1) {
      X.fillStyle = '#ffe600';
      X.font = '900 18px system-ui, sans-serif';
      X.fillText('COMBO x' + combo, W / 2, TOP / 2);
    } else {
      X.fillStyle = 'rgba(130,148,196,0.7)';
      X.font = '700 12px system-ui, sans-serif';
      X.fillText('WAVE ' + S.wave, W / 2, TOP / 2);
    }

    X.restore();
  }

  function loop(t) {
    const dt = Math.min(0.033, (t - last) / 1000 || 0.016);
    last = t;
    if (!paused && S && running) step(dt);
    if (S) draw();
    requestAnimationFrame(loop);
  }

  function setAim(e) {
    const r = C.getBoundingClientRect();
    const p = e.touches && e.touches[0] ? e.touches[0] : e;
    const x = ((p.clientX - r.left) * W) / r.width;
    const y = ((p.clientY - r.top) * H) / r.height;
    let a = Math.atan2(y - (DL - R), x - launchX);
    a = Math.max(-Math.PI + 0.14, Math.min(-0.14, a));
    aim = a;
  }

  const canAim = () => running && !over && !paused && !balls.length && !queue;

  C.addEventListener('mousedown', (e) => { if (!canAim()) return; drag = true; setAim(e); });
  window.addEventListener('mousemove', (e) => { if (drag) setAim(e); });
  window.addEventListener('mouseup', () => { if (drag) { drag = false; fire(); } });

  C.addEventListener('touchstart', (e) => { if (!canAim()) return; drag = true; setAim(e); e.preventDefault(); }, { passive: false });
  C.addEventListener('touchmove', (e) => { if (drag) { setAim(e); e.preventDefault(); } }, { passive: false });
  C.addEventListener('touchend', (e) => { if (drag) { drag = false; fire(); e.preventDefault(); } }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (!running || over || paused) return;
    if (e.key === 'ArrowLeft') { aim = Math.max(-Math.PI + 0.14, aim - 0.05); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { aim = Math.min(-0.14, aim + 0.05); e.preventDefault(); }
    else if (e.key === ' ' || e.key === 'Enter') {
      if (e.target && e.target.tagName !== 'BUTTON') { e.preventDefault(); fire(); }
    }
  });

  const on = (id, fn) => { const el = $(id); if (el) el.addEventListener('click', fn); };

  function startRun() {
    reset();
    running = true;
    show('overlay-start', false);
    show('overlay-gameover', false);
    callPG('gameplayStart');
    snd(440, 0.14, 'sine', 0.055, 280);
    hud();
  }

  on('btn-play', startRun);

  on('btn-retry', async () => {
    try { await callPG('showInterstitial', 'game_over'); } catch (e) {}
    startRun();
  });

  on('btn-recall', () => {
    if (!running || over || paused) return;
    if (!balls.length && !queue) return;
    if (!fast) {
      fast = true;
      toast('2.5x Speed!');
      hud();
    } else {
      queue = 0;
      balls.forEach((b) => {
        if (!b.done) {
          b.done = true;
          if (retX == null) retX = b.x;
        }
      });
      snd(300, 0.14, 'triangle', 0.05, -100);
      toast('Balls Recalled');
    }
  });

  on('btn-mute', () => {
    sv.muted = !sv.muted;
    save();
    hud();
  });

  // Rewarded Hook 1: 2x Balls
  on('btn-2x-balls', async () => {
    if (!running || over) return;
    let ok = false;
    try { ok = !!(await callPG('showRewarded', 'double_balls')); } catch (e) {}
    if (ok) {
      dbl = true;
      burst(launchX, DL - R, '#00f0ff', 18, 4.5);
      snd(640, 0.18, 'sine', 0.06, 360);
      toast('2x Balls Ready!');
      hud();
    } else {
      toast('Ad unavailable');
    }
  });

  // Rewarded Hook 2: Clear Bottom Row
  on('btn-clear-row', async () => {
    if (!running || over || !bricks.length) return;
    let ok = false;
    try { ok = !!(await callPG('showRewarded', 'clear_bottom_row')); } catch (e) {}
    if (ok && bricks.length) {
      const maxR = Math.max(...bricks.map((b) => b.r));
      bricks.filter((b) => b.r === maxR).forEach((b) => kill(b, 25));
      beams.push({ type: 'H', pos: TOP + maxR * CH + CH / 2, l: 1 });
      shake = 10;
      snd(110, 0.3, 'sawtooth', 0.08, -50);
      toast('Bottom Row Cleared!');
      hud();
    } else {
      toast('Ad unavailable');
    }
  });

  // Rewarded Hook 3: Revive (clears bottom 3 rows and resumes)
  on('btn-revive', async () => {
    if (!over) return;
    let ok = false;
    try { ok = !!(await callPG('showRewarded', 'revive')); } catch (e) {}
    if (ok) {
      const maxR = Math.max(ROWS - 1, ...bricks.map((b) => b.r));
      const cut = maxR - 2;
      bricks.filter((b) => b.r >= cut).forEach((b) => kill(b, 0));
      orbs = orbs.filter((o) => o.r < cut);
      bricks.forEach((b) => { if (b.r >= ROWS) b.r = ROWS - 1; });
      balls = [];
      queue = 0;
      fast = false;
      over = false;
      running = true;
      show('overlay-gameover', false);
      callPG('gameplayStart');
      snd(520, 0.22, 'sine', 0.07, 420);
      toast('Revived! 3 Rows Cleared');
      hud();
    } else {
      toast('Ad unavailable');
    }
  });

  const pause = () => {
    paused = true;
    try { if (AC && AC.state === 'running') AC.suspend(); } catch (e) {}
  };
  const resume = () => {
    paused = false;
    last = performance.now();
    try { if (AC && AC.state === 'suspended' && !sv.muted) AC.resume(); } catch (e) {}
  };

  window.addEventListener('krosz:pause', pause);
  window.addEventListener('krosz:resume', resume);
  window.__portalGame = { pause, resume, isPaused: () => paused };

  window.__BRICK_NEON__ = {
    getState: () => ({
      score: S.score,
      wave: S.wave,
      balls: S.n,
      over,
      running,
      paused,
      combo,
      doubleBallsActive: dbl,
      highScore: sv.highScore,
      bestWave: sv.bestWave,
      muted: sv.muted,
      brickCount: bricks.length,
      lowestBrickRow: bricks.length ? Math.max(...bricks.map((b) => b.r)) : -1,
      activeBalls: balls.length,
      queue
    }),
    forceGameOver: () => gameOver()
  };

  reset();
  running = false;
  show('overlay-start', true);
  show('overlay-gameover', false);
  requestAnimationFrame(loop);
})();
