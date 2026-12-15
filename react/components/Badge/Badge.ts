import { cx } from '../../../core/lib/utils';
import { h } from '../../shared/react';
import type { Tone } from '../../shared/types';
import type { ReactElement, ReactNode } from 'react';

export interface BadgeProps { tone?: Tone; dot?: boolean; className?: string; children?: ReactNode }

function Badge(p: BadgeProps): ReactElement {
  return h('span', { className: cx('gds-badge', 'gds-badge--' + (p.tone || 'neutral'), p.className) },
    p.dot && h('span', { className: 'gds-badge-dot', 'aria-hidden': true }),
    p.children);
}

export { Badge };
