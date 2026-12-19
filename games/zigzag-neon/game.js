(function () {
  'use strict';
  var C = window.Core, W = 800, H = 600, S = 1, hw = 36;
  var corners, gems, trail, si, pd, px, dir, camX, passed, tier, speed, invuln, fell, fallV, fallS, stars = [];
  var HUES = [185, 300, 50, 140, 20, 260];
  function hue() { return HUES[tier % HUES.length]; }
  function col(l, a) { return 'hsla(' + hue() + ',100%,' + (l || 60) + '%,' + (a == null ? 1 : a) + ')'; }
  function slopeOf(i) { return corners[i + 1].x > corners[i].x ? 1 : -1; }
  function cxAt() { var c = corners[si]; return c.x + slopeOf(si) * (pd - c.d); }
  function addCorner() {
    var l = corners[corners.length - 1], pr = corners.length > 1 ? (l.x > corners[corners.length - 2].x ? 1 : -1) : -1;
    var sl = -pr, room = sl > 0 ? 230 - l.x : l.x + 230, len = 140 + Math.random() * (Math.min(room, 320) - 140 + 1);
    len = Math.max(140, Math.min(len, Math.max(140, room)));
    var nx = l.x + sl * len, nd = l.d + len;
    corners.push({ d: nd, x: nx });
    if (Math.random() < 0.75) {
      var mid = l.d + len * (0.35 + Math.random() * 0.3), off = Math.random() < 0.5 ? 0 : (Math.random() < 0.5 ? -1 : 1) * hw * 0.5;
      gems.push({ d: mid, x: l.x + sl * (mid - l.d) + off, got: false });
    }
  }
  function ensure() { while (corners[corners.length - 1].d < pd + H / S + 500) addCorner(); }
  function reset() {
    corners = [{ d: -400, x: -400 }, { d: 300, x: 300 }]; gems = []; trail = []; si = 0; pd = 0; px = 0; dir = 1; camX = 0; passed = 0; tier = 0; speed = 230;
    invuln = 0; fell = false; fallV = 0; fallS = 1; ensure();
  }
  var G = {
    init: function () { for (var i = 0; i < 70; i++) stars.push({ x: Math.random(), y: Math.random(), z: 0.2 + Math.random() * 0.8 }); reset(); },
    resize: function (w, h) { W = w; H = h; S = Math.max(0.85, Math.min(1.5, Math.min(w, h * 0.62) / 380)); },
    start: function () { reset(); },
    revive: function () { fell = false; fallS = 1; px = cxAt(); dir = slopeOf(si); invuln = 1.6; trail.length = 0; },
    onDown: function () {
      if (fell) return;
      dir = -dir; C.sfx('tap'); C.haptic('light');
      var best = 1e9, c; for (var i = Math.max(0, si - 1); i < corners.length && i < si + 3; i++) best = Math.min(best, Math.abs(corners[i].d - pd));
      var sx = W / 2 + (px - camX) * S, sy = H * 0.72;
      if (best < 16) { C.hit(2, sx, sy - 40); C.text(sx, sy - 68, 'PERFECT', '#5dff9a', 18); C.burst(sx, sy, col(70), 12, 200, 0.5, 3); }
      else if (best > 40) C.missCombo();
    },
    onKey: function (e) { if (e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Enter') G.onDown(); },
    idle: function (dt) { if (C.state === 'menu') G.update(dt, true); else if (fell) fallAnim(dt); },
    update: function (dt, auto) {
      if (fell) { fallAnim(dt); return; }
      var v = speed; pd += v * dt; px += dir * v * dt;
      while (corners[si + 1].d <= pd) {
        si++; if (!auto) {
          passed++; C.add(1);
          var t = Math.floor(passed / 12);
          if (t > tier) { tier = t; speed = Math.min(470, 230 + tier * 32); C.sfx('win'); C.haptic('medium'); C.text(W / 2, H * 0.35, 'SPEED UP!', col(70), 34); C.shake(6, 0.25); }
        }
      }
      ensure(); while (si > 6) { corners.shift(); si--; } gems = gems.filter(function (g) { return g.d > pd - 300; });
      var c = cxAt(); if (auto) { px = c; dir = slopeOf(si); }
      var e = px - c; if (invuln > 0) invuln -= dt;
      var sx = W / 2 + (px - camX) * S, sy = H * 0.72;
      if (!auto && invuln <= 0 && Math.abs(e) > hw) { fell = true; fallV = 0; fallS = 1; C.burst(sx, sy, col(60), 26, 300, 0.8, 4); C.over(); return; }
      for (var i = 0; i < gems.length; i++) { var g = gems[i]; if (!g.got && Math.abs(g.d - pd) < 22 && Math.abs(g.x - px) < 22) { g.got = true; if (!auto) { C.hit(3, sx, sy - 30); C.addCoins(1); C.sfx('coin', C.combo); C.burst(sx, sy, '#ffd84a', 14, 220, 0.5, 3); } } }
      trail.push({ x: px, d: pd }); if (trail.length > 34) trail.shift();
      camX += (px - camX) * Math.min(1, 5 * dt);
    },
    draw: function (c, w, h, t) {
      var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#05051a'); g.addColorStop(1, 'hsl(' + hue() + ',60%,12%)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) { var s = stars[i], y = ((s.y * h + pd * s.z * 0.4 * S) % h); c.fillStyle = 'rgba(255,255,255,' + (0.2 + s.z * 0.5) + ')'; c.fillRect(s.x * w, y, 1.5 * s.z + 0.5, 1.5 * s.z + 0.5); }
      var gy = (pd * S) % 80; c.strokeStyle = col(50, 0.1); c.lineWidth = 1; c.beginPath();
      for (var y2 = gy; y2 < h; y2 += 80) { c.moveTo(0, y2); c.lineTo(w, y2); } c.stroke();
      var py = H * 0.72, ox = w / 2 - camX * S;
      function P(x, d) { return [ox + x * S, py - (d - pd) * S]; }
      var path = new Path2D(), started = false;
      for (i = 0; i < corners.length; i++) {
        var q = P(corners[i].x, corners[i].d);
        if (i > 0 && corners[i - 1].d > pd + h / S + 100) break;
        if (!started) { path.moveTo(q[0], q[1]); started = true; } else path.lineTo(q[0], q[1]);
      }
      c.lineJoin = 'round'; c.lineCap = 'round';
      c.save(); c.shadowColor = col(60); c.shadowBlur = 26; c.strokeStyle = col(60, 0.9); c.lineWidth = (2 * hw + 7) * S; c.stroke(path); c.restore();
      c.strokeStyle = '#0a0a24'; c.lineWidth = 2 * hw * S; c.stroke(path);
      c.save(); c.setLineDash([10, 14]); c.strokeStyle = col(70, 0.35); c.lineWidth = 2; c.stroke(path); c.restore();
      for (i = 0; i < gems.length; i++) {
        var gm = gems[i]; if (gm.got) continue; var q2 = P(gm.x, gm.d); if (q2[1] < -20 || q2[1] > h + 20) continue;
        var pulse = 1 + Math.sin(t * 6 + i) * 0.12, r = 9 * S * pulse;
        c.save(); c.translate(q2[0], q2[1]); c.rotate(Math.PI / 4); c.shadowColor = '#ffd84a'; c.shadowBlur = 16; c.fillStyle = '#ffd84a'; c.fillRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4); c.fillStyle = '#fff6b0'; c.fillRect(-r * 0.3, -r * 0.3, r * 0.6, r * 0.6); c.restore();
      }
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (i = 1; i < trail.length; i++) { var a = trail[i - 1], b = trail[i], pa = P(a.x, a.d), pb = P(b.x, b.d), f = i / trail.length; c.strokeStyle = col(60, f * 0.8); c.lineWidth = (2 + f * 9) * S; c.beginPath(); c.moveTo(pa[0], pa[1]); c.lineTo(pb[0], pb[1]); c.stroke(); }
      c.restore();
      var bp = P(px, pd), br = 10 * S * fallS; if (fell) bp[1] += fallV;
      if (invuln > 0 && Math.floor(t * 14) % 2) c.globalAlpha = 0.4;
      var rg = c.createRadialGradient(bp[0], bp[1], 0, bp[0], bp[1], br * 2.4); rg.addColorStop(0, '#fff'); rg.addColorStop(0.35, col(70)); rg.addColorStop(1, col(60, 0));
      c.fillStyle = rg; c.beginPath(); c.arc(bp[0], bp[1], br * 2.4, 0, 6.3); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(bp[0], bp[1], br * 0.7, 0, 6.3); c.fill(); c.globalAlpha = 1;
      if (C.state === 'play') { c.fillStyle = 'rgba(255,255,255,.55)'; c.font = '700 13px system-ui'; c.textAlign = 'center'; c.fillText('TIER ' + (tier + 1), w / 2, h - 22); }
    }
  };
  function fallAnim(dt) { fallV += 500 * dt; fallS = Math.max(0.2, fallS - dt); }
  C.init({ slug: 'zigzag-neon', title: 'ZigZag Neon', tagline: 'Tap to turn. Ride the neon track, grab gems, never fall off.', hint: 'Tap / Space to switch direction · tap on the corners for PERFECT combos', accent: '#00f0ff', accent2: '#ff2bd6', defaultTarget: 25 }, G);
})();
