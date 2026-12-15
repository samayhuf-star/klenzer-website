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
