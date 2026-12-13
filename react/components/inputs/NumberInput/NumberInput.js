// @exports NumberInput
function inputsDecimals(n) {
  var m = String(n).match(/(?:\.(\d+))?(?:e-(\d+))?$/);
  return (m[1] ? m[1].length : 0) + (m[2] ? +m[2] : 0);
}

function inputsSeps(locale) {
  var seps = { dec: '.', group: ',' };
  new Intl.NumberFormat(locale).formatToParts(1000000.1).forEach(function (x) {
    if (x.type === 'decimal') seps.dec = x.value;
    else if (x.type === 'group') seps.group = x.value;
  });
  return seps;
}

function inputsParse(text, seps) {
  var s = text.replace(/[\s  ]/g, '');
  if (!s) return null;
  if (s.indexOf(seps.dec) >= 0) s = s.split(seps.group).join('').replace(seps.dec, '.');
  else if (seps.group === '.') { if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) s = s.split('.').join(''); }
  else s = s.split(seps.group).join('');
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
}

function NumberInput(p) {
  var t = useT();
  var auto = useId(), id = p.id || auto;
  var step = p.step || 1, locale = useLocale(p.locale) || 'en-US';
  var digits = p.precision != null ? p.precision : inputsDecimals(step);
  var vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  var seps = inputsSeps(locale);
  function fmt(n) {
    if (n == null) return '';
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: p.precision != null ? p.precision : 0,
      maximumFractionDigits: p.precision != null ? p.precision : Math.max(digits, 10)
    }).format(n);
  }
  var ts = useState(function () { return fmt(value); }), text = ts[0], setText = ts[1];
  var editing = useRef(false), cur = useRef(value), input = useRef(null), delay = useRef(0), tick = useRef(0);
  cur.current = value;
  useEffect(function () { if (!editing.current) setText(fmt(value)); }, [value, locale, p.precision, step]);
  useEffect(function () { return stop; }, []);

  function clampv(n) {
    if (p.min != null) n = Math.max(p.min, n);
    if (p.max != null) n = Math.min(p.max, n);
    return n;
  }
  function snap(n) { return +n.toFixed(digits); }
  function emit(n) {
    if (n === cur.current) return false;
    cur.current = n;
    setValue(n);
    if (p.onChange) p.onChange(n);
    return true;
  }
  function stepBy(k) {
    var n = clampv(snap((cur.current == null ? 0 : cur.current) + k * step));
    var changed = emit(n);
    setText(fmt(n));
    return changed;
  }
  function stop() { clearTimeout(delay.current); clearInterval(tick.current); }
  function start(dir, e) {
    if (e.button !== 0 || p.disabled || p.readOnly) return;
    if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId);
    if (input.current) input.current.focus();
    stop();
    stepBy(dir);
    delay.current = setTimeout(function () {
      tick.current = setInterval(function () { if (!stepBy(dir)) stop(); }, 60);
    }, 400);
  }
  function onText(e) {
    var t = e.target.value, n = inputsParse(t, seps);
    setText(t);
    if (n === null) emit(null);
    else if (!isNaN(n)) emit(n);
  }
  function onBlur() {
    editing.current = false;
    var n = inputsParse(text, seps);
    if (n === null) { emit(null); setText(''); }
    else if (isNaN(n)) setText(fmt(cur.current));
    else {
      n = clampv(p.precision != null ? snap(n) : n);
      emit(n);
      setText(fmt(n));
    }
  }
  function onKey(e) {
    if (p.readOnly || e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'PageUp' || k === 'PageDown') {
      e.preventDefault();
      stepBy((k === 'ArrowUp' || k === 'PageUp' ? 1 : -1) * (k.charAt(0) === 'P' ? 10 : 1));
    } else if ((k === 'Home' && p.min != null) || (k === 'End' && p.max != null)) {
      e.preventDefault();
      var n = k === 'Home' ? p.min : p.max;
      emit(n);
      setText(fmt(n));
    }
  }

  var atMin = value != null && p.min != null && value <= p.min;
  var atMax = value != null && p.max != null && value >= p.max;
  function stepper(dir, icon, label, off) {
    return h(IconButton, {
      icon: icon, 'aria-label': label, className: 'gds-num-btn', tabIndex: -1, disabled: p.disabled,
      'aria-disabled': off || p.readOnly || undefined,
      onMouseDown: function (e) { e.preventDefault(); },
      onPointerDown: function (e) { start(dir, e); },
      onPointerUp: stop, onPointerCancel: stop, onLostPointerCapture: stop,
      onClick: function (e) { if (e.detail === 0 && !off && !p.readOnly) stepBy(dir); }
    });
  }

  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    h('div', { className: 'gds-num' },
      stepper(-1, 'remove', p.decrementLabel || t('numberInput.decrease'), atMin),
      p.prefix && h('span', { className: 'gds-addon' }, p.prefix),
      h('input', {
        id: id, ref: input, className: 'gds-input gds-num-input', type: 'text', role: 'spinbutton', inputMode: 'decimal', autoComplete: 'off',
        name: p.name, placeholder: p.placeholder, disabled: p.disabled, readOnly: p.readOnly, value: text,
        'aria-valuenow': value == null ? undefined : value, 'aria-valuemin': p.min, 'aria-valuemax': p.max,
        'aria-valuetext': value == null ? undefined : fmt(value),
        'aria-invalid': p.error ? true : undefined,
        'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
        onFocus: function () { editing.current = true; }, onBlur: onBlur, onChange: onText, onKeyDown: onKey
      }),
      p.suffix && h('span', { className: 'gds-addon' }, p.suffix),
      stepper(1, 'add', p.incrementLabel || t('numberInput.increase'), atMax)));
}
