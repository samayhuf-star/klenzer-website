(function () {
  'use strict';
  var C = window.Core, TGB = window.TGFB, W = 400, H = 700;
  var SL = 20, SR = 380, ST = 150, SF = 560, GUT = 22, GY = 480, r = 16, pusherH = 26, stroke = 110, aimX = 200, bal = 20, coins, falling, drops, pushT, lastDrop = 0, rewardSeen = 0, zeroT = 0, dailyQ = 0, dailyT = 0, chute = 0, jackT = 0, since = 0, bgDots = [], pFace = 0, lastDelivered = 0, adBusy = false, tutorial = true;
  var TYPES = {
    coin: { r: 1, v: 1, col: ['#ffe27a', '#f5b50f', '#a86f00'] },
    silver: { r: 1, v: 2, col: ['#f4f8ff', '#b7c4d9', '#6d7b94'] },
    gem: { r: 1.2, v: 15, col: ['#9ff3ff', '#29b6f6', '#0b5aa8'] },
    ruby: { r: 1.2, v: 25, col: ['#ffb3c8', '#ff2f6d', '#8f0a35'] },
    jackpot: { r: 1.55, v: 100, col: ['#fff3a6', '#ffb300', '#c25400'] }
  };
  function layout() {
    var mw = Math.min(W - 48, 440); SL = (W - mw) / 2; SR = SL + mw; ST = 172; SF = Math.max(ST + 260, Math.min(H - 130, ST + 430)); r = Math.max(11, Math.min(mw / 22, 20)); stroke = Math.max(80, Math.min((SF - ST) * 0.36, 160)); GY = SF - 70; aimX = Math.max(SL + r, Math.min(SR - r, aimX || W / 2));
  }
  function pfY() { return ST + pusherH + stroke * (0.5 + 0.5 * Math.sin(pushT)); }
  function mk(type, x, y) { var T = TYPES[type]; return { t: type, x: x, y: y, vx: 0, vy: 0, r: r * T.r, v: T.v, rot: Math.random() * 6, spin: 0, born: C.time }; }
  function seed() {
    coins = []; falling = []; var y = SF - 24 - r, row = 0;
    while (y > ST + stroke + pusherH - r && coins.length < 120) {
      var cnt = Math.floor((SR - SL - 2 * GUT - 4) / (r * 2.05)); var off = (row % 2) * r;
      for (var i = 0; i < cnt; i++) { var x = SL + GUT + 6 + r + i * r * 2.05 + off; if (x > SR - GUT - r) continue; var rn = Math.random(), t = rn < 0.08 ? 'silver' : 'coin'; coins.push(mk(t, x, y)); }
      y -= r * 1.8; row++;
    }
    var prizes = ['gem', 'ruby', 'gem', 'jackpot']; prizes.forEach(function (p, i) { var c = coins[Math.floor(Math.random() * coins.length * 0.8)]; if (c) { c.t = p; c.r = r * TYPES[p].r; c.v = TYPES[p].v; } });
  }
  function reset() {
    pushT = 0; seed(); var ex = C.save.extra; bal = Math.max(ex.bal == null ? 20 : ex.bal, 12); drops = 0; zeroT = 0; chute = 0; jackT = 0; since = 0; lastDelivered = C.time; adBusy = false;
    var d = today(); if (ex.dailyDay !== d) { ex.dailyDay = d; dailyQ = 10; dailyT = 0.6; C.toast('🎁 Daily free coin drop!'); C.persist(); } else dailyQ = 0;
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function drop(x, free) {
    if (C.state !== 'play') return false; if (C.time - lastDrop < 0.11) return false;
    if (!free) { if (bal <= 0) return false; bal--; }
    lastDrop = C.time; drops++; since++; tutorial = false;
    var type = 'coin'; if (Math.random() < 0.07) type = 'silver'; if (since >= 14 && Math.random() < 0.5) { type = Math.random() < 0.12 ? 'jackpot' : (Math.random() < 0.5 ? 'gem' : 'ruby'); since = 0; }
    var cx = Math.max(SL + r + 2, Math.min(SR - r - 2, x));
    falling.push({ t: type, x: cx, y: ST + 8, tt: 0 }); C.sfx('tap'); C.tone(900, 0.05, 'sine', 0.05, 500); C.haptic('light'); return true;
  }
  function land(f) {
    var c = mk(f.t, f.x, pfY() + 1 + r * TYPES[f.t].r); c.vy = 40; coins.push(c); C.noise(0.04, 0.16, 2400); C.tone(1500 + Math.random() * 300, 0.05, 'triangle', 0.07);
    C.burst(c.x, c.y, TYPES[f.t].col[0], 3, 80, 0.3, 2);
  }
  function collect(c) {
    var T = TYPES[c.t], x = Math.max(SL + 30, Math.min(SR - 30, c.x));
    C.hit(T.v * 10, x, SF - 10); bal += T.v; C.addCoins(T.v); chute = 1; lastDelivered = C.time; C.sfx('coin', Math.min(C.combo, 12));
    if (c.t === 'jackpot') { C.text(W / 2, H * 0.4, '💎 JACKPOT! +' + T.v + ' 💎', '#ffd84a', 38); jackT = 1.5; C.sfx('win'); C.sfx('boom'); C.shake(16, 0.6); C.haptic('heavy'); for (var i = 0; i < 60; i++) C.burst(W / 2, SF, 'hsl(' + (i * 29 % 360) + ',90%,60%)', 1, 520, 1.3, 4.5, 500); }
    else if (T.v >= 15) { C.text(x, SF - 40, '✨ +' + T.v + ' PRIZE!', '#9ff3ff', 28); C.sfx('win'); C.shake(8, 0.3); C.haptic('success'); C.burst(x, SF, T.col[0], 24, 340, 0.9, 4.5, 400); }
    else { C.burst(x, SF, T.col[0], 5, 150, 0.5, 3, 300); if (C.combo > 0 && C.combo % 4 === 0) C.haptic('medium'); }
    if (C.combo >= 5 && C.combo % 5 === 0) C.text(W / 2, SF - 90, 'x' + C.mult + ' COMBO!', '#ffd84a', 26);
  }
  function lose(c) { C.sfx('thud'); C.burst(c.x < W / 2 ? SL : SR, c.y, '#888', 3, 100, 0.4, 2); C.missCombo(); }
  function step(dt) {
    var i, j, a, b, n = coins.length;
    var pf = pfY(), pv = (pf - lastPF) / Math.max(dt, 1e-4); lastPF = pf;
    for (i = 0; i < n; i++) { a = coins[i]; a.x += a.vx * dt; a.y += a.vy * dt; var d = Math.exp(-5.5 * dt); a.vx *= d; a.vy *= d; a.rot += a.spin * dt; a.spin *= d; }
    for (var it = 0; it < 4; it++) {
      for (i = 0; i < n; i++) { a = coins[i]; if (a.gone) continue;
        // pusher face
        if (a.y - a.r < pf) { a.y = pf + a.r; if (pv > 0 && a.vy < pv) a.vy = pv * 0.95; }
        // side walls above gutter line
        if (a.y < GY) { if (a.x < SL + a.r) { a.x = SL + a.r; a.vx = Math.abs(a.vx) * 0.2; } if (a.x > SR - a.r) { a.x = SR - a.r; a.vx = -Math.abs(a.vx) * 0.2; } }
      }
      for (i = 0; i < n; i++) { a = coins[i]; if (a.gone) continue; for (j = i + 1; j < n; j++) { b = coins[j]; if (b.gone) continue;
        var dx = b.x - a.x; if (dx > a.r + b.r || dx < -(a.r + b.r)) continue; var dy = b.y - a.y, dd = dx * dx + dy * dy, rr = a.r + b.r; if (dd >= rr * rr || dd === 0) continue;
        var dist = Math.sqrt(dd), pen = rr - dist, nx = dx / dist, ny = dy / dist, wa = b.r * b.r, wb = a.r * a.r, ws = wa + wb;
        a.x -= nx * pen * wa / ws; a.y -= ny * pen * wa / ws; b.x += nx * pen * wb / ws; b.y += ny * pen * wb / ws;
        var rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { var imp = -rv * 0.55; a.vx -= nx * imp * wa / ws; a.vy -= ny * imp * wa / ws; b.vx += nx * imp * wb / ws; b.vy += ny * imp * wb / ws; a.spin += (Math.random() - .5) * 2; } } }
    }
    for (i = coins.length - 1; i >= 0; i--) { a = coins[i];
      if (a.y > SF + a.r * 0.2 && !a.gone) { // over the front lip
        a.gone = true; var inChute = a.x > SL + GUT && a.x < SR - GUT; if (inChute) collect(a); else lose(a); falling.push({ out: true, t: a.t, x: a.x, y: a.y, tt: 0, win: inChute, r: a.r, rot: a.rot }); coins.splice(i, 1); continue;
      }
      if (a.y >= GY && (a.x < SL + GUT - a.r * 0.3 || a.x > SR - GUT + a.r * 0.3) && !a.gone) { a.gone = true; lose(a); falling.push({ out: true, t: a.t, x: a.x, y: a.y, tt: 0, win: false, r: a.r, rot: a.rot, side: a.x < W / 2 ? -1 : 1 }); coins.splice(i, 1); }
    }
  }
  var lastPF = 0, saveT = 0;
  var G = {
    init: function () { for (var i = 0; i < 20; i++) bgDots.push({ x: Math.random(), y: Math.random(), s: 1 + Math.random() * 2 }); layout(); reset(); var ex = C.menuExtra(); if (ex) ex.innerHTML = '<div class="stats"><span>🪙 Balance <b>' + bal + '</b></span></div>'; },
    onLoad: function () { var ex = C.menuExtra(); if (ex) ex.innerHTML = '<div class="stats"><span>🪙 Balance <b>' + Math.max(12, C.save.extra.bal == null ? 20 : C.save.extra.bal) + '</b></span></div>'; },
    resize: function (w, h) { W = w; H = h; layout(); },
    start: function () { layout(); reset(); },
    revive: function () { bal += 25; zeroT = 0; adBusy = false; C.text(W / 2, H * 0.45, '+25 COINS!', '#ffd84a', 34); C.sfx('win'); C.persist(); },
    onDown: function (x, y) {
      if (bal <= 3 && x > W - 150 && y > H - 66 && !adBusy) { adBusy = true; TGB.showRewarded('refill').then(function (ok) { adBusy = false; if (ok) { bal += 25; C.text(W / 2, H * 0.45, '+25 COINS!', '#ffd84a', 34); C.sfx('win'); } else C.toast('Ad not available'); }); return; }
      aimX = x; drop(aimX);
    },
    onMove: function (x, y, id, down) { aimX = x; if (down && y < ST + stroke * 0.8) drop(x); },
    onKey: function (e) { if (e.key === 'ArrowLeft') aimX -= 24; else if (e.key === 'ArrowRight') aimX += 24; else if (e.key === ' ' || e.key === 'ArrowDown') drop(aimX); aimX = Math.max(SL + r, Math.min(SR - r, aimX)); },
    idle: function (dt) { if (C.state === 'menu') { pushT += dt * 1.2; } },
    update: function (dt) {
      pushT += dt * 1.6;
      if (dailyQ > 0) { dailyT -= dt; if (dailyT <= 0) { dailyT = 0.16; dailyQ--; drop(SL + r + Math.random() * (SR - SL - 2 * r), true); lastDrop = 0; } }
      for (var i = falling.length - 1; i >= 0; i--) { var f = falling[i]; f.tt += dt; if (f.out) { f.y += (150 + f.tt * 600) * dt; if (f.side) f.x += f.side * 120 * dt; if (f.tt > 0.5) falling.splice(i, 1); } else if (f.tt > 0.26) { land(f); falling.splice(i, 1); } }
      step(Math.min(dt, 0.033)); if (chute > 0) chute -= dt * 3; if (jackT > 0) jackT -= dt;
      if (coins.length > 190) coins.splice(0, coins.length - 190);
      // out of coins?
      var pending = falling.some(function (f) { return !f.out; }) || dailyQ > 0;
      if (bal <= 0 && !pending && C.time - lastDelivered > 2.2) { zeroT += dt; if (zeroT > 0.5) { C.save.extra.bal = 0; C.persist(); C.over(); } } else zeroT = 0;
      C.save.extra.bal = bal; saveT += dt; if (saveT > 8) { saveT = 0; C.persist(); }
    },
    draw: function (c, w, h, t) {
      var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a0f3e'); g.addColorStop(1, '#0d0a24'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      bgDots.forEach(function (d) { c.fillStyle = 'rgba(255,255,255,' + (0.1 + 0.15 * Math.abs(Math.sin(t + d.x * 9))) + ')'; c.beginPath(); c.arc(d.x * w, d.y * h, d.s, 0, 6.3); c.fill(); });
      var sw = SR - SL, i;
      // machine body
      var bg = c.createLinearGradient(SL, 0, SR, 0); bg.addColorStop(0, '#5a1f7a'); bg.addColorStop(0.5, '#8a35b0'); bg.addColorStop(1, '#5a1f7a'); c.fillStyle = bg; rr(c, SL - 12, ST - 36, sw + 24, SF - ST + 70, 18); c.fill();
      c.strokeStyle = '#ffd84a'; c.lineWidth = 3; c.stroke();
      // marquee lights
      for (i = 0; i < 14; i++) { var lx = SL + (i + .5) * sw / 14; c.fillStyle = Math.floor(t * 4 + i) % 2 ? '#fff2a8' : '#ff9a3c'; c.beginPath(); c.arc(lx, ST - 24, 4, 0, 6.3); c.fill(); }
      // shelf
      var sg = c.createLinearGradient(0, ST, 0, SF); sg.addColorStop(0, '#2b1745'); sg.addColorStop(1, '#4a2a72'); c.fillStyle = sg; c.fillRect(SL, ST, sw, SF - ST);
      c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 1; for (i = 1; i < 9; i++) { c.beginPath(); c.moveTo(SL, ST + i * (SF - ST) / 9); c.lineTo(SR, ST + i * (SF - ST) / 9); c.stroke(); }
      // gutters
      var gg = '#05030c'; c.fillStyle = gg; c.fillRect(SL, GY, GUT, SF - GY); c.fillRect(SR - GUT, GY, GUT, SF - GY);
      c.fillStyle = 'rgba(255,70,70,.5)'; c.font = '800 9px system-ui'; c.textAlign = 'center'; c.save(); c.translate(SL + GUT / 2, GY + 36); c.rotate(-Math.PI / 2); c.fillText('GUTTER', 0, 3); c.restore(); c.save(); c.translate(SR - GUT / 2, GY + 36); c.rotate(Math.PI / 2); c.fillText('GUTTER', 0, 3); c.restore();
      // chute
      var cg = c.createLinearGradient(0, SF, 0, SF + 60); cg.addColorStop(0, 'rgba(255,216,74,' + (0.25 + Math.max(0, chute) * 0.6) + ')'); cg.addColorStop(1, 'rgba(255,216,74,0)'); c.fillStyle = cg; c.fillRect(SL + GUT, SF, sw - 2 * GUT, 60);
      c.fillStyle = '#ffd84a'; c.fillRect(SL, SF - 3, sw, 5);
      c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '800 12px system-ui'; c.fillText('▼ PRIZE CHUTE ▼', w / 2, SF + 24);
      // coins
      coins.forEach(function (cn) { drawCoin(c, cn.x, cn.y, cn.r, cn.t, cn.rot, t, 1); });
      // pusher
      var pf = pfY(), pg = c.createLinearGradient(0, ST, 0, pf); pg.addColorStop(0, '#445'); pg.addColorStop(1, '#889'); c.fillStyle = pg; c.fillRect(SL, ST, sw, pf - ST - 10);
      c.fillStyle = '#c9d2e6'; rr(c, SL - 4, pf - pusherH, sw + 8, pusherH, 6); c.fill(); c.fillStyle = '#8791a8'; c.fillRect(SL - 4, pf - 7, sw + 8, 7); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(SL + 6, pf - pusherH + 4, sw - 12, 3);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(SL, pf, sw, 8);
      // falling
      falling.forEach(function (f) { if (f.out) { c.globalAlpha = Math.max(0, 1 - f.tt * 2); drawCoin(c, f.x, f.y, f.r * (1 - f.tt * 0.5), f.t, f.rot, t, 1); c.globalAlpha = 1; } else { var p = f.tt / 0.26, sc = 2.2 - 1.2 * p, yy = ST - 40 + (pf + r - ST + 40) * p * p; drawCoin(c, f.x, yy, r * TYPES[f.t].r * sc, f.t, t * 8, t, 1); } });
      // aim
      if (C.state === 'play') { c.strokeStyle = 'rgba(255,216,74,.5)'; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(aimX, ST - 30); c.lineTo(aimX, pf); c.stroke(); c.setLineDash([]); drawCoin(c, aimX, ST - 46 + Math.sin(t * 6) * 3, r * 1.1, 'coin', 0, t, 1);
        if (tutorial) { c.fillStyle = '#fff'; c.font = '900 20px system-ui'; c.textAlign = 'center'; c.fillText('TAP to drop coins ↓', w / 2, ST - 70); } }
      c.fillStyle = '#fff'; c.textAlign = 'left'; c.font = '900 22px system-ui'; c.fillText('🪙 ' + bal, SL, h - 24); c.font = '700 12px system-ui'; c.fillStyle = 'rgba(255,255,255,.6)'; c.fillText('1 coin per drop', SL + 80, h - 24);
      if (bal <= 3 && C.state === 'play') { var bx = w - 148, by = h - 60; c.fillStyle = 'rgba(255,100,60,.95)'; rr(c, bx, by, 140, 44, 22); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 14px system-ui'; c.fillText('🎬 +25 coins', bx + 70, by + 27); }
      if (jackT > 0) { c.fillStyle = 'rgba(255,216,74,' + jackT * 0.12 + ')'; c.fillRect(0, 0, w, h); }
    }
  };
  function drawCoin(c, x, y, rad, type, rot, t, a) {
    var T = TYPES[type], col = T.col; c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(2, 3, rad, rad * 0.95, 0, 0, 6.3); c.fill();
    if (type === 'gem' || type === 'ruby') {
      c.rotate(rot * 0.1); var g = c.createLinearGradient(-rad, -rad, rad, rad); g.addColorStop(0, col[0]); g.addColorStop(0.5, col[1]); g.addColorStop(1, col[2]); c.fillStyle = g; c.beginPath(); for (var k = 0; k < 6; k++) { var an = k * 1.0472; c.lineTo(Math.cos(an) * rad, Math.sin(an) * rad); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.stroke();
      c.beginPath(); for (k = 0; k < 6; k++) { an = k * 1.0472; c.moveTo(0, 0); c.lineTo(Math.cos(an) * rad, Math.sin(an) * rad); } c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke(); c.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * Math.sin(t * 5 + x)) + ')'; c.beginPath(); c.arc(-rad * 0.3, -rad * 0.35, rad * 0.14, 0, 6.3); c.fill();
    } else if (type === 'jackpot') {
      var gl = 0.5 + 0.5 * Math.sin(t * 6); c.shadowColor = '#ffd84a'; c.shadowBlur = 10 + 10 * gl; c.fillStyle = col[1]; c.beginPath(); for (k = 0; k < 10; k++) { var rr2 = k % 2 ? rad * 0.55 : rad, a2 = -1.5708 + k * 0.6283; c.lineTo(Math.cos(a2) * rr2, Math.sin(a2) * rr2); } c.closePath(); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#fff3a6'; c.lineWidth = 2; c.stroke(); c.fillStyle = col[2]; c.font = '900 ' + Math.round(rad * 0.7) + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 0, 1); c.textBaseline = 'alphabetic';
    } else {
      var g2 = c.createRadialGradient(-rad * 0.35, -rad * 0.35, 1, 0, 0, rad); g2.addColorStop(0, col[0]); g2.addColorStop(0.7, col[1]); g2.addColorStop(1, col[2]); c.fillStyle = g2; c.beginPath(); c.arc(0, 0, rad, 0, 6.3); c.fill(); c.strokeStyle = col[2]; c.lineWidth = 1.5; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, rad * 0.68, 0, 6.3); c.stroke(); c.save(); c.rotate(rot); c.fillStyle = col[2]; c.font = '900 ' + Math.round(rad * 0.9) + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(type === 'silver' ? '2' : '$', 0, 1); c.restore(); c.textBaseline = 'alphabetic';
    }
    c.restore();
  }
  function rr(c, x, y, w, h, rd) { c.beginPath(); c.moveTo(x + rd, y); c.arcTo(x + w, y, x + w, y + h, rd); c.arcTo(x + w, y + h, x, y + h, rd); c.arcTo(x, y + h, x, y, rd); c.arcTo(x, y, x + w, y, rd); c.closePath(); }
  C.dbg = function () { return { bal: bal, coins: coins.length, drops: drops, SL: SL, SR: SR, ST: ST, SF: SF }; };
  C.init({ slug: 'coin-drop-pusher', title: 'Coin Drop Pusher', tagline: 'Drop coins, push the pile, win gems & jackpots!', hint: 'Tap to drop · coins over the front lip win · gutters lose', accent: '#ffd84a', accent2: '#ff4fd8', defaultTarget: 150, comboWindow: 1.8, overTitle: 'OUT OF COINS!', reviveLabel: '🎬 Refill +25 coins (watch ad)' }, G);
})();
