import type { IconName } from '../../../core/lib/icons';
import { cx, omit } from '../../../core/lib/utils';
import { Spinner } from '../Spinner/Spinner';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { ButtonHTMLAttributes, ReactElement } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: IconName;
}

function Button(p: ButtonProps): ReactElement {
  const rest = omit(p, ['variant', 'size', 'loading', 'icon', 'className', 'children', 'disabled']);
  return h('button', {
    type: 'button',
    ...rest,
    className: cx('gds-btn', 'gds-btn--' + (p.variant || 'secondary'), 'gds-btn--' + (p.size || 'md'), p.loading && 'is-loading', p.className),
    disabled: p.disabled || p.loading,
    'aria-busy': p.loading || undefined
  },
    p.loading ? h(Spinner, { size: 'sm', label: null }) : p.icon ? h(Icon, { name: p.icon }) : null,
    p.children);
}

export { Button };
