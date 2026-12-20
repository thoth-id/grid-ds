window.__tests = window.__tests || {};

function shortcutsKit() {
  var w = frame('KeyboardShortcuts'), d = w.document, G = w.Grid, h = w.React.createElement;
  var mac = /Mac|iPhone|iPad/.test(w.navigator.platform);
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  w.__GRID_DEV = true;
  var logs = [];
  var realWarn = w.console.warn, realError = w.console.error;
  w.console.warn = function (t) { logs.push('warn: ' + t); };
  w.console.error = function (t) { logs.push('error: ' + t); };
  function Probe(p) { G.useShortcuts(p.handlers, p.options); return null; }
  function mount(node, catalog) {
    var host = d.createElement('div');
    d.body.appendChild(host);
    var root = w.ReactDOM.createRoot(host);
    root.render(h(G.GridProvider, { shortcuts: catalog || {} }, node));
    return { host: host, unmount: function () { root.unmount(); host.remove(); } };
  }
  function press(el, key, init) {
    var e = new w.KeyboardEvent('keydown', Object.assign({ key: key, bubbles: true, cancelable: true }, init || {}));
    el.dispatchEvent(e);
    return e;
  }
  var mod = mac ? { metaKey: true } : { ctrlKey: true };
  function done() { w.console.warn = realWarn; w.console.error = realError; w.__GRID_DEV = undefined; }
  return { w: w, d: d, G: G, h: h, mac: mac, mod: mod, logs: logs, Probe: Probe, wait: wait, mount: mount, press: press, done: done };
}

async function closeShortcutsDialog(k) {
  var x = k.d.querySelector('.gds-dialog-x');
  if (x) { x.click(); await k.wait(); }
}

window.__tests['shortcutsKeys'] = async function () {
  var k = shortcutsKit(), d = k.d, h = k.h, G = k.G, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { k.done(); throw new Error('shortcutsKeys: ' + name); } }
  await closeShortcutsDialog(k);
  var ran = [];
  function log(id) { return function () { ran.push(id); }; }
  var cat = G.defineShortcuts({
    'k.plain': { keys: 'x', label: 'Plain' },
    'k.save': { keys: 'mod+s', label: 'Save' },
    'k.question': { keys: 'shift+?', label: 'Question' },
    'k.slash': { keys: '/', label: 'Slash' },
    'k.alt': { keys: 'alt+enter', label: 'Alt enter' },
    'k.esc': { keys: 'esc', label: 'Escape' },
    'k.arrow': { keys: 'shift+arrowup', label: 'Shift up' },
    'k.f': { keys: 'f2', label: 'F2' },
    'k.space': { keys: 'space', label: 'Space' },
    'k.upper': { keys: 'shift+q', label: 'Shift Q' }
  });
  var handlers = {};
  Object.keys(cat).forEach(function (id) { handlers[id] = log(id); });
  var m = k.mount(h(k.Probe, { handlers: handlers }), cat);
  await k.wait();
  function last() { return ran.splice(0).join(','); }
  var e = k.press(d.body, 'x');
  expect('plainRuns', last() === 'k.plain' && e.defaultPrevented);
  k.press(d.body, 'X');
  expect('capsLockLetter', last() === 'k.plain');
  k.press(d.body, 'x', { shiftKey: true });
  expect('shiftExtraDoesNotMatch', last() === '');
  k.press(d.body, 's', k.mod);
  expect('modSave', last() === 'k.save');
  k.press(d.body, 's', k.mac ? { ctrlKey: true } : { metaKey: true });
  expect('otherModDoesNot', last() === '');
  k.press(d.body, 's');
  expect('modNeeded', last() === '');
  k.press(d.body, '?', { shiftKey: true });
  expect('shiftImpliedByCharacter', last() === 'k.question');
  k.press(d.body, '?');
  expect('questionWithoutShiftFlag', last() === 'k.question');
  k.press(d.body, '/');
  expect('slash', last() === 'k.slash');
  k.press(d.body, 'Enter', { altKey: true });
  expect('altEnter', last() === 'k.alt');
  k.press(d.body, 'Escape');
  expect('esc', last() === 'k.esc');
  k.press(d.body, 'ArrowUp', { shiftKey: true });
  expect('shiftArrow', last() === 'k.arrow');
  k.press(d.body, 'F2');
  expect('functionKey', last() === 'k.f');
  k.press(d.body, ' ');
  expect('space', last() === 'k.space');
  k.press(d.body, 'Q', { shiftKey: true });
  expect('shiftLetter', last() === 'k.upper');
  k.press(d.body, 'q');
  expect('shiftLetterNeedsShift', last() === '');
  k.press(d.body, 'Shift', { shiftKey: true });
  k.press(d.body, 'Meta', { metaKey: true });
  expect('modifierKeyAloneIgnored', last() === '');
  k.press(d.body, 's', Object.assign({ code: 'KeyS' }, k.mod));
  last();
  var option = k.press(d.body, '\u00df', { altKey: true, code: 'KeyS' });
  expect('altTypesSymbolNoMatch', last() === '' && !option.defaultPrevented);
  m.unmount();

  var altCat = G.defineShortcuts({ 'k.altk': { keys: 'alt+k', label: 'Alt K' } });
  var m2 = k.mount(h(k.Probe, { handlers: { 'k.altk': log('k.altk') } }), altCat);
  await k.wait();
  k.press(d.body, '\u02da', { altKey: true, code: 'KeyK' });
  expect('optionLetterUsesPhysicalKey', last() === 'k.altk');
  m2.unmount();

  var altGr = G.defineShortcuts({ 'k.q': { keys: '?', label: 'Q' } });
  var m3 = k.mount(h(k.Probe, { handlers: { 'k.q': log('k.q') } }), altGr);
  await k.wait();
  k.press(d.body, '?', { ctrlKey: true, altKey: true, modifierAltGraph: true });
  expect('altGrayTypedCharacter', last() === 'k.q');
  m3.unmount();

  var plusCat = G.defineShortcuts({ 'k.plus': { keys: 'mod+plus', label: 'Plus' }, 'k.altspace': { keys: 'alt+space', label: 'Alt space' } });
  var m4 = k.mount(h(k.Probe, { handlers: { 'k.plus': log('k.plus'), 'k.altspace': log('k.altspace') } }), plusCat);
  await k.wait();
  k.press(d.body, '+', Object.assign({ shiftKey: true }, k.mod));
  expect('plusKey', last() === 'k.plus');
  k.press(d.body, '\u00a0', { altKey: true, code: 'Space' });
  expect('optionSpace', last() === 'k.altspace');
  m4.unmount();
  expect('formatPlus', G.formatShortcut('mod+plus') === (k.mac ? '\u2318+' : 'Ctrl++'));
  expect('formatPlain', G.formatShortcut('g d') === 'G D');
  expect('formatMod', G.formatShortcut('mod+s') === (k.mac ? '\u2318S' : 'Ctrl+S'));
  expect('formatCombo', G.formatShortcut('mod+shift+z') === (k.mac ? '\u21e7\u2318Z' : 'Ctrl+Shift+Z'));
  expect('formatSequence', G.formatShortcut('mod+k mod+s') === (k.mac ? '\u2318K \u2318S' : 'Ctrl+K Ctrl+S'));
  expect('formatNamed', G.formatShortcut('alt+enter') === (k.mac ? '\u2325\u21b5' : 'Alt+Enter'));
  expect('formatArrow', G.formatShortcut('arrowup') === '\u2191');
  k.done();
  return out;
};

window.__tests['shortcutsSequences'] = async function () {
  var k = shortcutsKit(), d = k.d, h = k.h, G = k.G, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { k.done(); throw new Error('shortcutsSequences: ' + name); } }
  await closeShortcutsDialog(k);
  var ran = [];
  function log(id) { return function () { ran.push(id); }; }
  function last() { return ran.splice(0).join(','); }
  var cat = G.defineShortcuts({
    'q.go': { keys: 'y z', label: 'Go' },
    'q.three': { keys: 'y y y', label: 'Three' },
    'q.chord': { keys: 'mod+u mod+i', label: 'Chord' },
    'q.long': { keys: 'v w', label: 'Prefix longer' },
    'q.short': { keys: 'v', label: 'Prefix short' }
  });
  var m = k.mount(h(k.Probe, { handlers: { 'q.go': log('q.go'), 'q.three': log('q.three'), 'q.chord': log('q.chord') } }), cat);
  await k.wait();
  var first = k.press(d.body, 'y');
  expect('prefixIsNotHandled', last() === '' && !first.defaultPrevented);
  var second = k.press(d.body, 'z');
  expect('sequenceRuns', last() === 'q.go' && second.defaultPrevented);
  k.press(d.body, 'z');
  expect('lastKeyAloneNothing', last() === '');
  k.press(d.body, 'y'); await k.wait(1100); k.press(d.body, 'z');
  expect('timeoutResets', last() === '');
  k.press(d.body, 'y'); k.press(d.body, 'y'); k.press(d.body, 'z');
  expect('restartInsideBuffer', last() === 'q.go');
  k.press(d.body, 'y'); k.press(d.body, 'q'); k.press(d.body, 'z');
  expect('otherKeyBreaks', last() === '');
  k.press(d.body, 'y'); k.press(d.body, 'y'); k.press(d.body, 'y');
  expect('threeSteps', last() === 'q.three');
  k.press(d.body, 'y'); k.press(d.body, 'Shift', { shiftKey: true }); k.press(d.body, 'z');
  expect('modifierKeyDoesNotBreak', last() === 'q.go');
  k.press(d.body, 'u', k.mod); k.press(d.body, 'i', k.mod);
  expect('modifierSequence', last() === 'q.chord');
  m.unmount();

  k.press(d.body, 'y'); k.press(d.body, 'z');
  expect('unmountedDoesNothing', last() === '');

  var m2 = k.mount(h(k.Probe, { handlers: { 'q.long': log('q.long'), 'q.short': log('q.short') } }), cat);
  await k.wait();
  k.press(d.body, 'v');
  expect('shorterRunsFirst', last() === 'q.short');
  k.press(d.body, 'w');
  expect('longerNeverRuns', last() === '');
  expect('shadowWarns', k.logs.some(function (t) { return t.indexOf('q.short') >= 0 && t.indexOf('q.long') >= 0; }));
  m2.unmount();
  k.done();
  return out;
};

window.__tests['shortcutsScopes'] = async function () {
  var k = shortcutsKit(), d = k.d, h = k.h, G = k.G, R = k.w.React, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { k.done(); throw new Error('shortcutsScopes: ' + name); } }
  await closeShortcutsDialog(k);
  var ran = [];
  function log(id) { return function () { ran.push(id); }; }
  function last() { return ran.splice(0).join(','); }
  var cat = G.defineShortcuts({
    's.page': { keys: 'a', label: 'Page' },
    's.outer': { keys: 'a', label: 'Outer' },
    's.inner': { keys: 'a', label: 'Inner' },
    's.other': { keys: 'a', label: 'Other area' },
    's.free': { keys: 'b', label: 'Free' }
  });
  var toggle;
  function App() {
    var outer = R.useRef(null), inner = R.useRef(null), other = R.useRef(null);
    var s = R.useState(true), on = s[0]; toggle = s[1];
    return h('div', null,
      h(k.Probe, { handlers: { 's.page': log('page') } }),
      h('div', { ref: outer, id: 's-outer', tabIndex: 0 }, 'outer',
        h('div', { ref: inner, id: 's-inner', tabIndex: 0 }, 'inner')),
      h('div', { ref: other, id: 's-other', tabIndex: 0 }, 'other'),
      h('button', { id: 's-btn' }, 'btn'),
      h(k.Probe, { handlers: { 's.outer': log('outer') }, options: { within: outer } }),
      h(k.Probe, { handlers: { 's.inner': log('inner') }, options: { within: inner } }),
      h(k.Probe, { handlers: { 's.other': log('other') }, options: { within: [other, outer] } }),
      h(k.Probe, { handlers: { 's.free': log('free') }, options: { enabled: on } }));
  }
  var m = k.mount(h(App), cat);
  await k.wait();
  k.press(d.body, 'a');
  expect('noFocusRunsPage', last() === 'page');
  d.getElementById('s-btn').focus();
  k.press(d.activeElement, 'a');
  expect('focusOutsideAreasRunsPage', last() === 'page');
  d.getElementById('s-outer').focus();
  k.press(d.activeElement, 'a');
  expect('outerWinsInOuter', last() === 'other');
  d.getElementById('s-inner').focus();
  k.press(d.activeElement, 'a');
  expect('deepestWins', last() === 'inner');
  d.getElementById('s-other').focus();
  k.press(d.activeElement, 'a');
  expect('arrayOfRefs', last() === 'other');
  d.getElementById('s-btn').focus();
  k.press(d.activeElement, 'b');
  expect('enabledRuns', last() === 'free');
  toggle(false); await k.wait();
  k.press(d.activeElement, 'b');
  expect('enabledFalseStops', last() === '');
  toggle(true); await k.wait();
  k.press(d.activeElement, 'b');
  expect('enabledBack', last() === 'free');
  m.unmount();

  var cat2 = G.defineShortcuts({ 's.one': { keys: 'c', label: 'One' }, 's.two': { keys: 'c', label: 'Two' } });
  var m1 = k.mount(h(k.Probe, { handlers: { 's.one': log('one') } }), cat2);
  await k.wait();
  var m2 = k.mount(h(k.Probe, { handlers: { 's.two': log('two') } }), cat2);
  await k.wait();
  k.press(d.body, 'c');
  expect('lastRegisteredWins', last() === 'two');
  expect('conflictWarns', k.logs.some(function (t) { return t.indexOf('warn:') === 0 && t.indexOf('s.one') >= 0 && t.indexOf('s.two') >= 0; }));
  m2.unmount();
  k.press(d.body, 'c');
  expect('afterUnmountOtherRuns', last() === 'one');
  m1.unmount();

  var before = k.logs.length;
  var cat3 = G.defineShortcuts({ 's.a': { keys: 'e', label: 'A' }, 's.b': { keys: 'e', label: 'B' } });
  function Scoped() {
    var ref = R.useRef(null);
    return h('div', { ref: ref },
      h(k.Probe, { handlers: { 's.a': log('a') }, options: { within: ref } }),
      h(k.Probe, { handlers: { 's.b': log('b') } }));
  }
  var m3 = k.mount(h(Scoped), cat3);
  await k.wait();
  expect('withinAvoidsWarning', k.logs.length === before);
  m3.unmount();

  var m4 = k.mount(h(k.Probe, { handlers: { 's.one': log('one'), 's.two': log('two') } }), cat2);
  await k.wait();
  expect('sameKeyInOneCallIsError', k.logs.some(function (t) { return t.indexOf('error:') === 0 && t.indexOf('s.one') >= 0 && t.indexOf('s.two') >= 0; }));
  k.press(d.body, 'c');
  expect('firstOfTwinRuns', last() === 'one');
  m4.unmount();

  var m5 = k.mount(h(k.Probe, { handlers: { 's.missing': log('x') } }), cat2);
  await k.wait();
  expect('unknownIdWarns', k.logs.some(function (t) { return t.indexOf('s.missing') >= 0; }));
  m5.unmount();

  var undef = k.mount(h(k.Probe, { handlers: { 's.one': undefined } }), cat2);
  await k.wait();
  var ev = k.press(d.body, 'c');
  expect('undefinedHandlerNotBound', last() === '' && !ev.defaultPrevented);
  undef.unmount();

  var setOn;
  function Toggled() {
    var s2 = R.useState(true); setOn = s2[1];
    return h(k.Probe, { handlers: { 's.one': log('one') }, options: { enabled: s2[0] } });
  }
  var mt1 = k.mount(h(Toggled), cat2);
  await k.wait();
  var mt2 = k.mount(h(k.Probe, { handlers: { 's.two': log('two') } }), cat2);
  await k.wait();
  k.press(d.body, 'c');
  expect('orderBefore', last() === 'two');
  setOn(false); await k.wait(); setOn(true); await k.wait();
  k.press(d.body, 'c');
  expect('winnerStableAcrossEnabledToggle', last() === 'two');
  mt2.unmount(); mt1.unmount();

  var bump2;
  function Inline() {
    var s3 = R.useState(0); bump2 = s3[1];
    return h(G.GridProvider, { shortcuts: { 's.one': { keys: 'c', label: 'One' }, 's.two': { keys: 'c', label: 'Two' } } },
      h(k.Probe, { handlers: { 's.one': log('one') } }));
  }
  var mi = k.mount(h(Inline));
  await k.wait();
  var mj = k.mount(h(k.Probe, { handlers: { 's.two': log('two') } }), cat2);
  await k.wait();
  bump2(function (n) { return n + 1; }); await k.wait();
  k.press(d.body, 'c');
  expect('inlineCatalogKeepsOrder', last() === 'two');
  mj.unmount(); mi.unmount();

  var count = 0, setN;
  function Latest() {
    var s = R.useState(0); setN = s[1];
    k.G.useShortcuts({ 's.one': function () { count = s[0]; } });
    return null;
  }
  var m6 = k.mount(h(Latest), cat2);
  await k.wait();
  setN(7); await k.wait();
  k.press(d.body, 'c');
  expect('latestHandlerRuns', count === 7);
  m6.unmount();
  k.done();
  return out;
};

window.__tests['shortcutsGuards'] = async function () {
  var k = shortcutsKit(), d = k.d, h = k.h, G = k.G, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { k.done(); throw new Error('shortcutsGuards: ' + name); } }
  await closeShortcutsDialog(k);
  var ran = [];
  function log(id) { return function () { ran.push(id); }; }
  function last() { return ran.splice(0).join(','); }
  var cat = G.defineShortcuts({
    'g.plain': { keys: 'm', label: 'Plain' },
    'g.save': { keys: 'mod+s', label: 'Save' },
    'g.seq': { keys: 'p q', label: 'Sequence' },
    'g.alt': { keys: 'alt+arrowup', label: 'Alt up' }
  });
  var m = k.mount(h(k.Probe, { handlers: { 'g.plain': log('plain'), 'g.save': log('save'), 'g.alt': log('alt') } }), cat);
  await k.wait();
  var holder = d.createElement('div');
  d.body.appendChild(holder);
  function add(html, focus) {
    holder.innerHTML = html;
    var el = holder.querySelector('[data-t]');
    if (focus) { el.focus(); }
    return el;
  }
  function plain(el, init) { k.press(el, 'm', init); return last() === 'plain'; }
  function modified(el, init) { k.press(el, 's', Object.assign({}, k.mod, init || {})); return last() === 'save'; }

  d.activeElement && d.activeElement.blur && d.activeElement.blur();
  expect('plainBody', plain(d.body));
  expect('plainButton', plain(add('<button data-t>x</button>', true)));
  expect('plainDiv', plain(add('<div data-t>x</div>')));

  var typing = {
    input: '<input data-t>', textarea: '<textarea data-t></textarea>', select: '<select data-t><option>a</option></select>',
    contenteditable: '<div data-t contenteditable="true" tabindex="0">x</div>',
    contenteditableChild: '<div contenteditable="true"><span data-t>x</span></div>',
    textbox: '<div data-t role="textbox" tabindex="0">x</div>', combobox: '<div data-t role="combobox" tabindex="0">x</div>',
    searchbox: '<div data-t role="searchbox" tabindex="0">x</div>', spinbutton: '<div data-t role="spinbutton" tabindex="0">x</div>',
    listbox: '<div data-t role="listbox" tabindex="0">x</div>', slider: '<div data-t role="slider" tabindex="0">x</div>'
  };
  Object.keys(typing).forEach(function (name) {
    var el = add(typing[name], true);
    expect('typing ' + name, plain(el) === false);
    expect('modifierInField ' + name, modified(el) === true);
  });
  expect('contenteditableFalse', plain(add('<div data-t contenteditable="false" tabindex="0">x</div>', true)));

  var forms = {
    formInput: '<form><input data-t></form>', formCheckbox: '<form><input type="checkbox" data-t></form>',
    formRadio: '<form><input type="radio" data-t></form>', formButton: '<form><button type="button" data-t>x</button></form>',
    formText: '<form><div><span data-t tabindex="0">x</span></div></form>'
  };
  Object.keys(forms).forEach(function (name) {
    var el = add(forms[name], true);
    expect('form ' + name, plain(el) === false);
    expect('modifierInForm ' + name, modified(el) === true);
  });

  var field = add('<input data-t>', true);
  k.press(d.body, 'm');
  expect('focusedFieldBlocksEvenFromBody', last() === '');
  field.blur();
  expect('afterBlur', plain(d.body));

  var seqRan = [];
  var mSeq = k.mount(h(k.Probe, { handlers: { 'g.seq': function () { seqRan.push(1); } } }), cat);
  await k.wait();
  var input = add('<input data-t>', true);
  k.press(input, 'p'); k.press(input, 'q');
  expect('sequenceNotTypedInField', seqRan.length === 0);
  add('<button data-t>x</button>', true);
  k.press(d.activeElement, 'p'); k.press(d.activeElement, 'q');
  expect('typedInFieldDoesNotStartSequence', seqRan.length === 1);
  mSeq.unmount();

  expect('composing', plain(add('<div data-t>x</div>'), { isComposing: true }) === false);
  expect('composingModified', modified(d.body, { isComposing: true }) === false);
  expect('keyCode229', plain(add('<div data-t>x</div>'), { keyCode: 229 }) === false);
  expect('repeat', plain(add('<div data-t>x</div>'), { repeat: true }) === false);
  expect('repeatModified', modified(d.body, { repeat: true }) === false);
  var el = add('<div data-t>x</div>');
  el.addEventListener('keydown', function (e) { e.preventDefault(); }, { once: true });
  expect('alreadyHandled', plain(el) === false);
  k.press(d.body, 'ArrowUp', { altKey: true });
  expect('altRunsInBody', last() === 'alt');
  expect('altInField', (function () { var f = add('<input data-t>', true); k.press(f, 'ArrowUp', { altKey: true }); return last() === 'alt'; })());
  holder.remove();
  m.unmount();
  k.done();
  return out;
};

window.__tests['shortcutsModal'] = async function () {
  var k = shortcutsKit(), d = k.d, h = k.h, G = k.G, R = k.w.React, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { k.done(); throw new Error('shortcutsModal: ' + name); } }
  await closeShortcutsDialog(k);
  var ran = [];
  function log(id) { return function () { ran.push(id); }; }
  function last() { return ran.splice(0).join(','); }
  var cat = G.defineShortcuts({
    'o.page': { keys: 'd', label: 'Page' },
    'o.pageMod': { keys: 'mod+d', label: 'Page mod' },
    'o.dialog': { keys: 'd', label: 'Dialog' }
  });
  var openDialog;
  function App() {
    var ref = R.useRef(null);
    var s = R.useState(false), open = s[0]; openDialog = s[1];
    return h('div', null,
      h(k.Probe, { handlers: { 'o.page': log('page'), 'o.pageMod': log('pageMod') } }),
      open && h('div', { ref: ref, role: 'dialog', 'aria-modal': 'true', tabIndex: 0, id: 'o-modal' },
        h('button', { id: 'o-in' }, 'in'),
        h(k.Probe, { handlers: { 'o.dialog': log('dialog') }, options: { within: ref } })));
  }
  var m = k.mount(h(App), cat);
  await k.wait();
  k.press(d.body, 'd');
  expect('pageRunsWithoutModal', last() === 'page');
  openDialog(true); await k.wait();
  d.getElementById('o-in').focus();
  k.press(d.activeElement, 'd');
  expect('onlyModalRunsInModal', last() === 'dialog');
  k.press(d.activeElement, 'd', k.mod);
  expect('pageHidesBehindModal', last() === '');
  d.getElementById('o-in').blur();
  k.press(d.body, 'd');
  expect('modalBindingNeedsFocusInside', last() === '');
  openDialog(false); await k.wait();
  k.press(d.body, 'd');
  expect('pageBackAfterClose', last() === 'page');
  m.unmount();
  k.done();
  return out;
};

window.__tests['shortcutsHotkeys'] = async function () {
  var k = shortcutsKit(), d = k.d, h = k.h, G = k.G, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { k.done(); throw new Error('shortcutsHotkeys: ' + name); } }
  await closeShortcutsDialog(k);
  var groups = [{ label: 'Pages', items: [{ label: 'Dashboard', onSelect: function () {} }] }];
  var m = k.mount(h('div', null, h('input', { id: 'hk-field' }), h(G.CommandDialog, { hotkey: 'j', groups: groups })));
  await k.wait();
  d.getElementById('hk-field').focus();
  var e = k.press(d.activeElement, 'j', k.mod);
  await k.wait();
  expect('hotkeyOpensInField', !!d.querySelector('.gds-command-dialog') && e.defaultPrevented);
  expect('hotkeyKeepsFocusInSearch', !!d.activeElement && d.activeElement.closest('.gds-command-dialog'));
  k.press(d.activeElement, 'j', k.mod); await k.wait();
  expect('hotkeyClosesIt', !d.querySelector('.gds-command-dialog'));
  d.getElementById('hk-field').blur();
  k.press(d.body, 'j'); await k.wait();
  expect('plainKeyDoesNot', !d.querySelector('.gds-command-dialog'));
  k.press(d.body, 'j', k.mod); k.press(d.body, 'j', Object.assign({ repeat: true }, k.mod)); await k.wait();
  expect('repeatIgnored', !!d.querySelector('.gds-command-dialog'));
  k.press(d.activeElement, 'Escape'); await k.wait();
  m.unmount();

  var cat = G.defineShortcuts({ 'h.palette': { keys: 'mod+j', label: 'App palette', group: 'App' } });
  var before = k.logs.length;
  var m2 = k.mount(h('div', null,
    h(k.Probe, { handlers: { 'h.palette': function () {} } }),
    h(G.CommandDialog, { hotkey: 'j', groups: groups })), cat);
  await k.wait();
  expect('hotkeyConflictsWithCatalog', k.logs.slice(before).some(function (t) { return t.indexOf('h.palette') >= 0 && t.indexOf('mod+j') >= 0; }));
  m2.unmount();

  var ref = { current: null };
  var cat2 = G.defineShortcuts({ 'h.new': { keys: 'n', label: 'New thing', group: 'Things' } });
  var m3 = k.mount(h('div', null,
    h(k.Probe, { handlers: { 'h.new': function () {} } }),
    h(G.CommandDialog, { hotkey: 'j', groups: groups }),
    h(G.KeyboardShortcuts, { ref: ref, hotkey: 'h' })), cat2);
  await k.wait();
  k.press(d.body, 'h'); await k.wait();
  var dlg = d.querySelector('[role=dialog]');
  expect('customHotkeyOpensList', !!dlg);
  var rows = Array.prototype.map.call(dlg.querySelectorAll('.gds-shortcuts-row'), function (r) { return r.querySelector('.gds-shortcuts-label').textContent; });
  expect('listHasCatalog', rows.indexOf('New thing') >= 0);
  expect('listHasCommandHotkey', rows.indexOf('Command menu') >= 0);
  expect('listHasItsOwnHotkey', rows.indexOf('Keyboard shortcuts') >= 0);
  var heads = Array.prototype.map.call(dlg.querySelectorAll('.gds-shortcuts-head'), function (r) { return r.textContent; });
  expect('groupedByGroup', heads.indexOf('Things') >= 0 && heads.indexOf('General') >= 0);
  ref.current.close(); await k.wait();
  m3.unmount();
  k.done();
  return out;
};

window.__tests['shortcutsList'] = async function () {
  var k = shortcutsKit(), d = k.d, h = k.h, G = k.G, R = k.w.React, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { k.done(); throw new Error('shortcutsList: ' + name); } }
  await closeShortcutsDialog(k);
  var cat = G.defineShortcuts({
    'l.go': { keys: 'g d', label: 'List go', group: 'Navigation' },
    'l.save': { keys: 'mod+s', label: 'List save', group: 'File' },
    'l.new': { keys: 'n', label: 'List new', group: 'Lists' },
    'l.newItem': { keys: 'n', label: 'List new item', group: 'Lists' },
    'l.area': { keys: 'j', label: 'List area only', group: 'Lists' },
    'l.hidden': { keys: 'h', label: 'List hidden', group: 'Lists' },
    'l.plus': { keys: 'mod+plus', label: 'List plus', group: 'Lists' }
  });
  var ref = { current: null }, toggleExtra;
  function App() {
    var area = R.useRef(null);
    var s = R.useState(false), extra = s[0]; toggleExtra = s[1];
    return h('div', null,
      h(k.Probe, { handlers: { 'l.go': function () {}, 'l.save': function () {}, 'l.plus': function () {}, 'l.new': function () {} } }),
      h('div', { ref: area, id: 'l-area', tabIndex: 0 }, 'area',
        h(k.Probe, { handlers: { 'l.area': function () {}, 'l.newItem': function () {} }, options: { within: area } })),
      h(k.Probe, { handlers: { 'l.hidden': function () {} }, options: { enabled: false } }),
      extra && h(k.Probe, { handlers: {} }),
      h('button', { id: 'l-btn' }, 'btn'),
      h(G.KeyboardShortcuts, { ref: ref }));
  }
  var m = k.mount(h(App), cat);
  await k.wait();
  function rows() {
    return Array.prototype.map.call(d.querySelectorAll('[role=dialog] .gds-shortcuts-row'), function (r) {
      return r.querySelector('.gds-shortcuts-label').textContent;
    });
  }
  function heads() {
    return Array.prototype.map.call(d.querySelectorAll('[role=dialog] .gds-shortcuts-head'), function (r) { return r.textContent; });
  }
  function caps(label) {
    var row = Array.prototype.filter.call(d.querySelectorAll('[role=dialog] .gds-shortcuts-row'), function (r) {
      return r.querySelector('.gds-shortcuts-label').textContent === label;
    })[0];
    return Array.prototype.map.call(row.querySelectorAll('.gds-kbd'), function (c) { return c.textContent; }).join('|');
  }
  d.getElementById('l-btn').focus();
  var e = k.press(d.activeElement, '?', { shiftKey: true }); await k.wait();
  expect('opens', !!d.querySelector('[role=dialog]') && e.defaultPrevented);
  expect('listsActive', rows().indexOf('List go') >= 0 && rows().indexOf('List save') >= 0 && rows().indexOf('List new') >= 0);
  expect('skipsAreaOutsideFocus', rows().indexOf('List area only') < 0 && rows().indexOf('List new item') < 0);
  expect('skipsDisabled', rows().indexOf('List hidden') < 0);
  expect('groups', heads().indexOf('Navigation') >= 0 && heads().indexOf('File') >= 0 && heads().indexOf('Lists') >= 0 && heads().indexOf('General') >= 0);
  expect('sequenceCaps', caps('List go') === 'G|D');
  expect('modCaps', caps('List save') === (k.mac ? '\u2318|S' : 'Ctrl|S'));
  expect('plusCaps', caps('List plus') === (k.mac ? '\u2318|+' : 'Ctrl|+'));
  expect('ownHotkeyListed', rows().indexOf('Keyboard shortcuts') >= 0);
  ref.current.close(); await k.wait();

  d.getElementById('l-area').focus();
  k.press(d.activeElement, '?', { shiftKey: true }); await k.wait();
  expect('areaListedWhenFocused', rows().indexOf('List area only') >= 0);
  expect('deepestShownForSameKey', rows().indexOf('List new item') >= 0 && rows().indexOf('List new') < 0);
  expect('focusInDialogKeepsList', d.activeElement.closest('[role=dialog]') && rows().indexOf('List area only') >= 0);
  ref.current.close(); await k.wait();
  d.getElementById('l-btn').focus();

  ref.current.open(); await k.wait();
  var mAdd = k.mount(h(k.Probe, { handlers: { 'l.hidden': function () {} } }), cat);
  await k.wait();
  expect('liveMount', rows().indexOf('List hidden') >= 0);
  mAdd.unmount(); await k.wait();
  expect('liveUnmount', rows().indexOf('List hidden') < 0);
  ref.current.close(); await k.wait();
  m.unmount();

  var staticGroups = [{ label: 'Static', items: [{ label: 'Only me', keys: 'X' }] }];
  var m2 = k.mount(h(G.KeyboardShortcuts, { ref: ref, groups: staticGroups, hotkey: false }), cat);
  await k.wait();
  ref.current.open(); await k.wait();
  expect('staticGroupsStay', rows().length === 1 && rows()[0] === 'Only me');
  ref.current.close(); await k.wait();
  m2.unmount();
  k.done();
  return out;
};
