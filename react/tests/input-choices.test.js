window.__tests = window.__tests || {};

window.__tests['choices'] = async function () {
  var out = {}, failed = [];
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };
  function is(name, got, want) {
    out[name] = got;
    if (JSON.stringify(got) !== JSON.stringify(want)) failed.push(name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want));
  }
  function setVal(w, el, v) {
    var proto = el.tagName === 'SELECT' ? w.HTMLSelectElement.prototype : w.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new w.Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  }
  function key(w, el, k) {
    var e = new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
    el.dispatchEvent(e);
    return e;
  }
  function keyMod(w, el, k, mods) {
    var e = new w.KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, mods));
    el.dispatchEvent(e);
    return e;
  }
  function mount(w, node) {
    var box = w.document.createElement('div');
    w.document.body.appendChild(box);
    w.ReactDOM.createRoot(box).render(node);
    return box;
  }
  function byLabel(w, text) {
    var ls = Array.prototype.filter.call(w.document.querySelectorAll('label, legend'), function (l) { return l.textContent === text; });
    return ls[0];
  }
  function shown(trig) { return trig.firstChild.textContent; }
  function form(w, box) { return Array.from(new w.FormData(box.querySelector('form')).entries()); }
  var plans = [{ value: 'free', label: 'Free' }, { value: 'pro', label: 'Pro' }, { value: 'team', label: 'Team', disabled: true }, { value: 'biz', label: 'Business' }];

  var w = frame('InputSelect'), d = w.document, G = w.Grid, h = w.React.createElement;
  is('select_preview_open', [!!d.querySelector('[role=listbox]'), d.querySelectorAll('[role=option]').length], [true, 5]);
  var slog = [], sref = w.React.createRef();
  var box = mount(w, h('form', null, h(G.Input.Select, { ref: sref, 'aria-label': 'S', name: 'plan', options: plans, onValueChange: function (v) { slog.push(v); } })));
  await wait();
  var trig = box.querySelector('[role=combobox]');
  is('select_trigger', [trig === sref.current, trig.tagName, trig.getAttribute('aria-expanded'), shown(trig)], [true, 'BUTTON', 'false', 'Select']);
  is('select_hidden_empty', form(w, box), [['plan', '']]);
  key(w, trig, 'ArrowDown'); await wait();
  var lb = box.querySelector('[role=listbox]');
  is('select_opens', [!!lb, trig.getAttribute('aria-expanded'), d.activeElement === lb], [true, 'true', true]);
  key(w, lb, 'ArrowDown'); await wait(); key(w, lb, 'ArrowDown'); await wait();
  key(w, lb, 'Enter'); await wait();
  is('select_keyboard', [slog, form(w, box), shown(trig), d.activeElement === trig, !box.querySelector('[role=listbox]')], [['biz'], [['plan', 'biz']], 'Business', true, true]);
  trig.click(); await wait();
  key(w, box.querySelector('[role=listbox]'), 'Escape'); await wait();
  is('select_escape', [!box.querySelector('[role=listbox]'), d.activeElement === trig], [true, true]);
  trig.click(); await wait();
  box.querySelectorAll('[role=option]')[0].click(); await wait();
  is('select_click', [slog, shown(trig)], [['biz', 'free'], 'Free']);

  var lkLog = [];
  box = mount(w, h('form', null, h(G.Input.Select, { 'aria-label': 'L', name: 'lk', locked: true, defaultValue: 'pro', options: plans, onValueChange: function (v) { lkLog.push(v); } })));
  await wait();
  var lk = box.querySelector('[role=combobox]');
  lk.focus();
  lk.click(); key(w, lk, 'Enter'); key(w, lk, 'ArrowDown'); key(w, lk, ' '); await wait();
  is('select_locked', [d.activeElement === lk, lk.getAttribute('aria-readonly'), !box.querySelector('[role=listbox]'), lkLog, form(w, box), lk.closest('.gds-field').classList.contains('is-locked')], [true, 'true', true, [], [['lk', 'pro']], true]);

  var nlog = [], nref = w.React.createRef();
  box = mount(w, h('form', null, h(G.Input.Select, { ref: nref, native: true, name: 'country', placeholder: 'Pick one', prefix: 'BR', options: plans, onValueChange: function (v) { nlog.push(v); } })));
  await wait();
  var nat = box.querySelector('select');
  is('native_attrs', [nat === nref.current, nat.getAttribute('name'), nat.value, nat.options.length, nat.options[0].disabled, !!box.querySelector('.gds-addon')], [true, 'country', '', 5, true, true]);
  setVal(w, nat, 'pro'); await wait();
  is('native_change', [nlog, nat.value, form(w, box)], [['pro'], 'pro', [['country', 'pro']]]);
  box = mount(w, h('form', null, h(G.Input.Select, { 'aria-label': 'NL', native: true, name: 'nl', locked: true, defaultValue: 'free', options: plans, onValueChange: function (v) { nlog.push(v); } })));
  await wait();
  var nlk = box.querySelector('select');
  nlk.focus();
  var md = new w.MouseEvent('mousedown', { bubbles: true, cancelable: true });
  nlk.dispatchEvent(md);
  var kd = key(w, nlk, 'ArrowDown');
  setVal(w, nlk, 'biz'); await wait();
  is('native_locked', [d.activeElement === nlk, nlk.getAttribute('aria-readonly'), md.defaultPrevented, kd.defaultPrevented, nlk.value, nlog, form(w, box)], [true, 'true', true, true, 'free', ['pro'], [['nl', 'free']]]);

  w = frame('InputCombobox'); d = w.document; G = w.Grid; h = w.React.createElement;
  is('combo_preview', [!!d.querySelector('[role=listbox]'), d.querySelectorAll('[role=option]').length, d.querySelectorAll('.gds-match').length > 0], [true, 4, true]);
  var cities = [{ value: 'sp', label: 'São Paulo' }, { value: 'ssa', label: 'Salvador' }, { value: 'rj', label: 'Rio de Janeiro' }];
  var clog = [], cref = w.React.createRef();
  box = mount(w, h('form', null, h(G.Input.Combobox, { ref: cref, 'aria-label': 'C', name: 'city', options: cities, onValueChange: function (v) { clog.push(v); } })));
  await wait();
  var ci = box.querySelector('input[role=combobox]');
  is('combo_ref', [ci === cref.current, ci.getAttribute('name'), form(w, box)], [true, null, [['city', '']]]);
  setVal(w, ci, 'sao'); await wait();
  is('combo_filter', [box.querySelectorAll('[role=option]').length, box.querySelector('[role=option]').textContent], [1, 'São Paulo']);
  key(w, ci, 'Enter'); await wait();
  is('combo_pick', [clog, ci.value, form(w, box), !box.querySelector('[role=listbox]')], [['sp'], 'São Paulo', [['city', 'sp']], true]);
  key(w, ci, 'ArrowDown'); await wait(); key(w, ci, 'ArrowDown'); await wait();
  key(w, ci, 'Enter'); await wait();
  is('combo_arrows', [clog, ci.value], [['sp', 'ssa'], 'Salvador']);
  setVal(w, ci, ''); await wait();
  is('combo_clear', [clog, form(w, box)], [['sp', 'ssa', null], [['city', '']]]);
  setVal(w, ci, 'zzz'); await wait();
  is('combo_empty', box.querySelector('[role=presentation].gds-empty').textContent, 'No results');
  ci.focus(); ci.blur(); await wait();
  is('combo_blur_restores', ci.value, '');
  var clk = [];
  box = mount(w, h('form', null, h(G.Input.Combobox, { 'aria-label': 'CL', name: 'c', locked: true, defaultValue: 'rj', options: cities, onValueChange: function (v) { clk.push(v); } })));
  await wait();
  var cl = box.querySelector('input[role=combobox]');
  cl.focus(); cl.click(); key(w, cl, 'ArrowDown'); setVal(w, cl, 'sal'); await wait();
  is('combo_locked', [d.activeElement === cl, cl.readOnly, cl.getAttribute('aria-readonly'), cl.value, !box.querySelector('[role=listbox]'), clk, form(w, box)], [true, true, 'true', 'Rio de Janeiro', true, [], [['c', 'rj']]]);

  w = frame('InputMultiSelect'); d = w.document; G = w.Grid; h = w.React.createElement;
  is('multi_preview', [!!d.querySelector('[role=listbox][aria-multiselectable]'), d.querySelectorAll('.gds-tag').length], [true, 6]);
  var teams = [{ value: 'design', label: 'Design' }, { value: 'eng', label: 'Engineering' }, { value: 'fin', label: 'Finance' }];
  var mlog = [], mref = w.React.createRef();
  box = mount(w, h('form', null, h(G.Input.MultiSelect, { ref: mref, 'aria-label': 'M', name: 'team', options: teams, defaultValue: ['design'], onValueChange: function (v) { mlog.push(v); } })));
  await wait();
  var mi = box.querySelector('input[role=combobox]');
  is('multi_start', [mi === mref.current, mi.getAttribute('name'), form(w, box)], [true, null, [['team', 'design']]]);
  setVal(w, mi, 'fin'); await wait();
  key(w, mi, 'Enter'); await wait();
  is('multi_add', [mlog, form(w, box)], [[['design', 'fin']], [['team', 'design'], ['team', 'fin']]]);
  key(w, mi, 'Backspace'); await wait();
  is('multi_backspace', [mlog[1], form(w, box)], [['design'], [['team', 'design']]]);
  box.querySelector('.gds-tag-x').click(); await wait();
  is('multi_remove', [mlog[2], form(w, box), box.querySelectorAll('.gds-tag').length], [[], [], 0]);
  var mk = [];
  box = mount(w, h('form', null, h(G.Input.MultiSelect, { 'aria-label': 'ML', name: 't', locked: true, options: teams, defaultValue: ['eng'], onValueChange: function (v) { mk.push(v); } })));
  await wait();
  var ml = box.querySelector('input[role=combobox]');
  ml.focus(); setVal(w, ml, 'des'); key(w, ml, 'Backspace'); key(w, ml, 'ArrowDown'); await wait();
  is('multi_locked', [d.activeElement === ml, ml.readOnly, ml.getAttribute('aria-readonly'), box.querySelectorAll('.gds-tag-x').length, !box.querySelector('[role=listbox]'), mk, form(w, box)], [true, true, 'true', 0, true, [], [['t', 'eng']]]);

  w = frame('InputCheckbox'); d = w.document; G = w.Grid; h = w.React.createElement;
  var parent = d.querySelector('input[type=checkbox][aria-checked=mixed]');
  is('checkbox_preview_mixed', [!!parent, parent && parent.indeterminate, parent && parent.checked], [true, true, false]);
  var kl = [], kref = w.React.createRef();
  box = mount(w, h('form', null, h(G.Input.Checkbox, { ref: kref, 'aria-label': 'K', name: 'terms', onValueChange: function (v) { kl.push(v); } })));
  await wait();
  var cb = box.querySelector('input');
  is('checkbox_start', [cb === kref.current, cb.checked, cb.indeterminate, cb.getAttribute('aria-checked'), form(w, box)], [true, false, false, null, []]);
  cb.click(); await wait();
  is('checkbox_on', [kl, cb.checked, form(w, box)], [[true], true, [['terms', 'on']]]);
  cb.click(); await wait();
  is('checkbox_off', [kl, cb.checked], [[true, false], false]);
  var nl = [];
  box = mount(w, h('form', null, h(G.Input.Checkbox, { 'aria-label': 'N', defaultValue: null, onValueChange: function (v) { nl.push(v); } })));
  await wait();
  var nu = box.querySelector('input');
  is('checkbox_null', [nu.indeterminate, nu.getAttribute('aria-checked'), nu.checked], [true, 'mixed', false]);
  nu.click(); await wait();
  is('checkbox_null_click', [nl, nu.checked, nu.indeterminate, nu.getAttribute('aria-checked')], [[true], true, false, null]);
  var ctl = [];
  function Ctl() {
    var s = w.React.useState(null);
    return h(G.Input.Checkbox, { 'aria-label': 'CT', value: s[0], onValueChange: function (v) { ctl.push(v); s[1](v); } });
  }
  box = mount(w, h(Ctl));
  await wait();
  var ct = box.querySelector('input');
  is('checkbox_controlled_null', [ct.indeterminate, ct.getAttribute('aria-checked')], [true, 'mixed']);
  ct.click(); await wait(); ct.click(); await wait();
  is('checkbox_controlled_cycle', [ctl, ct.checked, ct.indeterminate], [[true, false], false, false]);
  var ll = [];
  box = mount(w, h('form', null,
    h(G.Input.Checkbox, { 'aria-label': 'LK', name: 'lk', locked: true, defaultValue: true, onValueChange: function (v) { ll.push(v); } }),
    h(G.Input.Checkbox, { 'aria-label': 'LM', locked: true, defaultValue: null, onValueChange: function (v) { ll.push(v); } })));
  await wait();
  var lc = box.querySelectorAll('input');
  lc[0].focus(); lc[0].click(); lc[1].click(); await wait();
  is('checkbox_locked', [ll, lc[0].checked, lc[1].indeterminate, lc[1].getAttribute('aria-checked'), lc[0].getAttribute('aria-readonly'), form(w, box)], [[], true, true, 'mixed', 'true', [['lk', 'on']]]);
  lc[0].focus();
  is('checkbox_locked_focus', d.activeElement === lc[0], true);
  box = mount(w, h('form', null, h(G.Input.Checkbox, { 'aria-label': 'D', name: 'd', disabled: true, defaultValue: true })));
  await wait();
  is('checkbox_disabled', [box.querySelector('input').disabled, form(w, box)], [true, []]);

  var wl = [], wref = w.React.createRef();
  box = mount(w, h('form', null, h(G.Input.Switch, { ref: wref, label: 'Alerts', name: 'alerts', onValueChange: function (v) { wl.push(v); } })));
  await wait();
  var sw = box.querySelector('button[role=switch]');
  is('switch_start', [sw === wref.current, sw.getAttribute('aria-checked'), sw.getAttribute('name'), form(w, box), byLabel(w, 'Alerts').htmlFor === sw.id], [true, 'false', null, [], true]);
  sw.click(); await wait();
  is('switch_on', [wl, sw.getAttribute('aria-checked'), form(w, box)], [[true], 'true', [['alerts', 'on']]]);
  sw.click(); await wait();
  is('switch_off', [wl, form(w, box)], [[true, false], []]);
  var sk = [];
  box = mount(w, h('form', null, h(G.Input.Switch, { 'aria-label': 'SL', name: 'sl', locked: true, defaultValue: true, onValueChange: function (v) { sk.push(v); } })));
  await wait();
  var sl = box.querySelector('button[role=switch]');
  sl.focus(); sl.click(); key(w, sl, 'Enter'); await wait();
  is('switch_locked', [d.activeElement === sl, sl.getAttribute('aria-readonly'), sl.getAttribute('aria-checked'), sk, form(w, box)], [true, 'true', 'true', [], [['sl', 'on']]]);

  w = frame('InputRadio'); d = w.document; G = w.Grid; h = w.React.createElement;
  var rl = [], rref = w.React.createRef();
  var rp = [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta', disabled: true }, { value: 'c', label: 'Gamma' }];
  box = mount(w, h('form', null, h(G.Input.Radio, { ref: rref, label: 'Greek', name: 'g', options: rp, onValueChange: function (v) { rl.push(v); } })));
  await wait();
  var rs = box.querySelectorAll('input[type=radio]'), fs = box.querySelector('fieldset');
  is('radio_start', [rs.length, fs.getAttribute('role'), rs[0] === rref.current, rs[1].disabled, form(w, box), rs[0].name], [3, 'radiogroup', true, true, [], 'g']);
  rs[2].click(); await wait();
  is('radio_pick', [rl, rs[2].checked, form(w, box)], [['c'], true, [['g', 'c']]]);
  rs[0].click(); await wait();
  is('radio_pick_again', [rl, rs[2].checked], [['c', 'a'], false]);
  var rk = [];
  box = mount(w, h('form', null, h(G.Input.Radio, { label: 'Locked greek', name: 'lg', locked: true, defaultValue: 'a', options: rp, onValueChange: function (v) { rk.push(v); } })));
  await wait();
  var lr = box.querySelectorAll('input[type=radio]');
  lr[0].focus(); lr[2].click();
  var rkd = key(w, lr[0], 'ArrowDown'); await wait();
  is('radio_locked', [d.activeElement === lr[0], box.querySelector('fieldset').getAttribute('aria-readonly'), lr[0].checked, lr[2].checked, rk, rkd.defaultPrevented, form(w, box)], [true, 'true', true, false, [], true, [['lg', 'a']]]);
  var rn = mount(w, h(G.Input.Radio, { label: 'None yet', options: rp }));
  await wait();
  is('radio_null', [rn.querySelectorAll('input:checked').length, rn.querySelector('input').checked], [0, false]);

  w = frame('InputChoice'); d = w.document; G = w.Grid; h = w.React.createElement;
  var op = [{ value: 'x', label: 'X', description: 'First' }, { value: 'y', label: 'Y' }, { value: 'z', label: 'Z' }];
  var xl = [], xref = w.React.createRef();
  box = mount(w, h('form', null, h(G.Input.Choice, { ref: xref, label: 'One', name: 'one', options: op, onValueChange: function (v) { xl.push(v); } })));
  await wait();
  var xs = box.querySelectorAll('input');
  is('choice_single', [xs[0].type, xs[0] === xref.current, box.querySelector('fieldset').getAttribute('role'), box.querySelector('.gds-choice-desc').textContent], ['radio', true, 'radiogroup', 'First']);
  xs[1].click(); await wait();
  is('choice_single_pick', [xl, form(w, box)], [['y'], [['one', 'y']]]);
  var ml2 = [];
  box = mount(w, h('form', null, h(G.Input.Choice, { label: 'Many', name: 'many', multiple: true, options: op, defaultValue: ['x'], onValueChange: function (v) { ml2.push(v); } })));
  await wait();
  var ms = box.querySelectorAll('input');
  is('choice_multi_start', [ms[0].type, ms[0].checked, box.querySelector('fieldset').getAttribute('role'), form(w, box)], ['checkbox', true, null, [['many', 'x']]]);
  ms[2].click(); await wait();
  is('choice_multi_add', [ml2, form(w, box)], [[['x', 'z']], [['many', 'x'], ['many', 'z']]]);
  ms[0].click(); await wait();
  is('choice_multi_remove', [ml2[1], form(w, box)], [['z'], [['many', 'z']]]);
  var cx = [];
  box = mount(w, h('form', null,
    h(G.Input.Choice, { label: 'Locked one', name: 'lo', locked: true, defaultValue: 'y', options: op, onValueChange: function (v) { cx.push(v); } }),
    h(G.Input.Choice, { label: 'Locked many', name: 'lm', locked: true, multiple: true, defaultValue: ['x', 'z'], options: op, onValueChange: function (v) { cx.push(v); } })));
  await wait();
  var lcs = box.querySelectorAll('input');
  lcs[0].focus(); lcs[2].click(); lcs[3].click(); lcs[4].click();
  var ckd = key(w, lcs[0], 'ArrowDown'); await wait();
  is('choice_locked', [d.activeElement === lcs[0], cx, ckd.defaultPrevented, lcs[1].checked, lcs[3].checked, lcs[4].checked, lcs[3].getAttribute('aria-readonly'), form(w, box)], [true, [], true, true, true, false, 'true', [['lo', 'y'], ['lm', 'x'], ['lm', 'z']]]);

  w = frame('InputSlider'); d = w.document; G = w.Grid; h = w.React.createElement;
  var vl = [], vref = w.React.createRef();
  box = mount(w, h('form', null, h(G.Input.Slider, { ref: vref, label: 'Level', name: 'level', min: 10, max: 50, step: 5, defaultValue: 20, onValueChange: function (v) { vl.push(v); } })));
  await wait();
  var rg = box.querySelector('input[type=range]');
  is('slider_attrs', [rg === vref.current, rg.min, rg.max, rg.step, rg.value, rg.getAttribute('name'), box.querySelector('output').textContent, form(w, box)], [true, '10', '50', '5', '20', 'level', '20', [['level', '20']]]);
  setVal(w, rg, '35'); await wait();
  is('slider_change', [vl, box.querySelector('output').textContent, form(w, box)], [[35], '35', [['level', '35']]]);
  var vk = [];
  box = mount(w, h('form', null, h(G.Input.Slider, { 'aria-label': 'LS', name: 'ls', locked: true, defaultValue: 30, onValueChange: function (v) { vk.push(v); } })));
  await wait();
  var lg = box.querySelector('input[type=range]');
  lg.focus();
  var gk = key(w, lg, 'ArrowRight');
  var gm = new w.MouseEvent('mousedown', { bubbles: true, cancelable: true });
  lg.dispatchEvent(gm);
  setVal(w, lg, '80'); await wait();
  is('slider_locked', [d.activeElement === lg, lg.getAttribute('aria-readonly'), lg.value, vk, gk.defaultPrevented, gm.defaultPrevented, form(w, box)], [true, 'true', '30', [], true, true, [['ls', '30']]]);
  var fm = mount(w, h(G.Input.Slider, { label: 'Money', defaultValue: 5, format: function (v) { return 'R$ ' + v; } }));
  await wait();
  is('slider_format', fm.querySelector('output').textContent, 'R$ 5');

  var nc = [], nm = [];
  function nprops(tag) { return { onClick: function () { nc.push(tag); }, onMouseDown: function () { nm.push(tag); } }; }
  var chain = mount(w, h('form', null,
    h(G.Input.Switch, { 'aria-label': 'cs', nativeProps: nprops('switch') }),
    h(G.Input.Select, { 'aria-label': 'cl', options: plans, nativeProps: nprops('select') }),
    h(G.Input.Select, { 'aria-label': 'cn', native: true, options: plans, nativeProps: nprops('native') }),
    h(G.Input.Combobox, { 'aria-label': 'cc', options: cities, nativeProps: nprops('combo') }),
    h(G.Input.Slider, { 'aria-label': 'cr', nativeProps: nprops('slider') })));
  await wait();
  chain.querySelector('button[role=switch]').click();
  chain.querySelector('button[role=combobox]').click();
  chain.querySelector('input[role=combobox]').click();
  ['select.gds-native-select', 'input[type=range]'].forEach(function (sel) {
    chain.querySelector(sel).dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
  });
  await wait();
  is('chain_native_handlers', [nc, nm, chain.querySelector('button[role=switch]').getAttribute('aria-checked'), !!chain.querySelector('[role=listbox]')], [['switch', 'select', 'combo'], ['native', 'slider'], 'true', true]);

  var lockedKeys = mount(w, h('form', null,
    h(G.Input.Slider, { 'aria-label': 'k1', locked: true }),
    h(G.Input.Select, { 'aria-label': 'k2', native: true, locked: true, options: plans }),
    h(G.Input.Radio, { label: 'k3', locked: true, options: rp }),
    h(G.Input.Choice, { label: 'k4', locked: true, options: op })));
  await wait();
  var lks = [lockedKeys.querySelector('input[type=range]'), lockedKeys.querySelector('select'), lockedKeys.querySelector('.gds-radios input'), lockedKeys.querySelector('.gds-choices input')];
  var kr = lks.map(function (el) {
    return [
      key(w, el, 'ArrowDown').defaultPrevented, key(w, el, 'Home').defaultPrevented, key(w, el, ' ').defaultPrevented,
      keyMod(w, el, 'c', { ctrlKey: true }).defaultPrevented, keyMod(w, el, 'r', { metaKey: true }).defaultPrevented,
      keyMod(w, el, 'ArrowDown', { altKey: true }).defaultPrevented, key(w, el, 'Tab').defaultPrevented,
      key(w, el, 'Escape').defaultPrevented, key(w, el, 'Enter').defaultPrevented, key(w, el, 'a').defaultPrevented
    ];
  });
  is('locked_keys', kr, [
    [true, true, true, false, false, false, false, false, false, false],
    [true, true, true, false, false, false, false, false, false, true],
    [true, true, true, false, false, false, false, false, false, false],
    [true, true, true, false, false, false, false, false, false, false]
  ]);

  var cw = mount(w, h('form', null,
    h(G.Input.Combobox, { 'aria-label': 'tab', options: cities }),
    h('button', { type: 'button', id: 'after-combo' }, 'after')));
  await wait();
  var tc = cw.querySelector('input[role=combobox]');
  tc.focus(); tc.click(); await wait();
  var openBefore = !!cw.querySelector('[role=listbox]');
  cw.querySelector('#after-combo').focus(); await wait();
  is('combo_tab_closes', [openBefore, !!cw.querySelector('[role=listbox]')], [true, false]);

  var msb = mount(w, h(G.Input.MultiSelect, { 'aria-label': 'X', options: teams, defaultValue: ['design'] }));
  await wait();
  msb.querySelector('.gds-tag-x > span').click(); await wait();
  is('multi_tag_icon_no_open', [!!msb.querySelector('[role=listbox]'), msb.querySelectorAll('.gds-tag').length], [false, 0]);

  var sv = mount(w, h(G.Input.Slider, { 'aria-label': 'F', defaultValue: 5, format: function (v) { return 'R$ ' + v; } }));
  await wait();
  is('slider_valuetext', sv.querySelector('input').getAttribute('aria-valuetext'), 'R$ 5');

  if (failed.length) throw new Error(failed.join(' | '));
  return out;
};
