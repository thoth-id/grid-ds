window.__tests = window.__tests || {}

function anchorKit(win) {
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

  function key(el, k) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true
    }))
  }

  function down(el) {
    el.dispatchEvent(new win.PointerEvent('pointerdown', {
      bubbles: true,
      cancelable: true,
      pointerType: 'mouse'
    }))
  }

  function panel(sel) {
    return doc.querySelector(sel || '[data-place]')
  }

  function anchor(G, props, content) {
    return h(
      G.Anchor,
      props,
      h(G.Anchor.Trigger, null, h(
        'button',
        {
          id: props.id,
          type: 'button'
        },
        'Open'
      )),
      h(
        G.Anchor.Content,
        {
          role: 'dialog',
          label: 'Panel',
          style: content ||
            {
              width: 120,
              height: 60
            }
        },
        h('input', {
          'aria-label': 'in',
          id: props.id + '-in'
        })
      )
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
    down: down,
    panel: panel,
    anchor: anchor
  }
}

window.__tests['anchor'] = async function () {
  const k = anchorKit(frame('Anchor'))
  const d = k.d
  const h = k.h
  const G = k.G
  const out = {}
  let opens = 0
  let closes = 0
  const ref = {
    current: null
  }
  const m = k.mount(h(
    'div',
    {
      id: 'an-app',
      style: {
        padding: 40
      }
    },
    h(
      G.Anchor,
      {
        ref: ref,
        onOpen() {
          opens++
        },
        onClose() {
          closes++
        }
      },
      h(G.Anchor.Trigger, null, h(
        'button',
        {
          id: 'an-trg',
          type: 'button'
        },
        'Open'
      )),
      h(
        G.Anchor.Content,
        {
          role: 'dialog',
          label: 'Panel'
        },
        h('input', {
          'aria-label': 'in',
          id: 'an-in'
        })
      )
    ),
    h(
      'button',
      {
        id: 'an-out',
        type: 'button'
      },
      'Outside'
    )
  ))

  await k.wait(100)
  const trg = d.getElementById('an-trg')
  const outside = d.getElementById('an-out')

  function pop() {
    return d.querySelector('#an-app [role=dialog]')
  }

  out.startsClosed = !pop() && trg.getAttribute('aria-expanded') === 'false'
  trg.focus()
  trg.click()
  await k.wait()
  out.opensOnClick = !!pop() && opens === 1
  out.ariaExpanded = trg.getAttribute('aria-expanded') === 'true'
  out.ariaControls = trg.getAttribute('aria-controls') === pop().id
  out.hasPopupFromRole = trg.getAttribute('aria-haspopup') === 'dialog'
  out.focusMovesIn = d.activeElement === d.getElementById('an-in')
  out.unstyled = getComputedStyle(pop()).borderTopWidth === '0px' && getComputedStyle(pop()).boxShadow === 'none'
  k.key(pop(), 'Escape')
  await k.wait()
  out.escapeCloses = !pop() && closes === 1
  out.focusReturns = d.activeElement === trg

  trg.click()
  await k.wait()
  k.down(outside)
  await k.wait()
  out.outsidePressCloses = !pop() && closes === 2

  trg.click()
  await k.wait()
  outside.focus()
  await k.wait()
  out.focusOutCloses = !pop() && d.activeElement === outside

  ref.current.open()
  await k.wait()
  out.refOpens = !!pop()
  ref.current.close()
  await k.wait()
  out.refCloses = !pop()
  m.unmount()

  const lbl = k.mount(h(
    'div',
    {
      id: 'an-lbl'
    },
    h(
      G.Anchor,
      {
        defaultOpen: true
      },
      h(G.Anchor.Trigger, null, h(
        'button',
        {
          type: 'button'
        },
        'x'
      )),
      h(
        G.Anchor.Content,
        {
          label: 'Named'
        },
        'body'
      )
    )
  ))

  await k.wait(100)
  out.labelWithoutRoleIsGroup = d.querySelector('#an-lbl [aria-label=Named]').getAttribute('role') === 'group'
  lbl.unmount()

  const s = [false]
  const log = []

  function view() {
    return h(
      'div',
      {
        id: 'an-ctl'
      },
      h(
        G.Anchor,
        {
          open: s[0],
          onOpen() {
            log.push('open')
          },
          onClose() {
            log.push('close')
          }
        },
        h(G.Anchor.Trigger, null, h(
          'button',
          {
            id: 'ac-trg',
            type: 'button'
          },
          'Open'
        )),
        h(G.Anchor.Content, null, 'body')
      )
    )
  }

  const root = k.mount(view())

  await k.wait(100)
  d.getElementById('ac-trg').click()
  await k.wait()
  out.controlledAsksOnly = log.join() === 'open' && !d.querySelector('#an-ctl [data-place]')
  root.unmount()

  const hm = k.mount(h(
    'div',
    {
      id: 'an-hv',
      style: {
        padding: 40
      }
    },
    h(
      'button',
      {
        id: 'an-before',
        type: 'button'
      },
      'Before'
    ),
    h(
      G.Anchor,
      {
        mode: 'hover'
      },
      h(G.Anchor.Trigger, null, h(
        'button',
        {
          id: 'hv-trg',
          type: 'button'
        },
        'Hover'
      )),
      h(G.Anchor.Content, null, h('input', {
        'aria-label': 'x'
      }))
    )
  ))

  await k.wait(100)
  d.getElementById('an-before').focus()
  const wrap = d.querySelector('#an-hv .gds-pop-wrap')

  wrap.dispatchEvent(new k.w.MouseEvent('mouseover', {
    bubbles: true
  }))
  wrap.dispatchEvent(new k.w.MouseEvent('mouseenter', {
    bubbles: false
  }))
  await k.wait(450)
  out.hoverOpens = !!d.querySelector('#an-hv [data-place]')
  out.hoverKeepsFocus = d.activeElement === d.getElementById('an-before')
  out.hoverDescribes = !!d.getElementById('hv-trg').getAttribute('aria-describedby') &&
    d.getElementById('hv-trg').getAttribute('aria-expanded') === null
  hm.unmount()

  return out
}

window.__tests['anchorFlip'] = async function () {
  const k = anchorKit(frame('Anchor'))
  const d = k.d
  const h = k.h
  const G = k.G
  const win = k.w
  const out = {}
  const vh = win.innerHeight
  const vw = win.innerWidth

  function at(id, style, props, content) {
    return h(
      'div',
      {
        style: Object.assign({
          position: 'fixed'
        }, style)
      },
      k.anchor(
        G,
        Object.assign({
          id: id,
          defaultOpen: true
        }, props),
        content
      )
    )
  }

  const m = k.mount(h(
    'div',
    {
      id: 'af-app'
    },
    at('af-room', {
      top: 8,
      left: 8
    }),
    at('af-low', {
      bottom: 8,
      left: 8
    }),
    at(
      'af-still',
      {
        bottom: 8,
        left: 200
      },
      {
        flip: false
      }
    ),
    at(
      'af-right',
      {
        top: 8,
        right: 0
      },
      null,
      {
        width: 200,
        height: 40
      }
    ),
    at(
      'af-side',
      {
        top: 100,
        right: 0
      },
      {
        side: 'right'
      },
      {
        width: 100,
        height: 40
      }
    )
  ))

  await k.wait(150)

  function box(id) {
    return d.getElementById(id).closest('.gds-pop-wrap')
  }

  function pn(id) {
    return box(id).querySelector('[data-place]')
  }

  function rect(el) {
    return el.getBoundingClientRect()
  }

  out.fitsStaysBelow = pn('af-room').dataset.side === 'bottom' && pn('af-room').style.translate === ''
  out.fitsNotMoved = Math.round(rect(pn('af-room')).top - rect(d.getElementById('af-room')).bottom) === 4
  out.flipsUp = pn('af-low').dataset.side === 'top' &&
    rect(pn('af-low')).bottom <= rect(d.getElementById('af-low')).top + 0.5
  out.flippedGapIsOffset = Math.round(rect(d.getElementById('af-low')).top - rect(pn('af-low')).bottom) === 4
  out.flipOffStaysBelow = pn('af-still').dataset.side === 'bottom' &&
    rect(pn('af-still')).top > rect(d.getElementById('af-still')).bottom
  out.shiftsInside = rect(pn('af-right')).right <= vw && rect(pn('af-right')).left >= 0
  out.sideFlipsLeft = pn('af-side').dataset.side === 'left' &&
    rect(pn('af-side')).right <= rect(d.getElementById('af-side')).left + 0.5
  out.shiftKeepsEdgeMargin = vw - rect(pn('af-right')).right >= 8 - 0.5
  m.unmount()

  const pm = k.mount(h(
    'div',
    {
      id: 'af-pop',
      style: {
        position: 'fixed',
        bottom: 8,
        left: 8
      }
    },
    h(
      G.Popover,
      {
        defaultOpen: true,
        label: 'P'
      },
      h(
        G.Popover.Trigger,
        null,
        h(
          'button',
          {
            id: 'af-pop-trg',
            type: 'button'
          },
          'Open'
        )
      ),
      h(G.Popover.Content, null, 'Body')
    )
  ))

  await k.wait(400)
  const popPanel = d.querySelector('#af-pop .gds-popover')

  popPanel
    .getAnimations()
    .forEach((a) => {
      a.finish()
    })
  out.popoverKeepsPopClass = popPanel.classList.contains('gds-pop')
  out.popoverFlipGapIsOffset = popPanel.dataset.side === 'top' &&
    Math.round(rect(d.getElementById('af-pop-trg')).top - rect(popPanel).bottom) === 4
  pm.unmount()

  const pad = k.mount(h(
    'div',
    {
      id: 'af-scroll'
    },
    h('div', {
      style: {
        height: vh * 2
      }
    }),
    h(
      'div',
      {
        style: {
          position: 'absolute',
          top: vh,
          left: 8
        }
      },
      k.anchor(G, {
        id: 'as',
        defaultOpen: true
      })
    )
  ))

  await k.wait(100)

  async function scrollTo(y) {
    win.scrollTo(0, y)
    win.dispatchEvent(new win.Event('scroll'))
    await k.wait(100)
  }

  await scrollTo(vh - 20)
  const far = d.getElementById('as').closest('.gds-pop-wrap').querySelector('[data-place]')

  out.scrolledInStartsBelow = far.dataset.side === 'bottom'
  await scrollTo(40)
  out.scrollFlips = far.dataset.side === 'top'
  await scrollTo(vh - 20)
  out.scrollBackRestores = far.dataset.side === 'bottom' && far.style.translate === ''
  pad.unmount()

  return out
}

window.__tests['anchorPickerFlip'] = async function () {
  const k = anchorKit(frame('InputSelect'))
  const d = k.d
  const h = k.h
  const G = k.G
  const win = k.w
  const out = {}
  const opts = []

  for (let i = 0; i < 12; i++) {
    opts.push({
      value: 'v' + i,
      label: 'Option ' + i
    })
  }

  const m = k.mount(h(
    'div',
    {
      id: 'pf-app'
    },
    h(
      'div',
      {
        style: {
          position: 'fixed',
          bottom: 8,
          left: 8,
          width: 200
        }
      },
      h(G.Input.Select, {
        'aria-label': 'Low',
        options: opts,
        defaultOpen: true
      })
    ),
    h(
      'div',
      {
        style: {
          position: 'fixed',
          top: 8,
          left: 8,
          width: 200
        }
      },
      h(G.Input.Select, {
        'aria-label': 'High',
        options: opts,
        defaultOpen: true
      })
    )
  ))

  await k.wait(150)
  const pops = d.querySelectorAll('#pf-app .gds-pop')
  const low = pops[0]
  const high = pops[1]
  const trgLow = d.querySelector('#pf-app [aria-label=Low]')

  out.highStaysBelow = high.dataset.side === 'bottom'
  out.lowFlipsUp = low.dataset.side === 'top' &&
    low.getBoundingClientRect().bottom <= trgLow.getBoundingClientRect().top + 0.5
  out.lowInViewport = low.getBoundingClientRect().top >= 0
  m.unmount()

  return out
}
