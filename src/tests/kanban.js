window.__test = async function () {
  var w = frame('Kanban'), d = w.document, wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  function titles() {
    return Array.prototype.map.call(d.querySelectorAll('.gds-kanban-col'), function (c) {
      return Array.prototype.map.call(c.querySelectorAll('.gds-kanban-card'), function (li) { return li.textContent.slice(0, 12); });
    });
  }
  function counts() { return Array.prototype.map.call(d.querySelectorAll('.gds-kanban-head'), function (x) { return x.textContent.trim(); }); }
  function card(i) { return d.querySelectorAll('.gds-kanban-card')[i]; }
  function ptr(type, x, y, t) {
    (t || w).dispatchEvent(new w.PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: y }));
  }
  function key(el, k) { el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); }
  var r = {};
  r.initial = counts();
  r.warn = !!d.querySelector('.gds-kanban-head .gds-badge--warning');

  var el = card(0), b = el.getBoundingClientRect(), x = b.left + 20, y = b.top + 20;
  ptr('pointerdown', x, y, el);
  ptr('pointermove', x + 2, y + 2);
  await wait();
  r.belowThreshold = !d.querySelector('.gds-sort-ghost');
  var col2 = d.querySelectorAll('.gds-kanban-col')[2].getBoundingClientRect();
  ptr('pointermove', col2.left + 40, col2.top + 120);
  await wait();
  r.ghost = !!d.querySelector('.gds-sort-ghost');
  r.placeholder = !!d.querySelector('.gds-kanban-card.is-placeholder');
  ptr('pointerup', col2.left + 40, col2.top + 120);
  await wait(250);
  r.afterDrag = titles();
  r.live = d.querySelector('[aria-live]').textContent;

  var f = card(0);
  f.focus();
  key(f, ' ');
  await wait();
  r.lifted = !!d.querySelector('.is-lifted');
  var cur = d.querySelector('.is-lifted');
  key(cur, 'ArrowRight');
  await wait();
  key(d.querySelector('.is-lifted'), 'ArrowDown');
  await wait();
  r.kbLive = d.querySelector('[aria-live]').textContent;
  r.focusKept = d.activeElement === d.querySelector('.is-lifted');
  key(d.querySelector('.is-lifted'), ' ');
  await wait(250);
  r.afterKey = titles();

  var g = card(1);
  g.focus();
  key(g, ' ');
  await wait();
  key(d.querySelector('.is-lifted'), 'ArrowLeft');
  await wait();
  key(d.querySelector('.is-lifted'), 'Escape');
  await wait(250);
  r.afterEscape = titles();
  r.escFocus = d.activeElement && d.activeElement.classList.contains('gds-kanban-card');

  var last = card(0);
  last.focus();
  key(last, ' ');
  await wait();
  key(d.querySelector('.is-lifted'), 'ArrowRight');
  await wait();
  key(d.querySelector('.is-lifted'), ' ');
  await wait(250);
  r.afterEmpty = counts();
  r.emptyAreas = d.querySelectorAll('.gds-kanban-empty').length;

  function tptr(type, x, y, t) {
    (t || w).dispatchEvent(new w.PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'touch', button: 0, clientX: x, clientY: y }));
  }
  var tc = card(0), tb = tc.getBoundingClientRect();
  tptr('pointerdown', tb.left + 20, tb.top + 20, tc);
  tptr('pointermove', tb.left + 20, tb.top + 40);
  await wait(400);
  tptr('pointermove', tb.left + 20, tb.top + 60);
  await wait();
  r.touchSlipNoDrag = !d.querySelector('.gds-sort-ghost') && !tc.classList.contains('is-armed');
  tptr('pointerup', tb.left + 20, tb.top + 60);
  tptr('pointerdown', tb.left + 20, tb.top + 20, tc);
  await wait(150);
  r.touchEarlyNotArmed = !tc.classList.contains('is-armed');
  await wait(250);
  r.touchArmed = tc.classList.contains('is-armed');
  tptr('pointermove', tb.left + 30, tb.top + 30);
  await wait();
  r.touchGhost = !!d.querySelector('.gds-sort-ghost');
  tptr('pointerup', tb.left + 30, tb.top + 30);
  await wait(250);
  r.touchCleared = !d.querySelector('.is-armed') && !d.querySelector('.gds-sort-ghost');

  var btns = d.querySelectorAll('.gds-kanban-foot button');
  btns[3].click();
  await wait();
  r.added = counts();
  return r;
};
