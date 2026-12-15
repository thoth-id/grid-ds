import type { IconName } from '../../../core/lib/icons';
import { cx, omit } from '../../../core/lib/utils';
import { Button } from '../Button/Button';
import type { ButtonProps } from '../Button/Button';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { ReactElement } from 'react';

export interface IconButtonProps extends Omit<ButtonProps, 'icon' | 'loading'> { icon: IconName; 'aria-label': string }

function IconButton(p: IconButtonProps): ReactElement {
  const rest = omit(p, ['icon']);
  return h(Button, { ...rest, className: cx('gds-btn--icon', p.className) }, h(Icon, { name: p.icon }));
}

export { IconButton };
