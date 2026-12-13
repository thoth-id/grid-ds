// @exports FormField
var formCatalog = null;

// How each Grid control takes a value: `own` means it draws its own label, hint and error,
// `labelIn` that the label is part of the control itself (checkbox, switch, radio group).
function formKindOf(type) {
  if (typeof type === 'string') return { native: true, own: false, empty: '', reveal: false };
  if (!formCatalog) {
    formCatalog = [];
    var add = function (c, spec) { if (c) formCatalog.push([c, spec]); };
    var text = { own: true, empty: '', reveal: false }, pick = { own: true, empty: '', reveal: true };
    var masked = { own: true, empty: '', reveal: false, handler: 'onValueChange' };
    var flag = { own: false, labelIn: true, get: 'checked', reveal: true };
    var bare = { own: false, reveal: true };
    add(typeof Input !== 'undefined' && Input, text);
    add(typeof Textarea === 'function' && Textarea, text);
    add(typeof InputEmail !== 'undefined' && InputEmail, text);
    add(typeof InputPassword !== 'undefined' && InputPassword, text);
    add(typeof InputSearch !== 'undefined' && InputSearch, text);
    add(typeof InputUrl !== 'undefined' && InputUrl, text);
    add(typeof InputTextArea !== 'undefined' && InputTextArea, text);
    add(typeof InputOTP !== 'undefined' && InputOTP, masked);
    add(typeof InputNumber !== 'undefined' && InputNumber, { own: true, empty: null, reveal: false, handler: 'onValueChange' });
    add(typeof InputMask !== 'undefined' && InputMask, masked);
    add(typeof InputTel !== 'undefined' && InputTel, masked);
    add(typeof NumberInput === 'function' && NumberInput, { own: true, empty: null, reveal: false });
    add(typeof MultiSelect === 'function' && MultiSelect, { own: true, empty: [], reveal: true });
    add(typeof Select === 'function' && Select, pick);
    add(typeof NativeSelect === 'function' && NativeSelect, pick);
    add(typeof Combobox === 'function' && Combobox, pick);
    add(typeof DatePicker === 'function' && DatePicker, pick);
    add(typeof TimePicker === 'function' && TimePicker, pick);
    add(typeof ColorPicker === 'function' && ColorPicker, pick);
    add(typeof MaskedInput === 'function' && MaskedInput, masked);
    add(typeof CpfInput === 'function' && CpfInput, masked);
    add(typeof CnpjInput === 'function' && CnpjInput, masked);
    add(typeof PhoneInput === 'function' && PhoneInput, masked);
    add(typeof CepInput === 'function' && CepInput, masked);
    add(typeof Checkbox === 'function' && Checkbox, flag);
    add(typeof Switch === 'function' && Switch, flag);
    add(typeof RadioGroup === 'function' && RadioGroup, { own: false, labelIn: true, empty: '', reveal: true });
    add(typeof SegmentedControl === 'function' && SegmentedControl, bare);
    add(typeof Slider === 'function' && Slider, bare);
    add(typeof ToggleGroup === 'function' && ToggleGroup, bare);
    add(typeof ChoiceCards === 'function' && ChoiceCards, bare);
  }
  for (var i = 0; i < formCatalog.length; i++) if (formCatalog[i][0] === type) return formCatalog[i][1];
  return { own: true, reveal: null };
}

function formIsEvent(a) { return !!a && typeof a === 'object' && typeof a.preventDefault === 'function' && !!a.target; }

function formRead(a, spec) {
  if (!formIsEvent(a)) return a;
  return (spec && spec.get === 'checked') || a.target.type === 'checkbox' ? a.target.checked : a.target.value;
}

function FormField(p) {
  var ctx = useFormContext();
  var auto = useId(), id = p.id || auto, name = p.name;
  var entry = useRef({}).current;
  var wrap = useRef(null);
  entry.rules = p.rules; entry.id = id; var own = React.isValidElement(p.children) ? p.children.props.label : null;
  entry.label = typeof p.label === 'string' ? p.label : typeof own === 'string' ? own : name;
  useEffect(function () { entry.el = wrap.current; return ctx.register(name, entry); }, [name]);

  var child = p.children;
  var error = ctx.errors[name];
  var disabled = ctx.submitting || p.disabled || undefined;
  var checking = ctx.validating[name] && (ctx.submitCount > 0 || ctx.revealed[name]) && !error;
  var hint = checking ? ctx.text('form.checking', 'Checking...') : p.hint;
  var value = ctx.values[name];
  var desc = (error || hint) ? id + '-d' : undefined;
  var node;

  if (typeof child === 'function') {
    var api = {
      value: value === undefined ? '' : value, id: id, name: name, error: error, disabled: disabled,
      invalid: !!error, describedBy: desc,
      onChange: function (a) { ctx.change(name, formRead(a, null), !formIsEvent(a)); },
      onBlur: function () { ctx.setTouched(name); }
    };
    node = h(Field, { id: id, label: p.label, hint: hint, error: error }, child(api));
  } else if (React.isValidElement(child)) {
    var spec = formKindOf(child.type), cp = child.props;
    var v = spec.get === 'checked' ? !!value : spec.empty !== undefined && value == null ? spec.empty : value;
    var props = { id: id, name: name, disabled: disabled || cp.disabled, onBlur: function (e) { if (cp.onBlur) cp.onBlur(e); ctx.setTouched(name); } };
    var handler = spec.handler || 'onChange';
    props[handler] = function (a, b) {
      if (cp[handler]) cp[handler](a, b);
      ctx.change(name, formRead(a, spec), spec.reveal != null ? spec.reveal : !formIsEvent(a));
    };
    props[spec.get || 'value'] = v;
    if (spec.own) {
      props.label = p.label != null ? p.label : cp.label;
      props.hint = hint != null ? hint : cp.hint;
      props.error = error || cp.error;
    } else {
      props['aria-invalid'] = error ? true : undefined;
      props['aria-describedby'] = desc;
      if (spec.labelIn) props.label = p.label != null ? p.label : cp.label;
    }
    var el = React.cloneElement(child, props);
    node = spec.own ? el : h(Field, { id: id, label: spec.labelIn ? undefined : p.label, hint: hint, error: error }, el);
  } else node = child;

  return h('div', { className: 'gds-formfield', ref: wrap, 'data-name': name }, node);
}
