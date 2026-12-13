// @exports InputMask, defineMasks
function defineMasks(defs) { return defs; }

function inputMaskPreset(name) {
  if (name === 'phone') {
    return {
      mask: brPhoneMask, sanitize: brPhoneStrip, placeholder: '(00) 00000-0000',
      validate: function (raw, t) { var n = brDigits(raw).length; return n === 10 || n === 11 || t('br.phone.invalid'); }
    };
  }
  if (name === 'cpf') {
    return { mask: '000.000.000-00', placeholder: '000.000.000-00', validate: function (raw, t) { return isCpf(raw) || t('br.cpf.invalid'); } };
  }
  if (name === 'cnpj') {
    return { mask: '**.***.***/****-00', uppercase: true, placeholder: '00.000.000/0000-00', validate: function (raw, t) { return isCnpj(raw) || t('br.cnpj.invalid'); } };
  }
  if (name === 'cep') {
    return { mask: '00000-000', placeholder: '00000-000', validate: function (raw, t) { return raw.length === 8 || t('br.cep.invalid'); } };
  }
  return null;
}

// Registered name, then preset name, then a one-off mask string or function.
function inputMaskDef(mask, registry) {
  if (typeof mask === 'function') return { mask: mask };
  if (registry && Object.prototype.hasOwnProperty.call(registry, mask)) return registry[mask];
  return inputMaskPreset(mask) || { mask: mask };
}

// Caret index right after the n-th filled slot.
function inputMaskCaret(mask, raw, n, tokens) {
  if (n <= 0) return 0;
  var m = brResolve(mask, raw), k = 0;
  for (var i = 0; i < m.length; i++) {
    if (brIsSlot(m.charAt(i), tokens) && ++k === n) return i + 1;
  }
  return brFormat(mask, raw, false, tokens).length;
}

var InputMask = inputField(function InputMask(p, ref) {
  var id = inputId(p), t = useT();
  var def = inputMaskDef(p.mask, React.useContext(MasksCtx));
  var mask = def.mask, tokens = def.tokens, upper = p.uppercase != null ? !!p.uppercase : !!def.uppercase;
  var sanitize = p.sanitize || def.sanitize;
  var vs = useControlled(p.value, p.defaultValue == null ? '' : p.defaultValue), setValue = vs[1];
  var ts = useState(0), tick = ts[0], setTick = ts[1];
  var bs = useState(false), blurred = bs[0], setBlurred = bs[1];
  var caret = useRef(null), own = useRef(null), setRef = inputRef(ref, own);
  var raw = brClean(mask, String(vs[0] == null ? '' : vs[0]), upper, tokens);
  var slots = brSlots(brResolve(mask, ''), tokens);
  var digitsOnly = slots.every(function (s) { return brToken(tokens, s) === BR_TOKENS['0']; });
  var full = raw.length >= brSlots(brResolve(mask, raw), tokens).length;
  var found = raw && !p.locked && def.validate ? def.validate(raw, t) : true;
  inputReport(p, typeof found === 'string' ? found : '');
  var error = p.error || (typeof found === 'string' && (blurred || full) ? found : undefined);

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
    var next = brClean(mask, clean, upper, tokens), n;
    if (clean !== text) n = next.length;
    else {
      n = brClean(mask, text.slice(0, el.selectionStart), upper, tokens).length;
      // Deleting only a separator leaves the raw value as is: remove the digit next to it instead.
      if (next === raw && type === 'deleteContentBackward' && n > 0) { next = raw.slice(0, n - 1) + raw.slice(n); n--; }
      else if (next === raw && type === 'deleteContentForward' && n < raw.length) next = raw.slice(0, n) + raw.slice(n + 1);
    }
    caret.current = inputMaskCaret(mask, next, n, tokens);
    setTick(tick + 1);
    inputCall(p, 'onChange', e);
    if (next === raw) return;
    setValue(next);
    if (p.onValueChange) p.onValueChange(next);
  }

  var q = Object.assign({}, p, {
    error: error,
    onBlur: function (e) { setBlurred(true); if (p.onBlur) p.onBlur(e); }
  });
  var el = h('input', Object.assign(inputAttrs(q, id, {
    type: 'text', inputMode: digitsOnly ? 'numeric' : undefined, autoCapitalize: upper ? 'characters' : undefined,
    placeholder: def.placeholder
  }), {
    ref: setRef, className: 'gds-input', name: undefined, value: brFormat(mask, raw, upper, tokens), onChange: onChange
  }));
  return inputWrap(q, id, h(React.Fragment, null, inputBox(q, el), inputHidden(p.name, raw, p.disabled)), 'gds-masked');
}, { empty: '' });
Input.Mask = InputMask;
