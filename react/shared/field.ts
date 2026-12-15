import { cx } from '../../core/lib/utils';
import { h } from './react';
import type { CSSProperties, ReactElement, ReactNode } from 'react';

/** The texts around a control */
interface FieldTexts {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
}

interface FieldProps extends FieldTexts {
  id?: string;
  style?: CSSProperties;
  className?: string;
  children?: ReactNode;
}

function Field(p: FieldProps): ReactElement {
  const desc = p.error || p.hint;
  return h('div', { className: cx('gds-field', p.error && 'is-invalid', p.className), style: p.style },
    p.label && h('label', { className: 'gds-label', id: p.id && p.id + '-label', htmlFor: p.id }, p.label),
    p.children,
    desc && h('div', { className: p.error ? 'gds-error' : 'gds-hint', id: p.id + '-d' }, desc));
}

export type { FieldProps, FieldTexts };
export { Field };
