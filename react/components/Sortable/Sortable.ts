import { dragHold } from '../../../core/lib/hold';
import { moveItem } from '../../../core/lib/lists';
import { cx } from '../../../core/lib/utils';
import type { RowId } from '../Table/Table';
import { useHoldGuard } from '../../shared/hold';
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h, useId, useRef, useState } from '../../shared/react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactElement, ReactNode } from 'react';

export interface SortableProps<Item extends { id: RowId }> {
  items?: Item[];
  defaultItems?: Item[];
  onChange?: (items: Item[]) => void;
  renderItem?: (item: Item) => ReactNode;
  itemLabel?: (item: Item) => string;
  layout?: 'vertical' | 'horizontal' | 'grid';
  minWidth?: number;
  handle?: boolean;
  locked?: (item: Item) => boolean;
  disabled?: boolean;
  label?: string;
  className?: string;
}

interface SortBase { id: RowId; from: number; over: number }
type SortDrag = (SortBase & { kb: true }) | (SortBase & { kb?: false; x: number; y: number; offX: number; offY: number; w: number; h: number });

function Sortable<Item extends { id: RowId }>(p: SortableProps<Item>): ReactElement {
  const t = useT();
  const vs = useControlled<Item[]>(p.items, p.defaultItems || []), list = vs[0], setList = vs[1];
  const ds = useState<SortDrag | null>(null), drag = ds[0], setDrag = ds[1];
  const ms = useState(''), msg = ms[0], setMsg = ms[1];
  const auto = useId();
  const els = useRef<Record<string, HTMLElement>>({}), prev = useRef<Record<string, { x: number; y: number }>>({}), slots = useRef<{ x: number; y: number; w: number; h: number }[]>([]), dragRef = useRef<SortDrag | null>(null), rootRef = useRef<HTMLDivElement>(null);
  dragRef.current = drag;
  useHoldGuard(rootRef);
  const layout = p.layout || 'vertical';
  const name = p.itemLabel || function (it: Item) {
    const o: { label?: unknown; title?: unknown; id: RowId } = it;
    return String(o.label || o.title || o.id);
  };
  const isLocked = p.locked || function () { return false; };
  const firstLocked = list.findIndex(isLocked), maxOver = firstLocked < 0 ? list.length - 1 : firstLocked - 1;
  const order = drag ? moveItem(list, drag.from, drag.over) : list;

  // FLIP: items that changed slot start at their old position and slide to the new one.
  useIsoLayoutEffect(function () {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const next: Record<string, { x: number; y: number }> = {}, sx = window.scrollX, sy = window.scrollY;
    Object.keys(els.current).forEach(function (id) {
      const el = els.current[id];
      const r = el.getBoundingClientRect();
      next[id] = { x: r.left + sx, y: r.top + sy };
      const o = prev.current[id];
      if (!o || reduce || (drag && !drag.kb && String(drag.id) === id)) return;
      const dx = o.x - next[id].x, dy = o.y - next[id].y;
      if (!dx && !dy) return;
      el.style.transition = 'none';
      el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      el.getBoundingClientRect();
      el.style.transition = 'transform 150ms cubic-bezier(.2,0,0,1)';
      el.style.transform = '';
    });
    prev.current = next;
    if (drag && drag.kb) {
      const f = els.current[String(drag.id)], t = f && (f.querySelector<HTMLElement>('.gds-sort-handle') || f);
      if (t && document.activeElement !== t) t.focus({ preventScroll: true });
    }
  });

  function measure() {
    const sx = window.scrollX, sy = window.scrollY;
    slots.current = list.map(function (it) {
      const r = els.current[String(it.id)].getBoundingClientRect();
      return { x: r.left + sx, y: r.top + sy, w: r.width, h: r.height };
    });
  }
  function target(px: number, py: number) {
    const s = slots.current;
    let best = 0, bd = Infinity;
    for (let i = 0; i < s.length; i++) {
      const cx = s[i].x + s[i].w / 2, cy = s[i].y + s[i].h / 2;
      const d = layout === 'vertical' ? Math.abs(cy - py) : layout === 'horizontal' ? Math.abs(cx - px) : (cx - px) * (cx - px) + (cy - py) * (cy - py);
      if (d < bd) { bd = d; best = i; }
    }
    return Math.min(best, maxOver);
  }
  function commit(from: number, to: number, item: Item) {
    if (from !== to) {
      const next = moveItem(list, from, to);
      setList(next);
      if (p.onChange) p.onChange(next);
      setMsg(t('sortable.moved', { name: name(item), pos: to + 1, n: list.length }));
    } else setMsg(t('sortable.dropped', { name: name(item) }));
  }

  function onPointerDown(e: ReactPointerEvent<HTMLElement>, item: Item, index: number) {
    if (e.button !== 0 || p.disabled) return;
    if (!p.handle && e.target instanceof Element && e.target.closest('button, a, input, select, textarea, [data-no-drag]')) return;
    const startX = e.clientX, startY = e.clientY, pid = e.pointerId;
    let started = false;
    const r = els.current[String(item.id)].getBoundingClientRect();
    const hold = dragHold(e, els.current[String(item.id)], !!p.handle);
    function move(ev: PointerEvent) {
      if (ev.pointerId !== pid) return;
      if (!hold.armed) {
        if (hold.slipped(ev)) stop();
        return;
      }
      if (!started) {
        if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) < 5) return;
        started = true;
        measure();
        document.body.classList.add('gds-dragging');
        setMsg(t('sortable.picked', { name: name(item) }));
      }
      ev.preventDefault();
      if (ev.clientY < 48) window.scrollBy(0, -12);
      else if (ev.clientY > window.innerHeight - 48) window.scrollBy(0, 12);
      const over = target(ev.clientX + window.scrollX, ev.clientY + window.scrollY);
      setDrag({ id: item.id, from: index, over: over, x: ev.clientX, y: ev.clientY, offX: startX - r.left, offY: startY - r.top, w: r.width, h: r.height });
    }
    function stop() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      hold.end();
    }
    function up(ev: PointerEvent) {
      if (ev.pointerId !== pid) return;
      stop();
      document.body.classList.remove('gds-dragging');
      if (!started) return;
      const d = dragRef.current;
      if (d) commit(d.from, ev.type === 'pointercancel' ? d.from : d.over, item);
      setDrag(null);
    }
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  function onKey(e: ReactKeyboardEvent<HTMLElement>, item: Item, index: number) {
    const d = drag;
    if (e.key === ' ' || e.key === 'Enter') {
      if (e.target !== e.currentTarget) return;
      e.preventDefault();
      if (d && d.kb) { commit(d.from, d.over, item); setDrag(null); }
      else {
        measure();
        setDrag({ id: item.id, from: index, over: index, kb: true });
        setMsg(t('sortable.pickedKeyboard', { name: name(item), pos: index + 1, n: list.length }));
      }
      return;
    }
    if (!d || !d.kb) return;
    if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') e.preventDefault();
      setDrag(null);
      setMsg(t('sortable.cancelled'));
      return;
    }
    let cols = 1;
    if (layout === 'grid') {
      const s = slots.current;
      cols = s.filter(function (x) { return Math.abs(x.y - s[0].y) < 1; }).length || 1;
    }
    const steps: Record<string, number | undefined> = {
      ArrowUp: layout === 'horizontal' ? 0 : -cols, ArrowDown: layout === 'horizontal' ? 0 : cols,
      ArrowLeft: layout === 'vertical' ? 0 : -1, ArrowRight: layout === 'vertical' ? 0 : 1
    };
    const step = steps[e.key];
    if (!step) return;
    e.preventDefault();
    const over = Math.max(0, Math.min(maxOver, d.over + step));
    setDrag({ ...d, over: over });
    setMsg(t('sortable.position', { name: name(item), pos: over + 1, n: list.length }));
  }

  function content(it: Item): ReactElement {
    return h('div', { className: 'gds-sortable-content' }, p.renderItem ? p.renderItem(it) : name(it));
  }
  const ptr = drag && !drag.kb ? drag : null;
  const ghostItem = ptr ? list[ptr.from] : null;

  return h('div', { ref: rootRef, className: cx('gds-sortable', 'gds-sortable--' + layout, p.className), style: layout === 'grid' ? { '--gds-min': (p.minWidth || 160) + 'px' } as CSSProperties : undefined },
    h('p', { id: auto + 'help', className: 'gds-sr' }, t('sortable.help')),
    h('ul', { className: 'gds-sortable-list', 'aria-label': p.label }, order.map(function (it) {
      const id = String(it.id);
      const idx = list.findIndex(function (x) { return x.id === it.id; });
      const isDrag = drag && drag.id === it.id;
      if (isLocked(it)) return h('li', { key: id, ref: function (el: HTMLLIElement | null) { if (el) els.current[id] = el; else delete els.current[id]; }, className: 'gds-sortable-item is-locked' },
        p.handle && h('span', { className: 'gds-sort-handle', role: 'img', 'aria-label': t('sortable.locked') }, h(Icon, { name: 'lock' })),
        content(it));
      const handlers = {
        tabIndex: p.disabled ? -1 : 0,
        'aria-roledescription': t('sortable.item'),
        'aria-describedby': auto + 'help',
        'aria-pressed': isDrag && drag.kb ? true : undefined,
        onPointerDown: function (e: ReactPointerEvent<HTMLElement>) { onPointerDown(e, it, idx); },
        onKeyDown: function (e: ReactKeyboardEvent<HTMLElement>) { onKey(e, it, idx); }
      };
      return h('li', {
        key: id,
        ref: function (el: HTMLLIElement | null) { if (el) els.current[id] = el; else delete els.current[id]; },
        className: cx('gds-sortable-item', isDrag && (drag.kb ? 'is-lifted' : 'is-placeholder'), !p.handle && 'gds-sortable-grab'),
        ...(p.handle ? {} : handlers)
      },
        p.handle && h('button', { type: 'button', className: 'gds-sort-handle', 'aria-label': t('sortable.reorder', { name: name(it) }), ...handlers }, h(Icon, { name: 'grip' })),
        content(it));
    })),
    ghostItem && ptr && h('div', {
      className: 'gds-sort-ghost', 'aria-hidden': true,
      style: { left: ptr.x - ptr.offX, top: ptr.y - ptr.offY, width: ptr.w, height: ptr.h }
    }, h('div', { className: 'gds-sortable-item' },
      p.handle && h('span', { className: 'gds-sort-handle' }, h(Icon, { name: 'grip' })),
      content(ghostItem))),
    h('div', { className: 'gds-sr', 'aria-live': 'assertive' }, msg));
}

export { Sortable };
