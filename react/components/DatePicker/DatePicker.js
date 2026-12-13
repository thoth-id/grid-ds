// @exports DatePicker
function DatePicker(p) {
  var t = useT();
  var auto = useId(), id = p.id || auto;
  var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
  var selected = fromISO(value);
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var fs = useState(selected || new Date()), focus = fs[0], setFocus = fs[1];
  var wrap = useRef(null), btn = useRef(null), userOpen = useRef(false);
  useDismiss(wrap, open, function () { setOpen(false); });
  var fmt = new Intl.DateTimeFormat(useLocale(p.locale), { day: '2-digit', month: 'short', year: 'numeric' });

  function close() { setOpen(false); if (btn.current) btn.current.focus(); }
  function toggle() {
    if (open) { setOpen(false); return; }
    userOpen.current = true;
    setFocus(selected || new Date());
    setOpen(true);
  }
  function select(d) {
    var v = toISO(d);
    setValue(v);
    if (p.onChange) p.onChange(v);
    close();
  }

  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    h('div', { className: 'gds-pop-wrap', ref: wrap },
      h('button', {
        type: 'button', id: id, ref: btn, disabled: p.disabled,
        className: 'gds-input gds-trigger',
        'aria-haspopup': 'dialog', 'aria-expanded': open,
        'aria-invalid': p.error ? true : undefined,
        'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
        onClick: toggle,
        onKeyDown: function (e) { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); toggle(); } }
      },
        h('span', { className: selected ? 'gds-value gds-tnum' : 'gds-placeholder' }, selected ? fmt.format(selected) : (p.placeholder || t('datePicker.placeholder'))),
        h(Icon, { name: 'calendar' })),
      open && h('div', { className: 'gds-pop gds-pop--fit', role: 'dialog', 'aria-label': p.label || t('datePicker.label') },
        h(Calendar, {
          value: selected, focus: focus, setFocus: setFocus, onSelect: select, onClose: close,
          locale: p.locale, weekStart: p.weekStart, min: fromISO(p.min), max: fromISO(p.max),
          autoFocus: userOpen.current
        }))));
}
