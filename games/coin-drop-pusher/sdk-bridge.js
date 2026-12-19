/* Dual-SDK bridge: Telegram Mini App + Facebook Instant Games + clean browser fallback.
   Exposes window.TGFB. Configure live IDs via window.TGFB_CONFIG (set in index.html). */
(function () {
  'use strict';
  var CFG = window.TGFB_CONFIG = Object.assign({
    slug: 'game', title: 'Game', gameUrl: '',
    botUsername: '', appShortName: '', useInlineQuery: false,   // Telegram deep-link / inline share
    adsgramBlockId: '', adsgramInterstitialBlockId: '',          // Adsgram live block IDs (TG ads)
    starsInvoiceLinks: {},                                      // Telegram Stars: {itemId: invoiceLink}
    fbInterstitialPlacementId: '', fbRewardedPlacementId: '',   // FB placement IDs "APPID_PLACEMENT"
    interstitialEvery: 3
  }, window.TGFB_CONFIG || {});
  if (!CFG.gameUrl) CFG.gameUrl = location.origin + location.pathname;

  var TG_URL = 'https://telegram.org/js/telegram-web-app.js';
  var FB_URL = 'https://connect.facebook.net/en_US/fbinstant.7.1.js';
  var ADSGRAM_URL = 'https://sad.adsgram.ai/js/sad.min.js';
  var KEY = 'tgfb_' + CFG.slug;
  var T = window.TGFB = { platform: 'web', playerName: '' };
  var tgApp = null, adsgram = null, adsgramI = null;

  function loadScript(src, ms) {
    return new Promise(function (res) {
      var s = document.createElement('script'), done = false;
      function fin(v) { if (!done) { done = true; res(v); } }
      s.src = src; s.async = true; s.onload = function () { fin(true); }; s.onerror = function () { fin(false); };
      setTimeout(function () { fin(false); }, ms || 4000);
      document.head.appendChild(s);
    });
  }
  var hs = (location.hash || '') + (location.search || '');
  var inTG = /tgWebAppData|tgWebAppVersion|tgWebAppPlatform/.test(hs) || !!window.TelegramWebviewProxy ||
    !!(window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData);
  var inFB = !!window.FBInstant || /(^|\.)fbsbx\.com$/.test(location.hostname) || /[?&]fb_instant=1/.test(location.search);

  T.init = function () {
    return (async function () {
      try {
        if (inTG && (window.Telegram || await loadScript(TG_URL)) && window.Telegram && window.Telegram.WebApp) {
          tgApp = window.Telegram.WebApp; T.platform = 'telegram';
          try { tgApp.ready(); tgApp.expand(); } catch (e) {}
          try { if (tgApp.disableVerticalSwipes) tgApp.disableVerticalSwipes(); } catch (e) {}
          try { tgApp.setHeaderColor && tgApp.setHeaderColor('#07071a'); tgApp.setBackgroundColor && tgApp.setBackgroundColor('#07071a'); } catch (e) {}
          var u = tgApp.initDataUnsafe && tgApp.initDataUnsafe.user; if (u) T.playerName = u.first_name || '';
          if (CFG.adsgramBlockId && await loadScript(ADSGRAM_URL) && window.Adsgram) {
            try { adsgram = window.Adsgram.init({ blockId: CFG.adsgramBlockId });
              if (CFG.adsgramInterstitialBlockId) adsgramI = window.Adsgram.init({ blockId: CFG.adsgramInterstitialBlockId }); } catch (e) {}
          }
        } else if (inFB && (window.FBInstant || await loadScript(FB_URL)) && window.FBInstant) {
          await window.FBInstant.initializeAsync(); T.platform = 'facebook';
          try { T.playerName = window.FBInstant.player.getName() || ''; } catch (e) {}
        }
      } catch (e) { T.platform = 'web'; }
      return T.platform;
    })();
  };
  T.progress = function (p) { if (T.platform === 'facebook') { try { window.FBInstant.setLoadingProgress(p); } catch (e) {} } };
  T.start = async function () {
    if (T.platform === 'facebook') { try { await window.FBInstant.startGameAsync(); } catch (e) {} }
  };

  /* ---------- persistence ---------- */
  function lsGet() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function lsSet(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  T.load = function () {
    return new Promise(function (res) {
      var t = setTimeout(function () { res(lsGet()); }, 2500);
      function ok(v) { clearTimeout(t); res(v || lsGet()); }
      try {
        if (T.platform === 'telegram' && tgApp.CloudStorage && tgApp.isVersionAtLeast && tgApp.isVersionAtLeast('6.9')) {
          tgApp.CloudStorage.getItem('save', function (err, v) { var o = null; try { o = v ? JSON.parse(v) : null; } catch (e) {} ok(err ? null : o); });
        } else if (T.platform === 'facebook') {
          window.FBInstant.player.getDataAsync(['save']).then(function (d) { ok(d && d.save); }, function () { ok(null); });
        } else ok(null);
      } catch (e) { ok(null); }
    });
  };
  T.save = function (obj) {
    lsSet(obj);
    try {
      if (T.platform === 'telegram' && tgApp.CloudStorage && tgApp.isVersionAtLeast && tgApp.isVersionAtLeast('6.9')) tgApp.CloudStorage.setItem('save', JSON.stringify(obj), function () {});
      else if (T.platform === 'facebook') window.FBInstant.player.setDataAsync({ save: obj }).catch(function () {});
    } catch (e) {}
  };

  /* ---------- haptics ---------- */
  T.haptic = function (kind) {
    try {
      if (T.platform === 'telegram' && tgApp.HapticFeedback) {
        if (kind === 'success' || kind === 'error' || kind === 'warning') tgApp.HapticFeedback.notificationOccurred(kind);
        else tgApp.HapticFeedback.impactOccurred(kind || 'light');
      } else if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) {
        navigator.vibrate(kind === 'heavy' || kind === 'error' ? 40 : kind === 'medium' || kind === 'success' ? 20 : 8);
      }
    } catch (e) {}
  };

  /* ---------- toast ---------- */
  var toastEl, toastT;
  T.toast = function (m) {
    if (!toastEl) { toastEl = document.getElementById('toast') || document.createElement('div'); if (!toastEl.parentNode) { toastEl.id = 'tgfb-toast'; document.body.appendChild(toastEl); } }
    toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  };

  /* ---------- ads ---------- */
  function fallbackAd(label) {
    return new Promise(function (res) {
      var d = document.createElement('div'); d.className = 'adm';
      d.innerHTML = '<div><b>Sponsored video (demo)</b><p style="opacity:.7;font-size:13px">' + label + '</p><div class="bar"><i></i></div><button type="button">Skip</button></div>';
      (document.getElementById('app') || document.body).appendChild(d);
      var bar = d.querySelector('i'), btn = d.querySelector('button'), done = false;
      function fin(v) { if (done) return; done = true; d.remove(); res(v); }
      requestAnimationFrame(function () { requestAnimationFrame(function () { bar.style.width = '100%'; }); });
      btn.onclick = function () { fin(false); };
      setTimeout(function () { fin(true); }, 1400);
    });
  }
  T.showRewarded = async function (reason) {
    var label = { revive: 'Watch to revive', coins: 'Watch for 2x coins', undo: 'Watch to undo', hint: 'Watch for a hint', life: 'Watch for an extra life' }[reason] || 'Watch for a reward';
    try {
      if (T.platform === 'telegram' && adsgram) { var r = await adsgram.show(); return !!(r && r.done !== false); }
      if (T.platform === 'facebook' && CFG.fbRewardedPlacementId) {
        var ad = await window.FBInstant.getRewardedVideoAsync(CFG.fbRewardedPlacementId); await ad.loadAsync(); await ad.showAsync(); return true;
      }
    } catch (e) { if (T.platform !== 'web') return false; }
    return fallbackAd(label);
  };
  T.showInterstitial = async function () {
    try {
      if (T.platform === 'telegram' && adsgramI) await adsgramI.show();
      else if (T.platform === 'facebook' && CFG.fbInterstitialPlacementId) {
        var ad = await window.FBInstant.getInterstitialAdAsync(CFG.fbInterstitialPlacementId); await ad.loadAsync(); await ad.showAsync();
      }
    } catch (e) {}
  };
  T.purchaseStars = function (item) {
    var link = CFG.starsInvoiceLinks && CFG.starsInvoiceLinks[item];
    if (T.platform === 'telegram' && link && tgApp.openInvoice) { tgApp.openInvoice(link, function () {}); return true; }
    T.toast('Telegram Stars purchase not configured'); return false;
  };

  /* ---------- challenges ---------- */
  T.getChallenge = async function () {
    try {
      var p = new URLSearchParams(location.search), b = parseInt(p.get('beat'), 10);
      if (T.platform === 'facebook') { var d = window.FBInstant.getEntryPointData(); if (d && d.score) return { score: +d.score, name: d.name || 'Friend' }; }
      if (T.platform === 'telegram') {
        var sp = (tgApp.initDataUnsafe && tgApp.initDataUnsafe.start_param) || ''; var m = /^b(\d+)/.exec(sp); if (m) return { score: +m[1], name: 'Friend' };
      }
      if (b > 0) return { score: b, name: p.get('from') || 'Friend' };
    } catch (e) {}
    return null;
  };
  function shareLink(score) {
    if (T.platform === 'telegram' && CFG.botUsername) return 'https://t.me/' + CFG.botUsername + (CFG.appShortName ? '/' + CFG.appShortName : '') + '?startapp=b' + score;
    return CFG.gameUrl + (CFG.gameUrl.indexOf('?') < 0 ? '?' : '&') + 'beat=' + score + '&from=' + encodeURIComponent(T.playerName || 'Friend');
  }
  var PIX = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  T.challenge = async function (o) {
    var score = o.score | 0, msg = o.text || ('I scored ' + score + ' in ' + CFG.title + '! Can you beat me?'), link = shareLink(score);
    if (T.platform === 'facebook') {
      try {
        await window.FBInstant.updateAsync({ action: 'CUSTOM', cta: 'Beat me!', image: o.image || ('data:image/png;base64,' + PIX), text: { default: msg },
          template: 'challenge', data: { score: score, name: T.playerName }, strategy: 'IMMEDIATE', notification: 'NO_PUSH' });
        return 'fb';
      } catch (e) { try { await window.FBInstant.shareAsync({ intent: 'CHALLENGE', image: o.image || ('data:image/png;base64,' + PIX), text: msg, data: { score: score } }); return 'fb'; } catch (e2) {} }
    }
    if (T.platform === 'telegram') {
      try {
        if (CFG.useInlineQuery && tgApp.switchInlineQuery) { tgApp.switchInlineQuery(msg, ['users', 'groups', 'channels']); return 'tg'; }
        var url = 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(msg);
        if (tgApp.openTelegramLink) { tgApp.openTelegramLink(url); return 'tg'; }
      } catch (e) {}
    }
    try { if (navigator.share) { await navigator.share({ title: CFG.title, text: msg, url: link }); return 'share'; } } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
    try { await navigator.clipboard.writeText(msg + ' ' + link); T.toast('Challenge link copied!'); return 'clipboard'; } catch (e) {}
    try { var ta = document.createElement('textarea'); ta.value = msg + ' ' + link; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); T.toast('Challenge link copied!'); return 'clipboard'; } catch (e) {}
    T.toast(link); return 'link';
  };
})();
