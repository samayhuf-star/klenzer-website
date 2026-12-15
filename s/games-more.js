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
