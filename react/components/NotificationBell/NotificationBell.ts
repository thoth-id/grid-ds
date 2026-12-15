import { notifyPlural } from '../../../core/lib/i18n';
import { cx, omit } from '../../../core/lib/utils';
import { Button } from '../Button/Button';
import type { ButtonProps } from '../Button/Button';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { ReactElement } from 'react';

export interface NotificationBellProps extends Omit<ButtonProps, 'icon' | 'loading' | 'children'> {
  count?: number;
  label?: string;
}

function notifyCount(n: number): string { return n > 99 ? '99+' : String(n); }

function NotificationBell(p: NotificationBellProps): ReactElement {
  const t = useT();
  const n = p.count || 0;
  const label = p.label || (n > 0
    ? notifyPlural(t, 'notify.bell.unread', n, 'Notifications, {n} unread', 'Notifications, {n} unread')
    : t('notify.title', 'Notifications'));
  const rest = omit(p, ['count', 'label', 'className']);
  return h(Button, { variant: 'ghost', ...rest, className: cx('gds-btn--icon gds-nc-bell', p.className), 'aria-label': label },
    h(Icon, { name: 'notifications' }),
    n > 0 && h('span', { className: 'gds-nc-badge', 'aria-hidden': true }, notifyCount(n)));
}

export { NotificationBell };
