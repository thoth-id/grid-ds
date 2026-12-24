window.__tests = window.__tests || {}

window.__tests['all'] = async function () {
  const win = frame('GridProvider')
  const doc = win.document
  const G = win.Grid
  const out = {}

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  const en = G.strings.en
  const pt = G.strings.ptBR
  const ek = Object.keys(en).sort()
  const pk = Object.keys(pt).sort()

  out.keys = ek.length
  out.sameKeys = ek.join() === pk.join()
  out.missingInPt = ek.filter((k) => !(k in pt))
  out.missingInEn = pk.filter((k) => !(k in en))
  out.empty = ek.filter((k) => !en[k] || !pt[k])

  function holes(s) {
    return (s.match(/\{\w+\}/g) || []).sort().join()
  }

  out.placeholderMismatch = ek.filter((k) => holes(en[k]) !== holes(pt[k]))
  out.orphanOne = ek.filter((k) => /\.one$/.test(k) && !(k.slice(0, -4) in en))
  out.untranslated = ek.filter((k) => en[k] === pt[k] && /[a-z]{4,}/.test(en[k]))
  out.fmt = G.fmt('{n} of {total}, {x}', {
    n: 2,
    total: 5
  })

  const cols = doc.querySelectorAll('.col')
  const enCol = cols[0]
  const ptCol = cols[1]

  out.enPlaceholder = enCol.querySelector('.gds-placeholder').textContent
  out.ptPlaceholder = ptCol.querySelector('.gds-placeholder').textContent
  out.ptDate = ptCol.querySelectorAll('.gds-value')[0].textContent
  out.ptDrop = ptCol.querySelector('.gds-drop-text').textContent
  out.ptNoFile = ptCol.querySelector('.gds-file-btn-name').textContent
  out.ptEmpty = ptCol.querySelector('.gds-empty').textContent
  out.ptCount = ptCol.querySelector('.gds-table-count').textContent
  out.ptPagination = ptCol.querySelector('nav.gds-pagination').getAttribute('aria-label')
  out.ptPrev = ptCol.querySelector('nav.gds-pagination button').getAttribute('aria-label')

  for (const [i, c] of [enCol, ptCol].entries()) {
    c.querySelectorAll('tbody .gds-check-input')[0].click()
  }
  await wait()
  out.enOne = enCol.querySelector('.gds-table-count').textContent
  out.ptOne = ptCol.querySelector('.gds-table-count').textContent

  const host = doc.createElement('div')

  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)
  const h = win.React.createElement

  root.render(h(
    G.GridProvider,
    {
      strings: Object.assign({}, pt, {
        'dialog.close': 'Sair'
      }),
      locale: 'pt-BR'
    },
    h(
      G.Dialog,
      {
        open: true,
        onClose() { }
      },
      h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Teste')),
      h(G.Dialog.Content, null, 'x')
    ),
    h(G.Spinner, null),
    h(G.Pagination, {
      pageCount: 3,
      previousLabel: 'Voltar'
    })
  ))
  await wait(100)
  out.overrideClose = doc.querySelector('.gds-dialog-x').getAttribute('aria-label')
  out.spinner = doc.querySelector('.gds-spinner[role=status]').getAttribute('aria-label')
  out.propWins = doc.querySelectorAll('nav.gds-pagination')[2]
    ? doc.querySelectorAll('nav.gds-pagination')[2].querySelector('button').getAttribute('aria-label')
    : doc.querySelector('nav[aria-label="Paginação"] button[aria-label="Voltar"]') ? 'Voltar' : 'missing'
  root.unmount()
  host.remove()

  return out
}

window.__tests['templates'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms)
    })
  }

  const out = {}

  function click(el) {
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((t) => {
      el.dispatchEvent(new MouseEvent(t, {
        bubbles: true
      }))
    })
  }

  function setVal(win, el, v) {
    const proto = el.tagName === 'SELECT' ? win.HTMLSelectElement.prototype : win.HTMLInputElement.prototype

    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v)
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', {
      bubbles: true
    }))
  }

  const lw = frame('TemplateLogin')
  const ld = lw.document

  out.loginAlert = !!ld.querySelector('.gds-alert')
  setVal(lw, ld.querySelector('input[type=email]'), '')
  click(ld.querySelector('button[type=submit]'))
  await wait(900)
  out.loginEmailError = (ld.querySelector('.gds-error') || {}).textContent

  const tw = frame('TemplateTablePage')
  const td = tw.document

  out.rows = td.querySelectorAll('tbody tr').length
  click(td.querySelectorAll('tbody .gds-check-input')[0])
  click(td.querySelectorAll('tbody .gds-check-input')[1])
  await wait(50)
  out.bulk = (td.querySelector('[aria-label="Bulk actions"]') || {}).textContent
  setVal(tw, td.querySelector('input[type=search]'), 'marina')
  await wait(50)
  out.filtered = td.querySelectorAll('tbody tr').length
  setVal(tw, td.querySelector('input[type=search]'), 'zzz')
  await wait(50)
  out.empty = !!td.querySelector('.gds-empty-state')
  setVal(tw, td.querySelector('input[type=search]'), '')
  click(td.querySelector('.gds-pagination button[aria-current]').nextSibling)
  await wait(50)
  out.page2 = td.querySelector('.gds-pagination [aria-current=page]').textContent
  click(td.querySelector('[role=switch]'))
  await wait(50)
  out.toggleEmpty = !!td.querySelector('.gds-empty-state')

  const sw = frame('TemplateSettings')
  const sd = sw.document

  click(sd.querySelector('[role=switch]'))
  await wait(50)
  out.switchOff = sd.querySelector('[role=switch]').getAttribute('aria-checked')
  click(Array.prototype.find.call(sd.querySelectorAll('button'), (b) => b.textContent === 'Delete workspace'))
  await wait(80)
  out.dialog = !!sd.querySelector('[role=alertdialog]')
  sd.activeElement.dispatchEvent(new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true
  }))
  await wait(80)
  out.dialogClosed = !sd.querySelector('[role=alertdialog]')

  const lp = frame('TemplateLanding').document

  click(lp.querySelectorAll('.gds-acc-trigger')[1])
  await wait(50)
  out.faq = lp.querySelectorAll('.gds-acc-trigger[aria-expanded=true]').length
  out.plans = lp.querySelectorAll('.plan').length

  const ad = frame('AppShell').document

  out.shell = !!ad.querySelector('.gds-shell .gds-sidebar') && !!ad.querySelector('.gds-shell-content')
  out.header = !!frame('PageHeader').document.querySelector('.gds-pageheader-tabs [role=tab]')

  return out
}

window.__tests['appShellLayout'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  const win = frame('AppShell')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement
  const out = {}
  const fe = win.frameElement
  const width = fe.style.width
  const host = doc.createElement('div')
  let root = null

  doc.body.appendChild(host)

  function tree(withTabs, breakpoint, noAside) {
    return h(
      G.AppShell,
      {
        sections: [
          {
            items: [
              {
                label: 'Home',
                href: '#home',
                icon: 'home'
              }
            ]
          }
        ],
        breakpoint: breakpoint || 600,
        asideBreakpoint: 900,
        height: 300
      },
      h(G.AppShell.Content, null, h('p', null, 'Page')),
      !noAside &&
        h(
          G.AppShell.Aside,
          {
            label: 'Activity'
          },
          h('p', null, 'Side')
        ),
      withTabs &&
        h(G.AppShell.TabBar, null, h(G.TabBar, {
          fixed: true,
          items: [
            {
              value: 'a',
              label: 'A',
              icon: 'home'
            },
            {
              value: 'b',
              label: 'B',
              icon: 'user'
            }
          ],
          defaultValue: 'a'
        }))
    )
  }

  // The iframe is the viewport of matchMedia, and a fresh root reads it on mount, so no resize event is needed.
  async function mountAt(px, node) {
    if (root) {
      root.unmount()
    }

    fe.style.width = px + 'px'
    doc.documentElement.offsetWidth
    root = win.ReactDOM.createRoot(host)
    root.render(node)
    await wait(150)
  }

  function shell() {
    return host.querySelector('.gds-shell')
  }

  function box(sel) {
    return host.querySelector(sel).getBoundingClientRect()
  }

  await mountAt(1200, tree(true))
  const main = host.querySelector('main')
  const skip = shell().firstElementChild

  out.skipFirst = skip.tagName === 'A' &&
    skip.textContent === 'Skip to content' &&
    skip.getAttribute('href') === '#' + main.id
  out.skipHidden = skip.getBoundingClientRect().width <= 1
  skip.click()
  await wait()
  out.skipFocus = doc.activeElement === main && win.location.hash === ''
  skip.focus()
  out.skipShown = skip.getBoundingClientRect().width > 40
  out.wide = !shell().classList.contains('is-narrow') && !shell().classList.contains('is-stacked')
  out.aside = host.querySelector('aside').getAttribute('aria-label') === 'Activity'
  out.beside = box('aside').left >= box('main').right - 1 && Math.abs(box('aside').width - 320) < 2
  out.noTabs = getComputedStyle(host.querySelector('.gds-shell-tabs')).display === 'none' &&
    !!host.querySelector('.gds-sidebar')

  await mountAt(1200, h(G.AppShell, { sections: [], height: 300 },
    h(G.AppShell.Content, null,
      h('div', { style: { height: 5000 } }),
      h('span', { className: 'gds-sr' }, 'Hidden')
    )))
  out.hiddenTextStaysInside = doc.documentElement.scrollHeight < 5000

  await mountAt(800, tree(true))
  out.stacked = shell().classList.contains('is-stacked') && !shell().classList.contains('is-narrow')
  out.under = box('aside').top >= box('main').bottom - 1 &&
    Math.abs(box('aside').width - box('.gds-shell-body').width) < 2
  await mountAt(800, tree(true, 0, true))
  out.noAsideNotStacked = !shell().classList.contains('is-stacked') &&
    getComputedStyle(host.querySelector('main')).overflowY === 'auto'

  await mountAt(500, tree(true))
  const bar = host.querySelector('.gds-mob-tabbar')

  out.narrow = shell().classList.contains('is-narrow')
  out.tabs = !!bar &&
    getComputedStyle(bar).position === 'relative' &&
    Math.abs(bar.getBoundingClientRect().bottom - box('.gds-shell').bottom) < 2
  out.noMenu = getComputedStyle(host.querySelector('.gds-shell-menu')).display === 'none' &&
    getComputedStyle(host.querySelector('.gds-shell-side')).display === 'none'

  await mountAt(500, tree(false))
  const menu = host.querySelector('.gds-shell-menu')

  out.menu = !!menu && !host.querySelector('.gds-mob-tabbar') && getComputedStyle(menu).display !== 'none'
  menu.click()
  await wait(150)
  out.sheetOpen = !!doc.querySelector('[role=dialog]')
  const link = doc.querySelector('[role=dialog] a.gds-side-item')

  link.addEventListener('click', (event) => event.preventDefault())
  link.click()
  await wait(500)
  out.linkClosesTheMenu = !doc.querySelector('[role=dialog]')
  menu.click()
  await wait(150)
  root.render(tree(false, 300))
  await wait(500)
  out.sheetClosed = !doc.querySelector('[role=dialog]') && !shell().classList.contains('is-narrow')
  await mountAt(1200, h(G.AppShell, {
    sections: [],
    height: 300
  }))
  out.noSkipWithoutContent = !host.querySelector('.gds-shell-skip')

  root.unmount()
  host.remove()
  fe.style.width = width

  return out
}

window.__tests['appShellHeaderLine'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  const win = frame('AppShell')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement
  const out = {}
  const html = doc.documentElement
  const density = html.getAttribute('data-gds-density')
  const host = doc.createElement('div')
  const root = win.ReactDOM.createRoot(host)

  doc.body.appendChild(host)
  const densities = [['compact', 'compact'], ['default', null], ['comfortable', 'comfortable']]

  for (let i = 0; i < densities.length; i++) {
    for (let k = 0; k < 2; k++) {
      if (densities[i][1]) {
        html.setAttribute('data-gds-density', densities[i][1])
      } else {
        html.removeAttribute('data-gds-density')
      }

      root.render(h(
        G.AppShell,
        {
          sections: [
            {
              items: [
                {
                  label: 'Home',
                  icon: 'home'
                }
              ]
            }
          ],
          breadcrumb: [
            {
              label: 'Home'
            },
            {
              label: 'Page'
            }
          ],
          height: 300
        },
        h(G.AppShell.Header, null, 'Acme'),
        k === 0 &&
          h(G.AppShell.Search, null, h(G.InputSearch, {
            label: 'Search'
          })),
        h(G.AppShell.Content, null, h('p', null, 'Page'))
      ))
      await wait(150)
      const head = host.querySelector('.gds-sidebar-head').getBoundingClientRect()
      const bar = host.querySelector('.gds-shell-bar').getBoundingClientRect()

      out[densities[i][0] + (k === 0 ? 'Search' : 'NoSearch')] = {
        head: head.height,
        bar: bar.height,
        sameBottom: head.bottom === bar.bottom
      }
    }
  }

  if (density) {
    html.setAttribute('data-gds-density', density)
  } else {
    html.removeAttribute('data-gds-density')
  }

  root.unmount()
  host.remove()

  return out
}

window.__tests['accordion'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  const win = frame('Accordion')
  const doc = win.document
  const panels = doc.querySelectorAll('.gds-acc-panel')
  const out = {
    openFirst: panels[0].inert === false,
    closedRest: panels[1].inert === true && panels[2].inert === true
  }

  doc.querySelectorAll('.gds-acc-trigger')[1].click()
  await wait()
  out.toggled = panels[0].inert === true && panels[1].inert === false

  return out
}

window.__tests['hiddenAttr'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  const win = frame('Pad')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement
  const host = doc.createElement('div')

  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)

  root.render(h(
    'div',
    null,
    h('div', {
      className: 'gds-group gds-group--grid',
      hidden: true,
      id: 'a'
    }),
    h('div', {
      className: 'gds-acc-panel',
      hidden: true,
      id: 'b'
    }),
    h(
      G.Button,
      {
        hidden: true,
        id: 'c'
      },
      'x'
    ),
    h('form', {
      className: 'gds-form',
      hidden: true,
      id: 'd'
    })
  ))
  await wait()
  const out = {}

  for (const k of ['a', 'b', 'c', 'd']) {
    out[k] = win.getComputedStyle(host.querySelector('#' + k)).display
  }
  out.ok = ['a', 'b', 'c', 'd'].every((k) => out[k] === 'none')
  root.unmount()
  host.remove()

  return out
}

window.__tests['minSizes'] = async function () {
  const win = frame('InputCheckbox')
  const doc = win.document
  const out = {}

  for (const dens of ['compact', 'default', 'comfortable']) {
    if (dens === 'default') {
      doc.documentElement.removeAttribute('data-gds-density')
    } else {
      doc.documentElement.setAttribute('data-gds-density', dens)
    }

    const sw = doc.querySelector('.gds-switch')
    const k = doc.createElement('kbd')

    k.className = 'gds-kbd'
    k.textContent = 'K'
    doc.body.appendChild(k)
    const cs = win.getComputedStyle(sw, '::after')
    const hit = parseFloat(cs.height)

    out[dens] = {
      hit: hit,
      kbd: parseFloat(win.getComputedStyle(k).fontSize)
    }
    k.remove()
  }
  doc.documentElement.removeAttribute('data-gds-density')
  out.ok = ['compact', 'default', 'comfortable'].every((k) => out[k].hit >= 24 && out[k].kbd >= 12)

  return out
}

window.__tests['alertRole'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  const win = frame('Alert')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement
  const host = doc.createElement('div')

  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)

  root.render(h(
    'div',
    null,
    h(
      G.Alert,
      {
        tone: 'danger'
      },
      h(G.Alert.Title, null, 'A')
    ),
    h(
      G.Alert,
      {
        tone: 'neutral'
      },
      h(G.Alert.Title, null, 'B')
    ),
    h(
      G.Alert,
      {
        tone: 'danger',
        role: 'status'
      },
      h(G.Alert.Title, null, 'C')
    ),
    h(
      G.Alert,
      {
        tone: 'danger',
        role: null
      },
      h(G.Alert.Title, null, 'D')
    )
  ))
  await wait()
  const els = host.querySelectorAll('.gds-alert')
  const out = {
    roles: Array.prototype.map.call(els, (e) => e.getAttribute('role'))
  }

  out.ok = JSON.stringify(out.roles) === JSON.stringify(['alert', 'status', 'status', null])
  root.unmount()
  host.remove()

  return out
}

window.__tests['icon'] = async function () {
  const win = frame('GridProvider')
  const G = win.Grid
  const doc = win.document
  const out = {}
  const host = doc.createElement('div')

  doc.body.appendChild(host)
  win
    .ReactDOM.createRoot(host)
    .render(win.React.createElement(G.Icon, {
      name: 'caret',
      size: 20,
      className: 'x-icon'
    }))
  await new Promise((resolve) => {
    setTimeout(resolve, 100)
  })
  const el = host.querySelector('.gds-icon.x-icon')

  out.exported = typeof G.Icon === 'function'
  out.renders = !!el &&
    el.textContent === 'arrow_drop_down' &&
    el.style.fontSize === '20px' &&
    el.getAttribute('aria-hidden') === 'true'
  out.names = Array.isArray(G.iconNames) &&
    G.iconNames.indexOf('caret') >= 0 &&
    G.iconNames.indexOf('sports_esports') >= 0 &&
    G.iconNames.indexOf('add') >= 0
  out.unique = G.iconNames.length === new Set(G.iconNames).size

  return out
}

window.__tests['cardParts'] = async function () {
  const win = frame('Card')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement
  const out = {}

  function expect(name, ok) {
    out[name] = !!ok

    if (!ok) {
      throw new Error('cardParts: ' + name)
    }
  }

  const host = doc.createElement('div')

  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)

  root.render(h(
    G.Card,
    {
      headingLevel: 2
    },
    h(G.Card.Footer, null, 'foot'),
    h(G.Card.Content, null, 'body'),
    h(
      G.Card.Header,
      null,
      h(G.Card.Actions, null, h(
        'button',
        {
          id: 'card-act'
        },
        'Act'
      )),
      h(G.Card.Description, null, 'desc'),
      h(G.Card.Title, null, 'Title')
    )
  ))
  await new Promise((resolve) => {
    setTimeout(resolve, 100)
  })
  const card = host.querySelector('.gds-card')
  const tags = Array.prototype.map.call(card.children, (el) => el.className)

  expect('sectionsFollowWrittenOrder', tags.join() === 'gds-card-foot,gds-card-body,gds-card-head')
  const head = card.querySelector('.gds-card-head')

  expect(
    'titleAndDescriptionShareColumn',
    head.firstChild.querySelector('.gds-card-desc') && head.firstChild.querySelector('.gds-card-title')
  )
  expect('actionsAfterColumn', head.lastChild.id === 'card-act')
  expect('headingLevel', card.querySelector('h2.gds-card-title').textContent === 'Title')
  root.unmount()
  host.remove()

  return out
}

window.__tests['partsInFragments'] = async function () {
  const win = frame('Alert')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement
  const F = win.React.Fragment
  const out = {}

  function expect(name, ok) {
    out[name] = !!ok

    if (!ok) {
      throw new Error('partsInFragments: ' + name)
    }
  }

  const host = doc.createElement('div')

  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)
  const on = true

  root.render(h(
    'div',
    null,
    h(
      G.Alert,
      {
        tone: 'info'
      },
      on && h(F, null, h(G.Alert.Title, null, 'T'), h(G.Alert.Actions, null, h('button', null, 'Go'))),
      h(G.Alert.Content, null, 'Body')
    ),
    h(
      G.Banner,
      null,
      on && h(F, null, h(G.Banner.Title, null, 'T'), h(G.Banner.Actions, null, h('button', null, 'Go'))),
      h(G.Banner.Content, null, 'Body')
    ),
    h(
      G.PageHeader,
      null,
      on && h(F, null, h(G.PageHeader.Title, null, 'T'), h(G.PageHeader.Actions, null, h('button', null, 'Go'))),
      h(G.PageHeader.Description, null, 'Body')
    ),
    h(
      G.Card,
      null,
      h(
        G.Card.Header,
        null,
        on && h(F, null, h(G.Card.Title, null, 'T'), h(G.Card.Actions, null, h('button', null, 'Go'))),
        h(G.Card.Description, null, 'Body')
      )
    )
  ))
  await new Promise((resolve) => {
    setTimeout(resolve, 100)
  })
  const alert = host.querySelector('.gds-alert')
  const banner = host.querySelector('.gds-banner')
  const page = host.querySelector('.gds-pageheader-row')
  const head = host.querySelector('.gds-card-head')

  expect('alertActionsAtEnd', alert.lastChild.className === 'gds-alert-action')
  expect('alertTextInBody', alert.querySelector('.gds-alert-body').children.length === 2)
  expect(
    'bannerActionsAtEnd',
    banner.lastChild.className === 'gds-banner-action' && banner.querySelector('.gds-banner-text .gds-banner-title')
  )
  expect(
    'pageHeaderActionsAtEnd',
    page.lastChild.className === 'gds-pageheader-actions' && page.firstChild.children.length === 2
  )
  expect('cardActionsAtEnd', head.lastChild.tagName === 'BUTTON' && head.firstChild.children.length === 2)
  root.unmount()
  host.remove()

  return out
}
