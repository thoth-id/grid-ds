// @exports Calendar: CalendarBox
function Calendar(p) {
  var t = useT(), locale = useLocale(p.locale);
  var focus = p.focus, ws = p.weekStart || 0;
  var y = focus.getFullYear(), m = focus.getMonth();
  var first = new Date(y, m, 1);
  var start = addDays(first, -((first.getDay() - ws + 7) % 7));
  var days = [];
  for (var i = 0; i < 42; i++) days.push(addDays(start, i));
  var wd = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  var full = new Intl.DateTimeFormat(locale, { dateStyle: 'full' });
  var title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(first);
  var today = new Date();
  var grid = useRef(null);

  useEffect(function () {
    var g = grid.current; if (!g) return;
    if (!p.autoFocus && !g.contains(document.activeElement)) return;
    var b = g.querySelector('[tabindex="0"]'); if (b) b.focus({ preventScroll: true });
  }, [focus.getTime()]);

  function blocked(d) { return (p.min && d < p.min) || (p.max && d > p.max); }
  function onKey(e) {
    var steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    var dow = (focus.getDay() - ws + 7) % 7, d = null;
    if (steps[e.key] !== undefined) d = addDays(focus, steps[e.key]);
    else if (e.key === 'PageUp') d = addMonths(focus, -1);
    else if (e.key === 'PageDown') d = addMonths(focus, 1);
    else if (e.key === 'Home') d = addDays(focus, -dow);
    else if (e.key === 'End') d = addDays(focus, 6 - dow);
    else if (e.key === 'Escape') { e.preventDefault(); p.onClose(); return; }
    if (d) { e.preventDefault(); p.setFocus(d); }
  }

  return h('div', { className: 'gds-cal' },
    h('div', { className: 'gds-cal-head' },
      h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-cal-nav', 'aria-label': t('calendar.previous'), onClick: function () { p.setFocus(addMonths(focus, -1)); } }, h(Icon, { name: 'left' })),
      h('div', { className: 'gds-cal-title', 'aria-live': 'polite' }, title),
      h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-cal-nav', 'aria-label': t('calendar.next'), onClick: function () { p.setFocus(addMonths(focus, 1)); } }, h(Icon, { name: 'right' }))),
    h('div', { className: 'gds-cal-grid', ref: grid, onKeyDown: onKey },
      days.slice(0, 7).map(function (d, j) { return h('div', { key: 'w' + j, className: 'gds-cal-wd', 'aria-hidden': true }, wd.format(d)); }),
      days.map(function (d) {
        var isToday = sameDay(d, today);
        return h('button', {
          key: toISO(d), type: 'button',
          tabIndex: sameDay(d, focus) ? 0 : -1,
          className: cx('gds-day', d.getMonth() !== m && 'is-out', isToday && 'is-today'),
          'aria-pressed': sameDay(d, p.value),
          'aria-current': isToday ? 'date' : undefined,
          'aria-label': full.format(d),
          disabled: blocked(d),
          onClick: function () { p.onSelect(d); }
        }, d.getDate());
      })));
}

function CalendarBox(p) {
  var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
  var selected = fromISO(value);
  var fs = useState(selected || new Date()), focus = fs[0], setFocus = fs[1];
  return h('div', { className: cx('gds-cal-box', p.className) },
    h(Calendar, {
      value: selected, focus: focus, setFocus: setFocus, locale: p.locale, weekStart: p.weekStart,
      min: fromISO(p.min), max: fromISO(p.max), onClose: function () {},
      onSelect: function (d) { var v = toISO(d); setValue(v); setFocus(d); if (p.onChange) p.onChange(v); }
    }));
}
