// @exports DateRangePicker, Stepper
function datesMonthIndex(d) { return d.getFullYear() * 12 + d.getMonth(); }
function datesFirst(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }

function datesPresets(t) {
  var now = new Date();
  var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return [
    { label: t('dateRange.today'), value: { start: toISO(today), end: toISO(today) } },
    { label: t('dateRange.last7'), value: { start: toISO(addDays(today, -6)), end: toISO(today) } },
    { label: t('dateRange.last30'), value: { start: toISO(addDays(today, -29)), end: toISO(today) } },
    { label: t('dateRange.thisMonth'), value: { start: toISO(datesFirst(today)), end: toISO(new Date(today.getFullYear(), today.getMonth() + 1, 0)) } },
    { label: t('dateRange.lastMonth'), value: { start: toISO(new Date(today.getFullYear(), today.getMonth() - 1, 1)), end: toISO(new Date(today.getFullYear(), today.getMonth(), 0)) } }
  ];
}

function datesWide() {
  return typeof window === 'undefined' || !window.matchMedia || window.matchMedia('(min-width: 640px)').matches;
}

function DateRangeMonth(p) {
  var t = useT();
  var y = p.month.getFullYear(), m = p.month.getMonth();
  var first = new Date(y, m, 1), ws = p.weekStart || 0;
  var lead = (first.getDay() - ws + 7) % 7;
  var wd = new Intl.DateTimeFormat(p.locale, { weekday: 'short' });
  var full = new Intl.DateTimeFormat(p.locale, { dateStyle: 'full' });
  var title = new Intl.DateTimeFormat(p.locale, { month: 'long', year: 'numeric' }).format(first);
  var today = new Date(), cells = [];
  for (var i = 0; i < 42; i++) cells.push(addDays(first, i - lead));
  function nav(dir, label, icon) {
    return h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-cal-nav', 'aria-label': label, onClick: function () { p.onNav(dir); } }, h(Icon, { name: icon }));
  }
  var spacer = h('span', { className: 'gds-cal-nav', 'aria-hidden': true });
  return h('div', { className: 'gds-drp-month' },
    h('div', { className: 'gds-cal-head' },
      p.showPrev ? nav(-1, t('calendar.previous'), 'left') : spacer,
      h('div', { className: 'gds-cal-title', 'aria-live': 'polite' }, title),
      p.showNext ? nav(1, t('calendar.next'), 'right') : spacer),
    h('div', { className: 'gds-cal-grid' },
      cells.slice(0, 7).map(function (d, j) { return h('div', { key: 'w' + j, className: 'gds-cal-wd', 'aria-hidden': true }, wd.format(d)); }),
      cells.map(function (d) {
        if (d.getMonth() !== m) return h('div', { key: toISO(d), className: 'gds-drp-pad', 'aria-hidden': true });
        var isStart = sameDay(d, p.lo), isEnd = sameDay(d, p.hi);
        var inside = p.lo && p.hi && d > p.lo && d < p.hi;
        var isToday = sameDay(d, today);
        return h('button', {
          key: toISO(d), type: 'button',
          tabIndex: sameDay(d, p.focus) ? 0 : -1,
          className: cx('gds-day', inside && 'is-range', isToday && 'is-today'),
          'aria-pressed': isStart || isEnd,
          'aria-current': isToday ? 'date' : undefined,
          'aria-label': full.format(d),
          disabled: (p.min && d < p.min) || (p.max && d > p.max),
          onClick: function () { p.onPick(d); },
          onPointerEnter: function () { p.onHover(d); },
          onPointerLeave: function () { p.onHover(null); }
        }, d.getDate());
      })));
}

function DateRangePicker(p) {
  var t = useT(), locale = useLocale(p.locale);
  var auto = useId(), id = p.id || auto;
  var vs = useControlled(p.value, p.defaultValue || null), value = vs[0], setValue = vs[1];
  var start = value && fromISO(value.start), end = value && fromISO(value.end);
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var ws = useState(datesWide), wide = ws[0], setWide = ws[1];
  var vw = useState(datesFirst(start || new Date())), view = vw[0], setView = vw[1];
  var fs = useState(start || new Date()), focus = fs[0], setFocusRaw = fs[1];
  var as = useState(null), anchor = as[0], setAnchor = as[1];
  var hs = useState(null), hover = hs[0], setHover = hs[1];
  var wrap = useRef(null), btn = useRef(null), months = useRef(null), userOpen = useRef(false);
  var min = fromISO(p.min), max = fromISO(p.max);
  var presets = p.presets === false ? [] : (p.presets || datesPresets(t));
  var span = wide ? 1 : 0;
  var fmt = new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' });
  useDismiss(wrap, open, function () { setOpen(false); setAnchor(null); });

  useEffect(function () {
    if (!window.matchMedia) return;
    var mq = window.matchMedia('(min-width: 640px)');
    function on() { setWide(mq.matches); }
    mq.addEventListener('change', on);
    return function () { mq.removeEventListener('change', on); };
  }, []);

  useEffect(function () {
    var box = months.current; if (!open || !box) return;
    if (!userOpen.current && !(document.activeElement && box.contains(document.activeElement) && document.activeElement.classList.contains('gds-day'))) return;
    var b = box.querySelector('.gds-day[tabindex="0"]'); if (b) b.focus({ preventScroll: true });
  }, [focus.getTime(), open]);

  function reveal(d, v) {
    var i = datesMonthIndex(d), lo = datesMonthIndex(v);
    if (i < lo) return datesFirst(d);
    if (i > lo + span) return datesFirst(addMonths(d, -span));
    return v;
  }
  function setFocus(d) {
    if (min && d < min) d = min;
    if (max && d > max) d = max;
    setFocusRaw(d); setView(reveal(d, view));
  }
  function close() { setOpen(false); setAnchor(null); setHover(null); if (btn.current) btn.current.focus(); }
  function toggle() {
    if (open) { setOpen(false); setAnchor(null); return; }
    userOpen.current = true;
    var f = start || new Date();
    setFocusRaw(f); setView(datesFirst(f)); setAnchor(null); setOpen(true);
  }
  function commit(v) {
    setValue(v);
    if (p.onChange) p.onChange(v);
    close();
  }
  function pick(d) {
    setFocusRaw(d);
    if (!anchor) { setAnchor(d); return; }
    var a = anchor < d ? anchor : d, b = anchor < d ? d : anchor;
    commit({ start: toISO(a), end: toISO(b) });
  }
  function nav(dir) {
    setView(addMonths(view, dir));
    var f = addMonths(focus, dir);
    if ((min && f < min) || (max && f > max)) f = focus;
    setFocusRaw(f);
  }
  function onKey(e) {
    var steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    var wk = p.weekStart || 0, dow = (focus.getDay() - wk + 7) % 7, d = null;
    if (steps[e.key] !== undefined) d = addDays(focus, steps[e.key]);
    else if (e.key === 'PageUp') d = addMonths(focus, -1);
    else if (e.key === 'PageDown') d = addMonths(focus, 1);
    else if (e.key === 'Home') d = addDays(focus, -dow);
    else if (e.key === 'End') d = addDays(focus, 6 - dow);
    if (d && e.target.classList && e.target.classList.contains('gds-day')) { e.preventDefault(); setFocus(d); }
  }

  var shown = anchor ? (hover || focus) : null;
  var lo = start, hi = end;
  if (anchor) { lo = shown < anchor ? shown : anchor; hi = shown < anchor ? anchor : shown; }
  var label = start && end ? t('dateRange.to', { start: fmt.format(start), end: fmt.format(end) }) : null;
  var panels = [view];
  if (wide) panels.push(addMonths(datesFirst(view), 1));

  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    h('div', {
      className: 'gds-pop-wrap', ref: wrap,
      onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); } }
    },
      h('button', {
        type: 'button', id: id, ref: btn, disabled: p.disabled,
        className: 'gds-input gds-trigger',
        'aria-haspopup': 'dialog', 'aria-expanded': open,
        'aria-invalid': p.error ? true : undefined,
        'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
        onClick: toggle,
        onKeyDown: function (e) { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); toggle(); } }
      },
        h('span', { className: label ? 'gds-value gds-tnum' : 'gds-placeholder' }, label || (p.placeholder || t('dateRange.placeholder'))),
        h(Icon, { name: 'calendar' })),
      open && h('div', { className: 'gds-pop gds-pop--fit gds-drp', role: 'dialog', 'aria-label': p.label || t('dateRange.label'), onKeyDown: onKey },
        presets.length > 0 && h('div', { className: 'gds-drp-presets' },
          presets.map(function (pr) {
            var v = typeof pr.value === 'function' ? pr.value() : pr.value;
            var off = (min && fromISO(v.end) < min) || (max && fromISO(v.start) > max);
            var on = !!value && value.start === v.start && value.end === v.end;
            return h('button', { key: pr.label, type: 'button', className: 'gds-drp-preset', 'aria-pressed': on, disabled: off, onClick: function () { commit(v); } }, pr.label);
          })),
        h('div', { className: 'gds-drp-months', ref: months, onPointerLeave: function () { setHover(null); } },
          panels.map(function (mo, i) {
            return h(DateRangeMonth, {
              key: i, month: mo, focus: focus, lo: lo, hi: hi, min: min, max: max,
              locale: locale, weekStart: p.weekStart,
              showPrev: i === 0, showNext: i === panels.length - 1,
              onNav: nav, onPick: pick, onHover: setHover
            });
          })))));
}

function Stepper(p) {
  var t = useT();
  var steps = p.steps || [], cur = p.current || 0;
  var vertical = p.orientation === 'vertical';
  return h('ol', { className: cx('gds-stepper', vertical && 'gds-stepper--v', p.className), 'aria-label': p.label },
    steps.map(function (s, i) {
      var state = s.error ? 'error' : i < cur ? 'complete' : i === cur ? 'current' : 'upcoming';
      var clickable = !!p.onStepClick && i < cur;
      var icon = state === 'complete' ? h(Icon, { name: 'check' }) : state === 'error' ? h(Icon, { name: 'danger' }) : i + 1;
      var body = [
        h('span', { key: 'i', className: 'gds-step-mark gds-tnum' }, icon),
        h('span', { key: 't', className: 'gds-step-text' },
          h('span', { className: 'gds-step-label' }, s.label),
          s.description && h('span', { className: 'gds-step-desc' }, s.description),
          (state === 'complete' || state === 'error') && h('span', { className: 'gds-sr' }, t(state === 'error' ? 'stepper.error' : 'stepper.complete')))
      ];
      return h('li', { key: i, className: cx('gds-step', 'is-' + state, state === 'error' && i === cur && 'is-current'), 'aria-current': i === cur ? 'step' : undefined },
        clickable
          ? h('button', { type: 'button', className: 'gds-step-in', onClick: function () { p.onStepClick(i); } }, body)
          : h('div', { className: 'gds-step-in' }, body));
    }));
}
