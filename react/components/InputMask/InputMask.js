// @exports InputMask
function inputMaskPreset(mask) {
  if (mask === 'phone') return { mask: brPhoneMask, sanitize: brPhoneStrip, placeholder: '(00) 00000-0000', numeric: true };
  if (mask === 'cpf') return { mask: '000.000.000-00', placeholder: '000.000.000-00', numeric: true };
  if (mask === 'cnpj') return { mask: '**.***.***/****-00', upper: true, placeholder: '00.000.000/0000-00' };
  if (mask === 'cep') return { mask: '00000-000', placeholder: '00000-000', numeric: true };
  return { mask: mask };
}

// Caret index right after the n-th filled slot.
function inputMaskCaret(mask, raw, n) {
  if (n <= 0) return 0;
  var m = brResolve(mask, raw), k = 0;
  for (var i = 0; i < m.length; i++) {
    if (brIsSlot(m.charAt(i)) && ++k === n) return i + 1;
  }
  return brFormat(mask, raw).length;
}

var InputMask = React.forwardRef(function InputMask(p, ref) {
  var id = inputId(p);
  var preset = inputMaskPreset(p.mask), mask = preset.mask, upper = p.uppercase != null ? !!p.uppercase : !!preset.upper;
  var sanitize = p.sanitize || preset.sanitize;
  var vs = useControlled(p.value, p.defaultValue == null ? '' : p.defaultValue), setValue = vs[1];
  var ts = useState(0), tick = ts[0], setTick = ts[1];
  var caret = useRef(null), own = useRef(null), setRef = inputRef(ref, own);
  var raw = brClean(mask, String(vs[0] == null ? '' : vs[0]), upper);
  var digitsOnly = preset.numeric || brSlots(brResolve(mask, '')).every(function (s) { return s === '0'; });

  React.useLayoutEffect(function () {
    var el = own.current;
    if (caret.current != null && el && document.activeElement === el) el.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  function onChange(e) {
    if (p.locked) return;
    var el = e.target, text = el.value;
    var type = (e.nativeEvent && e.nativeEvent.inputType) || '';
    var paste = type === 'insertFromPaste' || type === 'insertFromDrop';
    var clean = sanitize ? sanitize(text, paste) : text;
    var next = brClean(mask, clean, upper), n;
    if (clean !== text) n = next.length;
    else {
      n = brClean(mask, text.slice(0, el.selectionStart), upper).length;
      // Deleting only a separator leaves the raw value as is: remove the digit next to it instead.
      if (next === raw && type === 'deleteContentBackward' && n > 0) { next = raw.slice(0, n - 1) + raw.slice(n); n--; }
      else if (next === raw && type === 'deleteContentForward' && n < raw.length) next = raw.slice(0, n) + raw.slice(n + 1);
    }
    caret.current = inputMaskCaret(mask, next, n);
    setTick(tick + 1);
    inputCall(p, 'onChange', e);
    if (next === raw) return;
    setValue(next);
    if (p.onValueChange) p.onValueChange(next);
  }

  var el = h('input', Object.assign(inputAttrs(p, id, {
    type: 'text', inputMode: digitsOnly ? 'numeric' : undefined, autoCapitalize: upper ? 'characters' : undefined,
    placeholder: preset.placeholder
  }), {
    ref: setRef, className: 'gds-input', name: undefined, value: brFormat(mask, raw, upper), onChange: onChange
  }));
  return inputWrap(p, id, h(React.Fragment, null, inputBox(p, el), inputHidden(p.name, raw, p.disabled)), 'gds-masked');
});
Input.Mask = InputMask;
