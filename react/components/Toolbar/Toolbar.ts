import { cx } from '../../../core/lib/utils';
import { Separator } from '../Separator/Separator';
import { useRoving } from '../../shared/hooks';
import { React, h, useEffect, useRef } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface ToolbarProps {
  label?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  children?: ReactNode;
}

function Toolbar(p: ToolbarProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null), cur = useRef(0);
  const vertical = p.orientation === 'vertical';
  function controls() {
    return Array.from(ref.current!.querySelectorAll<HTMLElement>('button:not(:disabled):not([role="menuitem"]), a[href], [role="button"]:not([aria-disabled="true"])'));
  }
  function apply() {
    const list = controls();
    if (cur.current > list.length - 1) cur.current = Math.max(0, list.length - 1);
    list.forEach((el, i) => {
      el.setAttribute('data-v', String(i));
      el.tabIndex = i === cur.current ? 0 : -1;
    });
  }
  useEffect(apply);

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.defaultPrevented || (e.target instanceof Element && e.target.closest('[role="menu"], input, textarea, select, [contenteditable]'))) return;
    const prev = vertical ? 'ArrowUp' : 'ArrowLeft', next = vertical ? 'ArrowDown' : 'ArrowRight';
    if ([prev, next, 'Home', 'End'].indexOf(e.key) < 0) return;
    const items = controls().map((el, i) => ({ value: i }));
    useRoving(items, cur.current, (v) => { cur.current = v; apply(); })(e);
  }
  function onFocus(e: React.FocusEvent<HTMLDivElement>) {
    const i = e.target instanceof HTMLElement ? controls().indexOf(e.target) : -1;
    if (i >= 0 && i !== cur.current) { cur.current = i; apply(); }
  }

  const kids = React.Children.map(p.children, (c) => {
    return React.isValidElement<{ orientation?: string }>(c) && c.type === Separator && !c.props.orientation
      ? React.cloneElement(c, { orientation: vertical ? 'horizontal' : 'vertical' })
      : c;
  });
  return h('div', {
    role: 'toolbar', 'aria-label': p.label, 'aria-orientation': vertical ? 'vertical' : 'horizontal',
    className: cx('gds-toolbar', vertical && 'gds-toolbar--v', p.className), ref: ref, onKeyDown: onKeyDown, onFocus: onFocus
  }, kids);
}

export { Toolbar };
