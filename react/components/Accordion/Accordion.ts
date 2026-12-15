import { cx } from '../../../core/lib/utils';
import { useControlled } from '../../shared/hooks';
import { Icon } from '../../shared/icon';
import { h, useEffect, useId, useRef } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface AccordionItem { value: string; title: ReactNode; content: ReactNode; disabled?: boolean }
export type AccordionProps = { items: AccordionItem[]; className?: string } & (
  | { type?: 'single'; value?: string | null; defaultValue?: string | null; onChange?: (value: string | null) => void }
  | { type: 'multiple'; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }
);

function Accordion(p: AccordionProps): ReactElement {
  const multi = p.type === 'multiple', auto = useId();
  const [value, setValue] = useControlled<string | string[] | null>(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : null));
  function isOpen(v: string) { return multi ? (Array.isArray(value) ? value : []).indexOf(v) >= 0 : value === v; }
  function toggle(v: string) {
    if (p.type === 'multiple') {
      const cur = Array.isArray(value) ? value : [];
      const nv = isOpen(v) ? cur.filter(function (x) { return x !== v; }) : cur.concat(v);
      setValue(nv);
      if (p.onChange) p.onChange(nv);
    } else {
      const nv = isOpen(v) ? null : v;
      setValue(nv);
      if (p.onChange) p.onChange(nv);
    }
  }
  return h('div', { className: cx('gds-accordion', p.className) }, (p.items || []).map(function (it) {
    const open = isOpen(it.value), id = auto + it.value;
    return h('div', { key: it.value, className: cx('gds-acc-item', open && 'is-open') },
      h('h3', { className: 'gds-acc-h' },
        h('button', { type: 'button', id: id + 'b', className: 'gds-acc-trigger', 'aria-expanded': open, 'aria-controls': id + 'p', disabled: it.disabled, onClick: function () { toggle(it.value); } },
          h('span', null, it.title), h(Icon, { name: 'caret', className: 'gds-acc-icon' }))),
      h(AccordionPanel, { id: id + 'p', labelledBy: id + 'b', open: open }, it.content));
  }));
}

function AccordionPanel(p: { id: string; labelledBy: string; open: boolean; children?: ReactNode }): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(function () { if (ref.current) ref.current.inert = !p.open; }, [p.open]);
  return h('div', { ref: ref, id: p.id, role: 'region', 'aria-labelledby': p.labelledBy, className: 'gds-acc-panel' },
    h('div', { className: 'gds-acc-inner' }, h('div', { className: 'gds-acc-content' }, p.children)));
}

export { Accordion };
