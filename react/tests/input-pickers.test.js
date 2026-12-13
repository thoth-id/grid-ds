window.__tests = window.__tests || {};

window.__tests['input_pickers'] = async function () {
  var out = {}, failed = [];
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };
  function is(name, got, want) {
    out[name] = got;
    if (JSON.stringify(got) !== JSON.stringify(want)) failed.push(name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want));
  }
  function key(w, el, k, extra) { el.dispatchEvent(new w.KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, extra))); }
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
  function txt(el) { var s = el.querySelector('.gds-value, .gds-placeholder, .gds-color-val'); return s ? s.textContent : el.textContent; }
  function pop(w) { return w.document.querySelector('.gds-pop'); }
  function hidden(box) {
    return Array.prototype.map.call(box.querySelectorAll('input[type=hidden]'), function (i) { return [i.name, i.value]; });
  }
  function isFile(x) { return Object.prototype.toString.call(x) === '[object File]'; }
  function file(name, size, type) { return new File([new ArrayBuffer(size)], name, { type: type || 'application/pdf' }); }
  function choose(w, input, files) {
    var dt = new w.DataTransfer();
    files.forEach(function (f) { dt.items.add(f); });
    input.files = dt.files;
    input.dispatchEvent(new w.Event('change', { bubbles: true }));
  }

  var w = frame('InputDate'), d = w.document, G = w.Grid, h = w.React.createElement;

  var due = byLabel(w, 'Due date');
  is('date_open', [due.getAttribute('aria-expanded'), !!d.getElementById(due.getAttribute('aria-controls'))], ['true', true]);
  var pick = d.querySelector('.gds-day[aria-label*="December 20"]');
  pick.click(); await wait();
  is('date_pick', [txt(due), !!pop(w), d.activeElement === due], ['Dec 20, 2026', false, true]);
  is('date_hidden', hidden(due.closest('.gds-field')), [['due', '2026-12-20']]);

  var log = [], ref = w.React.createRef();
  var box = mount(w, h(G.Input.Date, { ref: ref, 'aria-label': 'D', name: 'when', defaultValue: '2026-06-10', min: '2026-06-05', max: '2026-06-20', onValueChange: function (v) { log.push(v); } }));
  await wait();
  var dt = box.querySelector('button[role=combobox]');
  is('date_ref', [ref.current === dt, dt.tagName], [true, 'BUTTON']);
  key(w, dt, 'ArrowDown'); await wait();
  is('date_arrow_opens', [!!pop(w), d.activeElement && d.activeElement.className.indexOf('gds-day') >= 0], [true, true]);
  key(w, d.activeElement, 'ArrowRight'); await wait(); key(w, d.activeElement, 'ArrowDown'); await wait();
  d.activeElement.click(); await wait();
  is('date_keyboard_pick', [log, txt(dt)], [['2026-06-18'], 'Jun 18, 2026']);
  var blocked = null;
  dt.click(); await wait();
  blocked = d.querySelector('.gds-day[aria-label*="June 30"]');
  is('date_max_blocks', blocked && blocked.disabled, true);
  key(w, d.activeElement, 'Escape'); await wait();
  is('date_escape', [!!pop(w), d.activeElement === dt], [false, true]);
  key(w, dt, 'Delete'); await wait();
  is('date_clear_key', [log[log.length - 1], txt(dt), hidden(box)], [null, 'Pick a date', [['when', '']]]);
  var clog2 = [];
  var cbox = mount(w, h(G.Input.Date, { 'aria-label': 'Cl', defaultValue: '2026-06-10', onValueChange: function (v) { clog2.push(v); } }));
  await wait();
  cbox.querySelector('.gds-affix button:not([role=combobox])').click(); await wait();
  is('date_clear_button', [clog2, cbox.querySelector('.gds-placeholder') !== null, !cbox.querySelector('.gds-affix button:not([role=combobox])'), d.activeElement === cbox.querySelector('button[role=combobox]')], [[null], true, true, true]);

  var signed = byLabel(w, 'Signed on');
  signed.focus();
  is('date_locked_attrs', [d.activeElement === signed, signed.getAttribute('aria-readonly'), signed.disabled, signed.closest('.gds-field').classList.contains('is-locked')], [true, 'true', false, true]);
  signed.click(); key(w, signed, 'ArrowDown'); key(w, signed, 'Delete'); await wait();
  is('date_locked_closed', [signed.getAttribute('aria-expanded'), txt(signed), hidden(signed.closest('.gds-field'))], ['false', 'Nov 03, 2026', [['signed', '2026-11-03']]]);
  var off = byLabel(w, 'Archived on');
  is('date_disabled', [off.disabled, off.getAttribute('aria-readonly')], [true, null]);

  var cl = [];
  box = mount(w, h(G.Input.Date, { 'aria-label': 'Ctl', value: '2026-06-10', onValueChange: function (v) { cl.push(v); } }));
  await wait();
  var ctl = box.querySelector('button[role=combobox]');
  ctl.click(); await wait();
  d.querySelector('.gds-day[aria-label*="June 12"]').click(); await wait();
  is('date_controlled', [cl, txt(ctl)], [['2026-06-12'], 'Jun 10, 2026']);

  w = frame('InputDateRange'); d = w.document; G = w.Grid; h = w.React.createElement;
  var rp = byLabel(w, 'Reporting period');
  is('range_open', [rp.getAttribute('aria-expanded'), txt(rp)], ['true', 'Dec 02, 2026 to Dec 09, 2026']);
  is('range_hidden', hidden(rp.closest('.gds-field')), [['period.start', '2026-12-02'], ['period.end', '2026-12-09']]);
  var rlog = [], rref = w.React.createRef();
  box = mount(w, h(G.Input.DateRange, { ref: rref, 'aria-label': 'R', defaultValue: { start: '2026-06-01', end: '2026-06-02' }, onValueChange: function (v) { rlog.push(v); } }));
  await wait();
  var rt = box.querySelector('button[role=combobox]');
  is('range_ref', rref.current === rt, true);
  rt.click(); await wait();
  var popRange = Array.prototype.slice.call(d.querySelectorAll('.gds-pop')).pop();
  var dayBtn = function (n) { return Array.prototype.filter.call(popRange.querySelector('.gds-drp-month').querySelectorAll('.gds-day:not(.is-out)'), function (b) { return b.textContent === String(n); })[0]; };
  dayBtn(20).click(); await wait();
  dayBtn(10).click(); await wait();
  is('range_shape', [rlog, !!d.querySelector('.gds-pop') && Array.prototype.slice.call(d.querySelectorAll('.gds-pop')).indexOf(popRange) >= 0], [[{ start: '2026-06-10', end: '2026-06-20' }], false]);
  rt.click(); await wait();
  Array.prototype.slice.call(d.querySelectorAll('.gds-pop')).pop().querySelector('.gds-drp-preset').click(); await wait();
  is('range_preset', [rlog[1].start === rlog[1].end, rlog.length], [true, 2]);
  rt.focus(); key(w, rt, 'Backspace'); await wait();
  is('range_clear', [rlog[2], hidden(box)], [null, []]);
  var rn = mount(w, h(G.Input.DateRange, { 'aria-label': 'Named', name: 'span' }));
  await wait();
  is('range_hidden_empty', hidden(rn), [['span.start', ''], ['span.end', '']]);
  var rl = mount(w, h(G.Input.DateRange, { 'aria-label': 'Locked', locked: true, defaultValue: { start: '2026-06-01', end: '2026-06-07' }, name: 'lk' }));
  await wait();
  var lt = rl.querySelector('button[role=combobox]');
  lt.click(); key(w, lt, 'ArrowDown'); await wait();
  is('range_locked', [lt.getAttribute('aria-expanded'), lt.getAttribute('aria-readonly'), hidden(rl)], ['false', 'true', [['lk.start', '2026-06-01'], ['lk.end', '2026-06-07']]]);

  w = frame('InputTime'); d = w.document; G = w.Grid; h = w.React.createElement;
  var st = byLabel(w, 'Start time');
  var open = d.querySelector('.gds-time');
  var enabled = function (col) { return Array.prototype.filter.call(col.querySelectorAll('.gds-time-opt'), function (b) { return !b.disabled; }).map(function (b) { return b.textContent; }); };
  var cols = open.querySelectorAll('.gds-time-col');
  is('time_range', [enabled(cols[0])[0], enabled(cols[0]).pop(), txt(st)], ['08', '18', '14:30']);
  is('time_hidden', hidden(st.closest('.gds-field')), [['start', '14:30']]);
  var tlog = [], tref = w.React.createRef();
  box = mount(w, h(G.Input.Time, { ref: tref, 'aria-label': 'T', name: 'at', step: 30, onValueChange: function (v) { tlog.push(v); } }));
  await wait();
  var tt = box.querySelector('button[role=combobox]');
  is('time_ref', [tref.current === tt, txt(tt)], [true, '--:--']);
  key(w, tt, 'ArrowDown'); await wait();
  var tp = Array.prototype.slice.call(d.querySelectorAll('.gds-time')).pop();
  is('time_focus', [tp.contains(d.activeElement), d.activeElement.textContent], [true, '00']);
  key(w, d.activeElement, 'ArrowDown'); await wait();
  d.activeElement.click(); await wait();
  is('time_hour', [tlog, !!tp.isConnected], [['01:00'], true]);
  var mins = tp.querySelectorAll('.gds-time-col')[1].querySelectorAll('.gds-time-opt');
  is('time_step', mins.length, 2);
  mins[1].click(); await wait();
  is('time_minute', [tlog, txt(tt), hidden(box), d.activeElement === tt], [['01:00', '01:30'], '01:30', [['at', '01:30']], true]);
  key(w, tt, 'Delete'); await wait();
  is('time_clear', [tlog[2], txt(tt), hidden(box)], [null, '--:--', [['at', '']]]);
  var tl = byLabel(w, 'Opens at');
  tl.click(); key(w, tl, 'ArrowDown'); await wait();
  is('time_locked', [tl.getAttribute('aria-expanded'), tl.getAttribute('aria-readonly'), txt(tl), hidden(tl.closest('.gds-field'))], ['false', 'true', '09:00', [['opens', '09:00']]]);

  w = frame('InputColor'); d = w.document; G = w.Grid; h = w.React.createElement;
  var lc = byLabel(w, 'Label colour');
  is('color_open', [lc.getAttribute('aria-expanded'), txt(lc), hidden(lc.closest('.gds-field'))], ['true', '#1f5fbf', [['colour', '#1f5fbf']]]);
  var clog = [], cref = w.React.createRef();
  box = mount(w, h(G.Input.Color, { ref: cref, 'aria-label': 'C', name: 'tint', defaultValue: '#111111', onValueChange: function (v) { clog.push(v); } }));
  await wait();
  var ct = box.querySelector('button[role=combobox]');
  is('color_ref', cref.current === ct, true);
  key(w, ct, 'ArrowDown'); await wait();
  var cp = Array.prototype.slice.call(d.querySelectorAll('.gds-color')).pop();
  cp.querySelectorAll('.gds-color-preset')[2].click(); await wait();
  is('color_preset', [clog, txt(ct), hidden(box)], [['#c62828'], '#c62828', [['tint', '#c62828']]]);
  var hex = cp.querySelector('input'), setter = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set;
  setter.call(hex, '1f5fbf'); hex.dispatchEvent(new w.InputEvent('input', { bubbles: true })); await wait();
  is('color_hex', [clog[clog.length - 1], hidden(box)], [['#1f5fbf'][0], [['tint', '#1f5fbf']]]);
  var area = cp.querySelector('.gds-color-area');
  key(w, area, 'ArrowLeft'); await wait();
  is('color_area_key', clog.length, 3);
  key(w, area, 'Escape'); await wait();
  is('color_escape', [!!cp.isConnected, d.activeElement === ct], [false, true]);
  var kl = byLabel(w, 'Brand colour');
  kl.click(); key(w, kl, 'ArrowDown'); await wait();
  is('color_locked', [kl.getAttribute('aria-expanded'), kl.getAttribute('aria-readonly'), txt(kl)], ['false', 'true', '#6b3fa0']);

  w = frame('InputFile'); d = w.document; G = w.Grid; h = w.React.createElement;
  var fl = [], fref = w.React.createRef(), vref = w.React.createRef(), nclicks = [];
  box = mount(w, h(G.Input.File, { ref: fref, label: 'One', name: 'single', accept: ['.pdf'], maxSize: 1000, onValueChange: function (v) { fl.push(v); } }));
  await wait();
  var fin = box.querySelector('input[type=file]');
  var fbtn = box.querySelector('.gds-drop-browse');
  is('file_ref', [fref.current === fbtn, fbtn.tagName, fin.name, fin.multiple, fin.accept], [true, 'BUTTON', 'single', false, '.pdf']);
  var a = file('a.pdf', 100), b = file('b.pdf', 200);
  choose(w, fin, [a]); await wait();
  is('file_single_shape', [fl.length, isFile(fl[0]), Array.isArray(fl[0]), fl[0] && fl[0].name], [1, true, false, 'a.pdf']);
  choose(w, fin, [b]); await wait();
  is('file_single_replaces', [fl.length, fl[1].name, box.querySelectorAll('.gds-file').length, fin.files.length, fin.files[0] && fin.files[0].name], [2, 'b.pdf', 1, 1, 'b.pdf']);
  choose(w, fin, [file('big.pdf', 5000), file('x.png', 10, 'image/png')]); await wait();
  var msgs = Array.prototype.map.call(box.querySelectorAll('.gds-file-rejected p'), function (p) { return p.textContent; });
  is('file_rejects', [fl.length, msgs], [2, ['big.pdf: larger than 1000 B', 'x.png: file type not accepted']]);
  is('file_input_kept', [fin.files.length, fin.files[0] && fin.files[0].name], [1, 'b.pdf']);
  box.querySelector('.gds-file button').click(); await wait();
  is('file_single_clear', [fl[2], fin.files.length], [null, 0]);

  var ac = [], abox = mount(w, h('div', null,
    h(G.Input.File, { label: 'Vec', accept: ['.SVG', ' .pdf '], onValueChange: function (v) { ac.push(v); } }),
    h(G.Input.File, { label: 'Img', accept: ['image/*'] }),
    h(G.Input.File, { label: 'Any', accept: '*' })));
  await wait();
  var ains = abox.querySelectorAll('input[type=file]');
  is('file_accept_attr', [ains[0].accept, ains[1].accept, ains[2].accept], ['.svg,.pdf', 'image/*', '']);
  function dropFiles(zone, files) {
    var ev = new w.Event('drop', { bubbles: true, cancelable: true });
    ev.dataTransfer = { types: ['Files'], files: files };
    zone.dispatchEvent(ev);
  }
  var azones = abox.querySelectorAll('.gds-drop');
  dropFiles(azones[0], [file('Logo.SVG', 5, 'image/svg+xml'), file('a.png', 5, 'image/png')]); await wait();
  is('file_accept_drop_ext', [ac.length, ac[0] && ac[0].name, abox.querySelector('.gds-file-rejected').textContent], [1, 'Logo.SVG', 'a.png: file type not accepted']);
  dropFiles(azones[1], [file('x.txt', 5, 'text/plain')]); await wait();
  is('file_accept_drop_mime_rejected', [azones[1].parentNode.querySelectorAll('.gds-file').length, azones[1].parentNode.querySelector('.gds-file-rejected').textContent], [0, 'x.txt: file type not accepted']);
  dropFiles(azones[1], [file('x.webp', 5, 'image/webp')]); await wait();
  is('file_accept_drop_mime', azones[1].parentNode.querySelector('.gds-file-name').textContent, 'x.webp');
  dropFiles(azones[2], [file('x.bin', 5, '')]); await wait();
  is('file_accept_any', azones[2].parentNode.querySelector('.gds-file-name').textContent, 'x.bin');

  var ml = [], mref = w.React.createRef();
  var mbox = mount(w, h(G.Input.File, { ref: mref, label: 'Many', name: 'many', multiple: true, maxFiles: 2, onValueChange: function (v) { ml.push(v); } }));
  await wait();
  var min = mbox.querySelector('input[type=file]');
  is('file_multi_attrs', [min.multiple, mref.current === mbox.querySelector('.gds-drop-browse')], [true, true]);
  choose(w, min, [a, b]); await wait();
  is('file_multi_shape', [ml.length, Array.isArray(ml[0]), ml[0].map(function (f) { return f.name; }), min.files.length], [1, true, ['a.pdf', 'b.pdf'], 2]);
  choose(w, min, [file('c.pdf', 5)]); await wait();
  is('file_multi_limit', [ml.length, mbox.querySelector('.gds-file-rejected').textContent], [1, 'c.pdf: limit of 2 files reached']);
  mbox.querySelectorAll('.gds-file button')[0].click(); await wait();
  is('file_multi_remove', [ml[1].map(function (f) { return f.name; }), min.files.length], [['b.pdf'], 1]);
  mbox.querySelector('.gds-file button').click(); await wait();
  is('file_multi_empty', [ml[2], min.files.length], [[], 0]);

  var form = d.createElement('form');
  d.body.appendChild(form);
  var fbox = d.createElement('div');
  form.appendChild(fbox);
  w.ReactDOM.createRoot(fbox).render(h(G.Input.File, { label: 'Doc', name: 'doc', locked: true, defaultValue: a }));
  await wait();
  var fd = new w.FormData(form), sent = fd.get('doc');
  is('file_form_locked', [isFile(sent), sent && sent.name], [true, 'a.pdf']);
  var lb = fbox.querySelector('.gds-drop-browse');
  lb.focus();
  is('file_locked_attrs', [d.activeElement === lb, lb.getAttribute('aria-disabled'), fbox.querySelector('.gds-field').classList.contains('is-locked'), fbox.querySelectorAll('.gds-file button').length], [true, 'true', true, 0]);
  var lin = fbox.querySelector('input[type=file]');
  choose(w, lin, [b]); await wait();
  is('file_locked_ignores', [lin.files.length, lin.files[0].name, fbox.querySelector('.gds-file-name').textContent], [1, 'a.pdf', 'a.pdf']);
  var off2 = d.createElement('div');
  form.appendChild(off2);
  w.ReactDOM.createRoot(off2).render(h(G.Input.File, { label: 'Off', name: 'off', disabled: true, defaultValue: a }));
  await wait();
  is('file_disabled_not_sent', [new w.FormData(form).has('off'), off2.querySelector('.gds-drop-browse').disabled], [false, true]);

  var rq = mount(w, h(G.Input.File, { label: 'Req', required: true, nativeProps: { onClick: function () { nclicks.push('file'); } } }));
  await wait();
  var rqb = rq.querySelector('.gds-drop-browse');
  rqb.click(); await wait();
  is('file_required_button', [rqb.hasAttribute('required'), rqb.getAttribute('aria-required'), nclicks], [false, 'true', ['file']]);
  var vb = mount(w, h(G.Input.File, { 'aria-label': 'V', variant: 'button', ref: vref, onFocus: function () {} }));
  await wait();
  is('file_variant_ref', [vref.current === vb.querySelector('button.gds-btn'), vb.querySelector('button.gds-btn').tagName], [true, 'BUTTON']);

  function drag(type, el, files) {
    var ev = new w.Event(type, { bubbles: true, cancelable: true });
    ev.dataTransfer = { types: files ? ['Files'] : ['text/plain'], dropEffect: 'copy', files: [] };
    el.dispatchEvent(ev);
    return ev;
  }
  var dz = mount(w, h('div', null, h(G.Input.File, { label: 'Free' }), h(G.Input.File, { label: 'Lk', locked: true }), h(G.Input.File, { label: 'Off', disabled: true })));
  await wait();
  var zones = dz.querySelectorAll('.gds-drop'), zr = [];
  [0, 1, 2].forEach(function (i) {
    var en = drag('dragenter', zones[i], true), ov = drag('dragover', zones[i], true), dr = drag('drop', zones[i], true);
    zr.push([en.defaultPrevented, ov.defaultPrevented, ov.dataTransfer.dropEffect, dr.defaultPrevented]);
  });
  await wait();
  is('file_drag_prevented', [zr, dz.querySelectorAll('.gds-drop.is-over').length], [[[true, true, 'copy', true], [true, true, 'none', true], [true, true, 'none', true]], 0]);
  var plain = drag('dragover', zones[1], false);
  is('file_drag_plain_text', plain.defaultPrevented, false);

  var pc = [];
  var pk = mount(w, h('div', null,
    h(G.Input.Date, { 'aria-label': 'PD', nativeProps: { onClick: function () { pc.push('date'); } } }),
    h(G.Input.Time, { 'aria-label': 'PT', required: true, nativeProps: { onClick: function () { pc.push('time'); } } }),
    h(G.Input.Color, { label: h('b', null, 'Tone') })));
  await wait();
  var pb = pk.querySelectorAll('button[role=combobox]');
  pb[0].click(); await wait(); pb[1].click(); await wait();
  is('picker_native_onclick', [pc, !!pop(w)], [['date', 'time'], true]);
  is('picker_required_aria', [pb[1].hasAttribute('required'), pb[1].getAttribute('aria-required')], [false, 'true']);
  pb[2].click(); await wait();
  var cdlg = d.getElementById(pb[2].getAttribute('aria-controls'));
  var cfield = pb[2].closest('.gds-field').querySelector('label');
  is('picker_labelledby', [cdlg.hasAttribute('aria-label'), cdlg.getAttribute('aria-labelledby') === cfield.id, cfield.id !== ''], [false, true, true]);

  if (failed.length) throw new Error(failed.join(' | '));
  return out;
};
