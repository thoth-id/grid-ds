// @exports MaskedInput
// Caret index right after the n-th filled slot.
function brCaret(mask, raw, n) {
  if (n <= 0) return 0;
  var m = brResolve(mask, raw), k = 0;
  for (var i = 0; i < m.length; i++) {
    if (brIsSlot(m.charAt(i)) && ++k === n) return i + 1;
  }
  return brFormat(mask, raw).length;
}

function MaskedInput(p) {
  var auto = useId(), id = p.id || auto;
  var vs = useControlled(p.value, p.defaultValue || ''), setValue = vs[1];
  var ts = useState(0), tick = ts[0], setTick = ts[1];
  var caret = useRef(null);
  var mask = p.mask, upper = !!p.uppercase;
  var raw = brClean(mask, String(vs[0] == null ? '' : vs[0]), upper);
  var digitsOnly = brSlots(brResolve(mask, '')).every(function (s) { return s === '0'; });

  React.useLayoutEffect(function () {
    var el = document.getElementById(id);
    if (caret.current != null && el && document.activeElement === el) el.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  function onChange(e) {
    var el = e.target, text = el.value;
    var type = (e.nativeEvent && e.nativeEvent.inputType) || '';
    var paste = type === 'insertFromPaste' || type === 'insertFromDrop';
    var clean = p.sanitize ? p.sanitize(text, paste) : text;
    var next = brClean(mask, clean, upper), n;
    if (clean !== text) n = next.length;
    else {
      n = brClean(mask, text.slice(0, el.selectionStart), upper).length;
      // Deleting only a separator leaves the raw value as is: remove the digit next to it instead.
      if (next === raw && type === 'deleteContentBackward' && n > 0) { next = raw.slice(0, n - 1) + raw.slice(n); n--; }
      else if (next === raw && type === 'deleteContentForward' && n < raw.length) next = raw.slice(0, n) + raw.slice(n + 1);
    }
    caret.current = brCaret(mask, next, n);
    setTick(tick + 1);
    if (next === raw) return;
    setValue(next);
    if (p.onValueChange) p.onValueChange(next, brFormat(mask, next, upper));
  }

  var top = inputSplit(omit(p, ['mask', 'value', 'defaultValue', 'onValueChange', 'uppercase', 'sanitize', 'className', 'id']));
  if (top.nativeProps.readOnly) top.locked = true;
  top.nativeProps = Object.assign({ type: 'text', inputMode: digitsOnly ? 'numeric' : undefined, autoCapitalize: upper ? 'characters' : undefined }, omit(top.nativeProps, ['readOnly']));
  return h(Input, Object.assign(top, {
    id: id,
    className: cx('gds-masked', p.className),
    value: brFormat(mask, raw, upper),
    onChange: onChange
  }));
}
