window.__tests = window.__tests || {};

window.__tests['mobile'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  function key(w, el, k) { el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); }
  function ptr(w, el, type, y, id) {
    el.dispatchEvent(new w.PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id || 1, pointerType: 'touch', button: 0, clientX: 100, clientY: y }));
  }
  var out = {};

  try {
    var w = frame('TabBar'), d = w.document;
    var navs = d.querySelectorAll('nav.gds-mob-tabbar'), nav = navs[0];
    var tabs = nav.querySelectorAll('.gds-mob-tab');
    function cur(n) { return Array.prototype.map.call(n.querySelectorAll('[aria-current]'), function (b) { return b.textContent; }); }
    var t = { nav: !!nav, tag: tabs[0].tagName, items: [tabs.length, navs[1].querySelectorAll('.gds-mob-tab').length], current: cur(nav), badge: nav.querySelector('.gds-mob-tab-badge').textContent, badge99: navs[1].querySelector('.gds-mob-tab-badge').textContent, label: tabs[1].getAttribute('aria-label'), labelFallback: navs[1].querySelectorAll('.gds-mob-tab')[1].getAttribute('aria-label') };
    t.labelsOk = t.label === 'Orders, 3 new orders' && t.labelFallback === 'Orders, 120';
    t.height = Math.round(tabs[0].getBoundingClientRect().height);
    t.width = Math.round(navs[1].querySelectorAll('.gds-mob-tab')[0].getBoundingClientRect().width);
    t.tabindex = Array.prototype.map.call(tabs, function (b) { return b.tabIndex; });
    tabs[1].click();
    await wait();
    t.afterClick = cur(nav);
    t.screen = d.querySelector('.screen h2').textContent;
    tabs[1].focus();
    key(w, tabs[1], 'ArrowRight');
    t.right = d.activeElement.textContent;
    key(w, d.activeElement, 'ArrowRight');
    t.wrap = d.activeElement.textContent;
    key(w, d.activeElement, 'ArrowLeft');
    t.left = d.activeElement.textContent;
    key(w, d.activeElement, 'Home');
    t.home = d.activeElement.textContent;
    key(w, d.activeElement, 'End');
    t.end = d.activeElement.textContent;
    t.arrowDoesNotSelect = cur(nav);
    t.topLine = w.getComputedStyle(nav).borderTopWidth;
    out.tabbar = t;
  } catch (e) { out.tabbar = { threw: e.message + ' @' + (e.stack || '').split('\n')[1] }; }

  try {
    var w = frame('AppBar'), d = w.document;
    var bars = d.querySelectorAll('.gds-mob-appbar');
    var a = { count: bars.length };
    a.back = !!bars[1].querySelector('.gds-mob-back'), a.backLabel = bars[1].querySelector('.gds-mob-back').getAttribute('aria-label');
    a.actions = [bars[0].querySelectorAll('.gds-mob-appbar-actions button').length, bars[1].querySelectorAll('.gds-mob-appbar-actions button').length];
    var title = bars[1].querySelector('.gds-mob-appbar-title');
    a.truncates = title.scrollWidth > title.clientWidth;
    a.h1 = d.querySelectorAll('h1').length;
    var big = bars[2], sc = d.querySelector('.scroller');
    a.initiallyCollapsed = big.classList.contains('is-collapsed');
    a.smallOpacityBefore = w.getComputedStyle(big.querySelector('.gds-mob-appbar-title')).opacity;
    var smallEl = big.querySelector('.gds-mob-appbar-title'), largeEl = d.querySelector('.gds-mob-large-title');
    var prev = -1, steps = 0, noTitle = [], notMonotonic = [], seen = [];
    for (var top = 0; top <= 120; top += 2) {
      sc.scrollTop = top;
      sc.dispatchEvent(new w.Event('scroll'));
      await wait(16);
      var so = parseFloat(w.getComputedStyle(smallEl).opacity), lo = parseFloat(w.getComputedStyle(largeEl).opacity);
      steps++;
      if (Math.max(so, lo) < 0.5) noTitle.push(top);
      if (so < prev - 0.001) notMonotonic.push(top);
      if (top % 10 === 0) seen.push(top + ':' + so.toFixed(2) + '/' + lo.toFixed(2));
      prev = so;
    }
    a.sweep = { steps: steps, stepsWithoutTitle: noTitle, notMonotonic: notMonotonic, ok: !noTitle.length && !notMonotonic.length, smallThenLarge: seen.join(' ') };
    sc.scrollTop = 300;
    sc.dispatchEvent(new w.Event('scroll'));
    await wait(250);
    a.collapsed = big.classList.contains('is-collapsed');
    a.smallOpacityAfter = w.getComputedStyle(big.querySelector('.gds-mob-appbar-title')).opacity;
    a.stuck = Math.round(big.getBoundingClientRect().top - sc.getBoundingClientRect().top);
    sc.scrollTop = 0;
    sc.dispatchEvent(new w.Event('scroll'));
    await wait(100);
    a.expanded = !big.classList.contains('is-collapsed');
    out.appbar = a;
  } catch (e) { out.appbar = { threw: e.message + ' @' + (e.stack || '').split('\n')[1] }; }

  try {
    var w = frame('BottomSheet'), d = w.document;
    var phones = d.querySelectorAll('.phone');
    var s = {};
    var dlg = phones[0].querySelector('[role=dialog]');
    var ph = phones[0].getBoundingClientRect().height;
    function frac(el) { return Math.round(el.getBoundingClientRect().height / ph * 100); }
    dlg.style.transition = 'none';
    s.open = !!dlg, s.modal = dlg.getAttribute('aria-modal'), s.labelled = d.getElementById(dlg.getAttribute('aria-labelledby')).textContent;
    s.height0 = frac(dlg);
    s.scrim = w.getComputedStyle(dlg.parentNode).backgroundColor !== 'rgba(0, 0, 0, 0)';
    s.headTouch = w.getComputedStyle(dlg.querySelector('.gds-mob-sheet-head')).touchAction;
    s.bodyUnpadded = w.getComputedStyle(phones[0].querySelector('.gds-mob-sheet-body')).paddingTop;
    s.bodyTouch = w.getComputedStyle(dlg.querySelector('.gds-mob-sheet-body')).touchAction;
    var head = dlg.querySelector('.gds-mob-sheet-head'), grab = dlg.querySelector('.gds-mob-grab');
    var y = grab.getBoundingClientRect().top + 10;
    ptr(w, grab, 'pointerdown', y);
    await wait();
    ptr(w, grab, 'pointermove', y - 100);
    await wait();
    ptr(w, grab, 'pointermove', y - 250);
    await wait(100);
    s.duringDrag = dlg.classList.contains('is-drag');
    ptr(w, grab, 'pointerup', y - 250);
    await wait(200);
    s.snapUp = frac(dlg);
    s.afterDrag = dlg.classList.contains('is-drag');
    y = grab.getBoundingClientRect().top + 10;
    ptr(w, grab, 'pointerdown', y);
    await wait();
    ptr(w, grab, 'pointermove', y + 60);
    await wait(100);
    ptr(w, grab, 'pointermove', y + 150);
    await wait(100);
    ptr(w, grab, 'pointerup', y + 150);
    await wait(200);
    s.snapDown = frac(dlg);
    grab.click();
    await wait(200);
    s.clickCycles = frac(dlg);
    grab.focus();
    key(w, grab, 'ArrowDown');
    await wait(200);
    s.arrowDown = frac(dlg);
    key(w, grab, 'ArrowUp');
    await wait(200);
    s.arrowUp = frac(dlg);
    var body = dlg.querySelector('.gds-mob-sheet-body');
    s.bodyScrolls = body.scrollHeight > body.clientHeight;
    var focusables = dlg.querySelectorAll('button:not(:disabled), [tabindex="0"]');
    focusables[focusables.length - 1].focus();
    var ev = new w.KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    focusables[focusables.length - 1].dispatchEvent(ev);
    s.trapWrapped = ev.defaultPrevented && d.activeElement === focusables[0];
    ptr(w, grab, 'pointerdown', y);
    await wait();
    ptr(w, grab, 'pointermove', y + 200);
    await wait(100);
    ptr(w, grab, 'pointermove', y + 500);
    await wait(100);
    ptr(w, grab, 'pointerup', y + 500);
    await wait(200);
    s.dismissedByDrag = !phones[0].querySelector('[role=dialog]');

    var trig = phones[1].querySelector('.pad button');
    s.closedAtStart = !phones[1].querySelector('[role=dialog]');
    trig.focus();
    trig.click();
    await wait(150);
    var dlg2 = phones[1].querySelector('[role=dialog]');
    s.opened = !!dlg2;
    s.bodyPadded = w.getComputedStyle(dlg2.querySelector('.gds-mob-sheet-body')).paddingTop + ' ' + w.getComputedStyle(dlg2.querySelector('.gds-mob-sheet-foot')).paddingLeft;
    s.opened60 = dlg2 && Math.round(dlg2.getBoundingClientRect().height / phones[1].getBoundingClientRect().height * 100);
    s.focus2 = dlg2 && dlg2.contains(d.activeElement);
    key(w, dlg2, 'Escape');
    await wait(150);
    s.escapeCloses = !phones[1].querySelector('[role=dialog]');
    s.focusBack = d.activeElement === trig;
    trig.click();
    await wait(150);
    dlg2 = phones[1].querySelector('[role=dialog]');
    dlg2.parentNode.dispatchEvent(new w.PointerEvent('pointerdown', { bubbles: true, pointerId: 2 }));
    await wait(100);
    s.scrimCloses = !phones[1].querySelector('[role=dialog]');
    trig.click();
    await wait(150);
    phones[1].querySelector('[aria-label=Close]').click();
    await wait(100);
    s.closeButton = !phones[1].querySelector('[role=dialog]');
    trig.click();
    await wait(150);
    phones[1].querySelector('.gds-mob-sheet-foot button').click();
    await wait(100);
    s.footerClose = !phones[1].querySelector('[role=dialog]');
    out.sheet = s;
  } catch (e) { out.sheet = { threw: e.message + ' @' + (e.stack || '').split('\n')[1] }; }

  try {
    var w = frame('ActionSheet'), d = w.document;
    var phones = d.querySelectorAll('.phone');
    var x = {};
    var dlg = phones[0].querySelector('[role=dialog]');
    var btns = dlg.querySelectorAll('.gds-mob-action');
    x.actions = Array.prototype.map.call(btns, function (b) { return b.textContent; });
    x.dangerColor = w.getComputedStyle(btns[3]).color === w.getComputedStyle(d.documentElement).getPropertyValue('--gds-danger') || w.getComputedStyle(btns[3]).color !== w.getComputedStyle(btns[0]).color;
    x.heightMin = Math.round(btns[0].getBoundingClientRect().height);
    btns[4].click();
    await wait(100);
    x.cancelCloses = !phones[0].querySelector('[role=dialog]');
    var trig = phones[1].querySelector('.pad button');
    trig.click();
    await wait(150);
    var dlg2 = phones[1].querySelector('[role=dialog]');
    x.label = dlg2.getAttribute('aria-label');
    x.focusFirst = d.activeElement === dlg2.querySelector('.gds-mob-action');
    x.description = dlg2.querySelector('.gds-mob-actions-desc').textContent;
    key(w, dlg2, 'Escape');
    await wait(100);
    x.escape = !phones[1].querySelector('[role=dialog]');
    trig.click();
    await wait(150);
    phones[1].querySelectorAll('.gds-mob-action')[1].click();
    await wait(100);
    x.selectCloses = !phones[1].querySelector('[role=dialog]');
    out.action = x;
  } catch (e) { out.action = { threw: e.message + ' @' + (e.stack || '').split('\n')[1] }; }

  try {
    var w = frame('TemplateMobile'), d = w.document;
    var m = {};
    m.sheetClosed = !d.querySelector('[role=dialog]');
    m.tabs = d.querySelectorAll('.gds-mob-tab').length;
    m.rows = d.querySelectorAll('.gds-li').length;
    d.querySelector('button.gds-btn--primary').click();
    await wait(150);
    m.sheetOpen = !!d.querySelector('[role=dialog]');
    d.querySelectorAll('.gds-check-input')[1].click();
    await wait(100);
    m.rowsFiltered = d.querySelectorAll('.gds-li').length;
    key(w, d.querySelector('[role=dialog]'), 'Escape');
    await wait(100);
    m.sheetClosedAgain = !d.querySelector('[role=dialog]');
    out.template = m;
  } catch (e) { out.template = { threw: e.message + ' @' + (e.stack || '').split('\n')[1] }; }
  return out;
};
