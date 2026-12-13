// @exports pwa
var pwaDeferred = null, pwaListening = false, pwaSubs = [];

function pwaWin() { return typeof window !== 'undefined' ? window : null; }

function pwaEmit() { pwaSubs.slice().forEach(function (f) { f(); }); }

function pwaB64(key) {
  var pad = '='.repeat((4 - key.length % 4) % 4);
  var raw = atob((key + pad).replace(/-/g, '+').replace(/_/g, '/'));
  var out = new Uint8Array(raw.length);
  for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

function pwaWhenReady(url) {
  var sw = navigator.serviceWorker;
  return sw.getRegistration().then(function (r) { return r || pwa.registerServiceWorker(url); }).then(function () { return sw.ready; });
}

var pwa = {
  // Call once at app start: the browser fires beforeinstallprompt early and only once.
  init: function () {
    var w = pwaWin();
    if (!w || pwaListening) return;
    pwaListening = true;
    w.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      pwaDeferred = e;
      pwaEmit();
    });
    w.addEventListener('appinstalled', function () { pwaDeferred = null; pwaEmit(); });
  },
  isStandalone: function () {
    var w = pwaWin();
    if (!w) return false;
    var mq = function (q) { return !!(w.matchMedia && w.matchMedia(q).matches); };
    return mq('(display-mode: standalone)') || mq('(display-mode: fullscreen)') || w.navigator.standalone === true;
  },
  platform: function () {
    var w = pwaWin();
    if (!w) return 'desktop';
    var n = w.navigator, ua = n.userAgent || '';
    if (/iPhone|iPad|iPod/.test(ua) || (n.platform === 'MacIntel' && n.maxTouchPoints > 1)) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    return 'desktop';
  },
  canPromptInstall: function () { return !!pwaDeferred; },
  // Resolves 'accepted', 'dismissed' or 'unavailable'. The event works once, so it is dropped after use.
  promptInstall: function () {
    var e = pwaDeferred;
    if (!e) return Promise.resolve('unavailable');
    pwaDeferred = null;
    pwaEmit();
    return Promise.resolve(e.prompt()).then(function () { return e.userChoice; }).then(function (c) { return (c && c.outcome) || 'dismissed'; });
  },
  notificationsSupported: function () {
    var w = pwaWin();
    return !!w && 'Notification' in w;
  },
  notificationPermission: function () {
    var w = pwaWin();
    return w && 'Notification' in w ? w.Notification.permission : 'unsupported';
  },
  // Call it straight from a click handler: browsers ignore the request without a user gesture.
  requestNotifications: function () {
    var w = pwaWin();
    if (!w || !('Notification' in w)) return Promise.resolve('unsupported');
    return new Promise(function (resolve) {
      var r = w.Notification.requestPermission(resolve);
      if (r && typeof r.then === 'function') r.then(resolve);
    });
  },
  registerServiceWorker: function (url, options) {
    var w = pwaWin();
    if (!w || !w.navigator.serviceWorker) return Promise.resolve(null);
    return w.navigator.serviceWorker.register(url || '/sw.js', options);
  },
  subscribePush: function (opts) {
    var w = pwaWin();
    if (!w || !w.navigator.serviceWorker || !('PushManager' in w)) return Promise.reject(new Error('Push is not supported in this browser'));
    if (!opts || !opts.vapidPublicKey) return Promise.reject(new Error('vapidPublicKey is required'));
    return pwaWhenReady(opts.serviceWorkerUrl).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) {
        return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pwaB64(opts.vapidPublicKey) });
      });
    }).then(function (sub) { return sub.toJSON(); });
  },
  // Resolves the removed subscription (so the app can delete it on the server) or null.
  unsubscribePush: function () {
    var w = pwaWin();
    if (!w || !w.navigator.serviceWorker) return Promise.resolve(null);
    return w.navigator.serviceWorker.getRegistration().then(function (reg) {
      return reg ? reg.pushManager.getSubscription() : null;
    }).then(function (sub) {
      if (!sub) return null;
      var json = sub.toJSON();
      return sub.unsubscribe().then(function () { return json; });
    });
  },
  showNotification: function (title, options) {
    var w = pwaWin();
    if (!w || !('Notification' in w) || w.Notification.permission !== 'granted') return Promise.resolve(false);
    var sw = w.navigator.serviceWorker;
    var viaWorker = sw ? sw.getRegistration() : Promise.resolve(null);
    return viaWorker.then(function (reg) {
      if (reg) return reg.showNotification(title, options).then(function () { return true; });
      new w.Notification(title, options);
      return true;
    });
  }
};

function pwaRecall(key, days) {
  try {
    var at = +localStorage.getItem(key);
    return !!at && Date.now() - at < days * 864e5;
  } catch (e) { return false; }
}

function pwaRemember(key) {
  try { localStorage.setItem(key, String(Date.now())); } catch (e) { /* storage blocked: shown again next visit */ }
}

function PwaCard(p) {
  return h('div', { role: 'region', 'aria-label': p.title, className: cx('gds-pwa', p.sheet && 'is-sheet', p.className) },
    h(Icon, { name: p.icon, className: 'gds-pwa-icon' }),
    h('div', { className: 'gds-pwa-text' },
      h('strong', { className: 'gds-pwa-title' }, p.title),
      h('div', { className: 'gds-pwa-body' }, p.children),
      p.action && h('div', { className: 'gds-pwa-action' }, p.action)),
    p.onDismiss && h(IconButton, { icon: 'close', variant: 'ghost', size: 'sm', 'aria-label': p.dismissLabel, onClick: p.onDismiss }));
}
