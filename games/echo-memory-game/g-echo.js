(function () {
  var pads = [].slice.call(document.querySelectorAll('.epad')), core = G.$('#ecore'), status = G.$('#estatus');
  var ov = G.$('#ov'), ovt = G.$('#ovt'), ovp = G.$('#ovp'), ovb = G.$('#ovb'), scoreEl = G.$('#score'), bestEl = G.$('#best'), soundB = G.$('#sound');
  var FREQ = [329.63, 261.63, 220, 164.81], KEYS = { '1': 0, '2': 1, '3': 2, '4': 3, q: 0, w: 1, a: 2, s: 3 };
  var seq = [], idx = 0, state = 'idle', best = G.get('echo.best', 0), sound = G.get('echo.sound', true), actx = null, timers = [];
  bestEl.textContent = best;

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function audio() {
    if (!sound) return null;
    try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; }
    return actx;
  }
  function tone(i, ms, bad) {
    var a = audio(); if (!a) return;
    try {
      var o = a.createOscillator(), g = a.createGain(), now = a.currentTime;
      o.type = bad ? 'sawtooth' : 'sine'; o.frequency.value = bad ? 110 : FREQ[i] * 1.5;
      g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.22, now + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, now + ms / 1000);
      o.connect(g); g.connect(a.destination); o.start(now); o.stop(now + ms / 1000 + 0.05);
    } catch (e) {}
  }
  function light(i, ms) { pads[i].classList.add('on'); tone(i, ms); later(function () { pads[i].classList.remove('on'); }, ms); }
  function setStatus(t) { status.textContent = t; }
  function setLock(l) { pads.forEach(function (p) { p.disabled = l; }); }
  function begin() {
    clearTimers(); seq = []; idx = 0; scoreEl.textContent = 0; ov.classList.remove('show'); audio();
    later(nextRound, 350);
  }
  function nextRound() {
    seq.push(Math.floor(Math.random() * 4)); idx = 0; state = 'show'; setLock(true); core.classList.remove('your');
    setStatus('Watch'); core.textContent = seq.length;
    var on = Math.max(200, 520 - seq.length * 18), gap = Math.max(110, 230 - seq.length * 6), t = 650;
    seq.forEach(function (p) { later(function () { light(p, on); }, t); t += on + gap; });
    later(function () { state = 'input'; setLock(false); core.classList.add('your'); setStatus('Your turn'); }, t);
  }
  function press(i) {
    if (state !== 'input') return;
    pads[i].classList.add('on'); later(function () { pads[i].classList.remove('on'); }, 160);
    try { navigator.vibrate && navigator.vibrate(8); } catch (e) {}
    if (i !== seq[idx]) return fail(i);
    tone(i, 240); idx++;
    if (idx === seq.length) {
      state = 'wait'; setLock(true); var s = seq.length; scoreEl.textContent = s; setStatus('Nice!');
      if (s > best) { best = s; G.set('echo.best', best); bestEl.textContent = best; }
      later(nextRound, 800);
    }
  }
  function fail(i) {
    state = 'over'; setLock(true); tone(i, 420, true); setStatus('Wrong pad'); core.classList.remove('your');
    var done = seq.length - 1; pads[seq[idx]].classList.add('hint');
    document.getElementById('eboard').classList.add('shake');
    later(function () { document.getElementById('eboard').classList.remove('shake'); }, 400);
    later(function () {
      pads[seq[idx]].classList.remove('hint');
      ovt.textContent = 'Game over'; ovp.textContent = 'You repeated ' + done + ' step' + (done === 1 ? '' : 's') + (done && done >= best ? ' - new best!' : '. Best ' + best + '.'); ovb.textContent = 'Play again'; ov.classList.add('show');
    }, 1100);
  }
  pads.forEach(function (p, i) { p.addEventListener('pointerdown', function (e) { e.preventDefault(); press(i); }); p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); press(i); } }); });
  document.addEventListener('keydown', function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k in KEYS && state === 'input') { e.preventDefault(); press(KEYS[k]); }
    else if ((e.key === ' ' || e.key === 'Enter') && state === 'idle' && e.target.tagName !== 'BUTTON') { e.preventDefault(); begin(); }
  });
  ovb.addEventListener('click', begin);
  function paintSound() { soundB.textContent = sound ? '\u{1F50A} Sound on' : '\u{1F507} Sound off'; soundB.setAttribute('aria-pressed', sound ? 'true' : 'false'); }
  soundB.addEventListener('click', function () { sound = !sound; G.set('echo.sound', sound); paintSound(); if (sound) tone(0, 160); });
  paintSound(); setLock(true); setStatus('Ready'); core.textContent = '';
  ovt.textContent = 'Echo Memory'; ovp.textContent = 'Watch the pads light up, then repeat the pattern. It grows by one step each round.'; ovb.textContent = 'Play'; ov.classList.add('show');

  window.__kzReward = { can: function () { return state === 'over' && seq.length > 0; }, apply: function () {
    if (state !== 'over') return false;
    clearTimers(); ov.classList.remove('show'); seq.pop(); nextRound(); return true; } };
})();
