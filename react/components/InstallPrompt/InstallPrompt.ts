import { gridFmt } from '../../../core/lib/i18n';
import { pwa, pwaRecall, pwaRemember, pwaSubscribe } from '../../../core/lib/pwa';
import type { PwaInstallOutcome, PwaPlatform } from '../../../core/lib/pwa';
import { Button } from '../Button/Button';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { PwaCard } from '../../shared/pwa';
import { h, useEffect, useState } from '../../shared/react';
import type { ReactElement } from 'react';

export interface InstallPromptProps {
  name?: string;
  variant?: 'card' | 'sheet';
  dismissDays?: number;
  storageKey?: string;
  platform?: PwaPlatform;
  demo?: boolean;
  onInstall?: (outcome: PwaInstallOutcome) => void;
  onDismiss?: () => void;
  className?: string;
}

function pwaUse() {
  const set = useState(0)[1];
  useEffect(function () { return pwaSubscribe(function () { set(function (n) { return n + 1; }); }); }, []);
}

function InstallPrompt(p: InstallPromptProps): ReactElement | null {
  const t = useT();
  const [mounted, setMounted] = useState(false);
  const [hidden, setHidden] = useState(false);
  const key = p.storageKey || 'grid-pwa-install-dismissed', days = p.dismissDays == null ? 30 : p.dismissDays;
  pwaUse();
  useEffect(function () { pwa.init(); setMounted(true); }, []);
  if (!mounted || hidden) return null;

  const plat = p.platform || pwa.platform();
  if (!p.demo && (pwa.isStandalone() || pwaRecall(key, days))) return null;
  const ios = plat === 'ios';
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
  const name = p.name ? gridFmt(t('pwa.install.titleNamed', 'Install {name}'), { name: p.name }) : t('pwa.install.title', 'Install the app');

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

export { InstallPrompt };
