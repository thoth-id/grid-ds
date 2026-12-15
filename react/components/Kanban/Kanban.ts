import { dragHold } from '../../../core/lib/hold';
import { kanbanView } from '../../../core/lib/lists';
import type { KanbanDrag } from '../../../core/lib/lists';
import { clamp, cx } from '../../../core/lib/utils';
import { Badge } from '../Badge/Badge';
import type { RowId } from '../Table/Table';
import { useHoldGuard } from '../../shared/hold';
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h, useId, useRef, useState } from '../../shared/react';
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactElement, ReactNode } from 'react';

export interface KanbanColumn<Item extends { id: RowId }> {
  id: RowId;
  title: string;
  limit?: number;
  items: Item[];
}
export interface KanbanMove {
  itemId: RowId;
  from: { column: RowId; index: number };
  to: { column: RowId; index: number };
}
export interface KanbanProps<Item extends { id: RowId }> {
  columns?: KanbanColumn<Item>[];
  defaultColumns?: KanbanColumn<Item>[];
  onChange?: (columns: KanbanColumn<Item>[], move: KanbanMove) => void;
  renderCard?: (item: Item) => ReactNode;
  cardLabel?: (item: Item) => string;
  footer?: (column: KanbanColumn<Item>) => ReactNode;
  handle?: boolean;
  disabled?: boolean;
  className?: string;
}

interface KanbanPointer extends KanbanDrag { kb?: false; x: number; y: number; offX: number; offY: number; w: number; h: number }
interface KanbanKeyboard extends KanbanDrag { kb: true }
type KanbanState = KanbanPointer | KanbanKeyboard;

const KANBAN_ZONE = 48;

function kanbanRamp(depth: number): number { return Math.round(2 + 8 * clamp(depth / KANBAN_ZONE)); }

function Kanban<Item extends { id: RowId }>(p: KanbanProps<Item>): ReactElement {
  const t = useT();
  const vs = useControlled<KanbanColumn<Item>[]>(p.columns, p.defaultColumns || []), cols = vs[0], setCols = vs[1];
  const ds = useState<KanbanState | null>(null), drag = ds[0], setDrag = ds[1];
  const ms = useState(''), msg = ms[0], setMsg = ms[1];
  const auto = useId();
  const boardRef = useRef<HTMLDivElement>(null), colEls = useRef<HTMLElement[]>([]), listEls = useRef<HTMLElement[]>([]);
  const els = useRef<Record<string, HTMLElement>>({}), prev = useRef<Record<string, { x: number; y: number }>>({}), latest = useRef<KanbanPointer | null>(null), focusId = useRef<RowId | null>(null);
  useHoldGuard(boardRef);
  const name = p.cardLabel || function (it: Item) {
    const o: { title?: unknown; label?: unknown; id: RowId } = it;
    return String(o.title || o.label || o.id);
  };
  const view = kanbanView(cols, drag);

  // FLIP: cards that changed slot start at their old position and slide to the new one.
  useIsoLayoutEffect(function () {
    const board = boardRef.current;
    if (!board) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const next: Record<string, { x: number; y: number }> = {}, br = board.getBoundingClientRect(), sy = window.scrollY;
    Object.keys(els.current).forEach(function (id) {
      const el = els.current[id];
      const r = el.getBoundingClientRect();
      next[id] = { x: r.left - br.left + board.scrollLeft, y: r.top + sy };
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
    if (focusId.current != null) {
      const f = els.current[String(focusId.current)], t = f && (f.querySelector<HTMLElement>('.gds-sort-handle') || f);
      focusId.current = null;
      if (t && document.activeElement !== t) t.focus({ preventScroll: true });
    }
  });

  function locate(id: RowId, px: number, py: number) {
    let col = 0, bd = Infinity, over = 0;
    colEls.current.forEach(function (el, i) {
      const r = el.getBoundingClientRect();
      const d = px < r.left ? r.left - px : px > r.right ? px - r.right : 0;
      if (d < bd) { bd = d; col = i; }
    });
    const ul = listEls.current[col], y = py - ul.getBoundingClientRect().top;
    Array.from(ul.children).forEach(function (li) {
      if (!(li instanceof HTMLElement)) return;
      if (li.getAttribute('data-id') === String(id)) return;
      if (li.offsetTop + li.offsetHeight / 2 < y) over++;
    });
    return { col: col, over: over };
  }

  function commit(d: KanbanDrag, item: Item) {
    const from = { column: cols[d.fromCol].id, index: d.fromIdx }, to = { column: cols[d.col].id, index: d.over };
    if (d.fromCol === d.col && d.fromIdx === d.over) { setMsg(t('sortable.dropped', { name: name(item) })); return; }
    const items = kanbanView(cols, d);
    const next = cols.map(function (c, ci) { return { ...c, items: items[ci] }; });
    setCols(next);
    if (p.onChange) p.onChange(next, { itemId: item.id, from: from, to: to });
    setMsg(t('kanban.moved', { name: name(item), column: cols[d.col].title, pos: d.over + 1, n: items[d.col].length }));
  }

  function onPointerDown(e: ReactPointerEvent<HTMLElement>, item: Item, ci: number, idx: number) {
    if (e.button !== 0 || p.disabled) return;
    if (!p.handle && e.target instanceof Element && e.target.closest('button, a, input, select, textarea, [data-no-drag]')) return;
    const startX = e.clientX, startY = e.clientY, pid = e.pointerId;
    let started = false, raf = 0, last: { x: number; y: number } | null = null;
    const r = els.current[String(item.id)].getBoundingClientRect();
    const hold = dragHold(e, els.current[String(item.id)], !!p.handle);
    function update(x: number, y: number) {
      const loc = locate(item.id, x, y);
      const d: KanbanPointer = { id: item.id, fromCol: ci, fromIdx: idx, col: loc.col, over: loc.over, x: x, y: y, offX: startX - r.left, offY: startY - r.top, w: r.width, h: r.height };
      latest.current = d;
      setDrag(d);
    }
    function tick() {
      raf = 0;
      const board = boardRef.current;
      if (!started || !last || !board) return;
      const br = board.getBoundingClientRect();
      let moved = false;
      if (last.y < KANBAN_ZONE) { window.scrollBy(0, -kanbanRamp(KANBAN_ZONE - last.y)); moved = true; }
      else if (last.y > window.innerHeight - KANBAN_ZONE) { window.scrollBy(0, kanbanRamp(last.y - window.innerHeight + KANBAN_ZONE)); moved = true; }
      const sl = board.scrollLeft;
      if (last.x < br.left + KANBAN_ZONE) board.scrollLeft -= kanbanRamp(br.left + KANBAN_ZONE - last.x);
      else if (last.x > br.right - KANBAN_ZONE) board.scrollLeft += kanbanRamp(last.x - br.right + KANBAN_ZONE);
      if (board.scrollLeft !== sl) moved = true;
      if (moved) update(last.x, last.y);
      raf = requestAnimationFrame(tick);
    }
    function move(ev: PointerEvent) {
      if (ev.pointerId !== pid) return;
      if (!hold.armed) {
        if (hold.slipped(ev)) stop();
        return;
      }
      if (!started) {
        if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) < 5) return;
        started = true;
        // A card that changes column is remounted; capture on the board so touch keeps sending events.
        const board = boardRef.current;
        if (board && board.setPointerCapture) board.setPointerCapture(pid);
        document.body.classList.add('gds-dragging');
        setMsg(t('sortable.picked', { name: name(item) }));
      }
      ev.preventDefault();
      last = { x: ev.clientX, y: ev.clientY };
      update(last.x, last.y);
      if (!raf) raf = requestAnimationFrame(tick);
    }
    function stop() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      hold.end();
      if (raf) cancelAnimationFrame(raf);
    }
    function up(ev: PointerEvent) {
      if (ev.pointerId !== pid) return;
      stop();
      document.body.classList.remove('gds-dragging');
      if (!started) return;
      const d = latest.current;
      if (d) commit(ev.type === 'pointercancel' ? { ...d, col: d.fromCol, over: d.fromIdx } : d, item);
      setDrag(null);
    }
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  function onKey(e: ReactKeyboardEvent<HTMLElement>, item: Item, ci: number, idx: number) {
    const d = drag;
    if (e.key === ' ' || e.key === 'Enter') {
      if (e.target !== e.currentTarget) return;
      e.preventDefault();
      focusId.current = item.id;
      if (d && d.kb) { commit(d, item); setDrag(null); }
      else {
        setDrag({ id: item.id, fromCol: ci, fromIdx: idx, col: ci, over: idx, kb: true });
        setMsg(t('kanban.pickedKeyboard', { name: name(item), column: cols[ci].title, pos: idx + 1, n: cols[ci].items.length }));
      }
      return;
    }
    if (!d || !d.kb) return;
    if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') { e.preventDefault(); focusId.current = item.id; }
      setDrag(null);
      setMsg(t('sortable.cancelled'));
      return;
    }
    const dc = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    const dr = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    if (!dc && !dr) return;
    e.preventDefault();
    const col = Math.max(0, Math.min(cols.length - 1, d.col + dc));
    const size = view[col].length - (col === d.col ? 1 : 0);
    let over = col === d.col ? d.over + dr : Math.min(d.over, size);
    over = Math.max(0, Math.min(size, over));
    if (col === d.col && over === d.over) return;
    focusId.current = item.id;
    setDrag({ ...d, col: col, over: over });
    setMsg(t('kanban.position', { name: name(item), column: cols[col].title, pos: over + 1, n: size + 1 }));
  }

  function content(it: Item): ReactElement {
    return h('div', { className: 'gds-kanban-content' }, p.renderCard ? p.renderCard(it) : name(it));
  }
  const ptr = drag && !drag.kb ? drag : null;
  const ghostItem = ptr ? cols[ptr.fromCol].items[ptr.fromIdx] : null;

  return h('div', { className: cx('gds-kanban', p.className) },
    h('p', { id: auto + 'help', className: 'gds-sr' }, t('kanban.help')),
    h('div', { className: 'gds-kanban-board', ref: boardRef },
      cols.map(function (col, ci) {
        const items = view[ci], n = items.length, over = col.limit != null && n > col.limit;
        return h('section', {
          key: col.id, className: 'gds-kanban-col', 'aria-label': col.title,
          ref: function (el: HTMLElement | null) { if (el) colEls.current[ci] = el; }
        },
          h('header', { className: 'gds-kanban-head' },
            h('h3', { className: 'gds-kanban-title' }, col.title),
            over
              ? h(Badge, { tone: 'warning', dot: true }, n + ' / ' + col.limit, h('span', { className: 'gds-sr' }, t('kanban.overLimit')))
              : h('span', { className: 'gds-kanban-count' }, n, col.limit != null && ' / ' + col.limit)),
          h('ul', {
            className: 'gds-kanban-list', 'aria-label': t('kanban.cards', { title: col.title }),
            ref: function (el: HTMLUListElement | null) { if (el) listEls.current[ci] = el; }
          }, items.map(function (it) {
            const id = String(it.id);
            const idx = col.items.findIndex(function (x) { return x.id === it.id; });
            const isDrag = drag && drag.id === it.id;
            const fromIdx = isDrag ? drag.fromIdx : idx, fromCol = isDrag ? drag.fromCol : ci;
            const handlers = {
              tabIndex: p.disabled ? -1 : 0,
              'aria-roledescription': t('kanban.card'),
              'aria-describedby': auto + 'help',
              'aria-pressed': isDrag && drag.kb ? true : undefined,
              onPointerDown: function (e: ReactPointerEvent<HTMLElement>) { onPointerDown(e, it, fromCol, fromIdx); },
              onKeyDown: function (e: ReactKeyboardEvent<HTMLElement>) { onKey(e, it, fromCol, fromIdx); }
            };
            return h('li', {
              key: id, 'data-id': id,
              ref: function (el: HTMLLIElement | null) { if (el) els.current[id] = el; else delete els.current[id]; },
              className: cx('gds-kanban-card', isDrag && (drag.kb ? 'is-lifted' : 'is-placeholder'), !p.handle && !p.disabled && 'gds-kanban-grab'),
              ...(p.handle ? {} : handlers)
            },
              p.handle && h('button', { type: 'button', className: 'gds-sort-handle', 'aria-label': t('kanban.move', { name: name(it) }), ...handlers }, h(Icon, { name: 'grip' })),
              content(it));
          })),
          n === 0 && h('div', { className: 'gds-kanban-empty' }, t('kanban.empty')),
          p.footer && h('div', { className: 'gds-kanban-foot' }, p.footer(col)));
      })),
    ghostItem && ptr && h('div', {
      className: 'gds-sort-ghost', 'aria-hidden': true,
      style: { left: ptr.x - ptr.offX, top: ptr.y - ptr.offY, width: ptr.w, height: ptr.h }
    }, h('div', { className: 'gds-kanban-card' },
      p.handle && h('span', { className: 'gds-sort-handle' }, h(Icon, { name: 'grip' })),
      content(ghostItem))),
    h('div', { className: 'gds-sr', 'aria-live': 'assertive' }, msg));
}

export { Kanban };
