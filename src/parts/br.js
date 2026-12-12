// @exports MaskedInput, CpfInput, CnpjInput, PhoneInput, CepInput, isCpf, isCnpj, formatCpf, formatCnpj, formatPhone, formatCep

var BR_CPF_MASK = '000.000.000-00';
var BR_CNPJ_MASK = '**.***.***/****-00';
var BR_CEP_MASK = '00000-000';
var BR_CNPJ_W1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
var BR_CNPJ_W2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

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

// Caret index right after the n-th filled slot.
function brCaret(mask, raw, n) {
  if (n <= 0) return 0;
  var m = brResolve(mask, raw), k = 0;
  for (var i = 0; i < m.length; i++) {
    if (brIsSlot(m.charAt(i)) && ++k === n) return i + 1;
  }
  return brFormat(mask, raw).length;
}

function brDigits(s) { return String(s == null ? '' : s).replace(/\D/g, ''); }

function brPhoneMask(raw) { return raw.length > 10 ? '(00) 00000-0000' : '(00) 0000-0000'; }

// Drops the country code from "+55 11 ..." and from pasted "5511..." numbers.
function brPhoneStrip(text, paste) {
  var t = String(text == null ? '' : text), d = brDigits(t);
  if (/^\s*\+\s*55/.test(t) || (paste && d.length > 11 && d.slice(0, 2) === '55')) return d.slice(2);
  return t;
}

function isCpf(value) {
  var d = brDigits(value);
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  for (var t = 9; t < 11; t++) {
    var s = 0;
    for (var i = 0; i < t; i++) s += +d.charAt(i) * (t + 1 - i);
    if ((s * 10) % 11 % 10 !== +d.charAt(t)) return false;
  }
  return true;
}

function brCnpjDv(chars, weights) {
  var s = 0;
  for (var i = 0; i < weights.length; i++) s += (chars.charCodeAt(i) - 48) * weights[i];
  var r = s % 11;
  return r < 2 ? 0 : 11 - r;
}

// Digits and letters, so it accepts the numeric CNPJ and the alphanumeric one (letters count as ASCII code - 48).
function isCnpj(value) {
  var c = String(value == null ? '' : value).toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(c) || /^(.)\1+$/.test(c)) return false;
  return brCnpjDv(c, BR_CNPJ_W1) === +c.charAt(12) && brCnpjDv(c, BR_CNPJ_W2) === +c.charAt(13);
}

function formatCpf(value) { return brFormat(BR_CPF_MASK, String(value == null ? '' : value)); }
function formatCnpj(value) { return brFormat(BR_CNPJ_MASK, String(value == null ? '' : value), true); }
function formatPhone(value) { return brFormat(brPhoneMask, brPhoneStrip(value, true)); }
function formatCep(value) { return brFormat(BR_CEP_MASK, String(value == null ? '' : value)); }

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

  var rest = omit(p, ['mask', 'value', 'defaultValue', 'onValueChange', 'uppercase', 'sanitize', 'className', 'id']);
  return h(Input, Object.assign({ type: 'text', inputMode: digitsOnly ? 'numeric' : undefined, autoCapitalize: upper ? 'characters' : undefined }, rest, {
    id: id,
    className: cx('gds-masked', p.className),
    value: brFormat(mask, raw, upper),
    onChange: onChange
  }));
}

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

function CpfInput(p) {
  return brDocInput(p, { mask: BR_CPF_MASK, length: 11, test: isCpf, key: 'br.cpf.invalid', fallback: 'Invalid CPF' });
}

function CnpjInput(p) {
  return brDocInput(p, { mask: BR_CNPJ_MASK, length: 14, test: isCnpj, upper: true, key: 'br.cnpj.invalid', fallback: 'Invalid CNPJ' });
}

function PhoneInput(p) {
  return h(MaskedInput, Object.assign({ type: 'tel', inputMode: 'tel', autoComplete: 'tel-national', placeholder: '(00) 00000-0000' }, omit(p, ['showCountryCode']), {
    mask: brPhoneMask,
    sanitize: brPhoneStrip,
    prefix: p.showCountryCode ? '+55' : p.prefix
  }));
}

function CepInput(p) {
  var vs = useControlled(p.value, p.defaultValue || ''), setValue = vs[1];
  var raw = brClean(BR_CEP_MASK, String(vs[0] == null ? '' : vs[0]));
  return h(MaskedInput, Object.assign({ placeholder: '00000-000', autoComplete: 'postal-code' }, omit(p, ['onComplete', 'value', 'defaultValue', 'onValueChange']), {
    mask: BR_CEP_MASK,
    value: raw,
    onValueChange: function (r, f) {
      setValue(r);
      if (p.onValueChange) p.onValueChange(r, f);
      if (r.length === 8 && p.onComplete) p.onComplete(r, f);
    }
  }));
}
