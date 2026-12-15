(function () {
  var track = document.getElementById('track'); if (!track) return;
  var slides = track.children, n = slides.length, dots = document.querySelectorAll('#dots .dotb'), cur = 0, timer, hover = false;
  function go(i) { cur = (i + n) % n; track.scrollTo({ left: slides[cur].offsetLeft - track.offsetLeft, behavior: 'smooth' }); }
  function sync() { var i = Math.round(track.scrollLeft / track.clientWidth); if (i !== cur || true) { cur = Math.max(0, Math.min(n - 1, i)); } Array.prototype.forEach.call(dots, function (d, k) { d.classList.toggle('on', k === cur); }); }
  track.addEventListener('scroll', function () { clearTimeout(track._t); track._t = setTimeout(sync, 60); sync(); }, { passive: true });
  document.getElementById('prev').addEventListener('click', function () { go(cur - 1); restart(); });
  document.getElementById('next').addEventListener('click', function () { go(cur + 1); restart(); });
  Array.prototype.forEach.call(dots, function (d) { d.addEventListener('click', function () { go(+d.dataset.go); restart(); }); });
  function restart() { clearInterval(timer); if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; timer = setInterval(function () { if (!hover && !document.hidden) go(cur + 1); }, 5500); }
  ['mouseenter', 'focusin', 'touchstart'].forEach(function (e) { track.addEventListener(e, function () { hover = true; }, { passive: true }); });
  ['mouseleave', 'focusout', 'touchend'].forEach(function (e) { track.addEventListener(e, function () { hover = false; }, { passive: true }); });
  window.addEventListener('resize', function () { track.style.scrollBehavior = 'auto'; track.scrollLeft = slides[cur].offsetLeft - track.offsetLeft; track.style.scrollBehavior = ''; });
  restart(); sync();
  /* filters */
  var chips = document.querySelectorAll('.fchip'), cards = document.querySelectorAll('.gcard');
  Array.prototype.forEach.call(chips, function (c) {
    c.addEventListener('click', function () {
      var f = c.dataset.f;
      Array.prototype.forEach.call(chips, function (x) { var on = x === c; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      Array.prototype.forEach.call(cards, function (g) { g.hidden = !(f === 'all' || g.dataset.cat === f); });
    });
  });
})();

(function(){
var vs=[].slice.call(document.querySelectorAll('video.gvideo'));if(!vs.length)return;
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var sd=navigator.connection&&navigator.connection.saveData;if(rm||sd)return;
function setup(v){if(v._ready)return;v._ready=1;v.muted=true;v.defaultMuted=true;v.setAttribute('muted','');v.setAttribute('playsinline','');
 var s;if(v.canPlayType('video/mp4; codecs="avc1.42E01E"')){s=document.createElement('source');s.src=v.dataset.mp4;s.type='video/mp4';v.appendChild(s)}
 s=document.createElement('source');s.src=v.dataset.webm;s.type='video/webm';v.appendChild(s);
 v.addEventListener('playing',function(){v.classList.add('on')});v.load()}
function play(v){setup(v);var p=v.play();if(p&&p.catch)p.catch(function(){})}
if(!('IntersectionObserver' in window)){vs.forEach(play);return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting)play(v);else if(v._ready)v.pause()})},{rootMargin:'150px',threshold:.15});
vs.forEach(function(v){io.observe(v)});
['touchstart','click'].forEach(function(ev){document.addEventListener(ev,function(){vs.forEach(function(v){if(v._ready&&v.paused&&v.classList.contains('on')===false){var p=v.play();if(p&&p.catch)p.catch(function(){})}})},{once:true,passive:true})});
})();
