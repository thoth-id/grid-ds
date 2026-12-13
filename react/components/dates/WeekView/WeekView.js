// @exports WeekView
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
