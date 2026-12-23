window.__tests = window.__tests || {}
window.__expectFalse = window.__expectFalse || {}

window.__expectFalse['structure'] = ['resize.pointerFocus.focusVisible']

window.__tests['structure'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  function key(win, el, k, extra) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', Object.assign({
      key: k,
      bubbles: true,
      cancelable: true
    }, extra || {})))
  }

  function ptr(win, el, type, x, y, pt) {
    el.dispatchEvent(new win.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: pt || 'mouse',
      button: 0,
      clientX: x,
      clientY: y
    }))
  }

  const out = {}

  let win
  let d

  try {
    win = frame('Resizable')
    d = win.document
    const hs = d.querySelectorAll('.gds-resize-handle')
    const outer = hs[0]
    const inner = hs[1]

    function aria(el) {
      const values = [
        el.getAttribute('aria-valuenow'),
        el.getAttribute('aria-valuemin'),
        el.getAttribute('aria-valuemax')
      ]

      return values.join('/')
    }

    out.resize = {
      roles: [
        outer.getAttribute('role'),
        outer.getAttribute('aria-orientation'),
        inner.getAttribute('aria-orientation')
      ],
      start: [aria(outer), aria(inner)],
      touch: win.getComputedStyle(outer).touchAction
    }
    const b = outer.getBoundingClientRect()

    ptr(win, outer, 'pointerdown', b.left, b.top + 20)
    ptr(win, outer, 'pointermove', b.left + 120, b.top + 20)
    await wait()
    out.resize.pointerFocus = {
      focused: d.activeElement === outer,
      focusVisible: outer.matches(':focus-visible'),
      attr: outer.hasAttribute('data-pointer-focus'),
      outline: win.getComputedStyle(outer).outlineStyle
    }
    out.resize.drag = aria(outer)
    out.resize.caption = d.querySelector('.cap').textContent.slice(0, 22)
    ptr(win, outer, 'pointermove', b.left + 900, b.top + 20)
    await wait()
    out.resize.dragMax = aria(outer)
    ptr(win, outer, 'pointerup', b.left + 900, b.top + 20)
    await wait()
    out.resize.ended = !d.querySelector('.gds-resize.is-drag')
    ptr(win, outer, 'pointerdown', b.left, b.top + 20)
    await wait()
    out.resize.dragging = !!d.querySelector('.gds-resize.is-drag')
    outer.dispatchEvent(new win.PointerEvent('lostpointercapture', {
      bubbles: true,
      pointerId: 1
    }))
    await wait()
    out.resize.endedOnLostCapture = !d.querySelector('.gds-resize.is-drag')
    outer.focus()
    key(win, outer, 'ArrowLeft')
    await wait()
    key(win, outer, 'ArrowLeft')
    await wait()
    out.resize.arrows = aria(outer)
    key(win, outer, 'Home')
    await wait()
    out.resize.home = aria(outer)
    key(win, outer, 'End')
    await wait()
    out.resize.end = aria(outer)
    inner.focus()
    key(win, inner, 'ArrowUp')
    await wait()
    out.resize.vertical = aria(inner)
  } catch (error) {
    out.resize = Object.assign(out.resize || {}, {
      threw: error.message + ' @' + (error.stack || '').split('\n')[1]
    })
  }

  try {
    win = frame('Tree')
    d = win.document
    const tree = d.querySelector('[role=tree]')

    function items() {
      return Array.prototype.map.call(d.querySelectorAll('[role=treeitem]'), (x) => x.textContent)
    }

    function focused() {
      const l = d.activeElement && d.activeElement.querySelector('.gds-tree-label')

      return l && l.textContent
    }

    const t = {}

    t.initial = items().length
    t.tab = d.querySelectorAll('[tabindex="0"]').length
    const sel = d.querySelector('[aria-selected=true]')

    t.selected = sel.querySelector('.gds-tree-label').textContent
    const first = d.querySelectorAll('[role=treeitem]')[0]

    first.focus()
    key(win, first, 'ArrowLeft')
    await wait()
    t.collapsed = items().length
    key(win, d.activeElement, 'ArrowRight')
    await wait()
    t.expanded = items().length
    key(win, d.activeElement, 'ArrowRight')
    await wait()
    t.child = focused()
    key(win, d.activeElement, 'ArrowLeft')
    await wait()
    t.parent = focused()
    key(win, d.activeElement, 'End')
    await wait()
    t.end = focused()
    key(win, d.activeElement, 'Home')
    await wait()
    t.home = focused()
    key(win, d.activeElement, 'p')
    await wait()
    t.typeahead = focused()
    key(win, d.activeElement, 'ArrowDown')
    await wait()
    key(win, d.activeElement, 'Enter')
    await wait()
    t.enter = d.querySelector('[aria-selected=true] .gds-tree-label').textContent
    t.caption = d.querySelector('.cap').textContent.slice(0, 20)
    const pub = Array.prototype.filter.call(
      d.querySelectorAll('[role=treeitem]'),
      (x) => x.querySelector('.gds-tree-label').textContent === 'public'
    )[0]

    pub.click()
    await wait()
    t.emptyFolder = pub.getAttribute('aria-expanded')
    pub.focus()
    key(win, pub, 'ArrowRight')
    await wait()
    t.emptyRight = d.activeElement === pub
    const lvl = d.querySelector('[aria-level="2"]')

    t.aria = lvl
      ? [lvl.getAttribute('aria-level'), lvl.getAttribute('aria-posinset'), lvl.getAttribute('aria-setsize')].join('/')
      : null
    const dis = Array.prototype.filter.call(
      d.querySelectorAll('[role=treeitem]'),
      (x) => x.querySelector('.gds-tree-label').textContent === 'docs'
    )[0]

    if (dis.getAttribute('aria-expanded') !== 'true') {
      dis.click()
    }

    await wait()
    const deploy = Array.prototype.filter.call(
      d.querySelectorAll('[role=treeitem]'),
      (x) => x.querySelector('.gds-tree-label').textContent === 'deploy.md'
    )[0]

    deploy.click()
    await wait()
    t.disabledKept = d.querySelector('[aria-selected=true] .gds-tree-label').textContent
    out.tree = t
  } catch (error) {
    out.tree = Object.assign(out.tree || {}, {
      threw: error.message + ' @' + (error.stack || '').split('\n')[1]
    })
  }

  try {
    win = frame('Menubar')
    d = win.document
    const m = {}
    const bar = d.querySelector('[role=menubar]')
    const trig = function () {
      return Array.prototype.slice.call(d.querySelectorAll('.gds-menubar-trigger'))
    }
    const openIdx = function () {
      return trig().map((x) => x.getAttribute('aria-expanded')).indexOf('true')
    }

    m.startOpen = openIdx()
    m.items = d.querySelectorAll('[role=menu] [role=menuitem]').length
    const kb = d.querySelector('.gds-menu-kbd')

    m.kbd = kb && kb.textContent
    const pop = d.querySelector('.gds-menubar-pop')
    const rows = Array.prototype.slice.call(pop.querySelectorAll('.gds-menu-item'))

    m.oneLineItems = rows.every((r) => r.querySelector('.gds-menu-text').getBoundingClientRect().height < 20)
    m.kbdSameLine = rows.every((r) => {
      const k = r.querySelector('.gds-menu-kbd')
      const t = r.querySelector('.gds-menu-text')

      return !k || Math.abs(k.getBoundingClientRect().top - t.getBoundingClientRect().top) < 8
    })
    key(win, d.querySelector('[role=menu] [role=menuitem]'), 'Escape')
    await wait()
    m.escClosed = openIdx() === -1 && d.activeElement === trig()[3]
    key(win, trig()[3], 'ArrowRight')
    await wait()
    m.roving = d.activeElement === trig()[4] && trig()[4].tabIndex === 0 && trig()[3].tabIndex === -1
    key(win, trig()[4], 'ArrowDown')
    await wait()
    m.kbOpen = openIdx() === 4 && d.activeElement.getAttribute('role') === 'menuitem' && d.activeElement.textContent
    key(win, d.activeElement, 'ArrowRight')
    await wait()
    m.wrap = openIdx() === 0 && d.activeElement.textContent
    key(win, d.activeElement, 'ArrowLeft')
    await wait()
    m.back = openIdx() === 4
    key(win, d.activeElement, 'ArrowDown')
    await wait()
    m.menuDown = d.activeElement.textContent
    trig
      ()[1]
      .dispatchEvent(new win.PointerEvent('pointerover', {
        bubbles: true,
        pointerType: 'mouse'
      }))
    await wait()
    m.hoverSwitch = openIdx()
    d.querySelector('[role=menu] [role=menuitem]').click()
    await wait()
    m.selectClosed = openIdx() === -1
    trig()[2].click()
    await wait()
    m.clickOpen = openIdx()
    d.body.dispatchEvent(new win.PointerEvent('pointerdown', {
      bubbles: true,
      pointerType: 'mouse'
    }))
    await wait()
    m.outside = openIdx()
    const cbox = d.createElement('div')
    const croot = win.ReactDOM.createRoot(cbox)
    const clog = []

    d.body.appendChild(cbox)
    const cmenus = [
      {
        label: 'A',
        value: 'a',
        items: [
          {
            label: 'a1'
          }
        ]
      },
      {
        label: 'B',
        value: 'b',
        items: [
          {
            label: 'b1'
          }
        ]
      }
    ]
    const cshow = function (v) {
      croot.render(win.React.createElement(win.Grid.Menubar, {
        label: 'Controlled',
        value: v,
        menus: cmenus,
        onValueChange(x) {
          clog.push(x)
        }
      }))
    }
    const ctrig = function () {
      return Array.prototype.slice.call(cbox.querySelectorAll('.gds-menubar-trigger'))
    }
    const copen = function () {
      return ctrig().map((x) => x.getAttribute('aria-expanded')).indexOf('true')
    }

    cshow('b')
    await wait()
    m.ctrlStart = copen()
    ctrig()[0].click()
    await wait()
    m.ctrlHeld = [copen(), clog.join()]
    cshow('a')
    await wait()
    m.ctrlFollows = [copen(), clog.join()]
    d.body.dispatchEvent(new win.PointerEvent('pointerdown', {
      bubbles: true,
      pointerType: 'mouse'
    }))
    await wait()
    m.ctrlDismiss = [copen(), clog.join()]
    cshow(null)
    await wait()
    m.ctrlClosed = [copen(), clog.length]
    croot.unmount()
    cbox.remove()
    out.menubar = m
  } catch (error) {
    out.menubar = Object.assign(out.menubar || {}, {
      threw: error.message + ' @' + (error.stack || '').split('\n')[1]
    })
  }

  try {
    win = frame('NavigationMenu')
    d = win.document
    const n = {}
    const tops = function () {
      return Array.prototype.slice.call(d.querySelectorAll('[data-top]'))
    }
    const panel = function () {
      return d.querySelector('.gds-navmenu-panel')
    }

    n.startOpen = !!panel() && tops()[0].getAttribute('aria-expanded')
    n.links = d.querySelectorAll('.gds-navmenu-panel a').length
    n.desc = d.querySelector('.gds-navmenu-link-desc').textContent.length > 5
    const li1 = tops()[1].parentNode
    const li0 = tops()[0].parentNode

    li1.dispatchEvent(new win.PointerEvent('pointerover', {
      bubbles: true,
      pointerType: 'mouse'
    }))
    await wait()
    n.hoverSwitch = tops()[1].getAttribute('aria-expanded') + '/' + tops()[0].getAttribute('aria-expanded')
    n.cols = panel().getAttribute('data-gds-cols')
    li1.dispatchEvent(new win.PointerEvent('pointerout', {
      bubbles: true,
      pointerType: 'mouse',
      relatedTarget: d.body
    }))
    await wait(300)
    n.hoverClose = !panel()
    tops()[0].click()
    await wait()
    n.clickOpen = !!panel() && tops()[0].getAttribute('aria-controls') === panel().id
    li0.dispatchEvent(new win.PointerEvent('pointerout', {
      bubbles: true,
      pointerType: 'mouse',
      relatedTarget: d.body
    }))
    await wait(300)
    n.pinned = !!panel()
    const firstLink = panel().querySelector('a')

    firstLink.focus()
    key(win, firstLink, 'ArrowDown')
    await wait()
    n.linkDown = d.activeElement.querySelector('.gds-navmenu-link-title').textContent
    key(win, d.activeElement, 'Escape')
    await wait()
    n.escape = !panel() && d.activeElement === tops()[0]
    key(win, tops()[0], 'ArrowDown')
    await wait()
    n.kbDown = !!panel() && d.activeElement.tagName === 'A'
    d.activeElement.blur()
    d.body.dispatchEvent(new win.PointerEvent('pointerdown', {
      bubbles: true,
      pointerType: 'mouse'
    }))
    await wait()
    n.outside = !panel()
    tops()[0].focus()
    key(win, tops()[0], 'ArrowRight')
    await wait()
    n.arrow = d.activeElement === tops()[1]
    key(win, d.activeElement, 'End')
    await wait()
    n.end = d.activeElement.textContent
    n.current = d.querySelector('[aria-current=page]').textContent
    out.nav = n
  } catch (error) {
    out.nav = Object.assign(out.nav || {}, {
      threw: error.message + ' @' + (error.stack || '').split('\n')[1]
    })
  }

  try {
    win = frame('Toolbar')
    d = win.document
    const o = {}
    const tb = d.querySelector('[role=toolbar]')
    const ctl = function () {
      return Array.prototype.slice.call(tb.querySelectorAll('[data-v]'))
    }

    o.controls = ctl().length
    o.tabStops = tb.querySelectorAll('[tabindex="0"]').length
    o.orientation = tb.getAttribute('aria-orientation')
    const c0 = ctl()[0]

    c0.focus()
    key(win, c0, 'ArrowRight')
    await wait()
    o.right = d.activeElement === ctl()[1]
    key(win, d.activeElement, 'ArrowDown')
    await wait()
    o.ignoredDown = d.activeElement === ctl()[1]
    key(win, d.activeElement, 'End')
    await wait()
    o.end = d.activeElement.textContent || d.activeElement.getAttribute('aria-label') || d.activeElement.tagName
    key(win, d.activeElement, 'ArrowRight')
    await wait()
    o.wrap = d.activeElement === ctl()[0]
    o.tabStopAfter = ctl().filter((x) => x.tabIndex === 0).length + ':' + (ctl()[0].tabIndex === 0)
    ctl()[3].click()
    await wait()
    o.pressed = ctl()[3].getAttribute('aria-pressed')
    const sep = tb.querySelector('.gds-sep--v')

    o.sep = !!sep && sep.getAttribute('role')
    const vt = d.querySelector('[role=toolbar][aria-orientation=vertical]')
    const v0 = vt.querySelector('[data-v]')

    v0.focus()
    key(win, v0, 'ArrowDown')
    await wait()
    o.vertical = d.activeElement === vt.querySelectorAll('[data-v]')[1]
    const joined = tb.querySelectorAll('.gds-btn')

    o.joined = win.getComputedStyle(joined[1]).marginLeft
    const host = d.createElement('div')

    d.body.appendChild(host)
    const root = win.ReactDOM.createRoot(host)
    const G = win.Grid
    const h = win.React.createElement
    const mk = function (n) {
      const kids = []

      for (let q = 0; q < n; q++) {
        kids.push(h(
          G.Button,
          {
            key: q
          },
          'B' + q
        ))
      }

      kids.splice(1, 0, h('input', {
        key: 'in',
        className: 'gds-input',
        'aria-label': 'Zoom'
      }))

      return h(
        G.Toolbar,
        {
          label: 'Mixed'
        },
        kids
      )
    }

    root.render(mk(3))
    await wait()
    const field = host.querySelector('input')

    field.focus()
    const ev = new win.KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      cancelable: true
    })

    field.dispatchEvent(ev)
    await wait()
    o.inputKeepsArrows = !ev.defaultPrevented && d.activeElement === field
    host.querySelectorAll('button')[2].focus()
    await wait()
    root.render(mk(1))
    await wait()
    o.clampedStops = host.querySelectorAll('[tabindex="0"]').length
    root.unmount()
    host.remove()
    out.toolbar = o
  } catch (error) {
    out.toolbar = Object.assign(out.toolbar || {}, {
      threw: error.message + ' @' + (error.stack || '').split('\n')[1]
    })
  }

  return out
}

window.__tests['commandEmpty'] = async function () {
  const win = frame('Command')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement
  const out = {}

  function expect(name, ok) {
    out[name] = !!ok

    if (!ok) {
      throw new Error('commandEmpty: ' + name)
    }
  }

  const groups = [
    {
      items: [
        {
          label: 'Open file'
        }
      ]
    }
  ]
  const host = doc.createElement('div')

  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)

  root.render(h(G.Command, {
    inline: true,
    groups: groups,
    defaultQuery: 'zzz',
    label: 'Default empty'
  }))
  await new Promise((resolve) => {
    setTimeout(resolve, 100)
  })
  let text = host.querySelector('.gds-command-empty')

  out.defaultText = text && text.textContent
  expect('defaultFromI18n', !!out.defaultText && out.defaultText === G.strings.en['command.empty'])
  root.render(h(
    G.Command,
    {
      inline: true,
      groups: groups,
      defaultQuery: 'zzz',
      label: 'Custom empty'
    },
    h(G.Command.Empty, null, 'Nothing here')
  ))
  await new Promise((resolve) => {
    setTimeout(resolve, 100)
  })
  text = host.querySelector('.gds-command-empty')
  out.customText = text && text.textContent
  expect('customReplacesDefault', out.customText === 'Nothing here')
  root.unmount()
  host.remove()

  return out
}

window.__tests['shortcutKeys'] = async function () {
  const win = frame('Command')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement
  const out = {}

  function expect(name, ok) {
    out[name] = !!ok

    if (!ok) {
      throw new Error('shortcutKeys: ' + name)
    }
  }

  const cases = {
    '⇧⌘Z': '⇧|⌘|Z',
    'Ctrl+Shift+Z': 'Ctrl|Shift|Z',
    '⌘K': '⌘|K',
    F2: 'F2',
    Esc: 'Esc',
    'G D': 'G|D',
    '⌘K ⌘S': '⌘|K|⌘|S',
    '+': '+',
    '⌘': '⌘'
  }
  const groups = [
    {
      items: Object
        .keys(cases)
        .map((k) => {
          return {
            label: 'Item ' + k,
            shortcut: k
          }
        })
    }
  ]
  const host = doc.createElement('div')

  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)

  root.render(h(G.Command, {
    inline: true,
    groups: groups,
    label: 'Shortcuts'
  }))
  await new Promise((resolve) => {
    setTimeout(resolve, 100)
  })
  const rows = host.querySelectorAll('[role=option]')

  Object
    .keys(cases)
    .forEach((k, i) => {
      const caps = Array
        .prototype.map.call(rows[i].querySelectorAll('.gds-menu-kbd .gds-kbd'), (c) => c.textContent)
        .join('|')

      out[k] = caps
      expect('keys ' + k, caps === cases[k])
    })
  root.unmount()
  host.remove()

  return out
}

window.__tests['commandKeys'] = async function () {
  const win = frame('Command')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement
  const out = {}

  function expect(name, ok) {
    out[name] = !!ok

    if (!ok) {
      throw new Error('commandKeys: ' + name)
    }
  }

  function wait() {
    return new Promise((resolve) => {
      setTimeout(resolve, 60)
    })
  }

  function key(el, k, extra) {
    const e = new win.KeyboardEvent('keydown', Object.assign({
      key: k,
      bubbles: true,
      cancelable: true
    }, extra || {}))

    el.dispatchEvent(e)

    return e
  }

  const ran = []

  function item(label) {
    return {
      label: label,
      onSelect() {
        ran.push(label)
      }
    }
  }

  const groups = [
    {
      label: 'Pages',
      items: [item('One'), item('Two'), item('Three')]
    }
  ]
  const host = doc.createElement('div')
  const outside = doc.createElement('button')

  doc.body.appendChild(outside)
  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)

  root.render(h(G.Command, {
    inline: true,
    groups: groups,
    autoFocus: true,
    label: 'Keys'
  }))
  await wait()
  const input = host.querySelector('.gds-command-input')

  function activeLabel() {
    const id = input.getAttribute('aria-activedescendant')

    return id && doc.getElementById(id).textContent
  }

  expect('startsOnFirst', activeLabel() === 'One')
  expect('tabNotLeft', key(input, 'Tab').defaultPrevented)
  await wait()
  expect('tabMovesDown', activeLabel() === 'Two')
  expect('focusStays', doc.activeElement === input)
  key(input, 'Tab')
  await wait()
  expect('tabAgain', activeLabel() === 'Three')
  key(input, 'Tab', {
    shiftKey: true
  })
  await wait()
  expect('shiftTabMovesUp', activeLabel() === 'Two')
  expect('shiftTabNotLeft', key(input, 'Tab', {
    shiftKey: true
  }).defaultPrevented)
  await wait()
  expect('arrowsAgree', activeLabel() === 'One')
  key(input, 'ArrowDown')
  await wait()
  key(input, 'Enter')
  expect('enterRunsActive', ran.join() === 'Two')
  expect('focusStillInput', doc.activeElement === input)
  key(input, 'ArrowUp')
  await wait()
  key(input, 'ArrowUp')
  await wait()
  expect('arrowUpWrapsToLast', activeLabel() === 'Three')
  key(input, 'ArrowDown')
  await wait()
  expect('arrowDownWrapsToFirst', activeLabel() === 'One')
  key(input, 'Tab', {
    shiftKey: true
  })
  await wait()
  expect('shiftTabWrapsToLast', activeLabel() === 'Three')
  key(input, 'Tab')
  await wait()
  expect('tabWrapsToFirst', activeLabel() === 'One')
  const ringStyle = win.getComputedStyle(host.querySelector('.gds-command-search'))
  const ring = ringStyle.outlineWidth + ' ' + ringStyle.outlineStyle + ' ' + ringStyle.outlineOffset + ' ' + ringStyle.boxShadow

  out.ring = ring
  expect('focusRing', ringStyle.outlineWidth === '2px' && ringStyle.outlineOffset === '-2px' && ringStyle.boxShadow.indexOf('inset') !== -1)
  outside.focus()
  await wait()
  expect('noRingWithoutFocus', win.getComputedStyle(host.querySelector('.gds-command-search')).outlineStyle === 'none')
  root.unmount()
  host.remove()
  outside.remove()

  return out
}

window.__tests['sidebarReveal'] = async function () {
  const win = frame('Sidebar')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement
  const out = {}

  function expect(name, ok) {
    out[name] = !!ok

    if (!ok) {
      throw new Error('sidebarReveal: ' + name)
    }
  }

  function wait() {
    return new Promise((resolve) => {
      setTimeout(resolve, 60)
    })
  }

  function sections(active, count) {
    const items = []

    for (let i = 0; i < count; i++) {
      items.push({
        label: 'Item ' + i,
        active: i === active
      })
    }

    return [{ items }]
  }

  const host = doc.createElement('div')

  host.style.cssText = 'height:200px;display:flex'
  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)

  function show(active, count) {
    root.render(h(G.Sidebar, {
      label: 'Reveal',
      sections: sections(active, count === undefined ? 40 : count)
    }))
  }

  function isShown() {
    const body = host.querySelector('.gds-sidebar-body')
    const item = host.querySelector('[aria-current="page"]')
    const area = body.getBoundingClientRect()
    const box = item.getBoundingClientRect()

    return box.top >= area.top - 0.5 && box.bottom <= area.bottom + 0.5
  }

  show(35)
  await wait()
  const body = host.querySelector('.gds-sidebar-body')

  expect('scrollsOnFirstRender', body.scrollTop > 0 && isShown())
  show(2)
  await wait()
  expect('followsAnActiveChange', isShown())
  const top = body.scrollTop

  show(3)
  await wait()
  expect('visibleItemDoesNotScroll', body.scrollTop === top)
  body.scrollTop = 0
  show(30, 39)
  await wait()
  expect('revealsWhenTheListChanges', isShown())
  root.unmount()
  host.remove()

  return out
}

window.__tests['commandModal'] = async function () {
  const win = frame('Command')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement
  const out = {}
  const picked = []
  const ref = { current: null }

  function expect(name, ok) {
    out[name] = !!ok

    if (!ok) {
      throw new Error('commandModal: ' + name)
    }
  }

  function wait() {
    return new Promise((resolve) => {
      setTimeout(resolve, 100)
    })
  }

  function modal() {
    return doc.querySelector('#cmd-app [role=dialog]')
  }

  function press(key) {
    doc.activeElement.dispatchEvent(new win.KeyboardEvent('keydown', { key: key, bubbles: true, cancelable: true }))
  }

  const outside = doc.createElement('button')
  const host = doc.createElement('div')

  host.id = 'cmd-app'
  doc.body.append(outside, host)
  const root = win.ReactDOM.createRoot(host)

  root.render(h(G.Dialog, { defaultOpen: true, label: 'Around' },
    h(G.Dialog.Content, null,
      h(G.Command, {
        ref: ref,
        label: 'Palette',
        groups: [{ items: [{ label: 'Open file' }] }],
        onSelect: function (item) {
          picked.push(item.label)
        }
      },
        h(G.Command.Trigger, null, h('button', { id: 'cmd-trg', type: 'button' }, 'Open')),
        h(G.Command.Empty, null, 'Nothing here')
      )
    )
  ))
  await wait()

  function palette() {
    return doc.querySelector('#cmd-app .gds-command-dialog')
  }

  const trigger = doc.getElementById('cmd-trg')

  expect('startsClosed', !palette())
  expect('triggerHasPopup', trigger.getAttribute('aria-haspopup') === 'dialog')
  trigger.focus()
  trigger.click()
  await wait()
  expect('triggerOpens', palette() && palette().getAttribute('aria-label') === 'Palette')
  expect('focusInSearch', doc.activeElement === palette().querySelector('input'))
  expect('pageIsInert', outside.inert && trigger.inert)
  press('Escape')
  await wait()
  expect('escCloses', !palette())
  expect('escKeepsTheDialogAround', modal())
  expect('inertReleased', !trigger.inert)
  expect('focusBack', doc.activeElement === trigger)
  ref.current.open()
  await wait()
  expect('refOpens', palette())
  press('Enter')
  await wait()
  expect('choiceRuns', picked.join() === 'Open file')
  expect('choiceCloses', !palette())
  ref.current.open()
  await wait()
  palette().parentNode.dispatchEvent(new win.PointerEvent('pointerdown', { bubbles: true }))
  await wait()
  expect('pressOutsideCloses', !palette())
  root.unmount()
  outside.remove()
  host.remove()
  expect('noCommandDialog', G.CommandDialog === undefined)

  return out
}

window.__tests['navLinks'] = async function () {
  const out = {}
  const failed = []

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  function is(name, got, want) {
    out[name] = got

    if (JSON.stringify(got) !== JSON.stringify(want)) {
      failed.push(name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want))
    }
  }

  function click(win, el, extra) {
    el.dispatchEvent(new win.MouseEvent('click', Object.assign({
      bubbles: true,
      cancelable: true,
      button: 0
    }, extra)))
  }

  try {
    const win = frame('Sidebar')
    const G = win.Grid
    const h = win.React.createElement
    const clicks = []
    const changes = []
    let routed = 0

    function AppLink(props) {
      return h('a', Object.assign({ 'data-router': true }, props, {
        onClick: (event) => {
          if (props.onClick) {
            props.onClick(event)
          }

          if (!event.metaKey && !event.ctrlKey) {
            routed++
          }

          event.preventDefault()
        }
      }))
    }

    function onClick(event) {
      clicks.push([event.type, event.metaKey])
    }

    const box = win.document.createElement('div')

    win.document.body.appendChild(box)
    win.ReactDOM.createRoot(box).render(
      h(G.GridProvider, { linkComponent: AppLink },
        h(G.Sidebar, {
          label: 'Routed',
          defaultCollapsed: true,
          showCollapseToggle: true,
          onCollapsedChange: (next) => changes.push(next),
          sections: [{
            label: 'Main section',
            items: [
              { label: 'Home', href: '/home', icon: h('b', null, 'H'), onClick },
              { label: 'Inbox', badge: 3, onClick }
            ]
          }]
        }),
        h(G.TabBar, {
          label: 'Tabs',
          fixed: false,
          items: [
            { value: 'a', label: 'One', icon: 'home', href: '/a' },
            { value: 'b', label: 'Two', icon: h('b', null, 'T'), href: '/b', onClick }
          ]
        }),
        h(G.Breadcrumb, { items: [{ label: 'Root', href: '/', icon: 'home' }, { label: 'Here' }] }),
        h(G.List, { label: 'Rows', items: [{ title: 'Row', href: '/row' }] })
      )
    )
    await wait()

    const nav = box.querySelector('.gds-sidebar')
    const home = nav.querySelector('a.gds-side-item')
    const iconLeft = () => nav.querySelector('a.gds-side-item .gds-icon-node').getBoundingClientRect().left
    const railIconLeft = iconLeft()

    is('routed', box.querySelectorAll('a[data-router]').length, 5)
    is('collapsed', nav.classList.contains('is-collapsed'), true)
    is('name', home.querySelector('.gds-sr').textContent, 'Home')
    is('nodeIcon', home.querySelector('.gds-icon-node').getAttribute('aria-hidden'), 'true')
    is('badge', nav.querySelector('.gds-side-badge').textContent, '3')
    is('width', nav.offsetWidth < 80, true)
    home.focus()
    await wait(600)
    is('tooltip', win.document.querySelector('.gds-tip').textContent, 'Home')
    is('tooltipRight', win.document.querySelector('.gds-tip').classList.contains('is-right'), true)
    home.blur()
    click(win, home, { metaKey: true })
    click(win, home)
    is('events', clicks, [['click', true], ['click', false]])
    is('routerClicks', routed, 1)

    const tabs = box.querySelectorAll('.gds-mob-tab')

    click(win, tabs[1], { metaKey: true })
    await wait()
    is('newTabKeepsSelection', tabs[1].getAttribute('aria-current'), null)
    click(win, tabs[1])
    await wait()
    is('clickSelects', tabs[1].getAttribute('aria-current'), 'page')

    const toggle = nav.querySelector('.gds-sidebar-toggle button')

    is('toggleName', toggle.textContent.includes('Expand sidebar'), true)
    toggle.focus()
    click(win, toggle)
    await wait()
    is('expanded', nav.classList.contains('is-collapsed') ? 'collapsed' : 'open', 'open')
    is('iconStays', iconLeft(), railIconLeft)
    is('changes', changes, [false])
    is('focusKept', win.document.activeElement === nav.querySelector('.gds-sidebar-toggle button'), true)
    is('labelShown', nav.querySelector('a.gds-side-item .gds-menu-text').textContent, 'Home')
  } catch (error) {
    failed.push(String(error && error.stack))
  }

  out.failed = failed

  return out
}
