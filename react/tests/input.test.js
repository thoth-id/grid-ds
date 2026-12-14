window.__tests = window.__tests || {};

window.__tests['input'] = async function () {
  var out = {}, failed = [];
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };
  function is(name, got, want) {
    out[name] = got;
    if (JSON.stringify(got) !== JSON.stringify(want)) failed.push(name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want));
  }
  function setVal(w, el, v) {
    var proto = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new w.InputEvent('input', { bubbles: true, inputType: 'insertText' }));
  }
  function key(w, el, k) { el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); }
  function byLabel(w, text) {
    var ls = Array.prototype.filter.call(w.document.querySelectorAll('label'), function (l) { return l.textContent === text; });
    return ls[0] && w.document.getElementById(ls[0].htmlFor);
  }
  function mount(w, node) {
    var box = w.document.createElement('div');
    w.document.body.appendChild(box);
    w.ReactDOM.createRoot(box).render(node);
    return box;
  }

  var w = frame('Input'), d = w.document, G = w.Grid, h = w.React.createElement;

  var project = byLabel(w, 'Project name');
  setVal(w, project, 'Q5 report'); await wait();
  is('typed', project.value, 'Q5 report');

  var log = [];
  var box = mount(w, h(G.Input, { 'aria-label': 'Shape', onValueChange: function (v) { log.push(['value', v]); }, onChange: function (e) { log.push(['change', e.target.value]); } }));
  await wait();
  var shape = box.querySelector('input');
  setVal(w, shape, 'ab'); await wait();
  is('shapes', log, [['change', 'ab'], ['value', 'ab']]);

  var locked = byLabel(w, 'Locked');
  locked.focus();
  is('locked_focus', d.activeElement === locked, true);
  is('locked_attrs', [locked.readOnly, locked.getAttribute('aria-readonly'), locked.closest('.gds-field').classList.contains('is-locked')], [true, 'true', true]);
  setVal(w, locked, 'changed'); await wait();
  is('locked_ignores_typing', locked.value, 'grid.app/p/42');
  locked.setSelectionRange(0, 4);
  is('locked_selectable', locked.selectionEnd - locked.selectionStart, 4);

  var off = byLabel(w, 'Disabled');
  off.focus();
  is('disabled', [off.disabled, d.activeElement === off], [true, false]);

  var req = byLabel(w, 'Required');
  is('required', [req.required, req.getAttribute('aria-required')], [true, null]);

  var pw = byLabel(w, 'Password'), eye = pw.closest('.gds-affix').querySelector('button');
  is('password_start', [pw.type, eye.getAttribute('aria-label'), eye.getAttribute('aria-pressed')], ['password', 'Show password', 'false']);
  eye.click(); await wait();
  is('password_shown', [pw.type, eye.getAttribute('aria-label'), eye.getAttribute('aria-pressed')], ['text', 'Show password', 'true']);
  eye.click(); await wait();
  is('password_hidden', pw.type, 'password');

  var search = byLabel(w, 'Search'), clear = search.closest('.gds-affix').querySelector('button');
  is('search_attrs', [search.type, clear.getAttribute('aria-label'), !!search.closest('.gds-affix').querySelector('.gds-addon .gds-icon, .gds-addon [class*=icon]')], ['search', 'Clear search', true]);
  clear.click(); await wait();
  is('search_cleared', [search.value, d.activeElement === search, !search.closest('.gds-affix').querySelector('button')], ['', true, true]);
  setVal(w, search, 'abc'); await wait();
  key(w, search, 'Escape'); await wait();
  is('search_escape', search.value, '');

  var esc = [];
  box = mount(w, h('div', { onKeyDown: function (e) { esc.push(e.key); } }, h(G.Input.Search, { 'aria-label': 'Esc', defaultValue: 'abc' })));
  await wait();
  var escIn = box.querySelector('input');
  key(w, escIn, 'Escape'); await wait();
  is('search_escape_stops', [escIn.value, esc], ['', []]);
  key(w, escIn, 'Escape'); await wait();
  is('search_escape_empty_bubbles', esc, ['Escape']);

  var email = byLabel(w, 'Email');
  is('email_attrs', [email.type, email.getAttribute('inputmode'), email.autocomplete], ['email', 'email', 'email']);
  email.focus(); email.blur(); await wait();
  var msg = d.getElementById(email.getAttribute('aria-describedby'));
  is('email_invalid', [email.getAttribute('aria-invalid'), msg && msg.textContent], ['true', 'Enter a valid email address.']);
  setVal(w, email, 'ana@acme.com.br'); await wait();
  is('email_valid', email.getAttribute('aria-invalid'), null);

  box = mount(w, h(G.Input.Email, { 'aria-label': 'LE', defaultValue: 'nope', locked: true }));
  await wait();
  var le = box.querySelector('input');
  le.focus(); le.blur(); await wait();
  is('email_locked_no_error', le.getAttribute('aria-invalid'), null);

  var url = byLabel(w, 'Website');
  url.focus(); url.blur(); await wait();
  is('url_invalid', [url.type, url.getAttribute('inputmode'), url.getAttribute('aria-invalid')], ['url', 'url', 'true']);

  var tel = byLabel(w, 'Phone');
  is('tel_display', [tel.value, tel.type, tel.getAttribute('inputmode')], ['(11) 91234-5678', 'tel', 'tel']);
  var tlog = [];
  box = mount(w, h(G.Input.Tel, { 'aria-label': 'Tel', onValueChange: function (r) { tlog.push(r); } }));
  await wait();
  var tel2 = box.querySelector('input');
  setVal(w, tel2, '11987654321'); await wait();
  is('tel_raw', [tel2.value, tlog[tlog.length - 1]], ['(11) 98765-4321', '11987654321']);

  var notes = byLabel(w, 'Notes');
  setVal(w, notes, 'line one\nline two'); await wait();
  is('textarea', [notes.tagName, notes.rows, notes.value], ['TEXTAREA', 4, 'line one\nline two']);

  var h1 = function (label) { return byLabel(w, label).getBoundingClientRect().height; };
  var hs = [h1('Small'), h1('Medium'), h1('Large')];
  is('sizes', [hs[0] < hs[1], hs[1] < hs[2], byLabel(w, 'Small').closest('.gds-field').classList.contains('gds-size-sm')], [true, true, true]);

  var ref = w.React.createRef(), tref = w.React.createRef(), cref = [];
  box = mount(w, h('div', null,
    h(G.Input, { ref: ref, 'aria-label': 'R', className: 'outer', style: { width: 123 }, 'data-testid': 'tid', nativeProps: { inputMode: 'numeric', title: 'tip', pattern: '[0-9]*', 'data-extra': 'yes', onPaste: function () { cref.push('paste'); } } }),
    h(G.Input.TextArea, { ref: tref, 'aria-label': 'T' })));
  await wait();
  var r = box.querySelector('input');
  is('ref', [ref.current === r, ref.current.tagName, tref.current.tagName], [true, 'INPUT', 'TEXTAREA']);
  is('native_props', [r.getAttribute('inputmode'), r.title, r.getAttribute('pattern'), r.getAttribute('data-extra'), r.getAttribute('data-testid')], ['numeric', 'tip', '[0-9]*', 'yes', 'tid']);
  r.dispatchEvent(new w.Event('paste', { bubbles: true }));
  is('native_handler', cref, ['paste']);
  var wrap = r.closest('.gds-field');
  is('wrapper', [wrap.classList.contains('outer'), wrap.style.width, r.classList.contains('outer')], [true, '123px', false]);

  box = mount(w, h('div', null,
    h(G.Input, { 'aria-label': 'D1', hint: 'Help', nativeProps: { 'aria-describedby': 'ext1 ext2' } }),
    h(G.Input, { 'aria-label': 'D2', nativeProps: { 'aria-describedby': 'ext1' } }),
    h(G.Input, { 'aria-label': 'D3', error: 'Bad', hint: 'Help' })));
  await wait();
  var dd = box.querySelectorAll('input'), d1 = dd[0].getAttribute('aria-describedby').split(' ');
  is('describedby_merge', [d1.length, d1.indexOf('ext1') === 0, d1.indexOf('ext2') === 1, !!d.getElementById(d1[2]), new Set(d1).size === d1.length], [3, true, true, true, true]);
  is('describedby_native_only', dd[1].getAttribute('aria-describedby'), 'ext1');
  is('describedby_own_only', !!d.getElementById(dd[2].getAttribute('aria-describedby')), true);

  w = frame('InputNumber'); d = w.document; G = w.Grid; h = w.React.createElement;
  var qty = byLabel(w, 'Quantity'), btns = qty.closest('.gds-num').querySelectorAll('button');
  is('number_start', [qty.value, qty.getAttribute('role')], ['3', 'spinbutton']);
  btns[0].click(); await wait(); btns[0].click(); await wait(); btns[0].click(); await wait();
  is('number_min', [qty.value, btns[0].getAttribute('aria-disabled')], ['1', 'true']);
  btns[1].click(); await wait();
  is('number_plus', qty.value, '2');
  qty.focus(); setVal(w, qty, '500'); qty.blur(); await wait();
  is('number_max', qty.value, '99');
  var nlog = [];
  box = mount(w, h(G.Input.Number, { 'aria-label': 'N', name: 'qty', defaultValue: 3, onValueChange: function (v) { nlog.push(v); } }));
  await wait();
  var n = box.querySelector('input[role=spinbutton]');
  key(w, n, 'ArrowUp'); await wait();
  setVal(w, n, ''); await wait();
  is('number_shapes', nlog, [4, null]);
  key(w, n, 'ArrowUp'); await wait();
  var hid = box.querySelector('input[type=hidden][name=qty]');
  is('number_hidden', [hid && hid.value, n.getAttribute('name')], ['1', null]);
  var seats = byLabel(w, 'Seats'), sb = seats.closest('.gds-num').querySelectorAll('button');
  seats.focus();
  sb[1].click(); key(w, seats, 'ArrowUp'); setVal(w, seats, '40'); await wait();
  is('number_locked', [seats.value, d.activeElement === seats, seats.readOnly], ['12', true, true]);
  function ptr(el, type) { el.dispatchEvent(new w.PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerId: 1, pointerType: 'mouse' })); }
  var kb = mount(w, h(G.Input.Number, { 'aria-label': 'KB', defaultValue: 5, min: 0, max: 100 }));
  await wait();
  var kn = kb.querySelector('input'), kbtns = kb.querySelectorAll('button');
  kn.focus();
  key(w, kn, 'PageUp'); await wait();
  is('number_pageup', kn.value, '15');
  key(w, kn, 'End'); await wait();
  is('number_end', kn.value, '100');
  key(w, kn, 'Home'); await wait();
  is('number_home', kn.value, '0');
  ptr(kbtns[1], 'pointerdown'); await wait(900); ptr(kbtns[1], 'pointerup');
  is('number_hold', Number(kn.value) > 3, true);
  is('number_aria', [kn.getAttribute('aria-valuemin'), kn.getAttribute('aria-valuemax')], ['0', '100']);
  var price = byLabel(w, 'Unit price');
  is('number_ptbr', price.value, '1.234,50');
  price.focus(); setVal(w, price, '9876,5'); price.blur(); await wait();
  is('number_ptbr_blur', price.value, '9.876,50');
  price.focus(); key(w, price, 'ArrowUp'); await wait();
  is('number_ptbr_up', [price.value, price.getAttribute('aria-valuenow')], ['9.877,00', '9877']);

  w = frame('InputOTP'); d = w.document; G = w.Grid; h = w.React.createElement;
  var olog = [], done = [];
  box = mount(w, h(G.Input.OTP, { label: 'Code', length: 6, name: 'code', onValueChange: function (v) { olog.push(v); }, onComplete: function (v) { done.push(v); } }));
  await wait();
  var cells = box.querySelectorAll('.gds-otp-cell');
  setVal(w, cells[0], '123456'); await wait();
  is('otp_paste', [Array.prototype.map.call(cells, function (c) { return c.value; }).join(''), olog[olog.length - 1], done], ['123456', '123456', ['123456']]);
  var otpLabel = box.querySelector('label');
  is('otp_group_labels', [box.querySelector('.gds-otp').getAttribute('aria-labelledby') === otpLabel.id, otpLabel.textContent], [true, 'Code']);
  setVal(w, cells[2], ''); await wait();
  is('otp_cut', [Array.prototype.map.call(cells, function (c) { return c.value; }).join(''), olog[olog.length - 1]], ['12456', '12456']);
  is('otp_hidden', box.querySelector('input[type=hidden][name=code]').value, '12456');
  var oref = w.React.createRef();
  box = mount(w, h(G.Input.OTP, { ref: oref, length: 4, defaultValue: '12', locked: true }));
  await wait();
  var lc = box.querySelectorAll('.gds-otp-cell');
  is('otp_ref', oref.current === lc[0], true);
  lc[2].focus(); key(w, lc[1], 'Backspace'); setVal(w, lc[2], '9'); await wait();
  is('otp_locked', [Array.prototype.map.call(lc, function (c) { return c.value; }).join(''), lc[2].readOnly], ['12', true]);
  is('otp_preview_default', d.querySelector('.gds-otp-cell').value, '4');

  w = frame('InputMask'); d = w.document; G = w.Grid; h = w.React.createElement;
  var date = byLabel(w, 'Data de nascimento');
  setVal(w, date, '12345678'); await wait();
  is('mask_typed', date.value, '12/34/5678');
  var hint = d.getElementById(date.getAttribute('aria-describedby'));
  is('mask_raw_hint', hint.textContent, 'Raw value: 12345678');
  var mlog = [];
  box = mount(w, h(G.Input.Mask, { 'aria-label': 'Doc', mask: 'cpf', onValueChange: function (rw) { mlog.push(rw); } }));
  await wait();
  var doc = box.querySelector('input');
  setVal(w, doc, '12345678909'); await wait();
  is('mask_preset', [doc.value, doc.placeholder, mlog[mlog.length - 1]], ['123.456.789-09', '000.000.000-00', '12345678909']);
  box = mount(w, h('div', null, h(G.Input.Mask, { 'aria-label': 'Named', mask: 'cpf', name: 'cpf', defaultValue: '12345678909' }), h(G.Input.Tel, { 'aria-label': 'NamedTel', name: 'tel', defaultValue: '11912345678' })));
  await wait();
  is('mask_hidden', [box.querySelector('input[type=hidden][name=cpf]').value, box.querySelector('input[type=hidden][name=tel]').value, box.querySelectorAll('input[name]:not([type=hidden])').length], ['12345678909', '11912345678', 0]);
  var mref = w.React.createRef();
  box = mount(w, h(G.Input.Mask, { ref: mref, 'aria-label': 'M', mask: '00-00' }));
  await wait();
  is('mask_ref', mref.current === box.querySelector('input'), true);
  var lk = byLabel(w, 'Documento');
  setVal(w, lk, '00000000000'); await wait();
  is('mask_locked', [lk.value, lk.readOnly], ['123.456.789-09', true]);

  if (failed.length) throw new Error(failed.join(' | '));
  return out;
};
