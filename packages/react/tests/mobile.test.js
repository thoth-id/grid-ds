window.__tests = window.__tests || {}
window.__expectFalse = window.__expectFalse || {}

window.__expectFalse['mobile'] = [
  'appbar.initiallyCollapsed',
  'sheet.afterDrag'
]

window.__tests['mobile'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  function key(win, el, k) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true
    }))
  }

  function ptr(win, el, type, y, id) {
    el.dispatchEvent(new win.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: id || 1,
      pointerType: 'touch',
      button: 0,
      clientX: 100,
      clientY: y
    }))
  }

  const out = {}

  try {
    const win = frame('TabBar')
    const doc = win.document
    const navs = doc.querySelectorAll('nav.gds-mob-tabbar')
    const nav = navs[0]
    const tabs = nav.querySelectorAll('.gds-mob-tab')

    function cur(n) {
      return Array.prototype.map.call(n.querySelectorAll('[aria-current]'), (b) => b.textContent)
    }

    const t = {
      nav: !!nav,
      tag: tabs[0].tagName,
      items: [tabs.length, navs[1].querySelectorAll('.gds-mob-tab').length],
      current: cur(nav),
      badge: nav.querySelector('.gds-mob-tab-badge').textContent,
      badge99: navs[1].querySelector('.gds-mob-tab-badge').textContent,
      label: tabs[1].getAttribute('aria-label'),
      labelFallback: navs[1].querySelectorAll('.gds-mob-tab')[1].getAttribute('aria-label')
    }

    t.labelsOk = t.label === 'Orders, 3 new orders' && t.labelFallback === 'Orders, 120'
    t.height = Math.round(tabs[0].getBoundingClientRect().height)
    t.width = Math.round(navs[1].querySelectorAll('.gds-mob-tab')[0].getBoundingClientRect().width)
    t.tabindex = Array.prototype.map.call(tabs, (b) => b.tabIndex)
    tabs[1].click()
    await wait()
    t.afterClick = cur(nav)
    t.screen = doc.querySelector('.screen h2').textContent
    tabs[1].focus()
    key(win, tabs[1], 'ArrowRight')
    t.right = doc.activeElement.textContent
    key(win, doc.activeElement, 'ArrowRight')
    t.wrap = doc.activeElement.textContent
    key(win, doc.activeElement, 'ArrowLeft')
    t.left = doc.activeElement.textContent
    key(win, doc.activeElement, 'Home')
    t.home = doc.activeElement.textContent
    key(win, doc.activeElement, 'End')
    t.end = doc.activeElement.textContent
    t.arrowDoesNotSelect = cur(nav)
    t.topLine = win.getComputedStyle(nav).borderTopWidth
    out.tabbar = t
  } catch (error) {
    out.tabbar = {
      threw: error.message + ' @' + (error.stack || '').split('\n')[1]
    }
  }

  try {
    const win = frame('AppBar')
    const doc = win.document
    const bars = doc.querySelectorAll('.gds-mob-appbar')
    const a = {
      count: bars.length
    }

    a.back = !!bars[1].querySelector('.gds-mob-back')
    a.backLabel = bars[1].querySelector('.gds-mob-back').getAttribute('aria-label')
    a.actions = [
      bars[0].querySelectorAll('.gds-mob-appbar-actions button').length,
      bars[1].querySelectorAll('.gds-mob-appbar-actions button').length
    ]
    const title = bars[1].querySelector('.gds-mob-appbar-title')

    a.truncates = title.scrollWidth > title.clientWidth
    a.h1 = doc.querySelectorAll('h1').length
    const big = bars[2]
    const sc = doc.querySelector('.scroller')

    a.initiallyCollapsed = big.classList.contains('is-collapsed')
    a.smallOpacityBefore = win.getComputedStyle(big.querySelector('.gds-mob-appbar-title')).opacity
    const smallEl = big.querySelector('.gds-mob-appbar-title')
    const largeEl = doc.querySelector('.gds-mob-large-title')
    let prev = -1
    let steps = 0
    const noTitle = []
    const notMonotonic = []
    const seen = []

    for (let top = 0; top <= 120; top += 2) {
      sc.scrollTop = top
      sc.dispatchEvent(new win.Event('scroll'))
      await wait(16)
      const so = parseFloat(win.getComputedStyle(smallEl).opacity)
      const lo = parseFloat(win.getComputedStyle(largeEl).opacity)

      steps++

      if (Math.max(so, lo) < 0.5) {
        noTitle.push(top)
      }

      if (so < prev - 0.001) {
        notMonotonic.push(top)
      }

      if (top % 10 === 0) {
        seen.push(top + ':' + so.toFixed(2) + '/' + lo.toFixed(2))
      }

      prev = so
    }

    a.sweep = {
      steps: steps,
      stepsWithoutTitle: noTitle,
      notMonotonic: notMonotonic,
      ok: !noTitle.length && !notMonotonic.length,
      smallThenLarge: seen.join(' ')
    }
    sc.scrollTop = 300
    sc.dispatchEvent(new win.Event('scroll'))
    await wait(250)
    a.collapsed = big.classList.contains('is-collapsed')
    a.smallOpacityAfter = win.getComputedStyle(big.querySelector('.gds-mob-appbar-title')).opacity
    a.stuck = Math.round(big.getBoundingClientRect().top - sc.getBoundingClientRect().top)
    sc.scrollTop = 0
    sc.dispatchEvent(new win.Event('scroll'))
    await wait(100)
    a.expanded = !big.classList.contains('is-collapsed')
    out.appbar = a
  } catch (error) {
    out.appbar = {
      threw: error.message + ' @' + (error.stack || '').split('\n')[1]
    }
  }

  try {
    const win = frame('BottomSheet')
    const doc = win.document
    const phones = doc.querySelectorAll('.phone')
    const s = {}
    const dlg = phones[0].querySelector('[role=dialog]')
    const ph = phones[0].getBoundingClientRect().height

    function frac(el) {
      return Math.round(el.getBoundingClientRect().height / ph * 100)
    }

    dlg.style.transition = 'none'
    s.open = !!dlg
    s.modal = dlg.getAttribute('aria-modal')
    s.labelled = doc.getElementById(dlg.getAttribute('aria-labelledby')).textContent
    s.height0 = frac(dlg)
    s.scrim = win.getComputedStyle(dlg.parentNode).backgroundColor !== 'rgba(0, 0, 0, 0)'
    s.headTouch = win.getComputedStyle(dlg.querySelector('.gds-mob-sheet-head')).touchAction
    s.bodyUnpadded = win.getComputedStyle(phones[0].querySelector('.gds-mob-sheet-body')).paddingTop
    s.paddedOff = !phones[0].querySelector('.gds-mob-sheet-body').classList.contains('is-padded') &&
      s.bodyUnpadded === '0px'
    s.bodyTouch = win.getComputedStyle(dlg.querySelector('.gds-mob-sheet-body')).touchAction
    const head = dlg.querySelector('.gds-mob-sheet-head')
    const grab = dlg.querySelector('.gds-mob-grab')
    let y = grab.getBoundingClientRect().top + 10

    ptr(win, grab, 'pointerdown', y)
    await wait()
    ptr(win, grab, 'pointermove', y - 100)
    await wait()
    ptr(win, grab, 'pointermove', y - 250)
    await wait(100)
    s.duringDrag = dlg.classList.contains('is-drag')
    ptr(win, grab, 'pointerup', y - 250)
    await wait(200)
    s.snapUp = frac(dlg)
    s.afterDrag = dlg.classList.contains('is-drag')
    y = grab.getBoundingClientRect().top + 10
    ptr(win, grab, 'pointerdown', y)
    await wait()
    ptr(win, grab, 'pointermove', y + 60)
    await wait(100)
    ptr(win, grab, 'pointermove', y + 150)
    await wait(100)
    ptr(win, grab, 'pointerup', y + 150)
    await wait(200)
    s.snapDown = frac(dlg)
    grab.click()
    await wait(200)
    s.clickCycles = frac(dlg)
    grab.focus()
    key(win, grab, 'ArrowDown')
    await wait(200)
    s.arrowDown = frac(dlg)
    const body = dlg.querySelector('.gds-mob-sheet-body')

    s.bodyScrolls = body.scrollHeight > body.clientHeight
    key(win, grab, 'ArrowUp')
    await wait(200)
    s.arrowUp = frac(dlg)
    const focusables = dlg.querySelectorAll('button:not(:disabled), [tabindex="0"]')

    focusables[focusables.length - 1].focus()
    const ev = new win.KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true
    })

    focusables[focusables.length - 1].dispatchEvent(ev)
    s.trapWrapped = ev.defaultPrevented && doc.activeElement === focusables[0]
    ptr(win, grab, 'pointerdown', y)
    await wait()
    ptr(win, grab, 'pointermove', y + 200)
    await wait(100)
    ptr(win, grab, 'pointermove', y + 500)
    await wait(100)
    ptr(win, grab, 'pointerup', y + 500)
    await wait(200)
    s.dismissedByDrag = !phones[0].querySelector('[role=dialog]')

    const trig = phones[1].querySelector('.pad button')

    s.closedAtStart = !phones[1].querySelector('[role=dialog]')
    trig.focus()
    trig.click()
    await wait(150)
    let dlg2 = phones[1].querySelector('[role=dialog]')

    s.opened = !!dlg2
    s.bodyPadded = win.getComputedStyle(dlg2.querySelector('.gds-mob-sheet-body')).paddingTop +
      ' ' +
      win.getComputedStyle(dlg2.querySelector('.gds-mob-sheet-foot')).paddingLeft
    const probe = doc.createElement('div')

    probe.style.padding = 'var(--gds-space-4)'
    doc.body.appendChild(probe)
    const space = win.getComputedStyle(probe).paddingTop

    probe.remove()
    const padded = win.getComputedStyle(dlg2.querySelector('.gds-mob-sheet-body'))

    s.paddedOn = dlg2.querySelector('.gds-mob-sheet-body').classList.contains('is-padded') &&
      [padded.paddingTop, padded.paddingRight, padded.paddingBottom, padded.paddingLeft].every((v) => v === space)
    s.opened60 = dlg2 &&
      Math.round(dlg2.getBoundingClientRect().height / phones[1].getBoundingClientRect().height * 100)
    s.focus2 = dlg2 && dlg2.contains(doc.activeElement)
    key(win, dlg2, 'Escape')
    await wait(150)
    s.escapeCloses = !phones[1].querySelector('[role=dialog]')
    s.focusBack = doc.activeElement === trig
    trig.click()
    await wait(150)
    dlg2 = phones[1].querySelector('[role=dialog]')
    dlg2.parentNode.dispatchEvent(new win.PointerEvent('pointerdown', {
      bubbles: true,
      pointerId: 2
    }))
    await wait(100)
    s.scrimCloses = !phones[1].querySelector('[role=dialog]')
    trig.click()
    await wait(150)
    phones[1].querySelector('[aria-label=Close]').click()
    await wait(100)
    s.closeButton = !phones[1].querySelector('[role=dialog]')
    trig.click()
    await wait(150)
    phones[1].querySelector('.gds-mob-sheet-foot button').click()
    await wait(100)
    s.footerClose = !phones[1].querySelector('[role=dialog]')
    out.sheet = s
  } catch (error) {
    out.sheet = {
      threw: error.message + ' @' + (error.stack || '').split('\n')[1]
    }
  }

  try {
    const win = frame('ActionSheet')
    const doc = win.document
    const phones = doc.querySelectorAll('.phone')
    const x = {}
    const dlg = phones[0].querySelector('[role=dialog]')
    const btns = dlg.querySelectorAll('.gds-mob-action')

    x.actions = Array.prototype.map.call(btns, (b) => b.textContent)
    x.dangerColor = win.getComputedStyle(btns[3]).color === win
      .getComputedStyle(doc.documentElement)
      .getPropertyValue('--gds-danger') ||
      win.getComputedStyle(btns[3]).color !== win.getComputedStyle(btns[0]).color
    x.heightMin = Math.round(btns[0].getBoundingClientRect().height)
    btns[4].click()
    await wait(100)
    x.cancelCloses = !phones[0].querySelector('[role=dialog]')
    const trig = phones[1].querySelector('.pad button')

    trig.click()
    await wait(150)
    const dlg2 = phones[1].querySelector('[role=dialog]')

    x.label = dlg2.getAttribute('aria-label')
    x.focusFirst = doc.activeElement === dlg2.querySelector('.gds-mob-action')
    x.description = dlg2.querySelector('.gds-mob-actions-desc').textContent
    key(win, dlg2, 'Escape')
    await wait(100)
    x.escape = !phones[1].querySelector('[role=dialog]')
    trig.click()
    await wait(150)
    phones[1].querySelectorAll('.gds-mob-action')[1].click()
    await wait(100)
    x.selectCloses = !phones[1].querySelector('[role=dialog]')
    out.action = x
  } catch (error) {
    out.action = {
      threw: error.message + ' @' + (error.stack || '').split('\n')[1]
    }
  }

  try {
    const win = frame('TemplateMobile')
    const doc = win.document
    const m = {}

    m.sheetClosed = !doc.querySelector('[role=dialog]')
    m.tabs = doc.querySelectorAll('.gds-mob-tab').length
    m.rows = doc.querySelectorAll('.gds-li').length
    doc.querySelector('button.gds-btn--primary').click()
    await wait(150)
    m.sheetOpen = !!doc.querySelector('[role=dialog]')
    doc.querySelectorAll('.gds-check-input')[1].click()
    await wait(100)
    m.rowsFiltered = doc.querySelectorAll('.gds-li').length
    key(win, doc.querySelector('[role=dialog]'), 'Escape')
    await wait(100)
    m.sheetClosedAgain = !doc.querySelector('[role=dialog]')
    out.template = m
  } catch (error) {
    out.template = {
      threw: error.message + ' @' + (error.stack || '').split('\n')[1]
    }
  }

  return out
}

window.__tests['tabBarStop'] = async function () {
  const win = frame('TabBar')
  const h = win.React.createElement
  const host = win.document.createElement('div')
  const root = win.ReactDOM.createRoot(host)
  const items = ['a', 'b', 'c'].map((value) => ({ value, label: value, icon: 'home' }))

  win.document.body.appendChild(host)

  async function stops(props) {
    root.render(h(win.Grid.TabBar, { fixed: false, items, ...props }))
    await new Promise((resolve) => {
      setTimeout(resolve, 60)
    })

    return Array.from(host.querySelectorAll('.gds-mob-tab'), (tab) => tab.tabIndex).join()
  }

  const firstDisabled = items.map((item, index) => ({ ...item, disabled: index === 0 }))
  const out = {
    selected: await stops({ value: 'b' }) === '-1,0,-1',
    unknownValue: await stops({ value: 'other' }) === '0,-1,-1',
    disabledFirst: await stops({ value: 'other', items: firstDisabled }) === '-1,0,-1',
    disabledSelected: await stops({ value: 'a', items: firstDisabled }) === '-1,0,-1',
    noneMarked: !host.querySelector('.gds-mob-tab:not(:disabled)[aria-current]')
  }

  root.unmount()
  host.remove()

  return out
}
