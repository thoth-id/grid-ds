window.__tests = window.__tests || {}

window.__tests['controls'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 50)
    })
  }

  const out = {}

  function key(win, el, k, extra) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', Object.assign({
      key: k,
      bubbles: true,
      cancelable: true
    }, extra)))
  }

  function keyUp(win, el, k) {
    el.dispatchEvent(new win.KeyboardEvent('keyup', {
      key: k,
      bubbles: true,
      cancelable: true
    }))
  }

  function ptr(win, el, type) {
    el.dispatchEvent(new win.PointerEvent(type, {
      pointerId: 1,
      button: 0,
      bubbles: true,
      cancelable: true
    }))
  }

  const wp = frame('Pad')
  const pd = wp.document
  const pads = pd.querySelectorAll('#root .gds-group--grid')[0].querySelectorAll('.gds-pad')

  out.pads = pads.length
  out.padTabStops = Array.prototype.filter.call(pads, (b) => b.tabIndex === 0).length
  out.padKbd = pads[0].querySelector('.gds-kbd').textContent
  out.padPlaying = [
    pads[1].getAttribute('aria-pressed'),
    pads[0].getAttribute('aria-pressed'),
    pads[1].parentNode.querySelectorAll('[role=progressbar]').length
  ]
  out.padSelected = pads[0].getAttribute('aria-current')
  pads[0].click()
  await wait()
  out.padTriggerPlays = [pads[0].getAttribute('aria-pressed'), pads[1].getAttribute('aria-pressed')]
  pads[0].focus()
  key(wp, pads[0], 'ArrowRight')
  await wait()
  out.padRight = pd.activeElement === pads[1] && pads[1].tabIndex === 0 && pads[0].tabIndex === -1
  key(wp, pads[1], 'ArrowRight')
  key(wp, pd.activeElement, 'ArrowRight')
  await wait()
  out.padSkipsDisabled = pd.activeElement === pads[0]
  key(wp, pads[0], 'End')
  await wait()
  out.padEnd = pd.activeElement === pads[2]
  key(wp, pads[2], 'Home')
  await wait()
  out.padHome = pd.activeElement === pads[0]
  key(wp, pads[0], 'Enter', {
    shiftKey: true
  })
  await wait()
  out.padShiftEnterSelects = [pads[0].getAttribute('aria-current'), pads[0].getAttribute('aria-pressed')]
  pads[2].dispatchEvent(new wp.MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true
  }))
  await wait()
  out.padContextSelects = [pads[2].getAttribute('aria-current'), pads[0].getAttribute('aria-current')]
  out.padDisabled = pads[3].disabled

  const wbt = frame('Button')
  const bd = wbt.document
  const blocks = bd.querySelectorAll('.gds-btn--block')
  const bbox = blocks[0].parentNode
  const bcs = wbt.getComputedStyle(bbox)
  const bcontent = bbox.clientWidth - parseFloat(bcs.paddingLeft) - parseFloat(bcs.paddingRight)

  out.buttonBlock = {
    count: blocks.length,
    widths: Array.prototype.map.call(blocks, (b) => b.getBoundingClientRect().width).join(),
    container: bcontent,
    fills: Array.prototype.every.call(blocks, (b) => Math.abs(b.getBoundingClientRect().width - bcontent) < 0.5),
    centered: wbt.getComputedStyle(blocks[0]).justifyContent,
    inline: bd.querySelector('.gds-btn:not(.gds-btn--block)').getBoundingClientRect().width < bcontent
  }

  const wt = frame('TilePicker')
  const td = wt.document
  const groups = td.querySelectorAll('.gds-tiles')
  const win = groups[0].querySelectorAll('.gds-tile')

  out.tileRoles = [
    groups[0].getAttribute('role'),
    win[0].getAttribute('role'),
    groups[1].getAttribute('role'),
    groups[1].querySelector('.gds-tile').getAttribute('role')
  ]
  out.tileInitial = Array.prototype.map.call(win, (b) => b.getAttribute('aria-checked')).join()
  out.tileTabStop = Array.prototype.filter.call(win, (b) => b.tabIndex === 0).length + ':' + win[1].tabIndex
  win[0].click()
  await wait()
  out.tileClick = Array
    .prototype.map.call(groups[0].querySelectorAll('.gds-tile'), (b) => b.getAttribute('aria-checked'))
    .join()
  win[0].focus()
  key(wt, win[0], 'ArrowRight')
  await wait()
  out.tileArrow = td.activeElement === win[1] && win[1].getAttribute('aria-checked')
  key(wt, win[1], 'ArrowRight')
  key(wt, td.activeElement, 'ArrowRight')
  await wait()
  out.tileSkipsDisabled = td.activeElement === win[0]
  win[0].click()
  await wait()
  const multi = groups[1].querySelectorAll('.gds-tile')

  out.checkboxStart = Array.prototype.map.call(multi, (b) => b.getAttribute('aria-checked')).join()
  multi[0].focus()
  key(wt, multi[0], 'ArrowRight')
  await wait()
  out.checkboxArrowKeepsValue = [td.activeElement === multi[1], multi[1].getAttribute('aria-checked')]
  multi[1].click()
  await wait()
  multi[0].click()
  await wait()
  out.checkboxToggled = Array.prototype.map.call(multi, (b) => b.getAttribute('aria-checked')).join()
  const icons = groups[2].querySelectorAll('.gds-tile')

  out.iconTiles = icons.length
  out.iconLabel = icons[0].getAttribute('aria-label')
  icons[3].click()
  await wait()
  out.iconSelected = icons[3].getAttribute('aria-checked') + ':' + icons[2].getAttribute('aria-checked')
  icons[3].focus()
  key(wt, icons[3], 'ArrowDown')
  await wait()
  out.iconDown = td.activeElement === icons[11] ||
    td.activeElement === icons[3 +
      Math.round(groups[2].getBoundingClientRect().width / icons[0].getBoundingClientRect().width)]

  const wh = frame('HoldButton')
  const hd = wh.document
  const btns = hd.querySelectorAll('.gds-hold')
  const b = btns[0]

  out.holdStart = b.getAttribute('aria-pressed')
  b.setPointerCapture = function () { }
  ptr(wh, b, 'pointerdown')
  await wait(20)
  out.holdOnAtOnce = b.getAttribute('aria-pressed') + ' ' + hd.querySelector('.cap').textContent.split(': ')[1]
  await wait(80)
  ptr(wh, b, 'pointerup')
  await wait(30)
  out.holdTapLatches = b.getAttribute('aria-pressed') + ' ' + hd.querySelector('.cap').textContent.split(': ')[1]
  ptr(wh, b, 'pointerdown')
  await wait(20)
  out.holdLatchedDown = b.getAttribute('aria-pressed')
  await wait(60)
  ptr(wh, b, 'pointerup')
  await wait(30)
  out.holdSecondTapUnlatches = b.getAttribute('aria-pressed') +
    ' ' +
    hd.querySelector('.cap').textContent.split(': ')[1]
  ptr(wh, b, 'pointerdown')
  await wait(400)
  out.holdStillOn = b.getAttribute('aria-pressed')
  ptr(wh, b, 'pointerup')
  await wait(30)
  out.holdReleased = b.getAttribute('aria-pressed') + ' ' + hd.querySelector('.cap').textContent.split(': ')[1]
  b.focus()
  key(wh, b, ' ')
  key(wh, b, ' ', {
    repeat: true
  })
  await wait(20)
  out.keyOnAtOnce = b.getAttribute('aria-pressed')
  await wait(60)
  keyUp(wh, b, ' ')
  await wait(30)
  out.keyTapLatches = b.getAttribute('aria-pressed') + ' ' + hd.querySelector('.cap').textContent.split(': ')[1]
  key(wh, b, 'Enter')
  await wait(60)
  keyUp(wh, b, 'Enter')
  await wait(30)
  out.keyTapUnlatches = b.getAttribute('aria-pressed')
  key(wh, b, ' ')
  await wait(400)
  out.keyHoldOn = b.getAttribute('aria-pressed')
  keyUp(wh, b, ' ')
  await wait(30)
  out.keyHoldOff = b.getAttribute('aria-pressed') + ' ' + hd.querySelector('.cap').textContent.split(': ')[1]
  const rec = btns[2]

  rec.setPointerCapture = function () { }
  ptr(wh, rec, 'pointerdown')
  await wait(20)
  out.releaseDelayOnAtOnce = rec.getAttribute('aria-pressed')
  await wait(400)
  ptr(wh, rec, 'pointerup')
  await wait(100)
  out.releaseDelayStillOn = rec.getAttribute('aria-pressed')
  await wait(450)
  out.releaseDelayOff = rec.getAttribute('aria-pressed')
  out.holdPrimaryDefault = btns[1].getAttribute('aria-pressed')
  out.holdDisabled = btns[3].disabled

  const wsb = frame('Sidebar')

  out.sidebarKbd = Array
    .prototype.map.call(wsb.document.querySelectorAll('.gds-side-item .gds-kbd'), (k) => k.textContent)
    .join()

  const ws = frame('Sortable')
  const sd = ws.document
  const lists = sd.querySelectorAll('.gds-sortable')
  const pr = lists[lists.length - 1]
  const rows = pr.querySelectorAll('.gds-sortable-item')

  out.prioRows = rows.length
  out.prioLocked = pr.querySelectorAll('.is-locked').length +
    ':' +
    pr.querySelectorAll('.is-locked [aria-label]').length
  out.prioBadge = pr.querySelector('.gds-badge').textContent
  let h0 = rows[2].querySelector('.gds-sort-handle')

  h0.focus()
  key(ws, h0, ' ')
  await wait()
  key(ws, h0, 'ArrowDown')
  await wait()
  key(ws, sd.activeElement, 'ArrowDown')
  await wait()
  key(ws, sd.activeElement, ' ')
  await wait(100)

  function names() {
    return Array
      .prototype.map.call(
        pr.querySelectorAll('.gds-sortable-item'),
        (r) => r.textContent.replace(/drag_indicator|lock|\d|In use/g, '').trim()
      )
      .join('|')
  }

  out.prioDownBlocked = names()
  h0 = pr.querySelectorAll('.gds-sortable-item')[2].querySelector('.gds-sort-handle')
  h0.focus()
  key(ws, h0, ' ')
  await wait()
  key(ws, sd.activeElement, 'ArrowUp')
  await wait()
  key(ws, sd.activeElement, 'ArrowUp')
  await wait()
  key(ws, sd.activeElement, ' ')
  await wait(100)
  out.prioOrder = names()

  return out
}

window.__tests['holdbutton'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 50)
    })
  }

  const out = {}
  const win = frame('HoldButton')
  const doc = win.document
  const R = win.React
  const G = win.Grid

  function mount(props, kids) {
    const box = doc.createElement('div')

    doc.body.appendChild(box)
    const root = win.ReactDOM.createRoot(box)

    root.render(R.createElement(G.HoldButton, props, kids))

    return {
      box: box,
      root: root
    }
  }

  function ptr(el, type) {
    el.dispatchEvent(new win.PointerEvent(type, {
      pointerId: 1,
      button: 0,
      bubbles: true,
      cancelable: true
    }))
  }

  function key(el, type, k) {
    el.dispatchEvent(new win.KeyboardEvent(type, {
      key: k,
      bubbles: true,
      cancelable: true
    }))
  }

  const log = []
  const seen = []
  const m = mount({
    onPressedChange(v, how) {
      log.push(v + ':' + how)
    },
    onPointerDown() {
      seen.push('pd')
    },
    onPointerUp() {
      seen.push('pu')
    },
    onPointerCancel() {
      seen.push('pc')
    },
    onKeyDown() {
      seen.push('kd')
    },
    onKeyUp() {
      seen.push('ku')
    },
    onBlur() {
      seen.push('bl')
    }
  }, 'Talk')

  await wait()
  const b = m.box.querySelector('button')

  b.setPointerCapture = function () { }
  ptr(b, 'pointerdown')
  await wait(20)
  ptr(b, 'pointercancel')
  await wait(20)
  out.cancelReported = log.join()
  log.length = 0
  ptr(b, 'pointerdown')
  await wait(400)
  ptr(b, 'pointerup')
  await wait(20)
  out.holdStillHold = log.join()
  log.length = 0
  key(b, 'keydown', ' ')
  await wait(400)
  key(b, 'keyup', ' ')
  b.focus()
  b.blur()
  await wait(20)
  out.chained = seen.join()
  log.length = 0
  ptr(b, 'pointerdown')
  await wait(20)
  win.dispatchEvent(new win.Event('blur'))
  await wait(20)
  out.windowBlurCancels = log.join()
  log.length = 0
  ptr(b, 'pointerdown')
  await wait(20)
  Object.defineProperty(doc, 'visibilityState', {
    configurable: true,
    get() {
      return 'hidden'
    }
  })
  doc.dispatchEvent(new win.Event('visibilitychange'))
  await wait(20)
  delete doc.visibilityState
  out.hiddenCancels = log.join()
  log.length = 0
  ptr(b, 'pointerdown')
  await wait(20)
  m.root.unmount()
  await wait(20)
  out.unmountCancels = log.join()
  ptr(b, 'pointerup')
  out.unmountedQuiet = log.length === 2

  const late = []
  const m2 = mount({
    releaseDelay: 300,
    onPressedChange(v, how) {
      late.push(v + ':' + how)
    }
  }, 'Rec')

  await wait()
  const b2 = m2.box.querySelector('button')

  b2.setPointerCapture = function () { }
  ptr(b2, 'pointerdown')
  await wait(400)
  ptr(b2, 'pointerup')
  await wait(20)
  m2.root.unmount()
  await wait(400)
  out.unmountFlushesDelay = late.join()

  const m3 = mount({
    icon: 'mic',
    'aria-label': 'Talk'
  })
  const m4 = mount({
    icon: 'mic'
  }, 'Talk')

  await wait()
  const r3 = m3.box.querySelector('button').getBoundingClientRect()

  out.iconOnlySquare = Math.abs(r3.width - r3.height) < 1
  out.iconOnlyClass = m3.box.querySelector('button').classList.contains('gds-btn--icon') &&
    !m4.box.querySelector('button').classList.contains('gds-btn--icon')
  for (const x of [m3, m4]) {
    x.root.unmount()
    x.box.remove()
  }

  return out
}

// Repeated pointermoves inside the same drop slot must not restart the items' slide animation.
window.__tests['sortabledragstable'] = async function () {
  const win = frame('Sortable')
  const doc = win.document

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  function ptr(type, x, y, t) {
    (t || win).dispatchEvent(new win.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: 'mouse',
      button: 0,
      clientX: x,
      clientY: y
    }))
  }

  const items = doc.querySelector('.gds-sortable').querySelectorAll('.gds-sortable-item')
  const el = items[0]
  const b = el.getBoundingClientRect()
  const to = items[2].getBoundingClientRect()
  const handle = el.querySelector('.gds-sort-handle') || el
  let writes = 0
  const observer = new win.MutationObserver((list) => {
    writes += list.filter((m) => !m.target.closest('.gds-sort-ghost')).length
  })

  observer.observe(doc.querySelector('.gds-sortable'), {
    attributes: true,
    attributeFilter: ['style'],
    subtree: true
  })
  ptr('pointerdown', b.left + 20, b.top + 10, handle)
  ptr('pointermove', b.left + 20, b.top + 30)
  await wait()
  ptr('pointermove', to.left + 20, to.top + to.height / 2)
  await wait(30)
  writes = 0

  for (let i = 0; i < 10; i++) {
    ptr('pointermove', to.left + 20 + i, to.top + to.height / 2)
    await wait(20)
  }

  observer.disconnect()
  ptr('pointerup', to.left + 20, to.top + to.height / 2)
  await wait(250)

  if (writes) {
    throw new Error('items were re-animated ' + writes + ' times while the drop slot did not change')
  }

  return {
    sameSlotStyleWrites: writes
  }
}

window.__tests['buttonLoading'] = async function () {
  const win = frame('Button')
  const doc = win.document
  const h = win.React.createElement
  const host = doc.createElement('div')
  const root = win.ReactDOM.createRoot(host)
  const out = {}
  let clicks = 0
  let submits = 0

  function wait() {
    return new Promise((resolve) => {
      setTimeout(resolve, 60)
    })
  }

  function onSubmit(event) {
    event.preventDefault()
    submits++
  }

  function render(loading) {
    root.render(h('form', { onSubmit }, h(win.Grid.Button, {
      loading,
      type: 'submit',
      onClick() {
        clicks++
      }
    }, 'Save')))
  }

  doc.body.appendChild(host)
  render(false)
  await wait()
  const button = host.querySelector('button')

  button.focus()
  button.click()
  out.idle = clicks === 1 && submits === 1 && !button.hasAttribute('aria-disabled')
  render(true)
  await wait()
  button.click()
  out.keepsFocus = doc.activeElement === button
  out.ignoresPress = clicks === 1 && submits === 1
  out.announced = button.getAttribute('aria-disabled') === 'true' && button.getAttribute('aria-busy') === 'true'
  root.unmount()
  host.remove()

  return out
}

window.__tests['groupGrid'] = async function () {
  function wait() {
    return new Promise((resolve) => {
      setTimeout(resolve, 60)
    })
  }

  const win = frame('Group')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement
  const host = doc.createElement('div')
  const out = {}

  function key(el, k) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true
    }))
  }

  function pad(label) {
    return h(G.Pad, { key: label, label })
  }

  host.style.width = '600px'
  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)

  root.render(h(G.Group, { label: 'Outer', layout: 'grid', minWidth: 150 },
    h('div', { key: 'cell' }, pad('In a cell')),
    pad('One'),
    pad('Two'),
    h(G.Button, { key: 'button' }, 'Plain'),
    h(G.Card, { key: 'card' },
      h(G.Card.Content, null,
        h(G.Group, { label: 'Inner', layout: 'grid' }, pad('Three'), pad('Four'))
      )
    )
  ))
  await wait()

  const pads = Array.from(host.querySelectorAll('.gds-pad'))
  const stops = () => pads.map((el) => el.tabIndex).join()
  const cells = Array.from(host.firstElementChild.children)
  const borders = cells.map((cell) => {
    const style = win.getComputedStyle(cell)

    return [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth].join()
  })

  out.cellsShareLines = borders.every((border) => border === '0px,1px,1px,0px')
  out.aPadInACellHasNoBorder = win.getComputedStyle(pads[0].parentNode).borderTopWidth === '0px'
  out.eachGroupIsOneStop = stops() === '0,-1,-1,0,-1'
  out.buttonKeepsItsStop = cells[3].tabIndex === 0
  pads[0].focus()
  key(pads[0], 'ArrowRight')
  await wait()
  out.arrowReachesTheNextPad = doc.activeElement === pads[1] && stops() === '-1,0,-1,0,-1'
  key(pads[1], 'End')
  await wait()
  out.endStaysInTheGroup = doc.activeElement === pads[2]
  pads[3].focus()
  key(pads[3], 'ArrowRight')
  await wait()
  out.innerGroupMovesAlone = doc.activeElement === pads[4] && stops() === '-1,-1,0,-1,0'
  root.unmount()
  host.remove()

  return out
}
