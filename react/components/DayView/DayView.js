// @exports DayView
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
