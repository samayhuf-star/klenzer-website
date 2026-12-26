/* Klenzer.online Shared 50-Language In-Game Localization Module (i18n.js)
 * Ultra-lightweight core: embeds 50-language metadata only, lazy-loads /games/shared/i18n/<code>.json on demand.
 * Auto-detect: ?lang= -> localStorage -> portal SDK -> navigator.language -> en.
 * RTL support for ar, ur, fa, he (canvas stays LTR).
 * Exposes window.KlenzerI18n = { lang, dir, LANGUAGES, t, setLang, getLang, translateDOM }.
 */
(function (W, D) {
  'use strict';
  if (W.KlenzerI18n && W.KlenzerI18n._loaded) return;

  var STORAGE_KEY = 'klenzer_lang';
  var CACHE_PREFIX = 'kz_i18n_v2_';
  var JSON_BASE = '/games/shared/i18n/';
  var LANGUAGES = [{"code":"en","name":"English","native":"English","flag":"🇺🇸","dir":"ltr"},{"code":"zh","name":"Chinese","native":"中文","flag":"🇨🇳","dir":"ltr"},{"code":"hi","name":"Hindi","native":"हिन्दी","flag":"🇮🇳","dir":"ltr"},{"code":"es","name":"Spanish","native":"Español","flag":"🇪🇸","dir":"ltr"},{"code":"fr","name":"French","native":"Français","flag":"🇫🇷","dir":"ltr"},{"code":"ar","name":"Arabic","native":"العربية","flag":"🇸🇦","dir":"rtl"},{"code":"bn","name":"Bengali","native":"বাংলা","flag":"🇧🇩","dir":"ltr"},{"code":"pt","name":"Portuguese","native":"Português","flag":"🇧🇷","dir":"ltr"},{"code":"ru","name":"Russian","native":"Русский","flag":"🇷🇺","dir":"ltr"},{"code":"ur","name":"Urdu","native":"اردو","flag":"🇵🇰","dir":"rtl"},{"code":"id","name":"Indonesian","native":"Bahasa Indonesia","flag":"🇮🇩","dir":"ltr"},{"code":"de","name":"German","native":"Deutsch","flag":"🇩🇪","dir":"ltr"},{"code":"ja","name":"Japanese","native":"日本語","flag":"🇯🇵","dir":"ltr"},{"code":"tr","name":"Turkish","native":"Türkçe","flag":"🇹🇷","dir":"ltr"},{"code":"vi","name":"Vietnamese","native":"Tiếng Việt","flag":"🇻🇳","dir":"ltr"},{"code":"ko","name":"Korean","native":"한국어","flag":"🇰🇷","dir":"ltr"},{"code":"it","name":"Italian","native":"Italiano","flag":"🇮🇹","dir":"ltr"},{"code":"th","name":"Thai","native":"ไทย","flag":"🇹🇭","dir":"ltr"},{"code":"pl","name":"Polish","native":"Polski","flag":"🇵🇱","dir":"ltr"},{"code":"nl","name":"Dutch","native":"Nederlands","flag":"🇳🇱","dir":"ltr"},{"code":"ta","name":"Tamil","native":"தமிழ்","flag":"🇮🇳","dir":"ltr"},{"code":"te","name":"Telugu","native":"తెలుగు","flag":"🇮🇳","dir":"ltr"},{"code":"mr","name":"Marathi","native":"मराठी","flag":"🇮🇳","dir":"ltr"},{"code":"gu","name":"Gujarati","native":"ગુજરાતી","flag":"🇮🇳","dir":"ltr"},{"code":"pa","name":"Punjabi","native":"ਪੰਜਾਬੀ","flag":"🇮🇳","dir":"ltr"},{"code":"kn","name":"Kannada","native":"ಕನ್ನಡ","flag":"🇮🇳","dir":"ltr"},{"code":"ml","name":"Malayalam","native":"മലയാളം","flag":"🇮🇳","dir":"ltr"},{"code":"tl","name":"Tagalog","native":"Tagalog","flag":"🇵🇭","dir":"ltr"},{"code":"ms","name":"Malay","native":"Bahasa Melayu","flag":"🇲🇾","dir":"ltr"},{"code":"uk","name":"Ukrainian","native":"Українська","flag":"🇺🇦","dir":"ltr"},{"code":"ro","name":"Romanian","native":"Română","flag":"🇷🇴","dir":"ltr"},{"code":"cs","name":"Czech","native":"Čeština","flag":"🇨🇿","dir":"ltr"},{"code":"el","name":"Greek","native":"Ελληνικά","flag":"🇬🇷","dir":"ltr"},{"code":"sv","name":"Swedish","native":"Svenska","flag":"🇸🇪","dir":"ltr"},{"code":"hu","name":"Hungarian","native":"Magyar","flag":"🇭🇺","dir":"ltr"},{"code":"fa","name":"Persian","native":"فارسی","flag":"🇮🇷","dir":"rtl"},{"code":"he","name":"Hebrew","native":"עברית","flag":"🇮🇱","dir":"rtl"},{"code":"no","name":"Norwegian","native":"Norsk","flag":"🇳🇴","dir":"ltr"},{"code":"da","name":"Danish","native":"Dansk","flag":"🇩🇰","dir":"ltr"},{"code":"fi","name":"Finnish","native":"Suomi","flag":"🇫🇮","dir":"ltr"},{"code":"sk","name":"Slovak","native":"Slovenčina","flag":"🇸🇰","dir":"ltr"},{"code":"bg","name":"Bulgarian","native":"Български","flag":"🇧🇬","dir":"ltr"},{"code":"hr","name":"Croatian","native":"Hrvatski","flag":"🇭🇷","dir":"ltr"},{"code":"sr","name":"Serbian","native":"Српски","flag":"🇷🇸","dir":"ltr"},{"code":"ca","name":"Catalan","native":"Català","flag":"🇪🇸","dir":"ltr"},{"code":"sw","name":"Swahili","native":"Kiswahili","flag":"🇰🇪","dir":"ltr"},{"code":"ne","name":"Nepali","native":"नेपाली","flag":"🇳🇵","dir":"ltr"},{"code":"si","name":"Sinhala","native":"සිංහල","flag":"🇱🇰","dir":"ltr"},{"code":"km","name":"Khmer","native":"ខ្មែរ","flag":"🇰🇭","dir":"ltr"},{"code":"my","name":"Burmese","native":"မြန်မာ","flag":"🇲🇲","dir":"ltr"}];

  var LANG_MAP = {};
  for (var i = 0; i < LANGUAGES.length; i++) LANG_MAP[LANGUAGES[i].code] = LANGUAGES[i];

  var DICT = {};
  var INFLIGHT = {};

  function normLang(raw) {
    if (!raw || typeof raw !== 'string') return null;
    var s = raw.trim().toLowerCase().replace(/_/g, '-');
    if (LANG_MAP[s]) return s;
    var base = s.split('-')[0];
    if (base === 'fil') base = 'tl';
    if (base === 'iw') base = 'he';
    if (base === 'nb' || base === 'nn') base = 'no';
    if (LANG_MAP[base]) return base;
    return null;
  }

  function detectLang() {
    try {
      var sp = new URLSearchParams(W.location.search);
      var q = normLang(sp.get('lang'));
      if (q) return q;
    } catch (e) {}
    try {
      var ls = normLang(W.localStorage.getItem(STORAGE_KEY));
      if (ls) return ls;
    } catch (e) {}
    try {
      var sdkLang =
        (W.ysdk && W.ysdk.environment && W.ysdk.environment.i18n && W.ysdk.environment.i18n.lang) ||
        (W.bridge && W.bridge.platform && W.bridge.platform.language) ||
        (W.KroszPlaygama && W.KroszPlaygama.language) ||
        (W.CrazyGames && W.CrazyGames.SDK && W.CrazyGames.SDK.environment && W.CrazyGames.SDK.environment.locale);
      var sl = normLang(sdkLang);
      if (sl) return sl;
    } catch (e) {}
    try {
      var navs = (W.navigator.languages && W.navigator.languages.length) ? W.navigator.languages : [W.navigator.language];
      for (var k = 0; k < navs.length; k++) {
        var nl = normLang(navs[k]);
        if (nl) return nl;
      }
    } catch (e) {}
    return 'en';
  }

  function loadDict(code, cb) {
    if (!code || code === 'en') { if (cb) cb(); return; }
    if (DICT[code]) { if (cb) cb(); return; }
    try {
      var cached = W.sessionStorage.getItem(CACHE_PREFIX + code);
      if (cached) {
        DICT[code] = JSON.parse(cached);
        if (cb) cb();
        return;
      }
    } catch (e) {}
    if (INFLIGHT[code]) {
      if (cb) INFLIGHT[code].push(cb);
      return;
    }
    INFLIGHT[code] = cb ? [cb] : [];
    var finish = function () {
      var q = INFLIGHT[code] || [];
      delete INFLIGHT[code];
      for (var j = 0; j < q.length; j++) { try { q[j](); } catch (e) {} }
    };
    if (typeof W.fetch === 'function') {
      W.fetch(JSON_BASE + code + '.json', { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (data && typeof data === 'object') {
            DICT[code] = data;
            try { W.sessionStorage.setItem(CACHE_PREFIX + code, JSON.stringify(data)); } catch (e) {}
          }
          finish();
        })
        .catch(finish);
    } else {
      finish();
    }
  }

  var currentLang = detectLang();
  var origText = typeof WeakMap === 'function' ? new WeakMap() : null;
  var origAttrs = typeof WeakMap === 'function' ? new WeakMap() : null;
  var translating = false;

  function applyCase(orig, trans) {
    if (!orig || !trans) return trans;
    if (orig === orig.toUpperCase() && orig !== orig.toLowerCase()) return trans.toUpperCase();
    return trans;
  }

  function translateString(raw, lang) {
    var l = lang || currentLang;
    if (l === 'en' || !raw) return raw;
    var map = DICT[l];
    if (!map) return raw;
    var trimmed = raw.trim();
    if (!trimmed || trimmed.length > 48) return raw;
    var idx = raw.indexOf(trimmed);
    var lead = raw.slice(0, idx);
    var trail = raw.slice(idx + trimmed.length);
    var lower = trimmed.toLowerCase();

    if (map[lower]) return lead + applyCase(trimmed, map[lower]) + trail;

    var pm = trimmed.match(/^([A-Za-z][A-Za-z0-9 ']+?)([:!?.]+)$/);
    if (pm) {
      var pk = pm[1].trim().toLowerCase();
      if (map[pk]) return lead + applyCase(pm[1], map[pk]) + pm[2] + trail;
    }

    var nm = trimmed.match(/^(level|score|best|high score|best score|wave|round|moves|lives|coins|gold|time|combo|streak|balls|mines)([ :]+)([0-9.,x+%]+)$/i);
    if (nm) {
      var key = nm[1].toLowerCase();
      if (map[key]) return lead + applyCase(nm[1], map[key]) + nm[2] + nm[3] + trail;
    }
    return raw;
  }

  function skipElement(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'PRE' || tag === 'SVG' || tag === 'CANVAS' || tag === 'TEXTAREA') return true;
    if (el.id === 'kz-i18n-ui' || (el.closest && el.closest('#kz-i18n-ui'))) return true;
    if (el.getAttribute && el.getAttribute('data-i18n-skip') === '1') return true;
    return false;
  }

  function translateTextNode(node) {
    var parent = node.parentElement;
    if (!parent || skipElement(parent)) return;
    var original = origText ? origText.get(node) : undefined;
    if (original === undefined) {
      original = node.nodeValue;
      if (origText) origText.set(node, original);
    }
    var next = currentLang === 'en' ? original : translateString(original, currentLang);
    if (node.nodeValue !== next) node.nodeValue = next;
  }

  var TRANS_ATTRS = ['placeholder', 'aria-label', 'title'];
  function translateAttrs(el) {
    if (skipElement(el)) return;
    var saved = origAttrs ? origAttrs.get(el) : null;
    for (var i = 0; i < TRANS_ATTRS.length; i++) {
      var attr = TRANS_ATTRS[i];
      if (!el.hasAttribute(attr)) continue;
      var cur = el.getAttribute(attr);
      if (!saved) { saved = {}; if (origAttrs) origAttrs.set(el, saved); }
      if (saved[attr] === undefined) saved[attr] = cur;
      var next = currentLang === 'en' ? saved[attr] : translateString(saved[attr], currentLang);
      if (cur !== next) el.setAttribute(attr, next);
    }
  }

  function translateDOM(root) {
    if (translating) return;
    if (D.documentElement.getAttribute('data-kz-static-lang') === '1') return;
    translating = true;
    try {
      var target = root || D.body;
      if (!target) return;
      var walker = D.createTreeWalker(target, 4 | 1, {
        acceptNode: function (n) {
          if (n.nodeType === 1) return skipElement(n) ? 2 : 1;
          return 1;
        }
      });
      var n = walker.nextNode();
      while (n) {
        if (n.nodeType === 3) translateTextNode(n);
        else if (n.nodeType === 1) translateAttrs(n);
        n = walker.nextNode();
      }
      if (target.nodeType === 1) translateAttrs(target);
    } catch (e) {} finally {
      translating = false;
    }
  }

  function injectStyles() {
    if (D.getElementById('kz-i18n-style')) return;
    var st = D.createElement('style');
    st.id = 'kz-i18n-style';
    st.textContent =
      'canvas{direction:ltr!important}' +
      '#kz-i18n-ui{position:fixed;right:10px;bottom:52px;z-index:2147483000;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;direction:ltr!important;user-select:none}' +
      'body.kz-standalone #kz-i18n-ui{bottom:10px;right:10px}' +
      '#kz-i18n-btn{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(15,20,38,.88);color:#eef1ff;font-size:12px;font-weight:700;cursor:pointer;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 4px 14px rgba(0,0,0,.35);transition:transform .12s,background .15s,border-color .15s;line-height:1}' +
      '#kz-i18n-btn:hover,#kz-i18n-btn:focus-visible{background:rgba(30,38,70,.96);border-color:#22d3ee;transform:translateY(-1px);outline:none}' +
      '#kz-i18n-pop{display:none;position:absolute;right:0;bottom:38px;width:308px;max-width:calc(100vw - 20px);max-height:min(410px,68vh);flex-direction:column;padding:8px;border-radius:14px;background:rgba(13,18,36,.97);border:1px solid rgba(255,255,255,.16);box-shadow:0 12px 32px rgba(0,0,0,.58);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}' +
      '#kz-i18n-pop.open{display:flex}' +
      '#kz-i18n-search{width:100%;padding:7px 10px;margin-bottom:7px;border-radius:9px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#eef1ff;font-size:12px;outline:none}' +
      '#kz-i18n-search:focus{border-color:#22d3ee}' +
      '#kz-i18n-grid{display:grid;grid-template-columns:1fr 1fr;gap:5px;overflow-y:auto;padding-right:2px}' +
      '.kz-lopt{display:flex;align-items:center;gap:6px;padding:7px 8px;border-radius:9px;border:1px solid transparent;background:rgba(255,255,255,.04);color:#e6ebff;font-size:12px;cursor:pointer;text-align:left;transition:background .12s,border-color .12s;min-width:0}' +
      '.kz-lopt:hover{background:rgba(109,94,252,.22);border-color:rgba(109,94,252,.5)}' +
      '.kz-lopt.active{background:rgba(109,94,252,.38);border-color:#22d3ee;font-weight:700}' +
      '.kz-lopt .kz-fl{font-size:15px;line-height:1;flex:none}' +
      '.kz-lopt .kz-nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '@media(max-width:480px){#kz-i18n-pop{width:274px}}';
    (D.head || D.documentElement).appendChild(st);
  }

  function applyDocLang() {
    var info = LANG_MAP[currentLang] || LANG_MAP.en;
    D.documentElement.lang = info.code;
    D.documentElement.dir = info.dir;
    var btn = D.getElementById('kz-i18n-btn');
    if (btn) {
      btn.innerHTML = '<span>' + info.flag + '</span><span>' + info.code.toUpperCase() + '</span>';
      btn.setAttribute('aria-label', 'Language: ' + info.native);
    }
    var opts = D.querySelectorAll('.kz-lopt');
    for (var i = 0; i < opts.length; i++) {
      opts[i].classList.toggle('active', opts[i].getAttribute('data-lang') === info.code);
    }
  }

  function syncIframes(lang) {
    try {
      var frames = D.querySelectorAll('iframe');
      for (var i = 0; i < frames.length; i++) {
        try {
          if (frames[i].contentWindow) frames[i].contentWindow.postMessage({ type: 'klenzer:lang', lang: lang }, '*');
        } catch (e) {}
      }
    } catch (e) {}
  }

  function emitChange(c) {
    try {
      var info = LANG_MAP[c] || LANG_MAP.en;
      W.dispatchEvent(new CustomEvent('klenzer:langchange', { detail: { lang: c, dir: info.dir } }));
    } catch (e) {}
  }

  function setLang(code, opts) {
    var c = normLang(code) || 'en';
    opts = opts || {};
    currentLang = c;
    try { W.localStorage.setItem(STORAGE_KEY, c); } catch (e) {}
    if (!opts.noUrl) {
      try {
        var u = new URL(W.location.href);
        u.searchParams.set('lang', c);
        W.history.replaceState(W.history.state, '', u.pathname + u.search + u.hash);
      } catch (e) {}
    }
    applyDocLang();
    if (!opts.noSync) syncIframes(c);
    if (c === 'en') {
      translateDOM(D.body);
      emitChange(c);
    } else {
      loadDict(c, function () {
        if (currentLang === c) {
          translateDOM(D.body);
          emitChange(c);
        }
      });
    }
    return c;
  }

  function mountSwitcher() {
    if (D.getElementById('kz-i18n-ui')) return;
    if (D.documentElement.getAttribute('data-kz-static-lang') === '1') return;
    try {
      if (W.self !== W.top && W.location.origin === W.top.location.origin) return;
    } catch (e) {}

    injectStyles();
    if (!D.querySelector('.morebar')) D.body.classList.add('kz-standalone');

    var wrap = D.createElement('div');
    wrap.id = 'kz-i18n-ui';
    wrap.setAttribute('data-i18n-skip', '1');

    var info = LANG_MAP[currentLang] || LANG_MAP.en;
    var btn = D.createElement('button');
    btn.id = 'kz-i18n-btn';
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Language: ' + info.native);
    btn.innerHTML = '<span>' + info.flag + '</span><span>' + info.code.toUpperCase() + '</span>';

    var pop = D.createElement('div');
    pop.id = 'kz-i18n-pop';

    var search = D.createElement('input');
    search.id = 'kz-i18n-search';
    search.type = 'search';
    search.placeholder = 'Search 50 languages...';
    search.setAttribute('aria-label', 'Search 50 languages');
    search.addEventListener('click', function (ev) { ev.stopPropagation(); });

    var grid = D.createElement('div');
    grid.id = 'kz-i18n-grid';
    grid.setAttribute('role', 'listbox');

    var items = [];
    for (var i = 0; i < LANGUAGES.length; i++) {
      var L = LANGUAGES[i];
      var b = D.createElement('button');
      b.type = 'button';
      b.className = 'kz-lopt' + (L.code === currentLang ? ' active' : '');
      b.setAttribute('data-lang', L.code);
      b.setAttribute('data-q', (L.name + ' ' + L.native + ' ' + L.code).toLowerCase());
      b.setAttribute('role', 'option');
      b.setAttribute('dir', L.dir);
      b.innerHTML = '<span class="kz-fl">' + L.flag + '</span><span class="kz-nm">' + L.native + '</span>';
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        setLang(this.getAttribute('data-lang'));
        pop.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      });
      grid.appendChild(b);
      items.push(b);
    }

    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      for (var k = 0; k < items.length; k++) {
        items[k].style.display = (!q || items[k].getAttribute('data-q').indexOf(q) >= 0) ? '' : 'none';
      }
    });

    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var open = pop.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) setTimeout(function () { try { search.focus(); } catch (e) {} }, 20);
    });
    D.addEventListener('click', function () {
      if (pop.classList.contains('open')) {
        pop.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
    D.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && pop.classList.contains('open')) {
        pop.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    pop.appendChild(search);
    pop.appendChild(grid);
    wrap.appendChild(pop);
    wrap.appendChild(btn);
    D.body.appendChild(wrap);
  }

  W.addEventListener('message', function (ev) {
    try {
      if (ev && ev.data && ev.data.type === 'klenzer:lang' && ev.data.lang) {
        var next = normLang(ev.data.lang);
        if (next && next !== currentLang) setLang(next, { noSync: true, noUrl: true });
      }
    } catch (e) {}
  });

  W.KlenzerI18n = {
    _loaded: true,
    LANGUAGES: LANGUAGES,
    get lang() { return currentLang; },
    get dir() { return (LANG_MAP[currentLang] || LANG_MAP.en).dir; },
    getLang: function () { return currentLang; },
    t: function (key, fallback) {
      var res = translateString(String(key || ''), currentLang);
      if (res !== key) return res;
      return fallback !== undefined ? fallback : key;
    },
    setLang: setLang,
    translateDOM: translateDOM
  };

  function boot() {
    applyDocLang();
    if (D.documentElement.getAttribute('data-kz-static-lang') === '1') return;
    injectStyles();
    mountSwitcher();
    if (currentLang !== 'en') {
      loadDict(currentLang, function () {
        translateDOM(D.body);
        emitChange(currentLang);
      });
    } else {
      translateDOM(D.body);
    }

    var pending = false;
    var schedule = W.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
    if (typeof MutationObserver === 'function' && D.body) {
      var mo = new MutationObserver(function (muts) {
        if (translating || currentLang === 'en' || !DICT[currentLang] || pending) return;
        for (var i = 0; i < muts.length; i++) {
          var t = muts[i].target;
          if (t && (t.id === 'kz-i18n-ui' || (t.closest && t.closest('#kz-i18n-ui')))) continue;
          pending = true;
          schedule(function () { pending = false; translateDOM(D.body); });
          break;
        }
      });
      mo.observe(D.body, { childList: true, subtree: true, characterData: true });
    }
  }

  try { applyDocLang(); } catch (e) {}
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window, document);
