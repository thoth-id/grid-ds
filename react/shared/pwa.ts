import type { IconName } from '../../core/lib/icons';
import { cx } from '../../core/lib/utils';
import { IconButton } from '../components/IconButton/IconButton';
import { Icon } from './icon';
import { h } from './react';
import type { ReactElement, ReactNode } from 'react';

export interface PwaCardProps {
  title: string;
  icon: IconName;
  children?: ReactNode;
  action?: ReactNode;
  sheet?: boolean;
  className?: string;
  onDismiss?: () => void;
  dismissLabel: string;
}

function PwaCard(p: PwaCardProps): ReactElement {
  return h('div', { role: 'region', 'aria-label': p.title, className: cx('gds-pwa', p.sheet && 'is-sheet', p.className) },
    h(Icon, { name: p.icon, className: 'gds-pwa-icon' }),
    h('div', { className: 'gds-pwa-text' },
      h('strong', { className: 'gds-pwa-title' }, p.title),
      h('div', { className: 'gds-pwa-body' }, p.children),
      p.action && h('div', { className: 'gds-pwa-action' }, p.action)),
    p.onDismiss && h(IconButton, { icon: 'close', variant: 'ghost', size: 'sm', 'aria-label': p.dismissLabel, onClick: p.onDismiss }));
}

export { PwaCard };
