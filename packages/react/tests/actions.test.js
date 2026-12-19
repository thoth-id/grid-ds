window.__tests = window.__tests || {};

window.__tests['controls'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };
  var out = {};
  function key(w, el, k, extra) { el.dispatchEvent(new w.KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, extra))); }
  function keyUp(w, el, k) { el.dispatchEvent(new w.KeyboardEvent('keyup', { key: k, bubbles: true, cancelable: true })); }
  function ptr(w, el, type) { el.dispatchEvent(new w.PointerEvent(type, { pointerId: 1, button: 0, bubbles: true, cancelable: true })); }

  var wp = frame('Pad'), pd = wp.document;
  var pads = pd.querySelectorAll('#root .gds-padgrid')[0].querySelectorAll('.gds-pad');
  out.pads = pads.length;
  out.padTabStops = Array.prototype.filter.call(pads, function (b) { return b.tabIndex === 0; }).length;
  out.padKbd = pads[0].querySelector('.gds-kbd').textContent;
  out.padPlaying = [pads[1].getAttribute('aria-pressed'), pads[0].getAttribute('aria-pressed'), pads[1].parentNode.querySelectorAll('[role=progressbar]').length];
  out.padSelected = pads[0].getAttribute('aria-current');
  pads[0].click(); await wait();
  out.padTriggerPlays = [pads[0].getAttribute('aria-pressed'), pads[1].getAttribute('aria-pressed')];
  pads[0].focus(); key(wp, pads[0], 'ArrowRight'); await wait();
  out.padRight = pd.activeElement === pads[1] && pads[1].tabIndex === 0 && pads[0].tabIndex === -1;
  key(wp, pads[1], 'ArrowRight'); key(wp, pd.activeElement, 'ArrowRight'); await wait();
  out.padSkipsDisabled = pd.activeElement === pads[0];
  key(wp, pads[0], 'End'); await wait();
  out.padEnd = pd.activeElement === pads[2];
  key(wp, pads[2], 'Home'); await wait();
  out.padHome = pd.activeElement === pads[0];
  key(wp, pads[0], 'Enter', { shiftKey: true }); await wait();
  out.padShiftEnterSelects = [pads[0].getAttribute('aria-current'), pads[0].getAttribute('aria-pressed')];
  pads[2].dispatchEvent(new wp.MouseEvent('contextmenu', { bubbles: true, cancelable: true })); await wait();
  out.padContextSelects = [pads[2].getAttribute('aria-current'), pads[0].getAttribute('aria-current')];
  out.padDisabled = pads[3].disabled;

  var wbt = frame('Button'), bd = wbt.document;
  var blocks = bd.querySelectorAll('.gds-btn--block');
  var bbox = blocks[0].parentNode, bcs = wbt.getComputedStyle(bbox);
  var bcontent = bbox.clientWidth - parseFloat(bcs.paddingLeft) - parseFloat(bcs.paddingRight);
  out.buttonBlock = { count: blocks.length, widths: Array.prototype.map.call(blocks, function (b) { return b.getBoundingClientRect().width; }).join(), container: bcontent, fills: Array.prototype.every.call(blocks, function (b) { return Math.abs(b.getBoundingClientRect().width - bcontent) < 0.5; }), centered: wbt.getComputedStyle(blocks[0]).justifyContent, inline: bd.querySelector('.gds-btn:not(.gds-btn--block)').getBoundingClientRect().width < bcontent };

  var wt = frame('TilePicker'), td = wt.document;
  var groups = td.querySelectorAll('.gds-tiles');
  var win = groups[0].querySelectorAll('.gds-tile');
  out.tileRoles = [groups[0].getAttribute('role'), win[0].getAttribute('role'), groups[1].getAttribute('role'), groups[1].querySelector('.gds-tile').getAttribute('role')];
  out.tileInitial = Array.prototype.map.call(win, function (b) { return b.getAttribute('aria-checked'); }).join();
  out.tileTabStop = Array.prototype.filter.call(win, function (b) { return b.tabIndex === 0; }).length + ':' + win[1].tabIndex;
  win[0].click(); await wait();
  out.tileClick = Array.prototype.map.call(groups[0].querySelectorAll('.gds-tile'), function (b) { return b.getAttribute('aria-checked'); }).join();
  win[0].focus(); key(wt, win[0], 'ArrowRight'); await wait();
  out.tileArrow = td.activeElement === win[1] && win[1].getAttribute('aria-checked');
  key(wt, win[1], 'ArrowRight'); key(wt, td.activeElement, 'ArrowRight'); await wait();
  out.tileSkipsDisabled = td.activeElement === win[0];
  win[0].click(); await wait();
  var multi = groups[1].querySelectorAll('.gds-tile');
  out.checkboxStart = Array.prototype.map.call(multi, function (b) { return b.getAttribute('aria-checked'); }).join();
  multi[0].focus(); key(wt, multi[0], 'ArrowRight'); await wait();
  out.checkboxArrowKeepsValue = [td.activeElement === multi[1], multi[1].getAttribute('aria-checked')];
  multi[1].click(); await wait();
  multi[0].click(); await wait();
  out.checkboxToggled = Array.prototype.map.call(multi, function (b) { return b.getAttribute('aria-checked'); }).join();
  var icons = groups[2].querySelectorAll('.gds-tile');
  out.iconTiles = icons.length;
  out.iconLabel = icons[0].getAttribute('aria-label');
  icons[3].click(); await wait();
  out.iconSelected = icons[3].getAttribute('aria-checked') + ':' + icons[2].getAttribute('aria-checked');
  icons[3].focus(); key(wt, icons[3], 'ArrowDown'); await wait();
  out.iconDown = td.activeElement === icons[11] || td.activeElement === icons[3 + Math.round(groups[2].getBoundingClientRect().width / icons[0].getBoundingClientRect().width)];

  var wh = frame('HoldButton'), hd = wh.document;
  var btns = hd.querySelectorAll('.gds-hold');
  var b = btns[0];
  out.holdStart = b.getAttribute('aria-pressed');
  b.setPointerCapture = function () {};
  ptr(wh, b, 'pointerdown'); await wait(20);
  out.holdOnAtOnce = b.getAttribute('aria-pressed') + ' ' + hd.querySelector('.cap').textContent.split(': ')[1];
  await wait(80); ptr(wh, b, 'pointerup'); await wait(30);
  out.holdTapLatches = b.getAttribute('aria-pressed') + ' ' + hd.querySelector('.cap').textContent.split(': ')[1];
  ptr(wh, b, 'pointerdown'); await wait(20);
  out.holdLatchedDown = b.getAttribute('aria-pressed');
  await wait(60); ptr(wh, b, 'pointerup'); await wait(30);
  out.holdSecondTapUnlatches = b.getAttribute('aria-pressed') + ' ' + hd.querySelector('.cap').textContent.split(': ')[1];
  ptr(wh, b, 'pointerdown'); await wait(400);
  out.holdStillOn = b.getAttribute('aria-pressed');
  ptr(wh, b, 'pointerup'); await wait(30);
  out.holdReleased = b.getAttribute('aria-pressed') + ' ' + hd.querySelector('.cap').textContent.split(': ')[1];
  b.focus(); key(wh, b, ' '); key(wh, b, ' ', { repeat: true }); await wait(20);
  out.keyOnAtOnce = b.getAttribute('aria-pressed');
  await wait(60); keyUp(wh, b, ' '); await wait(30);
  out.keyTapLatches = b.getAttribute('aria-pressed') + ' ' + hd.querySelector('.cap').textContent.split(': ')[1];
  key(wh, b, 'Enter'); await wait(60); keyUp(wh, b, 'Enter'); await wait(30);
  out.keyTapUnlatches = b.getAttribute('aria-pressed');
  key(wh, b, ' '); await wait(400);
  out.keyHoldOn = b.getAttribute('aria-pressed');
  keyUp(wh, b, ' '); await wait(30);
  out.keyHoldOff = b.getAttribute('aria-pressed') + ' ' + hd.querySelector('.cap').textContent.split(': ')[1];
  var rec = btns[2];
  rec.setPointerCapture = function () {};
  ptr(wh, rec, 'pointerdown'); await wait(20);
  out.releaseDelayOnAtOnce = rec.getAttribute('aria-pressed');
  await wait(400); ptr(wh, rec, 'pointerup'); await wait(100);
  out.releaseDelayStillOn = rec.getAttribute('aria-pressed');
  await wait(450);
  out.releaseDelayOff = rec.getAttribute('aria-pressed');
  out.holdPrimaryDefault = btns[1].getAttribute('aria-pressed');
  out.holdDisabled = btns[3].disabled;

  var wsb = frame('Sidebar');
  out.sidebarKbd = Array.prototype.map.call(wsb.document.querySelectorAll('.gds-side-item .gds-kbd'), function (k) { return k.textContent; }).join();

  var ws = frame('Sortable'), sd = ws.document;
  var lists = sd.querySelectorAll('.gds-sortable');
  var pr = lists[lists.length - 1];
  var rows = pr.querySelectorAll('.gds-sortable-item');
  out.prioRows = rows.length;
  out.prioLocked = pr.querySelectorAll('.is-locked').length + ':' + pr.querySelectorAll('.is-locked [aria-label]').length;
  out.prioBadge = pr.querySelector('.gds-badge').textContent;
  var h0 = rows[2].querySelector('.gds-sort-handle');
  h0.focus(); key(ws, h0, ' '); await wait(); key(ws, h0, 'ArrowDown'); await wait(); key(ws, sd.activeElement, 'ArrowDown'); await wait(); key(ws, sd.activeElement, ' '); await wait(100);
  var names = function () { return Array.prototype.map.call(pr.querySelectorAll('.gds-sortable-item'), function (r) { return r.textContent.replace(/drag_indicator|lock|\d|In use/g, '').trim(); }).join('|'); };
  out.prioDownBlocked = names();
  h0 = pr.querySelectorAll('.gds-sortable-item')[2].querySelector('.gds-sort-handle');
  h0.focus(); key(ws, h0, ' '); await wait(); key(ws, sd.activeElement, 'ArrowUp'); await wait(); key(ws, sd.activeElement, 'ArrowUp'); await wait(); key(ws, sd.activeElement, ' '); await wait(100);
  out.prioOrder = names();
  return out;
};

window.__tests['holdbutton'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };
  var out = {}, w = frame('HoldButton'), d = w.document, R = w.React, G = w.Grid;
  function mount(props, kids) {
    var box = d.createElement('div');
    d.body.appendChild(box);
    var root = w.ReactDOM.createRoot(box);
    root.render(R.createElement(G.HoldButton, props, kids));
    return { box: box, root: root };
  }
  function ptr(el, type) { el.dispatchEvent(new w.PointerEvent(type, { pointerId: 1, button: 0, bubbles: true, cancelable: true })); }
  function key(el, type, k) { el.dispatchEvent(new w.KeyboardEvent(type, { key: k, bubbles: true, cancelable: true })); }

  var log = [], seen = [];
  var m = mount({ onPressedChange: function (v, how) { log.push(v + ':' + how); }, onPointerDown: function () { seen.push('pd'); }, onPointerUp: function () { seen.push('pu'); }, onPointerCancel: function () { seen.push('pc'); }, onKeyDown: function () { seen.push('kd'); }, onKeyUp: function () { seen.push('ku'); }, onBlur: function () { seen.push('bl'); } }, 'Talk');
  await wait();
  var b = m.box.querySelector('button');
  b.setPointerCapture = function () {};
  ptr(b, 'pointerdown'); await wait(20);
  ptr(b, 'pointercancel'); await wait(20);
  out.cancelReported = log.join();
  log.length = 0;
  ptr(b, 'pointerdown'); await wait(400); ptr(b, 'pointerup'); await wait(20);
  out.holdStillHold = log.join();
  log.length = 0;
  key(b, 'keydown', ' '); await wait(400); key(b, 'keyup', ' ');
  b.focus(); b.blur(); await wait(20);
  out.chained = seen.join();
  log.length = 0;
  ptr(b, 'pointerdown'); await wait(20);
  w.dispatchEvent(new w.Event('blur')); await wait(20);
  out.windowBlurCancels = log.join();
  log.length = 0;
  ptr(b, 'pointerdown'); await wait(20);
  Object.defineProperty(d, 'visibilityState', { configurable: true, get: function () { return 'hidden'; } });
  d.dispatchEvent(new w.Event('visibilitychange')); await wait(20);
  delete d.visibilityState;
  out.hiddenCancels = log.join();
  log.length = 0;
  ptr(b, 'pointerdown'); await wait(20);
  m.root.unmount(); await wait(20);
  out.unmountCancels = log.join();
  ptr(b, 'pointerup');
  out.unmountedQuiet = log.length === 2;

  var late = [];
  var m2 = mount({ releaseDelay: 300, onPressedChange: function (v, how) { late.push(v + ':' + how); } }, 'Rec');
  await wait();
  var b2 = m2.box.querySelector('button');
  b2.setPointerCapture = function () {};
  ptr(b2, 'pointerdown'); await wait(400); ptr(b2, 'pointerup'); await wait(20);
  m2.root.unmount(); await wait(400);
  out.unmountFlushesDelay = late.join();

  var m3 = mount({ icon: 'mic', 'aria-label': 'Talk' });
  var m4 = mount({ icon: 'mic' }, 'Talk');
  await wait();
  var r3 = m3.box.querySelector('button').getBoundingClientRect();
  out.iconOnlySquare = Math.abs(r3.width - r3.height) < 1;
  out.iconOnlyClass = m3.box.querySelector('button').classList.contains('gds-btn--icon') && !m4.box.querySelector('button').classList.contains('gds-btn--icon');
  [m3, m4].forEach(function (x) { x.root.unmount(); x.box.remove(); });
  return out;
};

// Repeated pointermoves inside the same drop slot must not restart the items' slide animation.
window.__tests['sortabledragstable'] = async function () {
  var w = frame('Sortable'), d = w.document, wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  function ptr(type, x, y, t) {
    (t || w).dispatchEvent(new w.PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: y }));
  }
  var items = d.querySelector('.gds-sortable').querySelectorAll('.gds-sortable-item');
  var el = items[0], b = el.getBoundingClientRect(), to = items[2].getBoundingClientRect();
  var handle = el.querySelector('.gds-sort-handle') || el;
  var writes = 0;
  var observer = new w.MutationObserver(function (list) { writes += list.filter(function (m) { return !m.target.closest('.gds-sort-ghost'); }).length; });
  observer.observe(d.querySelector('.gds-sortable'), { attributes: true, attributeFilter: ['style'], subtree: true });
  ptr('pointerdown', b.left + 20, b.top + 10, handle);
  ptr('pointermove', b.left + 20, b.top + 30);
  await wait();
  ptr('pointermove', to.left + 20, to.top + to.height / 2);
  await wait(30);
  writes = 0;
  for (var i = 0; i < 10; i++) {
    ptr('pointermove', to.left + 20 + i, to.top + to.height / 2);
    await wait(20);
  }
  observer.disconnect();
  ptr('pointerup', to.left + 20, to.top + to.height / 2);
  await wait(250);
  if (writes) { throw new Error('items were re-animated ' + writes + ' times while the drop slot did not change'); }
  return { sameSlotStyleWrites: writes };
};
