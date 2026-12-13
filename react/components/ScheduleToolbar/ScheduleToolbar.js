// @exports ScheduleToolbar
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
