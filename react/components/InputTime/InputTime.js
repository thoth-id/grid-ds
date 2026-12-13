// @exports InputTime
function inputTimeMinutes(s) {
  var m = /^(\d\d):(\d\d)$/.exec(s || '');
  return m ? +m[1] * 60 + +m[2] : null;
}

var InputTime = inputField(function InputTime(p, ref) {
  var t = useT();
  var id = inputId(p);
  var step = p.step || 15;
  var vs = useControlled(p.value, p.defaultValue === undefined ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  var st = pickerState(p, ref);
  var pop = useRef(null);
  var parts = value ? value.split(':') : [], hh = parts[0], mm = parts[1];
  var lo = inputTimeMinutes(p.min), hi = inputTimeMinutes(p.max);
  var hours = [], mins = [];
  for (var i = 0; i < 24; i++) hours.push(pad(i));
  for (var j = 0; j < 60; j += step) mins.push(pad(j));

  function ok(h24, m) {
    var n = +h24 * 60 + +m;
    return (lo == null || n >= lo) && (hi == null || n <= hi);
  }
  function firstMin(h24) { return mins.filter(function (m) { return ok(h24, m); })[0]; }
  function hourOff(x) { return firstMin(x) === undefined; }

  useEffect(function () {
    if (!st.open || !pop.current) return;
    pop.current.querySelectorAll('.gds-time-col').forEach(function (col) {
      var s = col.querySelector('[aria-pressed="true"]');
      if (!s) return;
      var head = col.querySelector('.gds-time-head').offsetHeight, row = s.offsetHeight;
      var rows = Math.floor((col.clientHeight - head) / row);
      col.scrollTop = Math.max(0, (s.offsetTop - head) / row - Math.floor((rows - 1) / 2)) * row;
    });
    if (st.user.current) {
      var f = pop.current.querySelector('[aria-pressed="true"]') || pop.current.querySelector('.gds-time-opt:not(:disabled)');
      if (f) f.focus({ preventScroll: true });
    }
  }, [st.open]);

  function commit(v) {
    if (p.locked) return;
    setValue(v);
    if (p.onValueChange) p.onValueChange(v);
  }
  function pickHour(x) {
    commit(x + ':' + (mm && ok(x, mm) ? mm : firstMin(x)));
  }
  function pickMinute(x) {
    var h24 = hh || hours.filter(function (k) { return ok(k, x); })[0];
    commit(h24 + ':' + x);
    st.close();
  }
  function onKey(e) {
    var el = e.target;
    if (e.key === 'Escape') { e.preventDefault(); st.close(); return; }
    if (el.classList.contains('gds-time-opt') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      var n = e.key === 'ArrowDown' ? el.nextElementSibling : el.previousElementSibling;
      while (n && n.disabled) n = e.key === 'ArrowDown' ? n.nextElementSibling : n.previousElementSibling;
      if (n && n.classList.contains('gds-time-opt')) n.focus();
    }
  }
  function column(label, items, current, off, pick) {
    return h('div', { className: 'gds-time-col', role: 'group', 'aria-label': label },
      h('div', { className: 'gds-time-head', 'aria-hidden': true }, label),
      items.map(function (x) {
        return h('button', { key: x, type: 'button', className: 'gds-time-opt', 'aria-pressed': x === current, disabled: off(x), onClick: function () { pick(x); } }, x);
      }));
  }

  var trigger = pickerTrigger(p, id, st, h('span', { className: value ? 'gds-value gds-mono' : 'gds-placeholder' }, value || p.placeholder || '--:--'), 'clock', function () { commit(null); });
  var popover = st.open && h('div', Object.assign({ id: id + '-pop', className: 'gds-pop gds-time', ref: pop, role: 'dialog', onKeyDown: onKey }, pickerName(p, id, t('timePicker.label'))),
    column(p.hourLabel || t('timePicker.hour'), hours, hh, hourOff, pickHour),
    column(p.minuteLabel || t('timePicker.minute'), mins, mm, function (x) { return hh ? !ok(hh, x) : hours.every(function (k) { return !ok(k, x); }); }, pickMinute));
  var trail = value != null && !st.frozen ? pickerClear(t('inputPicker.clear'), function () { commit(null); st.btn.current.focus(); }) : null;
  return pickerShell(p, id, st, trigger, popover, trail, inputHidden(p.name, value, p.disabled));
}, { empty: null, pick: true });
Input.Time = InputTime;
