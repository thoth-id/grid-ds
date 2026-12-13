// @exports Agenda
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
