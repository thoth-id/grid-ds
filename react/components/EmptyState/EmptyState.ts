import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface EmptyStateProps { title: ReactNode; description?: ReactNode; icon?: IconName; action?: ReactNode; className?: string }

function EmptyState(p: EmptyStateProps): ReactElement {
  return h('div', { className: cx('gds-empty-state', p.className) },
    h('span', { className: 'gds-empty-icon', 'aria-hidden': true }, h(Icon, { name: p.icon || 'inbox', size: 20 })),
    h('p', { className: 'gds-empty-title' }, p.title),
    p.description && h('p', { className: 'gds-empty-desc' }, p.description),
    p.action && h('div', { className: 'gds-empty-action' }, p.action));
}

export { EmptyState };
