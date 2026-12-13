// @exports MonthView
function schedCount(t, n) {
  return n === 1 ? t('schedule.events.one', '1 event') : gridFmt(t('schedule.events', '{n} events'), { n: n });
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
