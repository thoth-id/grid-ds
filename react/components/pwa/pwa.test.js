window.__tests = window.__tests || {};

window.__tests['pwa'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  var out = {};

  function mount(w, props, Comp) {
    var box = w.document.createElement('div');
    w.document.body.appendChild(box);
    w.ReactDOM.createRoot(box).render(w.React.createElement(w.Grid[Comp], props));
    return box;
  }
  function stubMatch(w, standalone) {
    w.matchMedia = function (q) { return { matches: standalone && q.indexOf('standalone') >= 0, media: q, addEventListener: function () {}, removeEventListener: function () {} }; };
  }
  function button(box, text) {
    return Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return b.textContent === text; })[0];
  }
  var txt = function (el) { return el.textContent.replace(/\s+/g, ' ').trim(); };

  try {
    var w = frame('InstallPrompt'), d = w.document, G = w.Grid;
    var t = {};
    t.exports = ['init', 'isStandalone', 'platform', 'canPromptInstall', 'promptInstall', 'notificationsSupported', 'requestNotifications', 'registerServiceWorker', 'subscribePush', 'unsubscribePush', 'showNotification'].filter(function (k) { return typeof G.pwa[k] !== 'function'; });
    t.platform = G.pwa.platform();

    t.previewAndroid = txt(d.querySelector('#android .gds-pwa')).slice(0, 40);
    t.previewAndroidButton = !!button(d.querySelector('#android'), 'Instalar');
    t.previewIosSteps = d.querySelectorAll('#ios .gds-pwa-steps li').length;
    t.previewIosShareIcon = txt(d.querySelector('#ios .gds-pwa-steps')).indexOf('ios_share') >= 0;

    stubMatch(w, false);
    t.standaloneFalse = G.pwa.isStandalone();
    w.localStorage.removeItem('grid-pwa-install-dismissed');

    var calls = 0, outcome = null;
    var box = mount(w, { platform: 'android', onInstall: function (o) { outcome = o; } }, 'InstallPrompt');
    await wait();
    t.hiddenBeforeEvent = box.innerHTML === '';
    t.canPromptBefore = G.pwa.canPromptInstall();
    var ev = new w.Event('beforeinstallprompt', { cancelable: true });
    ev.prompt = function () { calls++; return Promise.resolve(); };
    ev.userChoice = Promise.resolve({ outcome: 'accepted' });
    w.dispatchEvent(ev);
    await wait();
    t.defaultPrevented = ev.defaultPrevented;
    t.canPromptAfter = G.pwa.canPromptInstall();
    var btn = button(box, 'Install');
    t.installButton = !!btn;
    t.promptBeforeClick = calls;
    btn.click();
    await wait(100);
    t.promptAfterClick = calls;
    t.outcome = outcome;
    t.hiddenAfterAccept = box.innerHTML === '';
    t.canPromptConsumed = G.pwa.canPromptInstall();

    var iosBox = mount(w, { platform: 'ios' }, 'InstallPrompt');
    await wait();
    t.iosSteps = iosBox.querySelectorAll('.gds-pwa-steps li').length;
    t.iosNoInstallButton = !button(iosBox, 'Install');
    var closeBtn = iosBox.querySelector('button[aria-label="Dismiss"]');
    closeBtn.click();
    await wait();
    t.dismissStored = /^\d+$/.test(w.localStorage.getItem('grid-pwa-install-dismissed') || '');
    t.hiddenAfterDismiss = iosBox.innerHTML === '';
    var again = mount(w, { platform: 'ios' }, 'InstallPrompt');
    await wait();
    t.hiddenWhileDismissed = again.innerHTML === '';
    w.localStorage.setItem('grid-pwa-install-dismissed', String(Date.now() - 31 * 864e5));
    var expired = mount(w, { platform: 'ios' }, 'InstallPrompt');
    await wait();
    t.shownAfterExpiry = !!expired.querySelector('.gds-pwa');

    w.localStorage.removeItem('grid-pwa-install-dismissed');
    stubMatch(w, true);
    t.standaloneTrue = G.pwa.isStandalone();
    var installed = mount(w, { platform: 'ios' }, 'InstallPrompt');
    await wait();
    t.hiddenWhenStandalone = installed.innerHTML === '';
    out.install = t;
  } catch (e) { out.install = { threw: e.message + ' @' + (e.stack || '').split('\n')[1] }; }

  try {
    var w = frame('NotificationPrompt'), d = w.document, G = w.Grid;
    var t = {};
    t.previewTitles = Array.prototype.map.call(d.querySelectorAll('.gds-pwa-title'), txt);
    t.previewDeniedBody = txt(d.querySelector('#denied .gds-pwa-body'));
    stubMatch(w, false);
    w.localStorage.removeItem('grid-pwa-notify-dismissed');

    var reqs = 0, got = null, inClick = false, calledInClick = false;
    w.Notification = {
      permission: 'default',
      requestPermission: function (cb) {
        reqs++; calledInClick = inClick;
        w.Notification.permission = 'granted';
        var p = Promise.resolve('granted');
        if (cb) p.then(cb);
        return p;
      }
    };
    var box = mount(w, { platform: 'android', onPermission: function (r) { got = r; } }, 'NotificationPrompt');
    await wait();
    t.softAsk = txt(box.querySelector('.gds-pwa-title'));
    t.requestsBeforeClick = reqs;
    var on = button(box, 'Turn on');
    inClick = true;
    on.click();
    inClick = false;
    t.requestsSyncInClick = reqs;
    t.calledInsideClick = calledInClick;
    await wait(100);
    t.permission = got;
    t.afterGranted = txt(box.querySelector('.gds-pwa-title'));

    w.Notification.permission = 'denied';
    var denied = mount(w, { platform: 'android' }, 'NotificationPrompt');
    await wait();
    t.denied = txt(denied.querySelector('.gds-pwa-title'));
    t.deniedAndroid = /lock icon/.test(txt(denied));
    t.noTurnOn = !button(denied, 'Turn on');
    stubMatch(w, true);
    var deniedIos = mount(w, { platform: 'ios' }, 'NotificationPrompt');
    await wait();
    t.deniedIos = /Open Settings/.test(txt(deniedIos));

    stubMatch(w, false);
    var needs = mount(w, { platform: 'ios' }, 'NotificationPrompt');
    await wait();
    t.iosNotInstalled = txt(needs.querySelector('.gds-pwa-title'));

    delete w.Notification;
    t.supportedWithout = G.pwa.notificationsSupported();
    t.permissionWithout = G.pwa.notificationPermission();
    var unsup = mount(w, { platform: 'android' }, 'NotificationPrompt');
    await wait();
    t.unsupported = txt(unsup.querySelector('.gds-pwa-title'));
    t.requestUnsupported = await G.pwa.requestNotifications();
    var rejected = false;
    try { await G.pwa.subscribePush({}); } catch (e) { rejected = true; }
    t.subscribeWithoutKeyRejects = rejected;
    out.notify = t;
  } catch (e) { out.notify = { threw: e.message + ' @' + (e.stack || '').split('\n')[1] }; }

  return out;
};
