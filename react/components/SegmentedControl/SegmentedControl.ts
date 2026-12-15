import { cx } from '../../../core/lib/utils';
import { useControlled, useRoving } from '../../shared/hooks';
import { h } from '../../shared/react';
import type { ReactElement } from 'react';

interface SegmentedItem { value: string; label: string; disabled?: boolean }

export interface SegmentedControlProps { items: SegmentedItem[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; label?: string; className?: string }

function SegmentedControl(p: SegmentedControlProps): ReactElement {
  const items = p.items || [];
  const [value, setValue] = useControlled<string | undefined>(p.value, p.defaultValue || (items[0] && items[0].value));
  function pick(v: string) { setValue(v); if (p.onChange) p.onChange(v); }
  return h('div', { role: 'radiogroup', 'aria-label': p.label, className: cx('gds-seg', p.className), onKeyDown: useRoving(items, value, pick) },
    items.map((t) => {
      const on = t.value === value;
      return h('button', {
        key: t.value, type: 'button', role: 'radio', 'aria-checked': on, tabIndex: on ? 0 : -1,
        'data-v': t.value, disabled: t.disabled, className: 'gds-seg-item',
        onClick: () => { pick(t.value); }
      }, t.label);
    }));
}

export { SegmentedControl };
