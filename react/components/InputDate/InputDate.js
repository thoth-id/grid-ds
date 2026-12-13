// @exports InputDate
var InputDate = inputField(function InputDate(p, ref) {
  var t = useT();
  var id = inputId(p), locale = useLocale(p.locale);
  var vs = useControlled(p.value, p.defaultValue === undefined ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  var selected = fromISO(value);
  var fs = useState(selected || new Date()), focus = fs[0], setFocus = fs[1];
  var st = pickerState(p, ref, function () { setFocus(selected || new Date()); });
  var fmt = new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' });

  function commit(v) {
    if (p.locked) return;
    setValue(v);
    if (p.onValueChange) p.onValueChange(v);
  }
  function clear() { commit(null); }

  var trigger = pickerTrigger(p, id, st, h('span', { className: selected ? 'gds-value gds-tnum' : 'gds-placeholder' }, selected ? fmt.format(selected) : (p.placeholder || t('datePicker.placeholder'))), 'calendar', clear);
  var pop = st.open && h('div', Object.assign({ id: id + '-pop', className: 'gds-pop gds-pop--fit', role: 'dialog' }, pickerName(p, id, t('datePicker.label'))),
    h(Calendar, {
      value: selected, focus: focus, setFocus: setFocus, locale: p.locale, weekStart: p.weekStart,
      min: fromISO(p.min), max: fromISO(p.max), autoFocus: st.user.current, onClose: st.close,
      onSelect: function (d) { commit(toISO(d)); st.close(); }
    }));
  var trail = value != null && !st.frozen ? pickerClear(t('inputPicker.clear'), function () { clear(); st.btn.current.focus(); }) : null;
  return pickerShell(p, id, st, trigger, pop, trail, inputHidden(p.name, value, p.disabled));
}, { empty: null, pick: true });
Input.Date = InputDate;
