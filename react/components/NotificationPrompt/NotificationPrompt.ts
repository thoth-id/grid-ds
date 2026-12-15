import type { IconName } from '../../../core/lib/icons';
import { pwa, pwaRecall, pwaRemember } from '../../../core/lib/pwa';
import type { PwaPermission, PwaPlatform, PwaPushSubscription } from '../../../core/lib/pwa';
import { Button } from '../Button/Button';
import { useT } from '../../shared/i18n';
import { PwaCard } from '../../shared/pwa';
import { h, useEffect, useState } from '../../shared/react';
import type { ReactElement } from 'react';

export interface NotificationPromptProps {
  title?: string;
  description?: string;
  vapidPublicKey?: string;
  serviceWorkerUrl?: string;
  state?: 'default' | 'granted' | 'denied' | 'unsupported' | 'needs-install';
  platform?: PwaPlatform;
  dismissDays?: number;
  storageKey?: string;
  onPermission?: (permission: PwaPermission) => void;
  onSubscribe?: (subscription: PwaPushSubscription) => void;
  onError?: (error: unknown) => void;
  className?: string;
}

const PWA_NOTIFY_ICON: Record<NonNullable<NotificationPromptProps['state']>, IconName> = { 'default': 'notifications', granted: 'notifications_active', denied: 'notifications_off', unsupported: 'block', 'needs-install': 'add_to_home_screen' };

function NotificationPrompt(p: NotificationPromptProps): ReactElement | null {
  const t = useT();
  const [mounted, setMounted] = useState(false);
  const [perm, setPerm] = useState<PwaPermission | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hidden, setHidden] = useState(false);
  const key = p.storageKey || 'grid-pwa-notify-dismissed', days = p.dismissDays == null ? 14 : p.dismissDays;
  useEffect(function () { setPerm(pwa.notificationPermission()); setMounted(true); }, []);
  if (!mounted || hidden) return null;

  const plat = p.platform || pwa.platform();
  const state = p.state || (plat === 'ios' && !pwa.isStandalone() ? 'needs-install' : perm === 'unsupported' ? 'unsupported' : perm);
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

  let title: string, body: string, action: ReactElement | undefined, dismiss: (() => void) | undefined;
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
    className: p.className, icon: (state && PWA_NOTIFY_ICON[state]) || PWA_NOTIFY_ICON['default'], title: title, action: action,
    onDismiss: dismiss, dismissLabel: t('pwa.notify.later', 'Not now')
  }, body, failed && h('div', { role: 'alert', className: 'gds-pwa-error' }, t('pwa.notify.error', 'Could not turn on notifications. Try again.')));
}

export { NotificationPrompt };
