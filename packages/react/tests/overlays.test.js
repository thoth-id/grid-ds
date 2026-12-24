window.__tests = window.__tests || {}

function overlaysKit(win) {
  const doc = win.document
  const h = win.React.createElement

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  function mount(node) {
    const host = doc.createElement('div')

    doc.body.appendChild(host)
    const root = win.ReactDOM.createRoot(host)

    root.render(node)

    return {
      host: host,
      unmount() {
        root.unmount()
        host.remove()
      }
    }
  }

  function key(el, k, shift) {
    const e = new win.KeyboardEvent('keydown', {
      key: k,
      shiftKey: !!shift,
      bubbles: true,
      cancelable: true
    })

    el.dispatchEvent(e)

    return e
  }

  // The button menu: `label` is the text of the trigger, the rest goes to Menu (`items` to Menu.Content).
  function menu(props) {
    const { items, label, ...rest } = props

    return h(
      win.Grid.Menu,
      rest,
      h(win.Grid.Menu.Trigger, null, h(win.Grid.Button, null, label)),
      h(win.Grid.Menu.Content, { items: items })
    )
  }

  return {
    w: win,
    d: doc,
    h: h,
    G: win.Grid,
    wait: wait,
    mount: mount,
    key: key,
    menu: menu
  }
}

window.__tests['dialog'] = async function () {
  const k = overlaysKit(frame('Dialog'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  let clicks = 0

  function dlg() {
    return d.querySelector('#dlg-app [role=dialog]')
  }

  const m = k.mount(h(
    'div',
    {
      id: 'dlg-app'
    },
    h(
      'main',
      {
        id: 'dlg-main'
      },
      h('aside', {
        id: 'dlg-pre'
      }),
      h(
        'p',
        {
          id: 'dlg-plain'
        },
        'plain'
      ),
      h(
        G.Dialog,
        null,
        h(
          G.Dialog.Trigger,
          null,
          h(
            'button',
            {
              id: 'dlg-trg',
              onClick() {
                clicks++
              }
            },
            'Open'
          )
        ),
        h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Outer')),
        h(
          G.Dialog.Content,
          null,
          h(
            'details',
            null,
            h(
              'summary',
              {
                id: 'dlg-sum'
              },
              'More'
            ),
            'x'
          ),
          h(
            'div',
            {
              id: 'dlg-ce',
              contentEditable: 'true',
              suppressContentEditableWarning: true
            },
            'edit'
          ),
          h(
            'div',
            {
              contentEditable: 'false'
            },
            'no'
          ),
          h(
            'select',
            {
              disabled: true
            },
            h('option', null, 'a')
          ),
          h('textarea', {
            disabled: true
          }),
          h(
            'span',
            {
              id: 'dlg-pos',
              tabIndex: 2
            },
            'p'
          ),
          h(
            G.Dialog,
            null,
            h(
              G.Dialog.Trigger,
              null,
              h(
                'button',
                {
                  id: 'dlg-inner-trg'
                },
                'Inner'
              )
            ),
            h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Inner')),
            h(G.Dialog.Content, null, h('input', {
              id: 'dlg-inner-in',
              'aria-label': 'in'
            }))
          )
        ),
        h(G.Dialog.Footer, null, h(
          'button',
          {
            id: 'dlg-ok',
            type: 'button'
          },
          'OK'
        ))
      )
    )
  ))

  await k.wait(100)
  const trg = d.getElementById('dlg-trg')
  const pre = d.getElementById('dlg-pre')
  const plain = d.getElementById('dlg-plain')

  pre.inert = true
  const others = Array.prototype.filter.call(
    d.body.children,
    (el) => el !== m.host && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE'
  )
  const othersBefore = others.map((el) => el.inert)

  trg.focus()
  trg.click()
  await k.wait()
  out.opens = !!dlg()
  out.triggerOnClickCalled = clicks === 1
  out.triggerInert = trg.inert === true
  out.plainInert = plain.inert === true
  out.pageInert = others.length > 0 && others.every((el) => el.inert === true)
  out.panelNotInert = !dlg().inert && !dlg().closest('[inert]')
  const panel = dlg()

  const x = panel.querySelector('.gds-dialog-x')
  const ok = d.getElementById('dlg-ok')
  const pos = d.getElementById('dlg-pos')

  out.selectorsReachable = !!d.getElementById('dlg-sum') && !!d.getElementById('dlg-ce')
  pos.focus()
  const e1 = k.key(panel, 'Tab', false)

  out.positiveTabindexIsInTrap = d.activeElement === pos || d.activeElement === ok
  ok.focus()
  const e2 = k.key(panel, 'Tab', false)

  out.tabWrapsFromLast = e2.defaultPrevented && d.activeElement === x
  panel.focus()
  const e3 = k.key(panel, 'Tab', true)

  out.shiftTabFromPanelWraps = e3.defaultPrevented && d.activeElement === ok
  x.focus()
  const e4 = k.key(panel, 'Tab', true)

  out.shiftTabFromFirstWraps = e4.defaultPrevented && d.activeElement === ok

  d.getElementById('dlg-inner-trg').click()
  await k.wait()
  const inner = d.querySelectorAll('#dlg-app [role=dialog]')[1]

  out.nestedOpens = !!inner
  out.nestedOuterTriggerStaysInert = trg.inert === true && plain.inert === true
  out.nestedInnerTriggerInert = d.getElementById('dlg-inner-trg').inert === true
  out.nestedInnerFocusable = !!inner && !inner.closest('[inert]')
  k.key(inner, 'Escape')
  await k.wait()
  out.nestedClosed = d.querySelectorAll('#dlg-app [role=dialog]').length === 1
  out.afterInnerOuterStillInert = trg.inert === true && plain.inert === true && others.every((el) => el.inert === true)
  out.afterInnerTriggerUsable = d.getElementById('dlg-inner-trg').inert === false

  k.key(dlg(), 'Escape')
  await k.wait()
  out.closed = !dlg()
  out.restoredTrigger = trg.inert === false
  out.restoredPlain = plain.inert === false
  out.restoredPrior = pre.inert === true
  out.restoredPage = others.every((el, i) => el.inert === othersBefore[i])
  out.focusBack = d.activeElement === trg
  m.unmount()

  return out
}

window.__tests['dialogTrap'] = async function () {
  const k = overlaysKit(frame('Dialog'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const m = k.mount(h(
    G.Dialog,
    {
      defaultOpen: true,
      dismissible: false,
      label: 'Trap'
    },
    h(
      G.Dialog.Content,
      null,
      h(
        'span',
        {
          id: 'trap-a',
          tabIndex: 0
        },
        'a'
      ),
      h('iframe', {
        id: 'trap-frame',
        title: 'f'
      }),
      h(
        'select',
        {
          disabled: true
        },
        h('option', null, 'x')
      ),
      h('textarea', {
        disabled: true
      }),
      h(
        'div',
        {
          contentEditable: 'false',
          tabIndex: -1
        },
        'no'
      )
    )
  ))

  await k.wait(100)
  const panel = m.host.querySelector('[role=dialog]')
  const a = d.getElementById('trap-a')
  const fr = d.getElementById('trap-frame')

  out.iframeIsLast = (function () {
    fr.focus()
    const e = k.key(panel, 'Tab', false)

    return e.defaultPrevented && d.activeElement === a
  })()
  out.skipsDisabledAndNegative = (function () {
    a.focus()
    const e = k.key(panel, 'Tab', true)

    return e.defaultPrevented && d.activeElement === fr
  })()
  m.unmount()

  return out
}

window.__tests['dialogHidden'] = async function () {
  const k = overlaysKit(frame('Dialog'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const m = k.mount(h(
    G.Dialog,
    {
      defaultOpen: true
    },
    h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Hidden')),
    h(
      G.Dialog.Content,
      null,
      h('input', {
        id: 'hid-in',
        'aria-label': 'in'
      }),
      h(G.Accordion, {
        items: [
          {
            value: 'a',
            title: 'Closed',
            content: h(
              'button',
              {
                id: 'hid-btn'
              },
              'Inside'
            )
          }
        ]
      })
    )
  ))

  await k.wait(100)
  const dlgs = d.querySelectorAll('[role=dialog]')
  const panel = dlgs[dlgs.length - 1]
  const x = panel.querySelector('.gds-dialog-x')
  const trig = panel.querySelector('.gds-acc-trigger')

  out.panelInert = d.getElementById('hid-btn').closest('[inert]') !== null
  trig.focus()
  const e1 = k.key(panel, 'Tab', false)

  out.tabFromLastVisibleWraps = e1.defaultPrevented && d.activeElement === x
  x.focus()
  const e2 = k.key(panel, 'Tab', true)

  out.shiftTabLandsOnVisible = e2.defaultPrevented && d.activeElement === trig
  m.unmount()

  return out
}

window.__tests['dialogToaster'] = async function () {
  const k = overlaysKit(frame('Dialog'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const inertBefore = d.querySelectorAll('[inert]').length
  const m = k.mount(h('div', null, h(G.GridProvider, null, h(
    G.Dialog,
    {
      defaultOpen: true,
      label: 'Toast'
    },
    h(G.Dialog.Content, null, 'x')
  ))))

  await k.wait(100)
  G.Toast.show({
    title: 'Saved',
    duration: 400,
    action: {
      label: 'Undo',
      onClick() { }
    }
  })
  await k.wait(100)
  const region = d.querySelector('.gds-toaster')

  out.toasterRendered = !!region && !!region.querySelector('.gds-toast')
  out.toasterNotInert = !!region && !region.inert && !region.closest('[inert]')
  out.dialogOpenAndPageInert = !!d.querySelector('[role=dialog]')
  m.unmount()
  await k.wait()
  const n = k.mount(h(
    'div',
    null,
    h(
      'div',
      {
        id: 'dt-side'
      },
      h(G.GridProvider, null, h(
        'nav',
        {
          id: 'dt-nav'
        },
        'Nav'
      ))
    ),
    h('main', null, h(
      G.Dialog,
      {
        defaultOpen: true,
        label: 'Nested'
      },
      h(G.Dialog.Content, null, 'x')
    ))
  ))

  await k.wait(100)
  const nested = d.querySelector('#dt-side .gds-toaster')

  out.nestedToasterNotInert = !!nested && !nested.closest('[inert]')
  out.nestedSiblingInert = d.getElementById('dt-nav').inert === true
  n.unmount()
  await k.wait()
  out.nestedRestored = d.querySelectorAll('[inert]').length === inertBefore

  return out
}

window.__tests['popover'] = async function () {
  const k = overlaysKit(frame('Popover'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  let clicks = 0
  let veto = false
  const m = k.mount(h(
    'div',
    {
      id: 'pop-app'
    },
    h(
      G.Popover,
      {
        label: 'Form'
      },
      h(
        G.Popover.Trigger,
        null,
        h(
          'button',
          {
            id: 'pop-trg',
            onClick(e) {
              clicks++

              if (veto) {
                e.preventDefault()
              }
            }
          },
          'Open'
        )
      ),
      h(
        G.Popover.Content,
        null,
        h('input', {
          id: 'pop-in',
          'aria-label': 'in'
        }),
        h(
          'button',
          {
            id: 'pop-last'
          },
          'Last'
        )
      )
    ),
    h(
      G.Popover,
      {
        label: 'Text'
      },
      h(
        G.Popover.Trigger,
        null,
        h(
          'button',
          {
            id: 'pop-trg2'
          },
          'Text'
        )
      ),
      h(G.Popover.Content, null, h('p', null, 'No controls'))
    ),
    h(
      'button',
      {
        id: 'pop-out'
      },
      'Outside'
    )
  ))

  await k.wait(100)
  const trg = d.getElementById('pop-trg')
  const out1 = d.getElementById('pop-out')

  function pop() {
    return d.querySelector('#pop-app [role=dialog]')
  }

  trg.focus()
  trg.click()
  await k.wait()
  out.opens = !!pop()
  out.triggerOnClickCalled = clicks === 1
  out.focusMovesIn = d.activeElement === d.getElementById('pop-in')
  k.key(pop(), 'Escape')
  await k.wait()
  out.escapeCloses = !pop()
  out.focusReturnsToTrigger = d.activeElement === trg

  trg.click()
  await k.wait()
  d.getElementById('pop-last').focus()
  out.shiftTabBackToTriggerStaysOpen = (trg.focus(), await k.wait(), !!pop())
  d.getElementById('pop-in').focus()
  out1.focus()
  await k.wait()
  out.tabOutCloses = !pop()
  out.focusStaysOutside = d.activeElement === out1

  veto = true
  trg.click()
  await k.wait()
  out.preventDefaultKeepsClosed = clicks === 3 && !pop()
  veto = false

  d.getElementById('pop-trg2').click()
  await k.wait()
  out.panelFocusedWithoutControls = d.activeElement === pop() && pop().getAttribute('tabindex') === '-1'
  d.getElementById('pop-trg2').click()
  await k.wait()
  out.toggleCloses = !pop()
  out.toggleFocusReturns = d.activeElement === d.getElementById('pop-trg2') || d.activeElement === d.body
  m.unmount()

  return out
}

window.__tests['popoverDefaultOpen'] = async function () {
  const k = overlaysKit(frame('Popover'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const m = k.mount(h(k.w.React.StrictMode, null, h(
    'div',
    {
      id: 'pdo-app'
    },
    h(
      'button',
      {
        id: 'pdo-before'
      },
      'Before'
    ),
    h(
      G.Popover,
      {
        defaultOpen: true,
        label: 'Default'
      },
      h(
        G.Popover.Trigger,
        null,
        h(
          'button',
          {
            id: 'pdo-trg'
          },
          'Open'
        )
      ),
      h(
        G.Popover.Content,
        null,
        h('input', {
          id: 'pdo-in',
          'aria-label': 'in'
        })
      )
    )
  )))

  if (d.getElementById('pdo-before')) {
    d.getElementById('pdo-before').focus()
  }

  await k.wait(100)
  const before = d.getElementById('pdo-before')

  function pop() {
    return d.querySelector('#pdo-app [role=dialog]')
  }

  out.openOnMount = !!pop()
  out.focusNotStolen = !pop().contains(d.activeElement)
  before.focus()
  await k.wait()
  out.focusOutsideCloses = !pop() && d.activeElement === before
  const trg = d.getElementById('pdo-trg')

  trg.click()
  await k.wait()
  out.laterOpenMovesFocus = d.activeElement === d.getElementById('pdo-in')
  k.key(pop(), 'Escape')
  await k.wait()
  out.laterCloseReturnsFocus = d.activeElement === trg
  m.unmount()

  return out
}

window.__tests['tooltip'] = async function () {
  const k = overlaysKit(frame('Tooltip'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const m = k.mount(h(
    'div',
    {
      id: 'tip-app',
      style: {
        overflow: 'hidden',
        width: 120,
        height: 40,
        paddingTop: 30,
        paddingLeft: 40
      }
    },
    h(
      G.Tooltip,
      {
        content: 'Hello',
        delay: 0
      },
      h(
        'button',
        {
          id: 'tip-btn'
        },
        'Hi'
      )
    ),
    h(
      'div',
      {
        style: {
          position: 'fixed',
          top: 8,
          left: 160
        }
      },
      h(
        G.Tooltip,
        {
          content: 'Below',
          delay: 0,
          side: 'bottom'
        },
        h(
          'button',
          {
            id: 'tip-btn2'
          },
          'Lo'
        )
      )
    )
  ))

  await k.wait(100)
  const btn = d.getElementById('tip-btn')
  const btn2 = d.getElementById('tip-btn2')

  function tipOf(b) {
    const id = b.getAttribute('aria-describedby')

    return id && d.getElementById(id)
  }

  out.closedByDefault = !tipOf(btn)
  btn.focus()
  await k.wait(100)
  const tip = tipOf(btn)

  out.opens = !!tip && tip.getAttribute('role') === 'tooltip'
  out.parentIsBody = !!tip && tip.parentNode === d.body
  out.outsideClippingParent = !!tip && !d.getElementById('tip-app').contains(tip)
  const b = btn.getBoundingClientRect()
  const r = tip.getBoundingClientRect()

  out.centeredAbove = Math.abs((r.left + r.width / 2) - (b.left + b.width / 2)) < 2 &&
    r.bottom <= b.top &&
    b.top - r.bottom < 10
  btn2.focus()
  await k.wait(100)
  const tip2 = tipOf(btn2)
  const b2 = btn2.getBoundingClientRect()
  const r2 = tip2.getBoundingClientRect()

  out.belowSide = !tipOf(btn) &&
    tip2.parentNode === d.body &&
    r2.top >= b2.bottom &&
    r2.top - b2.bottom < 10 &&
    Math.abs((r2.left + r2.width / 2) - (b2.left + b2.width / 2)) < 2
  k.key(btn2.parentNode, 'Escape')
  await k.wait()
  out.escapeHides = !tipOf(btn2) && !d.getElementById(tip2.id)
  btn.focus()
  await k.wait(100)
  const id = tipOf(btn).id

  m.unmount()
  await k.wait()
  out.removedOnUnmount = !d.getElementById(id)

  return out
}

window.__tests['tooltipFlip'] = async function () {
  const k = overlaysKit(frame('Tooltip'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}

  function corner(id, side, style) {
    return h(
      'div',
      {
        style: Object.assign({ position: 'fixed' }, style)
      },
      h(
        G.Tooltip,
        {
          content: 'A label long enough to pass the edge',
          delay: 0,
          side
        },
        h(
          'button',
          {
            id
          },
          'X'
        )
      )
    )
  }

  const m = k.mount(h(
    'div',
    null,
    corner('flip-top', 'top', { top: 0, left: 0 }),
    corner('flip-bottom', 'bottom', { bottom: 0, right: 0 })
  ))

  await k.wait(100)
  const root = d.documentElement

  function tipOf(b) {
    return d.getElementById(b.getAttribute('aria-describedby'))
  }

  const top = d.getElementById('flip-top')

  top.focus()
  await k.wait(100)
  const r = tipOf(top).getBoundingClientRect()

  out.topFlipsBelow = r.top >= top.getBoundingClientRect().bottom
  out.shiftsRight = r.left >= 7.5
  const bottom = d.getElementById('flip-bottom')

  bottom.focus()
  await k.wait(100)
  const r2 = tipOf(bottom).getBoundingClientRect()

  out.bottomFlipsAbove = r2.bottom <= bottom.getBoundingClientRect().top
  out.shiftsLeft = r2.right <= root.clientWidth - 7.5
  m.unmount()

  return out
}

window.__tests['tooltipTheme'] = async function () {
  const k = overlaysKit(frame('Tooltip'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const m = k.mount(h(
    'section',
    {
      'data-gds-theme': 'dark',
      'data-gds-density': 'compact'
    },
    h('div', null, h(
      G.Tooltip,
      {
        content: 'Themed',
        delay: 0
      },
      h(
        'button',
        {
          id: 'tt-btn'
        },
        'T'
      )
    ))
  ))

  await k.wait(100)
  const btn = d.getElementById('tt-btn')

  btn.focus()
  await k.wait(100)
  const tip = d.getElementById(btn.getAttribute('aria-describedby'))

  out.inheritsDark = !!tip && tip.getAttribute('data-gds-theme') === 'dark'
  out.inheritsDensity = !!tip && tip.getAttribute('data-gds-density') === 'compact'
  const probe = d.createElement('div')

  probe.setAttribute('data-gds-theme', 'dark')
  d.body.appendChild(probe)
  const want = getComputedStyle(probe).getPropertyValue('--gds-ink').trim()

  probe.remove()
  out.darkTokensApply = !!tip && !!want && getComputedStyle(tip).getPropertyValue('--gds-ink').trim() === want
  m.unmount()

  return out
}

window.__tests['popoverControlled'] = async function () {
  const k = overlaysKit(frame('Popover'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const calls = []
  let setOpen

  function Host() {
    const s = k.w.React.useState(false)

    setOpen = s[1]

    return h(
      G.Popover,
      {
        open: s[0],
        label: 'Controlled',
        onOpen() {
          calls.push('open')
        },
        onClose() {
          calls.push('close')
        }
      },
      h(
        G.Popover.Trigger,
        null,
        h(
          'button',
          {
            id: 'pc-trg'
          },
          'Open'
        )
      ),
      h(
        G.Popover.Content,
        null,
        h('input', {
          id: 'pc-in',
          'aria-label': 'in'
        })
      )
    )
  }

  const m = k.mount(h(
    'div',
    {
      id: 'pc-app'
    },
    h(Host)
  ))

  function pop() {
    return d.querySelector('#pc-app [role=dialog]')
  }

  await k.wait(100)
  out.startsClosed = !pop()
  d.getElementById('pc-trg').click()
  await k.wait()
  out.clickAsksToOpen = calls.join() === 'open'
  out.staysClosedUntilParentOpens = !pop()
  setOpen(true)
  await k.wait()
  out.opensFromProp = !!pop()
  out.propChangeDoesNotCall = calls.join() === 'open'
  k.key(pop(), 'Escape')
  await k.wait()
  out.escapeAsksToClose = calls.join() === 'open,close'
  out.staysOpenUntilParentCloses = !!pop()
  d.body.dispatchEvent(new k.w.PointerEvent('pointerdown', {
    bubbles: true
  }))
  await k.wait()
  out.outsideClickAsksToClose = calls.join() === 'open,close,close'
  setOpen(false)
  await k.wait()
  out.closesFromProp = !pop()
  out.propChangeDoesNotCallClose = calls.length === 3
  m.unmount()

  return out
}

window.__tests['dialogRef'] = async function () {
  const k = overlaysKit(frame('Dialog'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const calls = []
  const ref = k.w.React.createRef()
  const m = k.mount(h(
    'div',
    {
      id: 'dr-app'
    },
    h(
      G.Dialog,
      {
        ref: ref,
        label: 'By ref',
        onOpen() {
          calls.push('open')
        },
        onClose() {
          calls.push('close')
        }
      },
      h(G.Dialog.Content, null, 'x')
    )
  ))

  function dlg() {
    return d.querySelector('#dr-app [role=dialog]')
  }

  await k.wait(100)
  out.handleHasMethods = !!ref.current &&
    typeof ref.current.open === 'function' &&
    typeof ref.current.close === 'function'
  out.startsClosed = !dlg()
  ref.current.open()
  await k.wait()
  out.opensByRef = !!dlg()
  ref.current.open()
  await k.wait()
  out.openWhenOpenIsIgnored = calls.join() === 'open'
  ref.current.close()
  await k.wait()
  out.closesByRef = !dlg()
  out.callbacksRan = calls.join() === 'open,close'
  m.unmount()

  return out
}

window.__tests['dropdownMenuControlled'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const calls = []
  let setOpen
  const ref = k.w.React.createRef()

  function Host() {
    const s = k.w.React.useState(false)

    setOpen = s[1]

    return k.menu({
      ref: ref,
      open: s[0],
      label: 'Actions',
      items: [
        {
          label: 'Edit'
        },
        {
          label: 'Share'
        }
      ],
      onOpen() {
        calls.push('open')
      },
      onClose() {
        calls.push('close')
      }
    })
  }

  const m = k.mount(h(
    'div',
    {
      id: 'dm-app'
    },
    h(Host)
  ))

  function menu() {
    return d.querySelector('#dm-app [role=menu]')
  }

  await k.wait(100)
  out.startsClosed = !menu()
  d.querySelector('#dm-app button').click()
  await k.wait()
  out.clickAsksToOpen = calls.join() === 'open' && !menu()
  setOpen(true)
  await k.wait()
  out.opensFromProp = !!menu()
  k.key(menu(), 'Escape')
  await k.wait()
  out.escapeAsksToClose = calls.join() === 'open,close' && !!menu()
  setOpen(false)
  await k.wait()
  out.closesFromProp = !menu() && calls.length === 2
  ref.current.open()
  await k.wait()
  out.refAsksToOpen = calls.join() === 'open,close,open'
  m.unmount()

  return out
}

window.__tests['menuPointerOpen'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const m = k.mount(h(
    'div',
    {
      id: 'mp-app'
    },
    k.menu({
      label: 'Actions',
      items: [
        {
          label: 'Edit'
        },
        {
          label: 'Share'
        }
      ]
    })
  ))

  function menu() {
    return d.querySelector('#mp-app [role=menu]')
  }

  await k.wait(100)

  const button = d.querySelector('#mp-app button')

  button.dispatchEvent(new k.w.PointerEvent('pointerdown', { bubbles: true }))
  button.click()
  await k.wait()
  out.pointerFocusesTheMenu = !!menu() && d.activeElement === menu()
  k.key(menu(), 'ArrowDown')
  await k.wait()
  out.downGoesToTheFirst = d.activeElement?.textContent === 'Edit'
  k.key(d.activeElement, 'Escape')
  await k.wait()
  k.key(button, 'Enter')
  button.click()
  await k.wait()
  out.keyFocusesTheFirst = d.activeElement?.textContent === 'Edit'
  k.key(d.activeElement, 'Escape')
  await k.wait()
  button.dispatchEvent(new k.w.PointerEvent('pointerdown', { bubbles: true }))
  button.click()
  await k.wait()
  k.key(menu(), 'ArrowUp')
  await k.wait()
  out.upGoesToTheLast = d.activeElement?.textContent === 'Share'
  m.unmount()

  return out
}

function menuContextHost(k, id, items, extra) {
  const h = k.h
  const G = k.G

  function Host() {
    const ref = k.w.React.useRef(null)

    return h(
      'div',
      Object.assign({ id: id }, G.menuContextProps(ref)),
      extra,
      h(G.Menu, { ref: ref }, h(G.Menu.Content, { items: items }))
    )
  }

  return h(Host)
}

function stubPlatform(win, platform) {
  Object.defineProperty(win.navigator, 'platform', { configurable: true, value: platform })
}

function pressKey(win, el, init) {
  const e = new win.KeyboardEvent('keydown', Object.assign({ bubbles: true, cancelable: true }, init))

  el.dispatchEvent(e)

  return e
}

window.__tests['contextMenuKeyboard'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const out = {}
  const m = k.mount(menuContextHost(
    k,
    'ck-app',
    [{ label: 'Open' }, { label: 'Delete' }],
    h('button', { type: 'button', style: { margin: '20px 40px' } }, 'Row')
  ))

  function menu() {
    return d.querySelector('#ck-app [role=menu]')
  }

  function atCorner(box, rect) {
    // Below the corner, or above it when the frame ends there. The opening animation starts 2px up and
    // headless Chrome draws no frames, so the box can be that far off.
    return !!box && Math.abs(box.left - rect.left) < 1 &&
      (Math.abs(box.top - rect.bottom) <= 2.5 || Math.abs(box.bottom - rect.bottom) <= 2.5)
  }

  await k.wait(100)

  const row = d.querySelector('#ck-app button')
  const rowBox = row.getBoundingClientRect()

  row.focus()
  k.key(row, 'F10', true)
  await k.wait(200)
  out.shiftF10Opens = !!menu()
  out.firstItemFocused = d.activeElement?.textContent === 'Open'
  out.opensAtTheFocusedCorner = atCorner(menu().getBoundingClientRect(), rowBox)
  k.key(d.activeElement, 'Escape')
  await k.wait(200)
  out.focusBackOnTheRow = d.activeElement === row
  k.key(row, 'ContextMenu')
  await k.wait(200)
  out.menuKeyOpens = !!menu()
  k.key(d.activeElement, 'Escape')
  await k.wait(200)

  stubPlatform(k.w, 'Win32')
  out.ctrlReturnIgnoredOffMac = !pressKey(k.w, row, { key: 'Enter', ctrlKey: true }).defaultPrevented
  await k.wait(200)
  out.ctrlReturnClosedOffMac = !menu()
  stubPlatform(k.w, 'MacIntel')

  const macKey = pressKey(k.w, row, { key: 'Enter', ctrlKey: true })

  await k.wait(200)
  out.ctrlReturnOpensOnMac = !!menu() && macKey.defaultPrevented
  out.ctrlReturnAtTheCorner = atCorner(menu().getBoundingClientRect(), rowBox)
  k.key(d.activeElement, 'Escape')
  await k.wait(200)
  out.plainReturnIgnored = !pressKey(k.w, row, { key: 'Enter' }).defaultPrevented

  // Chrome on macOS turns Ctrl+Return into a contextmenu event at the focused element.
  row.focus()
  k.key(row, 'Enter')
  row.dispatchEvent(new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    clientX: rowBox.left,
    clientY: rowBox.bottom
  }))
  await k.wait(200)
  out.keyContextMenuAtTheCorner = atCorner(menu() && menu().getBoundingClientRect(), rowBox)
  k.key(d.activeElement, 'Escape')
  await k.wait(200)

  row.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 2 }))
  row.dispatchEvent(new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    clientX: rowBox.right,
    clientY: rowBox.top
  }))
  await k.wait(200)

  const mouseBox = menu() && menu().getBoundingClientRect()

  out.rightClickAtThePointer = !!mouseBox && Math.abs(mouseBox.left - rowBox.right) < 1
  out.rightClickFocusesTheMenu = !!menu() && d.activeElement === menu()

  const second = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    clientX: rowBox.left + 10,
    clientY: rowBox.top
  })

  row.dispatchEvent(second)
  await k.wait(200)

  const movedBox = menu().getBoundingClientRect()

  out.secondRightClickMovesIt = d.querySelectorAll('#ck-app [role=menu]').length === 1 &&
    Math.abs(movedBox.left - (rowBox.left + 10)) < 1

  const inside = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })

  menu().querySelector('[role=menuitem]').dispatchEvent(inside)
  await k.wait(200)
  out.eventsFromTheMenuAreIgnored = inside.defaultPrevented && !!menu() && d.querySelectorAll('#ck-app [role=menu]').length === 1
  stubPlatform(k.w, 'MacIntel')
  m.unmount()

  return out
}

window.__tests['menuEditableText'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const out = {}
  const m = k.mount(menuContextHost(
    k,
    'me-app',
    [{ label: 'Open' }],
    [
      h('input', { key: 'i', id: 'me-input', 'aria-label': 'Name' }),
      h('textarea', { key: 't', id: 'me-text', 'aria-label': 'Notes' }),
      h('div', { key: 'c', id: 'me-edit', contentEditable: true, suppressContentEditableWarning: true }, 'edit'),
      h('input', { key: 'k', id: 'me-check', type: 'checkbox', 'aria-label': 'Check' }),
      h('button', { key: 'b', id: 'me-btn', type: 'button' }, 'Row')
    ]
  ))

  function menu() {
    return d.querySelector('#me-app [role=menu]')
  }

  function right(el) {
    const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })

    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 2 }))
    el.dispatchEvent(e)

    return e
  }

  await k.wait(100)

  const ids = ['me-input', 'me-text', 'me-edit']

  for (let i = 0; i < ids.length; i++) {
    const el = d.getElementById(ids[i])
    const click = right(el)

    el.focus()

    const key = pressKey(k.w, el, { key: 'F10', shiftKey: true, bubbles: true })

    await k.wait(200)
    out[ids[i] + '_native'] = !click.defaultPrevented && !key.defaultPrevented && !menu()
  }

  const check = right(d.getElementById('me-check'))

  await k.wait(200)
  out.checkboxGetsTheMenu = check.defaultPrevented && !!menu()
  m.unmount()

  return out
}

window.__tests['menuAtPoint'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const w = k.w
  const out = {}
  const ref = w.React.createRef()
  const m = k.mount(h(
    'div',
    { id: 'mpt-app' },
    h('button', { id: 'mpt-return', type: 'button' }, 'Return'),
    h(G.Menu, { ref: ref }, h(G.Menu.Content, { items: [{ label: 'One' }, { label: 'Two' }] }))
  ))

  function menu() {
    return d.querySelector('#mpt-app [role=menu]')
  }

  await k.wait(100)
  ref.current.open({ x: 40, y: 30 })
  await k.wait(200)

  let box = menu().getBoundingClientRect()

  out.opensAtThePoint = Math.abs(box.left - 40) < 1 && Math.abs(box.top - 30) <= 2.5
  out.isFixed = w.getComputedStyle(menu()).position === 'fixed'
  out.userOpenTakesTheFocus = menu().contains(d.activeElement)
  ref.current.close()
  await k.wait(200)
  out.closes = !menu()

  const width = w.innerWidth
  const height = w.innerHeight

  ref.current.open({ x: width - 5, y: height - 5 })
  await k.wait(200)
  box = menu().getBoundingClientRect()
  out.insideTheWindowAtTheCorner = box.left >= 0 && box.top >= 0 && box.right <= width && box.bottom <= height
  out.flipsAbovePoint = box.bottom <= height - 5 + 1
  ref.current.close()
  await k.wait(200)

  ref.current.open({ x: width - 5, y: 30 })
  await k.wait(200)
  box = menu().getBoundingClientRect()
  out.rightEdgeOpensLeftOfThePoint = Math.abs(box.right - (width - 5)) < 1 && Math.abs(box.top - 30) <= 2.5
  ref.current.close()
  await k.wait(200)

  ref.current.open({ x: 40, y: height - 5 })
  await k.wait(200)
  box = menu().getBoundingClientRect()
  out.bottomEdgeOpensAboveThePoint = Math.abs(box.bottom - (height - 5)) <= 2.5 && Math.abs(box.left - 40) < 1
  ref.current.close()
  await k.wait(200)

  ref.current.open({ x: width - 5, y: 30 })
  await k.wait(200)
  ref.current.open({ x: 40, y: 30 })
  await k.wait(200)
  box = menu().getBoundingClientRect()
  out.reopenWhileOpenMoves = Math.abs(box.left - 40) < 1 && Math.abs(box.top - 30) <= 2.5
  ref.current.close()
  await k.wait(200)

  ref.current.open({ x: -50, y: 10 })
  await k.wait(200)
  box = menu().getBoundingClientRect()
  out.insideTheWindowBeforeTheOrigin = box.left >= 0
  ref.current.close()
  await k.wait(200)

  const back = d.getElementById('mpt-return')

  back.focus()
  ref.current.open({ x: 60, y: 60, returnTo: back })
  await k.wait(200)
  d.getElementById('mpt-return').blur()
  menu().focus()
  k.key(menu(), 'Escape')
  await k.wait(200)
  out.focusReturnsToReturnTo = d.activeElement === back
  ref.current.open({ x: 60, y: 60, returnTo: back })
  await k.wait(200)
  menu().querySelector('[role=menuitem]').click()
  await k.wait(200)
  out.choosingReturnsToReturnTo = !menu() && d.activeElement === back
  ref.current.open({ x: 60, y: 60 })
  await k.wait(200)
  k.key(menu(), 'Escape')
  await k.wait(200)
  out.noReturnToLeavesFocus = !menu()
  m.unmount()

  return out
}

window.__tests['menuInScrollingCell'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const items = [{ label: 'One' }, { label: 'Two' }, { label: 'Three' }, { label: 'Four' }]

  function Host() {
    const ref = k.w.React.useRef(null)

    return h(
      'div',
      null,
      h(
        'table',
        null,
        h(
          'tbody',
          null,
          h(
            'tr',
            null,
            h(
              'td',
              Object.assign({ id: 'msc-cell', tabIndex: 0, style: { overflow: 'auto', width: 60, height: 24 } }, G.menuContextProps(ref)),
              'Cell'
            )
          )
        )
      ),
      h(G.Menu, { ref: ref }, h(G.Menu.Content, { items: items }))
    )
  }

  const m = k.mount(h('div', { id: 'msc-app' }, h(Host)))

  await k.wait(100)

  const cell = d.getElementById('msc-cell')
  const cellBox = cell.getBoundingClientRect()

  cell.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 2 }))
  cell.dispatchEvent(new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    clientX: cellBox.left + 5,
    clientY: cellBox.top + 5
  }))
  await k.wait(200)

  const menu = d.querySelector('#msc-app [role=menu]')
  const box = menu.getBoundingClientRect()
  const cx = box.left + box.width / 2
  const cy = box.bottom - 4

  out.opens = !!menu
  out.notClippedByTheCell = box.height > cellBox.height + 20 && (box.top < cellBox.top || box.bottom > cellBox.bottom) && d.elementFromPoint(cx, cy)?.closest('[role=menu]') === menu
  out.atThePointer = Math.abs(box.left - (cellBox.left + 5)) < 1
  m.unmount()

  return out
}

window.__tests['menuInDialog'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const items = [{ label: 'One' }, { label: 'Two' }]

  function Host() {
    const ref = k.w.React.useRef(null)

    return h(
      G.Dialog,
      { defaultOpen: true },
      h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Rows')),
      h(
        G.Dialog.Content,
        null,
        h('div', Object.assign({ id: 'mid-row', tabIndex: 0 }, G.menuContextProps(ref)), 'Row'),
        h(G.Menu, { ref: ref }, h(G.Menu.Content, { items: items }))
      )
    )
  }

  const m = k.mount(h('div', { id: 'mid-app' }, h(Host)))

  await k.wait(20)

  // The first run opens while the dialog still animates in (headless Chrome draws no frames, so it
  // never settles). Esc must close only the menu, so the second run needs the dialog to be there.
  for (let i = 0; i < 2; i++) {
    const row = d.getElementById('mid-row')
    const rowBox = row.getBoundingClientRect()

    row.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 2 }))
    row.dispatchEvent(new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: rowBox.left + 12,
      clientY: rowBox.top + 8
    }))
    await k.wait(200)

    const menu = d.querySelector('[role=menu]')
    const box = menu.getBoundingClientRect()

    out['opens' + i] = !!menu
    out['atThePointer' + i] = Math.abs(box.left - (rowBox.left + 12)) < 1 && Math.abs(box.top - (rowBox.top + 8)) <= 2.5
    out['onTop' + i] = d.elementFromPoint(box.left + 6, box.top + 6)?.closest('[role=menu]') === menu
    out['dialogStaysOpen' + i] = !!d.querySelector('[role=dialog]')
    k.key(menu, 'Escape')
    await k.wait(150)
    out['closesOnlyTheMenu' + i] = !d.querySelector('[role=menu]') && !!d.querySelector('[role=dialog]')
  }

  m.unmount()

  return out
}

window.__tests['dialogDismissible'] = async function () {
  const k = overlaysKit(frame('Dialog'))
  const d = k.d
  const h = k.h
  const G = k.G
  const win = k.w
  const out = {}
  const closed = { count: 0 }
  let handle = null

  function panel() {
    return d.querySelector('#dd-app [role=dialog]')
  }

  function backdropDown() {
    d.querySelector('#dd-app .gds-overlay').dispatchEvent(new win.PointerEvent('pointerdown', {
      bubbles: true,
      cancelable: true
    }))
  }

  function Host(props) {
    return h(
      G.Dialog,
      Object.assign({
        label: 'Dismiss',
        onClose() {
          closed.count++
        },
        ref(node) {
          handle = node
        }
      }, props),
      h(G.Dialog.Trigger, null, h('button', { id: 'dd-trg', type: 'button' }, 'Open')),
      h(G.Dialog.Content, null, h('input', { id: 'dd-in', 'aria-label': 'in' })),
      h(G.Dialog.Footer, null, (close) => h('button', { id: 'dd-close', type: 'button', onClick: close }, 'Done'))
    )
  }

  async function open() {
    d.getElementById('dd-trg').click()
    await k.wait(100)
  }

  const plain = k.mount(h('div', { id: 'dd-app' }, h(Host)))

  await k.wait()
  await open()
  out.plainRole = panel().getAttribute('role') === 'dialog'
  out.plainHasClose = !!d.querySelector('#dd-app .gds-dialog-x')
  k.key(panel(), 'Escape')
  await k.wait(100)
  out.plainEscCloses = !panel()
  await open()
  backdropDown()
  await k.wait(100)
  out.plainBackdropCloses = !panel()
  await open()
  d.querySelector('#dd-app .gds-dialog-x').click()
  await k.wait(100)
  out.plainCloseButtonCloses = !panel()
  plain.unmount()

  closed.count = 0

  const locked = k.mount(h('div', { id: 'dd-app' }, h(Host, { dismissible: false, showClose: true })))

  await k.wait()
  await open()
  out.lockedRole = panel().getAttribute('role') === 'dialog'
  out.lockedNoCloseButton = !d.querySelector('#dd-app .gds-dialog-x')
  k.key(panel(), 'Escape')
  await k.wait(100)
  out.lockedEscBlocked = !!panel()
  backdropDown()
  await k.wait(100)
  out.lockedBackdropBlocked = !!panel()
  out.lockedAsksNothing = closed.count === 0
  d.getElementById('dd-close').click()
  await k.wait(100)
  out.lockedFooterCloses = !panel()
  await open()
  handle.close()
  await k.wait(100)
  out.lockedRefCloses = !panel()
  locked.unmount()

  function Controlled() {
    const [isOpen, setOpen] = k.w.React.useState(true)

    return h(
      G.Dialog,
      {
        dismissible: false,
        label: 'Controlled',
        open: isOpen,
        onClose() {
          setOpen(false)
        }
      },
      h(G.Dialog.Content, null, h('button', { id: 'dd-ctl', type: 'button' }, 'In')),
      h(G.Dialog.Footer, null, (close) => h('button', { id: 'dd-ctl-close', type: 'button', onClick: close }, 'Done'))
    )
  }

  const controlled = k.mount(h('div', { id: 'dd-app' }, h(Controlled)))

  await k.wait(100)
  k.key(panel(), 'Escape')
  await k.wait(100)
  out.controlledEscBlocked = !!panel()
  d.getElementById('dd-ctl-close').click()
  await k.wait(100)
  out.controlledFooterCloses = !panel()
  controlled.unmount()

  const side = k.mount(h(
    'div',
    { id: 'dd-app' },
    h(G.Dialog, { defaultOpen: true, label: 'Side', side: 'left' }, h(G.Dialog.Content, null, 'Panel'))
  ))

  await k.wait(100)
  out.sideClass = !!d.querySelector('#dd-app .gds-overlay--left .gds-sheet--left')
  out.sideIsDialog = panel().getAttribute('role') === 'dialog' && panel().getAttribute('aria-modal') === 'true'
  side.unmount()
  out.noSheetExport = G.Sheet === undefined

  return out
}

window.__tests['confirmRole'] = async function () {
  const k = overlaysKit(frame('Confirm'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}

  function alert() {
    return d.querySelector('#adr-app [role=alertdialog]')
  }

  const m = k.mount(h(
    'div',
    { id: 'adr-app' },
    h(
      G.Confirm,
      { title: 'Sure?', description: 'Really.' },
      h(G.Confirm.Trigger, null, h('button', { id: 'adr-trg', type: 'button' }, 'Delete'))
    )
  ))

  await k.wait()
  d.getElementById('adr-trg').focus()
  d.getElementById('adr-trg').click()
  await k.wait(100)
  out.announcesAsAlert = !!alert() && alert().getAttribute('aria-modal') === 'true'
  out.noDialogRole = !d.querySelector('#adr-app [role=dialog]')
  out.noCloseButton = !d.querySelector('#adr-app .gds-dialog-x')
  d.querySelector('#adr-app .gds-overlay').dispatchEvent(new k.w.PointerEvent('pointerdown', { bubbles: true }))
  await k.wait(100)
  out.backdropBlocked = !!alert()
  k.key(alert(), 'Escape')
  await k.wait(100)
  out.escCloses = !alert()
  out.focusBack = d.activeElement === d.getElementById('adr-trg')
  d.getElementById('adr-trg').click()
  await k.wait(100)
  alert().querySelector('.gds-btn').click()
  await k.wait(100)
  out.cancelCloses = !alert()
  m.unmount()

  return out
}

window.__tests['bottomSheetInert'] = async function () {
  const k = overlaysKit(frame('BottomSheet'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const page = d.body.children[0]

  function sheet() {
    return d.querySelector('#bsi-app [role=dialog]')
  }

  function Sheets() {
    return h(
      'div',
      { id: 'bsi-app' },
      h('p', { id: 'bsi-plain' }, 'plain'),
      h(
        G.BottomSheet,
        { label: 'Sheet' },
        h(G.BottomSheet.Trigger, null, h('button', { id: 'bsi-trg', type: 'button' }, 'Open')),
        h(G.BottomSheet.Content, null, h('button', { id: 'bsi-in', type: 'button', 'data-autofocus': true }, 'In'))
      ),
      h(
        G.ActionSheet,
        { actions: [{ label: 'Edit' }], label: 'Actions' },
        h(G.ActionSheet.Trigger, null, h('button', { id: 'bsi-act', type: 'button' }, 'Actions'))
      )
    )
  }

  const m = k.mount(h(Sheets))
  const trg = () => d.getElementById('bsi-trg')
  const plain = () => d.getElementById('bsi-plain')
  const before = Array.from(d.body.children).map((el) => el.inert)

  await k.wait()
  trg().focus()
  trg().click()
  await k.wait(100)
  out.opens = !!sheet()
  out.plainInert = plain().inert === true
  out.triggerInert = trg().inert === true
  out.siblingLayerInert = d.getElementById('bsi-act').inert === true
  out.pageInert = page !== m.host && page.inert === true
  out.sheetLive = sheet().inert === false && !sheet().closest('[inert]')
  out.focusInside = sheet().contains(d.activeElement)

  const tab = k.key(sheet(), 'Tab', false)

  out.tabWrapsInside = tab.defaultPrevented || sheet().contains(d.activeElement)
  k.key(sheet(), 'Escape')
  await k.wait(100)
  out.closed = !sheet()
  out.plainRestored = plain().inert === false
  out.triggerRestored = trg().inert === false
  out.pageRestored = Array.from(d.body.children).every((el, i) => el === m.host || el.inert === before[i])
  out.focusBack = d.activeElement === trg()

  d.getElementById('bsi-act').focus()
  d.getElementById('bsi-act').click()
  await k.wait(100)
  out.actionOpens = !!d.querySelector('#bsi-app .gds-mob-actions')
  out.actionPlainInert = plain().inert === true
  out.actionTriggerInert = trg().inert === true
  k.key(d.querySelector('#bsi-app .gds-mob-actions'), 'Escape')
  await k.wait(100)
  out.actionClosed = !d.querySelector('#bsi-app .gds-mob-actions')
  out.actionRestored = plain().inert === false && trg().inert === false
  m.unmount()

  return out
}

window.__tests['bottomSheetContained'] = async function () {
  const k = overlaysKit(frame('BottomSheet'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const page = d.body.children[0]

  // Phone b has no positioned ancestor, so the boundary cannot come from offsetParent.
  function phone(id, Sheet) {
    return h(
      'div',
      { id: 'bsc-' + id, style: { position: id === 'b' ? 'static' : 'relative', height: 260, width: 240 } },
      h('p', { id: 'bsc-' + id + '-plain' }, 'plain'),
      h(
        Sheet,
        { contained: true, label: id, actions: [{ label: 'Edit' }] },
        h(Sheet.Trigger, null, h('button', { id: 'bsc-' + id + '-trg', type: 'button' }, 'Open')),
        Sheet === G.BottomSheet && h(G.BottomSheet.Content, null, h('button', { type: 'button' }, 'In'))
      )
    )
  }

  const m = k.mount(h(
    'div',
    { id: 'bsc-app' },
    phone('a', G.BottomSheet),
    phone('b', G.ActionSheet),
    h('p', { id: 'bsc-out' }, 'outside')
  ))
  const el = (id) => d.getElementById('bsc-' + id)

  await k.wait()
  el('a-trg').click()
  await k.wait(100)

  const scrim = d.querySelector('#bsc-a .gds-mob-scrim')

  out.opens = !!scrim && scrim.classList.contains('is-contained')
  out.insideHostInert = el('a-plain').inert === true && el('a-trg').inert === true
  out.hostLive = el('a').inert === false
  out.otherPhoneLive = el('b').inert === false && el('b-plain').inert === false && el('b-trg').inert === false
  out.outsideLive = el('out').inert === false && el('app').inert === false
  out.pageLive = page === m.host || page.inert === false
  k.key(d.querySelector('#bsc-a [role=dialog]'), 'Escape')
  await k.wait(100)
  out.closed = !d.querySelector('#bsc-a .gds-mob-scrim')
  out.restored = el('a-plain').inert === false && el('a-trg').inert === false

  el('b-trg').click()
  await k.wait(100)
  out.actionOpens = !!d.querySelector('#bsc-b .gds-mob-actions')
  out.actionInsideInert = el('b-plain').inert === true && el('b-trg').inert === true
  out.actionOtherLive = el('a').inert === false && el('a-plain').inert === false && el('out').inert === false
  k.key(d.querySelector('#bsc-b .gds-mob-actions'), 'Escape')
  await k.wait(100)
  out.actionRestored = el('b-plain').inert === false && el('b-trg').inert === false
  m.unmount()

  return out
}

window.__tests['menuInBottomSheet'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const items = [{ label: 'One' }, { label: 'Two' }]

  function sheet() {
    return d.querySelector('#mbs-app [role=dialog]')
  }

  const m = k.mount(h(
    'div',
    { id: 'mbs-app' },
    h('p', { id: 'mbs-plain' }, 'plain'),
    h(
      G.BottomSheet,
      { defaultOpen: true, label: 'Rows' },
      h(
        G.BottomSheet.Content,
        null,
        h(
          G.Menu,
          null,
          h(G.Menu.Trigger, null, h(G.Button, { id: 'mbs-trg' }, 'Actions')),
          h(G.Menu.Content, { items: items })
        )
      )
    )
  ))

  await k.wait(150)

  for (let i = 0; i < 2; i++) {
    d.getElementById('mbs-trg').click()
    await k.wait(200)

    const menu = d.querySelector('[role=menu]')

    out['menuOpens' + i] = !!menu
    out['menuLive' + i] = !!menu && !menu.closest('[inert]')
    out['sheetStays' + i] = !!sheet()
    k.key(menu, 'Escape')
    await k.wait(150)
    out['closesOnlyTheMenu' + i] = !d.querySelector('[role=menu]') && !!sheet()
    out['pageStillInert' + i] = d.getElementById('mbs-plain').inert === true
  }

  k.key(sheet(), 'Escape')
  await k.wait(100)
  out.sheetCloses = !sheet()
  out.pageRestored = d.getElementById('mbs-plain').inert === false
  m.unmount()

  return out
}

window.__tests['menuTrigger'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  let clicks = 0
  let block = false
  const m = k.mount(h(
    'div',
    { id: 'mt-app' },
    h(
      G.Menu,
      null,
      h(
        G.Menu.Trigger,
        null,
        h('button', {
          id: 'mt-btn',
          'aria-label': 'Actions',
          onClick(event) {
            clicks++

            if (block) {
              event.preventDefault()
            }
          }
        }, 'Actions')
      ),
      h(G.Menu.Content, { items: [{ label: 'Edit' }, { label: 'Share' }] })
    )
  ))

  function menu() {
    return d.querySelector('#mt-app [role=menu]')
  }

  await k.wait(100)

  const btn = d.getElementById('mt-btn')

  out.attributes = btn.getAttribute('aria-haspopup') === 'menu' && btn.getAttribute('aria-expanded') === 'false'
  btn.click()
  await k.wait(200)
  out.clickOpens = !!menu() && clicks === 1
  out.expanded = btn.getAttribute('aria-expanded') === 'true' && btn.getAttribute('aria-controls') === menu().id
  out.nameFromTrigger = menu().getAttribute('aria-label') === 'Actions'
  btn.click()
  await k.wait(200)
  out.clickToggles = !menu()
  block = true
  btn.click()
  await k.wait(200)
  out.preventDefaultKeepsItClosed = !menu() && clicks === 3
  block = false

  const keys = ['ArrowDown', 'Enter', ' ']

  for (let i = 0; i < keys.length; i++) {
    const e = pressKey(k.w, btn, { key: keys[i] })

    await k.wait(200)
    out['key' + i + 'Opens'] = !!menu() && e.defaultPrevented
    out['key' + i + 'FocusesTheFirst'] = d.activeElement?.textContent === 'Edit'
    k.key(d.activeElement, 'Escape')
    await k.wait(200)
    out['key' + i + 'ReturnsFocus'] = !menu() && d.activeElement === btn
  }

  m.unmount()

  return out
}

window.__tests['menuNamedByTrigger'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const items = [{ label: 'Edit' }]
  const m = k.mount(h(
    'div',
    { id: 'mn-app' },
    h(G.Menu, null, h(G.Menu.Trigger, null, h(G.Button, null, 'Actions')), h(G.Menu.Content, { items: items })),
    h(G.Menu, null, h(G.Menu.Trigger, null, h(G.Button, { id: 'mn-own' }, 'Own id')), h(G.Menu.Content, { items: items })),
    h(G.Menu, null, h(G.Menu.Trigger, null, h(G.Button, null, 'Shown')), h(G.Menu.Content, { items: items, label: 'Named' }))
  ))

  await k.wait(100)

  const buttons = d.querySelectorAll('#mn-app button')

  function name(menu) {
    const id = menu.getAttribute('aria-labelledby')

    return id ? d.getElementById(id).textContent : menu.getAttribute('aria-label')
  }

  buttons[0].click()
  await k.wait(200)
  out.namedByTheTrigger = name(d.querySelector('[role=menu]')) === 'Actions'
  buttons[0].click()
  await k.wait(200)
  buttons[1].click()
  await k.wait(200)
  out.keepsTheOwnId = buttons[1].id === 'mn-own' && d.querySelector('[role=menu]').getAttribute('aria-labelledby') === 'mn-own'
  buttons[1].click()
  await k.wait(200)
  buttons[2].click()
  await k.wait(200)
  out.labelWins = name(d.querySelector('[role=menu]')) === 'Named' && !d.querySelector('[role=menu]').hasAttribute('aria-labelledby')
  m.unmount()

  return out
}

window.__tests['dropdownMenuFocusOut'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const m = k.mount(h(
    'div',
    {
      id: 'fo-app'
    },
    k.menu({
      defaultOpen: true,
      label: 'First',
      items: [
        {
          label: 'Edit'
        }
      ]
    }),
    k.menu({
      label: 'Second',
      items: [
        {
          label: 'Copy'
        }
      ]
    }),
    h(
      'button',
      {
        id: 'fo-other'
      },
      'Other'
    )
  ))

  function menus() {
    return d.querySelectorAll('#fo-app [role=menu]')
  }

  await k.wait(100)
  const triggers = d.querySelectorAll('#fo-app .gds-btn')

  out.startsOpen = menus().length === 1
  triggers[1].focus()
  await k.wait()
  out.focusOnAnotherTriggerCloses = menus().length === 0
  out.focusStays = d.activeElement === triggers[1]
  k.key(triggers[1], 'Enter')
  await k.wait()
  out.onlyTheSecondIsOpen = menus().length === 1 &&
    triggers[1].getAttribute('aria-expanded') === 'true' &&
    triggers[0].getAttribute('aria-expanded') === 'false'
  d.querySelector('#fo-other').focus()
  await k.wait()
  out.focusOutsideCloses = menus().length === 0
  out.focusNotTakenBack = d.activeElement === d.querySelector('#fo-other')
  m.unmount()

  return out
}

window.__tests['anchorDismiss'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const opts = [
    {
      value: 'a',
      label: 'Alpha'
    },
    {
      value: 'b',
      label: 'Beta'
    }
  ]
  const menuItems = [
    {
      label: 'Edit'
    },
    {
      label: 'Copy'
    }
  ]

  function q(sel) {
    return d.querySelector('#fd-app ' + sel)
  }

  function menuItem() {
    return q('[role=menu] [role=menuitem]')
  }

  function first(sel) {
    return function () {
      return q(sel)
    }
  }

  const cases = [
    {
      name: 'Menu',
      el: k.menu({
        defaultOpen: true,
        label: 'A',
        items: menuItems
      }),
      isOpen() {
        return !!q('[role=menu]')
      },
      focus: first('.gds-btn')
    },
    {
      name: 'MenuAtPoint',
      el: h(function MenuAtPoint() {
        const ref = k.w.React.useRef(null)

        k.w.React.useEffect(() => {
          ref.current.open({ x: 4, y: 4 })
        }, [])

        return h(G.Menu, { ref: ref }, h(G.Menu.Content, { items: menuItems }))
      }),
      isOpen() {
        return !!q('[role=menu]')
      },
      focus: menuItem,
      noRestore: true
    },
    {
      name: 'Menubar',
      el: h(G.Menubar, {
        defaultValue: '0',
        menus: [
          {
            label: 'File',
            items: menuItems
          }
        ]
      }),
      isOpen() {
        return !!q('[role=menu]')
      },
      focus: menuItem
    },
    {
      name: 'NavigationMenu',
      el: h(G.NavigationMenu, {
        defaultValue: '0',
        items: [
          {
            label: 'Docs',
            links: [
              {
                label: 'One',
                href: '#one'
              }
            ]
          }
        ]
      }),
      isOpen() {
        return !!q('.gds-navmenu-panel')
      },
      focus: first('[data-top="0"]')
    },
    {
      name: 'Popover',
      el: h(
        G.Popover,
        {
          defaultOpen: true,
          label: 'P'
        },
        h(G.Popover.Trigger, null, h('button', null, 'Open')),
        h(G.Popover.Content, null, h('p', null, 'body'))
      ),
      isOpen() {
        return !!q('[role=dialog]')
      },
      focus: first('.gds-pop-wrap > button')
    },
    {
      name: 'NotificationCenter',
      el: h(G.NotificationCenter, {
        defaultOpen: true,
        items: [
          {
            id: 1,
            title: 'One'
          }
        ]
      }),
      isOpen() {
        return !!q('[role=dialog]')
      },
      focus: first('.gds-nc-bell')
    },
    {
      name: 'Select',
      el: h(G.Input.Select, {
        'aria-label': 'S',
        defaultOpen: true,
        options: opts
      }),
      isOpen() {
        return !!q('[role=listbox]')
      },
      focus: first('button[role=combobox]')
    },
    {
      name: 'Combobox',
      el: h(G.Input.Combobox, {
        'aria-label': 'C',
        defaultOpen: true,
        options: opts
      }),
      isOpen() {
        return !!q('.gds-pop')
      },
      focus: first('input')
    },
    {
      name: 'MultiSelect',
      el: h(G.Input.MultiSelect, {
        'aria-label': 'M',
        defaultOpen: true,
        options: opts
      }),
      isOpen() {
        return !!q('[role=listbox]')
      },
      focus: first('input')
    },
    {
      name: 'Color',
      el: h(G.Input.Color, {
        'aria-label': 'K',
        defaultOpen: true
      }),
      isOpen() {
        return !!q('.gds-pop')
      },
      focus: first('button[role=combobox]')
    },
    {
      name: 'Date',
      el: h(G.Input.Date, {
        'aria-label': 'D',
        defaultOpen: true
      }),
      isOpen() {
        return !!q('.gds-pop')
      },
      focus: first('button[role=combobox]')
    },
    {
      name: 'DateRange',
      el: h(G.Input.DateRange, {
        'aria-label': 'R',
        defaultOpen: true
      }),
      isOpen() {
        return !!q('.gds-pop')
      },
      focus: first('button[role=combobox]')
    },
    {
      name: 'Time',
      el: h(G.Input.Time, {
        'aria-label': 'T',
        defaultOpen: true
      }),
      isOpen() {
        return !!q('.gds-pop')
      },
      focus: first('button[role=combobox]')
    }
  ]

  const TOGGLES = [
    'Menu',
    'Popover',
    'NotificationCenter',
    'Select',
    'Color',
    'Date',
    'DateRange',
    'Time'
  ]

  async function run(c, how) {
    const m = k.mount(h(
      'div',
      {
        id: 'fd-app',
        tabIndex: -1
      },
      c.el,
      h(
        'button',
        {
          id: 'fd-other'
        },
        'Other'
      )
    ))

    await k.wait(150)
    const started = c.isOpen()
    const inner = c.focus()

    if (inner) {
      inner.focus()
    }

    await k.wait()
    const other = q('#fd-other')

    if (how === 'escape') {
      k.key(d.activeElement, 'Escape')
    }

    if (how === 'pointer') {
      other.dispatchEvent(new k.w.PointerEvent('pointerdown', {
        bubbles: true
      }))
    }

    if (how === 'focus') {
      other.focus()
    }

    // Safari: pressing a button moves the focus to its nearest focusable ancestor.
    if (how === 'press' || how === 'pressThenKey') {
      inner.dispatchEvent(new k.w.PointerEvent('pointerdown', {
        bubbles: true
      }))
      d.querySelector('#fd-app').focus()
      await k.wait()
    }

    if (how === 'press') {
      inner.click()
    }

    if (how === 'pressThenKey') {
      k.key(d.activeElement, 'Tab')
      other.focus()
    }

    await k.wait(100)
    const closed = !c.isOpen()
    const active = d.activeElement
    let result = started && closed

    if (how === 'focus') {
      result = result && active === other
    }

    if (how === 'escape' && !c.noRestore) {
      result = result && !!active && active !== d.body && q('*').contains(active) && active !== other
    }

    m.unmount()

    return result
  }

  for (let i = 0; i < cases.length; i++) {
    out[cases[i].name + '_escape'] = await run(cases[i], 'escape')
    out[cases[i].name + '_pointerOutside'] = await run(cases[i], 'pointer')
    out[cases[i].name + '_focusOutside'] = await run(cases[i], 'focus')

    if (TOGGLES.includes(cases[i].name)) {
      out[cases[i].name + '_triggerPress'] = await run(cases[i], 'press')
      out[cases[i].name + '_focusOutsideAfterPress'] = await run(cases[i], 'pressThenKey')
    }
  }

  return out
}

window.__tests['anchorFocusReturn'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  let setOpen

  function Host() {
    const s = k.w.React.useState(false)

    setOpen = s[1]

    return k.menu({
      open: s[0],
      label: 'Actions',
      items: [
        {
          label: 'Edit'
        }
      ]
    })
  }

  const m = k.mount(h(
    'div',
    {
      id: 'afr-app'
    },
    h(Host)
  ))

  function trg() {
    return d.querySelector('#afr-app .gds-btn')
  }

  await k.wait(100)
  setOpen(true)
  await k.wait()
  trg().focus()
  trg().blur()
  await k.wait()
  out.blankFocusNotStolen = d.activeElement === d.body
  setOpen(false)
  await k.wait()
  out.closeAfterBlankKeepsFocusOnPage = d.activeElement === d.body
  setOpen(true)
  await k.wait()
  d.querySelector('#afr-app [role=menuitem]').focus()
  await k.wait()
  setOpen(false)
  await k.wait()
  out.closeWithFocusInsideReturns = d.activeElement === trg()
  m.unmount()

  return out
}

window.__tests['anchorBlurToNothing'] = async function () {
  const k = overlaysKit(frame('InputCombobox'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const opts = [
    {
      value: 'a',
      label: 'Alpha'
    },
    {
      value: 'b',
      label: 'Beta'
    }
  ]
  const m = k.mount(h(
    'div',
    {
      id: 'abn-app'
    },
    h(G.Input.Combobox, {
      'aria-label': 'C',
      options: opts
    }),
    h(G.Input.MultiSelect, {
      'aria-label': 'M',
      options: opts
    })
  ))

  await k.wait(100)
  const inputs = d.querySelectorAll('#abn-app input:not([type=hidden])')

  for (let i = 0; i < inputs.length; i++) {
    const name = i === 0 ? 'combobox' : 'multiSelect'

    inputs[i].focus()
    inputs[i].click()
    await k.wait()
    out[name + 'Opens'] = d.querySelectorAll('#abn-app .gds-pop').length === 1
    inputs[i].blur()
    await k.wait()
    out[name + 'ClosesOnBlurToNothing'] = d.querySelectorAll('#abn-app .gds-pop').length === 0
  }

  m.unmount()

  return out
}

window.__tests['anchorDialogInside'] = async function () {
  const k = overlaysKit(frame('Popover'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const m = k.mount(h(
    'div',
    {
      id: 'adi-app'
    },
    h(
      G.Popover,
      {
        label: 'P'
      },
      h(
        G.Popover.Trigger,
        null,
        h(
          'button',
          {
            id: 'adi-trg'
          },
          'Open'
        )
      ),
      h(
        G.Popover.Content,
        null,
        h(
          G.Dialog,
          null,
          h(
            G.Dialog.Trigger,
            null,
            h(
              'button',
              {
                id: 'adi-open'
              },
              'Dialog'
            )
          ),
          h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Inner')),
          h(G.Dialog.Content, null, h(
            'button',
            {
              id: 'adi-in'
            },
            'In'
          ))
        )
      )
    )
  ))

  await k.wait(100)

  function pop() {
    return d.querySelector('#adi-app .gds-popover')
  }

  function dlg() {
    return d.querySelector('#adi-app [role=dialog][aria-modal=true]')
  }

  d.getElementById('adi-trg').click()
  await k.wait()
  out.popoverOpens = !!pop()
  d.getElementById('adi-open').click()
  await k.wait(100)
  out.dialogOpens = !!dlg()
  out.popoverStaysOpen = !!pop()
  d.getElementById('adi-in').focus()
  await k.wait()
  d
    .getElementById('adi-in')
    .dispatchEvent(new k.w.PointerEvent('pointerdown', {
      bubbles: true
    }))
  await k.wait()
  out.popoverSurvivesPressInDialog = !!pop()
  k.key(d.activeElement, 'Escape')
  await k.wait(100)
  out.escapeClosesOnlyDialog = !dlg() && !!pop()
  m.unmount()

  return out
}

window.__tests['menuTypeahead'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const win = k.w
  const out = {}
  const m = k.mount(h(
    'div',
    {
      id: 'ta-app'
    },
    k.menu({
      defaultOpen: true,
      label: 'Actions',
      items: [
        {
          label: 'Apple'
        },
        {
          type: 'label',
          label: 'Group'
        },
        {
          label: 'Avocado',
          disabled: true
        },
        {
          label: 'Banana'
        },
        {
          type: 'separator'
        },
        {
          label: 'Apricot'
        },
        {
          label: 'Cherry'
        }
      ]
    })
  ))

  await k.wait(150)

  function menu() {
    return d.querySelector('#ta-app [role=menu]')
  }

  function cur() {
    return d.activeElement && d.activeElement.textContent
  }

  function press(ch, extra) {
    const e = new win.KeyboardEvent('keydown', Object.assign({
      key: ch,
      bubbles: true,
      cancelable: true
    }, extra))

    d.activeElement.dispatchEvent(e)

    return e
  }

  function reset() {
    return k.wait(750)
  }

  menu().querySelector('[role=menuitem]').focus()
  out.startsOnFirst = cur() === 'Apple'
  press('b')
  out.movesToMatch = cur() === 'Banana'
  await reset()
  press('C')
  out.caseInsensitive = cur() === 'Cherry'
  await reset()
  press('c')
  out.sameLetterWraps = cur() === 'Cherry'
  await reset()
  press('a')
  out.repeatedLetterCycles = cur() === 'Apple'
  await reset()
  press('a')
  out.skipsDisabled = cur() === 'Apricot'
  await reset()
  press('a')
  press('v')
  out.noMatchStays = cur() === 'Apple'
  await reset()
  press('a')
  press('p')
  press('p')
  out.prefixGrows = cur() === 'Apple'
  await reset()
  press('g')
  out.skipsLabels = cur() === 'Apple'
  await reset()
  press('b')
  await k.wait(300)
  press('a')
  out.bufferKeptWithin700 = cur() === 'Banana'
  await reset()
  press('c', {
    ctrlKey: true
  })
  out.ctrlIgnored = cur() === 'Banana'
  press('c', {
    metaKey: true
  })
  out.metaIgnored = cur() === 'Banana'
  out.spaceIgnored = !press(' ').defaultPrevented
  out.menuStaysOpen = !!menu()
  m.unmount()

  return out
}

window.__tests['tooltipControlled'] = async function () {
  const k = overlaysKit(frame('Tooltip'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const calls = []
  let setOpen

  function Host() {
    const s = k.w.React.useState(false)

    setOpen = s[1]

    return h(
      G.Tooltip,
      {
        open: s[0],
        content: 'Controlled tip',
        delay: 0,
        onOpen() {
          calls.push('open')
        },
        onClose() {
          calls.push('close')
        }
      },
      h(
        'button',
        {
          id: 'tc-btn'
        },
        'T'
      )
    )
  }

  const m = k.mount(h(Host))

  function tip() {
    return Array.prototype.find.call(d.querySelectorAll('[role=tooltip]'), (el) => el.textContent === 'Controlled tip')
  }

  function btn() {
    return d.getElementById('tc-btn')
  }

  await k.wait(100)
  out.startsClosed = !tip()
  btn().focus()
  await k.wait(100)
  out.focusAsksToOpen = calls.join() === 'open' && !tip()
  setOpen(true)
  await k.wait()
  out.opensFromProp = !!tip() && btn().getAttribute('aria-describedby') === tip().id
  btn().blur()
  await k.wait()
  out.blurAsksToClose = calls.join() === 'open,close' && !!tip()
  setOpen(false)
  await k.wait()
  out.closesFromProp = !tip() && calls.length === 2
  m.unmount()

  return out
}

window.__tests['confirmBusyRef'] = async function () {
  const k = overlaysKit(frame('Confirm'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const ref = k.w.React.createRef()
  let finish
  let closes = 0
  const m = k.mount(h(
    'div',
    {
      id: 'adb-app'
    },
    h(G.Confirm, {
      ref: ref,
      title: 'Busy',
      description: 'Wait',
      actionLabel: 'Go',
      onAction() {
        return new Promise((resolve) => {
          finish = resolve
        })
      },
      onClose() {
        closes++
      }
    })
  ))

  function dlg() {
    return d.querySelector('#adb-app [role=alertdialog]')
  }

  await k.wait(100)
  ref.current.open()
  await k.wait()
  out.opensByRef = !!dlg()
  dlg().querySelector('.gds-dialog-foot .gds-btn--primary').click()
  await k.wait()
  ref.current.close()
  await k.wait()
  out.staysOpenWhileBusy = !!dlg() && closes === 0
  finish()
  await k.wait(100)
  out.closesWhenDone = !dlg() && closes === 1
  m.unmount()

  return out
}

window.__tests['pickerControlledRefuse'] = async function () {
  const k = overlaysKit(frame('InputDate'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  let closes = 0
  const m = k.mount(h(
    'div',
    {
      id: 'pcr-app'
    },
    h(G.InputDate, {
      'aria-label': 'Day',
      open: true,
      defaultValue: '2026-12-16',
      onClose() {
        closes++
      }
    })
  ))

  function pop() {
    return d.querySelector('#pcr-app [role=dialog]')
  }

  await k.wait(100)
  out.opensFromProp = !!pop()
  const shown = pop().textContent
  const next = Array.prototype.find.call(
    pop().querySelectorAll('button'),
    (b) => /next|pr.xim/i.test(b.getAttribute('aria-label') || '')
  )

  next.click()
  await k.wait()
  const moved = pop().textContent

  out.navigates = moved !== shown
  d.querySelector('#pcr-app button[role=combobox]').focus()
  k.key(d.querySelector('#pcr-app .gds-pop-wrap'), 'Escape')
  await k.wait()
  out.escapeAsksToClose = closes === 1
  out.staysOpen = !!pop()
  out.keepsMonthView = !!pop() && pop().textContent === moved
  m.unmount()

  return out
}

window.__tests['dropdownMenuRefClose'] = async function () {
  const k = overlaysKit(frame('Menu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const ref = k.w.React.createRef()
  const m = k.mount(h(
    'div',
    {
      id: 'dmr-app'
    },
    k.menu({
      ref: ref,
      label: 'Actions',
      items: [
        {
          label: 'Edit'
        }
      ]
    })
  ))

  function menu() {
    return d.querySelector('#dmr-app [role=menu]')
  }

  function trg() {
    return d.querySelector('#dmr-app button[aria-haspopup=menu]')
  }

  await k.wait(100)
  ref.current.open()
  await k.wait()
  out.refOpenMovesFocusIn = !!menu() && menu().contains(d.activeElement)
  ref.current.close()
  await k.wait()
  out.closed = !menu()
  out.focusBackOnTrigger = d.activeElement === trg()
  m.unmount()

  return out
}

window.__tests['notificationCenterRefClose'] = async function () {
  const k = overlaysKit(frame('NotificationCenter'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const ref = k.w.React.createRef()
  const m = k.mount(h(
    'div',
    {
      id: 'ncr-app'
    },
    h(G.NotificationCenter, {
      ref: ref,
      items: [
        {
          id: 1,
          title: 'One'
        }
      ]
    })
  ))

  function bell() {
    return d.querySelector('#ncr-app .gds-nc-bell')
  }

  await k.wait(100)
  ref.current.open()
  await k.wait(100)
  const panel = d.querySelector('#ncr-app [role=dialog]')

  out.opens = !!panel
  out.focusInside = !!panel && panel.contains(d.activeElement)
  ref.current.close()
  await k.wait(100)
  out.closes = !d.querySelector('#ncr-app [role=dialog]')
  out.focusBackOnBell = d.activeElement === bell()
  m.unmount()

  return out
}

window.__tests['dialogParts'] = async function () {
  const k = overlaysKit(frame('Dialog'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}

  function expect(name, ok) {
    out[name] = !!ok

    if (!ok) {
      throw new Error('dialogParts: ' + name)
    }
  }

  let m = k.mount(h(
    G.Dialog,
    {
      defaultOpen: true,
      label: 'Fallback'
    },
    h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Rename file')),
    h(G.Dialog.Content, null, h(G.Dialog.Description, null, 'Pick a new name.'), h(
      'input',
      {
        'aria-label': 'Name'
      }
    ))
  ))

  await k.wait(100)
  let panel = m.host.querySelector('[role=dialog]')
  const title = m.host.querySelector('.gds-dialog-title')
  const desc = m.host.querySelector('.gds-dialog-desc')

  expect('titleHasId', !!title && !!title.id)
  expect('labelledbyIsTitle', panel.getAttribute('aria-labelledby') === title.id)
  expect('describedbyIsDescription', !!desc && !!desc.id && panel.getAttribute('aria-describedby') === desc.id)
  expect('titleTextIsName', title.textContent === 'Rename file')
  expect('labelNotUsedWithTitle', !panel.hasAttribute('aria-label'))
  m.unmount()

  m = k.mount(h(
    G.Dialog,
    {
      defaultOpen: true,
      label: 'Plain dialog'
    },
    h(G.Dialog.Content, null, 'x')
  ))
  await k.wait(100)
  panel = m.host.querySelector('[role=dialog]')
  expect('labelFallback', panel.getAttribute('aria-label') === 'Plain dialog' && !panel.hasAttribute('aria-labelledby'))
  expect('noDescribedbyWithoutPart', !panel.hasAttribute('aria-describedby'))
  expect('closeButtonWithoutHeader', !!panel.querySelector('.gds-dialog-x'))
  m.unmount()

  m = k.mount(h(
    G.Dialog,
    {
      defaultOpen: true,
      label: 'No X',
      showClose: false
    },
    h(G.Dialog.Content, null, 'x')
  ))
  await k.wait(100)
  expect('noCloseButtonWhenHidden', !m.host.querySelector('.gds-dialog-x'))
  m.unmount()

  return out
}

window.__tests['dialogInitialRing'] = async function () {
  const k = overlaysKit(frame('Confirm'))
  const d = k.d
  const h = k.h
  const G = k.G
  const win = k.w
  const out = {}

  function expect(name, ok) {
    out[name] = !!ok

    if (!ok) {
      throw new Error('dialogInitialRing: ' + name)
    }
  }

  function press(el) {
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((type) => {
      const Ctor = type.indexOf('pointer') === 0 ? win.PointerEvent : win.MouseEvent

      el.dispatchEvent(new Ctor(type, {
        bubbles: true,
        cancelable: true,
        composed: true
      }))
    })
  }

  function cancel() {
    return d.querySelector('#dir-app [role=alertdialog] .gds-btn')
  }

  function ringed(el) {
    const style = win.getComputedStyle(el)

    return el.hasAttribute('data-focus-ring') && style.outlineStyle === 'solid' && style.outlineWidth === '2px'
  }

  const m = k.mount(h(
    'div',
    {
      id: 'dir-app'
    },
    h(G.Confirm, {
      title: 'Delete project?',
      description: 'This cannot be undone.'
    },
    h(
      G.Confirm.Trigger,
      null,
      h(
        'button',
        {
          id: 'dir-trg',
          type: 'button'
        },
        'Delete'
      )
    ))
  ))

  await k.wait()

  for (let round = 1; round <= 2; round++) {
    press(d.getElementById('dir-trg'))
    await k.wait()
    expect('opened' + round, !!cancel())
    expect('focused' + round, d.activeElement === cancel())
    expect('ring' + round, ringed(cancel()))
    press(d.querySelector('#dir-app [role=alertdialog] .gds-dialog-title'))
    await k.wait()
    expect('pointerClears' + round, !cancel().hasAttribute('data-focus-ring'))
    cancel().click()
    await k.wait()
    expect('closed' + round, !cancel())
  }

  press(d.getElementById('dir-trg'))
  await k.wait()
  d.querySelectorAll('#dir-app [role=alertdialog] .gds-btn')[1].focus()
  expect('blurClears', !d.querySelector('#dir-app [data-focus-ring]'))
  m.unmount()

  return out
}

window.__tests['partsWarnings'] = async function () {
  const k = overlaysKit(frame('Dialog'))
  const h = k.h
  const G = k.G
  const win = k.w
  const out = {}

  function expect(name, ok) {
    out[name] = !!ok

    if (!ok) {
      throw new Error('partsWarnings: ' + name)
    }
  }

  const warns = []
  const saved = win.console.warn

  win.__GRID_DEV = true
  win.console.warn = function (text) {
    warns.push(String(text))
  }
  const m = k.mount(h(
    'div',
    null,
    h(
      G.Dialog,
      {
        defaultOpen: true
      },
      h(G.Dialog.Content, null, 'x')
    ),
    h(
      G.AppShell,
      {
        sections: []
      },
      h(G.AppShell.Header, null, 'a'),
      h(G.AppShell.Header, null, 'b'),
      'loose'
    ),
    h(
      G.AppShell,
      {
        sections: []
      },
      h(G.AppShell.Aside, null, 'a'),
      h(G.AppShell.Aside, null, 'b'),
      h(G.AppShell.TabBar, null, 'x'),
      h(G.AppShell.TabBar, null, 'y')
    )
  ))

  await k.wait(100)
  m.unmount()
  win.console.warn = saved
  delete win.__GRID_DEV
  expect('namelessDialog', warns.some((t) => t.indexOf('Dialog has no accessible name') >= 0))
  expect('duplicateAppShell', warns.some((t) => t.indexOf('AppShell uses only the first') >= 0))
  expect('looseAppShell', warns.some((t) => t.indexOf('AppShell only renders its parts') >= 0))
  expect('onceEach', warns.length === 3)

  return out
}

async function closePreviewDialog(k) {
  const x = k.d.querySelector('.gds-dialog-x')

  if (x) {
    x.click()
    await k.wait()
  }
}

window.__tests['keyboardShortcuts'] = async function () {
  const k = overlaysKit(frame('Dialog'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}

  function expect(name, ok) {
    out[name] = !!ok

    if (!ok) {
      throw new Error('keyboardShortcuts: ' + name)
    }
  }

  await closePreviewDialog(k)
  let opened = 0
  let closed = 0
  const ref = {
    current: null
  }
  const groups = [
    {
      label: 'Site-wide',
      items: [
        {
          label: 'Open command palette',
          keys: '⌘K'
        },
        {
          label: 'Go to dashboard',
          keys: 'G D'
        },
        {
          label: 'Open',
          keys: ['O', '↵']
        }
      ]
    },
    {
      label: 'Lists',
      items: [
        {
          label: 'Move down',
          keys: 'J'
        }
      ]
    }
  ]
  const m = k.mount(h(
    'div',
    null,
    h('input', {
      id: 'ks-field'
    }),
    h('form', null, h('input', {
      type: 'checkbox',
      id: 'ks-check'
    })),
    h(
      'button',
      {
        id: 'ks-btn'
      },
      'plain'
    ),
    h(G.KeyboardShortcuts, {
      ref: ref,
      groups: groups,
      onOpen() {
        opened++
      },
      onClose() {
        closed++
      }
    })
  ))

  function dlg() {
    return d.querySelector('[role=dialog]')
  }

  function press(el, key, init) {
    const e = new k.w.KeyboardEvent('keydown', Object.assign({
      key: key,
      shiftKey: key === '?',
      bubbles: true,
      cancelable: true
    }, init || {}))

    el.dispatchEvent(e)

    return e
  }

  await k.wait()
  expect('closedAtStart', !dlg())

  d.getElementById('ks-field').focus()
  press(d.activeElement, '?')
  await k.wait()
  expect('typingDoesNotOpen', !dlg())
  d.getElementById('ks-check').focus()
  press(d.activeElement, '?')
  await k.wait()
  expect('formDoesNotOpen', !dlg())
  d.getElementById('ks-btn').focus()
  press(d.activeElement, '?', {
    ctrlKey: true
  })
  await k.wait()
  expect('ctrlDoesNotOpen', !dlg())
  press(d.activeElement, '?', {
    repeat: true
  })
  await k.wait()
  expect('repeatDoesNotOpen', !dlg())
  expect('noCallbacksYet', opened === 0)

  const e = press(d.activeElement, '?')

  await k.wait()
  expect('hotkeyOpens', !!dlg() && e.defaultPrevented)
  expect('onOpen', opened === 1)
  expect(
    'named',
    dlg().getAttribute('aria-labelledby') &&
      d.getElementById(dlg().getAttribute('aria-labelledby')).textContent === 'Keyboard shortcuts'
  )
  const rows = dlg().querySelectorAll('.gds-shortcuts-row')

  expect('rows', rows.length === 4)
  expect('groups', dlg().querySelectorAll('section.gds-shortcuts-group').length === 2)
  const caps = Array.prototype.map.call(rows[1].querySelectorAll('.gds-kbd'), (c) => c.textContent).join('|')

  expect('sequenceCaps', caps === 'G|D')
  expect('capsHidden', rows[1].querySelector('.gds-shortcuts-keys').getAttribute('aria-hidden') === 'true')

  function read(row) {
    return row.querySelector('.gds-shortcuts-label').textContent + row.querySelector('.gds-sr').textContent
  }

  expect('readSequence', read(rows[1]) === 'Go to dashboard: G then D')
  expect('readSymbol', read(rows[0]) === 'Open command palette: Command K')
  expect('readAlternatives', read(rows[2]) === 'Open: O or Enter')
  expect('orShown', rows[2].querySelector('.gds-shortcuts-or').textContent === 'or')
  expect('altCaps', rows[2].querySelectorAll('.gds-kbd').length === 2)

  press(dlg(), 'Escape')
  await k.wait()
  expect('escCloses', !dlg() && closed === 1)
  ref.current.open()
  await k.wait()
  expect('refOpens', !!dlg() && opened === 2)
  ref.current.close()
  await k.wait()
  expect('refCloses', !dlg() && closed === 2)
  m.unmount()

  const off = k.mount(h(G.KeyboardShortcuts, {
    hotkey: false,
    groups: groups
  }))

  press(d.body, '?')
  await k.wait()
  expect('hotkeyOff', !dlg())
  off.unmount()
  const custom = k.mount(h(G.KeyboardShortcuts, {
    hotkey: 'h',
    title: 'Atalhos',
    groups: groups
  }))

  press(d.body, '?')
  await k.wait()
  expect('otherKeyIgnored', !dlg())
  press(d.body, 'h')
  await k.wait()
  expect('customHotkey', !!dlg() && dlg().querySelector('.gds-dialog-title').textContent === 'Atalhos')
  custom.unmount()

  return out
}

window.__tests['keyboardShortcutsPreview'] = async function () {
  const k = overlaysKit(frame('KeyboardShortcuts'))
  const d = k.d
  const out = {}

  function expect(name, ok) {
    out[name] = !!ok

    if (!ok) {
      throw new Error('keyboardShortcutsPreview: ' + name + ' ' + JSON.stringify(out))
    }
  }

  function press(el, key) {
    el.dispatchEvent(new k.w.KeyboardEvent('keydown', {
      key: key,
      bubbles: true,
      cancelable: true
    }))
  }

  const last = d.getElementById('last').textContent

  expect('openAtStart', !!d.querySelector('[role=dialog]'))
  press(d.body, 'n')
  await k.wait()
  expect('modalBlocksSequence', d.getElementById('last').textContent === last)
  d.querySelector('.gds-dialog-x').click()
  await k.wait()
  const field = d.createElement('input')
  const form = d.createElement('form')
  const box = d.createElement('input')

  box.type = 'checkbox'
  form.appendChild(box)
  d.body.appendChild(field)
  d.body.appendChild(form)
  field.focus()
  press(field, 'n')
  press(field, 'g')
  press(field, 'd')
  await k.wait()
  expect('typingBlocksSequence', d.getElementById('last').textContent === last)
  box.focus()
  press(box, 'n')
  await k.wait()
  expect('formBlocksSequence', d.getElementById('last').textContent === last)
  field.remove()
  form.remove()
  press(d.body, 'g')
  press(d.body, 'd')
  await k.wait()
  expect('sequenceRuns', d.getElementById('last').textContent === 'Ran: Dashboard')
  press(d.body, 'n')
  await k.wait()
  expect('singleKeyRuns', d.getElementById('last').textContent === 'Ran: New project')
  const area = d.getElementById('invoices')

  area.focus()
  press(area, 'n')
  await k.wait()
  expect(
    'areaKeyWins',
    d.getElementById('last').textContent === 'Ran: New invoice' && area.querySelectorAll('.item').length === 3
  )
  area.blur()
  press(d.body, 'n')
  await k.wait()
  expect('pageKeyBack', d.getElementById('last').textContent === 'Ran: New project')
  press(d.body, '?')
  await k.wait()
  const labels = Array.prototype.map.call(
    d.querySelectorAll('[role=dialog] .gds-shortcuts-label'),
    (l) => l.textContent
  )

  out.labels = labels.join('|')
  expect(
    'questionMarkListsActive',
    labels.indexOf('Go to dashboard') >= 0 && labels.indexOf('New project') >= 0 && labels.indexOf('New invoice') < 0
  )

  return out
}

window.__tests['triggerParts'] = async function () {
  const k = overlaysKit(frame('Dialog'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const clicks = {}

  function trigger(name) {
    return h(
      'button',
      {
        id: 'tp-' + name,
        type: 'button',
        onClick() {
          clicks[name] = (clicks[name] || 0) + 1
        }
      },
      name
    )
  }

  function body(name) {
    return h('button', { id: 'tp-in-' + name, type: 'button', 'data-autofocus': true }, 'In')
  }

  function dialogLike(name, Root, extra) {
    return h(
      Root,
      Object.assign({ label: name }, extra),
      h(Root.Trigger, null, trigger(name)),
      h(Root.Content, null, body(name))
    )
  }

  function shell(name, Root, extra) {
    return h(
      Root,
      Object.assign({ label: name }, extra),
      h(Root.Trigger, null, trigger(name)),
      h(Root.Header, null, h(Root.Title, null, name)),
      h(Root.Content, null, body(name))
    )
  }

  const m = k.mount(h(
    'div',
    {
      id: 'tp-app'
    },
    shell('dialog', G.Dialog),
    h(G.Dialog, { label: 'sheet', side: 'right' },
      h(G.Dialog.Trigger, null, trigger('sheet')),
      h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'sheet')),
      h(G.Dialog.Content, null, body('sheet'))
    ),
    shell('bottom', G.BottomSheet, { contained: true }),
    dialogLike('popover', G.Popover),
    h(
      G.HoverCard,
      null,
      h(G.HoverCard.Trigger, null, trigger('hover')),
      h(G.HoverCard.Content, null, 'Card')
    ),
    h(
      G.Confirm,
      {
        title: 'Sure?',
        description: 'Really.'
      },
      h(G.Confirm.Trigger, null, trigger('alert'))
    ),
    h(
      G.KeyboardShortcuts,
      {
        hotkey: false,
        groups: [{ label: 'G', items: [{ label: 'Go', keys: 'G' }] }]
      },
      h(G.KeyboardShortcuts.Trigger, null, trigger('keys'))
    ),
    h(
      G.ActionSheet,
      {
        actions: [{ label: 'Edit' }],
        contained: true,
        label: 'Actions'
      },
      h(G.ActionSheet.Trigger, null, trigger('actions'))
    )
  ))

  await k.wait()

  async function check(name, layer, closeKey) {
    const trg = d.getElementById('tp-' + name)

    trg.focus()
    trg.click()
    await k.wait(100)
    out[name + 'Opens'] = !!d.querySelector(layer)
    out[name + 'KeepsOnClick'] = clicks[name] === 1
    out[name + 'Haspopup'] = trg.getAttribute('aria-haspopup') === 'dialog'

    if (closeKey) {
      const target = d.querySelector(layer)

      k.key(target, 'Escape')
      await k.wait(100)
      out[name + 'Closes'] = !d.querySelector(layer)
      out[name + 'FocusReturns'] = d.activeElement === trg
    }
  }

  await check('dialog', '#tp-app [role=dialog][aria-modal=true] .gds-dialog-title', true)
  await check('sheet', '#tp-app .gds-sheet', true)
  await check('bottom', '#tp-app .gds-mob-sheet', true)
  await check('popover', '#tp-app .gds-popover', true)
  await check('alert', '#tp-app [role=alertdialog]', true)
  await check('keys', '#tp-app .gds-shortcuts', true)
  await check('actions', '#tp-app .gds-mob-actions', true)

  const hover = d.getElementById('tp-hover')

  hover.focus()
  await k.wait(900)
  out.hoverOpens = !!d.querySelector('#tp-app .gds-hovercard')
  out.hoverDescribes = hover.hasAttribute('aria-describedby')
  hover.click()
  out.hoverKeepsOnClick = clicks.hover === 1

  m.unmount()

  return out
}

window.__tests['confirmAsk'] = async function () {
  const k = overlaysKit(frame('Dialog'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const answers = []

  function box() {
    return d.querySelector('[role=alertdialog]')
  }

  function buttons() {
    return Array.from(box().querySelectorAll('.gds-dialog-foot button'))
  }

  function title() {
    return box() && box().querySelector('h2').textContent
  }

  let orphan = ''

  await G.Confirm.ask({ title: 'Nobody', description: 'No provider.' }).catch((reason) => {
    orphan = reason.message
  })
  out.rejectsWithoutProvider = orphan.includes('GridProvider')

  const m = k.mount(h('div', { id: 'ask-app' },
    h(G.GridProvider, { strings: G.strings.ptBR },
      h('button', { id: 'ask-trg', type: 'button' }, 'Delete'),
      h(G.GridProvider, null, h('p', null, 'Nested'))
    ),
    h(G.GridProvider, null, h('p', null, 'Beside'))
  ))

  await k.wait(100)
  out.orphanIsGone = !box()
  out.oneToaster = d.querySelectorAll('#ask-app .gds-toaster').length === 1
  d.getElementById('ask-trg').focus()

  const first = G.Confirm.ask({ title: 'First?', description: 'Really.' })
  const second = G.Confirm.ask({ title: 'Second?', description: 'Really.' })

  await k.wait(100)
  out.oneAtATime = d.querySelectorAll('[role=alertdialog]').length === 1 && title() === 'First?'
  out.providerLanguage = buttons().map((b) => b.textContent).join() === 'Cancelar,Confirmar'
  out.focusOnCancel = d.activeElement === buttons()[0]
  out.pageInert = d.getElementById('ask-trg').inert
  k.key(box(), 'Escape')
  answers.push(await first)
  await k.wait(100)
  out.nextOneShows = title() === 'Second?'
  buttons()[1].click()
  answers.push(await second)
  await k.wait(100)
  out.answers = answers.join() === 'false,true'
  out.closed = !box()
  out.focusBack = d.activeElement === d.getElementById('ask-trg')

  let finish
  let isAnswered = false
  const slow = G.Confirm.ask({
    title: 'Slow?',
    description: 'Really.',
    onAction: () => new Promise((resolve) => {
      finish = resolve
    })
  }).then((answer) => {
    isAnswered = true

    return answer
  })

  await k.wait(100)
  buttons()[1].click()
  await k.wait(100)
  out.waitsForTheAction = !!box() && !isAnswered && buttons()[0].disabled
  finish()
  out.answersAfterTheAction = await slow
  await k.wait(100)

  const failing = G.Confirm.ask({
    title: 'Fails?',
    description: 'Really.',
    onAction: () => Promise.reject(new k.w.Error('Server down'))
  })

  await k.wait(100)
  buttons()[1].click()
  await k.wait(100)
  out.showsTheError = box().querySelector('.gds-confirm-error').textContent.includes('Server down')
  buttons()[0].click()
  out.cancelAfterErrorIsNo = await failing === false
  await k.wait(100)

  const alert = G.Confirm.alert({ title: 'Session expired' })

  await k.wait(100)
  out.alertHasOneButton = buttons().map((b) => b.textContent).join() === 'OK'
  out.alertFocusesIt = d.activeElement === buttons()[0]
  buttons()[0].click()
  out.alertResolvesToNothing = await alert === undefined
  await k.wait(100)
  out.alertClosed = !box()
  m.unmount()

  return out
}

window.__tests['toastClearance'] = async function () {
  const out = {}
  const failed = []

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 120)
    })
  }

  function is(name, got, want) {
    out[name] = got

    if (JSON.stringify(got) !== JSON.stringify(want)) {
      failed.push(name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want))
    }
  }

  try {
    const win = frame('Toast')
    const { React, ReactDOM, Grid: G } = win
    const h = React.createElement
    const host = win.document.createElement('div')

    const frameStyle = win.frameElement.style.cssText

    win.frameElement.style.width = '390px'
    win.document.body.appendChild(host)

    const root = ReactDOM.createRoot(host)

    // Toasts of earlier tests would already be watching with the native observer.
    win.document.querySelectorAll('.gds-toast button[aria-label]').forEach((button) => button.click())
    await wait(400)

    // Headless sends no size changes to a frame this far down, so the test reports them itself.
    const Native = win.ResizeObserver
    const observers = []

    win.ResizeObserver = class {
      constructor(callback) {
        this.callback = callback
        this.elements = new Set()
        observers.push(this)
      }

      observe(element) {
        this.elements.add(element)
      }

      unobserve(element) {
        this.elements.delete(element)
      }

      disconnect() {
        this.elements.clear()
      }
    }

    root.render(h(React.Fragment, null,
      h(G.ChatComposer, { onSend: () => undefined }),
      h(G.TabBar, { items: [{ value: 'a', label: 'Home', icon: 'home' }], value: 'a' })
    ))
    await wait()

    const composer = win.document.querySelector('.gds-chat-composer')

    composer.style.position = 'fixed'
    composer.style.left = composer.style.right = '0'
    composer.style.bottom = win.document.querySelector('.gds-mob-tabbar').offsetHeight + 'px'
    G.Toast.show({ title: 'Saved', duration: Infinity })
    await wait(400)

    const toasts = win.document.querySelectorAll('.gds-toast')

    is('aboveComposer', toasts[toasts.length - 1].getBoundingClientRect().bottom <= composer.getBoundingClientRect().top, true)
    const lowest = () => {
      const all = win.document.querySelectorAll('.gds-toast')

      return all[all.length - 1].getBoundingClientRect().bottom
    }

    composer.style.height = '100px'
    observers.filter((observer) => observer.elements.has(composer)).forEach((observer) => observer.callback())
    await wait(400)
    is('followsAGrowingComposer', lowest() <= composer.getBoundingClientRect().top, true)

    // A bar that mounts while the toast shows.
    root.render(null)
    await wait(400)

    const raised = () => win.document.querySelector('.gds-toaster').style.bottom

    is('noBarsNoClearance', raised(), '')
    root.render(h(G.TabBar, { items: [{ value: 'a', label: 'Home', icon: 'home' }], value: 'a' }))
    await wait(400)
    is('seesANewTabBar', lowest() <= win.document.querySelector('.gds-mob-tabbar').getBoundingClientRect().top, true)
    win.frameElement.style.width = '1000px'
    win.dispatchEvent(new win.Event('resize'))
    await wait()
    is('wideStaysAtTheBottom', win.document.querySelector('.gds-toaster').style.bottom, '')
    Array.from(win.document.querySelectorAll('.gds-toast button[aria-label]')).forEach((button) => button.click())
    await wait(400)
    const bar = win.document.querySelector('.gds-mob-tabbar')

    is('watchersAfterClose', observers.filter((observer) => observer.elements.has(bar)).length, 0)
    win.ResizeObserver = Native
    root.unmount()
    win.frameElement.style.cssText = frameStyle
  } catch (error) {
    failed.push(String(error && error.stack))
  }

  out.failed = failed

  return out
}

window.__tests['panelEscapesClipping'] = async function () {
  const out = {}
  const failed = []

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 300)
    })
  }

  function is(name, got, want) {
    out[name] = got

    if (JSON.stringify(got) !== JSON.stringify(want)) {
      failed.push(name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want))
    }
  }

  try {
    const win = frame('Menu')
    const { React, ReactDOM, Grid: G } = win
    const h = React.createElement
    const items = [{ label: 'Edit' }, { label: 'Archive' }, { label: 'Delete' }]
    const renderMenu = () => h(G.Menu, null,
      h(G.Menu.Trigger, null, h(G.Button, null, 'Actions')),
      h(G.Menu.Content, { items }))

    for (const transform of ['none', 'translateX(1px)']) {
      const host = win.document.createElement('div')

      host.style.cssText = 'position:fixed;top:100px;left:100px;z-index:999;width:300px;transform:' + transform
      win.document.body.appendChild(host)

      const root = ReactDOM.createRoot(host)

      root.render(h('div', { className: 'clip', style: { height: 48, overflow: 'auto' } }, renderMenu()))
      await wait()

      const trigger = host.querySelector('button')

      trigger.click()
      await wait()

      const menu = host.querySelector('[role="menu"]')
      const panel = menu.closest('.gds-pop, .gds-anchor-content')
      const last = menu.querySelectorAll('[role="menuitem"]')[2]

      function isHit(element) {
        const rect = element.getBoundingClientRect()

        return element.contains(win.document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2))
      }

      function gap() {
        return Math.round(panel.getBoundingClientRect().top - panel.parentElement.getBoundingClientRect().bottom)
      }

      is(transform + ' lastItemShows', isHit(last), true)
      is(transform + ' boxDoesNotScroll', host.firstChild.scrollTop, 0)
      is(transform + ' underTrigger', gap(), 2)
      host.style.top = '160px'
      win.dispatchEvent(new win.Event('resize'))
      await wait()
      is(transform + ' follows', gap(), 2)
      root.unmount()
      host.remove()
    }

    const scrollHost = win.document.createElement('div')

    scrollHost.style.cssText = 'position:fixed;top:100px;left:100px;z-index:999;width:300px'
    win.document.body.appendChild(scrollHost)

    const scrollRoot = ReactDOM.createRoot(scrollHost)

    scrollRoot.render(h('div', { style: { height: 48, overflow: 'auto' } },
      renderMenu(), h('div', { style: { height: 400 } })))
    await wait()

    const scrollTrigger = scrollHost.querySelector('button')

    // Headless does not always send scroll events for a box in a frame.
    function scrollTo(top) {
      scrollHost.firstChild.scrollTop = top
      scrollHost.firstChild.dispatchEvent(new win.Event('scroll'))
    }

    scrollTrigger.click()
    await wait()
    scrollTo(10)
    await wait()
    is('partlyVisibleStaysOpen', Boolean(scrollHost.querySelector('[role="menu"]')), true)
    scrollTo(200)
    await wait()

    const scrolled = scrollHost.querySelector('[role="menu"]').closest('.gds-pop, .gds-anchor-content')
    const box = scrollHost.firstChild.getBoundingClientRect()
    const floating = scrolled.getBoundingClientRect()

    // Back where CSS puts it: it left with the trigger and the box cuts it off.
    is('scrolledAwayIsNotLifted', win.getComputedStyle(scrolled).position, 'absolute')
    is('scrolledAwayIsCutOff', floating.bottom <= box.top, true)
    is('focusStaysInTheMenu', scrolled.contains(win.document.activeElement), true)
    scrollTo(0)
    await wait()
    is('backInViewLiftsAgain', win.getComputedStyle(scrolled).position, 'fixed')
    scrollRoot.unmount()
    scrollHost.remove()

    const host = win.document.createElement('div')

    win.document.body.appendChild(host)

    const root = ReactDOM.createRoot(host)

    // The last field of a dialog body that scrolls.
    root.render(h(G.Dialog, { defaultOpen: true, label: 'Pick' },
      h(G.Dialog.Content, null, h(G.InputSelect, {
        label: 'Plan',
        options: ['a', 'b', 'c', 'd', 'e'].map((value) => ({ value, label: value }))
      }))))
    await wait(600)
    host.querySelector('[role="combobox"]').click()
    await wait(600)

    const option = host.querySelectorAll('[role="option"]')[4]
    const rect = option.getBoundingClientRect()

    is('dialogLastOptionShows', option.contains(win.document.elementFromPoint(rect.left + 8, rect.top + rect.height / 2)), true)
    root.unmount()
    host.remove()
  } catch (error) {
    failed.push(String(error && error.stack))
  }

  out.failed = failed

  return out
}

window.__tests['dialogWideOnPhone'] = async function () {
  const win = frame('Dialog')
  const { React, ReactDOM, Grid: G } = win
  const h = React.createElement
  const host = win.document.createElement('div')
  const failed = []

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 600)
    })
  }

  win.frameElement.style.width = '390px'
  win.document.body.appendChild(host)

  const root = ReactDOM.createRoot(host)

  root.render(h(G.Dialog, { defaultOpen: true, label: 'Wide', width: 480 },
    h(G.Dialog.Content, null, Array.from({ length: 60 }, (_, index) => h('p', { key: index }, 'Line ' + index))),
    h(G.Dialog.Footer, null, h(G.Button, null, 'Save'))))
  await wait()

  const dialog = host.querySelector('.gds-dialog')

  dialog.scrollTop = dialog.scrollHeight
  await wait()

  const rect = dialog.getBoundingClientRect()
  const button = host.querySelector('.gds-dialog-foot button').getBoundingClientRect()
  const view = { width: win.innerWidth, height: win.innerHeight }
  const box = [rect.left, rect.right, rect.top, rect.bottom, button.right, button.bottom].map(Math.round)

  if (rect.left < 0 || rect.right > view.width || rect.bottom > view.height || button.right > view.width) {
    failed.push('box ' + box.join(',') + ' in ' + view.width + 'x' + view.height)
  }

  root.unmount()
  host.remove()
  win.frameElement.style.width = '100%'

  return { box, failed }
}

window.__tests['dialogSkipsNonStops'] = async function () {
  const k = overlaysKit(frame('Dialog'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}

  async function open(children) {
    const m = k.mount(h(
      G.Dialog,
      {
        defaultOpen: true,
        dismissible: false,
        label: 'Stops'
      },
      h(G.Dialog.Content, null, ...children)
    ))

    await k.wait(100)

    return m
  }

  function field(id) {
    return h('input', {
      id: id,
      'aria-label': id
    })
  }

  function tab(from, shift) {
    from.focus()

    return k.key(from, 'Tab', shift)
  }

  function wraps(from, shift, to) {
    const e = tab(from, shift)

    return e.defaultPrevented && d.activeElement === to
  }

  async function otp(value) {
    const m = await open([
      field('otp-first'),
      h(G.Input.OTP, {
        length: 4,
        defaultValue: value
      })
    ])

    return {
      first: d.getElementById('otp-first'),
      cells: m.host.querySelectorAll('.gds-otp-cell'),
      unmount: m.unmount
    }
  }

  let o = await otp('')

  out.emptyCodeTabWraps = wraps(o.cells[0], false, o.first)
  out.emptyCodeShiftTabToFirstCell = wraps(o.first, true, o.cells[0])
  o.unmount()

  o = await otp('1')
  out.filledCellTabStaysNative = !tab(o.cells[0], false).defaultPrevented
  out.partialCodeTabWraps = wraps(o.cells[1], false, o.first)
  out.partialCodeShiftTabToFirstEmpty = wraps(o.first, true, o.cells[1])
  o.unmount()

  o = await otp('1234')
  out.completeCodeTabWraps = wraps(o.cells[3], false, o.first)
  out.completeCodeShiftTabToLastCell = wraps(o.first, true, o.cells[3])
  o.unmount()

  const controls = [
    ['button', {}],
    ['input', {
      'aria-label': 'skip'
    }],
    ['select', {
      'aria-label': 'skip'
    }],
    ['textarea', {
      'aria-label': 'skip'
    }],
    ['a', {
      href: '#skip'
    }]
  ]

  for (const [tag, props] of controls) {
    const skipped = () => h(tag, {
      ...props,
      tabIndex: -1
    })
    const m = await open([skipped(), field('stop-a'), field('stop-b'), skipped()])
    const a = d.getElementById('stop-a')
    const b = d.getElementById('stop-b')

    out[tag + 'TabSkipped'] = wraps(b, false, a)
    out[tag + 'ShiftTabSkipped'] = wraps(a, true, b)

    const all = [...a.closest('[role=dialog]').querySelectorAll(tag)].filter((e) => e.tabIndex < 0)

    if (tag === 'button') {
      out.tabFromPastTheLastStopWraps = wraps(all[all.length - 1], false, a)
      out.shiftTabFromBeforeTheFirstStopWraps = wraps(all[0], true, b)
    }
    m.unmount()
  }

  return out
}

window.__tests['toastHold'] = async function () {
  const k = overlaysKit(frame('Dialog'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const m = k.mount(h(G.GridProvider, null, h('button', { id: 'th-page' }, 'Page')))

  function count() {
    return d.querySelectorAll('.gds-toast').length
  }

  function pointer(type, target, relatedTarget, pointerType) {
    target.dispatchEvent(new k.w.PointerEvent(type, {
      bubbles: true,
      pointerType: pointerType || 'mouse',
      relatedTarget
    }))
  }

  await k.wait()
  G.Toast.show({ title: 'Hover', duration: 300 })
  await k.wait()
  pointer('pointermove', d.querySelector('.gds-toast'), null)
  await k.wait(500)
  out.staysWhileHovered = count() === 1
  pointer('pointerout', d.querySelector('.gds-toast'), d.body)
  await k.wait(500)
  out.closesAfterHover = count() === 0

  G.Toast.show({ title: 'Focus', duration: 300 })
  await k.wait()
  d.querySelector('.gds-toast button').focus()
  await k.wait(500)
  out.staysWhileFocused = count() === 1
  d.getElementById('th-page').focus()
  await k.wait(500)
  out.closesAfterFocus = count() === 0

  G.Toast.show({ title: 'First', duration: Infinity })
  G.Toast.show({ title: 'Second', duration: 300 })
  await k.wait()
  d.querySelector('.gds-toast button').focus()
  d.querySelector('.gds-toast button').click()
  await k.wait(500)
  out.closingTheFocusedOneFreesTheRest = count() === 0

  G.Toast.show({ title: 'Touch', duration: 300 })
  await k.wait()
  pointer('pointermove', d.querySelector('.gds-toast'), null, 'touch')
  await k.wait(500)
  out.aTapDoesNotHold = count() === 0
  m.unmount()

  return out
}
