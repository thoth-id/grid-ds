import { resizableInit, resizableRange, resizableSplit } from '../../../core/lib/layout';
import { cx } from '../../../core/lib/utils';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { React, h, useId, useRef, useState } from '../../shared/react';
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactElement, ReactNode } from 'react';

export interface ResizablePanelProps {
  /** Starting size in percent. Panels without one share what is left. */
  defaultSize?: number;
  /** Smallest size in percent (default 10). */
  minSize?: number;
  /** Largest size in percent (default 100). */
  maxSize?: number;
  /** Names the handle after this panel for screen readers. */
  label?: string;
  className?: string;
  children?: ReactNode;
}

export interface ResizableProps {
  direction?: 'horizontal' | 'vertical';
  sizes?: number[];
  defaultSizes?: number[];
  onLayout?: (sizes: number[]) => void;
  /** Percent moved by one arrow key press (default 5). */
  step?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

interface ResizeDrag { i: number; base: number[]; from: number; avail: number }

function ResizablePanel(p: ResizablePanelProps): ReactElement {
  return h(React.Fragment, null, p.children);
}

function Resizable(p: ResizableProps): ReactElement {
  const t = useT();
  const panels = React.Children.toArray(p.children).filter(React.isValidElement<ResizablePanelProps>);
  const vertical = p.direction === 'vertical', auto = useId();
  const [sizesProp, setSizes] = useControlled<number[] | null>(p.sizes, null);
  const sizes = sizesProp && sizesProp.length === panels.length ? sizesProp : resizableInit(panels, p.defaultSizes);
  const [dragging, setDragging] = useState(-1);
  const root = useRef<HTMLDivElement>(null), drag = useRef<ResizeDrag | null>(null);
  const step = p.step || 5;
  const lims = panels.map(function (c) {
    return { min: c.props.minSize == null ? 10 : c.props.minSize, max: c.props.maxSize == null ? 100 : c.props.maxSize };
  });

  function commit(next: number[]) {
    setSizes(next);
    if (p.onLayout) p.onLayout(next.map(function (v) { return Math.round(v * 100) / 100; }));
  }
  function onDown(i: number, e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !root.current) return;
    const r = root.current.getBoundingClientRect();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* synthetic or finished pointer */ }
    e.currentTarget.focus();
    drag.current = {
      i: i, base: sizes.slice(), from: vertical ? e.clientY : e.clientX,
      avail: Math.max(1, (vertical ? r.height : r.width) - 2 - (panels.length - 1))
    };
    setDragging(i);
  }
  function onMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const delta = ((vertical ? e.clientY : e.clientX) - d.from) / d.avail * 100;
    commit(resizableSplit(d.base, lims, d.i, d.base[d.i] + delta));
  }
  function onUp(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    drag.current = null;
    setDragging(-1);
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) { /* already released */ }
  }
  function onKey(i: number, e: KeyboardEvent<HTMLDivElement>) {
    const dec = vertical ? 'ArrowUp' : 'ArrowLeft', inc = vertical ? 'ArrowDown' : 'ArrowRight';
    const r = resizableRange(sizes, lims, i);
    let want: number;
    if (e.key === dec) want = sizes[i] - step;
    else if (e.key === inc) want = sizes[i] + step;
    else if (e.key === 'Home') want = r.lo;
    else if (e.key === 'End') want = r.hi;
    else return;
    e.preventDefault();
    commit(resizableSplit(sizes, lims, i, want));
  }

  const kids: ReactElement[] = [];
  panels.forEach(function (c, i) {
    if (i) {
      const j = i - 1, r = resizableRange(sizes, lims, j);
      kids.push(h('div', {
        key: 'h' + j, role: 'separator', tabIndex: 0,
        'aria-orientation': vertical ? 'horizontal' : 'vertical',
        'aria-label': panels[j].props.label ? t('resizable.resize', { name: panels[j].props.label }) : t('resizable.resizePanels'),
        'aria-controls': auto + 'p' + j,
        'aria-valuenow': Math.round(sizes[j]), 'aria-valuemin': Math.round(r.lo), 'aria-valuemax': Math.round(r.hi),
        className: cx('gds-resize-handle', dragging === j && 'is-drag'),
        onPointerDown: function (e: PointerEvent<HTMLDivElement>) { onDown(j, e); }, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp, onLostPointerCapture: onUp,
        onKeyDown: function (e: KeyboardEvent<HTMLDivElement>) { onKey(j, e); }
      }));
    }
    kids.push(h('div', {
      key: 'p' + i, id: auto + 'p' + i, className: cx('gds-resize-panel', c.props.className),
      style: { flex: sizes[i] + ' 1 0px' }
    }, c.props.children));
  });

  return h('div', {
    ref: root, className: cx('gds-resize', vertical ? 'gds-resize--v' : 'gds-resize--h', dragging >= 0 && 'is-drag', p.className), style: p.style
  }, kids);
}

export { Resizable, ResizablePanel };
