window.__tests = window.__tests || {};

window.__tests['dates'] = async function () {
  var w = frame('InputDateRange'), d = w.document, out = {};
  var wait = function () { return new Promise(function (r) { setTimeout(r, 50); }); };
  function day(label) { return d.querySelector('.gds-day[aria-label="' + label + '"]'); }
  function click(el) { el.dispatchEvent(new w.PointerEvent('pointerover', { bubbles: true })); el.click(); }
  function key(el, k) { el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true })); }
  out.months = d.querySelectorAll('.gds-drp-month').length;
  out.presets = d.querySelectorAll('.gds-drp-preset').length;
  out.initialEdges = d.querySelectorAll('.gds-day[aria-pressed=true]').length;
  out.initialInside = d.querySelectorAll('.gds-day.is-range').length;
  var a = day('Monday, December 14, 2026'), b = day('Friday, December 18, 2026');
  click(a); await wait();
  out.afterFirst = d.querySelectorAll('.gds-day[aria-pressed=true]').length;
  b.dispatchEvent(new w.PointerEvent('pointerover', { bubbles: true })); await wait();
  out.preview = d.querySelectorAll('.gds-day.is-range').length;
  b.click(); await wait();
  out.closed = !d.querySelector('.gds-drp');
  out.trigger = d.querySelector('.gds-trigger').textContent;
  var t = d.querySelector('.gds-trigger');
  t.click(); await wait();
  out.reopened = !!d.querySelector('.gds-drp');
  out.focusInDay = d.activeElement && d.activeElement.classList.contains('gds-day');
  var f = d.activeElement;
  key(f, 'ArrowRight'); await wait();
  out.arrowMoved = d.activeElement.getAttribute('aria-label');
  key(d.activeElement, 'PageDown'); await wait();
  out.pageDown = d.activeElement.getAttribute('aria-label');
  out.titles = Array.prototype.map.call(d.querySelectorAll('.gds-cal-title'), function (x) { return x.textContent; });
  key(d.activeElement, 'Enter'); d.activeElement.click(); await wait();
  key(d.activeElement, 'ArrowLeft'); d.activeElement.click(); await wait();
  out.keyboardPick = d.querySelector('.gds-trigger').textContent;
  t.click(); await wait();
  key(d.activeElement, 'Escape'); await wait();
  out.escapeClosed = !d.querySelector('.gds-drp');
  out.escapeFocus = d.activeElement === t;
  t.click(); await wait(); t.focus();
  key(t, 'Escape'); await wait();
  out.escapeFromTrigger = !d.querySelector('.gds-drp');
  t.click(); await wait();
  var preset = Array.prototype.filter.call(d.querySelectorAll('.gds-drp-preset'), function (x) { return x.textContent === 'Today'; })[0];
  preset.click(); await wait();
  out.presetPicked = d.querySelector('.gds-trigger').textContent;
  var s = frame('Stepper').document;
  out.stepCurrent = s.querySelector('.gds-step[aria-current=step] .gds-step-label').textContent;
  out.stepOl = s.querySelector('ol.gds-stepper') !== null;
  out.clickable = s.querySelectorAll('button.gds-step-in').length;
  var btns = s.querySelectorAll('.col > .row .gds-btn');
  btns[1].click(); await wait();
  out.afterNext = s.querySelector('.gds-step[aria-current=step] .gds-step-label').textContent;
  out.clickableNow = s.querySelectorAll('button.gds-step-in').length;
  s.querySelector('button.gds-step-in').click(); await wait();
  out.afterStepClick = s.querySelector('.gds-step[aria-current=step] .gds-step-label').textContent;
  out.errorStep = s.querySelectorAll('.gds-step.is-error').length;
  s.querySelector('.col > .row .gds-btn:last-child').click(); await wait();
  t.click(); await wait();
  click(day('Monday, December 14, 2026')); b.dispatchEvent(new w.PointerEvent('pointerover', { bubbles: true })); await wait();
  await new Promise(function (r) { setTimeout(r, 400); });
  return out;
};

window.__tests['schedule'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  function tools(name) {
    var w = frame(name), d = w.document;
    return {
      w: w, d: d,
      q: function (s) { return d.querySelector(s); },
      qa: function (s) { return Array.prototype.slice.call(d.querySelectorAll(s)); },
      ptr: function (type, x, y, target, kind) {
        (target || w).dispatchEvent(new w.PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: kind || 'mouse', button: 0, clientX: x, clientY: y }));
      },
      key: function (el, k, mods) { el.dispatchEvent(new w.KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, mods))); },
      last: function () { return d.getElementById('last').textContent; },
      ev: function (id) { return d.querySelector('.gds-sched-ev[data-eid="' + id + '"]'); }
    };
  }
  var r = {};

  var W = tools('WeekView'), cols = W.qa('.gds-sched-col'), range = 660, start = 480;
  function wy(col, hh) { var b = cols[col].getBoundingClientRect(); return b.top + (hh * 60 - start) / range * b.height; }
  function wx(col) { var b = cols[col].getBoundingClientRect(); return b.left + b.width / 2; }

  r.grid = { role: W.q('.gds-sched').getAttribute('role'), headers: W.qa('[role=columnheader]').length, cells: W.qa('.gds-sched-body [role=gridcell]').length };
  r.todayHeader = W.qa('[role=columnheader]').map(function (x) { return x.getAttribute('aria-current') === 'date'; }).indexOf(true);
  r.header = W.qa('[role=columnheader]')[0].textContent;
  r.allDay = W.qa('.gds-sched-allday .gds-sched-chip').map(function (x) { return x.textContent; });
  var now = W.qa('.gds-sched-now');
  r.nowLine = { count: now.length, col: now.length ? cols.indexOf(now[0].parentNode) : -1, height: now.length ? now[0].getBoundingClientRect().height : 0 };
  r.shaded = W.qa('.gds-sched-off').length;

  function ratios(ids, col) {
    var cb = cols[col].getBoundingClientRect();
    return ids.map(function (id) {
      var b = W.ev(id).getBoundingClientRect();
      return [Math.round((b.left - cb.left) / cb.width * 100) / 100, Math.round(b.width / cb.width * 100) / 100];
    });
  }
  r.overlapThree = ratios(['e3', 'e4', 'e5'], 1);
  r.overlapTwo = ratios(['e7', 'e8'], 2);
  r.single = ratios(['e1'], 0);
  r.cancelled = { strike: getComputedStyle(W.ev('e8').querySelector('.gds-sched-ev-title')).textDecorationLine, label: W.ev('e8').getAttribute('aria-label') };
  r.pending = W.ev('e4').getAttribute('aria-label');

  W.ptr('pointerdown', wx(3), wy(3, 12) + 4, cols[3]);
  W.ptr('pointerup', wx(3), wy(3, 12) + 4);
  await wait();
  r.slotClick = W.last();

  W.ptr('pointerdown', wx(3), wy(3, 12) + 4, cols[3]);
  W.ptr('pointermove', wx(3), wy(3, 12) + 6);
  await wait();
  r.belowThreshold = !W.q('.gds-sched-ghost');
  W.ptr('pointermove', wx(3), wy(3, 13) + 20);
  await wait();
  r.ghost = W.q('.gds-sched-ghost') ? W.q('.gds-sched-ghost').textContent : null;
  W.ptr('pointerup', wx(3), wy(3, 13) + 20);
  await wait();
  r.created = W.last();
  r.createdOnGrid = W.qa('.gds-sched-ev').some(function (x) { return x.textContent.indexOf('Novo horário') >= 0; });

  var e1 = W.ev('e1'), b1 = e1.getBoundingClientRect();
  W.ptr('pointerdown', b1.left + 10, b1.top + b1.height / 2, e1);
  W.ptr('pointermove', b1.left + 12, b1.top + b1.height / 2 + 1);
  await wait();
  r.moveBelowThreshold = !W.q('.is-dragging');
  W.ptr('pointermove', wx(4), wy(4, 13) + 20);
  await wait();
  r.dragging = !!W.q('.is-dragging');
  r.draggingIn = cols.indexOf(W.q('.is-dragging').parentNode);
  W.ptr('pointerup', wx(4), wy(4, 13) + 20);
  await wait();
  r.moved = W.last();
  r.movedCol = cols.indexOf(W.ev('e1').parentNode);
  r.movedFocus = W.d.activeElement === W.ev('e1');

  var h2 = W.ev('e2').querySelector('.gds-sched-resize'), hb = h2.getBoundingClientRect();
  W.ptr('pointerdown', hb.left + 10, hb.top + 3, h2);
  W.ptr('pointermove', hb.left + 10, wy(0, 11) + 40);
  await wait();
  r.resizeHeight = Math.round(W.ev('e2').getBoundingClientRect().height / (cols[0].getBoundingClientRect().height / range) / 5) * 5;
  W.ptr('pointerup', hb.left + 10, wy(0, 11) + 40);
  await wait();
  r.resized = W.last();

  W.ptr('pointerdown', wx(1), wy(1, 16), cols[1]);
  W.ptr('pointermove', wx(1), wy(1, 16) + 30);
  W.d.dispatchEvent(new W.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await wait();
  W.ptr('pointerup', wx(1), wy(1, 16) + 30);
  await wait();
  r.escapeKeepsLast = W.last() === r.resized && !W.q('.gds-sched-ghost');

  var tabs = W.qa('.gds-sched-ev[tabindex="0"], .gds-sched-chip[tabindex="0"]');
  r.tabStops = tabs.length;
  var f = W.ev('e3');
  f.focus();
  W.key(f, 'ArrowDown');
  await wait();
  r.kbDown = W.d.activeElement.getAttribute('data-eid');
  W.key(W.d.activeElement, 'ArrowUp');
  await wait();
  r.kbUp = W.d.activeElement.getAttribute('data-eid');
  W.key(W.d.activeElement, 'ArrowRight');
  await wait();
  r.kbRight = W.d.activeElement.getAttribute('data-eid');
  W.key(W.d.activeElement, 'ArrowLeft');
  await wait();
  r.kbLeft = W.d.activeElement.getAttribute('data-eid');
  W.key(W.d.activeElement, 'Enter');
  await wait();
  r.kbOpen = W.last();
  r.rovingTab = W.qa('.gds-sched-ev[tabindex="0"]').map(function (x) { return x.getAttribute('data-eid'); });

  var e10 = W.ev('e10'), b10 = e10.getBoundingClientRect(), tx = b10.left + 20, ty = b10.top + 8;
  W.ptr('pointerdown', tx, ty, e10, 'touch');
  await wait(150);
  r.touchEarly = e10.classList.contains('is-armed');
  await wait(250);
  r.touchArmed = e10.classList.contains('is-armed');
  W.ptr('pointermove', tx, ty + 40, null, 'touch');
  await wait();
  r.touchDragging = !!W.q('.is-dragging');
  W.ptr('pointerup', tx, ty + 40, null, 'touch');
  await wait();
  r.touchMoved = W.last();
  var e11 = W.ev('e11'), b11 = e11.getBoundingClientRect();
  W.ptr('pointerdown', b11.left + 20, b11.top + 8, e11, 'touch');
  W.ptr('pointermove', b11.left + 20, b11.top + 40, null, 'touch');
  await wait(400);
  r.touchSlip = !e11.classList.contains('is-armed') && !W.q('.is-dragging');
  W.ptr('pointerup', b11.left + 20, b11.top + 40, null, 'touch');

  var alt = { altKey: true }, shiftAlt = { altKey: true, shiftKey: true };
  var k12 = W.ev('e12');
  k12.focus();
  W.key(k12, 'ArrowDown', alt);
  await wait();
  r.kbMoveDown = W.last();
  r.kbMoveFocus = W.d.activeElement === W.ev('e12');
  r.kbLive = W.q('[aria-live]').textContent.indexOf('Marcos Vieira') === 0;
  W.key(W.ev('e12'), 'ArrowUp', shiftAlt);
  await wait();
  r.kbEndUp = W.last();
  W.key(W.ev('e12'), 'ArrowDown', shiftAlt);
  await wait();
  r.kbEndDown = W.last();
  W.key(W.ev('e12'), 'ArrowRight', alt);
  await wait();
  r.kbNextDay = W.last();
  W.key(W.ev('e12'), 'ArrowLeft', alt);
  await wait();
  r.kbPrevDay = W.last();
  var e6 = W.ev('e6'), before = W.last();
  W.key(e6, 'ArrowUp', shiftAlt);
  await wait();
  r.kbMinSlot = W.last() === before;

  // Wall-clock math on days with a DST change: an 08:00 event sits at 08:00 whatever the zone.
  var host = W.d.createElement('div'), sink = [], dst = [];
  W.d.body.appendChild(host);
  var root = W.w.ReactDOM.createRoot(host);
  var cases = [['2018-11-04', '2018-11-04T08:00', '2018-11-04T09:00'], ['2026-03-29', '2026-03-29T01:00', '2026-03-29T04:00'], ['2026-03-08', '2026-03-08T08:00', '2026-03-08T09:00'], ['2026-11-01', '2026-11-01T08:00', '2026-11-01T09:00']];
  for (var ci = 0; ci < cases.length; ci++) {
    var cs = cases[ci];
    root.render(W.w.React.createElement(W.w.Grid.DayView, {
      date: cs[0], now: cs[0] + 'T12:00', startHour: 0, endHour: 24, slot: 60,
      events: [{ id: 'z', title: 'Zone', start: cs[1], end: cs[2] }],
      onEventChange: function (ev, c) { sink.push(c.start + '>' + c.end); }
    }));
    await wait(100);
    var zev = host.querySelector('.gds-sched-ev');
    dst.push(zev.style.top + ' ' + zev.style.height);
    zev.focus();
    W.key(zev, 'ArrowDown', alt);
    await wait();
  }
  r.dstLayout = dst;
  r.dstMoves = sink;
  root.unmount();
  host.remove();

  var D = tools('DayView'), dcols = D.qa('.gds-sched-col');
  function dy(hh) { var b = dcols[0].getBoundingClientRect(); return b.top + (hh * 60 - 540) / 360 * b.height; }
  function dx(c) { var b = dcols[c].getBoundingClientRect(); return b.left + b.width / 2; }
  r.dayCols = dcols.length;
  r.dayHeads = D.qa('[role=columnheader]').map(function (x) { return x.textContent; });
  r.dayOverlap = [D.ev('d4'), D.ev('d5')].map(function (x) { return Math.round(x.getBoundingClientRect().width / dcols[1].getBoundingClientRect().width * 100) / 100; });
  D.ptr('pointerdown', dx(1) + 30, dy(12) + 3, dcols[1]);
  D.ptr('pointerup', dx(1) + 30, dy(12) + 3);
  await wait();
  r.daySlot = D.last();
  var d4 = D.ev('d4'), db = d4.getBoundingClientRect();
  D.ptr('pointerdown', db.left + 6, db.top + 10, d4);
  D.ptr('pointermove', dx(2), dy(10) + 6);
  await wait();
  D.ptr('pointermove', dx(2), dy(10) + 8);
  D.ptr('pointerup', dx(2), dy(10) + 8);
  await wait();
  r.dayMove = D.last();
  r.dayMovedCol = dcols.indexOf(D.ev('d4').parentNode);

  var M = tools('MonthView');
  r.monthCells = M.qa('.gds-month-cell').length;
  r.monthToday = M.qa('.gds-month-day.is-today').map(function (x) { return x.textContent; });
  var dec16 = M.q('[data-iso="2026-12-16"]').parentNode;
  r.chips16 = dec16.querySelectorAll('.gds-sched-chip').length;
  var more = M.q('.gds-sched-more');
  r.moreText = more.textContent;
  r.popClosed = !M.q('[role=dialog]');
  more.click();
  await wait();
  var pop = M.q('[role=dialog]');
  r.popRows = pop ? pop.querySelectorAll('.gds-sched-chip').length : 0;
  r.popLabel = pop ? pop.getAttribute('aria-label') : null;
  M.q('[data-iso="2026-12-10"]').click();
  await wait();
  r.dayClick = M.last();
  var dd = M.q('[data-iso="2026-12-16"]');
  dd.focus();
  M.key(dd, 'ArrowRight');
  r.monthKeyRight = M.d.activeElement.getAttribute('data-iso');
  M.key(M.d.activeElement, 'ArrowDown');
  r.monthKeyDown = M.d.activeElement.getAttribute('data-iso');
  M.q('.gds-sched-chip[tabindex="-1"]').click();

  var A = tools('Agenda');
  r.agendaHeads = A.qa('.gds-agenda-head').map(function (x) { return x.textContent; });
  r.agendaRows = A.qa('.gds-agenda-row').length;
  r.agendaBadges = A.qa('.gds-badge').map(function (x) { return x.textContent; });
  r.agendaFirst = A.q('.gds-agenda-row').textContent;
  A.q('.gds-agenda-foot button').click();
  await wait();
  r.agendaAfterMore = { rows: A.qa('.gds-agenda-row').length, foot: !!A.q('.gds-agenda-foot') };

  var T = tools('ScheduleToolbar');
  function btn(label) { return T.q('[aria-label="' + label + '"]'); }
  function seg(label) { return T.qa('.gds-seg-item').filter(function (x) { return x.textContent === label; })[0]; }
  function heads() { return T.qa('[role=columnheader]').map(function (x) { return x.textContent; }).join('|'); }
  r.tbTitle = T.q('.gds-sched-title').textContent;
  r.tbHeads = heads();
  btn('Próximo').click();
  await wait();
  r.tbNext = [T.q('.gds-sched-title').textContent, heads()];
  btn('Anterior').click();
  btn('Anterior').click();
  await wait();
  r.tbPrev = T.q('.gds-sched-title').textContent;
  btn('Próximo').click();
  await wait();
  seg('Dia').click();
  await wait();
  r.tbDay = [T.q('.gds-sched-title').textContent, T.qa('.gds-sched-col').length];
  btn('Próximo').click();
  await wait();
  r.tbDayNext = T.q('.gds-sched-title').textContent;
  seg('Mês').click();
  await wait();
  r.tbMonth = [T.q('.gds-sched-title').textContent, !!T.q('.gds-month')];
  btn('Próximo').click();
  await wait();
  r.tbMonthNext = T.q('.gds-sched-title').textContent;
  seg('Agenda').click();
  await wait();
  r.tbAgenda = [T.q('.gds-sched-title').textContent, !!T.q('.gds-agenda')];
  T.qa('button').filter(function (x) { return x.textContent === 'Hoje'; })[0].click();
  await wait();
  r.tbToday = T.q('.gds-sched-title').textContent;
  r.tbSeg = T.qa('.gds-seg-item').map(function (x) { return x.textContent + ':' + x.getAttribute('aria-checked'); });

  return r;
};
