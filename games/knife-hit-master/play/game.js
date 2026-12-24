(function () {
  'use strict';
  var C = window.Core, W = 400, H = 700, cx = 200, cy = 220, R = 80, Lk = 100, TAU = Math.PI * 2;
  var rot = 0, omega = 2, stuck = [], apples = [], flying = [], left = 0, total = 0, stage = 1, boss = false, pattern = 0, base = 1.5, t0 = 0;
  var clearing = 0, appear = 1, kick = 0, dead = null, cooldown = 0, banner = 0, dust = [];
  var SKINS = [
    { n: 'Steel', c1: '#8a5a2b', c2: '#e6e6e6', b: '#cfd8e6', p: 0 }, { n: 'Neon', c1: '#00c8d8', c2: '#ff2bd6', b: '#bffcff', p: 10 },
    { n: 'Gold', c1: '#ffd84a', c2: '#b8860b', b: '#fff0a8', p: 25 }, { n: 'Ruby', c1: '#ff2b4f', c2: '#ffd0d8', b: '#ffc0cc', p: 40 },
    { n: 'Toxic', c1: '#7dff3a', c2: '#1a5a00', b: '#c8ffa8', p: 60 }, { n: 'Galaxy', c1: '#7b5cff', c2: '#ff4fd8', b: '#d8c8ff', p: 90 }];
  function ex() { var e = C.save.extra; if (!e.owned) e.owned = [0]; if (e.skin == null) e.skin = 0; return e; }
  function skin() { return SKINS[ex().skin] || SKINS[0]; }
  function nrm(a) { a %= TAU; return a < 0 ? a + TAU : a; }
  function diff(a, b) { var d = Math.abs(nrm(a) - nrm(b)); return d > Math.PI ? TAU - d : d; }
  function drawKnife(c, L, sk) {
    var w = L * 0.075; c.save();
    var g = c.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, sk.b); g.addColorStop(1, '#8895aa');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(L * 0.12, -w); c.lineTo(L * 0.56, -w); c.lineTo(L * 0.56, w); c.lineTo(L * 0.12, w); c.closePath(); c.fill();
    c.fillStyle = sk.c2; c.fillRect(L * 0.56, -w * 1.5, L * 0.04, w * 3);
    var hg = c.createLinearGradient(0, -w, 0, w); hg.addColorStop(0, sk.c1); hg.addColorStop(1, '#000'); c.fillStyle = sk.c1; c.beginPath(); c.roundRect ? c.roundRect(L * 0.6, -w * 0.9, L * 0.4, w * 1.8, w * 0.7) : c.rect(L * 0.6, -w * 0.9, L * 0.4, w * 1.8); c.fill();
    c.fillStyle = sk.c2; c.fillRect(L * 0.68, -w * 0.9, L * 0.04, w * 1.8); c.fillRect(L * 0.8, -w * 0.9, L * 0.04, w * 1.8); c.restore();
  }
  function newStage() {
    boss = stage % 5 === 0; pattern = boss ? 4 : stage % 4; base = Math.min(3.2, 1.5 + stage * 0.08) * (boss ? 1.15 : 1);
    total = left = boss ? 9 : 5 + Math.min(5, Math.floor(stage / 2)); stuck = []; apples = []; flying = []; t0 = 0; clearing = 0; appear = 0; banner = 1.6;
    var nk = boss ? 4 : stage < 2 ? 0 : Math.min(6, 1 + Math.floor(stage / 1.5)), tries = 0, a;
    function free(a, min) { return stuck.concat(apples).every(function (o) { return diff(o.a, a) > min; }) && diff(a, Math.PI / 2 - rot) > 0.5; }
    while (stuck.length < nk && tries++ < 200) { a = Math.random() * TAU; if (free(a, 0.55)) stuck.push({ a: a }); }
    var na = stage === 1 ? 1 : Math.random() < 0.7 ? 1 + (Math.random() < 0.3 ? 1 : 0) : 0; tries = 0;
    while (apples.length < na && tries++ < 200) { a = Math.random() * TAU; if (free(a, 0.6)) apples.push({ a: a, got: false }); }
  }
  function omegaAt(t) {
    var s = (stage % 2 ? 1 : -1);
    switch (pattern) { case 0: return base * s; case 1: return base * 1.15 * -s; case 2: return base * 1.3 * Math.cos(t * 1.6); case 3: return base * (Math.sin(t * 2.2) > 0 ? 1.7 : 0.55) * s; default: return base * 1.4 * Math.sin(t * 1.4 + 1) + base * 0.5 * s; }
  }
  function fail(k) {
    dead = { x: cx, y: cy + R * 0.55 + Lk, vx: (Math.random() - 0.5) * 300, vy: -180, r: 0, vr: (Math.random() - 0.5) * 14 };
    C.missCombo(); C.sfx('hit'); C.burst(cx, cy + R, '#ffffff', 12, 250, 0.4, 3); C.over();
  }
  function renderSkins() {
    var el = C.menuExtra(); if (!el) return; var e = ex();
    el.innerHTML = '<div style="font-size:12px;opacity:.7;margin-top:4px">BLADES · tap to select / unlock with 🍎</div><div class="row">' +
      SKINS.map(function (s, i) { var own = e.owned.indexOf(i) >= 0; return '<button type="button" class="chip' + (e.skin === i ? ' sel' : '') + (own ? '' : ' lock') + '" data-skin="' + i + '" data-price="🍎' + s.p + '" style="background:linear-gradient(135deg,' + s.c1 + ',' + s.c2 + ')" title="' + s.n + '"></button>'; }).join('') + '</div>';
  }
  var G = {
    init: function () {
      for (var i = 0; i < 30; i++) dust.push({ x: Math.random(), y: Math.random(), s: Math.random() * 2 + 0.5, v: 0.005 + Math.random() * 0.02 });
      document.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('[data-skin]'); if (!b) return; var i = +b.dataset.skin, e = ex(), s = SKINS[i];
        if (e.owned.indexOf(i) < 0) { if (C.save.coins >= s.p) { C.save.coins -= s.p; e.owned.push(i); C.toast('Unlocked ' + s.n + ' blade!'); C.sfx('win'); } else { C.toast('Need ' + s.p + ' 🍎 (you have ' + C.save.coins + ')'); return; } }
        e.skin = i; C.persist(); renderSkins(); var mc = document.getElementById('m-coins'); if (mc) mc.textContent = C.save.coins;
      });
      stage = 1; newStage(); stuck = [{ a: 0.5 }, { a: 2.4 }, { a: 4.2 }]; appear = 1; renderSkins();
    },
    onLoad: function () { renderSkins(); },
    resize: function (w, h) { W = w; H = h; R = Math.max(50, Math.min(w * 0.27, h * 0.17, 130)); Lk = R * 1.25; cx = w / 2; cy = h * 0.3; },
    start: function () { stage = 1; dead = null; rot = 0; newStage(); },
    revive: function () {
      dead = null; flying = []; left += 2; total += 2; var b = Math.PI / 2 - rot;
      stuck = stuck.filter(function (k) { return diff(k.a, b) > 0.7; }); cooldown = 0.3;
    },
    onDown: function () {
      if (cooldown > 0 || left <= 0 || clearing > 0) return;
      left--; cooldown = 0.1; flying.push({ y: H * 0.84 }); C.sfx('whoosh'); C.haptic('light');
    },
    onKey: function (e) { if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') G.onDown(); },
    idle: function (dt) {
      if (C.state === 'menu') rot += 0.9 * dt;
      if (dead) { dead.vy += 1800 * dt; dead.x += dead.vx * dt; dead.y += dead.vy * dt; dead.r += dead.vr * dt; }
      kick = Math.max(0, kick - dt * 5); appear = Math.min(1, appear + dt * 2);
    },
    update: function (dt) {
      t0 += dt; cooldown -= dt; banner -= dt; kick = Math.max(0, kick - dt * 6); appear = Math.min(1, appear + dt * 2.5);
      if (dead) G.idle(dt);
      if (clearing > 0) { clearing -= dt; if (clearing <= 0) { stage++; newStage(); } return; }
      rot += omegaAt(t0) * dt;
      var v = 2300 * Math.max(0.7, H / 844);
      for (var i = flying.length - 1; i >= 0; i--) {
        var k = flying[i]; k.y -= v * dt;
        if (k.y - Lk <= cy + R * 0.55) {
          flying.splice(i, 1); var a = nrm(Math.PI / 2 - rot), md = Math.max(0.2, 15 / R * 1.1), col = stuck.some(function (s) { return diff(s.a, a) < md; });
          if (col) { fail(k); return; }
          stuck.push({ a: a }); kick = 1; C.sfx('thud'); C.haptic('medium'); C.hit(5, cx, cy + R + 10); C.burst(cx, cy + R, '#e0ac69', 8, 180, 0.4, 3, 400);
          apples.forEach(function (ap) { if (!ap.got && diff(ap.a, a) < 0.3) { ap.got = true; C.addCoins(1); C.hit(10, cx + 40, cy + R + 30); C.sfx('coin', 4); C.burst(cx, cy + R, '#ff3b3b', 18, 260, 0.6, 4, 500); C.text(cx - 40, cy + R + 36, '🍎 +1', '#ff8080', 20); } });
        }
      }
      if (left <= 0 && !flying.length) {
        clearing = 1.1; var pts = 10 * stage; C.add(pts, cx, cy); C.text(cx, cy - R - 20, boss ? 'BOSS DEFEATED!' : 'STAGE ' + stage + ' CLEAR', '#5dff9a', 28);
        var cl = ['#c68642', '#8d5524', '#e0ac69', '#5a3410']; for (var q = 0; q < 4; q++) C.burst(cx, cy, cl[q], 12, 520, 1.1, 7, 900);
        stuck.forEach(function (s) { C.burst(cx + Math.cos(s.a + rot) * R, cy + Math.sin(s.a + rot) * R, '#cfd8e6', 4, 300, 0.8, 3, 900); });
        C.shake(boss ? 22 : 12, 0.4); C.sfx('boom'); C.sfx('win'); C.haptic('success');
      }
    },
    draw: function (c, w, h, t) {
      var g = c.createRadialGradient(w / 2, h * 0.3, 20, w / 2, h * 0.4, h * 0.9); g.addColorStop(0, boss ? '#3a0a1a' : '#2a1646'); g.addColorStop(1, '#07071a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (var i = 0; i < dust.length; i++) { var d = dust[i]; d.y -= d.v / 60; if (d.y < 0) d.y = 1; c.fillStyle = 'rgba(255,200,150,.25)'; c.fillRect(d.x * w, d.y * h, d.s, d.s); }
      var sk = skin(), kx = (Math.random() - 0.5) * kick * 5, ky = kick * 8, sc = appear < 1 ? 0.3 + 0.7 * appear * appear * (3 - 2 * appear) : 1;
      if (!(clearing > 0)) {
        c.save(); c.translate(cx + kx, cy + ky); c.scale(sc, sc);
        c.shadowColor = boss ? '#ff2b4f' : '#ffb02e'; c.shadowBlur = boss ? 40 : 24;
        var wg = c.createRadialGradient(-R * 0.2, -R * 0.2, R * 0.1, 0, 0, R); wg.addColorStop(0, boss ? '#9a3a4a' : '#e8b074'); wg.addColorStop(1, boss ? '#4a1020' : '#a8672f');
        c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = wg; c.fill(); c.shadowBlur = 0;
        c.save(); c.rotate(rot); c.lineWidth = 2; c.strokeStyle = 'rgba(60,30,10,.35)';
        for (var r = 0.3; r < 1; r += 0.2) { c.beginPath(); c.arc(0, 0, R * r, 0, TAU); c.stroke(); }
        c.strokeStyle = 'rgba(60,30,10,.25)'; c.beginPath(); c.moveTo(-R, 0); c.lineTo(R, 0); c.moveTo(0, -R); c.lineTo(0, R); c.stroke(); c.restore();
        c.lineWidth = R * 0.09; c.strokeStyle = boss ? '#ff4f7a' : '#7a4416'; c.beginPath(); c.arc(0, 0, R * 0.96, 0, TAU); c.stroke();
        if (boss) { c.fillStyle = '#ffe14a'; c.beginPath(); c.moveTo(-R * 0.45, -R * 0.2); c.lineTo(-R * 0.1, -R * 0.08); c.lineTo(-R * 0.4, R * 0.05); c.closePath(); c.fill(); c.beginPath(); c.moveTo(R * 0.45, -R * 0.2); c.lineTo(R * 0.1, -R * 0.08); c.lineTo(R * 0.4, R * 0.05); c.closePath(); c.fill(); c.fillStyle = '#1a0008'; c.fillRect(-R * 0.3, R * 0.3, R * 0.6, R * 0.1); }
        else { c.fillStyle = '#7a4416'; c.beginPath(); c.arc(0, 0, R * 0.12, 0, TAU); c.fill(); }
        apples.forEach(function (ap) {
          if (ap.got) return; var a = ap.a + rot, ax = Math.cos(a) * R * 0.78, ay = Math.sin(a) * R * 0.78, ar = R * 0.17;
          c.save(); c.translate(ax, ay); c.rotate(a + Math.PI / 2); c.shadowColor = '#ff3b3b'; c.shadowBlur = 12; c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(0, 0, ar, 0, TAU); c.fill(); c.shadowBlur = 0;
          c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(-ar * 0.35, -ar * 0.35, ar * 0.25, 0, TAU); c.fill(); c.fillStyle = '#3ddc5a'; c.beginPath(); c.ellipse(ar * 0.2, -ar * 1.05, ar * 0.4, ar * 0.2, -0.6, 0, TAU); c.fill(); c.restore();
        });
        stuck.forEach(function (s) { c.save(); c.rotate(s.a + rot); c.translate(R * 0.5, 0); drawKnife(c, Lk, { c1: '#5a5a6a', c2: '#aaa', b: '#b8c2d4' }); c.restore(); });
        c.restore();
      }
      flying.forEach(function (k) { c.save(); c.translate(cx, k.y); c.rotate(-Math.PI / 2); c.scale(1, 1); c.translate(-Lk, 0); c.rotate(0); c.restore(); c.save(); c.translate(cx, k.y - Lk); c.rotate(Math.PI / 2); drawKnife(c, Lk, sk); c.restore(); });
      if (dead) { c.save(); c.translate(dead.x, dead.y); c.rotate(dead.r + Math.PI / 2); drawKnife(c, Lk, sk); c.restore(); }
      if (C.state === 'play' || C.state === 'over') {
        if (!flying.length && left > 0 && !dead) { c.save(); c.globalAlpha = clearing > 0 ? 0 : 1; c.translate(cx, H * 0.84 - Lk); c.rotate(Math.PI / 2); drawKnife(c, Lk, sk); c.restore(); }
        for (i = 0; i < total; i++) { c.save(); c.translate(26, h - 34 - i * 22); c.rotate(-Math.PI / 2 * 0 + Math.PI / 2 * 0); c.globalAlpha = i < left ? 1 : 0.2; c.fillStyle = i < left ? '#fff' : '#888'; c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 0); c.lineTo(0, 12); c.lineTo(-6, 0); c.closePath(); c.fill(); c.restore(); }
        c.textAlign = 'center'; c.font = '900 17px system-ui'; c.fillStyle = boss ? '#ff4f7a' : '#ffd84a'; c.fillText((boss ? 'BOSS · ' : '') + 'STAGE ' + stage, w / 2, Math.max(28, cy - R - 26));
        if (banner > 0 && boss) { c.globalAlpha = Math.min(1, banner); c.font = '900 34px system-ui'; c.fillStyle = '#ff2b4f'; c.strokeStyle = '#000'; c.lineWidth = 5; c.strokeText('BOSS FIGHT!', w / 2, h * 0.62); c.fillText('BOSS FIGHT!', w / 2, h * 0.62); c.globalAlpha = 1; }
      } else { c.fillStyle = 'rgba(255,255,255,.0)'; }
    }
  };
  C.init({ slug: 'knife-hit-master', title: 'Knife Hit Master', tagline: 'Throw knives into the spinning target. Dodge your own blades!', hint: 'Tap / Space to throw · collect 🍎 to unlock blades · boss every 5 stages', accent: '#ff9a3c', accent2: '#ff2b4f', defaultTarget: 60, overTitle: 'KNIFE CLASH!' }, G);
})();
