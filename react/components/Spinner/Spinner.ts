import { cx } from '../../../core/lib/utils';
import { useT } from '../../shared/i18n';
import { h } from '../../shared/react';
import type { ReactElement } from 'react';

export interface SpinnerProps { size?: 'sm' | 'md' | 'lg'; label?: string | null; className?: string }

function Spinner(p: SpinnerProps): ReactElement {
  const t = useT();
  const label = p.label === undefined ? t('spinner.loading') : p.label;
  return h('span', {
    className: cx('gds-spinner', 'gds-spinner--' + (p.size || 'md'), p.className),
    role: label ? 'status' : undefined,
    'aria-label': label || undefined,
    'aria-hidden': label ? undefined : true
  }, h('i'), h('i'), h('i'), h('i'));
}

export { Spinner };
