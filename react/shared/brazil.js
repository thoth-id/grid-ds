function brIsSlot(c) { return c === '0' || c === 'A' || c === '*'; }

function brAccepts(slot, ch) {
  if (slot === '0') return /[0-9]/.test(ch);
  if (slot === 'A') return /[A-Za-z]/.test(ch);
  return /[0-9A-Za-z]/.test(ch);
}

function brResolve(mask, s) { return typeof mask === 'function' ? mask(s) : mask; }

function brSlots(m) { return m.split('').filter(brIsSlot); }

// Greedy: each typed character fills the next slot if it fits, otherwise it is dropped (separators, typos).
function brCleanWith(m, text, upper) {
  var slots = brSlots(m), raw = '';
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    if (raw.length < slots.length && brAccepts(slots[raw.length], ch)) raw += upper ? ch.toUpperCase() : ch;
  }
  return raw;
}

function brClean(mask, text, upper) {
  var m = brResolve(mask, text.replace(/[^0-9A-Za-z]/g, ''));
  var raw = brCleanWith(m, text, upper);
  var m2 = brResolve(mask, raw);
  return m2 === m ? raw : brCleanWith(m2, text, upper);
}

// A separator is written only when a character follows it, so "123" stays "123" and not "123.".
function brFormat(mask, text, upper) {
  var raw = brClean(mask, text, upper), m = brResolve(mask, raw), out = '', k = 0;
  for (var i = 0; i < m.length && k < raw.length; i++) {
    var c = m.charAt(i);
    if (brIsSlot(c)) out += raw.charAt(k++); else out += c;
  }
  return out;
}

function brDigits(s) { return String(s == null ? '' : s).replace(/\D/g, ''); }

function brDocInput(p, cfg) {
  var t = useT();
  var vs = useControlled(p.value, p.defaultValue || ''), setValue = vs[1];
  var bs = useState(false), blurred = bs[0], setBlurred = bs[1];
  var raw = brClean(cfg.mask, String(vs[0] == null ? '' : vs[0]), cfg.upper);
  var valid = cfg.test(raw);
  var prev = useRef(false);

  useEffect(function () {
    if (prev.current === valid) return;
    prev.current = valid;
    if (p.onValidChange) p.onValidChange(valid);
  }, [valid]);

  var live = p.validateOn === 'change' && raw.length >= cfg.length;
  var error = p.error || (raw && !valid && (blurred || live) ? t(cfg.key, cfg.fallback) : undefined);

  return h(MaskedInput, Object.assign({ placeholder: cfg.mask.replace(/\*/g, '0') }, omit(p, ['validateOn', 'onValidChange', 'value', 'defaultValue', 'onValueChange', 'error', 'onBlur']), {
    mask: cfg.mask,
    uppercase: cfg.upper,
    value: raw,
    error: error,
    onValueChange: function (r, f) {
      setValue(r);
      if (p.onValueChange) p.onValueChange(r, f);
    },
    onBlur: function (e) {
      setBlurred(true);
      if (p.onBlur) p.onBlur(e);
    }
  }));
}
