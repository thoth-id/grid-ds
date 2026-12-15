import type { IconName } from '../../../core/lib/icons';
import { controlsMove, controlsRove } from '../../../core/lib/keyboard';
import { cx } from '../../../core/lib/utils';
import { useControlled } from '../../shared/hooks';
import { Icon } from '../../shared/icon';
import { h, useEffect, useRef } from '../../shared/react';
import type { CSSProperties, ReactElement, ReactNode } from 'react';

export interface TileItem {
  value: string;
  label: string;
  description?: ReactNode;
  icon?: IconName;
  image?: string;
  preview?: ReactNode;
  disabled?: boolean;
}
interface TilePickerBase {
  items: TileItem[];
  label: string;
  columns?: number;
  minWidth?: number;
  aspect?: string;
  size?: 'sm' | 'md';
  className?: string;
}
export interface TilePickerRadioProps extends TilePickerBase {
  type?: 'radio';
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}
export interface TilePickerCheckboxProps extends TilePickerBase {
  type: 'checkbox';
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}
export type TilePickerProps = TilePickerRadioProps | TilePickerCheckboxProps;

function TilePicker(p: TilePickerProps): ReactElement {
  const multi = p.type === 'checkbox', items = p.items || [], ref = useRef<HTMLDivElement>(null);
  const [value, setValue] = useControlled<string[] | string | undefined>(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : undefined));
  const sm = p.size === 'sm';
  function isOn(v: string) { return multi ? (Array.isArray(value) ? value : []).indexOf(v) >= 0 : value === v; }
  function pick(v: string) {
    if (p.type === 'checkbox') {
      const cur = Array.isArray(value) ? value : [];
      const nv = isOn(v) ? cur.filter((x) => x !== v) : cur.concat(v);
      setValue(nv);
      if (p.onChange) p.onChange(nv);
    } else {
      if (v === value) return;
      setValue(v);
      if (p.onChange) p.onChange(v);
    }
  }
  const SEL = '.gds-tile';
  useEffect(() => { if (ref.current) controlsRove(ref.current, SEL, document.activeElement); });
  const style: CSSProperties & Record<`--${string}`, string | number> = {};
  if (p.columns) style['--gds-cols'] = p.columns;
  else style['--gds-min'] = (p.minWidth || (sm ? 52 : 160)) + 'px';
  if (!sm) style['--gds-aspect'] = p.aspect || '16/10';
  return h('div', {
    ref: ref, role: multi ? 'group' : 'radiogroup', 'aria-label': p.label,
    className: cx('gds-tiles', sm && 'gds-tiles--sm', p.columns && 'has-cols', p.className), style: style,
    onFocus: (e) => { if (ref.current && e.target instanceof Element && e.target.matches(SEL)) controlsRove(ref.current, SEL, e.target); },
    onKeyDown: (e) => {
      if (!ref.current || !(e.target instanceof Element) || !e.target.matches(SEL)) return;
      const n = controlsMove(ref.current, SEL, e, true);
      const v = n && n.getAttribute('data-v');
      if (n && !multi && v != null) pick(v);
    }
  }, items.map((it) => {
    const on = isOn(it.value);
    return h('button', {
      key: it.value, type: 'button', role: multi ? 'checkbox' : 'radio', 'aria-checked': on, 'data-v': it.value,
      disabled: it.disabled, tabIndex: -1, className: cx('gds-tile', on && 'is-on'),
      'aria-label': sm ? it.label : undefined, title: sm ? it.label : undefined,
      onClick: () => { pick(it.value); }
    },
      h('span', { className: 'gds-tile-pic' },
        it.preview ? it.preview
          : it.image ? h('img', { src: it.image, alt: '', draggable: false })
          : it.icon ? h(Icon, { name: it.icon, size: sm ? 20 : 32 }) : null,
        !sm && on && h('span', { className: 'gds-tile-mark', 'aria-hidden': true }, h(Icon, { name: 'check', size: 14 }))),
      !sm && h('span', { className: 'gds-tile-text' },
        h('span', { className: 'gds-tile-title' }, it.label),
        it.description && h('span', { className: 'gds-tile-desc' }, it.description)));
  }));
}

export { TilePicker };
