import type { IconName } from '../../../core/lib/icons';
import { cx, omit } from '../../../core/lib/utils';
import type { ButtonProps } from '../Button/Button';
import { useControlled } from '../../shared/hooks';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { ButtonHTMLAttributes, ReactElement } from 'react';

export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> { pressed?: boolean; defaultPressed?: boolean; onChange?: (pressed: boolean) => void; icon?: IconName; size?: ButtonProps['size'] }

function Toggle(p: ToggleProps): ReactElement {
  const [on, setOn] = useControlled(p.pressed, !!p.defaultPressed);
  const rest = omit(p, ['pressed', 'defaultPressed', 'onChange', 'icon', 'className', 'children', 'size']);
  return h('button', {
    type: 'button', ...rest,
    'aria-pressed': on,
    className: cx('gds-btn gds-toggle', 'gds-btn--' + (p.size || 'md'), !p.children && 'gds-btn--icon', p.className),
    onClick: () => { setOn(!on); if (p.onChange) p.onChange(!on); }
  }, p.icon && h(Icon, { name: p.icon }), p.children);
}

export { Toggle };
