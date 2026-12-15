/* Shared helpers for klenzer.online browser games. Storage is always wrapped: it can throw or come back empty. */
window.G = {
  get: function (k, d) { try { var v = localStorage.getItem('kz.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem('kz.' + k, JSON.stringify(v)); } catch (e) {} },
  $: function (s, r) { return (r || document).querySelector(s); },
  toast: function (msg) {
    var t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show'); clearTimeout(G._tt);
    G._tt = setTimeout(function () { t.classList.remove('show'); }, 1800);
  },
  /* Swipe detection on an element. cb gets 'left' | 'right' | 'up' | 'down'. */
  swipe: function (el, cb, min) {
    min = min || 24; var sx, sy, active = false;
    el.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) return; active = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchmove', function (e) { if (active) e.preventDefault(); }, { passive: false });
    el.addEventListener('touchend', function (e) {
      if (!active) return; active = false;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < min) return;
      cb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    }, { passive: true });
  },
  /* Press-and-hold repeat for on-screen buttons. */
  hold: function (el, fn, delay, rate) {
    var t1, t2;
    function stop() { clearTimeout(t1); clearInterval(t2); }
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); fn(); stop(); t1 = setTimeout(function () { t2 = setInterval(fn, rate || 70); }, delay || 180); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { el.addEventListener(n, stop); });
  }
};

/* First-visit "how to play" tips. Shown once per game on this device, then remembered.
   steps: [[emoji, title, text], ...]. Skip (or the close button, Escape, or tapping outside the card) ends it for good. */
G.tips = function (id, steps) {
  if (!steps || !steps.length || G.get('tips.' + id, false) || G._tipsSeen === id) return;
  var i = 0, prevFocus = document.activeElement, ov = document.createElement('div');
  ov.className = 'tipsov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'How to play');
  ov.innerHTML = '<div class="tipscard"><button type="button" class="tipsx" aria-label="Skip tips">&times;</button>' +
    '<div class="tipsico" aria-hidden="true"></div><h2 class="tipsh"></h2><p class="tipsp"></p><div class="tipsdots" aria-hidden="true"></div>' +
    '<div class="tipsrow"><button type="button" class="btn tipsskip">Skip</button><button type="button" class="btn pri tipsnext"></button></div></div>';
  var q = function (s) { return ov.querySelector(s); }, next = q('.tipsnext');
  function render() {
    var s = steps[i];
    q('.tipsico').textContent = s[0]; q('.tipsh').textContent = s[1]; q('.tipsp').textContent = s[2];
    q('.tipsdots').innerHTML = steps.map(function (_, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join('');
    next.textContent = i === steps.length - 1 ? "Let's play" : 'Next';
    q('.tipsskip').style.visibility = i === steps.length - 1 ? 'hidden' : 'visible';
  }
  function close() {
    G.set('tips.' + id, 1); G._tipsSeen = id;
    window.removeEventListener('keydown', trap, true); ov.remove();
    try { if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true }); } catch (e) {}
  }
  function go() { if (i < steps.length - 1) { i++; render(); } else close(); }
  function trap(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { if (document.activeElement && document.activeElement.tagName === 'BUTTON' && e.key !== 'ArrowRight') { e.stopImmediatePropagation(); return; } e.preventDefault(); e.stopImmediatePropagation(); go(); return; }
    if (e.key !== 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); }
  }
  next.addEventListener('click', go);
  q('.tipsskip').addEventListener('click', close); q('.tipsx').addEventListener('click', close);
  ov.addEventListener('pointerdown', function (e) { if (e.target === ov) close(); });
  window.addEventListener('keydown', trap, true);
  render(); document.body.appendChild(ov); next.focus({ preventScroll: true });
};
