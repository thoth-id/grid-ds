// @exports Form
var FORM_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

var FORM_FOCUSABLE = 'input:not([type=hidden]),select,textarea,button,[tabindex]:not([tabindex="-1"])';

function formSet(o, k, v) { var n = Object.assign({}, o); n[k] = v; return n; }

function formWithout(o, k) { var n = Object.assign({}, o); delete n[k]; return n; }

function formEmpty(v) {
  return v == null || v === false || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length);
}

// A rule is `true`, a message, a bare value (number, RegExp) or {value, message}.
function formRule(cfg) {
  if (cfg == null || cfg === false) return null;
  if (cfg === true) return {};
  if (typeof cfg === 'string') return { message: cfg };
  if (typeof cfg === 'number' || cfg instanceof RegExp) return { value: cfg };
  return cfg;
}

function formSync(r, v, t) {
  if (!r) return '';
  var c = formRule(r.required);
  if (c && formEmpty(v)) return c.message || t('form.required', 'This field is required');
  if (formEmpty(v)) return '';
  var len = Array.isArray(v) ? v.length : String(v).length;
  c = formRule(r.minLength);
  if (c && len < c.value) return c.message || gridFmt(t('form.minLength', 'Enter at least {n} characters'), { n: c.value });
  c = formRule(r.maxLength);
  if (c && len > c.value) return c.message || gridFmt(t('form.maxLength', 'Enter at most {n} characters'), { n: c.value });
  c = formRule(r.min);
  if (c && formCompare(v, c.value) < 0) return c.message || gridFmt(t('form.min', 'Enter {n} or more'), { n: c.value });
  c = formRule(r.max);
  if (c && formCompare(v, c.value) > 0) return c.message || gridFmt(t('form.max', 'Enter {n} or less'), { n: c.value });
  c = formRule(r.pattern);
  if (c && !new RegExp(c.value).test(String(v))) return c.message || t('form.pattern', 'Invalid format');
  c = formRule(r.email);
  if (c && !FORM_EMAIL.test(String(v).trim())) return c.message || t('form.email', 'Enter a valid email address');
  return '';
}

// Numbers compare as numbers, ISO dates and other strings as text. NaN never fails a bound.
function formCompare(v, bound) {
  if (typeof bound === 'string') return String(v) < bound ? -1 : String(v) > bound ? 1 : 0;
  var n = Number(v);
  return isNaN(n) ? 0 : n < bound ? -1 : n > bound ? 1 : 0;
}

function formAsyncMsg(r, t) {
  if (typeof r === 'string' && r) return r;
  return r === false ? t('form.invalid', 'Invalid value') : '';
}

function formFresh(initial) {
  return {
    values: Object.assign({}, initial), touched: {}, dirty: {}, revealed: {}, asyncErr: {}, serverErr: {},
    validating: {}, submitCount: 0, submitting: false, formError: ''
  };
}

function Form(p) {
  var t = useT();
  var ss = useState(function () { return formFresh(p.initialValues); }), st = ss[0], setSt = ss[1];
  var sref = useRef(null);
  if (sref.current === null) sref.current = st;
  var ts = useState(0), setTick = ts[1];
  var sl = useState(0), slots = sl[0], setSlots = sl[1];
  var fields = useRef({}), timers = useRef({}), tokens = useRef({}), busy = useRef(false), gen = useRef(0), pending = useRef(null);
  var pr = useRef(p), tr = useRef(t);
  pr.current = p; tr.current = t;

  function update(patch) {
    var next = Object.assign({}, sref.current, typeof patch === 'function' ? patch(sref.current) : patch);
    sref.current = next;
    setSt(next);
  }

  function computeErrors(values) {
    var out = {}, extra = pr.current.validate ? pr.current.validate(values) || {} : {};
    Object.keys(fields.current).forEach(function (n) {
      var e = formSync(fields.current[n].rules, values[n], tr.current) || (typeof extra[n] === 'string' ? extra[n] : '');
      if (e) out[n] = e;
    });
    return out;
  }

  function messageOf(s, name, sync) {
    if (s.serverErr[name]) return s.serverErr[name];
    if (sync[name]) return sync[name];
    var a = s.asyncErr[name];
    return a && a.value === s.values[name] ? a.msg : '';
  }

  function hasAsync(name) { var f = fields.current[name]; return !!f && !!f.rules && typeof f.rules.validate === 'function'; }

  function runAsync(name) {
    var f = fields.current[name], s = sref.current, v = s.values[name], all = s.values;
    var tok = (tokens.current[name] = (tokens.current[name] || 0) + 1);
    function done(msg) {
      if (tokens.current[name] === tok && fields.current[name]) {
        update(function (s2) { return { asyncErr: formSet(s2.asyncErr, name, { value: v, msg: msg }), validating: formSet(s2.validating, name, false) }; });
      }
      return msg;
    }
    return Promise.resolve().then(function () { return f.rules.validate(v, all); }).then(
      function (r) { return done(formAsyncMsg(r, tr.current)); },
      function (e) { return done((e && e.message) || tr.current('form.invalid', 'Invalid value')); });
  }

  // Later calls win: every call bumps the token, so slower earlier answers are dropped.
  function schedule(name, now) {
    clearTimeout(timers.current[name]);
    if (!hasAsync(name)) return;
    var s = sref.current;
    tokens.current[name] = (tokens.current[name] || 0) + 1;
    if (formSync(fields.current[name].rules, s.values[name], tr.current)) {
      if (s.validating[name]) update(function (s2) { return { validating: formSet(s2.validating, name, false) }; });
      return;
    }
    if (!s.validating[name]) update(function (s2) { return { validating: formSet(s2.validating, name, true) }; });
    if (now) runAsync(name);
    else timers.current[name] = setTimeout(function () { timers.current[name] = 0; runAsync(name); }, pr.current.validateDelay != null ? pr.current.validateDelay : 300);
  }

  function setValue(name, v, reveal) {
    update(function (s) {
      return {
        values: formSet(s.values, name, v),
        dirty: formSet(s.dirty, name, true),
        serverErr: s.serverErr[name] ? formWithout(s.serverErr, name) : s.serverErr,
        revealed: reveal ? formSet(s.revealed, name, true) : s.revealed
      };
    });
    schedule(name, false);
  }

  function blur(name) {
    update(function (s) {
      return { touched: formSet(s.touched, name, true), revealed: s.dirty[name] ? formSet(s.revealed, name, true) : s.revealed };
    });
    if (timers.current[name]) schedule(name, true);
  }

  function byDom(names) {
    return names.slice().sort(function (a, b) {
      var x = fields.current[a] && fields.current[a].el, y = fields.current[b] && fields.current[b].el;
      if (!x || !y || x === y) return 0;
      return x.compareDocumentPosition(y) & 4 ? -1 : 1;
    });
  }

  function focusField(name) {
    var f = fields.current[name];
    if (!f || !f.el) return;
    var el = f.el.ownerDocument.getElementById(f.id);
    if (!el || !f.el.contains(el)) el = f.el.querySelector(FORM_FOCUSABLE);
    if (el && el.focus) el.focus();
  }

  useEffect(function () {
    var n = pending.current;
    if (!n) return;
    pending.current = null;
    focusField(n);
  });
  useEffect(function () {
    return function () { Object.keys(timers.current).forEach(function (k) { clearTimeout(timers.current[k]); }); };
  }, []);

  function setFieldError(name, msg) {
    update(function (s) { return { serverErr: msg ? formSet(s.serverErr, name, msg) : formWithout(s.serverErr, name) }; });
  }
  function setFormError(msg) { update({ formError: msg || '' }); }

  function reset() {
    Object.keys(timers.current).forEach(function (k) { clearTimeout(timers.current[k]); });
    Object.keys(tokens.current).forEach(function (k) { tokens.current[k]++; });
    gen.current++;
    busy.current = false;
    var next = formFresh(pr.current.initialValues);
    sref.current = next;
    setSt(next);
  }

  var helpers = { setFieldError: setFieldError, setFormError: setFormError, setValue: function (n, v) { setValue(n, v, false); }, reset: reset };

  function finish(r, thrown, mine) {
    if (gen.current !== mine) return;
    busy.current = false;
    var patch = { submitting: false };
    var obj = r && typeof r === 'object' ? r : null;
    var fe = obj && obj.fieldErrors, ge = obj && typeof obj.formError === 'string' ? obj.formError : '';
    if (fe || ge) {
      var known = {}, rest = [];
      Object.keys(fe || {}).forEach(function (n) { if (fields.current[n]) known[n] = fe[n]; else rest.push(fe[n]); });
      patch.serverErr = known;
      patch.formError = ge || rest.join(' ');
      var first = byDom(Object.keys(known))[0];
      if (first) pending.current = first;
    } else if (thrown) {
      patch.formError = tr.current('form.error.generic', 'Could not send the form. Try again.');
    }
    update(patch);
  }

  function send(values, mine) {
    return new Promise(function (resolve) { resolve(pr.current.onSubmit && pr.current.onSubmit(values, helpers)); })
      .then(function (r) { finish(r, false, mine); }, function (e) { finish(e, true, mine); });
  }

  function submit(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (busy.current) return Promise.resolve();
    busy.current = true;
    var g = gen.current, snap = Object.assign({}, sref.current.values);
    Object.keys(timers.current).forEach(function (k) { clearTimeout(timers.current[k]); });
    update(function (s) { return { submitCount: s.submitCount + 1, formError: '', serverErr: {}, submitting: true }; });
    var sync = computeErrors(snap), names = Object.keys(fields.current);
    var jobs = names.filter(function (n) { return !sync[n] && hasAsync(n); }).map(function (n) {
      return runAsync(n).then(function (msg) { return { n: n, msg: msg }; });
    });
    return Promise.all(jobs).then(function (rs) {
      if (gen.current !== g) return;
      var errs = Object.assign({}, sync);
      rs.forEach(function (r) { if (r.msg) errs[r.n] = r.msg; });
      var bad = byDom(Object.keys(errs));
      if (bad.length) {
        busy.current = false;
        pending.current = bad[0];
        update({ submitting: false });
        return;
      }
      return send(snap, g);
    });
  }

  function register(name, entry) {
    fields.current[name] = entry;
    setTick(function (n) { return n + 1; });
    return function () {
      if (fields.current[name] === entry) delete fields.current[name];
      clearTimeout(timers.current[name]);
      setTick(function (n) { return n + 1; });
    };
  }
  function addSlot() {
    setSlots(function (n) { return n + 1; });
    return function () { setSlots(function (n) { return n - 1; }); };
  }

  var sync = computeErrors(st.values), errors = {}, valid = true;
  Object.keys(fields.current).forEach(function (n) {
    var m = messageOf(st, n, sync);
    if (m) valid = false;
    if (m && (st.submitCount > 0 || st.revealed[n] || st.serverErr[n])) errors[n] = m;
  });
  var list = byDom(Object.keys(errors));
  var showList = st.submitCount > 0 && list.length >= 3;
  var showSummary = showList || (!!st.formError && slots === 0);

  var ctx = {
    values: st.values, errors: errors, touched: st.touched, dirty: st.dirty, revealed: st.revealed, validating: st.validating,
    submitting: st.submitting, submitCount: st.submitCount, formError: st.formError, valid: valid,
    setValue: function (n, v) { setValue(n, v, false); }, setTouched: blur,
    setFieldError: setFieldError, setFormError: setFormError, reset: reset, submit: submit, focusField: focusField,
    text: t, register: register, addSlot: addSlot, change: setValue
  };

  var rest = omit(p, ['initialValues', 'validate', 'onSubmit', 'validateDelay', 'children', 'className']);
  return h(FormCtx.Provider, { value: ctx },
    h('form', Object.assign({ noValidate: true }, rest, { className: cx('gds-form', p.className), onSubmit: submit }),
      showSummary && h(Alert, { tone: 'danger', className: 'gds-form-summary', title: showList ? gridFmt(t('form.summary.title', 'Fix {n} errors to continue'), { n: list.length }) : undefined },
        showList && st.formError && slots === 0 && h('p', { className: 'gds-form-summary-msg' }, st.formError),
        showList && h('ul', { className: 'gds-form-summary-list' }, list.map(function (n) {
          var f = fields.current[n];
          return h('li', { key: n }, h('a', {
            className: 'gds-link', href: '#' + f.id,
            onClick: function (e) { e.preventDefault(); focusField(n); }
          }, f.label + ': ' + errors[n]));
        })),
        !showList && st.formError),
      p.children));
}
