import { cx } from '../../../core/lib/utils';
import { h } from '../../shared/react';
import type { ReactElement } from 'react';

export interface SeparatorProps { orientation?: 'horizontal' | 'vertical'; className?: string }

function Separator(p: SeparatorProps): ReactElement {
  const v = p.orientation === 'vertical';
  return h(v ? 'span' : 'hr', { className: cx('gds-sep', v && 'gds-sep--v', p.className), role: v ? 'separator' : undefined, 'aria-orientation': v ? 'vertical' : undefined });
}

export { Separator };
