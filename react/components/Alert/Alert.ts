import { cx } from '../../../core/lib/utils';
import { ALERT_ICON } from '../../shared/feedback';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { Tone } from '../../shared/types';
import type { ReactElement, ReactNode } from 'react';

export interface AlertProps { tone?: Tone; role?: 'alert' | 'status' | 'note' | null; title?: ReactNode; action?: ReactNode; className?: string; children?: ReactNode }

function Alert(p: AlertProps): ReactElement {
  const tone = p.tone || 'neutral';
  const role = p.role !== undefined ? p.role : tone === 'danger' || tone === 'warning' ? 'alert' : 'status';
  return h('div', { role: role ?? undefined, className: cx('gds-alert', 'gds-alert--' + tone, p.className) },
    h(Icon, { name: ALERT_ICON[tone] }),
    h('div', { className: 'gds-alert-body' },
      p.title && h('strong', { className: 'gds-alert-title' }, p.title),
      p.children && h('div', { className: 'gds-alert-text' }, p.children)),
    p.action && h('div', { className: 'gds-alert-action' }, p.action));
}

export { Alert };
