/* Solitaire Classic Pro - self-contained */
// ---- Solitaire core: RNG, deal, Draw-1 winnability solver (inlined into game.js) ----
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
// card id = suit*13 + (rank-1); suits 0,1 black(spade,club) 2,3 red(heart,diamond)  -> color = suit>>1
function dealIds(seed) {
  const R = mulberry(seed), d = []; for (let i = 0; i < 52; i++) d.push(i);
  for (let i = 51; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = d[i]; d[i] = d[j]; d[j] = t; }
  const tab = [], u = []; let p = 0;
  for (let i = 0; i < 7; i++) { tab.push(d.slice(p, p + i + 1)); p += i + 1; u.push(1); }
  return { tab, u, stock: d.slice(p) };
}
// Draw-1 with unlimited redeals: every talon card is reachable, so talon behaves as a set.
function winnable(deal, budget) {
  const seen = new Set(); let nodes = 0;
  const rk = c => (c % 13) + 1, su = c => (c / 13) | 0, col = c => su(c) >> 1;
  function key(s) { return s.t.map((p, i) => p.join('.') + '/' + s.u[i]).sort().join('|') + '#' + s.f.join('') + '#' + s.k.slice().sort((a, b) => a - b).join('.'); }
  function dfs(s) {
    if (++nodes > budget) return false;
    // forced safe foundation moves
    let moved = true;
    while (moved) {
      moved = false;
      const safe = c => { const r = rk(c); return r <= 2 || (s.f[col(c) ? 0 : 2] >= r - 1 && s.f[col(c) ? 1 : 3] >= r - 1); };
      for (let i = 0; i < 7; i++) {
        const p = s.t[i]; if (!p.length) continue; const c = p[p.length - 1];
        if (s.f[su(c)] === rk(c) - 1 && safe(c)) { p.pop(); s.f[su(c)]++; s.u[i]--; if (p.length && s.u[i] === 0) s.u[i] = 1; moved = true; }
      }
      for (let n = 0; n < s.k.length; n++) { const c = s.k[n]; if (s.f[su(c)] === rk(c) - 1 && safe(c)) { s.k.splice(n, 1); s.f[su(c)]++; moved = true; break; } }
    }
    if (s.f[0] + s.f[1] + s.f[2] + s.f[3] === 52) return true;
    const kk = key(s); if (seen.has(kk)) return false; seen.add(kk);
    const mv = [];
    // tableau moves
    for (let i = 0; i < 7; i++) {
      const p = s.t[i]; if (!p.length) continue;
      const top = p[p.length - 1];
      if (s.f[su(top)] === rk(top) - 1) mv.push([1, 'tf', i]);
      for (let k = p.length - s.u[i]; k < p.length; k++) {
        const c = p[k];
        for (let j = 0; j < 7; j++) {
          if (j === i) continue; const q = s.t[j];
          if (q.length === 0) { if (rk(c) === 13 && k > 0) mv.push([k === p.length - s.u[i] && s.u[i] === k ? 3 : 2, 'tt', i, j, k]); }
          else { const d = q[q.length - 1]; if (rk(d) === rk(c) + 1 && col(d) !== col(c)) mv.push([k === p.length - s.u[i] && k > 0 ? 4 : 1, 'tt', i, j, k]); }
        }
      }
    }
    for (let n = 0; n < s.k.length; n++) {
      const c = s.k[n];
      if (s.f[su(c)] === rk(c) - 1) mv.push([2, 'kf', n]);
      for (let j = 0; j < 7; j++) { const q = s.t[j]; if (q.length === 0) { if (rk(c) === 13) mv.push([3, 'kt', n, j]); } else { const d = q[q.length - 1]; if (rk(d) === rk(c) + 1 && col(d) !== col(c)) mv.push([3, 'kt', n, j]); } }
    }
    mv.sort((a, b) => b[0] - a[0]);
    for (const m of mv) {
      const n = { t: s.t.map(p => p.slice()), u: s.u.slice(), f: s.f.slice(), k: s.k.slice() };
      if (m[1] === 'tf') { const p = n.t[m[2]], c = p.pop(); n.f[su(c)]++; n.u[m[2]]--; if (p.length && n.u[m[2]] === 0) n.u[m[2]] = 1; }
      else if (m[1] === 'tt') { const p = n.t[m[2]], run = p.splice(m[4]); n.t[m[3]].push(...run); n.u[m[3]] += run.length; n.u[m[2]] -= run.length; if (p.length && n.u[m[2]] <= 0) n.u[m[2]] = 1; }
      else if (m[1] === 'kf') { const c = n.k.splice(m[2], 1)[0]; n.f[su(c)]++; }
      else { const c = n.k.splice(m[2], 1)[0]; n.t[m[3]].push(c); n.u[m[3]]++; }
      if (dfs(n)) return true;
      if (nodes > budget) return false;
    }
    return false;
  }
  return dfs({ t: deal.tab.map(p => p.slice()), u: deal.u.slice(), f: [0, 0, 0, 0], k: deal.stock.slice() });
}
// Deterministic daily: first seed (from date) whose deal the solver can win within a fixed node budget.
function dailySeed(dateStr) {
  const base = hashStr('solitaire-daily-' + dateStr);
  for (let k = 0; k < 400; k++) { const sd = (base + k * 7919) >>> 0; if (winnable(dealIds(sd), 40000)) return sd; }
  return base;
}

// ==GAME==
(function () {
'use strict';
const $ = s => document.querySelector(s);
const cv = $('#cv'), ctx = cv.getContext('2d');
const SYM = ['♠', '♣', '♥', '♦'], RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
// persistent
let cfg = { draw: 1, vegas: false, mute: false };
let stats = { played: 0, wins: 0, streak: 0, bestStreak: 0, bestScore: {}, bestTime: {}, daily: {}, dailyStreak: 0, lastDaily: '' };
try { Object.assign(cfg, JSON.parse(localStorage.getItem('sol_cfg') || '{}')); Object.assign(stats, JSON.parse(localStorage.getItem('sol_stats') || '{}')); } catch (e) {}
const saveCfg = () => { try { localStorage.setItem('sol_cfg', JSON.stringify(cfg)); } catch (e) {} };
const saveStats = () => { try { localStorage.setItem('sol_stats', JSON.stringify(stats)); } catch (e) {} };

// ---------- audio ----------
let AC = null, master = null, paused = false;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = cfg.mute ? 0 : .5; master.connect(AC.destination); } catch (e) {} }
  if (AC && AC.state === 'suspended' && !paused) AC.resume();
  return AC;
}
function tone(f, d, type, vol, to, delay) {
  if (!audio() || cfg.mute) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(vol || .3, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02);
}
function noise(d, vol, f) {
  if (!audio() || cfg.mute) return;
  const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); fl.type = 'bandpass'; fl.frequency.value = f || 2500;
  g.gain.value = vol; s.buffer = b; s.connect(fl); fl.connect(g); g.connect(master); s.start();
}
const SFX = {
  place() { noise(.06, .5, 1800); tone(180, .06, 'sine', .25, 100); },
  flip() { noise(.05, .35, 4000); },
  draw() { noise(.07, .4, 3000); },
  found(r) { tone(520 + r * 40, .18, 'triangle', .3); tone(780 + r * 60, .25, 'sine', .2, 0, .06); },
  err() { tone(160, .18, 'square', .15, 110); },
  hint() { tone(880, .12, 'sine', .3); tone(1320, .2, 'sine', .25, 0, .1); },
  undo() { tone(500, .15, 'triangle', .3, 250); },
  win() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .4, 'triangle', .3, 0, i * .1)); },
  click() { tone(660, .05, 'triangle', .25); }
};
function setMute(m) { cfg.mute = m; if (master) master.gain.value = m ? 0 : .5; $('#btnMute').innerHTML = m ? '&#128263;' : '&#128266;'; saveCfg(); }

// ---------- game state ----------
const CARDS = []; for (let id = 0; id < 52; id++) CARDS.push({ id, r: (id % 13) + 1, s: (id / 13) | 0, up: false });
const red = c => c.s >= 2;
let S = null, undoStack = [], vis = {}, items = [], drag = null, hint = null, pops = [], sparks = [], win = null, auto = null;
let T = 0, last = performance.now(), W = 0, H = 0, dpr = 1, M = null, sprites = null, timerOn = false, lastTap = { t: 0, id: -1 };
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const now = () => performance.now();
function toast(m, ms) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), ms || 1700); }
function modeKey() { return (S && S.daily ? 'daily' : 'd' + S.draw + (S.vegas ? 'v' : 's')); }

function newGame(daily) {
  if (S && S.moves > 0 && !S.won) { stats.streak = 0; saveStats(); if (S.moves > 5) window.KroszPlaygama?.showInterstitial('game_over'); }
  win = null; auto = null; hint = null; undoStack = []; pops = []; sparks = [];
  let seed;
  if (daily) { toast('Dealing a guaranteed-winnable daily...', 900); seed = dailySeed(today()); }
  else seed = (Math.random() * 4294967296) >>> 0;
  const deal = dealIds(seed);
  const d = daily ? 1 : cfg.draw, v = daily ? false : cfg.vegas;
  S = { seed, daily: !!daily, draw: d, vegas: v, tab: [], found: [[], [], [], []], stock: [], waste: [], score: v ? -52 : 0, moves: 0, time: 0, lastDrawn: 0, recycles: 0, won: false, started: false };
  for (let i = 0; i < 7; i++) S.tab.push(deal.tab[i].map((id, k) => { const c = CARDS[id]; c.up = k === i; return c; }));
  S.stock = deal.stock.map(id => { const c = CARDS[id]; c.up = false; return c; });
  vis = {}; timerOn = false;
  let n = 0;
  for (let r = 0; r < 7; r++) for (let i = r; i < 7; i++) { const c = S.tab[i][r]; vis[c.id] = { x: null, y: null, face: false, ft: -1, delay: now() + 120 + n++ * 40, sdone: false }; }
  S.stock.forEach(c => { vis[c.id] = { x: null, y: null, face: false, ft: -1, delay: 0 }; });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  tone(300, .3, 'sine', .0001);
  for (let k = 0; k < 6; k++) setTimeout(SFX.draw, 100 + k * 90);
  updHud();
}
function snapshot() { return { tab: S.tab.map(p => p.map(c => c.id * 2 + (c.up ? 1 : 0))), found: S.found.map(p => p.map(c => c.id)), stock: S.stock.map(c => c.id), waste: S.waste.map(c => c.id), score: S.score, moves: S.moves, lastDrawn: S.lastDrawn, recycles: S.recycles }; }
function pushUndo() { undoStack.push(snapshot()); if (undoStack.length > 300) undoStack.shift(); }
function restore(sn) {
  S.tab = sn.tab.map(p => p.map(v => { const c = CARDS[v >> 1]; c.up = !!(v & 1); return c; }));
  S.found = sn.found.map(p => p.map(i => { const c = CARDS[i]; c.up = true; return c; }));
  S.stock = sn.stock.map(i => { const c = CARDS[i]; c.up = false; return c; });
  S.waste = sn.waste.map(i => { const c = CARDS[i]; c.up = true; return c; });
  S.score = sn.score; S.moves = sn.moves; S.lastDrawn = sn.lastDrawn; S.recycles = sn.recycles;
}
function startTimer() { if (!S.started) { S.started = true; stats.played++; saveStats(); } timerOn = true; }

// ---------- rules ----------
const canFound = c => S.found[c.s].length === c.r - 1;
function canTab(c, j) { const p = S.tab[j]; if (!p.length) return c.r === 13; const t = p[p.length - 1]; return t.up && t.r === c.r + 1 && red(t) !== red(c); }
const maxPasses = () => S.vegas ? (S.draw === 1 ? 1 : 3) : Infinity;
const canRecycle = () => S.recycles + 1 < maxPasses();
const firstUp = p => { let k = 0; while (k < p.length && !p[k].up) k++; return k; };
function addScore(n) { S.score += n; if (!S.vegas && S.score < 0) S.score = 0; }
function popup(text, x, y, col) { pops.push({ text, x, y, t: 0, col: col || '#fff7b0' }); }

function applyMove(src, dst, o) {
  o = o || {}; if (S.won) return; if (!o.noUndo) pushUndo();
  startTimer(); hint = null;
  let cards, from = src.t;
  if (src.t === 'tab') cards = S.tab[src.i].splice(src.k);
  else if (src.t === 'waste') { cards = [S.waste.pop()]; S.lastDrawn = Math.max(0, S.lastDrawn - 1); }
  else cards = [S.found[src.s].pop()];
  const c0 = cards[0];
  if (dst.t === 'found') {
    S.found[c0.s].push(c0); addScore(S.vegas ? 5 : (from === 'found' ? 0 : 10)); SFX.found(c0.r);
    burst(c0.s);
  } else {
    S.tab[dst.j].push(...cards); SFX.place();
    if (!S.vegas) { if (from === 'waste') addScore(5); else if (from === 'found') addScore(-15); } else if (from === 'found') addScore(-5);
  }
  if (src.t === 'tab') { const p = S.tab[src.i]; if (p.length && !p[p.length - 1].up) { p[p.length - 1].up = true; if (!S.vegas) addScore(5); SFX.flip(); } }
  S.moves++; updHud(); checkWin();
}
function burst(s) { if (!M) return; const x = M.fx(s) + M.w / 2, y = M.topY + M.h / 2; for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 160; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .6, max: .6, col: s >= 2 ? '#ff9aa2' : '#ffe27a' }); } }
function drawStock(o) {
  o = o || {};
  if (!S.stock.length && !S.waste.length) return false;
  if (!S.stock.length) {
    if (!canRecycle()) { if (!o.quiet) { toast('No more passes in Vegas mode'); SFX.err(); } return false; }
    if (!o.noUndo) pushUndo(); startTimer(); hint = null;
    S.stock = S.waste.reverse(); S.stock.forEach(c => c.up = false); S.waste = []; S.lastDrawn = 0; S.recycles++;
    if (!o.free) { if (!S.vegas) addScore(S.draw === 1 ? -100 : -20); }
    S.moves++; SFX.draw(); updHud(); return true;
  }
  if (!o.noUndo) pushUndo(); startTimer(); hint = null;
  const n = Math.min(S.draw, S.stock.length);
  for (let i = 0; i < n; i++) { const c = S.stock.pop(); c.up = true; S.waste.push(c); }
  S.lastDrawn = n; S.moves++; SFX.draw(); updHud(); return true;
}
function checkWin() {
  if (S.found.reduce((a, p) => a + p.length, 0) === 52) winGame();
}
function winGame() {
  S.won = true; timerOn = false; auto = null;
  const t = Math.floor(S.time);
  if (!S.vegas && t >= 30) { const b = Math.floor(700000 / t); S.score += b; }
  stats.wins++; stats.streak++; stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
  const k = modeKey(); if (!(k in stats.bestScore) || S.score > stats.bestScore[k]) stats.bestScore[k] = S.score;
  if (!(k in stats.bestTime) || t < stats.bestTime[k]) stats.bestTime[k] = t;
  if (S.daily) { const d = today(); if (!stats.daily[d]) { const y = new Date(Date.now() - 864e5), ys = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0'); stats.dailyStreak = stats.lastDaily === ys ? stats.dailyStreak + 1 : 1; stats.lastDaily = d; } stats.daily[d] = S.score; }
  saveStats(); updHud();
  window.KroszPlaygama?.gameplayStop(); SFX.win();
  startCascade();
  $('#winInfo').innerHTML = (S.daily ? 'Daily Challenge complete!<br>' : '') + 'Score <b>' + fmtScore(S.score) + '</b> &bull; ' + S.moves + ' moves &bull; ' + fmtTime(t);
  setTimeout(() => { $('#win').classList.add('show'); window.KroszPlaygama?.showInterstitial('level_complete'); }, 3800);
}
const fmtTime = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const fmtScore = s => S && S.vegas ? (s < 0 ? '-$' + (-s) : '$' + s) : String(s);
function updHud() {
  if (!S) return;
  $('#score').textContent = fmtScore(S.score); $('#moves').textContent = S.moves; $('#time').textContent = fmtTime(S.time);
  $('#modeLbl').textContent = S.daily ? 'DAILY' : 'DRAW ' + S.draw; $('#modeLbl2').textContent = S.daily ? today() : (S.vegas ? 'VEGAS' : 'STANDARD');
}

// ---------- move discovery ----------
function allMoves() {
  const out = [];
  const wt = S.waste.length ? S.waste[S.waste.length - 1] : null;
  if (wt) {
    if (canFound(wt)) out.push({ src: { t: 'waste' }, dst: { t: 'found' }, sc: 100, ids: [wt.id] });
    for (let j = 0; j < 7; j++) if (canTab(wt, j)) out.push({ src: { t: 'waste' }, dst: { t: 'tab', j }, sc: 70, ids: [wt.id] });
  }
  for (let i = 0; i < 7; i++) {
    const p = S.tab[i], fu = firstUp(p);
    if (p.length && p[p.length - 1].up && canFound(p[p.length - 1])) out.push({ src: { t: 'tab', i, k: p.length - 1 }, dst: { t: 'found' }, sc: 95 + (p.length - 1 === fu && fu > 0 ? 10 : 0), ids: [p[p.length - 1].id] });
    for (let k = fu; k < p.length; k++) for (let j = 0; j < 7; j++) {
      if (j === i || !canTab(p[k], j)) continue;
      if (S.tab[j].length === 0 && k === 0) continue;
      let sc = k === fu ? (k > 0 ? 80 : 35) : 20; if (S.tab[j].length === 0) sc = k === fu ? 60 : 15;
      out.push({ src: { t: 'tab', i, k }, dst: { t: 'tab', j }, sc, ids: p.slice(k).map(c => c.id) });
    }
  }
  return out;
}
function bestMove() {
  const m = allMoves(); m.sort((a, b) => b.sc - a.sc); return m[0] || null;
}
function smartMove(src, cards) {
  const c0 = cards[0], ms = allMoves().filter(m => m.ids[0] === c0.id && m.ids.length === cards.length);
  if (!ms.length) return false;
  ms.sort((a, b) => (b.dst.t === 'found') - (a.dst.t === 'found') || b.sc - a.sc);
  // never auto-shuffle part of a run (sc 15/20) or undo foundation by tapping
  const m = ms.find(m => m.sc > 20 || m.dst.t === 'found'); if (!m) return false;
  applyMove(m.src, m.dst); return true;
}

// ---------- layout ----------
function metrics() {
  const padX = Math.max(5, W * .012), gapR = W < 560 ? .1 : .13;
  let w = (W - 2 * padX) / (7 + 6 * gapR);
  w = Math.min(w, (H - 8) / (1.42 * 4.4), 140);
  const h = w * 1.42, g = w * gapR, left = (W - (7 * w + 6 * g)) / 2, topY = Math.max(6, H * .015);
  const m = { w, h, g, left, topY, tabY: topY + h + h * .2, cx: i => left + i * (w + g), fx: s => left + (3 + [0, 2, 1, 3].indexOf(s)) * (w + g), dpr };
  return m;
}
function resize() {
  const r = $('#stage').getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.max(100, r.width); H = Math.max(100, r.height); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  M = metrics(); sprites = null; if (win) { /* cascade restarts on resize */ ctx.clearRect(0, 0, cv.width, cv.height); }
}
window.addEventListener('resize', resize);
function steps(p) {
  const fu = firstUp(p), d = fu, u = p.length - fu; let fd = M.h * .13, sf = M.h * .28;
  const need = d * fd + Math.max(0, u - 1) * sf, avail = H - M.tabY - M.h - 4;
  if (need > avail && need > 0) { const k = Math.max(.35, avail / need); fd *= k; sf *= k; }
  return { fd, sf, fu };
}
function buildItems() {
  items = []; let z = 0;
  const add = (c, tx, ty, pile, idx) => items.push({ c, tx, ty, z: z++, pile, idx });
  S.stock.forEach((c, k) => add(c, M.cx(0), M.topY, 'stock', k));
  const nf = Math.min(S.draw === 3 ? 3 : 1, S.lastDrawn, S.waste.length);
  S.waste.forEach((c, k) => { const fromTop = S.waste.length - 1 - k, off = fromTop < nf ? (nf - 1 - fromTop) * M.w * .24 : 0; add(c, M.cx(1) + (fromTop >= nf ? 0 : off), M.topY, 'waste', k); });
  for (let s = 0; s < 4; s++) S.found[s].forEach((c, k) => add(c, M.fx(s), M.topY, 'found', k));
  for (let i = 0; i < 7; i++) { const p = S.tab[i], st = steps(p); let y = M.tabY; p.forEach((c, k) => { add(c, M.cx(i), y, 'tab', k); y += c.up ? st.sf : st.fd; }); }
}
function slotTarget(j) { const p = S.tab[j], st = steps(p); let y = M.tabY; p.forEach(c => { y += c.up ? st.sf : st.fd; }); return { x: M.cx(j), y: p.length ? y : M.tabY }; }

// ---------- sprites ----------
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function suitPath(c, s, x, y, z) {
  c.beginPath();
  if (s === 3) { c.moveTo(x, y - .52 * z); c.lineTo(x + .4 * z, y); c.lineTo(x, y + .52 * z); c.lineTo(x - .4 * z, y); }
  else if (s === 2) {
    c.moveTo(x, y + .46 * z); c.bezierCurveTo(x - .62 * z, y + .05 * z, x - .56 * z, y - .46 * z, x - .26 * z, y - .46 * z); c.bezierCurveTo(x - .1 * z, y - .46 * z, x, y - .36 * z, x, y - .22 * z);
    c.bezierCurveTo(x, y - .36 * z, x + .1 * z, y - .46 * z, x + .26 * z, y - .46 * z); c.bezierCurveTo(x + .56 * z, y - .46 * z, x + .62 * z, y + .05 * z, x, y + .46 * z);
  } else if (s === 0) {
    c.moveTo(x, y - .52 * z); c.bezierCurveTo(x + .12 * z, y - .3 * z, x + .58 * z, y - .12 * z, x + .55 * z, y + .14 * z); c.bezierCurveTo(x + .52 * z, y + .38 * z, x + .22 * z, y + .42 * z, x + .1 * z, y + .24 * z);
    c.lineTo(x + .22 * z, y + .52 * z); c.lineTo(x - .22 * z, y + .52 * z); c.lineTo(x - .1 * z, y + .24 * z);
    c.bezierCurveTo(x - .22 * z, y + .42 * z, x - .52 * z, y + .38 * z, x - .55 * z, y + .14 * z); c.bezierCurveTo(x - .58 * z, y - .12 * z, x - .12 * z, y - .3 * z, x, y - .52 * z);
  } else {
    c.moveTo(x + .24 * z, y - .24 * z); c.arc(x, y - .24 * z, .24 * z, 0, 7); c.moveTo(x + .5 * z, y + .1 * z); c.arc(x + .26 * z, y + .1 * z, .24 * z, 0, 7); c.moveTo(x - .26 * z + .24 * z, y + .1 * z); c.arc(x - .26 * z, y + .1 * z, .24 * z, 0, 7);
    c.moveTo(x + .06 * z, y + .1 * z); c.lineTo(x + .2 * z, y + .52 * z); c.lineTo(x - .2 * z, y + .52 * z); c.lineTo(x - .06 * z, y + .1 * z);
  }
  c.closePath();
}
const PIPS = { 2: [[0, 0], [0, 1]], 3: [[0, 0], [0, .5], [0, 1]], 4: [[-1, 0], [1, 0], [-1, 1], [1, 1]], 5: [[-1, 0], [1, 0], [0, .5], [-1, 1], [1, 1]], 6: [[-1, 0], [1, 0], [-1, .5], [1, .5], [-1, 1], [1, 1]], 7: [[-1, 0], [1, 0], [0, .25], [-1, .5], [1, .5], [-1, 1], [1, 1]], 8: [[-1, 0], [1, 0], [0, .25], [-1, .5], [1, .5], [0, .75], [-1, 1], [1, 1]], 9: [[-1, 0], [1, 0], [-1, 1 / 3], [1, 1 / 3], [0, .5], [-1, 2 / 3], [1, 2 / 3], [-1, 1], [1, 1]], 10: [[-1, 0], [1, 0], [0, 1 / 6], [-1, 1 / 3], [1, 1 / 3], [-1, 2 / 3], [1, 2 / 3], [0, 5 / 6], [-1, 1], [1, 1]] };
function paintFace(c, card, w, h) {
  const col = red(card) ? '#d3141f' : '#14171d';
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#eef0f4');
  rr(c, .5, .5, w - 1, h - 1, w * .1); c.fillStyle = g; c.fill(); c.lineWidth = 1; c.strokeStyle = '#9aa3b2'; c.stroke();
  c.fillStyle = col; c.textBaseline = 'middle'; c.textAlign = 'center';
  const fs = w * (card.r === 10 ? .23 : .27), cxm = w * .14;
  const corner = () => { c.font = '800 ' + fs + 'px "Segoe UI",Arial,Helvetica,sans-serif'; c.fillText(RANKS[card.r], cxm, h * .09); suitPath(c, card.s, cxm, h * .09 + fs * .95, w * .17); c.fill(); };
  corner(); c.save(); c.translate(w, h); c.rotate(Math.PI); corner(); c.restore();
  const px = [w * .5 - w * .2, w * .5, w * .5 + w * .2], y0 = h * .2, y1 = h * .8, ps = w * .19;
  if (card.r === 1) { suitPath(c, card.s, w / 2, h / 2, w * .55); c.fill(); }
  else if (card.r <= 10) {
    PIPS[card.r].forEach(([cx, ry]) => { const x = w * .5 + cx * w * .17, y = y0 + ry * (y1 - y0); suitPath(c, card.s, x, y, ps); if (ry > .5) { c.save(); c.translate(x, y); c.rotate(Math.PI); c.translate(-x, -y); suitPath(c, card.s, x, y, ps); c.fill(); c.restore(); } else c.fill(); });
  } else {
    // face card: framed panel with crown/cap emblem + big letter
    rr(c, w * .27, h * .16, w * .46, h * .68, w * .05); c.fillStyle = red(card) ? '#ffe9ea' : '#e8ebf3'; c.fill(); c.lineWidth = Math.max(1, w * .02); c.strokeStyle = col; c.stroke();
    c.fillStyle = '#f2b81c'; c.strokeStyle = '#8a5a00'; c.lineWidth = Math.max(1, w * .015);
    const cy = h * .33, cw = w * .26;
    c.beginPath(); c.moveTo(w / 2 - cw / 2, cy + h * .05);
    if (card.r === 13) { c.lineTo(w / 2 - cw / 2, cy - h * .02); c.lineTo(w / 2 - cw / 4, cy + h * .01); c.lineTo(w / 2, cy - h * .05); c.lineTo(w / 2 + cw / 4, cy + h * .01); c.lineTo(w / 2 + cw / 2, cy - h * .02); }
    else if (card.r === 12) { c.lineTo(w / 2 - cw / 2, cy); c.lineTo(w / 2 - cw / 6, cy + h * .015); c.lineTo(w / 2, cy - h * .035); c.lineTo(w / 2 + cw / 6, cy + h * .015); c.lineTo(w / 2 + cw / 2, cy); }
    else { c.lineTo(w / 2 - cw / 2, cy); c.quadraticCurveTo(w / 2, cy - h * .08, w / 2 + cw / 2, cy + h * .01); }
    c.lineTo(w / 2 + cw / 2, cy + h * .05); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = col; c.font = '900 ' + w * .5 + 'px Georgia,"Times New Roman",serif'; c.fillText(RANKS[card.r], w / 2, h * .53);
    suitPath(c, card.s, w / 2, h * .73, w * .2); c.fill();
  }
}
function paintBack(c, w, h) {
  rr(c, .5, .5, w - 1, h - 1, w * .1); c.fillStyle = '#f4f6fb'; c.fill(); c.strokeStyle = '#9aa3b2'; c.lineWidth = 1; c.stroke();
  const m = w * .07; rr(c, m, m, w - 2 * m, h - 2 * m, w * .06);
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2457d6'); g.addColorStop(1, '#14307e'); c.fillStyle = g; c.fill();
  c.save(); rr(c, m, m, w - 2 * m, h - 2 * m, w * .06); c.clip();
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = Math.max(1, w * .02);
  const st = w * .16; for (let k = -h; k < w + h; k += st) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h, h); c.moveTo(k + h, 0); c.lineTo(k, h); c.stroke(); }
  c.restore();
  c.fillStyle = '#ffd84a'; c.strokeStyle = '#8a5a00'; c.lineWidth = Math.max(1, w * .02); c.beginPath(); c.moveTo(w / 2, h * .32); c.lineTo(w * .72, h / 2); c.lineTo(w / 2, h * .68); c.lineTo(w * .28, h / 2); c.closePath(); c.fill(); c.stroke();
  rr(c, m, m, w - 2 * m, h - 2 * m, w * .06); c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
}
function sprite(id) {
  if (!sprites) sprites = {};
  let s = sprites[id]; if (s) return s;
  const cvs = document.createElement('canvas'); cvs.width = Math.ceil(M.w * dpr); cvs.height = Math.ceil(M.h * dpr);
  const c = cvs.getContext('2d'); c.scale(cvs.width / M.w, cvs.height / M.h);
  if (id === 'back') paintBack(c, M.w, M.h); else paintFace(c, CARDS[id], M.w, M.h);
  return (sprites[id] = cvs);
}

// ---------- rendering ----------
function drawSlot(x, y, label, fade) {
  ctx.save(); rr(ctx, x, y, M.w, M.h, M.w * .1); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 2; ctx.stroke();
  if (label) { ctx.fillStyle = 'rgba(255,255,255,' + (fade || .22) + ')'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 ' + M.w * .5 + 'px "Segoe UI",Arial,sans-serif'; ctx.fillText(label, x + M.w / 2, y + M.h / 2 + 2); }
  ctx.restore();
}
function render(dt) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  // slots
  drawSlot(M.cx(0), M.topY, S.stock.length ? '' : (S.waste.length && canRecycle() ? '↻' : '✕'), .35);
  for (let s = 0; s < 4; s++) drawSlot(M.fx(s), M.topY, SYM[s], .2);
  for (let i = 0; i < 7; i++) drawSlot(M.cx(i), M.tabY, 'K', .1);
  // update visuals
  const nowT = now();
  for (const it of items) {
    const v = vis[it.c.id]; if (!v) continue;
    if (v.x === null) { v.x = M.cx(0); v.y = M.topY; }
    const dragged = drag && drag.moved && drag.ids.has(it.c.id);
    if (dragged) { v.x = drag.px + drag.off[it.c.id][0]; v.y = drag.py + drag.off[it.c.id][1]; }
    else if (nowT >= v.delay) { const k = 1 - Math.exp(-dt * 17); v.x += (it.tx - v.x) * k; v.y += (it.ty - v.y) * k; if (Math.abs(it.tx - v.x) < .3) v.x = it.tx; if (Math.abs(it.ty - v.y) < .3) v.y = it.ty; }
    if (v.ft < 0 && v.face !== it.c.up && Math.abs(it.tx - v.x) + Math.abs(it.ty - v.y) < M.h * .8) { v.ft = 0; v.to = it.c.up; }
    if (v.ft >= 0) { v.ft += dt * 5.5; if (v.ft >= .5) v.face = v.to; if (v.ft >= 1) { v.ft = -1; v.face = it.c.up; } }
    v.fly = dragged ? 2 : (Math.abs(it.tx - v.x) + Math.abs(it.ty - v.y) > 3 || nowT < v.delay ? 1 : 0);
  }
  const order = items.slice().sort((a, b) => (vis[a.c.id].fly * 10000 + a.z) - (vis[b.c.id].fly * 10000 + b.z));
  for (const it of order) {
    const v = vis[it.c.id], lifted = v.fly > 0;
    const sx = v.ft >= 0 ? Math.max(.02, Math.abs(1 - 2 * v.ft)) : 1;
    ctx.save(); ctx.translate(v.x + M.w / 2, v.y);
    ctx.fillStyle = 'rgba(0,0,0,' + (lifted ? .3 : .22) + ')'; rr(ctx, -M.w / 2 * sx + (lifted ? 3 : 1), (lifted ? 5 : 1.5), M.w * sx, M.h, M.w * .1); ctx.fill();
    ctx.scale(sx * (v.fly === 2 ? 1.04 : 1), v.fly === 2 ? 1.04 : 1);
    ctx.drawImage(sprite(v.face ? it.c.id : 'back'), -M.w / 2, 0, M.w, M.h); ctx.restore();
  }
  // hint
  if (hint) drawHint();
  for (const p of sparks) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (const p of pops) { ctx.globalAlpha = Math.max(0, 1 - p.t / 1); ctx.fillStyle = p.col; ctx.font = '900 ' + Math.max(16, M.w * .32) + 'px "Segoe UI",Arial'; ctx.textAlign = 'center'; ctx.strokeStyle = '#000a'; ctx.lineWidth = 3; ctx.strokeText(p.text, p.x, p.y - p.t * 40); ctx.fillText(p.text, p.x, p.y - p.t * 40); }
  ctx.globalAlpha = 1;
}
function hintTarget() {
  if (!hint) return null;
  if (hint.stock) return { x: M.cx(0), y: M.topY };
  if (hint.dst.t === 'found') { const c = CARDS[hint.ids[0]]; return { x: M.fx(c.s), y: M.topY }; }
  return slotTarget(hint.dst.j);
}
function drawHint() {
  const pulse = .5 + .5 * Math.sin(T * 7), r = M.w * .1;
  ctx.save(); ctx.shadowColor = '#fff36b'; ctx.shadowBlur = 14 + pulse * 14; ctx.strokeStyle = 'rgba(255,238,90,' + (.6 + pulse * .4) + ')'; ctx.lineWidth = 4;
  if (hint.stock) { rr(ctx, M.cx(0) - 2, M.topY - 2, M.w + 4, M.h + 4, r); ctx.stroke(); }
  else hint.ids.forEach(id => { const v = vis[id]; if (v) { rr(ctx, v.x - 2, v.y - 2, M.w + 4, M.h + 4, r); ctx.stroke(); } });
  const tg = hintTarget();
  if (tg && !hint.stock) {
    rr(ctx, tg.x - 2, tg.y - 2, M.w + 4, M.h + 4, r); ctx.setLineDash([8, 6]); ctx.lineDashOffset = -T * 30; ctx.strokeStyle = 'rgba(120,255,190,' + (.6 + pulse * .4) + ')'; ctx.stroke(); ctx.setLineDash([]);
    const v = vis[hint.ids[0]], sx = v.x + M.w / 2, sy = v.y + M.h * .35, ex = tg.x + M.w / 2, ey = tg.y + M.h * .35, ang = Math.atan2(ey - sy, ex - sx), len = Math.hypot(ex - sx, ey - sy);
    const t = (T * 1.2) % 1, px = sx + (ex - sx) * t, py = sy + (ey - sy) * t;
    ctx.shadowColor = '#4dffb0'; ctx.fillStyle = '#7dffc4'; ctx.translate(px, py); ctx.rotate(ang);
    const a = Math.max(10, M.w * .22); ctx.beginPath(); ctx.moveTo(a, 0); ctx.lineTo(-a * .6, -a * .7); ctx.lineTo(-a * .2, 0); ctx.lineTo(-a * .6, a * .7); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
// win cascade
function startCascade() {
  hint = null; const q = [];
  for (let r = 13; r >= 1; r--) for (const s of [0, 2, 1, 3]) q.push(CARDS[s * 13 + r - 1]);
  win = { q, act: [], spawn: 0, t: 0 };
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function stepCascade(dt) {
  win.t += dt; win.spawn -= dt;
  if (win.spawn <= 0 && win.q.length) { const c = win.q.shift(); win.spawn = .13; win.act.push({ c, x: M.fx(c.s), y: M.topY, vx: (Math.random() < .5 ? -1 : 1) * (140 + Math.random() * 380), vy: -(120 + Math.random() * 380) }); SFX.found(c.r); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const a of win.act) {
    const n = 3, h = dt / n;
    for (let i = 0; i < n; i++) {
      a.vy += 1700 * h; a.x += a.vx * h; a.y += a.vy * h;
      if (a.y + M.h > H) { a.y = H - M.h; a.vy = -a.vy * .78; if (Math.abs(a.vy) < 60) a.vy = -420; }
      ctx.drawImage(sprite(a.c.id), a.x, a.y, M.w, M.h);
    }
  }
  win.act = win.act.filter(a => a.x > -M.w && a.x < W + M.w);
}
// ---------- input ----------
function hit(px, py) {
  const order = items.slice().sort((a, b) => (vis[b.c.id].fly * 10000 + b.z) - (vis[a.c.id].fly * 10000 + a.z));
  for (const it of order) { const v = vis[it.c.id]; if (px >= v.x && px <= v.x + M.w && py >= v.y && py <= v.y + M.h) return it; }
  return null;
}
function srcOf(it) {
  if (!it) return null;
  if (it.pile === 'stock') return { stock: true };
  if (it.pile === 'waste') return it.idx === S.waste.length - 1 ? { src: { t: 'waste' }, cards: [it.c] } : null;
  if (it.pile === 'found') return it.idx === S.found[it.c.s].length - 1 ? { src: { t: 'found', s: it.c.s }, cards: [it.c] } : null;
  if (!it.c.up) return null;
  const i = S.tab.findIndex(p => p.includes(it.c)); return { src: { t: 'tab', i, k: it.idx }, cards: S.tab[i].slice(it.idx) };
}
function pos(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
cv.addEventListener('pointerdown', e => {
  if (!S || paused || win || auto || document.querySelector('.ov.show')) return; audio();
  const [px, py] = pos(e);
  let s = srcOf(hit(px, py));
  if (!s && px >= M.cx(0) && px <= M.cx(0) + M.w && py >= M.topY && py <= M.topY + M.h) s = { stock: true };
  if (!s) return;
  try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  if (s.stock) { drag = { stock: true, px, py }; return; }
  const off = {}; s.cards.forEach(c => { const v = vis[c.id]; off[c.id] = [v.x - px, v.y - py]; });
  drag = { src: s.src, cards: s.cards, ids: new Set(s.cards.map(c => c.id)), off, sx: px, sy: py, px, py, moved: false };
});
cv.addEventListener('pointermove', e => {
  if (!drag || drag.stock) return; const [px, py] = pos(e); drag.px = px; drag.py = py;
  if (!drag.moved && Math.hypot(px - drag.sx, py - drag.sy) > 7) drag.moved = true;
});
function endDrag(e, cancel) {
  const d = drag; drag = null; if (!d) return;
  if (d.stock) { drawStock(); return; }
  if (cancel) return;
  if (!d.moved) {
    const id = d.cards[0].id, t = now(), dbl = lastTap.id === id && t - lastTap.t < 380; lastTap = { id, t };
    if (!smartMove(d.src, d.cards)) { SFX.err(); shakeCards(d.cards); } return;
  }
  const v0 = vis[d.cards[0].id], rx = v0.x, ry = v0.y; let best = null, bo = 0;
  const ov = (x, y) => Math.max(0, Math.min(rx + M.w, x + M.w) - Math.max(rx, x)) * Math.max(0, Math.min(ry + M.h, y + M.h) - Math.max(ry, y)) / (M.w * M.h);
  for (let j = 0; j < 7; j++) {
    if (d.src.t === 'tab' && d.src.i === j) continue; if (!canTab(d.cards[0], j)) continue;
    const t = slotTarget(j), p = S.tab[j], top = p.length ? { x: t.x, y: t.y - (p[p.length - 1].up ? steps(p).sf : steps(p).fd) } : t;
    const o = Math.max(ov(t.x, t.y), ov(top.x, top.y)); if (o > bo) { bo = o; best = { t: 'tab', j }; }
  }
  if (d.cards.length === 1 && canFound(d.cards[0])) { for (let s = 0; s < 4; s++) { const o = ov(M.fx(s), M.topY); if (o > bo) { bo = o; best = { t: 'found' }; } } }
  if (best && bo > .12) applyMove(d.src, best); else { SFX.err(); }
}
cv.addEventListener('pointerup', e => endDrag(e, false));
cv.addEventListener('pointercancel', e => endDrag(e, true));
function shakeCards(cards) { cards.forEach(c => { const v = vis[c.id]; if (v) v.x += (Math.random() < .5 ? -1 : 1) * 6; }); toast('No legal move for that card', 900); }

// ---------- rewards ----------
function reward(id, fn) {
  const KP = window.KroszPlaygama;
  const p = KP && KP.showRewarded ? KP.showRewarded(id) : Promise.resolve(true);
  p.then(ok => { if (ok) fn(); });
}
function doHint() {
  const m = bestMove();
  if (m) hint = { ids: m.ids, dst: m.dst };
  else if (S.stock.length || (S.waste.length && canRecycle())) hint = { stock: true, ids: [] };
  else { toast('No moves left — try Undo or a new deal'); return; }
  SFX.hint(); toast(hint.stock ? 'Draw from the stock pile' : 'Try this move!');
}
function doUndo() {
  if (!undoStack.length || S.won) { toast('Nothing to undo'); return; }
  restore(undoStack.pop()); hint = null; SFX.undo(); toast('Move undone'); updHud();
}
function foundMove() {
  for (let i = 0; i < 7; i++) { const p = S.tab[i]; if (p.length && p[p.length - 1].up && canFound(p[p.length - 1])) return { t: 'tab', i, k: p.length - 1 }; }
  if (S.waste.length && canFound(S.waste[S.waste.length - 1])) return { t: 'waste' };
  return null;
}
function doAuto() {
  if (S.won || auto) return;
  hint = null; pushUndo(); auto = { fails: 0, next: 0 }; toast('Auto-complete!');
}
function stepAuto(dt) {
  auto.next -= dt; if (auto.next > 0) return; auto.next = .09;
  const m = foundMove();
  if (m) { applyMove(m, { t: 'found' }, { noUndo: true }); auto.fails = 0; return; }
  const total = S.stock.length + S.waste.length;
  if (total && auto.fails <= total * 3 + 2 && (S.stock.length || canRecycle())) { drawStock({ noUndo: true, free: true, quiet: true }); auto.fails++; return; }
  auto = null; if (!S.won) toast('No more foundation moves');
}
document.querySelectorAll('[data-reward]').forEach(b => b.addEventListener('click', () => {
  if (!S || S.won || win) return; audio(); const id = b.dataset.reward;
  if (id === 'undo' && !undoStack.length) { toast('Nothing to undo'); return; }
  if (id === 'hint' && !bestMove() && !S.stock.length && !(S.waste.length && canRecycle())) { toast('No moves left — try Undo or a new deal'); return; }
  if (id === 'auto_complete' && !foundMove() && !S.stock.length && !S.waste.length) { toast('No foundation moves available'); return; }
  reward(id, id === 'hint' ? doHint : id === 'undo' ? doUndo : doAuto);
}));

// ---------- UI ----------
let started = false;
function startPlaying() { started = true; window.KroszPlaygama?.gameplayStart(); }
function hideAll() { document.querySelectorAll('.ov').forEach(o => o.classList.remove('show')); }
function openMenu() { window.KroszPlaygama?.gameplayStop(); syncMenu(); $('#menu').classList.add('show'); }
function syncMenu() {
  $('#d1').classList.toggle('on', cfg.draw === 1); $('#d3').classList.toggle('on', cfg.draw === 3);
  $('#sStd').classList.toggle('on', !cfg.vegas); $('#sVeg').classList.toggle('on', cfg.vegas);
  const inProg = S && S.moves > 0 && !S.won && !S.pend;
  $('#btnStart').innerHTML = inProg ? '&#9654; RESUME' : '&#9654; PLAY';
  const done = stats.daily[today()] != null; $('#dailyInfo').textContent = done ? '✓ Completed today • streak ' + stats.dailyStreak : 'Same winnable deal for everyone, every day';
  $('#menu').classList.remove('hidden');
}
function setCfg(k, v) { cfg[k] = v; saveCfg(); if (S && S.moves > 0 && !S.won) S.pend = true; syncMenu(); if (S && S.pend) $('#btnStart').innerHTML = '&#9654; NEW GAME'; }
$('#d1').onclick = () => setCfg('draw', 1); $('#d3').onclick = () => setCfg('draw', 3);
$('#sStd').onclick = () => setCfg('vegas', false); $('#sVeg').onclick = () => setCfg('vegas', true);
$('[data-action=start]').onclick = () => {
  audio(); SFX.click(); hideAll();
  if (!S || S.won || S.pend || (S.moves === 0 && (S.draw !== cfg.draw || S.vegas !== cfg.vegas || S.daily))) { if (S && S.pend) S.pend = false; newGame(false); }
  startPlaying();
};
$('#btnDaily').onclick = () => { audio(); SFX.click(); hideAll(); setTimeout(() => { newGame(true); startPlaying(); }, 30); };
$('#btnNew').onclick = () => { audio(); SFX.click(); newGame(false); startPlaying(); };
$('#btnMenu').onclick = () => { SFX.click(); openMenu(); };
$('#btnMute').onclick = () => { audio(); setMute(!cfg.mute); };
$('#btnAgain').onclick = () => { SFX.click(); hideAll(); newGame(S.daily ? false : false); startPlaying(); };
$('#btnWinMenu').onclick = () => { hideAll(); openMenu(); };
$('#btnStats').onclick = () => {
  const k = 'd' + cfg.draw + (cfg.vegas ? 'v' : 's'), bs = stats.bestScore[k], bt = stats.bestTime[k];
  const row = (a, b) => '<div><span>' + a + '</span><b>' + b + '</b></div>';
  $('#statBody').innerHTML = row('Games played', stats.played) + row('Games won', stats.wins) + row('Win rate', stats.played ? Math.round(stats.wins / stats.played * 100) + '%' : '-') +
    row('Current streak', stats.streak) + row('Best streak', stats.bestStreak) + row('Best score (' + (cfg.draw === 1 ? 'Draw 1' : 'Draw 3') + (cfg.vegas ? ' Vegas' : ' Std') + ')', bs != null ? (cfg.vegas ? '$' : '') + bs : '-') +
    row('Best time', bt != null ? fmtTime(bt) : '-') + row('Daily streak', stats.dailyStreak) + row('Dailies completed', Object.keys(stats.daily).length);
  $('#menu').classList.remove('show'); $('#stats').classList.add('show');
};
$('#btnStatsClose').onclick = () => { $('#stats').classList.remove('show'); openMenu(); };
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'h') $('[data-reward=hint]').click(); else if (k === 'u' || (k === 'z' && (e.ctrlKey || e.metaKey))) $('[data-reward=undo]').click();
  else if (k === 'a') $('[data-reward=auto_complete]').click(); else if (k === 'n') $('#btnNew').click(); else if (k === 'm') setMute(!cfg.mute); else if (k === 'escape') openMenu();
  else if (k === ' ' && !document.querySelector('.ov.show') && S && !win) { e.preventDefault(); drawStock(); }
});
window.addEventListener('krosz:pause', () => { paused = true; if (AC && AC.suspend) AC.suspend(); });
window.addEventListener('krosz:resume', () => { paused = false; last = now(); if (AC && !cfg.mute && AC.resume) AC.resume(); });

function frame(t) {
  requestAnimationFrame(frame);
  if (paused || !S) return;
  t = now(); const dt = Math.max(0, Math.min(.05, (t - last) / 1000)); last = t; T += dt;
  if (timerOn && !S.won && !document.querySelector('.ov.show')) { const f = Math.floor(S.time); S.time += dt; if (Math.floor(S.time) !== f) updHud(); }
  for (const p of sparks) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; } sparks = sparks.filter(p => p.life > 0);
  for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < 1);
  if (auto) stepAuto(dt);
  if (win) { stepCascade(dt); return; }
  buildItems(); render(dt);
}
setMute(cfg.mute); resize(); newGame(false); syncMenu(); requestAnimationFrame(frame);
})();
