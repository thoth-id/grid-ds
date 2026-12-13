// @exports TimePicker
function TimePicker(p) {
  var t = useT();
  var auto = useId(), id = p.id || auto;
  var step = p.step || 15;
  var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var wrap = useRef(null), btn = useRef(null), pop = useRef(null), userOpen = useRef(false);
  useDismiss(wrap, open, function () { setOpen(false); });
  var parts = value ? value.split(':') : [], hh = parts[0], mm = parts[1];
  var hours = [], mins = [];
  for (var i = 0; i < 24; i++) hours.push(pad(i));
  for (var j = 0; j < 60; j += step) mins.push(pad(j));

  useEffect(function () {
    if (!open || !pop.current) return;
    pop.current.querySelectorAll('.gds-time-col').forEach(function (col) {
      var s = col.querySelector('[aria-pressed="true"]');
      if (!s) return;
      var head = col.querySelector('.gds-time-head').offsetHeight, row = s.offsetHeight;
      var rows = Math.floor((col.clientHeight - head) / row);
      col.scrollTop = Math.max(0, (s.offsetTop - head) / row - Math.floor((rows - 1) / 2)) * row;
    });
    if (userOpen.current) {
      var f = pop.current.querySelector('[aria-pressed="true"]') || pop.current.querySelector('.gds-time-opt');
      if (f) f.focus({ preventScroll: true });
    }
  }, [open]);

  function close() { setOpen(false); if (btn.current) btn.current.focus(); }
  function set(nh, nm, done) {
    var v = nh + ':' + nm;
    setValue(v);
    if (p.onChange) p.onChange(v);
    if (done) close();
  }
  function onKey(e) {
    var t = e.target;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (t.classList.contains('gds-time-opt') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      var n = e.key === 'ArrowDown' ? t.nextElementSibling : t.previousElementSibling;
      if (n && n.classList.contains('gds-time-opt')) n.focus();
    }
  }
  function column(label, items, current, pick) {
    return h('div', { className: 'gds-time-col', role: 'group', 'aria-label': label },
      h('div', { className: 'gds-time-head', 'aria-hidden': true }, label),
      items.map(function (x) {
        return h('button', { key: x, type: 'button', className: 'gds-time-opt', 'aria-pressed': x === current, onClick: function () { pick(x); } }, x);
      }));
  }

  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    h('div', { className: 'gds-pop-wrap', ref: wrap },
      h('button', {
        type: 'button', id: id, ref: btn, disabled: p.disabled,
        className: 'gds-input gds-trigger',
        'aria-haspopup': 'dialog', 'aria-expanded': open,
        'aria-invalid': p.error ? true : undefined,
        'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
        onClick: function () { if (open) setOpen(false); else { userOpen.current = true; setOpen(true); } },
        onKeyDown: function (e) { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); userOpen.current = true; setOpen(true); } }
      },
        h('span', { className: value ? 'gds-value gds-mono' : 'gds-placeholder' }, value || (p.placeholder || '--:--')),
        h(Icon, { name: 'clock' })),
      open && h('div', { className: 'gds-pop gds-time', ref: pop, role: 'dialog', 'aria-label': p.label || t('timePicker.label'), onKeyDown: onKey },
        column(p.hourLabel || t('timePicker.hour'), hours, hh, function (x) { set(x, mm || mins[0], false); }),
        column(p.minuteLabel || t('timePicker.minute'), mins, mm, function (x) { set(hh || '09', x, true); }))));
}
