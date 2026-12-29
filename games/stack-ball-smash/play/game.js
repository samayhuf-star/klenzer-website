(function () {
  'use strict';
  var C = window.Core, W = 400, H = 700, NSEG = 12, GAP = 96, THICK = 15, KY = 0.3;
  var R = 140, RIN = 40, CX = 200, BALLY = 200;
  var plats, level, ballY, vy, held, camY, ballR = 12, rotBase, hue, squash, dead, deadP, invuln, fever, meter, smashRun, shards, clearT, finishI, bounces, keyHeld, bgStars = [], menuT = 0;
  var HAZ = '#14141c';
  function pal(h, i) { return 'hsl(' + ((h + i * 22) % 360) + ',85%,58%)'; }
  function build(L) {
    plats = []; hue = (L * 47 + 190) % 360; var n = Math.min(7 + L * 2, 34); finishI = n;
    rotBase = Math.min(0.55 + L * 0.12, 2.1);
    for (var i = 0; i < n; i++) {
      var segs = [], j; for (j = 0; j < NSEG; j++) segs.push(1);
      var easy = (L === 1 && i < 3);
      var gaps = (i % 3 === 0 || Math.random() < 0.35) ? 2 + (Math.random() < 0.5 ? 1 : 0) : (Math.random() < 0.5 ? 1 : 0);
      if (gaps) { var g0 = Math.floor(Math.random() * NSEG); for (j = 0; j < gaps; j++) segs[(g0 + j) % NSEG] = 0; }
      if (!easy && i > 0) {
        var hz = Math.min(Math.floor(0.6 + L * 0.5 + Math.random() * 2), 7), h0 = Math.floor(Math.random() * NSEG), run = 0;
        for (j = 0; j < hz; j++) { var k = (h0 + j + (Math.random() < 0.25 ? 3 : 0)) % NSEG; if (segs[k] === 1) { segs[k] = 2; } }
        if (Math.random() < Math.min(0.15 + L * 0.04, 0.5)) { var h1 = Math.floor(Math.random() * NSEG); if (segs[h1] === 1) segs[h1] = 2; }
      }
      var good = segs.filter(function (s) { return s === 1; }).length;
      if (good < 3) segs = segs.map(function (s, ix) { return ix % 2 ? s : (s === 2 ? 1 : s); });
      plats.push({ y: 160 + i * GAP, segs: segs, rot: Math.random() * 6.28, dir: i % 2 ? -1 : 1, alive: true, kind: 'norm' });
    }
    plats.push({ y: 160 + n * GAP, segs: [], rot: 0, dir: 0, alive: true, kind: 'finish' });
  }
  function reset(L) {
    level = L; build(L); ballY = 40; vy = 0; held = false; camY = 0; squash = 0; dead = false; deadP = null; invuln = 0; fever = 0; meter = 0; smashRun = 0; shards = []; clearT = 0; bounces = 0;
  }
  function segAt(p) { // segment index under ball (front of ring)
    var a = Math.PI / 2 - p.rot; a = ((a % 6.2832) + 6.2832) % 6.2832; return Math.floor(a / (6.2832 / NSEG)) % NSEG;
  }
  function sy(y) { return BALLY + (y - camY); }
  function addShards(p, segs) {
    var py = sy(p.y);
    segs.forEach(function (j) {
      var a = p.rot + (j + 0.5) * 6.2832 / NSEG, rm = (R + RIN) / 2;
      var x = CX + Math.cos(a) * rm, y = py + Math.sin(a) * rm * KY;
      for (var k = 0; k < 3; k++) shards.push({ x: x, y: y, vx: Math.cos(a) * (80 + Math.random() * 160) + (Math.random() - .5) * 80, vy: -120 - Math.random() * 200 + Math.sin(a) * 60, r: Math.random() * 6, vr: (Math.random() - .5) * 14, s: 7 + Math.random() * 8, col: p.segs[j] === 2 ? '#555' : pal(hue, plats.indexOf(p)), life: 1.1 });
    });
  }
  function smash(p, i) {
    p.alive = false; var idxs = []; p.segs.forEach(function (s, j) { if (s) idxs.push(j); }); addShards(p, idxs);
    smashRun++; var px = CX, py = sy(p.y);
    C.hit(5 + level, px, py - 40); C.sfx('pop', Math.min(smashRun, 10)); C.noise(0.1, 0.12, 2600); C.haptic('light'); C.shake(2.5 + Math.min(smashRun, 6) * 0.6, 0.18);
    C.burst(px, py, pal(hue, i), 10, 260, 0.6, 3.5, 400);
    if (fever <= 0) { meter = Math.min(1, meter + 0.11 + Math.min(smashRun, 6) * 0.012); if (meter >= 1) startFever(); }
    if (smashRun >= 3 && smashRun % 2 === 1) C.text(CX, py - 70, smashRun + ' SMASH!', '#ffd84a', 24 + Math.min(smashRun, 8));
  }
  function startFever() { fever = 4.2; C.sfx('boom'); C.sfx('win'); C.shake(10, 0.4); C.text(CX, BALLY + 120, '🔥 FIREBALL FEVER! 🔥', '#ff9a3c', 28); C.haptic('heavy'); }
  var G = {
    init: function () { for (var i = 0; i < 50; i++) bgStars.push({ x: Math.random(), y: Math.random(), z: .3 + Math.random() }); reset(1); },
    resize: function (w, h) { W = w; H = h; CX = w / 2; R = Math.max(80, Math.min(w * 0.38, h * 0.2, 170)); RIN = R * 0.3; BALLY = h * 0.27; GAP = Math.round(R * 0.62); THICK = Math.max(10, R * 0.1); ballR = Math.max(9, R * 0.085); },
    start: function () { reset(1); },
    revive: function () {
      dead = false; if (deadP) { deadP.segs = deadP.segs.map(function (s) { return s === 2 ? 1 : s; }); }
      var tgt = deadP ? deadP.y : ballY; ballY = tgt - 60; vy = -200; invuln = 1.8; fever = 0; meter = 0; held = false; smashRun = 0;
    },
    onDown: function () { held = true; },
    onUp: function () { held = false; },
    onKey: function (e) { if (e.key === ' ' || e.key === 'ArrowDown') held = true; },
    onKeyUp: function (e) { if (e.key === ' ' || e.key === 'ArrowDown') held = false; },
    idle: function (dt) { menuT += dt; plats.forEach(function (p) { if (p.kind === 'norm') p.rot += p.dir * 0.5 * dt; }); for (var i = shards.length - 1; i >= 0; i--) { var s = shards[i]; s.life -= dt; s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.life <= 0) shards.splice(i, 1); } },
    update: function (dt) {
      var i, p;
      if (clearT > 0) { clearT -= dt; if (clearT <= 0) { reset(level + 1); C.sfx('start'); C.text(CX, H * 0.4, 'LEVEL ' + level, '#fff', 40); } }
      plats.forEach(function (q) { if (q.kind === 'norm') q.rot += q.dir * rotBase * dt; });
      for (i = shards.length - 1; i >= 0; i--) { var s = shards[i]; s.life -= dt; s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt; if (s.life <= 0) shards.splice(i, 1); }
      squash *= Math.max(0, 1 - 10 * dt);
      if (fever > 0) { fever -= dt; meter = Math.max(0, fever / 4.2); if (fever <= 0) { meter = 0; C.text(CX, BALLY + 100, 'Fever over', '#ffb', 18); } }
      if (invuln > 0) invuln -= dt;
      if (dead || clearT > 0) { camY += (ballY - 40 - camY) * 0 ; return; }
      var smashing = held || fever > 0;
      if (smashing) vy = Math.max(vy, fever > 0 ? 880 : 760); else vy = Math.min(vy + 1900 * dt, 680);
      var prev = ballY; ballY += vy * dt;
      for (i = 0; i < plats.length; i++) {
        p = plats[i]; if (!p.alive || p.y < prev - 2 || p.y > ballY + 2 || vy <= 0) continue;
        if (p.kind === 'finish') { ballY = p.y; vy = 0; levelClear(p); break; }
        var seg = p.segs[segAt(p)];
        if (seg === 0) continue;
        if (smashing) {
          if (seg === 2 && fever <= 0 && invuln <= 0) { ballY = p.y; die(p); break; }
          smash(p, i);
        } else { // bounce
          ballY = p.y - 0.01; vy = -(Math.min(560, 380 + Math.abs(vy) * 0.1)); squash = 1; bounces++;
          if (smashRun > 0) { C.missCombo(); smashRun = 0; meter = Math.max(0, meter - 0.2); }
          C.sfx('thud'); C.tone(260 + Math.random() * 60, 0.08, 'sine', 0.08); C.haptic('light');
          C.burst(CX, sy(p.y) + R * 0.2, seg === 2 ? '#ff4f4f' : pal(hue, i), 6, 120, 0.4, 2.5, 300);
          if (seg === 2) { C.tone(120, 0.12, 'square', 0.05); }
          break;
        }
      }
      var want = ballY; camY += (want - camY) * Math.min(1, 7 * dt);
      if (smashing && vy > 0 && fever > 0 && Math.random() < 0.7) C.burst(CX, sy(ballY) + R * 0.2, '#ff9a3c', 1, 70, 0.4, 4, -200);
    },
    draw: function (c, w, h, t) {
      var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'hsl(' + hue + ',55%,22%)'); g.addColorStop(1, 'hsl(' + ((hue + 60) % 360) + ',60%,8%)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      bgStars.forEach(function (s) { c.fillStyle = 'rgba(255,255,255,' + (0.1 + s.z * 0.2) + ')'; var yy = ((s.y * h - camY * s.z * 0.25) % h + h) % h; c.beginPath(); c.arc(s.x * w, yy, s.z * 1.8, 0, 6.3); c.fill(); });
      if (fever > 0) { c.fillStyle = 'rgba(255,120,30,' + (0.1 + 0.06 * Math.sin(t * 20)) + ')'; c.fillRect(0, 0, w, h); }
      // pole
      var pr = R * 0.2, topY = -20, last = plats[plats.length - 1], botY = sy(last.y) + THICK + 40;
      var pg = c.createLinearGradient(CX - pr, 0, CX + pr, 0); pg.addColorStop(0, '#9aa'); pg.addColorStop(0.5, '#eef'); pg.addColorStop(1, '#668'); c.fillStyle = pg; c.fillRect(CX - pr, topY, pr * 2, botY - topY);
      // platforms far -> near (bottom to top)
      var bsy = sy(ballY);
      for (var i = plats.length - 1; i >= 0; i--) {
        var p = plats[i], py = sy(p.y); if (py < -R * 0.6 || py > h + R) continue;
        if (!p.alive) continue;
        if (p.kind === 'finish') { drawFinish(c, py, t); continue; }
        for (var j = 0; j < NSEG; j++) { var s = p.segs[j]; if (!s) continue; seg(c, py, p.rot, j, s === 2 ? HAZ : pal(hue, i), s === 2); }
      }
      // ball
      var ballX = CX, bsy2 = bsy - ballR + (R + RIN) / 2 * KY, sq = squash;
      c.fillStyle = 'rgba(0,0,0,.28)'; // shadow on nearest platform below
      var below = null; for (i = 0; i < plats.length; i++) if (plats[i].alive && plats[i].y >= ballY - 1) { below = plats[i]; break; }
      if (below) { var sh = Math.max(0.3, 1 - (below.y - ballY) / 200); c.beginPath(); c.ellipse(ballX, sy(below.y) + (R + RIN) / 2 * KY, ballR * sh, ballR * sh * 0.35, 0, 0, 6.3); c.fill(); }
      var bob = C.state === 'menu' ? Math.abs(Math.sin(t * 3)) * 40 : 0; bsy2 -= bob;
      if (fever > 0) { var fg = c.createRadialGradient(ballX, bsy2, 2, ballX, bsy2, ballR * 3.2); fg.addColorStop(0, 'rgba(255,220,80,.9)'); fg.addColorStop(0.4, 'rgba(255,100,20,.5)'); fg.addColorStop(1, 'rgba(255,60,0,0)'); c.fillStyle = fg; c.beginPath(); c.arc(ballX, bsy2 - 6, ballR * 3.2, 0, 6.3); c.fill(); }
      if (!dead) {
        c.save(); c.translate(ballX, bsy2); c.scale(1 + sq * 0.3, 1 - sq * 0.3);
        if (invuln > 0 && Math.floor(t * 14) % 2) c.globalAlpha = 0.4;
        var bg2 = c.createRadialGradient(-ballR * 0.35, -ballR * 0.4, 1, 0, 0, ballR); bg2.addColorStop(0, '#fff'); bg2.addColorStop(0.35, fever > 0 ? '#ffb340' : '#ff5a7a'); bg2.addColorStop(1, fever > 0 ? '#d0360a' : '#a0153c');
        c.fillStyle = bg2; c.beginPath(); c.arc(0, 0, ballR, 0, 6.3); c.fill(); c.restore();
      }
      // shards
      shards.forEach(function (s) { c.save(); c.translate(s.x, s.y); c.rotate(s.r); c.globalAlpha = Math.max(0, Math.min(1, s.life * 1.5)); c.fillStyle = s.col; c.fillRect(-s.s / 2, -s.s / 3, s.s, s.s * 0.66); c.restore(); });
      // progress + meter
      var total = plats.length - 1, done = plats.filter(function (q) { return !q.alive && q.kind === 'norm'; }).length;
      var bw = Math.min(w - 40, 420), bx = (w - bw) / 2, by = h - 70;
      c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(bx, by, bw, 8); c.fillStyle = '#7dff9a'; c.fillRect(bx, by, bw * Math.min(1, (ballY / Math.max(1, plats[total].y))), 8);
      c.fillStyle = '#fff'; c.font = '800 13px system-ui'; c.textAlign = 'left'; c.fillText('LEVEL ' + level, bx, by - 6); c.textAlign = 'right'; c.fillText(done + '/' + total + ' smashed', bx + bw, by - 6);
      c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(bx, by + 22, bw, 12); var mg = c.createLinearGradient(bx, 0, bx + bw, 0); mg.addColorStop(0, '#ffd84a'); mg.addColorStop(1, '#ff3b1f'); c.fillStyle = mg; c.fillRect(bx, by + 22, bw * meter, 12);
      c.fillStyle = '#fff'; c.font = '800 11px system-ui'; c.textAlign = 'center'; c.fillText(fever > 0 ? '🔥 FEVER — SMASH EVERYTHING 🔥' : (meter > 0.01 ? 'FIREBALL ' + Math.round(meter * 100) + '%' : 'SMASH COMBOS TO FILL FIREBALL'), w / 2, by + 32);
      if (C.state === 'play' && ballY < 120 && !held && bounces === 0 && level === 1) { c.font = '900 22px system-ui'; c.fillStyle = '#fff'; c.fillText('HOLD to smash · RELEASE to bounce', w / 2, h * 0.62); }
    }
  };
  function seg(c, py, rot, j, col, haz) {
    var a0 = rot + j * 6.2832 / NSEG, a1 = a0 + 6.2832 / NSEG - 0.012;
    function path(dy) { c.beginPath(); c.ellipse(CX, py + dy, R, R * KY, 0, a0, a1); c.ellipse(CX, py + dy, RIN, RIN * KY, 0, a1, a0, true); c.closePath(); }
    var mid = (a0 + a1) / 2, front = Math.sin(mid) > -0.2;
    if (front) { c.fillStyle = haz ? '#050508' : shade(col); for (var d = THICK; d > 0; d -= 3) { path(d); c.fill(); } }
    path(0); c.fillStyle = col; c.fill();
    if (haz) { c.strokeStyle = 'rgba(255,60,60,.85)'; c.lineWidth = 2; c.stroke(); }
    else { c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1.2; c.stroke(); }
  }
  function shade(col) { return col.replace('58%', '34%'); }
  function drawFinish(c, py, t) {
    function path(dy) { c.beginPath(); c.ellipse(CX, py + dy, R * 1.05, R * 1.05 * KY, 0, 0, 6.2832); c.ellipse(CX, py + dy, RIN * 0.6, RIN * 0.6 * KY, 0, 0, 6.2832, true); }
    c.fillStyle = '#b8860b'; for (var d = THICK * 1.4; d > 0; d -= 3) { path(d); c.fill('evenodd'); }
    var g = c.createLinearGradient(CX - R, 0, CX + R, 0); g.addColorStop(0, '#ffe26a'); g.addColorStop(0.5, '#fff6b0'); g.addColorStop(1, '#ffc233'); c.fillStyle = g; path(0); c.fill('evenodd');
    c.fillStyle = '#7a4d00'; c.font = '900 ' + Math.round(R * 0.2) + 'px system-ui'; c.textAlign = 'center'; c.fillText('FINISH', CX, py + R * KY * 0.9);
  }
  function die(p) {
    dead = true; deadP = p; C.burst(CX, sy(ballY), '#ff3b3b', 26, 320, 0.8, 4, 500); C.burst(CX, sy(ballY), '#111', 16, 240, 0.8, 5, 500); C.shake(16, 0.4); C.over();
  }
  function levelClear(p) {
    clearT = 1.3; C.score += 40 + level * 10; C.text(CX, H * 0.34, 'LEVEL ' + level + ' CLEAR!', '#7dff9a', 34); C.text(CX, H * 0.34 + 38, '+' + (40 + level * 10), '#ffd84a', 24);
    C.sfx('win'); C.haptic('success'); C.shake(8, 0.3); C.addCoins(3 + level);
    for (var i = 0; i < 40; i++) C.burst(CX, sy(p.y), 'hsl(' + (i * 37 % 360) + ',90%,60%)', 1, 380, 1.1, 4, 600);
    var ex = C.save.extra; ex.bestLevel = Math.max(ex.bestLevel || 0, level); C.persist();
  }
  C.dbg = function () { return { level: level, ballY: ballY, vy: vy, fever: fever, meter: meter, alive: plats.filter(function (p) { return p.alive; }).length }; };
  C.init({ slug: 'stack-ball-smash', title: 'Stack Ball Smash', tagline: 'Smash through the helix tower. Dodge the black!', hint: 'HOLD (tap / Space) to smash · release to bounce · avoid black', accent: '#ff5a7a', accent2: '#ffb340', defaultTarget: 120, comboWindow: 2.2, overTitle: 'SMASHED!', reviveLabel: '🎬 Revive & keep smashing (watch ad)' }, G);
})();
