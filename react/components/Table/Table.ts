import { cx } from '../../../core/lib/utils';
import { Button } from '../Button/Button';
import { InputSearch } from '../InputSearch/InputSearch';
import { ToggleGroup } from '../ToggleGroup/ToggleGroup';
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { React, h, useEffect, useRef, useState } from '../../shared/react';
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactElement, ReactNode, UIEvent } from 'react';

export interface TableColumn<Row> {
  key: string;
  label: ReactNode;
  width?: number | string;
  align?: 'left' | 'center' | 'right';
  numeric?: boolean;
  sortable?: boolean;
  sortValue?: (row: Row) => string | number;
  render?: (row: Row) => ReactNode;
  minWidth?: number;
  maxWidth?: number;
  resizable?: boolean;
}
export type RowId = string | number;
export interface TableContext { selected: RowId[]; clear: () => void }
export interface TableProps<Row extends Record<string, unknown>> {
  columns: TableColumn<Row>[];
  rows: Row[];
  caption?: string;
  empty?: ReactNode;
  defaultSort?: { key: string; dir: 'asc' | 'desc' };
  selectable?: boolean;
  selected?: RowId[];
  defaultSelected?: RowId[];
  onSelectionChange?: (ids: RowId[]) => void;
  toolbar?: ReactNode | ((context: TableContext) => ReactNode);
  resizable?: boolean;
  onColumnResize?: (key: string, width: number) => void;
  stickyHeader?: boolean;
  maxHeight?: number | string;
  virtual?: boolean;
  className?: string;
}
export interface TableToolbarProps {
  search?: string;
  defaultSearch?: string;
  onSearchChange?: (value: string) => void;
  searchLabel?: string;
  searchPlaceholder?: string;
  filters?: { value: string; label: string; disabled?: boolean }[];
  filterType?: 'single' | 'multiple';
  filterLabel?: string;
  filterValue?: string | string[] | null;
  defaultFilterValue?: string | string[] | null;
  onFilterChange?: (value: string | string[] | null) => void;
  selectedCount?: number;
  onClearSelection?: () => void;
  bulkActions?: ReactNode;
  children?: ReactNode;
  className?: string;
}

interface TableDrag { id: number; key: string; x: number; w: number; base: Record<string, number>; last: number }

function checkBox(): ReactElement {
  return h('span', { className: 'gds-check-box', 'aria-hidden': true },
    h(Icon, { name: 'check', className: 'gds-check-mark', size: 12 }),
    h('span', { className: 'gds-check-dash' }));
}

const TableCtx = React.createContext<TableContext | null>(null);

const TABLE_OVERSCAN = 6;

function Table<Row extends Record<string, unknown>>(p: TableProps<Row>): ReactElement {
  const t = useT();
  const cols = p.columns || [], rows = p.rows || [];
  const virtual = !!p.virtual, resizable = !!p.resizable, sticky = !!p.stickyHeader || virtual;
  const ss = useState<TableProps<Row>['defaultSort'] | null>(p.defaultSort || null), sort = ss[0], setSort = ss[1];
  const vs = useControlled<RowId[]>(p.selected, p.defaultSelected || []), selected = vs[0], setSelectedRaw = vs[1];
  const ws = useState<Record<string, number>>({}), widths = ws[0], setWidths = ws[1];
  const fs = useState(0), first = fs[0], setFirst = fs[1];
  const as = useState(0), active = as[0], setActive = as[1];
  const ms = useState({ rh: 36, hh: 36, vh: 400 }), metrics = ms[0], setMetrics = ms[1];
  const head = useRef<HTMLInputElement>(null), wrap = useRef<HTMLDivElement>(null), drag = useRef<TableDrag | null>(null), pending = useRef<number | null>(null), tries = useRef(0);
  function rowId(r: Row, i: number): RowId { return r.id != null ? r.id as RowId : i; }
  const ids = React.useMemo(function () { return rows.map(rowId); }, [rows]);
  const selSet = React.useMemo(function () { return new Set(selected); }, [selected]);
  let count = 0;
  ids.forEach(function (id) { if (selSet.has(id)) count++; });
  const all = ids.length > 0 && count === ids.length, some = count > 0 && !all;
  useEffect(function () { if (head.current) head.current.indeterminate = some; }, [some]);
  function setSelected(v: RowId[]) { setSelectedRaw(v); if (p.onSelectionChange) p.onSelectionChange(v); }
  function toggleRow(id: RowId) { setSelected(selSet.has(id) ? selected.filter(function (x) { return x !== id; }) : selected.concat(id)); }
  function sortBy(key: string) { setSort(!sort || sort.key !== key ? { key: key, dir: 'asc' } : sort.dir === 'asc' ? { key: key, dir: 'desc' } : null); }

  const shown = React.useMemo(function () {
    const list = rows.map(function (r, i) { return { r: r, id: ids[i] }; });
    if (sort) {
      const col = cols.find(function (c) { return c.key === sort.key; });
      const get: (r: Row) => unknown = col && col.sortValue ? col.sortValue : function (r) { return r[sort.key]; };
      list.sort(function (a, b) {
        const x = get(a.r), y = get(b.r);
        const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
        return sort.dir === 'asc' ? d : -d;
      });
    }
    return list;
  }, [rows, ids, cols, sort]);
  const n = shown.length;
  const span = cols.length + (p.selectable ? 1 : 0);

  function minOf(c: TableColumn<Row>) { return c.minWidth != null ? c.minWidth : 48; }
  function maxOf(c: TableColumn<Row>) { return c.maxWidth != null ? c.maxWidth : Infinity; }
  function measure(): Record<string, number> {
    const w: Record<string, number> = {};
    if (wrap.current) wrap.current.querySelectorAll('thead th[data-col]').forEach(function (th) { w[th.getAttribute('data-col') || ''] = th.getBoundingClientRect().width; });
    return { ...widths, ...w };
  }
  const aw = useState<Record<string, number>>({}), autoW = aw[0], setAutoW = aw[1];
  useIsoLayoutEffect(function () {
    if (!resizable || !wrap.current) return;
    const el = wrap.current;
    function read() {
      const w: Record<string, number> = {};
      el.querySelectorAll('thead th[data-col]').forEach(function (th) { w[th.getAttribute('data-col') || ''] = Math.round(th.getBoundingClientRect().width); });
      setAutoW(w);
    }
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return function () { ro.disconnect(); };
  }, [resizable, cols.length]);
  function setWidth(key: string, w: number, base: Record<string, number>) {
    const o = { ...base };
    o[key] = w;
    setWidths(o);
  }
  function dragStart(e: ReactPointerEvent<HTMLElement>, c: TableColumn<Row>) {
    if (e.button !== 0) return;
    e.preventDefault();
    const base = measure();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, key: c.key, x: e.clientX, w: base[c.key], base: base, last: base[c.key] };
    setWidths(base);
    e.currentTarget.classList.add('is-active');
  }
  function dragMove(e: ReactPointerEvent<HTMLElement>, c: TableColumn<Row>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.last = Math.round(Math.max(Math.min(minOf(c), d.w), Math.min(maxOf(c), d.w + e.clientX - d.x)));
    setWidth(d.key, d.last, d.base);
  }
  function dragEnd(e: ReactPointerEvent<HTMLElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    e.currentTarget.classList.remove('is-active');
    if (d.last !== Math.round(d.w) && p.onColumnResize) p.onColumnResize(d.key, d.last);
  }
  function resizeKey(e: ReactKeyboardEvent<HTMLElement>, c: TableColumn<Row>) {
    const k = e.key, base = measure(), cur = Math.round(base[c.key]);
    let w: number;
    const step = e.shiftKey ? 50 : 10;
    if (k === 'ArrowRight') w = cur + step;
    else if (k === 'ArrowLeft') w = cur - step;
    else if (k === 'Home') w = minOf(c);
    else if (k === 'End' && maxOf(c) !== Infinity) w = maxOf(c);
    else return;
    e.preventDefault();
    w = Math.max(minOf(c), Math.min(maxOf(c), w));
    setWidth(c.key, w, base);
    if (w !== cur && p.onColumnResize) p.onColumnResize(c.key, w);
  }

  const rh = metrics.rh, hh = metrics.hh, vh = metrics.vh;
  let a = 0, b = n, act = -1;
  if (virtual) {
    const f = Math.min(first, Math.max(0, n - 1));
    a = Math.max(0, f - TABLE_OVERSCAN);
    b = Math.min(n, f + Math.ceil(vh / rh) + TABLE_OVERSCAN + 1);
    act = Math.max(a, Math.min(b - 1, active));
  }
  useIsoLayoutEffect(function () {
    const el = wrap.current;
    if (!virtual || !el) return;
    const tr = el.querySelector('tbody tr[data-index]'), th = el.querySelector('thead');
    const next = { rh: tr ? tr.getBoundingClientRect().height || rh : rh, hh: th ? th.getBoundingClientRect().height : hh, vh: el.clientHeight || vh };
    if (Math.abs(next.rh - rh) > 0.5 || Math.abs(next.hh - hh) > 0.5 || next.vh !== vh) setMetrics(next);
  });
  useEffect(function () {
    const el = wrap.current;
    if (!virtual || !el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(function () { setMetrics(function (m) { return el.clientHeight && el.clientHeight !== m.vh ? { ...m, vh: el.clientHeight } : m; }); });
    ro.observe(el);
    return function () { ro.disconnect(); };
  }, [virtual]);
  useEffect(function () {
    const t = pending.current;
    if (t == null || !wrap.current) return;
    const el = wrap.current.querySelector<HTMLElement>('tr[data-index="' + t + '"]');
    if (el) { pending.current = null; el.focus({ preventScroll: true }); }
    else if (++tries.current > 3) pending.current = null;
  });
  function onScroll(e: UIEvent<HTMLDivElement>) {
    if (!virtual) return;
    const f = Math.floor(e.currentTarget.scrollTop / rh);
    if (f !== first) setFirst(f);
  }
  function goTo(t: number) {
    const el = wrap.current;
    if (!el) return;
    let top = el.scrollTop;
    if (t * rh < top) top = t * rh;
    else if (hh + (t + 1) * rh > top + el.clientHeight) top = hh + (t + 1) * rh - el.clientHeight;
    el.scrollTop = top;
    pending.current = t;
    tries.current = 0;
    setActive(t);
    setFirst(Math.floor(el.scrollTop / rh));
  }
  function rowKey(e: ReactKeyboardEvent<HTMLTableRowElement>) {
    if (e.target !== e.currentTarget) return;
    const i = +(e.currentTarget.getAttribute('data-index') || 0), k = e.key, page = Math.max(1, Math.floor((vh - hh) / rh) - 1);
    let t: number;
    if (k === 'ArrowDown') t = i + 1;
    else if (k === 'ArrowUp') t = i - 1;
    else if (k === 'PageDown') t = i + page;
    else if (k === 'PageUp') t = i - page;
    else if (k === 'Home') t = 0;
    else if (k === 'End') t = n - 1;
    else if (k === ' ' && p.selectable) { e.preventDefault(); toggleRow(shown[i].id); return; }
    else return;
    e.preventDefault();
    goTo(Math.max(0, Math.min(n - 1, t)));
  }

  function renderRow(x: { r: Row; id: RowId }, i: number): ReactElement {
    const isSel = selSet.has(x.id);
    return h('tr', {
      key: x.id, className: isSel ? 'is-selected' : undefined,
      'data-index': virtual ? i : undefined, 'aria-rowindex': virtual ? i + 2 : undefined,
      tabIndex: virtual ? (i === act ? 0 : -1) : undefined,
      onFocus: virtual ? function () { if (active !== i) setActive(i); } : undefined,
      onKeyDown: virtual ? rowKey : undefined
    },
      p.selectable && h('td', { className: 'gds-table-check' },
        h('label', { className: 'gds-check' },
          h('input', { type: 'checkbox', className: 'gds-check-input', checked: isSel, tabIndex: virtual ? -1 : undefined, 'aria-label': t('table.selectRow'), onChange: function () { toggleRow(x.id); } }),
          checkBox())),
      cols.map(function (c) {
        return h('td', { key: c.key, className: c.numeric ? 'gds-tnum' : undefined, style: { textAlign: c.align } }, c.render ? c.render(x.r) : x.r[c.key] as ReactNode);
      }));
  }
  function spacer(key: string, px: number): ReactElement {
    return h('tr', { key: key, className: 'gds-table-spacer', 'aria-hidden': true, style: { height: px } }, h('td', { colSpan: span, style: { height: px } }));
  }
  let body: ReactNode;
  if (n) {
    const out: ReactElement[] = [];
    if (a > 0) out.push(spacer('sp-top', a * rh));
    for (let i = a; i < b; i++) out.push(renderRow(shown[i], i));
    if (b < n) out.push(spacer('sp-bottom', (n - b) * rh));
    body = out;
  } else body = h('tr', null, h('td', { colSpan: span, className: 'gds-table-empty' }, p.empty || t('table.empty')));

  let total: number | null = null;
  if (resizable && cols.length && cols.every(function (c) { return widths[c.key] != null; })) {
    total = cols.reduce(function (s, c) { return s + widths[c.key]; }, p.selectable ? 40 : 0);
  }
  const maxHeight = p.maxHeight != null ? p.maxHeight : virtual ? 400 : undefined;
  const ctx: TableContext = { selected: selected, clear: function () { setSelected([]); } };
  const tb = typeof p.toolbar === 'function' ? p.toolbar(ctx) : p.toolbar;

  const grid = h('div', {
    ref: wrap, className: cx('gds-table-wrap', sticky && 'gds-scroll', !tb && p.className), style: maxHeight != null ? { maxHeight: maxHeight } : undefined, onScroll: virtual ? onScroll : undefined,
    tabIndex: sticky && !virtual ? 0 : undefined, role: sticky && !virtual && p.caption ? 'region' : undefined, 'aria-label': sticky && !virtual && p.caption ? p.caption : undefined
  },
    h('table', { className: cx('gds-table', sticky && 'gds-table--sticky', virtual && 'gds-table--virtual', resizable && 'gds-table--fixed'), style: total != null ? { width: total } : undefined, 'aria-rowcount': virtual && n ? n + 1 : undefined },
      p.caption && h('caption', { className: 'gds-sr' }, p.caption),
      h('thead', null, h('tr', { 'aria-rowindex': virtual ? 1 : undefined },
        p.selectable && h('th', { scope: 'col', className: 'gds-table-check' },
          h('label', { className: 'gds-check' },
            h('input', { type: 'checkbox', ref: head, className: 'gds-check-input', checked: all, 'aria-label': t('table.selectAll'), onChange: function () { setSelected(all ? [] : ids); } }),
            checkBox())),
        cols.map(function (c) {
          const cur = sort && sort.key === c.key ? sort : null;
          const name = typeof c.label === 'string' ? c.label : c.key;
          return h('th', {
            key: c.key, scope: 'col', 'data-col': c.key, style: { width: widths[c.key] != null ? widths[c.key] : c.width, textAlign: c.align },
            'aria-sort': cur ? (cur.dir === 'asc' ? 'ascending' : 'descending') : undefined
          }, c.sortable
            ? h('button', { type: 'button', className: 'gds-sort', onClick: function () { sortBy(c.key); } },
              c.label, h(Icon, { name: 'caret', className: cx('gds-sort-icon', cur && 'is-' + cur.dir) }))
            : c.label,
            resizable && c.resizable !== false && h('span', {
              role: 'separator', 'aria-orientation': 'vertical', 'aria-label': t('table.resize', { name: name }), tabIndex: 0, className: 'gds-col-resize',
              'aria-valuenow': widths[c.key] != null ? Math.round(widths[c.key]) : autoW[c.key], 'aria-valuemin': minOf(c), 'aria-valuemax': maxOf(c) === Infinity ? undefined : maxOf(c),
              onFocus: function () { if (widths[c.key] == null) setWidths(measure()); },
              onPointerDown: function (e: ReactPointerEvent<HTMLElement>) { dragStart(e, c); }, onPointerMove: function (e: ReactPointerEvent<HTMLElement>) { dragMove(e, c); },
              onPointerUp: dragEnd, onPointerCancel: dragEnd, onLostPointerCapture: dragEnd,
              onKeyDown: function (e: ReactKeyboardEvent<HTMLElement>) { resizeKey(e, c); }
            }));
        }))),
      h('tbody', null, body)));

  return tb
    ? h(TableCtx.Provider, { value: ctx }, h('div', { className: cx('gds-table-box', p.className) }, tb, grid))
    : grid;
}

function tableSingle(v: string | string[] | null | undefined): string | null | undefined {
  return Array.isArray(v) ? undefined : v;
}

function tableMulti(v: string | string[] | null | undefined): string[] | undefined {
  return Array.isArray(v) ? v : undefined;
}

function TableToolbar(p: TableToolbarProps): ReactElement {
  const t = useT();
  const ctx = React.useContext(TableCtx);
  const qs = useControlled(p.search, p.defaultSearch || ''), q = qs[0], setQ = qs[1];
  const selCount = p.selectedCount != null ? p.selectedCount : ctx ? ctx.selected.length : 0;
  const clear = p.onClearSelection || (ctx && ctx.clear);
  const onSearch = p.onSearchChange;
  return h('div', { className: cx('gds-table-toolbar', selCount > 0 && 'is-selecting', p.className) },
    h('div', { className: 'gds-table-tools' },
      onSearch && h('div', { className: 'gds-table-search' },
        h(InputSearch, {
          value: q, placeholder: p.searchPlaceholder || t('table.search'), 'aria-label': p.searchLabel || t('table.search'),
          onValueChange: function (v: string) { setQ(v); onSearch(v); }
        })),
      p.filters && (p.filterType === 'single'
        ? h(ToggleGroup, {
          items: p.filters, type: 'single', label: p.filterLabel || t('table.filters'),
          value: tableSingle(p.filterValue), defaultValue: tableSingle(p.defaultFilterValue), onChange: p.onFilterChange
        })
        : h(ToggleGroup, {
          items: p.filters, type: p.filterType, label: p.filterLabel || t('table.filters'),
          value: tableMulti(p.filterValue), defaultValue: tableMulti(p.defaultFilterValue), onChange: p.onFilterChange
        }))),
    h('div', { className: 'gds-table-tools' },
      h('span', { className: 'gds-table-count', role: 'status' }, selCount > 0 ? t('table.selected', { n: selCount }) : null),
      selCount > 0 ? p.bulkActions : p.children,
      selCount > 0 && clear && h(Button, { variant: 'ghost', onClick: clear }, t('table.clear'))));
}

export { Table, TableToolbar };
