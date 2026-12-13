// @exports InstallPrompt
function pwaSubscribe(f) {
  pwaSubs.push(f);
  return function () { pwaSubs = pwaSubs.filter(function (x) { return x !== f; }); };
}

function pwaUse() {
  var s = useState(0), set = s[1];
  useEffect(function () { return pwaSubscribe(function () { set(function (n) { return n + 1; }); }); }, []);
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
