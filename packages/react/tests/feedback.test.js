window.__tests = window.__tests || {}
window.__expectFalse = window.__expectFalse || {}

window.__expectFalse['notify'] = [
  'allRead.badge',
  'narrow.popover'
]

window.__tests['notify'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  const out = {}
  const win = frame('NotificationCenter')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement

  function key(el, k) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true
    }))
  }

  const now = new Date(2026, 11, 5, 14, 0)

  function seed() {
    return [
      {
        id: 'a',
        title: 'Pedido enviado',
        body: 'Chega quinta',
        time: new Date(2026, 11, 5, 13, 50),
        icon: 'local_shipping'
      },
      {
        id: 'b',
        title: 'Pagamento recusado',
        body: 'Cartão recusado',
        time: new Date(2026, 11, 5, 11, 0),
        icon: 'error',
        tone: 'danger'
      },
      {
        id: 'c',
        title: 'Novo comentário',
        body: 'Podemos antecipar?',
        time: new Date(2026, 11, 4, 18, 0),
        icon: 'chat_bubble'
      },
      {
        id: 'e',
        title: 'Relatório pronto',
        body: 'Disponível',
        time: new Date(2026, 10, 20, 9, 0),
        icon: 'description',
        read: true
      }
    ]
  }

  const host = doc.createElement('div')

  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)
  const opened = []
  const extra = []

  function App(props) {
    const s = win.React.useState(seed().concat(extra))
    const items = s[0]
    const set = s[1]

    win.__push = function (it) {
      set((a) => [it].concat(a))
    }

    function mark(fn) {
      set((a) => a.map(fn))
    }

    return h(
      G.GridProvider,
      {
        locale: 'pt-BR',
        strings: G.strings.ptBR
      },
      h(G.NotificationCenter, {
        items: items,
        now: now,
        onSelect(it) {
          opened.push(it.id)
        },
        defaultOpen: props.defaultOpen,
        onRead(id) {
          mark((x) => x.id === id
            ? Object.assign({}, x, {
              read: true
            })
            : x)
        },
        onUnread(id) {
          mark((x) => x.id === id
            ? Object.assign({}, x, {
              read: false
            })
            : x)
        },
        onReadAll() {
          mark((x) => Object.assign({}, x, {
            read: true
          }))
        }
      })
    )
  }

  function q(s) {
    return host.querySelector(s)
  }

  function qa(s) {
    return Array.prototype.slice.call(host.querySelectorAll(s))
  }

  root.render(h(App))
  await wait(100)

  const bell = q('.gds-nc-bell')

  out.badge = bell.querySelector('.gds-nc-badge').textContent
  out.bellLabel = bell.getAttribute('aria-label')
  out.closedAtStart = !q('.gds-nc')

  bell.focus()
  bell.click()
  await wait(100)
  out.popover = !!q('.gds-popover[role=dialog] .gds-nc')
  out.expanded = bell.getAttribute('aria-expanded')
  out.header = q('.gds-nc-count').textContent
  out.groups = qa('.gds-nc-day').map((e) => e.textContent)
  out.times = qa('.gds-nc-time').map((e) => e.textContent)
  out.unreadMarkers = qa('.gds-nc-dot').length
  out.focusOnFirst = doc.activeElement &&
    doc.activeElement.classList.contains('gds-nc-main') &&
    doc.activeElement.textContent.indexOf('Pedido enviado') >= 0

  key(doc.activeElement, 'ArrowDown')
  await wait()
  const second = doc.activeElement.textContent.indexOf('Pagamento') >= 0

  key(doc.activeElement, 'ArrowDown')
  key(doc.activeElement, 'ArrowDown')
  await wait()
  const last = doc.activeElement.textContent.indexOf('Relatório') >= 0

  key(doc.activeElement, 'ArrowDown')
  await wait()
  const stay = doc.activeElement.textContent.indexOf('Relatório') >= 0

  key(doc.activeElement, 'Home')
  await wait()
  const home = doc.activeElement.textContent.indexOf('Pedido enviado') >= 0

  key(doc.activeElement, 'End')
  await wait()
  const end = doc.activeElement.textContent.indexOf('Relatório') >= 0

  key(doc.activeElement, 'ArrowUp')
  await wait()
  const up = doc.activeElement.textContent.indexOf('Novo comentário') >= 0

  key(doc.activeElement, 'ArrowRight')
  await wait()
  const right = doc.activeElement.classList.contains('gds-nc-toggle')

  key(doc.activeElement, 'ArrowLeft')
  await wait()
  const left = doc.activeElement.classList.contains('gds-nc-main')

  out.keyboard = {
    second: second,
    last: last,
    stay: stay,
    home: home,
    end: end,
    up: up,
    right: right,
    left: left
  }
  out.tabStops = qa('.gds-nc-main[tabindex="0"]').length

  qa('.gds-nc-main')[1].focus()
  qa('.gds-nc-main')[1].click()
  await wait(100)
  out.enterOpened = opened.slice()
  out.closedByOpen = !q('.gds-nc')
  out.focusAfterOpen = doc.activeElement === bell

  bell.click()
  await wait(100)
  qa('.gds-nc-toggle')[0].click()
  await wait(100)
  out.afterOne = {
    count: q('.gds-nc-count').textContent,
    badge: bell.querySelector('.gds-nc-badge').textContent,
    markers: qa('.gds-nc-dot').length,
    toggleLabel: qa('.gds-nc-toggle')[0].getAttribute('aria-label')
  }
  out.focusKeptOnToggle = doc.activeElement.classList.contains('gds-nc-toggle')
  qa('.gds-nc-toggle')[0].click()
  await wait(100)
  out.undo = q('.gds-nc-count').textContent

  qa('.gds-seg-item')[1].click()
  await wait()
  out.unreadFilter = qa('.gds-nc-name').map((e) => e.textContent)
  qa('.gds-nc-toggle')[0].click()
  await wait(100)
  out.afterReadInFilter = qa('.gds-nc-name').length
  out.focusAfterRemoval = doc.activeElement && doc.activeElement.classList.contains('gds-nc-main')

  q('.gds-nc-all').click()
  await wait(100)
  out.allRead = {
    count: q('.gds-nc-count').textContent,
    markers: qa('.gds-nc-dot').length,
    badge: !!bell.querySelector('.gds-nc-badge'),
    disabled: q('.gds-nc-all').disabled,
    empty: !!q('.gds-empty-title') && q('.gds-empty-title').textContent,
    label: bell.getAttribute('aria-label')
  }
  qa('.gds-seg-item')[0].click()
  await wait()
  out.filterAllBack = qa('.gds-nc-name').length

  const inner = q('.gds-nc-main')

  inner.focus()
  key(inner, 'Escape')
  await wait(100)
  out.escapeClosed = !q('.gds-nc')
  out.escapeFocus = doc.activeElement === bell

  bell.click()
  await wait(100)
  win.__push({
    id: 'n1',
    title: 'Convite aceito',
    time: new Date(2026, 11, 5, 13, 59),
    icon: 'group'
  })
  await wait(100)
  out.live = q('.gds-nc-wrap [role=status]').textContent
  out.liveItems = qa('.gds-nc-name').length
  bell.click()
  await wait(100)
  out.liveCleared = q('.gds-nc-wrap [role=status]').textContent === ''

  const frameEl = doc.defaultView.frameElement
  const old = frameEl.style.width

  frameEl.style.width = '420px'
  await wait(300)
  bell.click()
  await wait(300)
  out.narrow = {
    sheet: !!q('.gds-sheet .gds-nc') || !!q('.gds-mob-sheet .gds-nc'),
    popover: !!q('.gds-popover'),
    mobile: !!q('.gds-mob-sheet')
  }
  const sheet = q('.gds-sheet, .gds-mob-sheet')

  out.narrowBell = !!sheet

  if (sheet) {
    key(sheet, 'Escape')
  }

  await wait(100)
  out.narrowClosed = !q('.gds-nc')
  out.narrowFocus = doc.activeElement === bell
  frameEl.style.width = old
  await wait(100)

  root.unmount()
  host.remove()

  return out
}

window.__tests['toast-close'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  const win = frame('Toast')
  const doc = win.document
  const G = win.Grid
  const out = {}
  const calls = {
    api: 0,
    timeout: 0,
    user: 0,
    pushed: 0
  }

  function titles() {
    return Array.prototype.map.call(doc.querySelectorAll('.gds-toast-title'), (n) => n.textContent)
  }

  await wait(100)

  const a = G.Toast.show({
    title: 'api',
    duration: Infinity,
    onClose() {
      calls.api++
    }
  })

  await wait()
  out.returnsId = typeof a === 'number' && titles().indexOf('api') >= 0
  out.hasClose = typeof G.Toast.close === 'function'
  G.Toast.close(a)
  await wait()
  out.apiClosed = titles().indexOf('api') < 0 && calls.api === 1
  G.Toast.close(a)
  G.Toast.close(99999)
  await wait()
  out.secondCloseNoop = calls.api === 1

  G.Toast.show({
    title: 'timeout',
    duration: 80,
    onClose() {
      calls.timeout++
    }
  })
  await wait(200)
  out.timeoutClosed = titles().indexOf('timeout') < 0 && calls.timeout === 1

  G.Toast.show({
    title: 'user',
    duration: Infinity,
    onClose() {
      calls.user++
    }
  })
  await wait()
  const box =
    Array.prototype.filter.call(doc.querySelectorAll('.gds-toast'), (n) => n.textContent.indexOf('user') >= 0)[0]

  box.querySelector('button[aria-label]:last-child').click()
  await wait()
  out.userClosed = titles().indexOf('user') < 0 && calls.user === 1

  const first = G.Toast.show({
    title: 'first',
    duration: Infinity,
    onClose() {
      calls.pushed++
    }
  })

  G.Toast.show({
    title: 'p2',
    duration: Infinity
  })
  G.Toast.show({
    title: 'p3',
    duration: Infinity
  })
  G.Toast.show({
    title: 'p4',
    duration: Infinity
  })
  await wait()
  out.pushedOut = titles().indexOf('first') < 0 && calls.pushed === 1
  out.maxThree = doc.querySelectorAll('.gds-toast').length === 3
  G.Toast.close(first)
  await wait()
  out.pushedOnce = calls.pushed === 1

  return out
}

window.__tests['progressRange'] = async function () {
  const win = frame('Progress')
  const h = win.React.createElement
  const host = win.document.createElement('div')
  const root = win.ReactDOM.createRoot(host)

  win.document.body.appendChild(host)

  async function now(value) {
    root.render(h(win.Grid.Progress, { label: 'Quota', value }))
    await new Promise((resolve) => {
      setTimeout(resolve, 60)
    })

    return host.querySelector('[role=progressbar]').getAttribute('aria-valuenow')
  }

  const out = {
    above: await now(140) === '100',
    below: await now(-5) === '0',
    inside: await now(64) === '64',
    unknown: await now(undefined) === null
  }

  root.unmount()
  host.remove()

  return out
}
