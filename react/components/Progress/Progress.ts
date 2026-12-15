import { cx } from '../../../core/lib/utils';
import { h } from '../../shared/react';
import type { Tone } from '../../shared/types';
import type { ReactElement } from 'react';

export interface ProgressProps { value?: number; label?: string; tone?: Exclude<Tone, 'neutral'>; className?: string }

function Progress(p: ProgressProps): ReactElement {
  const ind = p.value == null;
  return h('div', {
    className: cx('gds-progress', ind && 'is-indeterminate', p.tone && 'gds-progress--' + p.tone, p.className),
    role: 'progressbar', 'aria-label': p.label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': p.value == null ? undefined : p.value
  }, h('div', { className: 'gds-progress-bar', style: p.value == null ? undefined : { width: Math.max(0, Math.min(100, p.value)) + '%' } }));
}

export { Progress };
