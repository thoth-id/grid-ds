import { NUDGE_KEYS, SCHED_ICON, SCHED_MIN, SCHED_SLOT_PX, sameDay, schedAdd, schedAt, schedCmp, schedDate, schedDiff, schedKey, schedLayout, schedMin, schedOff, schedOn, schedRange, schedSegs, schedStatus, schedStr } from '../../core/lib/dates';
import { dragHold } from '../../core/lib/hold';
import { gridFmt } from '../../core/lib/i18n';
import { clamp, cx } from '../../core/lib/utils';
import { useHoldGuard } from './hold';
import { useIsoLayoutEffect } from './hooks';
import { useLocale, useT } from './i18n';
import { Icon } from './icon';
import { React, h, useEffect, useId, useRef, useState } from './react';
import type { SchedCol as CoreSchedCol, SchedEvent as CoreSchedEvent, SchedItem as CoreSchedItem, SchedSeg as CoreSchedSeg } from '../../core/lib/dates';
import type { IconName } from '../../core/lib/icons';
import type { Tone } from './types';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactElement, ReactNode } from 'react';

type SchedId = string | number;

export interface SchedEvent extends CoreSchedEvent {
  title: string;
  tone?: Tone;
  location?: string;
  resourceId?: SchedId;
}

/** An event with its dates parsed (the result of schedNorm). */
export type SchedItem = CoreSchedItem<SchedEvent>;

export interface SchedCol extends CoreSchedCol {
  rid?: SchedId;
  today?: boolean;
  aria: string;
  head: ReactNode;
}

/** A timed event inside a column, in minutes of the day. col and cols are set by schedLayout. */
type SchedSeg = CoreSchedSeg<SchedEvent>;

interface SchedMove {
  id: string;
  s: Date;
  e: Date;
  rid?: SchedId;
}

type SchedDrag = { kind: 'create'; ci: number; s: number; e: number } | ({ kind: 'move' | 'resize' } & SchedMove);

interface SchedNav { key: string; s: number }

interface SchedHandlers {
  move: (x: number, y: number) => void;
  end: (cancelled: boolean, started: boolean) => void;
}

export interface SchedGridProps {
  cols: SchedCol[];
  items: SchedItem[];
  now: Date;
  label?: string;
  slot?: 15 | 30 | 60;
  startHour?: number;
  endHour?: number;
  workStart?: number;
  workEnd?: number;
  workDays?: number[];
  readOnly?: boolean;
  allDayRow?: boolean;
  height?: number;
  locale?: string;
  className?: string;
  onSlotClick?: (start: string, resourceId?: SchedId) => void;
  onCreate?: (start: string, end: string, resourceId?: SchedId) => void;
  onChange?: (event: SchedEvent, change: { start: string; end: string; resourceId?: SchedId }) => void;
  onOpen?: (event: SchedEvent) => void;
  renderEvent?: (event: SchedEvent) => ReactNode;
}

const schedIcons: Record<string, IconName | undefined> = SCHED_ICON;

function useSchedNow(prop?: Date | string | null): Date {
  const cs = useState(function () { return new Date(); }), clock = cs[0], setClock = cs[1], fixed = !!prop;
  useEffect(function () {
    if (fixed) return;
    const id = setInterval(function () { setClock(new Date()); }, 60000);
    return function () { clearInterval(id); };
  }, [fixed]);
  return schedDate(prop) || clock;
}

function SchedGrid(p: SchedGridProps): ReactElement {
  const t = useT(), locale = useLocale(p.locale), auto = useId();
  const slot = p.slot || 30, canEdit = !p.readOnly;
  const r0 = (p.startHour == null ? 8 : p.startHour) * 60, r1 = Math.min(24, p.endHour == null ? 18 : p.endHour) * 60, range = r1 - r0;
  const slotPx = SCHED_SLOT_PX[slot] || 28, hourPx = slotPx * 60 / slot;
  const tf = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });
  const df = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' });
  const cols = p.cols, now = p.now;
  const ds = useState<SchedDrag | null>(null), drag = ds[0], setDrag = ds[1];
  const as = useState<string | null>(null), active = as[0], setActive = as[1];
  const ms = useState(''), msg = ms[0], setMsg = ms[1];
  const rootRef = useRef<HTMLDivElement>(null), colEls = useRef<HTMLElement[]>([]), els = useRef<Record<string, HTMLElement>>({}), nav = useRef<SchedNav[][]>([]);
  const focusId = useRef<string | null>(null), dragged = useRef(false), latest = useRef<SchedDrag | null>(null), stopDrag = useRef<(() => void) | null>(null);
  useHoldGuard(rootRef);
  useEffect(function () { return function () { if (stopDrag.current) stopDrag.current(); }; }, []);

  useIsoLayoutEffect(function () {
    const id = focusId.current;
    if (id == null) return;
    focusId.current = null;
    const k = Object.keys(els.current).find(function (x) { return els.current[x].getAttribute('data-eid') === id; });
    if (k) els.current[k].focus({ preventScroll: true });
  });

  const shown = drag && drag.kind !== 'create' ? p.items.map(function (it) {
    return it.id === drag.id ? { ...it, s: drag.s, e: drag.e, rid: drag.rid } : it;
  }) : p.items;
  const data = cols.map(function (col) {
    const segs: SchedSeg[] = schedSegs(shown, col, r0, r1);
    schedLayout(segs);
    const all: SchedItem[] = shown.filter(function (it) { return it.allDay && schedOn(it, col.date) && (col.rid === undefined || it.rid === col.rid); }).sort(schedCmp);
    return { col: col, segs: segs, all: all, off: schedOff(col, p, r0, r1) };
  });
  const hasAll = p.allDayRow || data.some(function (c) { return c.all.length; });

  nav.current = data.map(function (c) {
    const timed = c.segs.slice().sort(function (a, b) { return a.s - b.s || a.e - b.e; });
    return c.all.map(function (it) { return { key: schedKey(it.id, c.col), s: -1 }; })
      .concat(timed.map(function (sg) { return { key: schedKey(sg.it.id, c.col), s: sg.s }; }));
  });
  let activeKey = '';
  if (nav.current.some(function (l) { return l.some(function (x) { return x.key === active; }); })) activeKey = active || '';
  else nav.current.some(function (l) { if (l.length) { activeKey = l[0].key; return true; } return false; });

  function openEv(ev: SchedEvent) { if (p.onOpen) p.onOpen(ev); }
  function rect(ci: number) { return colEls.current[ci].getBoundingClientRect(); }
  function rawAt(ci: number, y: number) { const r = rect(ci); return r0 + clamp((y - r.top) / r.height) * range; }
  function snap(m: number) { return Math.round(m / slot) * slot; }
  function floorSlot(m: number) { return Math.min(Math.floor(m / slot) * slot, r1 - slot); }
  function nearest(x: number) {
    let ci = 0, best = Infinity;
    colEls.current.forEach(function (el, i) {
      const r = el.getBoundingClientRect(), d = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      if (d < best) { best = d; ci = i; }
    });
    return ci;
  }

  // Shared pointer flow: a mouse or pen drags after 5px, touch after a 300ms hold. handlers.end gets (cancelled, started).
  function track(e: ReactPointerEvent<HTMLElement>, el: Element, handlers: SchedHandlers) {
    const pid = e.pointerId, sx = e.clientX, sy = e.clientY;
    let started = false;
    const hold = dragHold(e, el, false);
    dragged.current = false;
    function stop() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('keydown', key);
      hold.end();
      document.body.classList.remove('gds-dragging');
      stopDrag.current = null;
    }
    function move(ev: PointerEvent) {
      if (ev.pointerId !== pid) return;
      if (!hold.armed) {
        if (hold.slipped(ev)) stop();
        return;
      }
      if (!started) {
        if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 5) return;
        started = true;
        dragged.current = true;
        // Capture can fail for a pointer that is not really down; the window listeners still work.
        try { if (rootRef.current) rootRef.current.setPointerCapture(pid); } catch (err) { }
        document.body.classList.add('gds-dragging');
      }
      ev.preventDefault();
      handlers.move(ev.clientX, ev.clientY);
    }
    function up(ev: PointerEvent) {
      if (ev.pointerId !== pid) return;
      stop();
      handlers.end(ev.type === 'pointercancel', started);
    }
    function key(ev: KeyboardEvent) {
      if (ev.key !== 'Escape') return;
      stop();
      handlers.end(true, started);
    }
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('keydown', key);
    stopDrag.current = stop;
  }

  function onColDown(e: ReactPointerEvent<HTMLElement>, ci: number) {
    if (e.button !== 0 || !canEdit || (e.target instanceof Element && e.target.closest('.gds-sched-ev, .gds-sched-chip'))) return;
    const col = cols[ci], a = floorSlot(rawAt(ci, e.clientY));
    track(e, colEls.current[ci], {
      move: function (x, y) {
        const b = floorSlot(rawAt(ci, y));
        const l: SchedDrag = { kind: 'create', ci: ci, s: Math.min(a, b), e: Math.min(Math.max(a, b) + slot, r1) };
        latest.current = l;
        setDrag(l);
      },
      end: function (cancelled, started) {
        const l = latest.current;
        latest.current = null;
        setDrag(null);
        if (cancelled) return;
        if (!started || !l || l.kind !== 'create') { if (p.onSlotClick) p.onSlotClick(schedStr(schedAt(col.date, a)), col.rid); return; }
        if (p.onCreate) p.onCreate(schedStr(schedAt(col.date, l.s)), schedStr(schedAt(col.date, l.e)), col.rid);
      }
    });
  }

  function onEvDown(e: ReactPointerEvent<HTMLElement>, sg: SchedSeg, ci: number, kind: 'move' | 'resize') {
    dragged.current = false;
    if (e.button !== 0 || !canEdit) return;
    const it = sg.it, col = cols[ci], el = e.currentTarget.closest('.gds-sched-ev');
    if (!el) return;
    const dur = Math.max(schedDiff(it.e, it.s), SCHED_MIN), startMin = schedMin(it.s, col.date);
    const grab = rawAt(ci, e.clientY) - startMin;
    track(e, el, {
      move: function (x, y) {
        let l: SchedDrag;
        if (kind === 'move') {
          const k = nearest(x), m = Math.max(r0, Math.min(r1 - slot, snap(rawAt(k, y) - grab))), s = schedAt(cols[k].date, m);
          l = { kind: 'move', id: it.id, s: s, e: schedAdd(s, dur), rid: cols[k].rid !== undefined ? cols[k].rid : it.rid };
        } else {
          const em = Math.max(startMin + slot, Math.min(r1, snap(rawAt(ci, y))));
          l = { kind: 'resize', id: it.id, s: it.s, e: schedAt(col.date, em), rid: it.rid };
        }
        latest.current = l;
        setDrag(l);
      },
      end: function (cancelled, started) {
        const l = latest.current;
        latest.current = null;
        setDrag(null);
        if (cancelled || !started || !l || l.kind === 'create') return;
        commit(it, l);
      }
    });
  }

  function commit(it: SchedItem, l: SchedMove) {
    if (l.s.getTime() === it.s.getTime() && l.e.getTime() === it.e.getTime() && l.rid === it.rid) return;
    focusId.current = it.id;
    if (p.onChange) p.onChange(it.ev, { start: schedStr(l.s), end: schedStr(l.e), resourceId: l.rid });
    setMsg(gridFmt(t('schedule.changed', '{title} changed to {when}'), {
      title: it.ev.title, when: df.format(l.s) + ', ' + tf.format(l.s) + ' - ' + tf.format(l.e)
    }));
  }

  // Alt+arrows move the event by a slot or to the next column; Shift+Alt+up/down changes its end.
  function nudge(e: ReactKeyboardEvent<HTMLElement>, sg: SchedSeg, ci: number) {
    const it = sg.it, col = cols[ci], startMin = schedMin(it.s, col.date), dur = Math.max(schedDiff(it.e, it.s), SCHED_MIN);
    const up = e.key === 'ArrowUp', down = e.key === 'ArrowDown';
    let l: SchedMove;
    if (e.shiftKey) {
      if (!up && !down) return;
      const em = Math.max(startMin + slot, Math.min(r1, (down ? Math.floor(schedMin(it.e, col.date) / slot) + 1 : Math.ceil(schedMin(it.e, col.date) / slot) - 1) * slot));
      l = { id: it.id, s: it.s, e: schedAt(col.date, em), rid: it.rid };
    } else if (up || down) {
      const sm = Math.max(r0, Math.min(r1 - slot, (down ? Math.floor(startMin / slot) + 1 : Math.ceil(startMin / slot) - 1) * slot)), s = schedAt(col.date, sm);
      l = { id: it.id, s: s, e: schedAdd(s, dur), rid: it.rid };
    } else {
      const k = ci + (e.key === 'ArrowRight' ? 1 : -1);
      if (k < 0 || k >= cols.length) return;
      const s2 = schedAt(cols[k].date, startMin);
      l = { id: it.id, s: s2, e: schedAdd(s2, dur), rid: cols[k].rid !== undefined ? cols[k].rid : it.rid };
    }
    commit(it, l);
  }

  function onEvKey(e: ReactKeyboardEvent<HTMLElement>, key: string, ev: SchedEvent, sg?: SchedSeg, ci?: number) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEv(ev); return; }
    if (e.altKey && !e.ctrlKey && !e.metaKey && sg && ci !== undefined && NUDGE_KEYS.indexOf(e.key) >= 0) {
      e.preventDefault();
      if (canEdit) nudge(e, sg, ci);
      return;
    }
    const dirs: Record<string, number[] | undefined> = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowLeft: [-1, 0] };
    const dir = dirs[e.key];
    if (!dir) return;
    let cur = -1, i = -1;
    nav.current.forEach(function (l, c) { l.forEach(function (x, j) { if (x.key === key) { cur = c; i = j; } }); });
    if (cur < 0) return;
    let target: SchedNav | null | undefined = null;
    if (dir[1]) target = nav.current[cur][i + dir[1]];
    else {
      let c = cur + dir[0];
      const from = nav.current[cur][i].s;
      while (c >= 0 && c < nav.current.length && !nav.current[c].length) c += dir[0];
      if (c >= 0 && c < nav.current.length) {
        target = nav.current[c].reduce<SchedNav | null>(function (b, x) { return !b || Math.abs(x.s - from) < Math.abs(b.s - from) ? x : b; }, null);
      }
    }
    if (!target) return;
    e.preventDefault();
    els.current[target.key].focus();
  }

  function ref(key: string) {
    return function (el: HTMLElement | null) { if (el) els.current[key] = el; else delete els.current[key]; };
  }

  function renderSeg(sg: SchedSeg, ci: number) {
    const it = sg.it, ev = it.ev, tone = ev.tone || 'neutral', key = schedKey(it.id, cols[ci]);
    const mins = sg.e - sg.s, status = schedStatus(t, ev), time = schedRange(tf, it);
    const isDrag = drag && drag.kind !== 'create' && drag.id === it.id;
    return h('div', {
      key: key, ref: ref(key), role: 'button', tabIndex: key === activeKey ? 0 : -1, 'data-eid': it.id,
      'aria-label': [ev.title, time, status].filter(Boolean).join(', '),
      className: cx('gds-sched-ev', 'gds-sched-ev--' + tone, mins <= 30 && 'is-short', mins >= 60 && 'is-tall', (sg.col || 0) > 0 && 'is-sub', isDrag && 'is-dragging', canEdit && 'gds-sched-grab'),
      style: { top: (sg.s - r0) / range * 100 + '%', height: mins / range * 100 + '%', left: (sg.col || 0) / (sg.cols || 1) * 100 + '%', width: 100 / (sg.cols || 1) + '%' },
      onFocus: function () { setActive(key); },
      onPointerDown: function (e: ReactPointerEvent<HTMLElement>) { onEvDown(e, sg, ci, 'move'); },
      onClick: function () { if (dragged.current) dragged.current = false; else openEv(ev); },
      onKeyDown: function (e: ReactKeyboardEvent<HTMLElement>) { onEvKey(e, key, ev, sg, ci); }
    },
      p.renderEvent ? p.renderEvent(ev) : h(React.Fragment, null,
        h('span', { className: 'gds-sched-ev-main' },
          schedIcons[tone] && h(Icon, { name: schedIcons[tone], size: 12 }),
          h('span', { className: 'gds-sched-ev-title' }, ev.title)),
        h('span', { className: 'gds-sched-ev-time' }, time),
        ev.location && h('span', { className: 'gds-sched-ev-loc' }, ev.location)),
      status && h('span', { className: 'gds-sr' }, ', ' + status),
      canEdit && !sg.bot && h('span', {
        className: 'gds-sched-resize', 'aria-hidden': true,
        onPointerDown: function (e: ReactPointerEvent<HTMLElement>) { e.stopPropagation(); onEvDown(e, sg, ci, 'resize'); }
      }));
  }

  function renderAll(it: SchedItem, ci: number) {
    const ev = it.ev, tone = ev.tone || 'neutral', key = schedKey(it.id, cols[ci]), status = schedStatus(t, ev);
    return h('div', {
      key: key, ref: ref(key), role: 'button', tabIndex: key === activeKey ? 0 : -1, 'data-eid': it.id,
      'aria-label': [ev.title, t('schedule.allDay', 'All day'), status].filter(Boolean).join(', '),
      className: cx('gds-sched-chip', 'gds-sched-chip--' + tone),
      onFocus: function () { setActive(key); },
      onClick: function () { openEv(ev); },
      onKeyDown: function (e: ReactKeyboardEvent<HTMLElement>) { onEvKey(e, key, ev); }
    }, schedIcons[tone] && h(Icon, { name: schedIcons[tone], size: 12 }), h('span', { className: 'gds-sched-chip-title' }, ev.title));
  }

  const hours: number[] = [], rules: ReactElement[] = [], hourRules: ReactElement[] = [];
  for (let hr = Math.ceil(r0 / 60); hr * 60 < r1; hr++) hours.push(hr);
  for (let rm = r0; rm < r1; rm += slot) {
    const isHour = (rm - r0) % 60 === 0, ln = h('div', { key: rm, className: cx('gds-sched-ln', isHour && 'is-hour'), style: { top: (rm - r0) / range * 100 + '%' } });
    rules.push(ln);
    if (isHour) hourRules.push(ln);
  }
  const colRules = h('div', { className: 'gds-sched-lines', 'aria-hidden': true }, rules), gutterRules = h('div', { className: 'gds-sched-lines' }, hourRules);
  const rootStyle: CSSProperties & Record<`--${string}`, string | number> = { '--sched-n': cols.length, '--sched-hours': range / 60, '--sched-hour': hourPx + 'px', '--sched-slot': slotPx + 'px', maxHeight: p.height };

  return h(React.Fragment, null, h('div', {
    ref: rootRef, role: 'grid', 'aria-label': p.label, 'aria-describedby': auto + 'h', 'aria-readonly': p.readOnly || undefined,
    className: cx('gds-sched', p.className),
    style: rootStyle
  },
    h('p', { id: auto + 'h', className: 'gds-sr', 'aria-hidden': true }, t('schedule.help', 'Use the arrow keys to move between events and Enter to open one. Alt and arrows move an event, Shift, Alt and up or down arrows change its end.')),
    h('div', { className: 'gds-sched-inner', role: 'presentation' },
      h('div', { role: 'row', className: 'gds-sched-row gds-sched-head' },
        h('div', { className: 'gds-sched-gutter', 'aria-hidden': true }),
        cols.map(function (col) {
          return h('div', { key: col.key, role: 'columnheader', 'aria-current': col.today ? 'date' : undefined, className: cx('gds-sched-colhead', col.today && 'is-today') }, col.head);
        })),
      hasAll && h('div', { role: 'row', className: 'gds-sched-row gds-sched-allday' },
        h('div', { role: 'rowheader', className: 'gds-sched-gutter gds-sched-alldaylabel' }, t('schedule.allDay', 'All day')),
        data.map(function (c, ci) {
          return h('div', { key: c.col.key, role: 'gridcell', 'aria-label': c.col.aria, className: 'gds-sched-adcell' }, c.all.map(function (it) { return renderAll(it, ci); }));
        })),
      h('div', { role: 'row', className: 'gds-sched-row gds-sched-body' },
        h('div', { className: 'gds-sched-gutter gds-sched-hours', 'aria-hidden': true },
          gutterRules,
          hours.map(function (hrs) {
            return h('span', { key: hrs, className: 'gds-sched-hr', style: { top: (hrs * 60 - r0) / range * 100 + '%' } }, tf.format(new Date(2000, 0, 1, hrs)));
          })),
        data.map(function (c, ci) {
          const nm = now && sameDay(now, c.col.date) ? schedMin(now, c.col.date) : -1;
          return h('div', {
            key: c.col.key, role: 'gridcell', 'aria-label': c.col.aria, 'data-col': ci,
            ref: function (el: HTMLElement | null) { if (el) colEls.current[ci] = el; },
            className: cx('gds-sched-col', canEdit && 'gds-sched-grab'),
            onPointerDown: function (e: ReactPointerEvent<HTMLElement>) { onColDown(e, ci); }
          },
            colRules,
            c.off.map(function (o: number[], i: number) { return h('div', { key: 'o' + i, className: 'gds-sched-off', style: { top: o[0] + '%', height: o[1] - o[0] + '%' } }); }),
            c.segs.map(function (sg) { return renderSeg(sg, ci); }),
            nm >= r0 && nm <= r1 && h('div', { className: 'gds-sched-now', style: { top: (nm - r0) / range * 100 + '%' } }),
            drag && drag.kind === 'create' && drag.ci === ci && h('div', {
              className: 'gds-sched-ghost', 'aria-hidden': true,
              style: { top: (drag.s - r0) / range * 100 + '%', height: (drag.e - drag.s) / range * 100 + '%' }
            }, tf.format(schedAt(c.col.date, drag.s)) + ' - ' + tf.format(schedAt(c.col.date, drag.e))));
        })))),
    h('div', { className: 'gds-sr', 'aria-live': 'polite' }, msg));
}

export { SchedGrid, useSchedNow };
