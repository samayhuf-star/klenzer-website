(function () {
  'use strict';
  var C = window.Core, W = 400, H = 700, AR = 1500, NB = 13, NP = 700, TAU = Math.PI * 2;
  var snakes = [], me = null, pellets = [], camX = 0, camY = 0, zoom = 1, hitSum = 0, peak = 10, kills = 0, aimX = 0, aimY = -1, boostPtr = -1, boostKey = false, respawnQ = [], ptrs = {};
  var NAMES = ['Viper', 'Blaze', 'Nova', 'Zed', 'Pixel', 'Ghost', 'Rex', 'Mamba', 'Luna', 'Turbo', 'Echo', 'Jinx', 'Bolt', 'Cobra', 'Fang', 'Orbit', 'Sly', 'Volt'];
  var SKINS = [{ n: 'Lime', c: ['#7dff3a', '#1ec84a'], p: 0 }, { n: 'Cyber', c: ['#00f0ff', '#2a5aff'], p: 12 }, { n: 'Magma', c: ['#ffb02e', '#ff2b4f'], p: 25 }, { n: 'Violet', c: ['#e060ff', '#7b3cff'], p: 40 },
    { n: 'Gold', c: ['#fff0a8', '#ffb02e'], p: 60 }, { n: 'Ghost', c: ['#ffffff', '#8fa6c8'], p: 80 }, { n: 'Rainbow', c: null, p: 120 }];
  function ex() { var e = C.save.extra; if (!e.owned) e.owned = [0]; if (e.skin == null) e.skin = 0; return e; }
  function mk(x, y, mass, isMe, name) {
    var s = { x: x, y: y, ang: Math.random() * TAU, want: 0, mass: mass, boost: false, alive: true, me: isMe, name: name, hue: Math.random() * 360, segs: [], thinkT: 0, bt: 0, dropT: 0, inv: 0, speed: 150, r: 10, sp: 7 };
    fit(s); for (var i = 0; i < s.n; i++) s.segs.push({ x: x - Math.cos(s.ang) * s.sp * i, y: y - Math.sin(s.ang) * s.sp * i }); return s;
  }
  function fit(s) { s.r = Math.min(26, 6 + Math.sqrt(s.mass) * 0.95); s.sp = Math.max(6, s.r * 0.62); s.n = Math.floor(8 + s.mass * 0.6); }
  function randPos(minD) { for (var i = 0; i < 20; i++) { var a = Math.random() * TAU, d = Math.sqrt(Math.random()) * (AR - 300), x = Math.cos(a) * d, y = Math.sin(a) * d; if (!me || !me.alive || Math.hypot(x - me.x, y - me.y) > (minD || 0)) return [x, y]; } return [0, 0]; }
  function pellet(x, y, v, hue) { return { x: x, y: y, v: v, c: 'hsl(' + (hue == null ? Math.random() * 360 : hue) + ',100%,62%)' }; }
  function fillPellets() { while (pellets.length < NP) { var a = Math.random() * TAU, d = Math.sqrt(Math.random()) * (AR - 40); pellets.push(pellet(Math.cos(a) * d, Math.sin(a) * d, 1)); } }
  function reset() {
    snakes = []; pellets = []; respawnQ = []; fillPellets(); hitSum = 0; peak = 10; kills = 0; C.score = 0;
    me = null; for (var i = 0; i < NB; i++) { var p = randPos(0); snakes.push(mk(p[0], p[1], 8 + Math.random() * 30, false, NAMES[i % NAMES.length])); }
  }
  function spawnMe(mass) { if (me) { me.alive = false; var oi = snakes.indexOf(me); if (oi >= 0) snakes.splice(oi, 1); } var p = randPos(400); me = mk(p[0], p[1], mass, true, 'YOU'); me.inv = 3; me.want = me.ang; snakes.push(me); aimX = Math.cos(me.ang); aimY = Math.sin(me.ang); camX = me.x; camY = me.y; }
  function kill(s, killer) {
    if (!s.alive) return; s.alive = false;
    for (var i = 0; i < s.segs.length; i += 2) { var q = s.segs[i]; if (pellets.length < 1300) pellets.push(pellet(q.x + (Math.random() - 0.5) * 14, q.y + (Math.random() - 0.5) * 14, 3, s.hue)); }
    var sx = (s.x - camX) * zoom + W / 2, sy = (s.y - camY) * zoom + H / 2; C.burst(sx, sy, 'hsl(' + s.hue + ',100%,60%)', 30, 320, 0.9, 5);
    if (s.me) { C.over(); return; }
    respawnQ.push(2 + Math.random() * 2);
    if (killer && killer.me) { kills++; var p = C.hit(50, sx, sy); hitSum += p; C.addCoins(1); C.sfx('boom'); C.haptic('heavy'); C.shake(8, 0.25); C.text(sx, sy - 28, 'ELIMINATED ' + s.name, '#ff8080', 16); }
    if (s.me === false) { var ix = snakes.indexOf(s); if (ix >= 0) snakes.splice(ix, 1); }
  }
  function turn(s, want, dt, rate) { var d = want - s.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); var m = rate * dt; s.ang += Math.max(-m, Math.min(m, d)); }
  function danger(b, a, near, L) {
    var best = 1e9;
    for (var k = 0; k < 2; k++) {
      var l = L * (k + 1) / 2, px = b.x + Math.cos(a) * l, py = b.y + Math.sin(a) * l;
      best = Math.min(best, AR - Math.hypot(px, py) - b.r - 20);
      for (var i = 0; i < near.length; i++) {
        var o = near[i], segs = o.segs, st = o === b ? 7 : 0;
        for (var j = st; j < segs.length; j += 2) { var dx = segs[j].x - px, dy = segs[j].y - py; if (Math.abs(dx) > 160 || Math.abs(dy) > 160) continue; var d = Math.sqrt(dx * dx + dy * dy) - o.r - b.r; if (d < best) best = d; }
      }
    }
    return best;
  }
  function think(b) {
    var near = [b], i, d2;
    for (i = 0; i < snakes.length; i++) { var o = snakes[i]; if (o !== b && o.alive && Math.abs(o.x - b.x) < 700 && Math.abs(o.y - b.y) < 700) near.push(o); }
    var want = null, bd = 380 * 380;
    for (i = 0; i < pellets.length; i++) { var p = pellets[i], dx = p.x - b.x, dy = p.y - b.y; d2 = dx * dx + dy * dy - p.v * p.v * 1500; if (d2 < bd) { bd = d2; want = Math.atan2(dy, dx); } }
    b.boost = false;
    for (i = 1; i < near.length; i++) { var o2 = near[i], dd = Math.hypot(o2.x - b.x, o2.y - b.y); if (dd < 420 && b.mass > o2.mass * 0.85 && (o2.me || Math.random() < 0.3)) { want = Math.atan2(o2.y + Math.sin(o2.ang) * 90 - b.y, o2.x + Math.cos(o2.ang) * 90 - b.x); if (b.mass > 25 && dd < 300 && Math.random() < 0.5) b.boost = true; break; } }
    if (want == null) want = b.ang + (Math.random() - 0.5) * 1.5;
    if (Math.hypot(b.x, b.y) > AR - 320) want = Math.atan2(-b.y, -b.x);
    var L = 100 + b.r * 3, offs = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.14], pick = want, bv = -1e9;
    for (i = 0; i < offs.length; i++) { var a = want + offs[i], v = danger(b, a, near, L); if (v > 26) { pick = a; bv = v; break; } if (v > bv) { bv = v; pick = a; } }
    if (bv < 26) b.boost = false;
    b.want = pick;
  }
  function step(s, dt) {
    if (!s.alive) return;
    if (s.inv > 0) s.inv -= dt;
    if (!s.me) { s.thinkT -= dt; if (s.thinkT <= 0) { think(s); s.thinkT = 0.1 + Math.random() * 0.08; } turn(s, s.want, dt, 3.6); }
    else { turn(s, Math.atan2(aimY, aimX), dt, 6); s.boost = boostPtr >= 0 || boostKey; }
    var boosting = s.boost && s.mass > 12;
    if (boosting) { s.mass -= 5 * dt; s.dropT -= dt; if (s.dropT <= 0) { s.dropT = 0.22; var t = s.segs[s.segs.length - 1]; if (pellets.length < 1300) pellets.push(pellet(t.x, t.y, 1, s.hue)); } }
    var sp = boosting ? 290 : 150; s.speed = sp;
    s.x += Math.cos(s.ang) * sp * dt; s.y += Math.sin(s.ang) * sp * dt; fit(s);
    var h = s.segs[0]; h.x = s.x; h.y = s.y;
    for (var i = 1; i < s.segs.length; i++) { var a = s.segs[i - 1], b = s.segs[i], dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy); if (d > s.sp) { b.x += dx * (d - s.sp) / d; b.y += dy * (d - s.sp) / d; } }
    while (s.segs.length < s.n) { var l = s.segs[s.segs.length - 1]; s.segs.push({ x: l.x, y: l.y }); }
    if (s.segs.length > s.n) s.segs.length = s.n;
    var rr = s.r + 14;
    for (i = pellets.length - 1; i >= 0; i--) {
      var p = pellets[i], px = p.x - s.x, py = p.y - s.y;
      if (px * px + py * py < rr * rr) { s.mass += p.v * 0.5; pellets[i] = pellets[pellets.length - 1]; pellets.pop(); if (s.me) { C.sfx('pop', Math.floor(Math.random() * 3)); } }
    }
  }
  function collide() {
    var dead = [];
    for (var i = 0; i < snakes.length; i++) {
      var s = snakes[i]; if (!s.alive || s.inv > 0) continue;
      if (Math.hypot(s.x, s.y) > AR - s.r * 0.5) { dead.push([s, null]); continue; }
      outer: for (var k = 0; k < snakes.length; k++) {
        var o = snakes[k]; if (o === s || !o.alive) continue;
        if (Math.abs(o.x - s.x) > o.segs.length * o.sp + 60 || Math.abs(o.y - s.y) > o.segs.length * o.sp + 60) continue;
        var lim = (s.r * 0.75 + o.r * 0.85); lim *= lim;
        for (var j = 0; j < o.segs.length; j++) { var dx = o.segs[j].x - s.x, dy = o.segs[j].y - s.y; if (dx * dx + dy * dy < lim) { dead.push([s, o]); break outer; } }
      }
    }
    dead.forEach(function (d) { kill(d[0], d[1]); });
  }
  function lb() {
    var l = snakes.filter(function (s) { return s.alive; }).map(function (s) { return { n: s.name, v: Math.floor(s.me ? C.score : s.mass * 10), me: s.me }; });
    l.sort(function (a, b) { return b.v - a.v; }); return l;
  }
  function renderSkins() {
    var el = C.menuExtra(); if (!el) return; var e = ex();
    el.innerHTML = '<div style="font-size:12px;opacity:.7;margin-top:4px">SKINS · earn 🪙 from eliminations</div><div class="row">' + SKINS.map(function (s, i) {
      var own = e.owned.indexOf(i) >= 0, bg = s.c ? 'linear-gradient(135deg,' + s.c[0] + ',' + s.c[1] + ')' : 'linear-gradient(135deg,#f33,#ff3,#3f3,#3cf,#a3f)';
      return '<button type="button" class="chip' + (e.skin === i ? ' sel' : '') + (own ? '' : ' lock') + '" data-skin="' + i + '" data-price="🪙' + s.p + '" style="background:' + bg + '" title="' + s.n + '"></button>';
    }).join('') + '</div>';
  }
  function bodyCol(s, i, n, t) {
    if (!s.me) return 'hsl(' + s.hue + ',90%,' + (62 - 14 * i / n) + '%)';
    var sk = SKINS[ex().skin] || SKINS[0]; if (!sk.c) return 'hsl(' + ((t * 120 + i * 9) % 360) + ',100%,60%)';
    return (i % 6 < 3) ? sk.c[0] : sk.c[1];
  }
  var G = {
    init: function () {
      reset(); renderSkins();
      document.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('[data-skin]'); if (!b) return; var i = +b.dataset.skin, e = ex(), s = SKINS[i];
        if (e.owned.indexOf(i) < 0) { if (C.save.coins >= s.p) { C.save.coins -= s.p; e.owned.push(i); C.toast('Unlocked ' + s.n + ' skin!'); C.sfx('win'); } else { C.toast('Need ' + s.p + ' 🪙 (you have ' + C.save.coins + ')'); return; } }
        e.skin = i; C.persist(); renderSkins(); var mc = document.getElementById('m-coins'); if (mc) mc.textContent = C.save.coins;
      });
    },
    onLoad: function () { renderSkins(); },
    resize: function (w, h) { W = w; H = h; },
    start: function () { reset(); spawnMe(10); boostPtr = -1; boostKey = false; ptrs = {}; },
    revive: function () { spawnMe(Math.max(10, peak * 0.6)); },
    onOver: function () { C.addCoins(Math.floor(C.score / 150)); boostPtr = -1; },
    bbtn: function () { return { x: W - 64, y: H - 84, r: 42 }; },
    onDown: function (x, y, id) {
      var b = G.bbtn(); ptrs[id] = 1;
      if (Math.hypot(x - b.x, y - b.y) < b.r + 14) { boostPtr = id; return; }
      G.aim(x, y);
    },
    aim: function (x, y) { var dx = x - W / 2, dy = y - H / 2; if (dx * dx + dy * dy > 16) { var l = Math.hypot(dx, dy); aimX = dx / l; aimY = dy / l; } },
    onMove: function (x, y, id, down) { if (id === boostPtr) return; if (down || !('ontouchstart' in window)) G.aim(x, y); },
    onUp: function (x, y, id) { if (id === boostPtr) boostPtr = -1; delete ptrs[id]; },
    onKey: function (e) {
      if (e.key === ' ' || e.key === 'Shift') boostKey = true;
      var k = e.key, d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] }[k]; if (d) { aimX = d[0]; aimY = d[1]; }
    },
    onKeyUp: function (e) { if (e.key === ' ' || e.key === 'Shift') boostKey = false; },
    world: function (dt) {
      for (var i = 0; i < snakes.length; i++) step(snakes[i], dt);
      collide();
      for (i = respawnQ.length - 1; i >= 0; i--) { respawnQ[i] -= dt; if (respawnQ[i] <= 0) { respawnQ.splice(i, 1); var p = randPos(500); snakes.push(mk(p[0], p[1], 8 + Math.random() * 30, false, NAMES[Math.floor(Math.random() * NAMES.length)])); } }
      for (i = 0; i < 8 && pellets.length < NP; i++) { var a = Math.random() * TAU, d = Math.sqrt(Math.random()) * (AR - 40); pellets.push(pellet(Math.cos(a) * d, Math.sin(a) * d, 1)); }
    },
    idle: function (dt) {
      G.world(dt); var f = (me && me.alive) ? me : snakes.filter(function (s) { return s.alive; })[0];
      if (C.state === 'over' && me) f = { x: camX, y: camY, mass: peak };
      if (f) { camX += (f.x - camX) * Math.min(1, 3 * dt); camY += (f.y - camY) * Math.min(1, 3 * dt); }
    },
    update: function (dt) {
      G.world(dt); if (!me || !me.alive) return;
      if (me.mass > peak) peak = me.mass; C.score = Math.floor(peak * 10) + hitSum;
      camX += (me.x - camX) * Math.min(1, 8 * dt); camY += (me.y - camY) * Math.min(1, 8 * dt);
      var tz = Math.max(0.75, Math.min(1.25, Math.min(W, H) / 620)) * (1 - Math.min(0.3, me.mass / 900)); zoom += (tz - zoom) * Math.min(1, 2 * dt);
      if (me.boost && me.mass > 12 && Math.random() < 0.5) C.burst((me.x - camX) * zoom + W / 2 - Math.cos(me.ang) * 20, (me.y - camY) * zoom + H / 2 - Math.sin(me.ang) * 20, '#ffd84a', 1, 80, 0.4, 3);
    },
    draw: function (c, w, h, t) {
      if (!zoom || C.state === 'menu') zoom = Math.max(0.75, Math.min(1.25, Math.min(w, h) / 620));
      c.fillStyle = '#05040f'; c.fillRect(0, 0, w, h);
      c.save(); c.translate(w / 2, h / 2); c.scale(zoom, zoom); c.translate(-camX, -camY);
      var vw = w / zoom / 2 + 40, vh = h / zoom / 2 + 40, x0 = camX - vw, x1 = camX + vw, y0 = camY - vh, y1 = camY + vh;
      c.beginPath(); c.arc(0, 0, AR, 0, TAU); c.fillStyle = '#0a0a24'; c.fill();
      c.save(); c.clip(); c.strokeStyle = 'rgba(120,120,255,.1)'; c.lineWidth = 1.5; c.beginPath();
      for (var gx = Math.floor(x0 / 100) * 100; gx < x1; gx += 100) { c.moveTo(gx, y0); c.lineTo(gx, y1); }
      for (var gy = Math.floor(y0 / 100) * 100; gy < y1; gy += 100) { c.moveTo(x0, gy); c.lineTo(x1, gy); }
      c.stroke(); c.restore();
      c.beginPath(); c.arc(0, 0, AR + 7, 0, TAU); c.lineWidth = 60; c.strokeStyle = 'rgba(255,43,79,.12)'; c.stroke(); c.lineWidth = 30; c.strokeStyle = 'rgba(255,43,79,.25)'; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#ff2b4f'; c.stroke();
      var i, s, p, pulse = 1 + Math.sin(t * 5) * 0.15;
      for (i = 0; i < pellets.length; i++) { p = pellets[i]; if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue; var pr = (p.v > 1 ? 7 : 4.2) * pulse; c.globalAlpha = 0.3; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, pr * 2, 0, TAU); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(p.x, p.y, pr, 0, TAU); c.fill(); }
      for (i = 0; i < snakes.length; i++) {
        s = snakes[i]; if (!s.alive) continue;
        if (s.x < x0 - 600 || s.x > x1 + 600 || s.y < y0 - 600 || s.y > y1 + 600) continue;
        if (s.me && s.inv > 0 && Math.floor(t * 12) % 2) c.globalAlpha = 0.45;
        var n = s.segs.length;
        for (var j = n - 1; j >= 0; j--) {
          var q = s.segs[j]; if (q.x < x0 || q.x > x1 || q.y < y0 || q.y > y1) continue;
          c.fillStyle = bodyCol(s, j, n, t); c.beginPath(); c.arc(q.x, q.y, s.r * (j === 0 ? 1.08 : 0.9 + 0.1 * (1 - j / n)), 0, TAU); c.fill();
        }
        if (s.boost && s.mass > 12) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.35; c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(s.x, s.y, s.r * 1.9, 0, TAU); c.fill(); c.restore(); }
        var ex1 = Math.cos(s.ang + 0.6) * s.r * 0.55, ey1 = Math.sin(s.ang + 0.6) * s.r * 0.55, ex2 = Math.cos(s.ang - 0.6) * s.r * 0.55, ey2 = Math.sin(s.ang - 0.6) * s.r * 0.55;
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s.x + ex1, s.y + ey1, s.r * 0.3, 0, TAU); c.arc(s.x + ex2, s.y + ey2, s.r * 0.3, 0, TAU); c.fill();
        c.fillStyle = '#111'; c.beginPath(); c.arc(s.x + ex1 + Math.cos(s.ang) * 2, s.y + ey1 + Math.sin(s.ang) * 2, s.r * 0.15, 0, TAU); c.arc(s.x + ex2 + Math.cos(s.ang) * 2, s.y + ey2 + Math.sin(s.ang) * 2, s.r * 0.15, 0, TAU); c.fill();
        c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '700 ' + Math.max(11, s.r * 0.9) + 'px system-ui'; c.textAlign = 'center'; c.fillText(s.name, s.x, s.y - s.r - 8);
      }
      c.restore();
      if (C.state === 'play' || C.state === 'over') {
        var l = lb(), bx = w - 150, by = 62; c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(bx - 6, by - 16, 148, Math.min(l.length, 5) * 17 + 24);
        c.font = '800 11px system-ui'; c.textAlign = 'left'; c.fillStyle = '#9fe8ff'; c.fillText('LEADERBOARD', bx, by - 4);
        var rank = -1; l.forEach(function (r, k) { if (r.me) rank = k; });
        for (i = 0; i < Math.min(5, l.length); i++) { c.fillStyle = l[i].me ? '#ffd84a' : '#fff'; c.font = (l[i].me ? '800 ' : '600 ') + '12px system-ui'; c.textAlign = 'left'; c.fillText((i + 1) + '. ' + l[i].n, bx, by + 14 + i * 17); c.textAlign = 'right'; c.fillText(l[i].v, bx + 136, by + 14 + i * 17); }
        if (rank >= 5) { c.fillStyle = '#ffd84a'; c.textAlign = 'left'; c.fillText('#' + (rank + 1) + ' YOU', bx, by + 14 + 5 * 17); }
        var b = G.bbtn(), on = boostPtr >= 0 || boostKey; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = on ? 'rgba(255,216,74,.5)' : 'rgba(255,255,255,.12)'; c.fill(); c.lineWidth = 3; c.strokeStyle = on ? '#ffd84a' : 'rgba(255,255,255,.5)'; c.stroke();
        c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '900 14px system-ui'; c.fillText('⚡ BOOST', b.x, b.y + 5);
        if (kills) { c.textAlign = 'left'; c.fillStyle = '#ff8080'; c.font = '800 13px system-ui'; c.fillText('☠ ' + kills + ' kills', 14, 112); }
      }
    }
  };
  C.init({ slug: 'snake-arena-rush', title: 'Snake.io Arena Rush', tagline: 'Out-eat and out-smart the bots. Cut them off and eat their mass!', hint: 'Move your pointer/finger to steer · hold ⚡ BOOST (or Space) to sprint', accent: '#7dff3a', accent2: '#00f0ff', defaultTarget: 300, comboWindow: 7, overTitle: 'WIPED OUT!' }, G);
})();
