// @exports WeekView, DayView, MonthView, Agenda, ScheduleToolbar

var SCHED_SLOT_PX = { 15: 18, 30: 28, 60: 44 };
var SCHED_MIN = 15;
var NUDGE_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
var SCHED_ICON = { warning: 'schedule', danger: 'cancel' };

// Dates come in as Date or 'YYYY-MM-DD' / 'YYYY-MM-DDTHH:mm' (local time) and go out as 'YYYY-MM-DDTHH:mm'.
function schedDate(v) {
  if (!v) return null;
  if (v instanceof Date) return new Date(v.getTime());
  var m = /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d))?/.exec(v);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null;
}
function schedStr(d) { return toISO(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function schedDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function schedAt(day, min) { return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, min); }
function schedWall(d) { return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()); }
// Wall-clock minutes, so a day with a DST change still has 24h on the clock.
function schedDiff(a, b) { return Math.round((schedWall(a) - schedWall(b)) / 60000); }
function schedMin(d, day) { return Math.round((schedWall(d) - Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())) / 60000); }
function schedAdd(d, min) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes() + min); }
function schedKey(id, col) { return id + '@' + col.key; }

function schedNorm(events) {
  return (events || []).map(function (ev) {
    var s = schedDate(ev.start), e = schedDate(ev.end) || s;
    return s && { ev: ev, id: String(ev.id), s: s, e: e < s ? s : e, allDay: !!ev.allDay, rid: ev.resourceId };
  }).filter(Boolean);
}
function schedCmp(a, b) { return (+b.allDay) - (+a.allDay) || a.s - b.s || a.e - b.e; }
// The last day an event touches: one that ends at midnight sharp does not reach the next day.
function schedLast(it) {
  var d = schedDay(it.e);
  return !it.allDay && it.e > it.s && it.e.getTime() === d.getTime() ? addDays(d, -1) : d;
}
function schedOn(it, day) { return schedDay(it.s) <= day && day <= schedLast(it); }

function schedStatus(t, ev, neutral) {
  var tone = ev.tone || 'neutral';
  if (ev.status) return ev.status;
  if (tone === 'warning') return t('schedule.pending', 'Pending');
  if (tone === 'danger') return t('schedule.cancelled', 'Cancelled');
  return neutral ? t('schedule.confirmed', 'Confirmed') : '';
}
function schedRange(tf, it) {
  if (it.allDay) return '';
  return it.e > it.s ? tf.format(it.s) + ' - ' + tf.format(it.e) : tf.format(it.s);
}
function schedCount(t, n) {
  return n === 1 ? t('schedule.events.one', '1 event') : gridFmt(t('schedule.events', '{n} events'), { n: n });
}

// Splits events that overlap in time into side-by-side columns. Sets col and cols on each segment.
function schedLayout(segs) {
  var list = segs.slice().sort(function (a, b) { return a.s - b.s || b.e - a.e; });
  var cluster = [], ends = [], clusterEnd = 0;
  function flush() {
    cluster.forEach(function (x) { x.cols = ends.length; });
    cluster = [];
    ends = [];
  }
  list.forEach(function (x) {
    if (cluster.length && x.s >= clusterEnd) flush();
    var c = 0;
    while (c < ends.length && ends[c] > x.s) c++;
    ends[c] = x.e;
    x.col = c;
    cluster.push(x);
    clusterEnd = cluster.length === 1 ? x.e : Math.max(clusterEnd, x.e);
  });
  flush();
}

// Timed events of one column as minutes inside the visible range [r0, r1].
function schedSegs(items, col, r0, r1) {
  var out = [];
  items.forEach(function (it) {
    if (it.allDay || (col.rid !== undefined && it.rid !== col.rid)) return;
    var s = schedMin(it.s, col.date), e = Math.max(schedMin(it.e, col.date), s + SCHED_MIN);
    if (e <= r0 || s >= r1) return;
    out.push({ it: it, s: Math.max(s, r0), e: Math.min(e, r1), bot: e > r1 });
  });
  return out;
}

function schedOff(col, p, r0, r1) {
  var out = [];
  function pct(m) { return Math.max(0, Math.min(100, (m - r0) / (r1 - r0) * 100)); }
  if (p.workDays && p.workDays.indexOf(col.date.getDay()) < 0) return [[0, 100]];
  if (p.workStart != null && p.workStart * 60 > r0) out.push([0, pct(p.workStart * 60)]);
  if (p.workEnd != null && p.workEnd * 60 < r1) out.push([pct(p.workEnd * 60), 100]);
  return out;
}

function useSchedNow(prop) {
  var cs = useState(function () { return new Date(); }), clock = cs[0], setClock = cs[1], fixed = !!prop;
  useEffect(function () {
    if (fixed) return;
    var id = setInterval(function () { setClock(new Date()); }, 60000);
    return function () { clearInterval(id); };
  }, [fixed]);
  return schedDate(prop) || clock;
}

function SchedGrid(p) {
  var t = useT(), locale = useLocale(p.locale), auto = useId();
  var slot = p.slot || 30, canEdit = !p.readOnly;
  var r0 = (p.startHour == null ? 8 : p.startHour) * 60, r1 = Math.min(24, p.endHour == null ? 18 : p.endHour) * 60, range = r1 - r0;
  var slotPx = SCHED_SLOT_PX[slot] || 28, hourPx = slotPx * 60 / slot;
  var tf = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });
  var df = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' });
  var cols = p.cols, now = p.now;
  var ds = useState(null), drag = ds[0], setDrag = ds[1];
  var as = useState(null), active = as[0], setActive = as[1];
  var ms = useState(''), msg = ms[0], setMsg = ms[1];
  var rootRef = useRef(null), colEls = useRef([]), els = useRef({}), nav = useRef([]);
  var focusId = useRef(null), dragged = useRef(false), latest = useRef(null), stopDrag = useRef(null);
  useHoldGuard(rootRef);
useEffect(function () { return function () { if (stopDrag.current) stopDrag.current(); }; }, []);

  React.useLayoutEffect(function () {
    var id = focusId.current;
    if (id == null) return;
    focusId.current = null;
    var k = Object.keys(els.current).find(function (x) { return els.current[x].getAttribute('data-eid') === id; });
    if (k) els.current[k].focus({ preventScroll: true });
  });

  var shown = drag && drag.kind !== 'create' ? p.items.map(function (it) {
    return it.id === drag.id ? Object.assign({}, it, { s: drag.s, e: drag.e, rid: drag.rid }) : it;
  }) : p.items;
  var data = cols.map(function (col) {
    var segs = schedSegs(shown, col, r0, r1);
    schedLayout(segs);
    var all = shown.filter(function (it) { return it.allDay && schedOn(it, col.date) && (col.rid === undefined || it.rid === col.rid); }).sort(schedCmp);
    return { col: col, segs: segs, all: all, off: schedOff(col, p, r0, r1) };
  });
  var hasAll = p.allDayRow || data.some(function (c) { return c.all.length; });

  nav.current = data.map(function (c) {
    var timed = c.segs.slice().sort(function (a, b) { return a.s - b.s || a.e - b.e; });
    return c.all.map(function (it) { return { key: schedKey(it.id, c.col), s: -1 }; })
      .concat(timed.map(function (sg) { return { key: schedKey(sg.it.id, c.col), s: sg.s }; }));
  });
  var activeKey = '';
  if (nav.current.some(function (l) { return l.some(function (x) { return x.key === active; }); })) activeKey = active;
  else nav.current.some(function (l) { if (l.length) { activeKey = l[0].key; return true; } });

  function openEv(ev) { if (p.onOpen) p.onOpen(ev); }
  function rect(ci) { return colEls.current[ci].getBoundingClientRect(); }
  function rawAt(ci, y) { var r = rect(ci); return r0 + clamp((y - r.top) / r.height) * range; }
  function snap(m) { return Math.round(m / slot) * slot; }
  function floorSlot(m) { return Math.min(Math.floor(m / slot) * slot, r1 - slot); }
  function nearest(x) {
    var ci = 0, best = Infinity;
    colEls.current.forEach(function (el, i) {
      var r = el.getBoundingClientRect(), d = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      if (d < best) { best = d; ci = i; }
    });
    return ci;
  }

  // Shared pointer flow: a mouse or pen drags after 5px, touch after a 300ms hold. handlers.end gets (cancelled, started).
  function track(e, el, handlers) {
    var pid = e.pointerId, sx = e.clientX, sy = e.clientY, started = false;
    var hold = dragHold(e, el, false);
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
    function move(ev) {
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
        try { rootRef.current.setPointerCapture(pid); } catch (err) { }
        document.body.classList.add('gds-dragging');
      }
      ev.preventDefault();
      handlers.move(ev.clientX, ev.clientY);
    }
    function up(ev) {
      if (ev.pointerId !== pid) return;
      stop();
      handlers.end(ev.type === 'pointercancel', started);
    }
    function key(ev) {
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

  function onColDown(e, ci) {
    if (e.button !== 0 || !canEdit || e.target.closest('.gds-sched-ev, .gds-sched-chip')) return;
    var col = cols[ci], a = floorSlot(rawAt(ci, e.clientY));
    track(e, colEls.current[ci], {
      move: function (x, y) {
        var b = floorSlot(rawAt(ci, y));
        latest.current = { kind: 'create', ci: ci, s: Math.min(a, b), e: Math.min(Math.max(a, b) + slot, r1) };
        setDrag(latest.current);
      },
      end: function (cancelled, started) {
        var l = latest.current;
        latest.current = null;
        setDrag(null);
        if (cancelled) return;
        if (!started || !l) { if (p.onSlotClick) p.onSlotClick(schedStr(schedAt(col.date, a)), col.rid); return; }
        if (p.onCreate) p.onCreate(schedStr(schedAt(col.date, l.s)), schedStr(schedAt(col.date, l.e)), col.rid);
      }
    });
  }

  function onEvDown(e, sg, ci, kind) {
    dragged.current = false;
    if (e.button !== 0 || !canEdit) return;
    var it = sg.it, col = cols[ci], el = e.currentTarget.closest('.gds-sched-ev');
    var dur = Math.max(schedDiff(it.e, it.s), SCHED_MIN), startMin = schedMin(it.s, col.date);
    var grab = rawAt(ci, e.clientY) - startMin;
    track(e, el, {
      move: function (x, y) {
        var l;
        if (kind === 'move') {
          var k = nearest(x), m = Math.max(r0, Math.min(r1 - slot, snap(rawAt(k, y) - grab))), s = schedAt(cols[k].date, m);
          l = { kind: 'move', id: it.id, s: s, e: schedAdd(s, dur), rid: cols[k].rid !== undefined ? cols[k].rid : it.rid };
        } else {
          var em = Math.max(startMin + slot, Math.min(r1, snap(rawAt(ci, y))));
          l = { kind: 'resize', id: it.id, s: it.s, e: schedAt(col.date, em), rid: it.rid };
        }
        latest.current = l;
        setDrag(l);
      },
      end: function (cancelled, started) {
        var l = latest.current;
        latest.current = null;
        setDrag(null);
        if (cancelled || !started || !l) return;
        commit(it, l);
      }
    });
  }

  function commit(it, l) {
    if (l.s.getTime() === it.s.getTime() && l.e.getTime() === it.e.getTime() && l.rid === it.rid) return;
    focusId.current = it.id;
    if (p.onChange) p.onChange(it.ev, { start: schedStr(l.s), end: schedStr(l.e), resourceId: l.rid });
    setMsg(gridFmt(t('schedule.changed', '{title} changed to {when}'), {
      title: it.ev.title, when: df.format(l.s) + ', ' + tf.format(l.s) + ' - ' + tf.format(l.e)
    }));
  }

  // Alt+arrows move the event by a slot or to the next column; Shift+Alt+up/down changes its end.
  function nudge(e, sg, ci) {
    var it = sg.it, col = cols[ci], startMin = schedMin(it.s, col.date), dur = Math.max(schedDiff(it.e, it.s), SCHED_MIN);
    var up = e.key === 'ArrowUp', down = e.key === 'ArrowDown', l = null;
    if (e.shiftKey) {
      if (!up && !down) return;
      var em = Math.max(startMin + slot, Math.min(r1, (down ? Math.floor(schedMin(it.e, col.date) / slot) + 1 : Math.ceil(schedMin(it.e, col.date) / slot) - 1) * slot));
      l = { id: it.id, s: it.s, e: schedAt(col.date, em), rid: it.rid };
    } else if (up || down) {
      var sm = Math.max(r0, Math.min(r1 - slot, (down ? Math.floor(startMin / slot) + 1 : Math.ceil(startMin / slot) - 1) * slot)), s = schedAt(col.date, sm);
      l = { id: it.id, s: s, e: schedAdd(s, dur), rid: it.rid };
    } else {
      var k = ci + (e.key === 'ArrowRight' ? 1 : -1);
      if (k < 0 || k >= cols.length) return;
      var s2 = schedAt(cols[k].date, startMin);
      l = { id: it.id, s: s2, e: schedAdd(s2, dur), rid: cols[k].rid !== undefined ? cols[k].rid : it.rid };
    }
    commit(it, l);
  }

  function onEvKey(e, key, ev, sg, ci) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEv(ev); return; }
    if (e.altKey && !e.ctrlKey && !e.metaKey && sg && NUDGE_KEYS.indexOf(e.key) >= 0) {
      e.preventDefault();
      if (canEdit) nudge(e, sg, ci);
      return;
    }
    var dir = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowLeft: [-1, 0] }[e.key];
    if (!dir) return;
    var ci = -1, i = -1;
    nav.current.forEach(function (l, c) { l.forEach(function (x, j) { if (x.key === key) { ci = c; i = j; } }); });
    if (ci < 0) return;
    var target = null;
    if (dir[1]) target = nav.current[ci][i + dir[1]];
    else {
      var c = ci + dir[0], from = nav.current[ci][i].s;
      while (c >= 0 && c < nav.current.length && !nav.current[c].length) c += dir[0];
      if (c >= 0 && c < nav.current.length) {
        target = nav.current[c].reduce(function (b, x) { return !b || Math.abs(x.s - from) < Math.abs(b.s - from) ? x : b; }, null);
      }
    }
    if (!target) return;
    e.preventDefault();
    els.current[target.key].focus();
  }

  function ref(key) {
    return function (el) { if (el) els.current[key] = el; else delete els.current[key]; };
  }

  function renderSeg(sg, ci) {
    var it = sg.it, ev = it.ev, tone = ev.tone || 'neutral', key = schedKey(it.id, cols[ci]);
    var mins = sg.e - sg.s, status = schedStatus(t, ev), time = schedRange(tf, it);
    var isDrag = drag && drag.kind !== 'create' && drag.id === it.id;
    return h('div', {
      key: key, ref: ref(key), role: 'button', tabIndex: key === activeKey ? 0 : -1, 'data-eid': it.id,
      'aria-label': [ev.title, time, status].filter(Boolean).join(', '),
      className: cx('gds-sched-ev', 'gds-sched-ev--' + tone, mins <= 30 && 'is-short', mins >= 60 && 'is-tall', sg.col > 0 && 'is-sub', isDrag && 'is-dragging', canEdit && 'gds-sched-grab'),
      style: { top: (sg.s - r0) / range * 100 + '%', height: mins / range * 100 + '%', left: sg.col / sg.cols * 100 + '%', width: 100 / sg.cols + '%' },
      onFocus: function () { setActive(key); },
      onPointerDown: function (e) { onEvDown(e, sg, ci, 'move'); },
      onClick: function () { if (dragged.current) dragged.current = false; else openEv(ev); },
      onKeyDown: function (e) { onEvKey(e, key, ev, sg, ci); }
    },
      p.renderEvent ? p.renderEvent(ev) : h(React.Fragment, null,
        h('span', { className: 'gds-sched-ev-main' },
          SCHED_ICON[tone] && h(Icon, { name: SCHED_ICON[tone], size: 12 }),
          h('span', { className: 'gds-sched-ev-title' }, ev.title)),
        h('span', { className: 'gds-sched-ev-time' }, time),
        ev.location && h('span', { className: 'gds-sched-ev-loc' }, ev.location)),
      status && h('span', { className: 'gds-sr' }, ', ' + status),
      canEdit && !sg.bot && h('span', {
        className: 'gds-sched-resize', 'aria-hidden': true,
        onPointerDown: function (e) { e.stopPropagation(); onEvDown(e, sg, ci, 'resize'); }
      }));
  }

  function renderAll(it, ci) {
    var ev = it.ev, tone = ev.tone || 'neutral', key = schedKey(it.id, cols[ci]), status = schedStatus(t, ev);
    return h('div', {
      key: key, ref: ref(key), role: 'button', tabIndex: key === activeKey ? 0 : -1, 'data-eid': it.id,
      'aria-label': [ev.title, t('schedule.allDay', 'All day'), status].filter(Boolean).join(', '),
      className: cx('gds-sched-chip', 'gds-sched-chip--' + tone),
      onFocus: function () { setActive(key); },
      onClick: function () { openEv(ev); },
      onKeyDown: function (e) { onEvKey(e, key, ev); }
    }, SCHED_ICON[tone] && h(Icon, { name: SCHED_ICON[tone], size: 12 }), h('span', { className: 'gds-sched-chip-title' }, ev.title));
  }

  var hours = [], rules = [], hourRules = [];
  for (var hr = Math.ceil(r0 / 60); hr * 60 < r1; hr++) hours.push(hr);
  for (var rm = r0; rm < r1; rm += slot) {
    var isHour = (rm - r0) % 60 === 0, ln = h('div', { key: rm, className: cx('gds-sched-ln', isHour && 'is-hour'), style: { top: (rm - r0) / range * 100 + '%' } });
    rules.push(ln);
    if (isHour) hourRules.push(ln);
  }
  var colRules = h('div', { className: 'gds-sched-lines', 'aria-hidden': true }, rules), gutterRules = h('div', { className: 'gds-sched-lines' }, hourRules);

  return h(React.Fragment, null, h('div', {
    ref: rootRef, role: 'grid', 'aria-label': p.label, 'aria-describedby': auto + 'h', 'aria-readonly': p.readOnly || undefined,
    className: cx('gds-sched', p.className),
    style: { '--sched-n': cols.length, '--sched-hours': range / 60, '--sched-hour': hourPx + 'px', '--sched-slot': slotPx + 'px', maxHeight: p.height }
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
          var nm = now && sameDay(now, c.col.date) ? schedMin(now, c.col.date) : -1;
          return h('div', {
            key: c.col.key, role: 'gridcell', 'aria-label': c.col.aria, 'data-col': ci,
            ref: function (el) { if (el) colEls.current[ci] = el; },
            className: cx('gds-sched-col', canEdit && 'gds-sched-grab'),
            onPointerDown: function (e) { onColDown(e, ci); }
          },
            colRules,
            c.off.map(function (o, i) { return h('div', { key: 'o' + i, className: 'gds-sched-off', style: { top: o[0] + '%', height: o[1] - o[0] + '%' } }); }),
            c.segs.map(function (sg) { return renderSeg(sg, ci); }),
            nm >= r0 && nm <= r1 && h('div', { className: 'gds-sched-now', style: { top: (nm - r0) / range * 100 + '%' } }),
            drag && drag.kind === 'create' && drag.ci === ci && h('div', {
              className: 'gds-sched-ghost', 'aria-hidden': true,
              style: { top: (drag.s - r0) / range * 100 + '%', height: (drag.e - drag.s) / range * 100 + '%' }
            }, tf.format(schedAt(c.col.date, drag.s)) + ' - ' + tf.format(schedAt(c.col.date, drag.e))));
        })))),
    h('div', { className: 'gds-sr', 'aria-live': 'polite' }, msg));
}

function WeekView(p) {
  var t = useT(), locale = useLocale(p.locale), ws = p.weekStart || 0, now = useSchedNow(p.now);
  var base = schedDay(schedDate(p.date) || new Date());
  var first = addDays(base, -((base.getDay() - ws + 7) % 7));
  var wd = new Intl.DateTimeFormat(locale, { weekday: 'short' }), dn = new Intl.DateTimeFormat(locale, { day: 'numeric' });
  var full = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  var cols = [];
  for (var i = 0; i < 7; i++) {
    var d = addDays(first, i), today = sameDay(d, now);
    cols.push({
      key: toISO(d), date: d, today: today, aria: full.format(d),
      head: h(React.Fragment, null, h('span', { className: 'gds-sched-wd' }, wd.format(d)), h('span', { className: 'gds-sched-dn gds-tnum' }, dn.format(d)))
    });
  }
  return h(SchedGrid, Object.assign({}, p, { cols: cols, items: schedNorm(p.events), now: now, label: p.label || t('schedule.weekLabel', 'Week schedule') }));
}

function DayView(p) {
  var t = useT(), locale = useLocale(p.locale), now = useSchedNow(p.now);
  var d = schedDay(schedDate(p.date) || new Date());
  var wd = new Intl.DateTimeFormat(locale, { weekday: 'short' }), dn = new Intl.DateTimeFormat(locale, { day: 'numeric' });
  var full = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
  var today = sameDay(d, now), resources = p.resources;
  var cols = resources && resources.length ? resources.map(function (r) {
    return {
      key: String(r.id), date: d, rid: r.id, today: today, aria: r.name + ', ' + full,
      head: h('span', { className: 'gds-sched-res' }, h('span', { className: 'gds-sched-res-name' }, r.name), r.sub && h('span', { className: 'gds-sched-res-sub' }, r.sub))
    };
  }) : [{
    key: toISO(d), date: d, today: today, aria: full,
    head: h(React.Fragment, null, h('span', { className: 'gds-sched-wd' }, wd.format(d)), h('span', { className: 'gds-sched-dn gds-tnum' }, dn.format(d)))
  }];
  return h(SchedGrid, Object.assign({}, p, { cols: cols, items: schedNorm(p.events), now: now, label: p.label || t('schedule.dayLabel', 'Day schedule') }));
}

function MonthView(p) {
  var t = useT(), locale = useLocale(p.locale), ws = p.weekStart || 0, now = useSchedNow(p.now), max = p.maxEvents || 3;
  var base = schedDay(schedDate(p.date) || new Date()), y = base.getFullYear(), m = base.getMonth();
  var first = new Date(y, m, 1), last = new Date(y, m + 1, 0);
  var start = addDays(first, -((first.getDay() - ws + 7) % 7)), end = addDays(last, 6 - ((last.getDay() - ws + 7) % 7));
  var count = Math.round((end - start) / 864e5) + 1, weeks = [];
  for (var i = 0; i < count; i += 7) weeks.push(Array.apply(null, Array(7)).map(function (_, j) { return addDays(start, i + j); }));
  var wdf = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  var full = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  var tf = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });
  var items = schedNorm(p.events).sort(schedCmp);
  var fs = useState(null), focusIso = fs[0], setFocus = fs[1];
  var rootRef = useRef(null);
  var inGrid = focusIso && focusIso >= toISO(start) && focusIso <= toISO(end);
  var roving = inGrid ? focusIso : toISO(base);

  function onDayKey(e, d) {
    var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    var n = addDays(d, step);
    if (n < start || n > end) return;
    e.preventDefault();
    var b = rootRef.current.querySelector('[data-iso="' + toISO(n) + '"]');
    if (b) b.focus();
  }

  function chip(it, tab, wide) {
    var ev = it.ev, tone = ev.tone || 'neutral', status = schedStatus(t, ev);
    return h('button', {
      key: it.id, type: 'button', tabIndex: tab ? 0 : -1,
      className: cx('gds-sched-chip', 'gds-sched-chip--' + tone, wide && 'is-wide'),
      'aria-label': [ev.title, it.allDay ? t('schedule.allDay', 'All day') : schedRange(tf, it), status].filter(Boolean).join(', '),
      onClick: function () { if (p.onOpen) p.onOpen(ev); }
    },
      SCHED_ICON[tone] && h(Icon, { name: SCHED_ICON[tone], size: 12 }),
      !it.allDay && h('span', { className: 'gds-sched-chip-time' }, wide ? schedRange(tf, it) : tf.format(it.s)),
      h('span', { className: 'gds-sched-chip-title' }, ev.title));
  }

  return h('div', { ref: rootRef, role: 'grid', 'aria-label': p.label || t('schedule.monthLabel', 'Month calendar'), className: cx('gds-month', p.className) },
    h('div', { role: 'row', className: 'gds-month-row gds-month-head' },
      weeks[0].map(function (d) { return h('div', { key: d.getDay(), role: 'columnheader', className: 'gds-month-wd' }, wdf.format(d)); })),
    weeks.map(function (week) {
      return h('div', { key: toISO(week[0]), role: 'row', className: 'gds-month-row' }, week.map(function (d, col) {
        var iso = toISO(d), evs = items.filter(function (it) { return schedOn(it, d); }), tab = iso === roving, today = sameDay(d, now);
        return h('div', { key: iso, role: 'gridcell', className: cx('gds-month-cell', d.getMonth() !== m && 'is-out') },
          h('button', {
            type: 'button', 'data-iso': iso, tabIndex: tab ? 0 : -1, 'aria-current': today ? 'date' : undefined,
            className: cx('gds-month-day gds-tnum', today && 'is-today'),
            'aria-label': full.format(d) + (evs.length ? ', ' + schedCount(t, evs.length) : ''),
            onFocus: function () { setFocus(iso); },
            onClick: function () { if (p.onDayClick) p.onDayClick(iso); },
            onKeyDown: function (e) { onDayKey(e, d); }
          }, d.getDate()),
          evs.slice(0, max).map(function (it) { return chip(it, tab); }),
          evs.length > max && h(Popover, {
            label: full.format(d), align: col > 3 ? 'end' : undefined, width: 280,
            trigger: h('button', { type: 'button', tabIndex: tab ? 0 : -1, className: 'gds-sched-more' }, gridFmt(t('schedule.more', '+{n} more'), { n: evs.length - max }))
          },
            h('div', { className: 'gds-month-pop' },
              h('strong', { className: 'gds-month-pop-title' }, full.format(d)),
              h('ul', { className: 'gds-month-pop-list' }, evs.map(function (it) { return h('li', { key: it.id }, chip(it, true, true)); })))));
      }));
    }));
}

function Agenda(p) {
  var t = useT(), locale = useLocale(p.locale), now = useSchedNow(p.now);
  var step = p.pageSize || 8;
  var ls = useState(step), limit = ls[0], setLimit = ls[1];
  var tf = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });
  var df = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' });
  var from = schedDate(p.date) && schedDay(schedDate(p.date)), to = from && p.days ? addDays(from, p.days) : null;
  var names = {};
  (p.resources || []).forEach(function (r) { names[r.id] = r.name; });
  var items = schedNorm(p.events).filter(function (it) {
    var d = schedDay(it.s);
    return !from || (d >= from && (!to || d < to));
  }).sort(function (a, b) { return schedDay(a.s) - schedDay(b.s) || schedCmp(a, b); });
  var shown = items.slice(0, limit), groups = [];
  shown.forEach(function (it) {
    var day = schedDay(it.s), g = groups[groups.length - 1];
    if (!g || g.day.getTime() !== day.getTime()) groups.push(g = { day: day, items: [] });
    g.items.push(it);
  });
  var Row = p.onOpen ? 'button' : 'div';

  return h('section', { 'aria-label': p.label || t('schedule.agendaLabel', 'Agenda'), className: cx('gds-agenda', p.className) },
    groups.map(function (g) {
      return h('div', { key: toISO(g.day), className: 'gds-agenda-day' },
        h('h3', { className: 'gds-agenda-head', 'aria-current': sameDay(g.day, now) ? 'date' : undefined }, df.format(g.day)),
        h('ul', { className: 'gds-agenda-list' }, g.items.map(function (it) {
          var ev = it.ev, tone = ev.tone || 'neutral';
          var sub = [ev.location, names[it.rid]].filter(Boolean).join(', ');
          return h('li', { key: it.id },
            h(Row, Object.assign({ className: 'gds-agenda-row' }, p.onOpen ? { type: 'button', onClick: function () { p.onOpen(ev); } } : {}),
              h('span', { className: 'gds-agenda-time' }, it.allDay ? t('schedule.allDay', 'All day') : schedRange(tf, it)),
              h('span', { className: 'gds-agenda-main' },
                h('span', { className: cx('gds-agenda-title', tone === 'danger' && 'is-cancelled') }, ev.title),
                sub && h('span', { className: 'gds-agenda-sub' }, sub)),
              h(Badge, { tone: tone }, schedStatus(t, ev, true))));
        })));
    }),
    !items.length && h('div', { className: 'gds-agenda-empty' }, t('schedule.empty', 'No events')),
    items.length > shown.length && h('div', { className: 'gds-agenda-foot' },
      h(Button, { onClick: function () { setLimit(limit + step); if (p.onLoadMore) p.onLoadMore(); } }, t('schedule.loadMore', 'Load more'))));
}

function ScheduleToolbar(p) {
  var t = useT(), locale = useLocale(p.locale), view = p.view || 'week', ws = p.weekStart || 0, span = p.agendaDays || 14;
  var d = schedDay(schedDate(p.date) || new Date());
  var views = p.views || ['day', 'week', 'month', 'agenda'];
  var labels = { day: t('schedule.day', 'Day'), week: t('schedule.week', 'Week'), month: t('schedule.month', 'Month'), agenda: t('schedule.agenda', 'Agenda') };
  var range = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  var title;
  if (view === 'day') title = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  else if (view === 'month') title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(d);
  else {
    var a = view === 'week' ? addDays(d, -((d.getDay() - ws + 7) % 7)) : d;
    title = range.formatRange(a, addDays(a, view === 'week' ? 6 : span - 1));
  }
  function go(next) { if (p.onDateChange) p.onDateChange(toISO(next)); }
  function move(n) {
    go(view === 'day' ? addDays(d, n) : view === 'week' ? addDays(d, 7 * n) : view === 'month' ? addMonths(d, n) : addDays(d, span * n));
  }
  return h('div', { className: cx('gds-sched-bar', p.className) },
    h(Group, { label: t('schedule.toolbar', 'Calendar navigation') },
      h(Button, { onClick: function () { go(schedDay(schedDate(p.now) || new Date())); } }, t('schedule.today', 'Today')),
      h(IconButton, { icon: 'left', 'aria-label': t('schedule.previous', 'Previous'), onClick: function () { move(-1); } }),
      h(IconButton, { icon: 'right', 'aria-label': t('schedule.next', 'Next'), onClick: function () { move(1); } })),
    h('h2', { className: 'gds-sched-title gds-tnum', 'aria-live': 'polite' }, title),
    h(SegmentedControl, {
      label: t('schedule.view', 'View'), value: view,
      items: views.map(function (v) { return { value: v, label: labels[v] }; }),
      onChange: function (v) { if (p.onViewChange) p.onViewChange(v); }
    }));
}
