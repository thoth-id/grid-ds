// @exports useField, useForm
var FormCtx = React.createContext(null);
var FormScopeCtx = React.createContext(null);

var FORM_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

var FORM_FOCUSABLE = 'input:not([type=hidden]),select,textarea,button,[tabindex]:not([tabindex="-1"])';

var FORM_RULE_KEYS = ['required', 'min', 'max', 'minLength', 'maxLength', 'pattern', 'email', 'validate'];

var FORM_NONE = { error: '', checking: false, submitting: false };

function formHas(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

function formEmpty(v) {
  return v == null || v === false || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length);
}

// Development builds of React freeze every element's props. `window.__GRID_DEV` forces the answer, for tests.
function formDev() {
  if (typeof window !== 'undefined' && window.__GRID_DEV !== undefined) return !!window.__GRID_DEV;
  return Object.isFrozen(React.createElement('i', null).props);
}

function formWarn(s, key, text) {
  if (!formDev() || s.warned[key]) return;
  s.warned[key] = true;
  if (typeof console !== 'undefined') console.warn('Grid Form: ' + text);
}

function formJoin(prefix, name) {
  return prefix ? prefix + (name.charAt(0) === '[' ? '' : '.') + name : name;
}

// 'telefones[0].numero' -> ['telefones', 0, 'numero']
function formParts(path) {
  return String(path).replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean).map(function (k) { return /^\d+$/.test(k) ? Number(k) : k; });
}

function formGet(obj, path) {
  var parts = formParts(path);
  for (var i = 0; i < parts.length; i++) {
    if (obj == null || typeof obj !== 'object') return undefined;
    obj = obj[parts[i]];
  }
  return obj;
}

function formPut(obj, path, value) {
  var parts = formParts(path), cur = obj;
  for (var i = 0; i < parts.length - 1; i++) {
    if (cur[parts[i]] == null) cur[parts[i]] = typeof parts[i + 1] === 'number' ? [] : {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
}

function formRegExp(src) {
  if (src instanceof RegExp) return src;
  try { return new RegExp(src); } catch (x) { return null; }
}

// Rule config: `true`, a message, a bare value or {value, message}. A string is the message for required and email, the value for the others.
function formRule(key, cfg) {
  if (cfg == null || cfg === false) return null;
  if (cfg === true) return {};
  if (key === 'pattern') {
    var re = formRegExp(cfg && typeof cfg === 'object' && !(cfg instanceof RegExp) ? cfg.value : cfg);
    return re ? { value: re, message: cfg && cfg.message } : null;
  }
  if (typeof cfg === 'string') return key === 'required' || key === 'email' ? { message: cfg } : { value: cfg };
  if (typeof cfg === 'number' || cfg instanceof RegExp) return { value: cfg };
  return cfg;
}

// Numbers compare as numbers, ISO dates and other strings as text. NaN never fails a bound.
function formCompare(v, bound) {
  if (typeof bound === 'string') return String(v) < bound ? -1 : String(v) > bound ? 1 : 0;
  var n = Number(v);
  return isNaN(n) ? 0 : n < bound ? -1 : n > bound ? 1 : 0;
}

function formSync(r, v, t) {
  if (!r) return '';
  var c = formRule('required', r.required);
  if (c && formEmpty(v)) return c.message || t('form.required', 'This field is required');
  if (formEmpty(v)) return '';
  var len = Array.isArray(v) ? v.length : String(v).length;
  c = formRule('minLength', r.minLength);
  if (c && len < c.value) return c.message || gridFmt(t('form.minLength', 'Enter at least {n} characters'), { n: c.value });
  c = formRule('maxLength', r.maxLength);
  if (c && len > c.value) return c.message || gridFmt(t('form.maxLength', 'Enter at most {n} characters'), { n: c.value });
  c = formRule('min', r.min);
  if (c && formCompare(v, c.value) < 0) return c.message || gridFmt(t('form.min', 'Enter {n} or more'), { n: c.value });
  c = formRule('max', r.max);
  if (c && formCompare(v, c.value) > 0) return c.message || gridFmt(t('form.max', 'Enter {n} or less'), { n: c.value });
  c = formRule('pattern', r.pattern);
  if (c && !c.value.test(String(v))) return c.message || t('form.pattern', 'Invalid format');
  c = formRule('email', r.email);
  if (c && !FORM_EMAIL.test(String(v).trim())) return c.message || t('form.email', 'Enter a valid email address');
  return '';
}

function formAsyncMsg(r, t) {
  if (typeof r === 'string' && r) return r;
  return r === false ? t('form.invalid', 'Invalid value') : '';
}

function formMergeRules(a, b) {
  var out = Object.assign({}, a);
  FORM_RULE_KEYS.forEach(function (k) { if (b && b[k] !== undefined) out[k] = b[k]; });
  return out;
}

function formIsLeaf(node) {
  return typeof node === 'string' || (!!node && typeof node === 'object' && !Array.isArray(node) && typeof node.type === 'string');
}

// The schema node of a field path ('telefones[0].numero' finds the item of the list 'telefones').
function formShapeAt(shape, path) {
  var node = shape, parts = formParts(path);
  for (var i = 0; i < parts.length && node != null; i++) {
    if (Array.isArray(node)) node = typeof parts[i] === 'number' ? node[0] : undefined;
    else if (typeof node === 'object' && !formIsLeaf(node) && formHas(node, parts[i])) node = node[parts[i]];
    else return undefined;
  }
  return node;
}

// Rules of a schema leaf, built once per node (the pattern becomes a RegExp; an invalid one is dropped).
function formLeafRules(s, path, node) {
  if (!node || typeof node !== 'object') return {};
  var hit = s.ruleCache[path];
  if (hit && hit.node === node) return hit.rules;
  var out = {};
  FORM_RULE_KEYS.forEach(function (k) {
    if (node[k] === undefined) return;
    if (k !== 'pattern') { out[k] = node[k]; return; }
    var c = formRule('pattern', node[k]);
    if (c) out[k] = c;
    else formWarn(s, 'pattern:' + path, 'the pattern of "' + path + '" is not a valid regular expression.');
  });
  s.ruleCache[path] = { node: node, rules: out };
  return out;
}

function formTypeEmpty(type) {
  if (type === 'string') return '';
  if (type === 'boolean') return false;
  if (type === 'files' || type === 'strings') return [];
  return null;
}

function formLeafType(node) { return typeof node === 'string' ? node : node.type; }

function formEntry() {
  return {
    path: '', id: '', label: '', value: undefined, rules: {}, builtin: '', seenBuiltin: '', pick: false,
    dirty: false, touched: false, revealed: false, serverErr: '', asyncErr: null, validating: false, token: 0, timer: 0, set: null
  };
}

function formStore() {
  return {
    fields: {}, lists: {}, ruleCache: {}, dead: false, structured: false, extraErr: null, schemaFailed: false, listeners: [], props: {}, t: null, shape: null, std: null, form: null, onReset: null, warned: {},
    submitting: false, submitCount: 0, formError: '', slots: 0, busy: false, gen: 0, version: 0,
    extra: null, extraV: -1, schemaErr: {}, schemaAsync: false, schemaTok: 0, schemaTimer: 0, focus: null, helpers: null
  };
}

function formEntries(s) { return Object.keys(s.fields).map(function (k) { return s.fields[k]; }); }

function formEl(s, e) { return s.form ? s.form.ownerDocument.getElementById(e.id) : null; }

function formByDom(s, list) {
  return list.slice().sort(function (a, b) {
    var x = formEl(s, a), y = formEl(s, b);
    if (!x || !y || x === y) return 0;
    return x.compareDocumentPosition(y) & 4 ? -1 : 1;
  });
}

// Values of the mounted fields, shaped like the paths: nested objects and lists.
function formValues(s) {
  var out = {};
  Object.keys(s.lists).sort(function (a, b) { return a.length - b.length; }).forEach(function (p) {
    if (!Array.isArray(formGet(out, p))) formPut(out, p, []);
  });
  formEntries(s).forEach(function (e) { formPut(out, e.path, e.value); });
  return out;
}

function formNotify(s, e) {
  s.listeners.slice().forEach(function (l) { if (!e || l.key === '*' || l.key === e) l.fn(); });
}

function formClearTimers(s) {
  clearTimeout(s.schemaTimer);
  s.schemaTimer = 0;
  formEntries(s).forEach(function (e) { clearTimeout(e.timer); e.timer = 0; e.token++; });
  s.schemaTok++;
}

// Form-level validate(values), computed once per change.
function formExtra(s) {
  if (!s.props.validate) return {};
  if (s.extraV !== s.version) {
    s.extraErr = null;
    try { s.extra = s.props.validate(formValues(s)) || {}; } catch (x) {
      s.extra = {};
      s.extraErr = x;
      if (typeof console !== 'undefined') console.error(x);
    }
    s.extraV = s.version;
  }
  return s.extra;
}

function formRuleError(s, e) {
  var extra = formExtra(s);
  return formSync(e.rules, e.value, s.t) || e.builtin || (typeof extra[e.path] === 'string' ? extra[e.path] : '');
}

function formMessage(s, e) {
  if (e.serverErr) return e.serverErr;
  var m = formRuleError(s, e) || s.schemaErr[e.path] || '';
  if (m) return m;
  return e.asyncErr && e.asyncErr.value === e.value ? e.asyncErr.msg : '';
}

function formView(s, e) {
  var m = formMessage(s, e), open = s.submitCount > 0 || e.revealed;
  var show = !!m && (open || !!e.serverErr);
  return { error: show ? m : '', checking: !!e.validating && open && !show, submitting: s.submitting };
}

function formShallow(a, b) {
  for (var k in a) if (a[k] !== b[k]) return false;
  for (k in b) if (!(k in a)) return false;
  return true;
}

// Re-renders the component only when the selected slice changes. key: an entry, or '*' for every change.
function formUse(s, select, key) {
  var st = useState(0), bump = st[1];
  var last = useRef(null), sel = useRef(select);
  sel.current = select;
  var now = select();
  last.current = now;
  useEffect(function () {
    if (!s) return;
    function fn() {
      var n = sel.current();
      if (!formShallow(last.current, n)) { last.current = n; bump(function (x) { return x + 1; }); }
    }
    var l = { key: key, fn: fn };
    s.listeners.push(l);
    fn();
    return function () { s.listeners.splice(s.listeners.indexOf(l), 1); };
  }, [s, key]);
  return now;
}

function formHasAsync(e) { return typeof e.rules.validate === 'function'; }

function formRunAsync(s, e) {
  var v = e.value, tok = ++e.token;
  function done(msg) {
    if (e.token === tok) {
      e.asyncErr = { value: v, msg: msg };
      e.validating = false;
      formNotify(s, e);
    }
    return msg;
  }
  return Promise.resolve().then(function () { return e.rules.validate(v, formValues(s)); }).then(
    function (r) { return done(formAsyncMsg(r, s.t)); },
    function (x) { return done((x && x.message) || s.t('form.invalid', 'Invalid value')); });
}

// Later calls win: every call bumps the token, so slower earlier answers are dropped.
function formSchedule(s, e, now) {
  clearTimeout(e.timer);
  e.timer = 0;
  if (!formHasAsync(e)) return;
  e.token++;
  if (formSync(e.rules, e.value, s.t)) { e.validating = false; return; }
  e.validating = true;
  function fire() {
    if (formSync(e.rules, e.value, s.t) || e.builtin) { e.validating = false; formNotify(s, e); return; }
    formRunAsync(s, e);
  }
  if (now) fire();
  else {
    var wait = s.props.validateDelay != null ? s.props.validateDelay : 300;
    e.timer = setTimeout(function () { e.timer = 0; fire(); }, wait);
  }
}

// 'telefones[0].numero' from a Standard Schema issue path
function formIssueMap(issues) {
  var out = {};
  (issues || []).forEach(function (i) {
    var path = '';
    (i.path || []).forEach(function (seg) {
      var k = seg && typeof seg === 'object' ? seg.key : seg;
      path += typeof k === 'number' ? '[' + k + ']' : (path ? '.' : '') + String(k);
    });
    if (!formHas(out, path)) out[path] = i.message;
  });
  return out;
}

// A validator that throws or rejects must not leave the form locked: report it and show the generic message.
function formCrash(s, x) {
  s.busy = false;
  s.submitting = false;
  s.formError = s.t('form.error.generic', 'Could not send the form. Try again.');
  if (typeof console !== 'undefined') console.error(x);
  formNotify(s, null);
}

function formStdRun(s, values) {
  return new Promise(function (resolve) { resolve(s.std.validate(values)); });
}

// Standard Schema check while editing. A synchronous schema runs at once; an async one waits like an async rule.
function formSchemaCheck(s, now) {
  if (!s.std) return;
  clearTimeout(s.schemaTimer);
  s.schemaTimer = 0;
  var tok = ++s.schemaTok;
  function fail(x) {
    if (!s.schemaFailed) {
      s.schemaFailed = true;
      if (typeof console !== 'undefined') console.error(x);
    }
    s.formError = s.t('form.error.generic', 'Could not send the form. Try again.');
    formNotify(s, null);
  }
  function apply(res) {
    s.schemaFailed = false;
    s.schemaErr = res && res.issues ? formIssueMap(res.issues) : {};
    formNotify(s, null);
  }
  function run() {
    s.schemaTimer = 0;
    var r;
    try { r = s.std.validate(formValues(s)); } catch (x) { fail(x); return; }
    if (r && typeof r.then === 'function') {
      s.schemaAsync = true;
      r.then(function (res) { if (tok === s.schemaTok) apply(res); }, function (x) { if (tok === s.schemaTok) fail(x); });
    } else apply(r);
  }
  if (s.schemaAsync && !now) s.schemaTimer = setTimeout(run, s.props.validateDelay != null ? s.props.validateDelay : 300);
  else run();
}

// A field or list item appeared, left or moved: values and form-level errors change with it.
function formStructure(s) {
  s.version++;
  if (s.structured) return;
  s.structured = true;
  Promise.resolve().then(function () {
    s.structured = false;
    if (s.dead) return;
    formSchemaCheck(s, true);
    formNotify(s, null);
  });
}

function formChanged(s, e, reveal) {
  s.version++;
  e.dirty = true;
  e.serverErr = '';
  if (reveal) e.revealed = true;
  formSchedule(s, e, false);
  formSchemaCheck(s, false);
  formNotify(s, s.props.validate || s.std ? null : e);
}

function formBlur(s, e) {
  e.touched = true;
  if (e.dirty) e.revealed = true;
  if (e.timer) formSchedule(s, e, true);
  if (s.schemaTimer) formSchemaCheck(s, true);
  formNotify(s, e);
}

function formFocus(s, e) {
  var el = formEl(s, e);
  if (el && !el.matches(FORM_FOCUSABLE)) el = el.querySelector(FORM_FOCUSABLE);
  if (el && el.focus) el.focus();
}

function formSetFieldError(s, path, msg) {
  var e = s.fields[path];
  if (!e) return;
  e.serverErr = msg || '';
  formNotify(s, e);
}

function formSetValue(s, path, v) {
  var e = s.fields[path];
  if (!e || !e.set) return;
  e.set(v);
  formChanged(s, e, false);
}

function formReset(s) {
  formClearTimers(s);
  s.gen++;
  s.busy = false;
  s.fields = {};
  s.submitting = false; s.submitCount = 0; s.formError = ''; s.schemaErr = {}; s.version++; s.focus = null;
  if (s.onReset) s.onReset();
  formNotify(s, null);
}

function formHelpers(s) {
  if (!s.helpers) {
    s.helpers = {
      setFieldError: function (path, msg) { formSetFieldError(s, path, msg); },
      setFormError: function (msg) { s.formError = msg || ''; formNotify(s, null); },
      setValue: function (path, v) { formSetValue(s, path, v); },
      getValues: function () { return formValues(s); },
      reset: function () { formReset(s); }
    };
  }
  return s.helpers;
}

function formFinish(s, r, thrown, g) {
  if (s.gen !== g) return;
  s.busy = false;
  s.submitting = false;
  var obj = r && typeof r === 'object' ? r : null;
  var fe = obj && obj.fieldErrors, ge = obj && typeof obj.formError === 'string' ? obj.formError : '';
  if (fe || ge) {
    var known = [], rest = [];
    Object.keys(fe || {}).forEach(function (p) {
      if (s.fields[p]) { s.fields[p].serverErr = fe[p]; known.push(s.fields[p]); } else rest.push(fe[p]);
    });
    s.formError = ge || rest.join(' ');
    s.focus = formByDom(s, known)[0] || null;
  } else if (thrown) s.formError = s.t('form.error.generic', 'Could not send the form. Try again.');
  formNotify(s, null);
}

function formSend(s, values, g) {
  return new Promise(function (resolve) { resolve(s.props.onSubmit && s.props.onSubmit(values, formHelpers(s))); })
    .then(function (r) { formFinish(s, r, false, g); }, function (x) { formFinish(s, x, true, g); });
}

function formSubmit(s, ev) {
  if (ev && ev.preventDefault) ev.preventDefault();
  if (s.busy) return Promise.resolve();
  s.busy = true;
  var g = s.gen;
  function crash(x) { if (s.gen === g) formCrash(s, x); }
  try {
    formClearTimers(s);
    s.submitCount++; s.formError = ''; s.submitting = true;
    s.extraV = -1;
    var entries = formEntries(s), snap = formValues(s), sync = {};
    entries.forEach(function (e) {
      e.serverErr = '';
      var m = formRuleError(s, e);
      if (m) sync[e.path] = m;
    });
    if (s.extraErr) throw s.extraErr;
    formNotify(s, null);
    var jobs = entries.filter(function (e) { return !sync[e.path] && formHasAsync(e); }).map(function (e) {
      return formRunAsync(s, e).then(function (msg) { return { e: e, msg: msg }; });
    });
    var schema = s.std ? formStdRun(s, snap) : Promise.resolve(null);
    return Promise.all([Promise.all(jobs), schema]).then(function (r) {
      if (s.gen !== g) return;
      var bad = Object.assign({}, sync), rest = [], res = r[1];
      r[0].forEach(function (x) { if (x.msg) bad[x.e.path] = x.msg; });
      s.schemaErr = res && res.issues ? formIssueMap(res.issues) : {};
      Object.keys(s.schemaErr).forEach(function (p) {
        if (!s.fields[p]) rest.push(s.schemaErr[p]);
        else if (!bad[p]) bad[p] = s.schemaErr[p];
      });
      var list = Object.keys(bad).map(function (p) { return s.fields[p]; }).filter(Boolean);
      if (list.length || rest.length) {
        s.busy = false;
        s.submitting = false;
        if (rest.length) s.formError = rest.join(' ');
        s.focus = formByDom(s, list)[0] || null;
        formNotify(s, null);
        return;
      }
      return formSend(s, res && res.issues === undefined && 'value' in res ? res.value : snap, g);
    }).then(undefined, crash);
  } catch (x) {
    crash(x);
    return Promise.resolve();
  }
}

// Fields with a visible error, in document order.
function formErrorList(s) {
  var out = [];
  formByDom(s, formEntries(s)).forEach(function (e) {
    var v = formView(s, e);
    if (v.error) out.push({ e: e, msg: v.error });
  });
  return out;
}

// One hook behind every bound field: registers the entry by name, keeps the value in this component and
// re-renders only for its own error, checking and submitting state.
function useFormField(o) {
  var s = React.useContext(FormCtx), sc = React.useContext(FormScopeCtx);
  var auto = useId(), id = o.id || auto;
  var path = s && sc ? formJoin(sc.prefix, o.name) : o.name;
  var box = useRef(null);
  if (!box.current) box.current = formEntry();
  var e = box.current;
  var vs = useState(function () {
    var init = s && sc ? formGet(sc.initial, o.name) : undefined;
    if (init === undefined) init = o.defaultValue;
    if (init === undefined && o.empty !== undefined) init = typeof o.empty === 'function' ? o.empty() : o.empty;
    if (init === undefined && s && s.shape) {
      var node = formShapeAt(s.shape, path);
      if (formIsLeaf(node)) init = formTypeEmpty(formLeafType(node));
    }
    return init;
  });
  var controlled = o.value !== undefined;
  var value = controlled ? o.value : vs[0];
  var node = s && s.shape ? formShapeAt(s.shape, path) : undefined;
  e.path = path; e.id = id; e.value = value; e.pick = !!o.pick;
  e.label = typeof o.label === 'string' ? o.label : o.name;
  e.rules = formMergeRules(s ? formLeafRules(s, path, formIsLeaf(node) ? node : null) : {}, o.rules);
  e.set = function (v) { e.value = v; vs[1](v); };

  useEffect(function () {
    if (!s) return;
    s.fields[path] = e;
    if (s.shape && !formIsLeaf(formShapeAt(s.shape, path))) {
      formWarn(s, path, 'the field "' + o.name + '" is not in the schema at "' + path + '". Check the name and the Scope or List around it.');
    }
    formStructure(s);
    formNotify(s, null);
    return function () {
      if (s.fields[path] === e) delete s.fields[path];
      formStructure(s);
      formNotify(s, null);
    };
  }, [s, path]);
  useEffect(function () { return function () { clearTimeout(e.timer); e.token++; }; }, []);

  var view = formUse(s, function () { return s ? formView(s, e) : FORM_NONE; }, e);
  useEffect(function () {
    if (s && s.focus === e && !s.submitting) { s.focus = null; formFocus(s, e); }
    if (s && e.seenBuiltin !== e.builtin) { e.seenBuiltin = e.builtin; formNotify(s, e); }
  });

  return {
    id: id, name: path, value: value, error: view.error || undefined, checking: view.checking, disabled: view.submitting,
    invalid: !!view.error, entry: e,
    setValue: function (v) {
      if (!controlled) e.set(v); else e.value = v;
      if (s) formChanged(s, e, e.pick);
    },
    onBlur: function () { if (s) formBlur(s, e); }
  };
}

// Binds a custom widget to the enclosing Form by name; it works alone outside a Form.
function useField(name, options) {
  var o = options || {};
  var f = useFormField({ name: name, id: o.id, defaultValue: o.defaultValue, rules: o.rules, label: o.label, pick: o.pick });
  return { id: f.id, name: f.name, value: f.value, setValue: f.setValue, onBlur: f.onBlur, error: f.error, checking: f.checking, disabled: f.disabled, invalid: f.invalid };
}

function useForm() {
  var s = React.useContext(FormCtx);
  if (!s) throw new Error('useForm must be used inside Form');
  var v = formUse(s, function () { return { submitting: s.submitting, submitCount: s.submitCount, formError: s.formError }; }, '*');
  var api = formHelpers(s);
  return Object.assign({ submit: function () { return formSubmit(s); } }, api, v);
}
