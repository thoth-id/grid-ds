// @exports pwa, InstallPrompt, NotificationPrompt

  var pwaDeferred = null, pwaListening = false, pwaSubs = [];

  function pwaWin() { return typeof window !== 'undefined' ? window : null; }
  function pwaEmit() { pwaSubs.slice().forEach(function (f) { f(); }); }
  function pwaSubscribe(f) {
    pwaSubs.push(f);
    return function () { pwaSubs = pwaSubs.filter(function (x) { return x !== f; }); };
  }
  function pwaUse() {
    var s = useState(0), set = s[1];
    useEffect(function () { return pwaSubscribe(function () { set(function (n) { return n + 1; }); }); }, []);
  }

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

  function InstallPrompt(p) {
    var t = useT();
    var ms = useState(false), mounted = ms[0], setMounted = ms[1];
    var gone = useState(false), hidden = gone[0], setHidden = gone[1];
    var key = p.storageKey || 'grid-pwa-install-dismissed', days = p.dismissDays == null ? 30 : p.dismissDays;
    pwaUse();
    useEffect(function () { pwa.init(); setMounted(true); }, []);
    if (!mounted || hidden) return null;

    var plat = p.platform || pwa.platform();
    if (!p.demo && (pwa.isStandalone() || pwaRecall(key, days))) return null;
    var ios = plat === 'ios';
    if (!ios && !p.demo && !pwa.canPromptInstall()) return null;

    function close() {
      if (!p.demo) pwaRemember(key);
      setHidden(true);
      if (p.onDismiss) p.onDismiss();
    }
    function install() {
      pwa.promptInstall().then(function (outcome) {
        if (outcome === 'accepted') setHidden(true);
        if (p.onInstall) p.onInstall(outcome);
      });
    }
    var name = p.name ? gridFmt(t('pwa.install.titleNamed', 'Install {name}'), { name: p.name }) : t('pwa.install.title', 'Install the app');

    if (ios) {
      return h(PwaCard, {
        className: p.className, sheet: p.variant === 'sheet', icon: 'add_to_home_screen', title: p.name ? name : t('pwa.install.ios.title', 'Install on your iPhone'),
        onDismiss: close, dismissLabel: t('pwa.install.dismiss', 'Dismiss')
      },
        h('ol', { className: 'gds-pwa-steps' },
          h('li', null, t('pwa.install.ios.step1', 'Tap the Share button in the browser bar.'), ' ', h(Icon, { name: 'ios_share', className: 'gds-pwa-inline' })),
          h('li', null, t('pwa.install.ios.step2', 'Choose Add to Home Screen.'), ' ', h(Icon, { name: 'add_box', className: 'gds-pwa-inline' })),
          h('li', null, t('pwa.install.ios.step3', 'Tap Add.'))));
    }
    return h(PwaCard, {
      className: p.className, sheet: p.variant === 'sheet', icon: 'add_to_home_screen', title: name,
      onDismiss: close, dismissLabel: t('pwa.install.dismiss', 'Dismiss'),
      action: h(Button, { variant: 'primary', size: 'sm', onClick: install }, t('pwa.install.button', 'Install'))
    }, t('pwa.install.body', 'Add it to your home screen for quicker access and a full-screen view.'));
  }

  var PWA_NOTIFY_ICON = { 'default': 'notifications', granted: 'notifications_active', denied: 'notifications_off', unsupported: 'block', 'needs-install': 'add_to_home_screen' };

  function NotificationPrompt(p) {
    var t = useT();
    var ms = useState(false), mounted = ms[0], setMounted = ms[1];
    var ps = useState(null), perm = ps[0], setPerm = ps[1];
    var bs = useState(false), busy = bs[0], setBusy = bs[1];
    var es = useState(false), failed = es[0], setFailed = es[1];
    var gone = useState(false), hidden = gone[0], setHidden = gone[1];
    var key = p.storageKey || 'grid-pwa-notify-dismissed', days = p.dismissDays == null ? 14 : p.dismissDays;
    useEffect(function () { setPerm(pwa.notificationPermission()); setMounted(true); }, []);
    if (!mounted || hidden) return null;

    var plat = p.platform || pwa.platform();
    var state = p.state || (plat === 'ios' && !pwa.isStandalone() ? 'needs-install' : perm === 'unsupported' ? 'unsupported' : perm);
    if (state === 'default' && !p.state && pwaRecall(key, days)) return null;

    function enable() {
      setBusy(true); setFailed(false);
      pwa.requestNotifications().then(function (r) {
        setPerm(r);
        if (p.onPermission) p.onPermission(r);
        if (r === 'granted' && p.vapidPublicKey) {
          return pwa.subscribePush({ vapidPublicKey: p.vapidPublicKey, serviceWorkerUrl: p.serviceWorkerUrl }).then(function (sub) {
            if (p.onSubscribe) p.onSubscribe(sub);
          });
        }
      }).catch(function (e) {
        setFailed(true);
        if (p.onError) p.onError(e);
      }).then(function () { setBusy(false); });
    }
    function later() { if (!p.state) pwaRemember(key); setHidden(true); }

    var title, body, action, dismiss;
    if (state === 'granted') {
      title = t('pwa.notify.granted.title', 'Notifications are on');
      body = t('pwa.notify.granted.body', 'You will get notices on this device.');
    } else if (state === 'denied') {
      title = t('pwa.notify.denied.title', 'Notifications are blocked');
      body = [t('pwa.notify.denied.body', 'To turn them back on, change the permission in your settings.'), ' ',
        plat === 'ios' ? t('pwa.notify.denied.ios', 'Open Settings, find this app, tap Notifications and allow them.')
          : plat === 'android' ? t('pwa.notify.denied.android', 'Open Android Settings, Apps, this app, Notifications, and allow them. In the browser, use the lock icon next to the address.')
            : t('pwa.notify.denied.desktop', 'Click the lock icon next to the address and set Notifications to Allow.')].join('');
    } else if (state === 'unsupported') {
      title = t('pwa.notify.unsupported.title', 'Notifications are not available');
      body = t('pwa.notify.unsupported.body', 'This browser cannot show notifications. Try Chrome, Edge, Firefox or Safari.');
    } else if (state === 'needs-install') {
      title = t('pwa.notify.install.title', 'Install the app first');
      body = t('pwa.notify.install.body', 'On iPhone and iPad, notifications only work after you add the app to your home screen. Tap Share, then Add to Home Screen, and open it from there.');
    } else {
      title = p.title || t('pwa.notify.title', 'Stay up to date');
      body = p.description || t('pwa.notify.body', 'Get a notice when something needs your attention. You can turn it off at any time.');
      action = h(Button, { variant: 'primary', size: 'sm', loading: busy, onClick: enable }, t('pwa.notify.enable', 'Turn on'));
      dismiss = later;
    }
    return h(PwaCard, {
      className: p.className, icon: PWA_NOTIFY_ICON[state] || PWA_NOTIFY_ICON['default'], title: title, action: action,
      onDismiss: dismiss, dismissLabel: t('pwa.notify.later', 'Not now')
    }, body, failed && h('div', { role: 'alert', className: 'gds-pwa-error' }, t('pwa.notify.error', 'Could not turn on notifications. Try again.')));
  }
