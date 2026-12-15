import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import type { ButtonProps } from '../Button/Button';
import { useDismiss } from '../../shared/hooks';
import { Icon } from '../../shared/icon';
import { Menu } from '../../shared/menu';
import type { MenuItem } from '../../shared/menu';
import { h, useRef, useState } from '../../shared/react';
import type { ReactElement } from 'react';

export interface DropdownMenuProps {
  items: MenuItem[];
  label?: string;
  icon?: IconName;
  'aria-label'?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  align?: 'start' | 'end';
  defaultOpen?: boolean;
}

function DropdownMenu(p: DropdownMenuProps): ReactElement {
  const [open, setOpen] = useState(!!p.defaultOpen);
  const wrap = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), userOpen = useRef(false);
  useDismiss(wrap, open, () => { setOpen(false); });
  function close(refocus: boolean) { setOpen(false); if (refocus && btn.current) btn.current.focus(); }
  function show() { userOpen.current = true; setOpen(true); }
  return h('div', { className: 'gds-pop-wrap gds-inline', ref: wrap },
    h('button', {
      type: 'button', ref: btn,
      className: cx('gds-btn', 'gds-btn--' + (p.variant || 'secondary'), 'gds-btn--' + (p.size || 'md'), !p.label && 'gds-btn--icon'),
      'aria-haspopup': 'menu', 'aria-expanded': open,
      'aria-label': p.label ? undefined : p['aria-label'],
      onClick: () => { if (open) setOpen(false); else show(); },
      onKeyDown: (e) => { if (!open && ['ArrowDown', 'Enter', ' '].indexOf(e.key) >= 0) { e.preventDefault(); show(); } }
    },
      p.icon && h(Icon, { name: p.icon }),
      p.label,
      p.label && h(Icon, { name: 'caret' })),
    open && h(Menu, { items: p.items, onClose: close, autoFocus: userOpen.current, label: p.label || p['aria-label'], className: p.align === 'end' ? 'is-end' : '' }));
}

export { DropdownMenu };
