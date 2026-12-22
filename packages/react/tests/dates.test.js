window.__tests = window.__tests || {}
window.__expectFalse = window.__expectFalse || {}

window.__expectFalse['schedule'] = [
  'touchEarly',
  'agendaAfterMore.foot'
]

window.__tests['dates'] = async function () {
  const win = frame('InputDateRange')
  const doc = win.document
  const out = {}

  function wait() {
    return new Promise((resolve) => {
      setTimeout(resolve, 50)
    })
  }

  function day(label) {
    return doc.querySelector('.gds-day[aria-label="' + label + '"]')
  }

  function click(el) {
    el.dispatchEvent(new win.PointerEvent('pointerover', {
      bubbles: true
    }))
    el.click()
  }

  function key(el, k) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: k,
      bubbles: true
    }))
  }

  out.months = doc.querySelectorAll('.gds-drp-month').length
  out.presets = doc.querySelectorAll('.gds-drp-preset').length
  out.initialEdges = doc.querySelectorAll('.gds-day[aria-pressed=true]').length
  out.initialInside = doc.querySelectorAll('.gds-day.is-range').length
  const a = day('Monday, December 14, 2026')
  const b = day('Friday, December 18, 2026')

  click(a)
  await wait()
  out.afterFirst = doc.querySelectorAll('.gds-day[aria-pressed=true]').length
  b.dispatchEvent(new win.PointerEvent('pointerover', {
    bubbles: true
  }))
  await wait()
  out.preview = doc.querySelectorAll('.gds-day.is-range').length
  b.click()
  await wait()
  out.closed = !doc.querySelector('.gds-drp')
  out.trigger = doc.querySelector('.gds-trigger').textContent
  const t = doc.querySelector('.gds-trigger')

  t.click()
  await wait()
  out.reopened = !!doc.querySelector('.gds-drp')
  out.focusInDay = doc.activeElement && doc.activeElement.classList.contains('gds-day')
  const f = doc.activeElement

  key(f, 'ArrowRight')
  await wait()
  out.arrowMoved = doc.activeElement.getAttribute('aria-label')
  key(doc.activeElement, 'PageDown')
  await wait()
  out.pageDown = doc.activeElement.getAttribute('aria-label')
  out.titles = Array.prototype.map.call(doc.querySelectorAll('.gds-cal-title'), (x) => x.textContent)
  key(doc.activeElement, 'Enter')
  doc.activeElement.click()
  await wait()
  key(doc.activeElement, 'ArrowLeft')
  doc.activeElement.click()
  await wait()
  out.keyboardPick = doc.querySelector('.gds-trigger').textContent
  t.click()
  await wait()
  key(doc.activeElement, 'Escape')
  await wait()
  out.escapeClosed = !doc.querySelector('.gds-drp')
  out.escapeFocus = doc.activeElement === t
  t.click()
  await wait()
  t.focus()
  key(t, 'Escape')
  await wait()
  out.escapeFromTrigger = !doc.querySelector('.gds-drp')
  t.click()
  await wait()
  const preset =
    Array.prototype.filter.call(doc.querySelectorAll('.gds-drp-preset'), (x) => x.textContent === 'Today')[0]

  preset.click()
  await wait()
  out.presetPicked = doc.querySelector('.gds-trigger').textContent
  const s = frame('Stepper').document

  out.stepCurrent = s.querySelector('.gds-step[aria-current=step] .gds-step-label').textContent
  out.stepOl = s.querySelector('ol.gds-stepper') !== null
  out.clickable = s.querySelectorAll('button.gds-step-in').length
  const btns = s.querySelectorAll('.col > .row .gds-btn')

  btns[1].click()
  await wait()
  out.afterNext = s.querySelector('.gds-step[aria-current=step] .gds-step-label').textContent
  out.clickableNow = s.querySelectorAll('button.gds-step-in').length
  s.querySelector('button.gds-step-in').click()
  await wait()
  out.afterStepClick = s.querySelector('.gds-step[aria-current=step] .gds-step-label').textContent
  out.errorStep = s.querySelectorAll('.gds-step.is-error').length
  s.querySelector('.col > .row .gds-btn:last-child').click()
  await wait()
  t.click()
  await wait()
  click(day('Monday, December 14, 2026'))
  b.dispatchEvent(new win.PointerEvent('pointerover', {
    bubbles: true
  }))
  await wait()
  await new Promise((resolve) => {
    setTimeout(resolve, 400)
  })

  return out
}

window.__tests['schedule'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  function tools(name) {
    const win = frame(name)
    const doc = win.document

    return {
      w: win,
      d: doc,
      q(s) {
        return doc.querySelector(s)
      },
      qa(s) {
        return Array.prototype.slice.call(doc.querySelectorAll(s))
      },
      ptr(type, x, y, target, kind) {
        (target || win).dispatchEvent(new win.PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          pointerId: 1,
          pointerType: kind || 'mouse',
          button: 0,
          clientX: x,
          clientY: y
        }))
      },
      key(el, k, mods) {
        el.dispatchEvent(new win.KeyboardEvent('keydown', Object.assign({
          key: k,
          bubbles: true,
          cancelable: true
        }, mods)))
      },
      last() {
        return doc.getElementById('last').textContent
      },
      ev(id) {
        return doc.querySelector('.gds-sched-ev[data-eid="' + id + '"]')
      }
    }
  }

  const r = {}

  const W = tools('WeekView')
  const cols = W.qa('.gds-sched-col')
  const range = 660
  const start = 480

  function wy(col, hh) {
    const b = cols[col].getBoundingClientRect()

    return b.top + (hh * 60 - start) / range * b.height
  }

  function wx(col) {
    const b = cols[col].getBoundingClientRect()

    return b.left + b.width / 2
  }

  r.grid = {
    role: W.q('.gds-sched').getAttribute('role'),
    headers: W.qa('[role=columnheader]').length,
    cells: W.qa('.gds-sched-body [role=gridcell]').length
  }
  r.todayHeader = W.qa('[role=columnheader]').map((x) => x.getAttribute('aria-current') === 'date').indexOf(true)
  r.header = W.qa('[role=columnheader]')[0].textContent
  r.allDay = W.qa('.gds-sched-allday .gds-sched-chip').map((x) => x.textContent)
  const now = W.qa('.gds-sched-now')

  r.nowLine = {
    count: now.length,
    col: now.length ? cols.indexOf(now[0].parentNode) : -1,
    height: now.length ? now[0].getBoundingClientRect().height : 0
  }
  r.shaded = W.qa('.gds-sched-off').length

  function ratios(ids, col) {
    const cb = cols[col].getBoundingClientRect()

    return ids.map((id) => {
      const b = W.ev(id).getBoundingClientRect()

      return [Math.round((b.left - cb.left) / cb.width * 100) / 100, Math.round(b.width / cb.width * 100) / 100]
    })
  }

  r.overlapThree = ratios(['e3', 'e4', 'e5'], 1)
  r.overlapTwo = ratios(['e7', 'e8'], 2)
  r.single = ratios(['e1'], 0)
  r.cancelled = {
    strike: getComputedStyle(W.ev('e8').querySelector('.gds-sched-ev-title')).textDecorationLine,
    label: W.ev('e8').getAttribute('aria-label')
  }
  r.pending = W.ev('e4').getAttribute('aria-label')

  W.ptr('pointerdown', wx(3), wy(3, 12) + 4, cols[3])
  W.ptr('pointerup', wx(3), wy(3, 12) + 4)
  await wait()
  r.slotClick = W.last()

  W.ptr('pointerdown', wx(3), wy(3, 12) + 4, cols[3])
  W.ptr('pointermove', wx(3), wy(3, 12) + 6)
  await wait()
  r.belowThreshold = !W.q('.gds-sched-ghost')
  W.ptr('pointermove', wx(3), wy(3, 13) + 20)
  await wait()
  r.ghost = W.q('.gds-sched-ghost') ? W.q('.gds-sched-ghost').textContent : null
  W.ptr('pointerup', wx(3), wy(3, 13) + 20)
  await wait()
  r.created = W.last()
  r.createdOnGrid = W.qa('.gds-sched-ev').some((x) => x.textContent.indexOf('New slot') >= 0)

  const e1 = W.ev('e1')
  const b1 = e1.getBoundingClientRect()

  W.ptr('pointerdown', b1.left + 10, b1.top + b1.height / 2, e1)
  W.ptr('pointermove', b1.left + 12, b1.top + b1.height / 2 + 1)
  await wait()
  r.moveBelowThreshold = !W.q('.is-dragging')
  W.ptr('pointermove', wx(4), wy(4, 13) + 20)
  await wait()
  r.dragging = !!W.q('.is-dragging')
  r.draggingIn = cols.indexOf(W.q('.is-dragging').parentNode)
  W.ptr('pointerup', wx(4), wy(4, 13) + 20)
  await wait()
  r.moved = W.last()
  r.movedCol = cols.indexOf(W.ev('e1').parentNode)
  r.movedFocus = W.d.activeElement === W.ev('e1')

  const h2 = W.ev('e2').querySelector('.gds-sched-resize')
  const hb = h2.getBoundingClientRect()

  W.ptr('pointerdown', hb.left + 10, hb.top + 3, h2)
  W.ptr('pointermove', hb.left + 10, wy(0, 11) + 40)
  await wait()
  r.resizeHeight = Math.round(
    W.ev('e2').getBoundingClientRect().height / (cols[0].getBoundingClientRect().height / range) / 5
  ) * 5
  W.ptr('pointerup', hb.left + 10, wy(0, 11) + 40)
  await wait()
  r.resized = W.last()

  W.ptr('pointerdown', wx(1), wy(1, 16), cols[1])
  W.ptr('pointermove', wx(1), wy(1, 16) + 30)
  W.d.dispatchEvent(new W.w.KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true
  }))
  await wait()
  W.ptr('pointerup', wx(1), wy(1, 16) + 30)
  await wait()
  r.escapeKeepsLast = W.last() === r.resized && !W.q('.gds-sched-ghost')

  const tabs = W.qa('.gds-sched-ev[tabindex="0"], .gds-sched-chip[tabindex="0"]')

  r.tabStops = tabs.length
  const f = W.ev('e3')

  f.focus()
  W.key(f, 'ArrowDown')
  await wait()
  r.kbDown = W.d.activeElement.getAttribute('data-eid')
  W.key(W.d.activeElement, 'ArrowUp')
  await wait()
  r.kbUp = W.d.activeElement.getAttribute('data-eid')
  W.key(W.d.activeElement, 'ArrowRight')
  await wait()
  r.kbRight = W.d.activeElement.getAttribute('data-eid')
  W.key(W.d.activeElement, 'ArrowLeft')
  await wait()
  r.kbLeft = W.d.activeElement.getAttribute('data-eid')
  W.key(W.d.activeElement, 'Enter')
  await wait()
  r.kbOpen = W.last()
  r.rovingTab = W.qa('.gds-sched-ev[tabindex="0"]').map((x) => x.getAttribute('data-eid'))

  const e10 = W.ev('e10')
  const b10 = e10.getBoundingClientRect()
  const tx = b10.left + 20
  const ty = b10.top + 8

  W.ptr('pointerdown', tx, ty, e10, 'touch')
  await wait(150)
  r.touchEarly = e10.classList.contains('is-armed')
  await wait(250)
  r.touchArmed = e10.classList.contains('is-armed')
  W.ptr('pointermove', tx, ty + 40, null, 'touch')
  await wait()
  r.touchDragging = !!W.q('.is-dragging')
  W.ptr('pointerup', tx, ty + 40, null, 'touch')
  await wait()
  r.touchMoved = W.last()
  const e11 = W.ev('e11')
  const b11 = e11.getBoundingClientRect()

  W.ptr('pointerdown', b11.left + 20, b11.top + 8, e11, 'touch')
  W.ptr('pointermove', b11.left + 20, b11.top + 40, null, 'touch')
  await wait(400)
  r.touchSlip = !e11.classList.contains('is-armed') && !W.q('.is-dragging')
  W.ptr('pointerup', b11.left + 20, b11.top + 40, null, 'touch')

  const alt = {
    altKey: true
  }
  const shiftAlt = {
    altKey: true,
    shiftKey: true
  }
  const k12 = W.ev('e12')

  k12.focus()
  W.key(k12, 'ArrowDown', alt)
  await wait()
  r.kbMoveDown = W.last()
  r.kbMoveFocus = W.d.activeElement === W.ev('e12')
  r.kbLive = W.q('[aria-live]').textContent.indexOf('Marcos Vieira') === 0
  W.key(W.ev('e12'), 'ArrowUp', shiftAlt)
  await wait()
  r.kbEndUp = W.last()
  W.key(W.ev('e12'), 'ArrowDown', shiftAlt)
  await wait()
  r.kbEndDown = W.last()
  W.key(W.ev('e12'), 'ArrowRight', alt)
  await wait()
  r.kbNextDay = W.last()
  W.key(W.ev('e12'), 'ArrowLeft', alt)
  await wait()
  r.kbPrevDay = W.last()
  const e6 = W.ev('e6')
  const before = W.last()

  W.key(e6, 'ArrowUp', shiftAlt)
  await wait()
  r.kbMinSlot = W.last() === before

  // Wall-clock math on days with a DST change: an 08:00 event sits at 08:00 whatever the zone.
  const host = W.d.createElement('div')
  const sink = []
  const dst = []

  W.d.body.appendChild(host)
  const root = W.w.ReactDOM.createRoot(host)
  const cases = [
    ['2018-11-04', '2018-11-04T08:00', '2018-11-04T09:00'],
    ['2026-03-29', '2026-03-29T01:00', '2026-03-29T04:00'],
    ['2026-03-08', '2026-03-08T08:00', '2026-03-08T09:00'],
    ['2026-11-01', '2026-11-01T08:00', '2026-11-01T09:00']
  ]

  for (let ci = 0; ci < cases.length; ci++) {
    const cs = cases[ci]

    root.render(W.w.React.createElement(W.w.Grid.DayView, {
      date: cs[0],
      now: cs[0] + 'T12:00',
      startHour: 0,
      endHour: 24,
      slot: 60,
      events: [
        {
          id: 'z',
          title: 'Zone',
          start: cs[1],
          end: cs[2]
        }
      ],
      onEventChange(ev, c) {
        sink.push(c.start + '>' + c.end)
      }
    }))
    await wait(100)
    const zev = host.querySelector('.gds-sched-ev')

    dst.push(zev.style.top + ' ' + zev.style.height)
    zev.focus()
    W.key(zev, 'ArrowDown', alt)
    await wait()
  }

  r.dstLayout = dst
  r.dstMoves = sink
  root.unmount()
  host.remove()

  const D = tools('DayView')
  const dcols = D.qa('.gds-sched-col')

  function dy(hh) {
    const b = dcols[0].getBoundingClientRect()

    return b.top + (hh * 60 - 540) / 360 * b.height
  }

  function dx(c) {
    const b = dcols[c].getBoundingClientRect()

    return b.left + b.width / 2
  }

  r.dayCols = dcols.length
  r.dayHeads = D.qa('[role=columnheader]').map((x) => x.textContent)
  r.dayOverlap = [D.ev('d4'), D.ev('d5')].map(
    (x) => Math.round(x.getBoundingClientRect().width / dcols[1].getBoundingClientRect().width * 100) / 100
  )
  D.ptr('pointerdown', dx(1) + 30, dy(12) + 3, dcols[1])
  D.ptr('pointerup', dx(1) + 30, dy(12) + 3)
  await wait()
  r.daySlot = D.last()
  const d4 = D.ev('d4')
  const db = d4.getBoundingClientRect()

  D.ptr('pointerdown', db.left + 6, db.top + 10, d4)
  D.ptr('pointermove', dx(2), dy(10) + 6)
  await wait()
  D.ptr('pointermove', dx(2), dy(10) + 8)
  D.ptr('pointerup', dx(2), dy(10) + 8)
  await wait()
  r.dayMove = D.last()
  r.dayMovedCol = dcols.indexOf(D.ev('d4').parentNode)

  const M = tools('MonthView')

  r.monthCells = M.qa('.gds-month-cell').length
  r.monthToday = M.qa('.gds-month-day.is-today').map((x) => x.textContent)
  const dec16 = M.q('[data-iso="2026-12-16"]').parentNode

  r.chips16 = dec16.querySelectorAll('.gds-sched-chip').length
  const more = M.q('.gds-sched-more')

  r.moreText = more.textContent
  r.popClosed = !M.q('[role=dialog]')
  more.click()
  await wait()
  const pop = M.q('[role=dialog]')

  r.popRows = pop ? pop.querySelectorAll('.gds-sched-chip').length : 0
  r.popLabel = pop ? pop.getAttribute('aria-label') : null
  M.q('[data-iso="2026-12-10"]').click()
  await wait()
  r.dayClick = M.last()
  const dd = M.q('[data-iso="2026-12-16"]')

  dd.focus()
  M.key(dd, 'ArrowRight')
  r.monthKeyRight = M.d.activeElement.getAttribute('data-iso')
  M.key(M.d.activeElement, 'ArrowDown')
  r.monthKeyDown = M.d.activeElement.getAttribute('data-iso')
  M.q('.gds-sched-chip[tabindex="-1"]').click()

  const A = tools('Agenda')

  r.agendaHeads = A.qa('.gds-agenda-head').map((x) => x.textContent)
  r.agendaRows = A.qa('.gds-agenda-row').length
  r.agendaBadges = A.qa('.gds-badge').map((x) => x.textContent)
  r.agendaFirst = A.q('.gds-agenda-row').textContent
  A.q('.gds-agenda-foot button').click()
  await wait()
  r.agendaAfterMore = {
    rows: A.qa('.gds-agenda-row').length,
    foot: !!A.q('.gds-agenda-foot')
  }

  const T = tools('ScheduleToolbar')

  function btn(label) {
    return T.q('[aria-label="' + label + '"]')
  }

  function seg(label) {
    return T.qa('.gds-seg-item').filter((x) => x.textContent === label)[0]
  }

  function heads() {
    return T.qa('[role=columnheader]').map((x) => x.textContent).join('|')
  }

  r.tbTitle = T.q('.gds-sched-title').textContent
  r.tbHeads = heads()
  btn('Next').click()
  await wait()
  r.tbNext = [T.q('.gds-sched-title').textContent, heads()]
  btn('Previous').click()
  btn('Previous').click()
  await wait()
  r.tbPrev = T.q('.gds-sched-title').textContent
  btn('Next').click()
  await wait()
  seg('Day').click()
  await wait()
  r.tbDay = [T.q('.gds-sched-title').textContent, T.qa('.gds-sched-col').length]
  btn('Next').click()
  await wait()
  r.tbDayNext = T.q('.gds-sched-title').textContent
  seg('Month').click()
  await wait()
  r.tbMonth = [T.q('.gds-sched-title').textContent, !!T.q('.gds-month')]
  btn('Next').click()
  await wait()
  r.tbMonthNext = T.q('.gds-sched-title').textContent
  seg('Agenda').click()
  await wait()
  r.tbAgenda = [T.q('.gds-sched-title').textContent, !!T.q('.gds-agenda')]
  T.qa('button').filter((x) => x.textContent === 'Today')[0].click()
  await wait()
  r.tbToday = T.q('.gds-sched-title').textContent
  r.tbSeg = T.qa('.gds-seg-item').map((x) => x.textContent + ':' + x.getAttribute('aria-checked'))

  return r
}
