import { cx } from '../../../core/lib/utils';
import { h } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface GroupProps { label?: string; orientation?: 'horizontal' | 'vertical'; className?: string; children?: ReactNode }

function Group(p: GroupProps): ReactElement {
  return h('div', {
    role: 'group',
    'aria-label': p.label,
    className: cx('gds-group', p.orientation === 'vertical' && 'gds-group--v', p.className)
  }, p.children);
}

export { Group };
