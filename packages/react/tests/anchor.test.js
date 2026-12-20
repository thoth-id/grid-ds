window.__tests = window.__tests || {};

function anchorKit(w) {
  var d = w.document, h = w.React.createElement;
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  function mount(node) {
    var host = d.createElement('div');
    d.body.appendChild(host);
    var root = w.ReactDOM.createRoot(host);
    root.render(node);
    return { host: host, unmount: function () { root.unmount(); host.remove(); } };
  }
  function key(el, k) {
    el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  }
  function down(el) {
    el.dispatchEvent(new w.PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'mouse' }));
  }
  function panel(sel) { return d.querySelector(sel || '[data-place]'); }
  function anchor(G, props, content) {
    return h(G.Anchor, props,
      h(G.Anchor.Trigger, null, h('button', { id: props.id, type: 'button' }, 'Open')),
      h(G.Anchor.Content, { role: 'dialog', label: 'Panel', style: content || { width: 120, height: 60 } }, h('input', { 'aria-label': 'in', id: props.id + '-in' })));
  }
  return { w: w, d: d, h: h, G: w.Grid, wait: wait, mount: mount, key: key, down: down, panel: panel, anchor: anchor };
}

window.__tests['anchor'] = async function () {
  var k = anchorKit(frame('Anchor')), d = k.d, h = k.h, G = k.G, out = {};
  var opens = 0, closes = 0, ref = { current: null };
  var m = k.mount(h('div', { id: 'an-app', style: { padding: 40 } },
    h(G.Anchor, { ref: ref, onOpen: function () { opens++; }, onClose: function () { closes++; } },
      h(G.Anchor.Trigger, null, h('button', { id: 'an-trg', type: 'button' }, 'Open')),
      h(G.Anchor.Content, { role: 'dialog', label: 'Panel' }, h('input', { 'aria-label': 'in', id: 'an-in' }))),
    h('button', { id: 'an-out', type: 'button' }, 'Outside')));
  await k.wait(100);
  var trg = d.getElementById('an-trg'), outside = d.getElementById('an-out');
  function pop() { return d.querySelector('#an-app [role=dialog]'); }

  out.startsClosed = !pop() && trg.getAttribute('aria-expanded') === 'false';
  trg.focus(); trg.click(); await k.wait();
  out.opensOnClick = !!pop() && opens === 1;
  out.ariaExpanded = trg.getAttribute('aria-expanded') === 'true';
  out.ariaControls = trg.getAttribute('aria-controls') === pop().id;
  out.hasPopupFromRole = trg.getAttribute('aria-haspopup') === 'dialog';
  out.focusMovesIn = d.activeElement === d.getElementById('an-in');
  out.unstyled = getComputedStyle(pop()).borderTopWidth === '0px' && getComputedStyle(pop()).boxShadow === 'none';
  k.key(pop(), 'Escape'); await k.wait();
  out.escapeCloses = !pop() && closes === 1;
  out.focusReturns = d.activeElement === trg;

  trg.click(); await k.wait();
  k.down(outside); await k.wait();
  out.outsidePressCloses = !pop() && closes === 2;

  trg.click(); await k.wait();
  outside.focus(); await k.wait();
  out.focusOutCloses = !pop() && d.activeElement === outside;

  ref.current.open(); await k.wait();
  out.refOpens = !!pop();
  ref.current.close(); await k.wait();
  out.refCloses = !pop();
  m.unmount();

  var lbl = k.mount(h('div', { id: 'an-lbl' }, h(G.Anchor, { defaultOpen: true },
    h(G.Anchor.Trigger, null, h('button', { type: 'button' }, 'x')),
    h(G.Anchor.Content, { label: 'Named' }, 'body'))));
  await k.wait(100);
  out.labelWithoutRoleIsGroup = d.querySelector('#an-lbl [aria-label=Named]').getAttribute('role') === 'group';
  lbl.unmount();

  var s = [false], log = [];
  function view() {
    return h('div', { id: 'an-ctl' }, h(G.Anchor, { open: s[0], onOpen: function () { log.push('open'); }, onClose: function () { log.push('close'); } },
      h(G.Anchor.Trigger, null, h('button', { id: 'ac-trg', type: 'button' }, 'Open')),
      h(G.Anchor.Content, null, 'body')));
  }
  var root = k.mount(view());
  await k.wait(100);
  d.getElementById('ac-trg').click(); await k.wait();
  out.controlledAsksOnly = log.join() === 'open' && !d.querySelector('#an-ctl [data-place]');
  root.unmount();

  var hm = k.mount(h('div', { id: 'an-hv', style: { padding: 40 } },
    h('button', { id: 'an-before', type: 'button' }, 'Before'),
    h(G.Anchor, { mode: 'hover' },
      h(G.Anchor.Trigger, null, h('button', { id: 'hv-trg', type: 'button' }, 'Hover')),
      h(G.Anchor.Content, null, h('input', { 'aria-label': 'x' })))));
  await k.wait(100);
  d.getElementById('an-before').focus();
  var wrap = d.querySelector('#an-hv .gds-pop-wrap');
  wrap.dispatchEvent(new k.w.MouseEvent('mouseover', { bubbles: true }));
  wrap.dispatchEvent(new k.w.MouseEvent('mouseenter', { bubbles: false }));
  await k.wait(450);
  out.hoverOpens = !!d.querySelector('#an-hv [data-place]');
  out.hoverKeepsFocus = d.activeElement === d.getElementById('an-before');
  out.hoverDescribes = !!d.getElementById('hv-trg').getAttribute('aria-describedby') && d.getElementById('hv-trg').getAttribute('aria-expanded') === null;
  hm.unmount();
  return out;
};

window.__tests['anchorFlip'] = async function () {
  var k = anchorKit(frame('Anchor')), d = k.d, h = k.h, G = k.G, w = k.w, out = {};
  var vh = w.innerHeight, vw = w.innerWidth;
  function at(id, style, props, content) {
    return h('div', { style: Object.assign({ position: 'fixed' }, style) }, k.anchor(G, Object.assign({ id: id, defaultOpen: true }, props), content));
  }
  var m = k.mount(h('div', { id: 'af-app' },
    at('af-room', { top: 8, left: 8 }),
    at('af-low', { bottom: 8, left: 8 }),
    at('af-still', { bottom: 8, left: 200 }, { flip: false }),
    at('af-right', { top: 8, right: 0 }, null, { width: 200, height: 40 }),
    at('af-side', { top: 100, right: 0 }, { side: 'right' }, { width: 100, height: 40 })));
  await k.wait(150);
  function box(id) { return d.getElementById(id).closest('.gds-pop-wrap'); }
  function pn(id) { return box(id).querySelector('[data-place]'); }
  function rect(el) { return el.getBoundingClientRect(); }

  out.fitsStaysBelow = pn('af-room').dataset.side === 'bottom' && pn('af-room').style.translate === '';
  out.fitsNotMoved = Math.round(rect(pn('af-room')).top - rect(d.getElementById('af-room')).bottom) === 4;
  out.flipsUp = pn('af-low').dataset.side === 'top' && rect(pn('af-low')).bottom <= rect(d.getElementById('af-low')).top + 0.5;
  out.flippedGapIsOffset = Math.round(rect(d.getElementById('af-low')).top - rect(pn('af-low')).bottom) === 4;
  out.flipOffStaysBelow = pn('af-still').dataset.side === 'bottom' && rect(pn('af-still')).top > rect(d.getElementById('af-still')).bottom;
  out.shiftsInside = rect(pn('af-right')).right <= vw && rect(pn('af-right')).left >= 0;
  out.sideFlipsLeft = pn('af-side').dataset.side === 'left' && rect(pn('af-side')).right <= rect(d.getElementById('af-side')).left + 0.5;
  out.shiftKeepsEdgeMargin = vw - rect(pn('af-right')).right >= 8 - 0.5;
  m.unmount();

  var pm = k.mount(h('div', { id: 'af-pop', style: { position: 'fixed', bottom: 8, left: 8 } },
    h(G.Popover, { defaultOpen: true, label: 'P', trigger: h('button', { id: 'af-pop-trg', type: 'button' }, 'Open') }, 'Body')));
  await k.wait(400);
  var popPanel = d.querySelector('#af-pop .gds-popover');
  popPanel.getAnimations().forEach(function (a) { a.finish(); });
  out.popoverKeepsPopClass = popPanel.classList.contains('gds-pop');
  out.popoverFlipGapIsOffset = popPanel.dataset.side === 'top' && Math.round(rect(d.getElementById('af-pop-trg')).top - rect(popPanel).bottom) === 4;
  pm.unmount();

  var pad = k.mount(h('div', { id: 'af-scroll' },
    h('div', { style: { height: vh * 2 } }),
    h('div', { style: { position: 'absolute', top: vh, left: 8 } },
      k.anchor(G, { id: 'as', defaultOpen: true }))));
  await k.wait(100);
  async function scrollTo(y) { w.scrollTo(0, y); w.dispatchEvent(new w.Event('scroll')); await k.wait(100); }
  await scrollTo(vh - 20);
  var far = d.getElementById('as').closest('.gds-pop-wrap').querySelector('[data-place]');
  out.scrolledInStartsBelow = far.dataset.side === 'bottom';
  await scrollTo(40);
  out.scrollFlips = far.dataset.side === 'top';
  await scrollTo(vh - 20);
  out.scrollBackRestores = far.dataset.side === 'bottom' && far.style.translate === '';
  pad.unmount();
  return out;
};

window.__tests['anchorPickerFlip'] = async function () {
  var k = anchorKit(frame('InputSelect')), d = k.d, h = k.h, G = k.G, w = k.w, out = {};
  var opts = [];
  for (var i = 0; i < 12; i++) { opts.push({ value: 'v' + i, label: 'Option ' + i }); }
  var m = k.mount(h('div', { id: 'pf-app' },
    h('div', { style: { position: 'fixed', bottom: 8, left: 8, width: 200 } }, h(G.Input.Select, { 'aria-label': 'Low', options: opts, defaultOpen: true })),
    h('div', { style: { position: 'fixed', top: 8, left: 8, width: 200 } }, h(G.Input.Select, { 'aria-label': 'High', options: opts, defaultOpen: true }))));
  await k.wait(150);
  var pops = d.querySelectorAll('#pf-app .gds-pop');
  var low = pops[0], high = pops[1];
  var trgLow = d.querySelector('#pf-app [aria-label=Low]');
  out.highStaysBelow = high.dataset.side === 'bottom';
  out.lowFlipsUp = low.dataset.side === 'top' && low.getBoundingClientRect().bottom <= trgLow.getBoundingClientRect().top + 0.5;
  out.lowInViewport = low.getBoundingClientRect().top >= 0;
  m.unmount();
  return out;
};
