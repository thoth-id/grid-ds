import { cx } from '../../../core/lib/utils';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface StepperStep {
  label: ReactNode;
  description?: ReactNode;
  /** Marks the step as failed. */
  error?: boolean;
}
export interface StepperProps {
  steps: StepperStep[];
  /** Index of the current step. Earlier steps are complete. */
  current: number;
  orientation?: 'horizontal' | 'vertical';
  /** Called with the index of a completed step; only completed steps are clickable. */
  onStepClick?: (index: number) => void;
  label?: string;
  className?: string;
}

function Stepper(p: StepperProps): ReactElement {
  const t = useT();
  const steps = p.steps || [], cur = p.current || 0;
  const vertical = p.orientation === 'vertical';
  return h('ol', { className: cx('gds-stepper', vertical && 'gds-stepper--v', p.className), 'aria-label': p.label },
    steps.map(function (s, i) {
      const state = s.error ? 'error' : i < cur ? 'complete' : i === cur ? 'current' : 'upcoming';
      const onStepClick = p.onStepClick;
      const icon = state === 'complete' ? h(Icon, { name: 'check' }) : state === 'error' ? h(Icon, { name: 'danger' }) : i + 1;
      const body = [
        h('span', { key: 'i', className: 'gds-step-mark gds-tnum' }, icon),
        h('span', { key: 't', className: 'gds-step-text' },
          h('span', { className: 'gds-step-label' }, s.label),
          s.description && h('span', { className: 'gds-step-desc' }, s.description),
          (state === 'complete' || state === 'error') && h('span', { className: 'gds-sr' }, t(state === 'error' ? 'stepper.error' : 'stepper.complete')))
      ];
      return h('li', { key: i, className: cx('gds-step', 'is-' + state, state === 'error' && i === cur && 'is-current'), 'aria-current': i === cur ? 'step' : undefined },
        onStepClick && i < cur
          ? h('button', { type: 'button', className: 'gds-step-in', onClick: function () { onStepClick(i); } }, body)
          : h('div', { className: 'gds-step-in' }, body));
    }));
}

export { Stepper };
