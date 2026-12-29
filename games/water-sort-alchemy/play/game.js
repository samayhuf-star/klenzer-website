(function () {
  'use strict';
  var C = window.Core, W = 400, H = 700, tw = 50, th = 200, pos = [];
  var COLS = ['#ff4f6d', '#ff9a3c', '#ffe14a', '#46e86a', '#2ee6d6', '#3d9bff', '#7b5cff', '#e05cff', '#ff7ac8', '#b07a4a', '#e8f0ff', '#90a0b8'];
  var tubes = [], lift = [], done = [], sel = -1, anim = null, undo = [], undoFree = 1, hint = null, hintT = 0, level = 1, timeLeft = 60, timeMax = 60, clearing = 0, bubbles = [], over = false;
  function top(t) { return t[t.length - 1]; }
  function topCount(t) { var n = 0, c = top(t); for (var i = t.length - 1; i >= 0 && t[i] === c; i--) n++; return n; }
  function complete(t) { return t.length === 4 && t.every(function (x) { return x === t[0]; }); }
  function uniform(t) { return t.length > 0 && t.every(function (x) { return x === t[0]; }); }
  function canPour(f, t) {
    if (f === t) return false; var a = tubes[f], b = tubes[t];
    if (!a.length || b.length >= 4 || complete(a)) return false;
    if (!b.length) return !uniform(a);
    return top(a) === top(b);
  }
  function anyMove() { for (var i = 0; i < tubes.length; i++) for (var j = 0; j < tubes.length; j++) if (canPour(i, j)) return true; return false; }
  function genLevel() {
    var nc = Math.min(3 + Math.floor((level - 1) / 2), 10), units = [];
    for (var c = 0; c < nc; c++) for (var k = 0; k < 4; k++) units.push(c);
    var tries = 0;
    do { units.sort(function () { return Math.random() - 0.5; }); tubes = []; for (var i = 0; i < nc; i++) tubes.push(units.slice(i * 4, i * 4 + 4)); tries++; } while (tubes.some(uniform) && tries < 50);
    tubes.push([], []); timeMax = timeLeft = 25 + nc * 10; sel = -1; anim = null; undo = []; undoFree = 1; hint = null; clearing = 0;
    lift = tubes.map(function () { return 0; }); done = tubes.map(function () { return false; }); layout();
  }
  function layout() {
    var n = tubes.length, rows = n <= 5 ? 1 : n <= 10 ? 2 : 3, per = Math.ceil(n / rows), topY = 150, botY = H - 120, rowH = (botY - topY) / rows;
    var availW = W * 0.94; tw = Math.max(26, Math.min(66, availW / (per * 1.4))); th = Math.min(rowH * 0.8, tw * 4.4);
    pos = []; for (var i = 0; i < n; i++) { var r = Math.floor(i / per), col = i % per, inRow = r === rows - 1 ? n - per * (rows - 1) : per, sp = availW / per, x0 = W / 2 - sp * inRow / 2; pos.push({ x: x0 + sp * (col + 0.5), y: topY + rowH * r + (rowH - th) * 0.6 }); }
  }
  function snap() { return tubes.map(function (t) { return t.slice(); }); }
  function doPour(f, t) {
    undo.push(snap()); var a = tubes[f], b = tubes[t], col = top(a), n = Math.min(topCount(a), 4 - b.length);
    for (var i = 0; i < n; i++) { a.pop(); b.push(col); }
    anim = { f: f, t: t, col: col, n: n, p: 0, done: false }; sel = -1; hint = null; C.sfx('pour', col); C.haptic('light');
  }
  function afterPour() {
    var a = anim; anim = null; var tb = tubes[a.t], p = pos[a.t];
    C.hit(10, p[0] || pos[a.t].x, pos[a.t].y - 10);
    if (complete(tb) && !done[a.t]) {
      done[a.t] = true; C.hit(50, pos[a.t].x, pos[a.t].y - 30); C.sfx('win'); C.haptic('success'); C.burst(pos[a.t].x, pos[a.t].y + th * 0.4, COLS[tb[0]], 30, 260, 0.9, 4, -60); C.shake(4, 0.2);
    }
    if (tubes.every(function (t) { return !t.length || complete(t); })) {
      clearing = 1.6; var bonus = 100 * level + Math.floor(timeLeft) * 5; C.add(bonus, W / 2, 130); C.text(W / 2, H * 0.45, 'LEVEL ' + level + ' COMPLETE!', '#5dff9a', 30); C.sfx('win'); C.haptic('success');
      pos.forEach(function (q, i) { if (tubes[i].length) C.burst(q.x, q.y + th * 0.4, COLS[tubes[i][0]], 20, 320, 1, 4, 100); }); C.shake(8, 0.3); return;
    }
    if (!anyMove()) { if (undo.length) C.toast('No moves left! Use Undo ↩'); else C.over(); }
  }
  function findHint() {
    var best = null, bs = -1;
    for (var i = 0; i < tubes.length; i++) for (var j = 0; j < tubes.length; j++) if (canPour(i, j)) {
      var s = tubes[j].length ? 2 + (tubes[j].length + topCount(tubes[i]) >= 4 ? 2 : 0) : 1; if (s > bs) { bs = s; best = { f: i, t: j }; }
    }
    return best;
  }
  function btn(k) { return { x: W / 2 + (k ? 1 : -1) * Math.min(90, W * 0.22), y: H - 58, r: 30 }; }
  function tubeAt(x, y) { for (var i = 0; i < pos.length; i++) { var p = pos[i]; if (Math.abs(x - p.x) < tw * 0.75 && y > p.y - tw * 0.8 && y < p.y + th + 10) return i; } return -1; }
  function tubePath(c) { c.beginPath(); c.moveTo(-tw / 2, 0); c.lineTo(-tw / 2, th - tw / 2); c.arc(0, th - tw / 2, tw / 2, Math.PI, 0, true); c.lineTo(tw / 2, 0); }
  function drawTube(c, i, x, y, rot, fr, t) {
    var tb = tubes[i], uh = th * 0.94 / 4, isDone = done[i];
    c.save(); c.translate(x, y); if (rot) c.rotate(rot);
    if (isDone) { c.shadowColor = COLS[tb[0]]; c.shadowBlur = 24; }
    tubePath(c); c.fillStyle = 'rgba(200,230,255,.08)'; c.fill(); c.shadowBlur = 0;
    c.save(); tubePath(c); c.clip();
    var yb = th - 2;
    for (var k = 0; k < tb.length; k++) {
      var f = 1; if (fr) { if (fr.i === i) { if (fr.sub && k >= tb.length - fr.n) f = 1 - fr.f; else if (!fr.sub && k >= tb.length - fr.n) f = fr.f; } }
      var h = uh * f, g = c.createLinearGradient(-tw / 2, 0, tw / 2, 0); g.addColorStop(0, COLS[tb[k]]); g.addColorStop(0.5, '#ffffff55'); g.addColorStop(0.55, COLS[tb[k]]); g.addColorStop(1, COLS[tb[k]]);
      c.fillStyle = COLS[tb[k]]; c.fillRect(-tw / 2, yb - h, tw, h + 1); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-tw * 0.32, yb - h, tw * 0.14, h);
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-tw / 2, yb - 1.5, tw, 1.5); yb -= h;
    }
    if (isDone) { for (k = 0; k < 4; k++) { var bx = Math.sin(t * 2 + k * 7 + i) * tw * 0.25, by = th - ((t * 40 + k * 55 + i * 13) % (th * 0.9)); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(bx, by, 2.2, 0, 6.3); c.fill(); } }
    c.restore();
    tubePath(c); c.lineWidth = 3; c.strokeStyle = hint && (hint.f === i || hint.t === i) ? '#ffd84a' : 'rgba(255,255,255,.55)'; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-tw * 0.3, tw * 0.3); c.lineTo(-tw * 0.3, th - tw * 0.7); c.stroke();
    if (isDone) { c.fillStyle = '#b07a4a'; c.fillRect(-tw * 0.36, -tw * 0.22, tw * 0.72, tw * 0.3); c.fillStyle = '#d4a06a'; c.fillRect(-tw * 0.36, -tw * 0.22, tw * 0.72, tw * 0.08); }
    c.restore();
  }
  var G = {
    init: function () { for (var i = 0; i < 28; i++) bubbles.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 4, v: 0.02 + Math.random() * 0.05 }); genLevel(); },
    resize: function (w, h) { W = w; H = h; layout(); },
    start: function () { level = 1; over = false; genLevel(); },
    revive: function () { timeLeft += 30; if (tubes.length < 12) { tubes.push([]); lift.push(0); done.push(false); layout(); } hint = null; C.shake(5, 0.2); },
    onKey: function () {},
    onDown: function (x, y) {
      if (clearing > 0) return;
      for (var k = 0; k < 2; k++) { var b = btn(k); if (Math.hypot(x - b.x, y - b.y) < b.r + 8) { G.button(k); return; } }
      if (anim) return; var i = tubeAt(x, y); if (i < 0) { sel = -1; return; }
      if (sel < 0) { if (tubes[i].length && !complete(tubes[i])) { sel = i; C.sfx('tap'); } else C.sfx('thud'); }
      else if (sel === i) { sel = -1; C.sfx('tap'); }
      else if (canPour(sel, i)) doPour(sel, i);
      else { C.sfx('thud'); sel = tubes[i].length && !complete(tubes[i]) ? i : -1; }
    },
    button: function (k) {
      if (anim) return;
      if (k === 0) {
        if (!undo.length) { C.toast('Nothing to undo'); return; }
        var apply = function () { tubes = undo.pop(); done = tubes.map(complete); sel = -1; hint = null; C.sfx('whoosh'); };
        if (undoFree > 0) { undoFree--; apply(); } else TGFB.showRewarded('undo').then(function (ok) { if (ok && undo.length && C.state === 'play') apply(); else if (!ok) C.toast('Ad not available'); });
      } else TGFB.showRewarded('hint').then(function (ok) { if (!ok || C.state !== 'play') { if (!ok) C.toast('Ad not available'); return; } hint = findHint(); hintT = 5; if (!hint) C.toast('No moves — try Undo'); else C.sfx('win'); });
    },
    idle: function () {},
    update: function (dt) {
      for (var i = 0; i < lift.length; i++) lift[i] += ((sel === i ? tw * 0.45 : 0) - lift[i]) * Math.min(1, 14 * dt);
      if (hint) { hintT -= dt; if (hintT <= 0) hint = null; }
      if (clearing > 0) { clearing -= dt; if (clearing <= 0) { level++; genLevel(); } return; }
      if (anim) { anim.p += dt / 0.8; if (anim.p >= 1) afterPour(); }
      else { timeLeft -= dt; if (timeLeft <= 0) { timeLeft = 0; C.over(); } }
    },
    draw: function (c, w, h, t) {
      var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d1b3d'); g.addColorStop(1, '#2b0d4a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      var rg = c.createRadialGradient(w / 2, h * 0.5, 10, w / 2, h * 0.5, h * 0.6); rg.addColorStop(0, 'rgba(124,92,255,.25)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(0, 0, w, h);
      for (var i = 0; i < bubbles.length; i++) { var b = bubbles[i]; b.y -= b.v / 60; if (b.y < -0.05) b.y = 1.05; c.strokeStyle = 'rgba(160,220,255,.22)'; c.lineWidth = 1.5; c.beginPath(); c.arc(b.x * w + Math.sin(t + i) * 6, b.y * h, b.r, 0, 6.3); c.stroke(); }
      var fr = null, p = 0, srcPos = null;
      if (anim) {
        p = anim.p; var fx = pos[anim.f].x, tx = pos[anim.t].x, sg = fx <= tx ? 1 : -1, pvx = tx - sg * tw * 0.5, pvy = pos[anim.t].y - tw * 0.6, e;
        var ang = 0, fo = 0;
        if (p < 0.2) { e = p / 0.2; e = e * e * (3 - 2 * e); srcPos = [fx + (pvx - fx) * e, pos[anim.f].y + (pvy - pos[anim.f].y) * e]; ang = 0.9 * e * sg; }
        else if (p < 0.82) { srcPos = [pvx, pvy]; ang = 0.9 * sg; fo = (p - 0.2) / 0.62; }
        else { e = (p - 0.82) / 0.18; e = e * e * (3 - 2 * e); srcPos = [pvx + (fx - pvx) * e, pvy + (pos[anim.f].y - pvy) * e]; ang = 0.9 * (1 - e) * sg; fo = 1; }
        anim.ang = ang; anim.src = srcPos; anim.fo = fo; anim.sg = sg;
      }
      for (i = 0; i < tubes.length; i++) {
        if (anim && anim.f === i) continue;
        var q = pos[i], bob = hint && hint.t === i ? Math.sin(t * 8) * 4 : 0;
        drawTube(c, i, q.x, q.y - lift[i] + bob, 0, anim && anim.t === i ? { i: i, n: anim.n, f: anim.fo || 0, sub: false } : null, t);
      }
      if (anim) {
        // stream
        var tq = pos[anim.t], lvl = tubes[anim.t].length - anim.n + anim.n * (anim.fo || 0), surfY = tq.y + th - lvl * th * 0.94 / 4;
        if (anim.fo > 0 && anim.fo < 1) {
          var rx = anim.src[0] + anim.sg * (tw / 2) * Math.cos(anim.ang), ry = anim.src[1] + (tw / 2) * Math.sin(Math.abs(anim.ang));
          c.strokeStyle = COLS[anim.col]; c.lineWidth = Math.max(3, tw * 0.13); c.lineCap = 'round'; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + (tq.x - rx) * 0.3, surfY); c.stroke();
          c.fillStyle = COLS[anim.col]; c.beginPath(); c.arc(tq.x + Math.sin(t * 30) * 3, surfY, tw * 0.1, 0, 6.3); c.fill();
        }
        drawTube(c, anim.f, anim.src[0], anim.src[1], anim.ang, { i: anim.f, n: anim.n, f: anim.fo || 0, sub: true }, t);
      }
      if (C.state === 'play' || C.state === 'over') {
        var bw = w * 0.8, bx = (w - bw) / 2, by = 104, fr2 = timeLeft / timeMax;
        c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(bx, by, bw, 9); c.fillStyle = fr2 < 0.25 ? '#ff4f6d' : '#46e8c8'; c.fillRect(bx, by, bw * fr2, 9);
        c.fillStyle = '#fff'; c.font = '900 18px system-ui'; c.textAlign = 'center'; c.fillText('LEVEL ' + level + ' · ' + Math.ceil(timeLeft) + 's', w / 2, by + 32);
        for (var k = 0; k < 2; k++) {
          var bt = btn(k), needAd = k === 1 || undoFree <= 0;
          c.beginPath(); c.arc(bt.x, bt.y, bt.r, 0, 6.3); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke();
          c.font = '24px system-ui'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(k ? '💡' : '↩', bt.x, bt.y + 1);
          c.font = '700 11px system-ui'; c.textBaseline = 'alphabetic'; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText(k ? 'Hint' : 'Undo', bt.x, bt.y + bt.r + 16);
          if (needAd) { c.font = '14px system-ui'; c.fillText('🎬', bt.x + bt.r * 0.8, bt.y - bt.r * 0.7); }
        }
      }
    }
  };
  C.init({ slug: 'water-sort-alchemy', title: 'Water Sort Alchemy', tagline: 'Pour glowing potions until every tube is one pure color.', hint: 'Tap a tube, then tap another to pour · 🎬 Undo & Hint via rewarded ads', accent: '#46e8c8', accent2: '#7b5cff', defaultTarget: 400, comboWindow: 5, overTitle: "TIME'S UP!" }, G);
})();
