window.__tests = window.__tests || {};

window.__tests['code_editor'] = async function () {
  var out = {}, failed = [];
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };
  function is(name, got, want) {
    out[name] = got;
    if (JSON.stringify(got) !== JSON.stringify(want)) failed.push(name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want));
  }
  function setVal(w, el, v) {
    el.focus();
    Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new w.InputEvent('input', { bubbles: true, inputType: 'insertText' }));
  }
  // Returns true when the event was not cancelled.
  function key(w, el, k, opts) {
    return el.dispatchEvent(new w.KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, opts)));
  }
  function mount(w, node) {
    var box = w.document.createElement('div');
    w.document.body.appendChild(box);
    w.ReactDOM.createRoot(box).render(node);
    return box;
  }
  function byLabel(w, text, root) {
    var ls = Array.prototype.filter.call((root || w.document).querySelectorAll('label'), function (l) { return l.textContent === text; });
    return ls[0] && w.document.getElementById(ls[0].htmlFor);
  }
  function described(w, el) {
    return (el.getAttribute('aria-describedby') || '').split(' ').filter(Boolean).map(function (id) {
      var n = w.document.getElementById(id);
      return n ? n.textContent : null;
    });
  }
  function select(el, a, b) { el.focus(); el.setSelectionRange(a, b === undefined ? a : b); }

  var w = frame('CodeEditor'), d = w.document, G = w.Grid, h = w.React.createElement;

  var edit = G.codeIndent('ab', 1, 1, 2);
  is('core_indent_caret', [edit.value, edit.start, edit.end], ['a  b', 3, 3]);
  edit = G.codeIndent('a\nb\n\nc', 0, 3, 2);
  is('core_indent_block', [edit.value, edit.start, edit.end], ['  a\n  b\n\nc', 0, 7]);
  edit = G.codeIndent('a\nb\n\nc', 0, 6, 2);
  is('core_indent_skips_empty', edit.value, '  a\n  b\n\n  c');
  edit = G.codeIndent('a\nb', 0, 2, 2);
  is('core_indent_stops_at_line_start', [edit.value, edit.end], ['  a\nb', 4]);
  edit = G.codeOutdent('    a\n  b', 0, 9, 2);
  is('core_outdent_block', [edit.value, edit.start, edit.end], ['  a\nb', 0, 5]);
  edit = G.codeOutdent('  a', 1, 1, 2);
  is('core_outdent_caret_in_indent', [edit.value, edit.start], ['a', 0]);
  edit = G.codeOutdent('\ta', 2, 2, 2);
  is('core_outdent_tab', [edit.value, edit.start], ['a', 1]);
  edit = G.codeOutdent('a', 1, 1, 2);
  is('core_outdent_nothing', [edit.value, edit.start], ['a', 1]);
  edit = G.codeNewline('  foo', 5, 5);
  is('core_newline_indent', [edit.value, edit.start], ['  foo\n  ', 8]);
  edit = G.codeNewline('  foo', 1, 1);
  is('core_newline_inside_indent', [edit.value, edit.start], [' \n  foo', 3]);
  edit = G.codeNewline('ab', 1, 2);
  is('core_newline_replaces_selection', [edit.value, edit.start], ['a\n', 2]);
  is('core_diff', [G.codeDiff('abcd', 'abXcd'), G.codeDiff('abXcd', 'abcd'), G.codeDiff('abc', 'abc')],
    [{ end: 2, insert: 'X', start: 2 }, { end: 3, insert: '', start: 2 }, { end: 3, insert: '', start: 3 }]);

  var log = [];
  var box = mount(w, h(G.CodeEditor, { 'aria-label': 'Config', defaultValue: 'a', onValueChange: function (v) { log.push(v); } }));
  await wait();
  var ta = box.querySelector('textarea');
  is('attrs', [ta.spellcheck, ta.getAttribute('autocapitalize'), ta.getAttribute('autocorrect'), ta.getAttribute('autocomplete'), ta.getAttribute('wrap')], [false, 'off', 'off', 'off', 'off']);
  setVal(w, ta, 'abc'); await wait();
  is('typing', [ta.value, log[log.length - 1]], ['abc', 'abc']);

  select(ta, 1);
  var notPrevented = key(w, ta, 'Tab'); await wait();
  is('tab_indents', [notPrevented, ta.value, ta.selectionStart, log[log.length - 1]], [false, 'a  bc', 3, 'a  bc']);
  select(ta, 0, 0);
  key(w, ta, 'Tab', { shiftKey: true }); await wait();
  is('shift_tab_no_indent', [ta.value, ta.selectionStart], ['a  bc', 0]);
  setVal(w, ta, '  a\n  b\nc'); await wait();
  select(ta, 0, 7);
  key(w, ta, 'Tab', { shiftKey: true }); await wait();
  is('shift_tab_block', [ta.value, ta.selectionStart, ta.selectionEnd], ['a\nb\nc', 0, 3]);
  select(ta, 0, 3);
  key(w, ta, 'Tab'); await wait();
  is('tab_block', [ta.value, ta.selectionStart, ta.selectionEnd], ['  a\n  b\nc', 0, 7]);

  setVal(w, ta, '  foo'); await wait();
  select(ta, 5);
  notPrevented = key(w, ta, 'Enter'); await wait();
  is('enter_keeps_indent', [notPrevented, ta.value, ta.selectionStart], [false, '  foo\n  ', 8]);
  setVal(w, ta, 'foo'); await wait();
  select(ta, 3);
  is('enter_plain_is_native', key(w, ta, 'Enter'), true);

  is('escape_then_tab_leaves', [key(w, ta, 'Escape'), key(w, ta, 'Tab')], [true, true]);
  is('tab_traps_again', key(w, ta, 'Tab'), false);
  key(w, ta, 'Escape'); key(w, ta, 'Shift', { shiftKey: true });
  is('escape_then_shift_tab_leaves', key(w, ta, 'Tab', { shiftKey: true }), true);
  key(w, ta, 'Escape'); key(w, ta, 'a');
  is('escape_then_key_then_tab', key(w, ta, 'Tab'), false);
  key(w, ta, 'Escape'); ta.blur(); ta.focus();
  is('blur_resets_escape', key(w, ta, 'Tab'), false);
  is('modifier_tab_is_native', key(w, ta, 'Tab', { ctrlKey: true }), true);

  var lbox = mount(w, h(G.CodeEditor, { 'aria-label': 'Locked', locked: true, defaultValue: 'a' }));
  var dbox = mount(w, h(G.CodeEditor, { 'aria-label': 'Off', disabled: true, defaultValue: 'a' }));
  await wait();
  var lta = lbox.querySelector('textarea');
  is('locked', [lta.readOnly, lta.getAttribute('aria-readonly'), key(w, lta, 'Tab'), lta.value, lbox.querySelector('.gds-field').classList.contains('is-locked')], [true, 'true', true, 'a', true]);
  is('disabled', [dbox.querySelector('textarea').disabled, dbox.querySelector('.gds-ce').classList.contains('is-disabled'), dbox.querySelector('.gds-btn').disabled], [true, true, true]);

  var main = byLabel(w, 'Service settings');
  is('preview_field', [main.tagName, main.name, d.getElementById(main.id + '-label') && d.getElementById(main.id + '-label').textContent, main.className.indexOf('language-toml') > -1, main.closest('.gds-ce').querySelector('.gds-cb-title').textContent], ['TEXTAREA', 'settings', 'Service settings', true, 'server.toml']);
  is('preview_numbers', d.querySelectorAll('.gds-ce')[0].querySelectorAll('.gds-ce-num').length, 13);

  var gbox = mount(w, h(G.CodeEditor, { 'aria-label': 'Grow', minRows: 2, maxRows: 3, lineNumbers: false, defaultValue: 'a' }));
  await wait();
  var gta = gbox.querySelector('textarea');
  var lh = parseFloat(w.getComputedStyle(gta).lineHeight), pad = 24;
  var hOf = function () { return gta.getBoundingClientRect().height; };
  is('rows_min', hOf(), 2 * lh + pad);
  setVal(w, gta, '1\n2\n3'); await wait();
  is('rows_grow', hOf(), 3 * lh + pad);
  setVal(w, gta, '1\n2\n3\n4\n5\n6'); await wait();
  is('rows_max', hOf(), 3 * lh + pad);
  is('no_gutter', gbox.querySelectorAll('.gds-ce-gutter').length, 0);
  var nbox = mount(w, h(G.CodeEditor, { 'aria-label': 'Num', maxRows: 3, defaultValue: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10' }));
  await wait();
  var nta = nbox.querySelector('textarea');
  nta.scrollTop = 40;
  nta.dispatchEvent(new w.Event('scroll'));
  await wait();
  is('gutter_scroll', [nbox.querySelector('.gds-ce-nums').style.transform, nbox.querySelectorAll('.gds-ce-num').length], ['translateY(-40px)', 10]);
  var wide = mount(w, h(G.CodeEditor, { 'aria-label': 'Wide', defaultValue: new Array(120).join('\n') }));
  await wait();
  is('gutter_width_grows', wide.querySelector('.gds-ce-gutter').getBoundingClientRect().width > nbox.querySelector('.gds-ce-gutter').getBoundingClientRect().width, true);

  var hbox = mount(w, h(G.CodeEditor, { 'aria-label': 'Hl', language: 'json', defaultValue: 'x "y"', highlight: function (c) { return c.split(' ').map(function (p, i) { return h('span', { key: i, className: 'tk' }, i ? ' ' + p : p); }); } }));
  await wait();
  var hta = hbox.querySelector('textarea');
  is('highlight', [hbox.querySelectorAll('.gds-ce-pre .tk').length, hbox.querySelector('.gds-ce-pre').textContent, hbox.querySelector('.gds-ce-pre code').className, hbox.querySelector('.gds-ce-pre').getAttribute('aria-hidden') === null && hbox.querySelector('.gds-ce-layer').getAttribute('aria-hidden'), w.getComputedStyle(hta).color], [2, 'x "y"', 'language-json', 'true', 'rgba(0, 0, 0, 0)']);
  setVal(w, hta, 'a b c'); await wait();
  is('highlight_updates', hbox.querySelectorAll('.gds-ce-pre .tk').length, 3);
  is('plain_text_visible', w.getComputedStyle(ta).color !== 'rgba(0, 0, 0, 0)' && !box.querySelector('.gds-ce-pre'), true);

  var ebox = mount(w, h(G.CodeEditor, { label: 'Err', defaultValue: 'a\nb\nc', error: 'Bad value.', errorLine: 2 }));
  await wait();
  var eta = byLabel(w, 'Err', ebox);
  var nums = ebox.querySelectorAll('.gds-ce-num');
  is('error_line', [eta.getAttribute('aria-invalid'), Array.prototype.map.call(nums, function (n) { return n.classList.contains('is-error'); }), ebox.querySelectorAll('.gds-ce-band').length, described(w, eta)], ['true', [false, true, false], 1, ['Bad value.', 'Line 2']]);
  var band = ebox.querySelector('.gds-ce-band').getBoundingClientRect(), num2 = nums[1].getBoundingClientRect();
  is('error_band_aligned', [Math.abs(band.top - num2.top) < 1, Math.abs(band.height - num2.height) < 1], [true, true]);
  var obox = mount(w, h(G.CodeEditor, { 'aria-label': 'Out', defaultValue: 'a', errorLine: 5 }));
  await wait();
  is('error_line_out_of_range', obox.querySelectorAll('.gds-ce-band, .gds-ce-num.is-error').length, 0);

  var sent = [];
  var fbox = mount(w, h(G.Form, { initialValues: { cfg: '' }, onSubmit: function (v) { sent.push(v.cfg); } },
    h(G.CodeEditor, { name: 'cfg', label: 'Settings', required: true, title: 'a.toml', hint: 'Some hint' }),
    h(G.CodeEditor, { name: 'cmp', label: 'Checked', defaultValue: 'x', validate: function (v) { return v.length < 3 ? 'Too short.' : undefined; } }),
    h(G.Form.Submit, null, 'Send')));
  await wait();
  var cfg = byLabel(w, 'Settings', fbox), cmp = byLabel(w, 'Checked', fbox);
  is('form_name', [cfg.name, cfg.required, described(w, cfg)], ['cfg', true, ['Some hint']]);
  fbox.querySelector('button[type=submit]').click(); await wait(100);
  is('form_submit_blocked', [sent.length, cfg.getAttribute('aria-invalid'), described(w, cfg).length, d.activeElement === cfg || w.document.activeElement === cfg, cmp.getAttribute('aria-invalid'), described(w, cmp)], [0, 'true', 1, true, 'true', ['Too short.']]);
  is('form_error_class', fbox.querySelectorAll('.gds-field.is-invalid .gds-error').length, 2);
  setVal(w, cfg, 'port = 1'); await wait(400);
  is('form_error_clears', [cfg.getAttribute('aria-invalid'), described(w, cfg)], [null, ['Some hint']]);
  select(cfg, 8);
  key(w, cfg, 'Tab'); await wait();
  setVal(w, cmp, 'abcd'); await wait(400);
  fbox.querySelector('button[type=submit]').click(); await wait(150);
  is('form_value', sent, ['port = 1  ']);

  var ulog = [];
  var ubox = mount(w, h(G.CodeEditor, { 'aria-label': 'Undo', defaultValue: 'a\nb', onValueChange: function (v) { ulog.push(v); } }));
  await wait();
  var uta = ubox.querySelector('textarea');
  select(uta, 0, 3);
  key(w, uta, 'Tab'); await wait();
  var undone = w.document.execCommand('undo'); await wait();
  is('undo_restores', [uta.value === '  a\n  b' ? 'not undone' : uta.value, undone, ulog[ulog.length - 1]], ['a\nb', true, 'a\nb']);

  var hbox = mount(w, h(G.CodeEditor, { 'aria-label': 'Hl', defaultValue: 'x', disabled: true, highlight: function (c) { return h('b', null, c); } }));
  var pbox = mount(w, h(G.CodeEditor, { 'aria-label': 'Hp', placeholder: 'Type', highlight: function (c) { return c; } }));
  await wait();
  var hta = hbox.querySelector('textarea'), pta = pbox.querySelector('textarea');
  is('highlight_disabled_text_hidden', w.getComputedStyle(hta).webkitTextFillColor, 'rgba(0, 0, 0, 0)');
  is('highlight_placeholder_shown', w.getComputedStyle(pta, '::placeholder').webkitTextFillColor !== 'rgba(0, 0, 0, 0)', true);

  var native = w.document.execCommand;
  w.document.execCommand = function () { return false; };
  var flog = [];
  var xbox = mount(w, h(G.CodeEditor, { 'aria-label': 'Fallback', defaultValue: 'a\nb', onValueChange: function (v) { flog.push(v); } }));
  await wait();
  var xta = xbox.querySelector('textarea');
  select(xta, 0, 3);
  key(w, xta, 'Tab'); await wait();
  is('fallback_without_exec_command', [xta.value, xta.selectionStart, xta.selectionEnd, flog], ['  a\n  b', 0, 7, ['  a\n  b']]);
  w.document.execCommand = native;

  var cbox = mount(w, h(G.CodeEditor, { 'aria-label': 'Ctl', value: 'x', onValueChange: function () {} }));
  await wait();
  var cta = cbox.querySelector('textarea');
  setVal(w, cta, 'xyz'); await wait();
  is('controlled', cta.value, 'x');

  if (failed.length) throw new Error(failed.join(' | '));
  return out;
};
