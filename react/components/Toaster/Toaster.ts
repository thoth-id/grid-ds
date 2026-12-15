import { dismissToast, toast as showToast, toasts } from '../../../core/lib/toast';
import type { ToastItem, ToastOptions as CoreToastOptions } from '../../../core/lib/toast';
import { cx } from '../../../core/lib/utils';
import { Button } from '../Button/Button';
import { ALERT_ICON } from '../../shared/feedback';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h, useEffect, useState } from '../../shared/react';
import type { Tone } from '../../shared/types';
import type { ReactElement, ReactNode } from 'react';

export interface ToastOptions extends Omit<CoreToastOptions<ReactNode>, 'tone'> { tone?: Tone }

/** Shows a toast and returns its id. `toast.dismiss(id)` closes it; it does nothing when it is already closed. */
const toast: { (options: string | ToastOptions): number; dismiss(id: number): void } = Object.assign(
  function (options: string | ToastOptions): number { return showToast(options); },
  { dismiss: dismissToast }
);

function Toaster(): ReactElement {
  const t = useT();
  const [items, set] = useState<ToastItem[]>(toasts.items);
  useEffect(function () {
    toasts.subs.push(set);
    return function () { toasts.subs = toasts.subs.filter(function (f) { return f !== set; }); };
  }, []);
  return h('div', { className: 'gds-toaster', role: 'region', 'aria-label': t('toast.region') }, items.map(function (x) {
    const tone = x.tone as Tone;
    const action = x.action, title = x.title as ReactNode, description = x.description as ReactNode;
    return h('div', { key: x.id, role: tone === 'danger' ? 'alert' : 'status', className: cx('gds-toast', 'gds-toast--' + tone) },
      tone !== 'neutral' && h(Icon, { name: ALERT_ICON[tone] }),
      h('div', { className: 'gds-toast-body' },
        h('strong', { className: 'gds-toast-title' }, title),
        description && h('div', { className: 'gds-toast-desc' }, description)),
      action && h(Button, { size: 'sm', onClick: function () { action.onClick(); dismissToast(x.id); } }, action.label),
      h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-btn--sm gds-btn--icon', 'aria-label': t('toast.dismiss'), onClick: function () { dismissToast(x.id); } }, h(Icon, { name: 'close' })));
  }));
}

export { Toaster, toast };
