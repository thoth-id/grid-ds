// @exports InputOTP
var InputOTP = inputField(function InputOTP(p, ref) {
  var t = useT();
  var len = p.length || 6, id = inputId(p);
  var alnum = p.pattern === 'alphanumeric';
  var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
  var refs = useRef([]), first = useRef(null), setFirst = inputRef(ref, first), pending = useRef(null);
  useEffect(function () { if (pending.current != null) { focusAt(pending.current); pending.current = null; } }, [value]);
  function clean(s) { return (alnum ? s.replace(/[^0-9a-z]/gi, '').toUpperCase() : s.replace(/\D/g, '')); }
  function update(v) {
    v = v.slice(0, len);
    setValue(v);
    if (p.onValueChange) p.onValueChange(v);
    if (v.length === len && p.onComplete) p.onComplete(v);
  }
  function focusAt(i) { var at = Math.max(0, Math.min(len - 1, i)), el = at === 0 ? first.current : refs.current[at]; if (el) { el.focus(); el.select(); } }
  function onChange(i, e) {
    if (p.locked) return;
    var s = clean(e.target.value), old = value.charAt(i);
    if (!s) {
      if (!e.target.value && old) update(value.slice(0, i) + value.slice(i + 1));
      return;
    }
    if (old && s.length > 1 && s.charAt(0) === old) s = s.slice(1);
    var at = Math.min(i, value.length);
    pending.current = at + s.length;
    update(value.slice(0, at) + s + value.slice(at + s.length));
  }
  function onKey(i, e) {
    inputCall(p, 'onKeyDown', e);
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (p.locked) return;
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

  return inputWrap(p, id, h('div', { className: 'gds-otp', role: 'group', 'aria-label': p['aria-label'] || (p.label ? undefined : t('otp.label')), 'aria-labelledby': !p['aria-label'] && p.label ? id + '-label' : undefined, 'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined, 'data-testid': p['data-testid'] },
    groups.map(function (cellsOf, gi) {
      return h(React.Fragment, { key: gi },
        gi > 0 && h('span', { className: 'gds-otp-sep', 'aria-hidden': true }),
        h('div', { className: 'gds-otp-group' }, cellsOf.map(function (ci) {
          return h('input', Object.assign(inputAttrs(p, ci === 0 ? id : undefined, { inputMode: alnum ? 'text' : 'numeric' }), {
            key: ci, ref: ci === 0 ? setFirst : function (el) { refs.current[ci] = el; },
            className: 'gds-input gds-otp-cell', value: value.charAt(ci),
            name: undefined, placeholder: undefined, autoComplete: ci === 0 ? 'one-time-code' : 'off', 'aria-label': t('otp.character', { i: ci + 1, n: len }),
            'data-testid': undefined, 'aria-describedby': undefined,
            onFocus: function (e) {
              if (ci > value.length) focusAt(value.length); else e.target.select();
              inputCall(p, 'onFocus', e);
            },
            onChange: function (e) { onChange(ci, e); },
            onKeyDown: function (e) { onKey(ci, e); }
          }));
        })));
    }),
    inputHidden(p.name, value, p.disabled)));
}, { empty: '' });
Input.OTP = InputOTP;
