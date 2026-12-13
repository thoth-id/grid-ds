// @exports Form, createForm
function formNeed(name) {
  var s = React.useContext(FormCtx);
  if (!s) throw new Error(name + ' must be used inside Form');
  return s;
}

function formKit() {
  return { Input: Input, Scope: FormScope, List: FormList, useField: useField };
}

function FormSummary(p) {
  var s = p.s, t = useT();
  formUse(s, function () {
    var l = formErrorList(s);
    return { n: l.length, key: l.map(function (x) { return x.e.path + x.msg; }).join('|'), formError: s.formError, slots: s.slots, submitCount: s.submitCount };
  }, '*');
  var list = formErrorList(s);
  var showList = s.submitCount > 0 && list.length >= 3;
  var show = showList || (!!s.formError && s.slots === 0);
  if (!show) return null;
  return h(Alert, { tone: 'danger', className: 'gds-form-summary', title: showList ? gridFmt(t('form.summary.title', 'Fix {n} errors to continue'), { n: list.length }) : undefined },
    showList && s.formError && s.slots === 0 && h('p', { className: 'gds-form-summary-msg' }, s.formError),
    showList && h('ul', { className: 'gds-form-summary-list' }, list.map(function (x) {
      return h('li', { key: x.e.path }, h('a', {
        className: 'gds-link', href: '#' + x.e.id,
        onClick: function (ev) { ev.preventDefault(); formFocus(s, x.e); }
      }, x.e.label + ': ' + x.msg));
    })),
    !showList && s.formError);
}

function Form(p) {
  var t = useT();
  var box = useRef(null);
  if (!box.current) box.current = formStore();
  var s = box.current;
  var ks = useState(0), key = ks[0], setKey = ks[1];
  if (!s.setForm) s.setForm = function (el) { s.form = el; };
  s.props = p; s.t = t;
  s.shape = p.schema ? p.schema.shape : null;
  s.std = p.schema ? p.schema.std : null;
  s.onReset = function () { setKey(function (n) { return n + 1; }); };
  useEffect(function () {
    s.dead = false;
    return function () { s.dead = true; formClearTimers(s); s.gen++; };
  }, []);

  var rest = omit(p, ['initialValues', 'validate', 'onSubmit', 'validateDelay', 'children', 'className', 'schema']);
  return h(FormCtx.Provider, { value: s },
    h(FormScopeCtx.Provider, { value: { prefix: '', initial: p.initialValues || {} } },
      h('form', Object.assign({ noValidate: true }, rest, {
        className: cx('gds-form', p.className), onSubmit: function (e) { formSubmit(s, e); },
        ref: s.setForm
      }),
        h(FormSummary, { s: s }),
        h(React.Fragment, { key: key }, p.children))));
}

function FormSubmit(p) {
  var s = formNeed('Form.Submit'), t = useT();
  var st = formUse(s, function () { return { submitting: s.submitting }; }, '*');
  return h(Button, Object.assign({ type: 'submit', variant: 'primary' }, omit(p, ['children', 'disabled']), {
    loading: st.submitting || p.loading,
    disabled: p.disabled
  }), p.children == null ? t('form.submit', 'Submit') : p.children);
}

function FormResetButton(p) {
  var s = formNeed('Form.Reset'), t = useT();
  var st = formUse(s, function () { return { submitting: s.submitting }; }, '*');
  return h(Button, Object.assign({ type: 'button' }, omit(p, ['children', 'onClick', 'disabled']), {
    disabled: st.submitting || p.disabled,
    onClick: function (e) { if (p.onClick) p.onClick(e); formReset(s); }
  }), p.children == null ? t('form.reset', 'Reset') : p.children);
}

function FormError(p) {
  var s = formNeed('Form.Error');
  var st = formUse(s, function () { return { formError: s.formError }; }, '*');
  useEffect(function () {
    s.slots++;
    formNotify(s, null);
    return function () { s.slots--; formNotify(s, null); };
  }, []);
  return st.formError ? h(Alert, { tone: 'danger', className: cx('gds-form-error', p.className) }, st.formError) : null;
}

function FormScope(p) {
  var sc = React.useContext(FormScopeCtx) || { prefix: '', initial: {} };
  var inner = { prefix: formJoin(sc.prefix, p.name), initial: formGet(sc.initial, p.name) || {} };
  return h(FormScopeCtx.Provider, { value: inner }, typeof p.children === 'function' ? p.children(formKit()) : p.children);
}

function FormList(p) {
  var s = React.useContext(FormCtx), sc = React.useContext(FormScopeCtx) || { prefix: '', initial: {} };
  var path = formJoin(sc.prefix, p.name);
  var seq = useRef(0);
  var ls = useState(function () {
    var arr = formGet(sc.initial, p.name);
    return (Array.isArray(arr) ? arr : []).map(function (item) { return { key: ++seq.current, initial: item || {} }; });
  }), items = ls[0], setItems = ls[1];

  useEffect(function () {
    if (!s) return;
    s.lists[path] = true;
    if (s.shape) {
      var node = formShapeAt(s.shape, path);
      if (!Array.isArray(node)) formWarn(s, 'list:' + path, 'the list "' + p.name + '" is not in the schema at "' + path + '".');
    }
    formStructure(s);
    return function () { delete s.lists[path]; formStructure(s); };
  }, [s, path]);

  function add(initial) {
    if (p.max != null && items.length >= p.max) return;
    setItems(function (a) { return a.concat([{ key: ++seq.current, initial: initial || {} }]); });
  }
  function removeKey(key) {
    if (s) { s.schemaErr = {}; }
    setItems(function (a) { return a.filter(function (x) { return x.key !== key; }); });
  }
  function moveKey(key, to) {
    if (s) { s.schemaErr = {}; }
    setItems(function (a) {
      var i = a.findIndex(function (x) { return x.key === key; });
      if (i < 0 || to < 0 || to >= a.length) return a;
      var b = a.slice(), x = b.splice(i, 1)[0];
      b.splice(to, 0, x);
      return b;
    });
  }
  var full = p.max != null && items.length >= p.max;
  var control = typeof p.add === 'function' ? p.add(add, { count: items.length, full: full })
    : p.add ? h(Button, { type: 'button', variant: 'secondary', disabled: full, onClick: function () { add(); } }, p.add) : null;

  return h(React.Fragment, null,
    items.map(function (item, i) {
      var helpers = { index: i, count: items.length, remove: function () { removeKey(item.key); }, move: function (to) { moveKey(item.key, to); } };
      return h(FormScopeCtx.Provider, { key: item.key, value: { prefix: path + '[' + i + ']', initial: item.initial } },
        typeof p.children === 'function' ? p.children(formKit(), helpers) : p.children);
    }),
    control);
}

// Rules and shape of one schema source: an object (in code or from JSON) or a Standard Schema.
function formSource(src) {
  if (src && src['~standard'] && typeof src['~standard'].validate === 'function') return { std: src['~standard'], shape: null };
  return { std: null, shape: src };
}

function createForm(source) {
  var schema = formSource(source);
  function SchemaForm(p) { return h(Form, Object.assign({}, p, { schema: schema })); }
  SchemaForm.Submit = FormSubmit; SchemaForm.Reset = FormResetButton; SchemaForm.Error = FormError;
  SchemaForm.Scope = FormScope; SchemaForm.List = FormList;
  return {
    Form: SchemaForm, Input: Input, Scope: FormScope, List: FormList,
    Submit: FormSubmit, Reset: FormResetButton, Error: FormError, useField: useField
  };
}

Form.Submit = FormSubmit;
Form.Reset = FormResetButton;
Form.Error = FormError;
Form.Scope = FormScope;
Form.List = FormList;
