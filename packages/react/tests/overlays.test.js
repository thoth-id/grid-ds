window.__tests = window.__tests || {};

function overlaysKit(w) {
  var d = w.document, h = w.React.createElement;
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  function mount(node) {
    var host = d.createElement('div');
    d.body.appendChild(host);
    var root = w.ReactDOM.createRoot(host);
    root.render(node);
    return { host: host, unmount: function () { root.unmount(); host.remove(); } };
  }
  function key(el, k, shift) {
    var e = new w.KeyboardEvent('keydown', { key: k, shiftKey: !!shift, bubbles: true, cancelable: true });
    el.dispatchEvent(e);
    return e;
  }
  return { w: w, d: d, h: h, G: w.Grid, wait: wait, mount: mount, key: key };
}

window.__tests['dialog'] = async function () {
  var k = overlaysKit(frame('Dialog')), d = k.d, h = k.h, G = k.G, out = {};
  var clicks = 0;
  function dlg() { return d.querySelector('#dlg-app [role=dialog]'); }
  var m = k.mount(h('div', { id: 'dlg-app' },
    h('main', { id: 'dlg-main' },
      h('aside', { id: 'dlg-pre' }),
      h('p', { id: 'dlg-plain' }, 'plain'),
      h(G.Dialog, {
        trigger: h('button', { id: 'dlg-trg', onClick: function () { clicks++; } }, 'Open')
      },
        h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Outer')),
        h(G.Dialog.Content, null,
          h('details', null, h('summary', { id: 'dlg-sum' }, 'More'), 'x'),
          h('div', { id: 'dlg-ce', contentEditable: 'true', suppressContentEditableWarning: true }, 'edit'),
          h('div', { contentEditable: 'false' }, 'no'),
          h('select', { disabled: true }, h('option', null, 'a')),
          h('textarea', { disabled: true }),
          h('span', { id: 'dlg-pos', tabIndex: 2 }, 'p'),
          h(G.Dialog, { trigger: h('button', { id: 'dlg-inner-trg' }, 'Inner') },
            h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Inner')),
            h(G.Dialog.Content, null, h('input', { id: 'dlg-inner-in', 'aria-label': 'in' })))),
        h(G.Dialog.Footer, null, h('button', { id: 'dlg-ok', type: 'button' }, 'OK'))))));
  await k.wait(100);
  var trg = d.getElementById('dlg-trg'), pre = d.getElementById('dlg-pre'), plain = d.getElementById('dlg-plain');
  pre.inert = true;
  var others = Array.prototype.filter.call(d.body.children, function (el) { return el !== m.host && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE'; });
  var othersBefore = others.map(function (el) { return el.inert; });

  trg.focus(); trg.click(); await k.wait();
  out.opens = !!dlg();
  out.triggerOnClickCalled = clicks === 1;
  out.triggerInert = trg.inert === true;
  out.plainInert = plain.inert === true;
  out.pageInert = others.length > 0 && others.every(function (el) { return el.inert === true; });
  out.panelNotInert = !dlg().inert && !dlg().closest('[inert]');
  var panel = dlg();

  var x = panel.querySelector('.gds-dialog-x'), ok = d.getElementById('dlg-ok'), pos = d.getElementById('dlg-pos');
  out.selectorsReachable = !!d.getElementById('dlg-sum') && !!d.getElementById('dlg-ce');
  pos.focus();
  var e1 = k.key(panel, 'Tab', false);
  out.positiveTabindexIsInTrap = d.activeElement === pos || d.activeElement === ok;
  ok.focus();
  var e2 = k.key(panel, 'Tab', false);
  out.tabWrapsFromLast = e2.defaultPrevented && d.activeElement === x;
  panel.focus();
  var e3 = k.key(panel, 'Tab', true);
  out.shiftTabFromPanelWraps = e3.defaultPrevented && d.activeElement === ok;
  x.focus();
  var e4 = k.key(panel, 'Tab', true);
  out.shiftTabFromFirstWraps = e4.defaultPrevented && d.activeElement === ok;

  d.getElementById('dlg-inner-trg').click(); await k.wait();
  var inner = d.querySelectorAll('#dlg-app [role=dialog]')[1];
  out.nestedOpens = !!inner;
  out.nestedOuterTriggerStaysInert = trg.inert === true && plain.inert === true;
  out.nestedInnerTriggerInert = d.getElementById('dlg-inner-trg').inert === true;
  out.nestedInnerFocusable = !!inner && !inner.closest('[inert]');
  k.key(inner, 'Escape'); await k.wait();
  out.nestedClosed = d.querySelectorAll('#dlg-app [role=dialog]').length === 1;
  out.afterInnerOuterStillInert = trg.inert === true && plain.inert === true && others.every(function (el) { return el.inert === true; });
  out.afterInnerTriggerUsable = d.getElementById('dlg-inner-trg').inert === false;

  k.key(dlg(), 'Escape'); await k.wait();
  out.closed = !dlg();
  out.restoredTrigger = trg.inert === false;
  out.restoredPlain = plain.inert === false;
  out.restoredPrior = pre.inert === true;
  out.restoredPage = others.every(function (el, i) { return el.inert === othersBefore[i]; });
  out.focusBack = d.activeElement === trg;
  m.unmount();
  return out;
};

window.__tests['dialogTrap'] = async function () {
  var k = overlaysKit(frame('Dialog')), d = k.d, h = k.h, G = k.G, out = {};
  var m = k.mount(h(G.Dialog, { defaultOpen: true, alert: true, label: 'Trap' },
    h(G.Dialog.Content, null,
      h('span', { id: 'trap-a', tabIndex: 0 }, 'a'),
      h('iframe', { id: 'trap-frame', title: 'f' }),
      h('select', { disabled: true }, h('option', null, 'x')),
      h('textarea', { disabled: true }),
      h('div', { contentEditable: 'false', tabIndex: -1 }, 'no'))));
  await k.wait(100);
  var panel = d.querySelector('[role=alertdialog]'), a = d.getElementById('trap-a'), fr = d.getElementById('trap-frame');
  out.iframeIsLast = (function () { fr.focus(); var e = k.key(panel, 'Tab', false); return e.defaultPrevented && d.activeElement === a; })();
  out.skipsDisabledAndNegative = (function () { a.focus(); var e = k.key(panel, 'Tab', true); return e.defaultPrevented && d.activeElement === fr; })();
  m.unmount();
  return out;
};

window.__tests['dialogHidden'] = async function () {
  var k = overlaysKit(frame('Dialog')), d = k.d, h = k.h, G = k.G, out = {};
  var m = k.mount(h(G.Dialog, { defaultOpen: true },
    h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Hidden')),
    h(G.Dialog.Content, null,
      h('input', { id: 'hid-in', 'aria-label': 'in' }),
      h(G.Accordion, { items: [{ value: 'a', title: 'Closed', content: h('button', { id: 'hid-btn' }, 'Inside') }] }))));
  await k.wait(100);
  var dlgs = d.querySelectorAll('[role=dialog]'), panel = dlgs[dlgs.length - 1], x = panel.querySelector('.gds-dialog-x'), trig = panel.querySelector('.gds-acc-trigger');
  out.panelInert = d.getElementById('hid-btn').closest('[inert]') !== null;
  trig.focus();
  var e1 = k.key(panel, 'Tab', false);
  out.tabFromLastVisibleWraps = e1.defaultPrevented && d.activeElement === x;
  x.focus();
  var e2 = k.key(panel, 'Tab', true);
  out.shiftTabLandsOnVisible = e2.defaultPrevented && d.activeElement === trig;
  m.unmount();
  return out;
};

window.__tests['dialogToaster'] = async function () {
  var k = overlaysKit(frame('Dialog')), d = k.d, h = k.h, G = k.G, out = {};
  var inertBefore = d.querySelectorAll('[inert]').length;
  var m = k.mount(h('div', null,
    h(G.Toaster, null),
    h(G.Dialog, { defaultOpen: true, label: 'Toast' }, h(G.Dialog.Content, null, 'x'))));
  await k.wait(100);
  G.toast({ title: 'Saved', duration: 400, action: { label: 'Undo', onClick: function () {} } });
  await k.wait(100);
  var region = d.querySelector('.gds-toaster');
  out.toasterRendered = !!region && !!region.querySelector('.gds-toast');
  out.toasterNotInert = !!region && !region.inert && !region.closest('[inert]');
  out.dialogOpenAndPageInert = !!d.querySelector('[role=dialog]');
  m.unmount();
  await k.wait();
  var n = k.mount(h('div', null,
    h('div', { id: 'dt-side' }, h('nav', { id: 'dt-nav' }, 'Nav'), h(G.Toaster, null)),
    h('main', null, h(G.Dialog, { defaultOpen: true, label: 'Nested' }, h(G.Dialog.Content, null, 'x')))));
  await k.wait(100);
  var nested = d.querySelector('#dt-side .gds-toaster');
  out.nestedToasterNotInert = !!nested && !nested.closest('[inert]');
  out.nestedSiblingInert = d.getElementById('dt-nav').inert === true;
  n.unmount();
  await k.wait();
  out.nestedRestored = d.querySelectorAll('[inert]').length === inertBefore;
  return out;
};

window.__tests['popover'] = async function () {
  var k = overlaysKit(frame('Popover')), d = k.d, h = k.h, G = k.G, out = {};
  var clicks = 0, veto = false;
  var m = k.mount(h('div', { id: 'pop-app' },
    h(G.Popover, { label: 'Form', trigger: h('button', { id: 'pop-trg', onClick: function (e) { clicks++; if (veto) e.preventDefault(); } }, 'Open') },
      h('input', { id: 'pop-in', 'aria-label': 'in' }), h('button', { id: 'pop-last' }, 'Last')),
    h(G.Popover, { label: 'Text', trigger: h('button', { id: 'pop-trg2' }, 'Text') }, h('p', null, 'No controls')),
    h('button', { id: 'pop-out' }, 'Outside')));
  await k.wait(100);
  var trg = d.getElementById('pop-trg'), out1 = d.getElementById('pop-out');
  function pop() { return d.querySelector('#pop-app [role=dialog]'); }

  trg.focus(); trg.click(); await k.wait();
  out.opens = !!pop();
  out.triggerOnClickCalled = clicks === 1;
  out.focusMovesIn = d.activeElement === d.getElementById('pop-in');
  k.key(pop(), 'Escape'); await k.wait();
  out.escapeCloses = !pop();
  out.focusReturnsToTrigger = d.activeElement === trg;

  trg.click(); await k.wait();
  d.getElementById('pop-last').focus();
  out.shiftTabBackToTriggerStaysOpen = (trg.focus(), await k.wait(), !!pop());
  d.getElementById('pop-in').focus();
  out1.focus(); await k.wait();
  out.tabOutCloses = !pop();
  out.focusStaysOutside = d.activeElement === out1;

  veto = true; trg.click(); await k.wait();
  out.preventDefaultKeepsClosed = clicks === 3 && !pop();
  veto = false;

  d.getElementById('pop-trg2').click(); await k.wait();
  out.panelFocusedWithoutControls = d.activeElement === pop() && pop().getAttribute('tabindex') === '-1';
  d.getElementById('pop-trg2').click(); await k.wait();
  out.toggleCloses = !pop();
  out.toggleFocusReturns = d.activeElement === d.getElementById('pop-trg2') || d.activeElement === d.body;
  m.unmount();
  return out;
};

window.__tests['popoverDefaultOpen'] = async function () {
  var k = overlaysKit(frame('Popover')), d = k.d, h = k.h, G = k.G, out = {};
  var m = k.mount(h(k.w.React.StrictMode, null, h('div', { id: 'pdo-app' },
    h('button', { id: 'pdo-before' }, 'Before'),
    h(G.Popover, { defaultOpen: true, label: 'Default', trigger: h('button', { id: 'pdo-trg' }, 'Open') }, h('input', { id: 'pdo-in', 'aria-label': 'in' })))));
  d.getElementById('pdo-before') && d.getElementById('pdo-before').focus();
  await k.wait(100);
  var before = d.getElementById('pdo-before');
  before.focus(); await k.wait();
  var pop = function () { return d.querySelector('#pdo-app [role=dialog]'); };
  out.openOnMount = !!pop();
  out.focusNotStolen = d.activeElement === before;
  k.key(pop(), 'Escape'); await k.wait();
  out.closeWithoutFocusDoesNotMoveFocus = !pop() && d.activeElement === before;
  var trg = d.getElementById('pdo-trg');
  trg.click(); await k.wait();
  out.laterOpenMovesFocus = d.activeElement === d.getElementById('pdo-in');
  k.key(pop(), 'Escape'); await k.wait();
  out.laterCloseReturnsFocus = d.activeElement === trg;
  m.unmount();
  return out;
};

window.__tests['tooltip'] = async function () {
  var k = overlaysKit(frame('Tooltip')), d = k.d, h = k.h, G = k.G, out = {};
  var m = k.mount(h('div', { id: 'tip-app', style: { overflow: 'hidden', width: 120, height: 40, paddingTop: 30, paddingLeft: 40 } },
    h(G.Tooltip, { content: 'Hello', delay: 0 }, h('button', { id: 'tip-btn' }, 'Hi')),
    h(G.Tooltip, { content: 'Below', delay: 0, side: 'bottom' }, h('button', { id: 'tip-btn2' }, 'Lo'))));
  await k.wait(100);
  var btn = d.getElementById('tip-btn'), btn2 = d.getElementById('tip-btn2');
  function tipOf(b) { var id = b.getAttribute('aria-describedby'); return id && d.getElementById(id); }
  out.closedByDefault = !tipOf(btn);
  btn.focus(); await k.wait(100);
  var tip = tipOf(btn);
  out.opens = !!tip && tip.getAttribute('role') === 'tooltip';
  out.parentIsBody = !!tip && tip.parentNode === d.body;
  out.outsideClippingParent = !!tip && !d.getElementById('tip-app').contains(tip);
  var b = btn.getBoundingClientRect(), r = tip.getBoundingClientRect();
  out.centeredAbove = Math.abs((r.left + r.width / 2) - (b.left + b.width / 2)) < 2 && r.bottom <= b.top && b.top - r.bottom < 10;
  btn2.focus(); await k.wait(100);
  var tip2 = tipOf(btn2);
  var b2 = btn2.getBoundingClientRect(), r2 = tip2.getBoundingClientRect();
  out.belowSide = !tipOf(btn) && tip2.parentNode === d.body && r2.top >= b2.bottom && r2.top - b2.bottom < 10 && Math.abs((r2.left + r2.width / 2) - (b2.left + b2.width / 2)) < 2;
  k.key(btn2.parentNode, 'Escape'); await k.wait();
  out.escapeHides = !tipOf(btn2) && !d.getElementById(tip2.id);
  btn.focus(); await k.wait(100);
  var id = tipOf(btn).id;
  m.unmount(); await k.wait();
  out.removedOnUnmount = !d.getElementById(id);
  return out;
};

window.__tests['tooltipTheme'] = async function () {
  var k = overlaysKit(frame('Tooltip')), d = k.d, h = k.h, G = k.G, out = {};
  var m = k.mount(h('section', { 'data-gds-theme': 'dark', 'data-gds-density': 'compact' },
    h('div', null, h(G.Tooltip, { content: 'Themed', delay: 0 }, h('button', { id: 'tt-btn' }, 'T')))));
  await k.wait(100);
  var btn = d.getElementById('tt-btn');
  btn.focus(); await k.wait(100);
  var tip = d.getElementById(btn.getAttribute('aria-describedby'));
  out.inheritsDark = !!tip && tip.getAttribute('data-gds-theme') === 'dark';
  out.inheritsDensity = !!tip && tip.getAttribute('data-gds-density') === 'compact';
  var probe = d.createElement('div');
  probe.setAttribute('data-gds-theme', 'dark');
  d.body.appendChild(probe);
  var want = getComputedStyle(probe).getPropertyValue('--gds-ink').trim();
  probe.remove();
  out.darkTokensApply = !!tip && !!want && getComputedStyle(tip).getPropertyValue('--gds-ink').trim() === want;
  m.unmount();
  return out;
};

window.__tests['popoverControlled'] = async function () {
  var k = overlaysKit(frame('Popover')), d = k.d, h = k.h, G = k.G, out = {};
  var calls = [], setOpen;
  function Host() {
    var s = k.w.React.useState(false);
    setOpen = s[1];
    return h(G.Popover, {
      open: s[0], label: 'Controlled', trigger: h('button', { id: 'pc-trg' }, 'Open'),
      onOpen: function () { calls.push('open'); }, onClose: function () { calls.push('close'); }
    }, h('input', { id: 'pc-in', 'aria-label': 'in' }));
  }
  var m = k.mount(h('div', { id: 'pc-app' }, h(Host)));
  var pop = function () { return d.querySelector('#pc-app [role=dialog]'); };
  await k.wait(100);
  out.startsClosed = !pop();
  d.getElementById('pc-trg').click(); await k.wait();
  out.clickAsksToOpen = calls.join() === 'open';
  out.staysClosedUntilParentOpens = !pop();
  setOpen(true); await k.wait();
  out.opensFromProp = !!pop();
  out.propChangeDoesNotCall = calls.join() === 'open';
  k.key(pop(), 'Escape'); await k.wait();
  out.escapeAsksToClose = calls.join() === 'open,close';
  out.staysOpenUntilParentCloses = !!pop();
  d.body.dispatchEvent(new k.w.PointerEvent('pointerdown', { bubbles: true })); await k.wait();
  out.outsideClickAsksToClose = calls.join() === 'open,close,close';
  setOpen(false); await k.wait();
  out.closesFromProp = !pop();
  out.propChangeDoesNotCallClose = calls.length === 3;
  m.unmount();
  return out;
};

window.__tests['dialogRef'] = async function () {
  var k = overlaysKit(frame('Dialog')), d = k.d, h = k.h, G = k.G, out = {};
  var calls = [], ref = k.w.React.createRef();
  var m = k.mount(h('div', { id: 'dr-app' }, h(G.Dialog, {
    ref: ref, label: 'By ref',
    onOpen: function () { calls.push('open'); }, onClose: function () { calls.push('close'); }
  }, h(G.Dialog.Content, null, 'x'))));
  var dlg = function () { return d.querySelector('#dr-app [role=dialog]'); };
  await k.wait(100);
  out.handleHasMethods = !!ref.current && typeof ref.current.open === 'function' && typeof ref.current.close === 'function';
  out.startsClosed = !dlg();
  ref.current.open(); await k.wait();
  out.opensByRef = !!dlg();
  ref.current.open(); await k.wait();
  out.openWhenOpenIsIgnored = calls.join() === 'open';
  ref.current.close(); await k.wait();
  out.closesByRef = !dlg();
  out.callbacksRan = calls.join() === 'open,close';
  m.unmount();
  return out;
};

window.__tests['dropdownMenuControlled'] = async function () {
  var k = overlaysKit(frame('DropdownMenu')), d = k.d, h = k.h, G = k.G, out = {};
  var calls = [], setOpen, ref = k.w.React.createRef();
  function Host() {
    var s = k.w.React.useState(false);
    setOpen = s[1];
    return h(G.DropdownMenu, {
      ref: ref, open: s[0], label: 'Actions', items: [{ label: 'Edit' }, { label: 'Share' }],
      onOpen: function () { calls.push('open'); }, onClose: function () { calls.push('close'); }
    });
  }
  var m = k.mount(h('div', { id: 'dm-app' }, h(Host)));
  var menu = function () { return d.querySelector('#dm-app [role=menu]'); };
  await k.wait(100);
  out.startsClosed = !menu();
  d.querySelector('#dm-app button').click(); await k.wait();
  out.clickAsksToOpen = calls.join() === 'open' && !menu();
  setOpen(true); await k.wait();
  out.opensFromProp = !!menu();
  k.key(menu(), 'Escape'); await k.wait();
  out.escapeAsksToClose = calls.join() === 'open,close' && !!menu();
  setOpen(false); await k.wait();
  out.closesFromProp = !menu() && calls.length === 2;
  ref.current.open(); await k.wait();
  out.refAsksToOpen = calls.join() === 'open,close,open';
  m.unmount();
  return out;
};

window.__tests['menuTypeahead'] = async function () {
  var k = overlaysKit(frame('DropdownMenu')), d = k.d, h = k.h, G = k.G, w = k.w, out = {};
  var m = k.mount(h('div', { id: 'ta-app' }, h(G.DropdownMenu, {
    defaultOpen: true, label: 'Actions',
    items: [{ label: 'Apple' }, { type: 'label', label: 'Group' }, { label: 'Avocado', disabled: true }, { label: 'Banana' }, { type: 'separator' }, { label: 'Apricot' }, { label: 'Cherry' }]
  })));
  await k.wait(150);
  var menu = function () { return d.querySelector('#ta-app [role=menu]'); };
  var cur = function () { return d.activeElement && d.activeElement.textContent; };
  function press(ch, extra) {
    var e = new w.KeyboardEvent('keydown', Object.assign({ key: ch, bubbles: true, cancelable: true }, extra));
    d.activeElement.dispatchEvent(e);
    return e;
  }
  function reset() { return k.wait(750); }
  menu().querySelector('[role=menuitem]').focus();
  out.startsOnFirst = cur() === 'Apple';
  press('b'); out.movesToMatch = cur() === 'Banana';
  await reset(); press('C'); out.caseInsensitive = cur() === 'Cherry';
  await reset(); press('c'); out.sameLetterWraps = cur() === 'Cherry';
  await reset(); press('a'); out.repeatedLetterCycles = cur() === 'Apple';
  await reset(); press('a'); out.skipsDisabled = cur() === 'Apricot';
  await reset(); press('a'); press('v'); out.noMatchStays = cur() === 'Apple';
  await reset(); press('a'); press('p'); press('p'); out.prefixGrows = cur() === 'Apple';
  await reset(); press('g'); out.skipsLabels = cur() === 'Apple';
  await reset(); press('b'); await k.wait(300); press('a'); out.bufferKeptWithin700 = cur() === 'Banana';
  await reset(); press('c', { ctrlKey: true }); out.ctrlIgnored = cur() === 'Banana';
  press('c', { metaKey: true }); out.metaIgnored = cur() === 'Banana';
  out.spaceIgnored = !press(' ').defaultPrevented;
  out.menuStaysOpen = !!menu();
  m.unmount();
  return out;
};

window.__tests['tooltipControlled'] = async function () {
  var k = overlaysKit(frame('Tooltip')), d = k.d, h = k.h, G = k.G, out = {};
  var calls = [], setOpen;
  function Host() {
    var s = k.w.React.useState(false);
    setOpen = s[1];
    return h(G.Tooltip, {
      open: s[0], content: 'Controlled tip', delay: 0,
      onOpen: function () { calls.push('open'); }, onClose: function () { calls.push('close'); }
    }, h('button', { id: 'tc-btn' }, 'T'));
  }
  var m = k.mount(h(Host));
  var tip = function () {
    return Array.prototype.find.call(d.querySelectorAll('[role=tooltip]'), function (el) { return el.textContent === 'Controlled tip'; });
  };
  var btn = function () { return d.getElementById('tc-btn'); };
  await k.wait(100);
  out.startsClosed = !tip();
  btn().focus(); await k.wait(100);
  out.focusAsksToOpen = calls.join() === 'open' && !tip();
  setOpen(true); await k.wait();
  out.opensFromProp = !!tip() && btn().getAttribute('aria-describedby') === tip().id;
  btn().blur(); await k.wait();
  out.blurAsksToClose = calls.join() === 'open,close' && !!tip();
  setOpen(false); await k.wait();
  out.closesFromProp = !tip() && calls.length === 2;
  m.unmount();
  return out;
};

window.__tests['alertDialogBusyRef'] = async function () {
  var k = overlaysKit(frame('AlertDialog')), d = k.d, h = k.h, G = k.G, out = {};
  var ref = k.w.React.createRef(), finish, closes = 0;
  var m = k.mount(h('div', { id: 'adb-app' }, h(G.AlertDialog, {
    ref: ref, title: 'Busy', description: 'Wait', actionLabel: 'Go',
    onAction: function () { return new Promise(function (r) { finish = r; }); },
    onClose: function () { closes++; }
  })));
  var dlg = function () { return d.querySelector('#adb-app [role=alertdialog]'); };
  await k.wait(100);
  ref.current.open(); await k.wait();
  out.opensByRef = !!dlg();
  dlg().querySelector('.gds-dialog-foot .gds-btn--primary').click(); await k.wait();
  ref.current.close(); await k.wait();
  out.staysOpenWhileBusy = !!dlg() && closes === 0;
  finish(); await k.wait(100);
  out.closesWhenDone = !dlg() && closes === 1;
  m.unmount();
  return out;
};

window.__tests['pickerControlledRefuse'] = async function () {
  var k = overlaysKit(frame('InputDate')), d = k.d, h = k.h, G = k.G, out = {};
  var closes = 0;
  var m = k.mount(h('div', { id: 'pcr-app' }, h(G.InputDate, {
    'aria-label': 'Day', open: true, defaultValue: '2026-12-16', onClose: function () { closes++; }
  })));
  var pop = function () { return d.querySelector('#pcr-app [role=dialog]'); };
  await k.wait(100);
  out.opensFromProp = !!pop();
  var shown = pop().textContent;
  var next = Array.prototype.find.call(pop().querySelectorAll('button'), function (b) { return /next|pr.xim/i.test(b.getAttribute('aria-label') || ''); });
  next.click(); await k.wait();
  var moved = pop().textContent;
  out.navigates = moved !== shown;
  d.querySelector('#pcr-app button[role=combobox]').focus();
  k.key(d.querySelector('#pcr-app .gds-pop-wrap'), 'Escape'); await k.wait();
  out.escapeAsksToClose = closes === 1;
  out.staysOpen = !!pop();
  out.keepsMonthView = !!pop() && pop().textContent === moved;
  m.unmount();
  return out;
};

window.__tests['dropdownMenuRefClose'] = async function () {
  var k = overlaysKit(frame('DropdownMenu')), d = k.d, h = k.h, G = k.G, out = {};
  var ref = k.w.React.createRef();
  var m = k.mount(h('div', { id: 'dmr-app' }, h(G.DropdownMenu, { ref: ref, label: 'Actions', items: [{ label: 'Edit' }] })));
  var menu = function () { return d.querySelector('#dmr-app [role=menu]'); };
  var trg = function () { return d.querySelector('#dmr-app button[aria-haspopup=menu]'); };
  await k.wait(100);
  ref.current.open(); await k.wait();
  out.refOpenMovesFocusIn = !!menu() && menu().contains(d.activeElement);
  ref.current.close(); await k.wait();
  out.closed = !menu();
  out.focusBackOnTrigger = d.activeElement === trg();
  m.unmount();
  return out;
};

window.__tests['notificationCenterRefClose'] = async function () {
  var k = overlaysKit(frame('NotificationCenter')), d = k.d, h = k.h, G = k.G, out = {};
  var ref = k.w.React.createRef();
  var m = k.mount(h('div', { id: 'ncr-app' }, h(G.NotificationCenter, { ref: ref, items: [{ id: 1, title: 'One' }] })));
  var bell = function () { return d.querySelector('#ncr-app .gds-nc-bell'); };
  await k.wait(100);
  ref.current.open(); await k.wait(100);
  var panel = d.querySelector('#ncr-app [role=dialog]');
  out.opens = !!panel;
  out.focusInside = !!panel && panel.contains(d.activeElement);
  ref.current.close(); await k.wait(100);
  out.closes = !d.querySelector('#ncr-app [role=dialog]');
  out.focusBackOnBell = d.activeElement === bell();
  m.unmount();
  return out;
};

window.__tests['dialogParts'] = async function () {
  var k = overlaysKit(frame('Dialog')), d = k.d, h = k.h, G = k.G, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { throw new Error('dialogParts: ' + name); } }
  var m = k.mount(h(G.Dialog, { defaultOpen: true, label: 'Fallback' },
    h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Rename file')),
    h(G.Dialog.Content, null, h(G.Dialog.Description, null, 'Pick a new name.'), h('input', { 'aria-label': 'Name' }))));
  await k.wait(100);
  var panel = m.host.querySelector('[role=dialog]'), title = m.host.querySelector('.gds-dialog-title'), desc = m.host.querySelector('.gds-dialog-desc');
  expect('titleHasId', !!title && !!title.id);
  expect('labelledbyIsTitle', panel.getAttribute('aria-labelledby') === title.id);
  expect('describedbyIsDescription', !!desc && !!desc.id && panel.getAttribute('aria-describedby') === desc.id);
  expect('titleTextIsName', title.textContent === 'Rename file');
  expect('labelNotUsedWithTitle', !panel.hasAttribute('aria-label'));
  m.unmount();

  m = k.mount(h(G.Dialog, { defaultOpen: true, label: 'Plain dialog' }, h(G.Dialog.Content, null, 'x')));
  await k.wait(100);
  panel = m.host.querySelector('[role=dialog]');
  expect('labelFallback', panel.getAttribute('aria-label') === 'Plain dialog' && !panel.hasAttribute('aria-labelledby'));
  expect('noDescribedbyWithoutPart', !panel.hasAttribute('aria-describedby'));
  expect('closeButtonWithoutHeader', !!panel.querySelector('.gds-dialog-x'));
  m.unmount();

  m = k.mount(h(G.Dialog, { defaultOpen: true, label: 'No X', showClose: false }, h(G.Dialog.Content, null, 'x')));
  await k.wait(100);
  expect('noCloseButtonWhenHidden', !m.host.querySelector('.gds-dialog-x'));
  m.unmount();
  return out;
};

window.__tests['dialogInitialRing'] = async function () {
  var k = overlaysKit(frame('AlertDialog')), d = k.d, h = k.h, G = k.G, w = k.w, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { throw new Error('dialogInitialRing: ' + name); } }
  function press(el) {
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (type) {
      var Ctor = type.indexOf('pointer') === 0 ? w.PointerEvent : w.MouseEvent;
      el.dispatchEvent(new Ctor(type, { bubbles: true, cancelable: true, composed: true }));
    });
  }
  function cancel() { return d.querySelector('#dir-app [role=alertdialog] .gds-btn'); }
  function ringed(el) {
    var style = w.getComputedStyle(el);

    return el.hasAttribute('data-focus-ring') && style.outlineStyle === 'solid' && style.outlineWidth === '2px';
  }
  var m = k.mount(h('div', { id: 'dir-app' }, h(G.AlertDialog, {
    trigger: h('button', { id: 'dir-trg', type: 'button' }, 'Delete'),
    title: 'Delete project?',
    description: 'This cannot be undone.'
  })));
  await k.wait();

  for (var round = 1; round <= 2; round++) {
    press(d.getElementById('dir-trg')); await k.wait();
    expect('opened' + round, !!cancel());
    expect('focused' + round, d.activeElement === cancel());
    expect('ring' + round, ringed(cancel()));
    press(d.querySelector('#dir-app [role=alertdialog] .gds-dialog-title')); await k.wait();
    expect('pointerClears' + round, !cancel().hasAttribute('data-focus-ring'));
    cancel().click(); await k.wait();
    expect('closed' + round, !cancel());
  }

  press(d.getElementById('dir-trg')); await k.wait();
  d.querySelectorAll('#dir-app [role=alertdialog] .gds-btn')[1].focus();
  expect('blurClears', !d.querySelector('#dir-app [data-focus-ring]'));
  m.unmount();
  return out;
};

window.__tests['partsWarnings'] = async function () {
  var k = overlaysKit(frame('Dialog')), h = k.h, G = k.G, w = k.w, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { throw new Error('partsWarnings: ' + name); } }
  var warns = [], saved = w.console.warn;
  w.__GRID_DEV = true;
  w.console.warn = function (text) { warns.push(String(text)); };
  var m = k.mount(h('div', null,
    h(G.Dialog, { defaultOpen: true }, h(G.Dialog.Content, null, 'x')),
    h(G.AppShell, { sections: [] }, h(G.AppShell.Header, null, 'a'), h(G.AppShell.Header, null, 'b'), 'loose'),
    h(G.AppShell, { sections: [] }, h(G.AppShell.Aside, null, 'a'), h(G.AppShell.Aside, null, 'b'), h(G.AppShell.TabBar, null, 'x'), h(G.AppShell.TabBar, null, 'y'))));
  await k.wait(100);
  m.unmount();
  w.console.warn = saved;
  delete w.__GRID_DEV;
  expect('namelessDialog', warns.some(function (t) { return t.indexOf('Dialog has no accessible name') >= 0; }));
  expect('duplicateAppShell', warns.some(function (t) { return t.indexOf('AppShell uses only the first') >= 0; }));
  expect('looseAppShell', warns.some(function (t) { return t.indexOf('AppShell only renders its parts') >= 0; }));
  expect('onceEach', warns.length === 3);
  return out;
};

async function closePreviewDialog(k) {
  var x = k.d.querySelector('.gds-dialog-x');
  if (x) { x.click(); await k.wait(); }
}

window.__tests['ignoresShortcut'] = async function () {
  var k = overlaysKit(frame('Dialog')), d = k.d, w = k.w, G = k.G, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { throw new Error('ignoresShortcut: ' + name); } }
  await closePreviewDialog(k);
  var result;
  d.addEventListener('keydown', function (e) { result = G.ignoresShortcut(e); });
  var holder = d.createElement('div');
  d.body.appendChild(holder);
  function ignored(el, init, before) {
    var e = new w.KeyboardEvent('keydown', Object.assign({ key: '?', shiftKey: true, bubbles: true, cancelable: true }, init || {}));
    if (before) { el.addEventListener('keydown', before, { once: true }); }
    result = undefined;
    el.dispatchEvent(e);
    return result;
  }
  function add(html, focus) {
    holder.innerHTML = html;
    var el = holder.querySelector('[data-t]');
    if (focus) { el.focus(); }
    return el;
  }
  d.activeElement && d.activeElement.blur && d.activeElement.blur();
  expect('plainBody', ignored(d.body) === false);
  expect('plainDiv', ignored(add('<div data-t>x</div>')) === false);
  expect('plainButton', ignored(add('<button data-t>x</button>', true)) === false);
  expect('shiftAllowed', ignored(add('<div data-t>x</div>'), { shiftKey: true }) === false);

  var typing = {
    input: '<input data-t>', textarea: '<textarea data-t></textarea>', select: '<select data-t><option>a</option></select>',
    contenteditable: '<div data-t contenteditable="true" tabindex="0">x</div>',
    contenteditableChild: '<div contenteditable="true"><span data-t>x</span></div>',
    textbox: '<div data-t role="textbox" tabindex="0">x</div>', combobox: '<div data-t role="combobox" tabindex="0">x</div>',
    searchbox: '<div data-t role="searchbox" tabindex="0">x</div>', spinbutton: '<div data-t role="spinbutton" tabindex="0">x</div>',
    listbox: '<div data-t role="listbox" tabindex="0">x</div>', listboxOption: '<div role="listbox"><div data-t role="option" tabindex="0">x</div></div>',
    slider: '<div data-t role="slider" tabindex="0">x</div>'
  };
  Object.keys(typing).forEach(function (name) {
    expect('typing ' + name, ignored(add(typing[name], true)) === true);
  });
  expect('contenteditableFalse', ignored(add('<div data-t contenteditable="false" tabindex="0">x</div>', true)) === false);

  var forms = {
    formInput: '<form><input data-t></form>', formCheckbox: '<form><input type="checkbox" data-t></form>',
    formRadio: '<form><input type="radio" data-t></form>', formButton: '<form><button type="button" data-t>x</button></form>',
    formText: '<form><div><span data-t tabindex="0">x</span></div></form>'
  };
  Object.keys(forms).forEach(function (name) {
    expect('form ' + name, ignored(add(forms[name], true)) === true);
  });

  var field = add('<input data-t>', true);
  expect('activeElement', ignored(d.body) === true);
  field.blur();
  expect('afterBlur', ignored(d.body) === false);

  expect('composing', ignored(add('<div data-t>x</div>'), { isComposing: true }) === true);
  expect('keyCode229', ignored(add('<div data-t>x</div>'), { keyCode: 229 }) === true);
  expect('repeat', ignored(add('<div data-t>x</div>'), { repeat: true }) === true);
  expect('defaultPrevented', ignored(add('<div data-t>x</div>'), {}, function (e) { e.preventDefault(); }) === true);
  expect('ctrl', ignored(add('<div data-t>x</div>'), { ctrlKey: true }) === true);
  expect('meta', ignored(add('<div data-t>x</div>'), { metaKey: true }) === true);
  expect('alt', ignored(add('<div data-t>x</div>'), { key: 'ArrowUp', shiftKey: false, altKey: true }) === true);
  expect('ctrlK', ignored(add('<div data-t>x</div>'), { key: 'k', shiftKey: false, ctrlKey: true }) === true);
  expect('metaK', ignored(add('<div data-t>x</div>'), { key: 'k', shiftKey: false, metaKey: true }) === true);
  expect('altGraph', ignored(add('<div data-t>x</div>'), { key: '?', shiftKey: false, ctrlKey: true, altKey: true, modifierAltGraph: true }) === false);
  expect('ctrlAltWithoutAltGraph', ignored(add('<div data-t>x</div>'), { ctrlKey: true, altKey: true }) === true);
  expect('altGraphWithMeta', ignored(add('<div data-t>x</div>'), { metaKey: true, modifierAltGraph: true }) === true);
  var mac = /Mac|iPhone|iPad/.test(w.navigator.platform);
  expect('optionSymbol', ignored(add('<div data-t>x</div>'), { key: '/', shiftKey: false, altKey: true }) === !mac);
  expect('optionNamedKey', ignored(add('<div data-t>x</div>'), { key: 'Dead', altKey: true }) === true);
  expect('optionCtrl', ignored(add('<div data-t>x</div>'), { key: '/', altKey: true, ctrlKey: true }) === true);

  var modal = d.createElement('div');
  modal.setAttribute('aria-modal', 'true');
  d.body.appendChild(modal);
  expect('modalOpen', ignored(add('<div data-t>x</div>')) === true);
  modal.remove();
  expect('modalClosed', ignored(add('<div data-t>x</div>')) === false);
  holder.remove();
  return out;
};

window.__tests['keyboardShortcuts'] = async function () {
  var k = overlaysKit(frame('Dialog')), d = k.d, h = k.h, G = k.G, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { throw new Error('keyboardShortcuts: ' + name); } }
  await closePreviewDialog(k);
  var opened = 0, closed = 0, ref = { current: null };
  var groups = [
    { label: 'Site-wide', items: [
      { label: 'Open command palette', keys: '\u2318K' },
      { label: 'Go to dashboard', keys: 'G D' },
      { label: 'Open', keys: ['O', '\u21b5'] }] },
    { label: 'Lists', items: [{ label: 'Move down', keys: 'J' }] }];
  var m = k.mount(h('div', null,
    h('input', { id: 'ks-field' }),
    h('form', null, h('input', { type: 'checkbox', id: 'ks-check' })),
    h('button', { id: 'ks-btn' }, 'plain'),
    h(G.KeyboardShortcuts, { ref: ref, groups: groups, onOpen: function () { opened++; }, onClose: function () { closed++; } })));
  function dlg() { return d.querySelector('[role=dialog]'); }
  function press(el, key, init) {
    var e = new k.w.KeyboardEvent('keydown', Object.assign({ key: key, shiftKey: key === '?', bubbles: true, cancelable: true }, init || {}));
    el.dispatchEvent(e);
    return e;
  }
  await k.wait();
  expect('closedAtStart', !dlg());

  d.getElementById('ks-field').focus();
  press(d.activeElement, '?'); await k.wait();
  expect('typingDoesNotOpen', !dlg());
  d.getElementById('ks-check').focus();
  press(d.activeElement, '?'); await k.wait();
  expect('formDoesNotOpen', !dlg());
  d.getElementById('ks-btn').focus();
  press(d.activeElement, '?', { ctrlKey: true }); await k.wait();
  expect('ctrlDoesNotOpen', !dlg());
  press(d.activeElement, '?', { repeat: true }); await k.wait();
  expect('repeatDoesNotOpen', !dlg());
  expect('noCallbacksYet', opened === 0);

  var e = press(d.activeElement, '?'); await k.wait();
  expect('hotkeyOpens', !!dlg() && e.defaultPrevented);
  expect('onOpen', opened === 1);
  expect('named', dlg().getAttribute('aria-labelledby') && d.getElementById(dlg().getAttribute('aria-labelledby')).textContent === 'Keyboard shortcuts');
  var rows = dlg().querySelectorAll('.gds-shortcuts-row');
  expect('rows', rows.length === 4);
  expect('groups', dlg().querySelectorAll('section.gds-shortcuts-group').length === 2);
  var caps = Array.prototype.map.call(rows[1].querySelectorAll('.gds-kbd'), function (c) { return c.textContent; }).join('|');
  expect('sequenceCaps', caps === 'G|D');
  expect('capsHidden', rows[1].querySelector('.gds-shortcuts-keys').getAttribute('aria-hidden') === 'true');
  function read(row) { return row.querySelector('.gds-shortcuts-label').textContent + row.querySelector('.gds-sr').textContent; }
  expect('readSequence', read(rows[1]) === 'Go to dashboard: G then D');
  expect('readSymbol', read(rows[0]) === 'Open command palette: Command K');
  expect('readAlternatives', read(rows[2]) === 'Open: O or Enter');
  expect('orShown', rows[2].querySelector('.gds-shortcuts-or').textContent === 'or');
  expect('altCaps', rows[2].querySelectorAll('.gds-kbd').length === 2);

  press(dlg(), 'Escape'); await k.wait();
  expect('escCloses', !dlg() && closed === 1);
  ref.current.open(); await k.wait();
  expect('refOpens', !!dlg() && opened === 2);
  ref.current.close(); await k.wait();
  expect('refCloses', !dlg() && closed === 2);
  m.unmount();

  var off = k.mount(h(G.KeyboardShortcuts, { hotkey: false, groups: groups }));
  press(d.body, '?'); await k.wait();
  expect('hotkeyOff', !dlg());
  off.unmount();
  var custom = k.mount(h(G.KeyboardShortcuts, { hotkey: 'h', title: 'Atalhos', groups: groups }));
  press(d.body, '?'); await k.wait();
  expect('otherKeyIgnored', !dlg());
  press(d.body, 'h'); await k.wait();
  expect('customHotkey', !!dlg() && dlg().querySelector('.gds-dialog-title').textContent === 'Atalhos');
  custom.unmount();
  return out;
};

window.__tests['keyboardShortcutsPreview'] = async function () {
  var k = overlaysKit(frame('KeyboardShortcuts')), d = k.d, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { throw new Error('keyboardShortcutsPreview: ' + name); } }
  function press(el, key) { el.dispatchEvent(new k.w.KeyboardEvent('keydown', { key: key, bubbles: true, cancelable: true })); }
  var last = d.getElementById('last').textContent;
  expect('openAtStart', !!d.querySelector('[role=dialog]'));
  press(d.body, 'n'); await k.wait();
  expect('modalBlocksSequence', d.getElementById('last').textContent === last);
  d.querySelector('.gds-dialog-x').click(); await k.wait();
  var field = d.createElement('input');
  var form = d.createElement('form');
  var box = d.createElement('input');
  box.type = 'checkbox';
  form.appendChild(box);
  d.body.appendChild(field);
  d.body.appendChild(form);
  field.focus();
  press(field, 'n'); press(field, 'g'); press(field, 'd'); await k.wait();
  expect('typingBlocksSequence', d.getElementById('last').textContent === last);
  box.focus();
  press(box, 'n'); await k.wait();
  expect('formBlocksSequence', d.getElementById('last').textContent === last);
  field.remove();
  form.remove();
  press(d.body, 'g'); press(d.body, 'd'); await k.wait();
  expect('sequenceRuns', d.getElementById('last').textContent === 'Ran: Dashboard');
  press(d.body, 'n'); await k.wait();
  expect('singleKeyRuns', d.getElementById('last').textContent === 'Ran: New project');
  return out;
};
