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
        title: 'Outer',
        trigger: h('button', { id: 'dlg-trg', onClick: function () { clicks++; } }, 'Open'),
        footer: h('button', { id: 'dlg-ok', type: 'button' }, 'OK')
      },
        h('details', null, h('summary', { id: 'dlg-sum' }, 'More'), 'x'),
        h('div', { id: 'dlg-ce', contentEditable: 'true', suppressContentEditableWarning: true }, 'edit'),
        h('div', { contentEditable: 'false' }, 'no'),
        h('select', { disabled: true }, h('option', null, 'a')),
        h('textarea', { disabled: true }),
        h('span', { id: 'dlg-pos', tabIndex: 2 }, 'p'),
        h(G.Dialog, { title: 'Inner', trigger: h('button', { id: 'dlg-inner-trg' }, 'Inner') }, h('input', { id: 'dlg-inner-in', 'aria-label': 'in' }))))));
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
  var m = k.mount(h(G.Dialog, { defaultOpen: true, alert: true, title: 'Trap' },
    h('span', { id: 'trap-a', tabIndex: 0 }, 'a'),
    h('iframe', { id: 'trap-frame', title: 'f' }),
    h('select', { disabled: true }, h('option', null, 'x')),
    h('textarea', { disabled: true }),
    h('div', { contentEditable: 'false', tabIndex: -1 }, 'no')));
  await k.wait(100);
  var panel = d.querySelector('[role=alertdialog]'), a = d.getElementById('trap-a'), fr = d.getElementById('trap-frame');
  out.iframeIsLast = (function () { fr.focus(); var e = k.key(panel, 'Tab', false); return e.defaultPrevented && d.activeElement === a; })();
  out.skipsDisabledAndNegative = (function () { a.focus(); var e = k.key(panel, 'Tab', true); return e.defaultPrevented && d.activeElement === fr; })();
  m.unmount();
  return out;
};

window.__tests['dialogHidden'] = async function () {
  var k = overlaysKit(frame('Dialog')), d = k.d, h = k.h, G = k.G, out = {};
  var m = k.mount(h(G.Dialog, { defaultOpen: true, title: 'Hidden' },
    h('input', { id: 'hid-in', 'aria-label': 'in' }),
    h(G.Accordion, { items: [{ value: 'a', title: 'Closed', content: h('button', { id: 'hid-btn' }, 'Inside') }] })));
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
  var m = k.mount(h('div', null,
    h(G.Toaster, null),
    h(G.Dialog, { defaultOpen: true, title: 'Toast' }, 'x')));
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
    h('main', null, h(G.Dialog, { defaultOpen: true, title: 'Nested' }, 'x'))));
  await k.wait(100);
  var nested = d.querySelector('#dt-side .gds-toaster');
  out.nestedToasterNotInert = !!nested && !nested.closest('[inert]');
  out.nestedSiblingInert = d.getElementById('dt-nav').inert === true;
  n.unmount();
  await k.wait();
  out.nestedRestored = !d.querySelector('[inert]');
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
