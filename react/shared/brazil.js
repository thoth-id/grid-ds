var BR_TOKENS = { '0': /[0-9]/, 'A': /[A-Za-z]/, '*': /[0-9A-Za-z]/ };

var MasksCtx = React.createContext(null);

function brToken(tokens, c) {
  if (tokens && Object.prototype.hasOwnProperty.call(tokens, c)) return tokens[c];
  return BR_TOKENS[c];
}

function brIsSlot(c, tokens) { return !!brToken(tokens, c); }

function brAccepts(slot, ch, tokens) { return brToken(tokens, slot).test(ch); }

function brResolve(mask, s) { return typeof mask === 'function' ? mask(s) : mask; }

function brSlots(m, tokens) { return m.split('').filter(function (c) { return brIsSlot(c, tokens); }); }

// Greedy: each typed character fills the next slot if it fits, otherwise it is dropped (separators, typos).
function brCleanWith(m, text, upper, tokens) {
  var slots = brSlots(m, tokens), raw = '';
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    if (raw.length < slots.length && brAccepts(slots[raw.length], ch, tokens)) raw += upper ? ch.toUpperCase() : ch;
  }
  return raw;
}

function brClean(mask, text, upper, tokens) {
  var m = brResolve(mask, text.replace(/[^0-9A-Za-z]/g, ''));
  var raw = brCleanWith(m, text, upper, tokens);
  var m2 = brResolve(mask, raw);
  return m2 === m ? raw : brCleanWith(m2, text, upper, tokens);
}

// A separator is written only when a character follows it, so "123" stays "123" and not "123.".
function brFormat(mask, text, upper, tokens) {
  var raw = brClean(mask, text, upper, tokens), m = brResolve(mask, raw), out = '', k = 0;
  for (var i = 0; i < m.length && k < raw.length; i++) {
    var c = m.charAt(i);
    if (brIsSlot(c, tokens)) out += raw.charAt(k++); else out += c;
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
