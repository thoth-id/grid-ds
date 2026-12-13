// @exports InputOTP
function InputOTP(p) {
  var t = useT();
  var len = p.length || 6, auto = useId(), id = p.id || auto;
  var alnum = p.pattern === 'alphanumeric';
  var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
  var refs = useRef([]), pending = useRef(null);
  useEffect(function () { if (pending.current != null) { focusAt(pending.current); pending.current = null; } }, [value]);
  function clean(s) { return (alnum ? s.replace(/[^0-9a-z]/gi, '').toUpperCase() : s.replace(/\D/g, '')); }
  function update(v) {
    v = v.slice(0, len);
    setValue(v);
    if (p.onChange) p.onChange(v);
    if (v.length === len && p.onComplete) p.onComplete(v);
  }
  function focusAt(i) { var el = refs.current[Math.max(0, Math.min(len - 1, i))]; if (el) { el.focus(); el.select(); } }
  function onChange(i, e) {
    var t = clean(e.target.value), old = value.charAt(i);
    if (!t) return;
    if (old && t.length > 1 && t.charAt(0) === old) t = t.slice(1);
    var at = Math.min(i, value.length);
    pending.current = at + t.length;
    update(value.slice(0, at) + t + value.slice(at + t.length));
  }
  function onKey(i, e) {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (i < value.length) { update(value.slice(0, i) + value.slice(i + 1)); }
      else if (i > 0) { pending.current = i - 1; update(value.slice(0, i - 1)); }
    }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); focusAt(i - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); focusAt(Math.min(i + 1, value.length)); }
  }
  var size = p.groupSize || len, cells = [];
  for (var i = 0; i < len; i++) cells.push(i);
  var groups = [];
  for (var g = 0; g < len; g += size) groups.push(cells.slice(g, g + size));

  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    h('div', { className: 'gds-otp', role: 'group', 'aria-label': p.label ? undefined : t('otp.label') },
      groups.map(function (cellsOf, gi) {
        return h(React.Fragment, { key: gi },
          gi > 0 && h('span', { className: 'gds-otp-sep', 'aria-hidden': true }),
          h('div', { className: 'gds-otp-group' }, cellsOf.map(function (ci) {
            return h('input', {
              key: ci, id: ci === 0 ? id : undefined, ref: function (el) { refs.current[ci] = el; },
              className: 'gds-input gds-otp-cell', value: value.charAt(ci), disabled: p.disabled,
              inputMode: alnum ? 'text' : 'numeric', autoComplete: ci === 0 ? 'one-time-code' : 'off',
              'aria-label': t('otp.character', { i: ci + 1, n: len }),
              'aria-invalid': p.error ? true : undefined,
              onFocus: function (e) { if (ci > value.length) focusAt(value.length); else e.target.select(); },
              onChange: function (e) { onChange(ci, e); },
              onKeyDown: function (e) { onKey(ci, e); }
            });
          })));
      })));
}
