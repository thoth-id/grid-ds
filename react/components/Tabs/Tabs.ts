import { cx } from '../../../core/lib/utils';
import { useControlled, useRoving } from '../../shared/hooks';
import { h, useId } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface TabItem { value: string; label: ReactNode; content?: ReactNode; count?: number; disabled?: boolean }
export interface TabsProps { items: TabItem[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; label?: string; className?: string }

function Tabs(p: TabsProps): ReactElement {
  const items = p.items || [];
  const [value, setValue] = useControlled(p.value, p.defaultValue || (items[0] && items[0].value));
  const auto = useId();
  function pick(v: string) { setValue(v); if (p.onChange) p.onChange(v); }
  const current = items.find(function (t) { return t.value === value; });
  return h('div', { className: cx('gds-tabs', p.className) },
    h('div', { role: 'tablist', 'aria-label': p.label, className: 'gds-tablist', onKeyDown: useRoving(items, value, pick) },
      items.map(function (t) {
        const on = t.value === value;
        return h('button', {
          key: t.value, type: 'button', role: 'tab', id: auto + 't' + t.value, 'data-v': t.value,
          'aria-selected': on, 'aria-controls': on && current && current.content !== undefined ? auto + 'p' : undefined, tabIndex: on ? 0 : -1, disabled: t.disabled,
          className: 'gds-tab', onClick: function () { pick(t.value); }
        }, t.label, t.count != null && h('span', { className: 'gds-tab-count' }, t.count));
      })),
    current && current.content !== undefined && h('div', { role: 'tabpanel', id: auto + 'p', 'aria-labelledby': auto + 't' + value, tabIndex: 0, className: 'gds-tabpanel' }, current.content));
}

export { Tabs };
