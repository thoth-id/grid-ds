import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import type { ButtonProps } from '../Button/Button';
import { useControlled } from '../../shared/hooks';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface ToggleItem { value: string; label?: ReactNode; icon?: IconName; 'aria-label'?: string; disabled?: boolean }
export type ToggleGroupProps = { items: ToggleItem[]; label?: string; size?: ButtonProps['size']; className?: string } & (
  | { type?: 'multiple'; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }
  | { type: 'single'; value?: string | null; defaultValue?: string | null; onChange?: (value: string | null) => void }
);

function ToggleGroup(p: ToggleGroupProps): ReactElement {
  const multi = p.type !== 'single';
  const [value, setValue] = useControlled<string[] | string | null>(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : null));
  function isOn(v: string) { return multi ? (Array.isArray(value) ? value : []).indexOf(v) >= 0 : value === v; }
  function toggle(v: string) {
    if (p.type === 'single') {
      const nv = isOn(v) ? null : v;
      setValue(nv);
      if (p.onChange) p.onChange(nv);
    } else {
      const cur = Array.isArray(value) ? value : [];
      const nv = isOn(v) ? cur.filter((x) => x !== v) : cur.concat(v);
      setValue(nv);
      if (p.onChange) p.onChange(nv);
    }
  }
  return h('div', { role: 'group', 'aria-label': p.label, className: cx('gds-group', p.className) }, (p.items || []).map((it) => {
    return h('button', {
      key: it.value, type: 'button', 'aria-pressed': isOn(it.value), disabled: it.disabled,
      'aria-label': it.label ? undefined : it['aria-label'],
      className: cx('gds-btn gds-toggle', 'gds-btn--' + (p.size || 'md'), !it.label && 'gds-btn--icon'),
      onClick: () => { toggle(it.value); }
    }, it.icon && h(Icon, { name: it.icon }), it.label);
  }));
}

export { ToggleGroup };
