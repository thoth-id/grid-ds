var INPUT_TOP = ['label', 'hint', 'error', 'prefix', 'suffix', 'size', 'className', 'style', 'id', 'name', 'value', 'defaultValue', 'onValueChange', 'onChange', 'onBlur', 'onFocus', 'onKeyDown', 'placeholder', 'required', 'disabled', 'locked', 'autoFocus', 'autoComplete', 'aria-label', 'data-testid', 'nativeProps'];

// Splits props into the shared top-level set and the rest, which becomes native attributes. For wrappers of the old components.
function inputSplit(p) {
  var top = {}, native = {};
  for (var k in p) { if (INPUT_TOP.indexOf(k) >= 0) top[k] = p[k]; else native[k] = p[k]; }
  top.nativeProps = Object.assign(native, p.nativeProps);
  return top;
}

function inputId(p) {
  var auto = useId();
  return p.id || auto;
}

function inputDefined(o) {
  var r = {};
  for (var k in o) { if (o[k] !== undefined) r[k] = o[k]; }
  return r;
}

// Calls the nativeProps handler, then the top-level one, for components that own the event.
function inputCall(p, name, e) {
  var n = p.nativeProps && p.nativeProps[name];
  if (n) n(e);
  if (p[name]) p[name](e);
}

function inputBoth(p, name) {
  if (!p[name] && !(p.nativeProps && p.nativeProps[name])) return undefined;
  return function (e) { inputCall(p, name, e); };
}

// Handler that runs the nativeProps one first and skips fn when it called preventDefault.
function inputChain(p, name, fn) {
  return function (e) {
    var n = p.nativeProps && p.nativeProps[name];
    if (n) n(e);
    if (!e.defaultPrevented) fn(e);
  };
}

var INPUT_KEYS_MOVE = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', ' '];

// Blocks the keys that change the value of a locked control, and nothing else (copy, find, reload, Tab, Escape and Enter go through).
function inputLockKeys(e, typeahead) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (INPUT_KEYS_MOVE.indexOf(e.key) >= 0 || (typeahead && e.key.length === 1)) e.preventDefault();
}

// Native attributes of the field element. Later sources win: defaults, then nativeProps, then the top-level props.
function inputAttrs(p, id, defaults) {
  return Object.assign({}, defaults, p.nativeProps, inputDefined({
    id: id, name: p.name, placeholder: p.placeholder, autoFocus: p.autoFocus, autoComplete: p.autoComplete,
    maxLength: p.maxLength, minLength: p.minLength,
    required: p.required || undefined,
    disabled: p.disabled || undefined,
    readOnly: p.locked || undefined, 'aria-readonly': p.locked || undefined,
    'aria-label': p['aria-label'], 'data-testid': p['data-testid'],
    'aria-invalid': p.error ? true : undefined,
    'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
    onBlur: inputBoth(p, 'onBlur'), onFocus: inputBoth(p, 'onFocus'), onKeyDown: inputBoth(p, 'onKeyDown')
  }));
}

// Attributes of a fieldset that holds native inputs (radio, choice cards). The inputs take the focus, so autoFocus and the text-only attributes stay off it.
function inputGroupAttrs(p, id) {
  return Object.assign(inputAttrs(p, id), {
    name: undefined, placeholder: undefined, autoComplete: undefined, autoFocus: undefined, required: undefined, readOnly: undefined,
    'aria-readonly': undefined
  });
}

// Index of the option that takes the tab stop: the selected one, else the first enabled one.
function inputGroupStop(opts, isOn) {
  var first = -1;
  for (var i = 0; i < opts.length; i++) {
    if (opts[i].disabled) continue;
    if (isOn(opts[i].value)) return i;
    if (first < 0) first = i;
  }
  return first;
}

// Label, hint and error around a control, with className and style on the outer wrapper.
function inputWrap(p, id, body, cls) {
  return h(Field, {
    id: id, label: p.label, hint: p.hint, error: p.error, style: p.style,
    className: cx(cls, p.size === 'sm' && 'gds-size-sm', p.size === 'lg' && 'gds-size-lg', p.locked && 'is-locked', p.className)
  }, body);
}

function inputAddon(node) { return h('span', { className: 'gds-addon' }, node); }

// Joins prefix, suffix and extra nodes to a control.
function inputBox(p, control, lead, trail) {
  var l = p.prefix ? inputAddon(p.prefix) : lead, r = p.suffix ? inputAddon(p.suffix) : null;
  if (!l && !r && !trail) return control;
  return h('div', { className: 'gds-affix' }, l, control, r, trail);
}

// Hidden native input so a plain HTML form submits the value of a custom widget (an array makes one input per item).
function inputHidden(name, value, disabled) {
  if (!name) return null;
  return (Array.isArray(value) ? value : [value]).map(function (v, i) {
    return h('input', { key: i, type: 'hidden', name: name, value: v == null ? '' : String(v), disabled: disabled || undefined });
  });
}

// One stable ref callback that fills both the forwarded ref and an internal one.
function inputRef(ref, own) {
  return React.useCallback(function (el) {
    own.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  }, [ref]);
}

// Shared body of the text variations. cfg: tag, attrs (defaults), cls, wrap, check + message, lead(ctx), trail(ctx), keydown(e, ctx).
function inputText(p, ref, cfg) {
  var id = inputId(p);
  var vs = useControlled(p.value, p.defaultValue == null ? '' : p.defaultValue), value = vs[0], setValue = vs[1];
  var bs = useState(false), blurred = bs[0], setBlurred = bs[1];
  var own = useRef(null), setRef = inputRef(ref, own);
  var bad = cfg.check && value && !p.locked && !cfg.check(value) ? cfg.message : '';
  inputReport(p, bad);
  var q = bad && blurred && !p.error ? Object.assign({}, p, { error: bad }) : p;
  var ctx = {
    value: value,
    set: function (v) { setValue(v); if (p.onValueChange) p.onValueChange(v); },
    focus: function () { if (own.current) own.current.focus(); }
  };
  var el = h(cfg.tag || 'input', Object.assign(inputAttrs(q, id, cfg.attrs), {
    ref: setRef, value: value, className: cx('gds-input', cfg.cls),
    onChange: function (e) {
      if (p.locked) return;
      setValue(e.target.value);
      inputCall(p, 'onChange', e);
      if (p.onValueChange) p.onValueChange(e.target.value);
    },
    onBlur: function (e) { setBlurred(true); inputCall(p, 'onBlur', e); },
    onKeyDown: function (e) {
      inputCall(p, 'onKeyDown', e);
      if (cfg.keydown && !p.locked && !p.disabled) cfg.keydown(e, ctx);
    }
  }));
  var body = cfg.tag === 'textarea' ? el : inputBox(q, el, cfg.lead && cfg.lead(ctx), cfg.trail && cfg.trail(ctx));
  return inputWrap(q, id, body, cfg.wrap);
}

// Field rules a variation exposes through its own props.
function inputRules(p) {
  var r = {};
  ['required', 'minLength', 'maxLength', 'min', 'max', 'validate'].forEach(function (k) { if (p[k] != null && p[k] !== false) r[k] = p[k]; });
  return r;
}

// A variation tells the Form about its own format check (email, url, mask) so submit can stop on it.
function inputReport(p, message) {
  if (p.formEntry) p.formEntry.builtin = message || '';
}

// Wraps the render function of a variation so that, inside a Form, a field with a `name` registers itself by name.
// cfg.empty: the empty value (or a function of the props); cfg.pick: a control without typing, whose error shows on change.
// Outside a Form, or without a name, the variation renders as it is.
function inputField(render, cfg) {
  var o = cfg || {};
  var Plain = React.forwardRef(render);
  var Bound = React.forwardRef(function InputBound(p, ref) {
    var t = useT();
    var f = useFormField({
      name: p.name, id: p.id, value: p.value, defaultValue: p.defaultValue, rules: inputRules(p), label: p.label, pick: o.pick,
      empty: typeof o.empty === 'function' ? function () { return o.empty(p); } : o.empty
    });
    var q = Object.assign({}, p, {
      id: f.id, name: f.name, value: f.value, defaultValue: undefined, validate: undefined, formEntry: f.entry,
      error: f.error || p.error,
      hint: f.checking ? t('form.checking', 'Checking...') : p.hint,
      disabled: f.disabled || p.disabled,
      onValueChange: function (v) { f.setValue(v); if (p.onValueChange) p.onValueChange(v); },
      onBlur: function (e) { f.onBlur(); if (p.onBlur) p.onBlur(e); }
    });
    return render(q, ref);
  });
  return React.forwardRef(function InputField(p, ref) {
    var bound = !!React.useContext(FormCtx) && !!p.name;
    return h(bound ? Bound : Plain, Object.assign({}, p, { ref: ref }));
  });
}
