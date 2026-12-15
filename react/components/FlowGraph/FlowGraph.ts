import { flowEdgeClass, flowPath, flowTrace } from '../../../core/lib/flow';
import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h, useEffect, useId, useRef, useState } from '../../shared/react';
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, ReactElement, ReactNode } from 'react';

export type FlowTone = 'ink' | 'quiet' | 'muted' | 'success' | 'warning' | 'danger';
export type FlowEdgeStyle = 'solid' | 'dashed' | 'dotted' | 'dashdot';

export interface FlowColumn { id: string; label: string; icon?: IconName; align?: 'start' | 'center' }
export interface FlowNode { id: string; column: string; title: string; subtitle?: string; icon?: IconName; tone?: FlowTone }
export interface FlowEdge { from: string; to: string; style?: FlowEdgeStyle; tone?: FlowTone; animated?: boolean }
export interface FlowLegendItem { style?: FlowEdgeStyle; tone?: FlowTone; label: string }

export interface FlowGraphProps {
  columns: FlowColumn[];
  nodes: FlowNode[];
  edges: FlowEdge[];
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string | null) => void;
  legend?: FlowLegendItem[];
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  label?: string;
  className?: string;
}

interface FlowPos { x1: number; x2: number; y: number }
interface FlowGeo { w: number; h: number; pos: Record<string, FlowPos> }

function FlowGraph(p: FlowGraphProps): ReactElement {
  const t = useT();
  const columns = p.columns || [], nodes = p.nodes || [], edges = p.edges || [];
  const sv = useControlled<string | null | undefined>(p.selected, p.defaultSelected), sel = sv[0] == null ? null : sv[0], setSel = sv[1];
  const curS = useState<string | null>(null), cur = curS[0], setCur = curS[1];
  const geoS = useState<FlowGeo | null>(null), geo = geoS[0], setGeo = geoS[1];
  const msgS = useState(''), msg = msgS[0], setMsg = msgS[1];
  const inner = useRef<HTMLDivElement>(null), els = useRef<Record<string, HTMLElement | null>>({}), lastKey = useRef(''), prevSel = useRef<string | null>(null);
  const uid = useId();
  const byId: Record<string, FlowNode> = {};
  nodes.forEach(function (n) { byId[n.id] = n; });
  const colNodes = columns.map(function (c) { return nodes.filter(function (n) { return n.column === c.id; }); });
  const nodeKey = nodes.map(function (n) { return n.id; }).join('|');

  function select(id: string | null) {
    setSel(id);
    if (p.onSelect) p.onSelect(id);
  }

  function measure() {
    const root = inner.current;
    if (!root) return;
    const r = root.getBoundingClientRect(), pos: Record<string, FlowPos> = {};
    Object.keys(els.current).forEach(function (id) {
      const el = els.current[id];
      if (!el) return;
      const b = el.getBoundingClientRect();
      pos[id] = { x1: Math.round((b.left - r.left) * 10) / 10, x2: Math.round((b.right - r.left) * 10) / 10, y: Math.round(((b.top + b.bottom) / 2 - r.top) * 10) / 10 };
    });
    const next = { w: root.offsetWidth, h: root.offsetHeight, pos: pos }, key = JSON.stringify(next);
    if (key === lastKey.current) return;
    lastKey.current = key;
    setGeo(next);
  }

  useIsoLayoutEffect(measure);

  useEffect(function () {
    const root = inner.current;
    if (typeof ResizeObserver === 'undefined' || !root) return;
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    Object.keys(els.current).forEach(function (id) { const el = els.current[id]; if (el) ro.observe(el); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    return function () { ro.disconnect(); };
  }, [nodeKey]);

  let path: { nodes: Record<string, boolean>; edges: Record<number, boolean> } | null = null;
  if (sel != null && byId[sel]) {
    const up = flowTrace(edges, sel, 'up'), down = flowTrace(edges, sel, 'down');
    path = { nodes: { ...up.nodes, ...down.nodes }, edges: { ...up.edges, ...down.edges } };
  }

  useEffect(function () {
    if (sel === prevSel.current) return;
    prevSel.current = sel;
    const n = sel != null ? byId[sel] : null;
    if (!n) { setMsg(t('flow.cleared')); return; }
    const col = columns.filter(function (c) { return c.id === n.column; })[0];
    const fed: string[] = [], feeds: string[] = [];
    edges.forEach(function (e) {
      if (e.to === n.id && byId[e.from]) fed.push(byId[e.from].title);
      if (e.from === n.id && byId[e.to]) feeds.push(byId[e.to].title);
    });
    setMsg(t(col ? 'flow.selectedIn' : 'flow.selected', { title: n.title, column: col && col.label }) + ' ' +
      (fed.length ? t('flow.fedBy', { list: fed.join(', ') }) : t('flow.noInputs')) + ' ' +
      (feeds.length ? t('flow.feeds', { list: feeds.join(', ') }) : t('flow.noOutputs')));
  }, [sel]);

  const tabId = cur != null && byId[cur] ? cur : sel != null && byId[sel] ? sel : nodes[0] && nodes[0].id;

  function focusNode(id: string) {
    const el = els.current[id];
    if (el) el.focus();
  }

  function onKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') {
      if (sel != null) { e.preventDefault(); select(null); }
      return;
    }
    const t = e.target instanceof Element ? e.target.closest('[data-flow-node]') : null;
    if (!t) return;
    const id = t.getAttribute('data-flow-node') || '', n = byId[id];
    if (!n) return;
    const ci = columns.map(function (c) { return c.id; }).indexOf(n.column);
    let next: FlowNode | undefined;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const list = colNodes[ci], i = list.indexOf(n) + (e.key === 'ArrowDown' ? 1 : -1);
      next = list[Math.max(0, Math.min(list.length - 1, i))];
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const step = e.key === 'ArrowRight' ? 1 : -1;
      let j = ci + step;
      while (j >= 0 && j < columns.length && !colNodes[j].length) j += step;
      if (j < 0 || j >= columns.length) { e.preventDefault(); return; }
      const linked: Record<string, boolean> = {};
      edges.forEach(function (ed) {
        if (ed.from === id) linked[ed.to] = true;
        if (ed.to === id) linked[ed.from] = true;
      });
      const near = colNodes[j].filter(function (c) { return linked[c.id]; });
      const pool = near.length ? near : colNodes[j];
      const y = geo && geo.pos[id] ? geo.pos[id].y : 0;
      next = pool.slice().sort(function (a, b) {
        const ya = geo && geo.pos[a.id] ? geo.pos[a.id].y : 0, yb = geo && geo.pos[b.id] ? geo.pos[b.id].y : 0;
        return Math.abs(ya - y) - Math.abs(yb - y);
      })[0];
    } else if (e.key === 'Home' || e.key === 'End') {
      const l2 = colNodes[ci];
      next = e.key === 'Home' ? l2[0] : l2[l2.length - 1];
    }
    if (!next) return;
    e.preventDefault();
    focusNode(next.id);
  }

  function onRootClick(e: ReactMouseEvent<HTMLDivElement>) {
    if (sel != null && !(e.target instanceof Element && e.target.closest('[data-flow-node]'))) select(null);
  }

  const minW = columns.length * 160 + Math.max(0, columns.length - 1) * 40;
  const head = (p.title || p.description || p.actions) && h('header', { className: 'gds-flow-head' },
    h('div', { className: 'gds-flow-headtext' },
      p.title && h('h3', { className: 'gds-card-title', id: uid + '-t' }, p.title),
      p.description && h('p', { className: 'gds-card-desc' }, p.description)),
    p.actions);

  return h('section', { className: cx('gds-flow', p.className), 'aria-labelledby': p.title ? uid + '-t' : undefined, 'aria-label': p.title ? undefined : p.label || t('flow.label') },
    head,
    h('div', { className: 'gds-flow-scroll gds-scroll' },
      h('div', { ref: inner, className: 'gds-flow-inner', style: { minWidth: minW }, onClick: onRootClick, onKeyDown: onKeyDown },
        geo && h('svg', { className: 'gds-flow-svg', width: geo.w, height: geo.h, viewBox: '0 0 ' + geo.w + ' ' + geo.h, 'aria-hidden': true, focusable: 'false' },
          edges.map(function (e, i) {
            const a = geo.pos[e.from], b = geo.pos[e.to];
            if (!a || !b) return null;
            const d = flowPath(a.x2, a.y, b.x1, b.y), solid = (e.style || 'solid') === 'solid';
            return h('g', { key: i, className: cx('gds-flow-edgeg', path && !path.edges[i] && 'is-dim') },
              h('path', { d: d, className: flowEdgeClass(e.style, e.tone) }),
              e.animated && solid && h('path', { d: d, className: 'gds-flow-flow gds-flow-tone--' + (e.tone || 'ink') }));
          })),
        h('div', { className: 'gds-flow-cols' },
          columns.map(function (c, ci) {
            return h('div', { key: c.id, role: 'group', 'aria-label': c.label, className: 'gds-flow-col' },
              h('div', { className: 'gds-flow-colhead' }, c.icon && h(Icon, { name: c.icon }), h('span', null, c.label)),
              h('div', { className: cx('gds-flow-colbody', c.align === 'start' && 'is-start') },
                colNodes[ci].map(function (n) {
                  const on = sel === n.id;
                  return h('button', {
                    key: n.id, type: 'button', ref: function (el: HTMLButtonElement | null) { els.current[n.id] = el; },
                    'data-flow-node': n.id, tabIndex: n.id === tabId ? 0 : -1, 'aria-pressed': on,
                    className: cx('gds-flow-node', 'gds-flow-tone--' + (n.tone || 'ink'), on && 'is-on', path && !path.nodes[n.id] && 'is-dim'),
                    onFocus: function () { setCur(n.id); },
                    onClick: function () { select(on ? null : n.id); }
                  },
                    n.icon && h(Icon, { name: n.icon, className: 'gds-flow-nodeicon' }),
                    h('span', { className: 'gds-flow-nodetext' },
                      h('span', { className: 'gds-flow-nodetitle' }, n.title),
                      n.subtitle && h('span', { className: 'gds-flow-nodesub' }, n.subtitle)));
                })));
          })))),
    p.legend && p.legend.length > 0 && h('ul', { className: 'gds-flow-legend' },
      p.legend.map(function (l, i) {
        return h('li', { key: i, className: 'gds-flow-legenditem' },
          h('svg', { width: 28, height: 8, viewBox: '0 0 28 8', 'aria-hidden': true, focusable: 'false' },
            h('path', { d: 'M0,4H28', className: flowEdgeClass(l.style, l.tone) })),
          h('span', null, l.label));
      })),
    h('div', { className: 'gds-sr', role: 'status', 'aria-live': 'polite' }, msg));
}

export { FlowGraph };
