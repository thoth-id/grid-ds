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

  return {
    w: win,
    d: doc,
    h: h,
    G: win.Grid,
    wait: wait,
    mount: mount,
    key: key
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
      alert: true,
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
  const panel = d.querySelector('[role=alertdialog]')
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
  const m = k.mount(h('div', null, h(G.Toaster, null), h(
    G.Dialog,
    {
      defaultOpen: true,
      label: 'Toast'
    },
    h(G.Dialog.Content, null, 'x')
  )))

  await k.wait(100)
  G.toast({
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
      h(
        'nav',
        {
          id: 'dt-nav'
        },
        'Nav'
      ),
      h(G.Toaster, null)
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
  const k = overlaysKit(frame('DropdownMenu'))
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

    return h(G.DropdownMenu, {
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
  const k = overlaysKit(frame('DropdownMenu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const m = k.mount(h(
    'div',
    {
      id: 'mp-app'
    },
    h(G.DropdownMenu, {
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

window.__tests['contextMenuKeyboard'] = async function () {
  const k = overlaysKit(frame('ContextMenu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const m = k.mount(h(
    'div',
    {
      id: 'ck-app'
    },
    h(G.ContextMenu, {
      items: [
        {
          label: 'Open'
        },
        {
          label: 'Delete'
        }
      ]
    },
      h('button', { type: 'button', style: { margin: '20px 40px' } }, 'Row')
    )
  ))

  function menu() {
    return d.querySelector('#ck-app [role=menu]')
  }

  await k.wait(100)

  const row = d.querySelector('#ck-app button')

  row.focus()
  k.key(row, 'F10', true)
  await k.wait()
  out.shiftF10Opens = !!menu()
  out.firstItemFocused = d.activeElement?.textContent === 'Open'
  const box = menu() && menu().getBoundingClientRect()
  const area = d.querySelector('#ck-app .gds-context').getBoundingClientRect()

  // Below the corner, or above it when the frame ends there (the menu flips with a 2px gap).
  out.opensAtTheAreaCorner = !!box && Math.abs(box.left - area.left) < 1 &&
    (Math.abs(box.top - area.top) < 1 || Math.abs(box.bottom - area.top) <= 2)
  k.key(d.activeElement, 'Escape')
  await k.wait()
  row.focus()
  k.key(row, 'ContextMenu')
  await k.wait()
  out.menuKeyOpens = !!menu()
  k.key(d.activeElement, 'Escape')
  await k.wait()

  // Chrome on macOS turns Ctrl+Return into a contextmenu event at the focused element.
  const rowBox = row.getBoundingClientRect()

  row.focus()
  k.key(row, 'Enter')
  row.dispatchEvent(new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    clientX: rowBox.left,
    clientY: rowBox.bottom
  }))
  await k.wait()

  const keyBox = menu() && menu().getBoundingClientRect()

  out.keyContextMenuAtTheCorner = !!keyBox && Math.abs(keyBox.left - area.left) < 1 &&
    (Math.abs(keyBox.top - area.top) < 1 || Math.abs(keyBox.bottom - area.top) <= 2)
  k.key(d.activeElement, 'Escape')
  await k.wait()

  const rightBox = row.getBoundingClientRect()

  row.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 2 }))
  row.dispatchEvent(new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    clientX: rightBox.right,
    clientY: rightBox.top
  }))
  await k.wait()

  const mouseBox = menu() && menu().getBoundingClientRect()

  out.rightClickAtThePointer = !!mouseBox && Math.abs(mouseBox.left - rightBox.right) < 1
  m.unmount()

  return out
}

window.__tests['dropdownMenuFocusOut'] = async function () {
  const k = overlaysKit(frame('DropdownMenu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  const m = k.mount(h(
    'div',
    {
      id: 'fo-app'
    },
    h(G.DropdownMenu, {
      defaultOpen: true,
      label: 'First',
      items: [
        {
          label: 'Edit'
        }
      ]
    }),
    h(G.DropdownMenu, {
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
  const k = overlaysKit(frame('DropdownMenu'))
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
      name: 'DropdownMenu',
      el: h(G.DropdownMenu, {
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
      name: 'ContextMenu',
      el: h(
        G.ContextMenu,
        {
          defaultPosition: {
            x: 4,
            y: 4
          },
          items: menuItems
        },
        h('p', null, 'area')
      ),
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

  async function run(c, how) {
    const m = k.mount(h(
      'div',
      {
        id: 'fd-app'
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
  }

  return out
}

window.__tests['anchorFocusReturn'] = async function () {
  const k = overlaysKit(frame('DropdownMenu'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  let setOpen

  function Host() {
    const s = k.w.React.useState(false)

    setOpen = s[1]

    return h(G.DropdownMenu, {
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
  const k = overlaysKit(frame('DropdownMenu'))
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
    h(G.DropdownMenu, {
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

window.__tests['alertDialogBusyRef'] = async function () {
  const k = overlaysKit(frame('AlertDialog'))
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
    h(G.AlertDialog, {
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
  const k = overlaysKit(frame('DropdownMenu'))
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
    h(G.DropdownMenu, {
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
  const k = overlaysKit(frame('AlertDialog'))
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
    h(G.AlertDialog, {
      title: 'Delete project?',
      description: 'This cannot be undone.'
    },
    h(
      G.AlertDialog.Trigger,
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
    shell('sheet', G.Sheet),
    shell('bottom', G.BottomSheet, { contained: true }),
    dialogLike('popover', G.Popover),
    h(
      G.HoverCard,
      null,
      h(G.HoverCard.Trigger, null, trigger('hover')),
      h(G.HoverCard.Content, null, 'Card')
    ),
    h(
      G.AlertDialog,
      {
        title: 'Sure?',
        description: 'Really.'
      },
      h(G.AlertDialog.Trigger, null, trigger('alert'))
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
