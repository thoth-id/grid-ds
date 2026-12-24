window.__tests = window.__tests || {}
window.__expectFalse = window.__expectFalse || {}

window.__expectFalse['extras'] = [
  'composer.fnFilled',
  'composer.fnSent.disabled',
  'composer.noSend.textarea',
  'composer.nodeAction.default'
]
window.__expectFalse['chatthread'] = ['layout.emptyRendered']

window.__tests['extras'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  const r = {}

  function key(win, el, k, shift) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: k,
      shiftKey: !!shift,
      bubbles: true,
      cancelable: true
    }))
  }

  function type(win, ta, v) {
    Object.getOwnPropertyDescriptor(win.HTMLTextAreaElement.prototype, 'value').set.call(ta, v)
    ta.dispatchEvent(new win.Event('input', {
      bubbles: true
    }))
  }

  const wa = frame('Confirm')
  const da = wa.document

  function dlg() {
    return da.querySelector('[role=alertdialog]')
  }

  const btns = da.querySelectorAll('.row > button')

  r.ad = {
    role: dlg() && dlg().getAttribute('role'),
    modal: dlg() && dlg().getAttribute('aria-modal'),
    labelled: !!(dlg() && da.getElementById(dlg().getAttribute('aria-labelledby'))),
    described: !!(dlg() && da.getElementById(dlg().getAttribute('aria-describedby')))
  }
  r.ad.focusOnCancel = da.activeElement && da.activeElement.textContent
  r.ad.noClose = !dlg().querySelector('.gds-dialog-x')
  da
    .querySelector('.gds-overlay')
    .dispatchEvent(new wa.PointerEvent('pointerdown', {
      bubbles: true
    }))
  await wait()
  r.ad.openAfterScrim = !!dlg()
  key(wa, dlg(), 'Escape')
  await wait()
  r.ad.closedByEscape = !dlg()
  btns[0].focus()
  btns[0].click()
  await wait()
  r.ad.reopened = !!dlg()
  dlg().querySelector('.gds-btn--secondary').click()
  await wait()
  r.ad.closedByCancel = !dlg()
  r.ad.focusReturned = da.activeElement === btns[0]
  btns[0].click()
  await wait()
  let act = dlg().querySelector('.gds-btn--danger')

  act.click()
  await wait(100)
  r.ad.busy = {
    spinner: !!act.querySelector('.gds-spinner'),
    disabled: act.getAttribute('aria-disabled') === 'true',
    stillOpen: !!dlg()
  }
  key(wa, dlg(), 'Escape')
  await wait(20)
  r.ad.escapeIgnoredWhileBusy = !!dlg()
  await wait(450)
  r.ad.closedAfterResolve = !dlg()
  btns[1].click()
  await wait()
  dlg().querySelector('.gds-btn--danger').click()
  await wait(500)
  r.ad.rejected = {
    open: !!dlg(),
    error: (dlg().querySelector('.gds-confirm-error') || {}).textContent,
    role: dlg().querySelector('.gds-confirm-error') && dlg().querySelector('.gds-confirm-error').getAttribute('role'),
    focusOnCancel: da.activeElement.textContent,
    retryEnabled: !dlg().querySelector('.gds-btn--danger').disabled
  }

  const wh = frame('HoverCard')
  const dh = wh.document
  const t1 = dh.getElementById('hc1')
  const t2 = dh.getElementById('hc2')
  const box = t1.parentNode

  function card() {
    return dh.querySelectorAll('.gds-hovercard').length
  }

  key(wh, t2, 'Escape')
  await wait()

  const base = card()

  box.dispatchEvent(new wh.PointerEvent('pointerover', {
    bubbles: true,
    pointerType: 'mouse'
  }))
  await wait(400)
  r.hc = {
    beforeDelay: card() - base
  }
  await wait(350)
  r.hc.afterOpenDelay = card() - base
  r.hc.describedby = !!t1.getAttribute('aria-describedby')
  box.dispatchEvent(new wh.PointerEvent('pointerout', {
    bubbles: true,
    pointerType: 'mouse'
  }))
  await wait(150)
  box.dispatchEvent(new wh.PointerEvent('pointerover', {
    bubbles: true,
    pointerType: 'mouse'
  }))
  await wait(400)
  r.hc.stayedOpenWhenReentered = card() - base
  box.dispatchEvent(new wh.PointerEvent('pointerout', {
    bubbles: true,
    pointerType: 'mouse'
  }))
  await wait(150)
  r.hc.beforeCloseDelay = card() - base
  await wait(200)
  r.hc.afterCloseDelay = card() - base
  t1.focus()
  await wait(760)
  r.hc.openOnFocus = card() - base
  key(wh, t1, 'Escape')
  await wait()
  r.hc.escapeCloses = card() - base
  t1.blur()
  box.dispatchEvent(new wh.PointerEvent('pointerover', {
    bubbles: true,
    pointerType: 'touch'
  }))
  await wait(760)
  r.hc.touchIgnored = card() - base

  box.dispatchEvent(new wh.PointerEvent('pointerover', {
    bubbles: true,
    pointerType: 'mouse'
  }))
  await wait(760)
  r.hc.hoverOpensFirst = t1.getAttribute('aria-describedby') ? 1 : 0
  t2.focus()
  await wait(760)
  r.hc.onlyFocusedOpen = {
    first: t1.getAttribute('aria-describedby') ? 1 : 0,
    second: t2.getAttribute('aria-describedby') ? 1 : 0
  }

  if (r.hc.hoverOpensFirst !== 1 || r.hc.onlyFocusedOpen.first !== 0 || r.hc.onlyFocusedOpen.second !== 1) {
    throw new Error('hovercard: more than one card open, ' + JSON.stringify(r.hc))
  }
  t2.blur()
  box.dispatchEvent(new wh.PointerEvent('pointerout', {
    bubbles: true,
    pointerType: 'mouse'
  }))

  const ws = frame('Stat')
  const ds = ws.document
  const st = ds.querySelectorAll('.gds-stat')

  r.stat = {
    count: st.length,
    tones: Array
      .prototype.map.call(
        st,
        (s) => (s.querySelector('.gds-badge') || {}).className.replace('gds-badge gds-badge--', '')
      )
      .join(','),
    srDirection: st[0].querySelector('.gds-badge .gds-sr').textContent,
    valueFont: ws.getComputedStyle(st[0].querySelector('.gds-stat-value')).fontVariantNumeric +
      ' ' +
      ws.getComputedStyle(st[0].querySelector('.gds-stat-value')).fontWeight
  }

  const wt = frame('Timeline')
  const dt = wt.document
  const ol = dt.querySelectorAll('.gds-tl-list')
  const more = dt.querySelector('.gds-tl-more')

  r.tl = {
    before: ol[0].children.length,
    compactItems: ol[1].children.length,
    statusSr: ol[0].querySelector('.gds-sr').textContent
  }
  const ln = wt.getComputedStyle(ol[1].children[0], '::after')

  r.tl.line = ln.width + ' x ' + ln.height + ' ' + ln.backgroundColor
  more.click()
  await wait()
  r.tl.after = ol[0].children.length
  r.tl.expanded = more.getAttribute('aria-expanded')
  r.tl.label = more.textContent

  const wm = frame('ChatMessage')
  const dm = wm.document
  const am = dm.querySelector('.gds-chat-actions')
  const amb = am.querySelectorAll('button')

  amb[0].focus()
  r.chatActions = {
    buttons: amb.length,
    afterBubble: am.previousElementSibling.classList.contains('gds-chat-bubble'),
    focusable: dm.activeElement === amb[0],
    labels: Array.prototype.map.call(amb, (b) => b.getAttribute('aria-label')).join(',')
  }

  r.chatTimes = Array.prototype.map.call(dm.querySelectorAll('.gds-chat-time'), (x) => x.textContent)

  const wc = frame('ChatThread')
  const dc = wc.document
  const ta = dc.querySelector('.gds-chat-input')

  function count() {
    return dc.querySelectorAll('.gds-chat-msg').length
  }

  const send = dc.querySelector('.gds-chat-composer .gds-btn--primary')
  const c0 = count()

  r.chat = {
    initial: c0,
    sendDisabledEmpty: send.disabled,
    role: dc.querySelector('.gds-chat-list').getAttribute('role'),
    days: dc.querySelectorAll('.gds-chat-day').length,
    grouped: dc.querySelectorAll('.gds-chat-msg.is-grouped').length,
    ownRight: wc.getComputedStyle(dc.querySelector('.gds-chat-msg.is-own')).alignSelf
  }
  type(wc, ta, 'Olá')
  await wait()
  r.chat.sendEnabled = !send.disabled
  key(wc, ta, 'Enter', true)
  await wait()
  r.chat.shiftEnterSends = count() - c0
  type(wc, ta, 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj')
  await wait()
  const cs = wc.getComputedStyle(ta)

  r.chat.maxHeight = ta.offsetHeight +
    ' of max ' +
    (20 * 6 + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + 2)
  type(wc, ta, 'Pode ser às 14h')
  await wait()
  key(wc, ta, 'Enter')
  await wait(400)
  r.chat.enterSends = count() - c0
  r.chat.cleared = ta.value === ''
  r.chat.lastText = dc.querySelector('.gds-chat-list').lastElementChild.querySelector('.gds-chat-text').textContent
  r.chat.status = dc
    .querySelector('.gds-chat-list')
    .lastElementChild.querySelector('.gds-chat-state')
    .getAttribute('aria-label')

  const rl = dc.querySelector('.rich .gds-chat-list')

  r.chat.rich = {
    rows: rl.querySelectorAll('.gds-chat-msg').length,
    steps: rl.querySelectorAll('ol.steps li').length,
    days: rl.querySelectorAll('.gds-chat-day').length,
    status: dc.querySelector('.rich [role=status]').textContent
  }

  const wk = frame('ChatComposer')
  const dk = wk.document
  const tk = dk.querySelector('.gds-chat-input')

  r.composer = {
    grownTo: tk.offsetHeight,
    attach: !!dk.querySelector('[aria-label="Attach file"]')
  }
  key(wk, tk, 'Enter')
  await wait()
  r.composer.sentLine = dk.getElementById('sent').textContent
  const bars = dk.querySelectorAll('.gds-chat-composer')
  const fn = bars[1]
  const noSend = bars[2]
  const node = bars[3]
  const slots = fn.querySelectorAll('.gds-chat-slot')
  const kids = Array
    .prototype.map.call(
      fn.children,
      (c) => c.tagName === 'TEXTAREA' ? 'T' : c.classList.contains('gds-chat-slot') ? 'S' : 'B'
    )
    .join('')

  r.composer.slots = {
    order: kids,
    leading: !!slots[0].querySelector('[aria-label="Attach image"]'),
    trailing: !!slots[1].querySelector('[aria-label="Record audio"]')
  }
  const ft = fn.querySelector('textarea')
  act = function () {
    return fn.lastElementChild
  }

  r.composer.fnEmpty = {
    label: act().getAttribute('aria-label'),
    disabled: act().disabled
  }
  type(wk, ft, 'Oi')
  await wait()
  r.composer.fnFilled = act().disabled
  act().click()
  await wait()
  r.composer.fnSent = {
    cleared: ft.value === '',
    label: act().getAttribute('aria-label'),
    disabled: act().disabled
  }
  act().click()
  await wait()
  r.composer.refFocus = dk.activeElement === ft
  r.composer.afterStop = act().getAttribute('aria-label')
  const nt = noSend.querySelector('textarea')

  r.composer.noSend = {
    button: noSend.lastElementChild.disabled,
    textarea: nt.disabled,
    value: nt.value
  }
  key(wk, nt, 'Enter')
  await wait()
  r.composer.noSend.enterKeeps = nt.value === r.composer.noSend.value
  type(wk, nt, 'continuo digitando')
  await wait()
  r.composer.noSend.typed = nt.value
  r.composer.nodeAction = {
    text: node.lastElementChild.textContent,
    default: !!node.querySelector('[aria-label="Send"]')
  }

  const wb = frame('CodeBlock')
  const db = wb.document
  const cb = db.querySelectorAll('.gds-cb')
  let written = null

  Object.defineProperty(wb.navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText(x) {
        written = x

        return Promise.resolve()
      }
    }
  })
  const cbtn = cb[0].querySelector('.gds-btn')

  r.code = {
    before: cbtn.textContent,
    lines: cb[1].querySelectorAll('.gds-cb-line').length,
    scroll: cb[0].querySelector('.gds-cb-scroll').className.indexOf('gds-scroll') > -1,
    lineNumbers: cb[1].classList.contains('has-lines')
  }
  cbtn.click()
  await wait(100)
  r.code.after = cbtn.textContent
  r.code.copied = written && written.slice(0, 20)
  r.code.announced = cb[0].querySelector('[role=status]').textContent
  await wait(1450)
  r.code.reset = cbtn.textContent

  const wrapBlock = cb[2]
  const wrapScroll = wrapBlock.querySelector('.gds-cb-scroll')
  const wrapLine = wrapBlock.querySelector('.gds-cb-line')

  r.code.wrap = {
    whiteSpace: wb.getComputedStyle(wrapLine).whiteSpace,
    noOverflowX: wrapScroll.scrollWidth <= wrapScroll.clientWidth,
    lines: wrapBlock.querySelectorAll('.gds-cb-line').length,
    wrapped: wrapLine.getBoundingClientRect().height > parseFloat(wb.getComputedStyle(wrapLine).lineHeight) * 1.5,
    plainScrolls: cb[0].querySelector('.gds-cb-scroll').scrollWidth > cb[0].querySelector('.gds-cb-scroll').clientWidth
  }
  r.code.maxHeight = {
    capped: wrapScroll.getBoundingClientRect().height <= 96.5,
    scrollsY: wrapScroll.scrollHeight > wrapScroll.clientHeight,
    overflowY: wb.getComputedStyle(wrapScroll).overflowY,
    focusable: wrapScroll.tabIndex === 0 && wrapScroll.getAttribute('role') === 'region'
  }

  const wn = frame('Banner')
  const dn = wn.document
  const bn = dn.querySelectorAll('.gds-banner')

  r.banner = {
    count: bn.length,
    roles: Array.prototype.map.call(bn, (b) => b.getAttribute('role')).join(',')
  }
  bn[0].querySelector('[aria-label=Dismiss]').click()
  await wait()
  r.banner.afterDismiss = dn.querySelectorAll('.gds-banner').length

  return r
}

window.__tests['flow'] = async function () {
  const win = frame('FlowGraph')
  const doc = win.document

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  function node(id) {
    return doc.querySelector('[data-flow-node="' + id + '"]')
  }

  function dimN() {
    return doc.querySelectorAll('.gds-flow-node.is-dim').length
  }

  function dimE() {
    return doc.querySelectorAll('.gds-flow-edgeg.is-dim').length
  }

  function key(el, k) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: k,
      bubbles: true
    }))
  }

  const r = {}

  await wait(300)
  r.nodes = doc.querySelectorAll('.gds-flow-node').length
  r.edges = doc.querySelectorAll('.gds-flow-edgeg').length
  r.tabStops = doc.querySelectorAll('.gds-flow-node[tabindex="0"]').length
  const a = node('i-code').getBoundingClientRect()
  const b = node('c-sys').getBoundingClientRect()
  const p = doc.querySelector('.gds-flow-edgeg:nth-child(3) path').getAttribute('d').match(/^M([\d.]+),([\d.]+)/)
  const inner = doc.querySelector('.gds-flow-inner').getBoundingClientRect()

  r.edgeStartsAtRightEdge = Math.abs(+p[1] - (a.right - inner.left)) < 1.5
  node('i-code').click()
  await wait()
  r.pressed = node('i-code').getAttribute('aria-pressed')
  r.dimNodes = dimN()
  r.dimEdges = dimE()
  r.pathKept = ['c-sys', 'm-me', 'm-stream', 'o-spk', 'o-stream'].every(
    (id) => !node(id).classList.contains('is-dim')
  ) &&
    node('i-mic').classList.contains('is-dim')
  r.live = doc.querySelector('[role=status]').textContent
  key(node('i-code'), 'Escape')
  await wait()
  r.afterEscape = dimN() + '/' + dimE()
  node('c-mic').focus()
  await wait(20)
  key(node('c-mic'), 'ArrowDown')
  r.down = doc.activeElement.getAttribute('data-flow-node')
  key(doc.activeElement, 'ArrowUp')
  r.up = doc.activeElement.getAttribute('data-flow-node')
  key(doc.activeElement, 'ArrowRight')
  r.right = doc.activeElement.getAttribute('data-flow-node')
  key(doc.activeElement, 'ArrowLeft')
  r.left = doc.activeElement.getAttribute('data-flow-node')
  r.roving = doc.querySelectorAll('.gds-flow-node[tabindex="0"]').length +
    ':' +
    doc.querySelector('.gds-flow-node[tabindex="0"]').getAttribute('data-flow-node')
  doc.activeElement.click()
  await wait()
  r.selectedByKey = doc.querySelector('.gds-flow-node.is-on') &&
    doc.querySelector('.gds-flow-node.is-on').getAttribute('data-flow-node')
  doc.querySelector('.gds-flow-inner').click()
  await wait()
  r.afterEmptyClick = dimN() + '/' + doc.querySelectorAll('.gds-flow-node.is-on').length
  const video = Array.prototype.filter.call(doc.querySelectorAll('[role=radio]'), (x) => x.textContent === 'Video')[0]

  video.click()
  await wait(300)
  r.videoNodes = doc.querySelectorAll('.gds-flow-node').length
  r.videoEdges = doc.querySelectorAll('.gds-flow-edgeg').length
  const audio = Array.prototype.filter.call(doc.querySelectorAll('[role=radio]'), (x) => x.textContent === 'Audio')[0]

  audio.click()
  await wait(300)
  node('i-code').click()
  await wait()

  return r
}

window.__tests['kanban'] = async function () {
  const win = frame('Kanban')
  const doc = win.document

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  function titles() {
    return Array.prototype.map.call(
      doc.querySelectorAll('.gds-kanban-col'),
      (c) => Array.prototype.map.call(c.querySelectorAll('.gds-kanban-card'), (li) => li.textContent.slice(0, 12))
    )
  }

  function counts() {
    return Array.prototype.map.call(doc.querySelectorAll('.gds-kanban-head'), (x) => x.textContent.trim())
  }

  function card(i) {
    return doc.querySelectorAll('.gds-kanban-card')[i]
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

  function key(el, k) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true
    }))
  }

  const r = {}

  r.initial = counts()
  r.warn = !!doc.querySelector('.gds-kanban-head .gds-badge--warning')

  const el = card(0)
  const b = el.getBoundingClientRect()
  const x = b.left + 20
  const y = b.top + 20

  ptr('pointerdown', x, y, el)
  ptr('pointermove', x + 2, y + 2)
  await wait()
  r.belowThreshold = !doc.querySelector('.gds-sort-ghost')
  const col2 = doc.querySelectorAll('.gds-kanban-col')[2].getBoundingClientRect()

  ptr('pointermove', col2.left + 40, col2.top + 120)
  await wait()
  r.ghost = !!doc.querySelector('.gds-sort-ghost')
  r.placeholder = !!doc.querySelector('.gds-kanban-card.is-placeholder')
  ptr('pointerup', col2.left + 40, col2.top + 120)
  await wait(250)
  r.afterDrag = titles()
  r.live = doc.querySelector('[aria-live]').textContent

  const f = card(0)

  f.focus()
  key(f, ' ')
  await wait()
  r.lifted = !!doc.querySelector('.is-lifted')
  const cur = doc.querySelector('.is-lifted')

  key(cur, 'ArrowRight')
  await wait()
  key(doc.querySelector('.is-lifted'), 'ArrowDown')
  await wait()
  r.kbLive = doc.querySelector('[aria-live]').textContent
  r.focusKept = doc.activeElement === doc.querySelector('.is-lifted')
  key(doc.querySelector('.is-lifted'), ' ')
  await wait(250)
  r.afterKey = titles()

  const g = card(1)

  g.focus()
  key(g, ' ')
  await wait()
  key(doc.querySelector('.is-lifted'), 'ArrowLeft')
  await wait()
  key(doc.querySelector('.is-lifted'), 'Escape')
  await wait(250)
  r.afterEscape = titles()
  r.escFocus = doc.activeElement && doc.activeElement.classList.contains('gds-kanban-card')

  const last = card(0)

  last.focus()
  key(last, ' ')
  await wait()
  key(doc.querySelector('.is-lifted'), 'ArrowRight')
  await wait()
  key(doc.querySelector('.is-lifted'), ' ')
  await wait(250)
  r.afterEmpty = counts()
  r.emptyAreas = doc.querySelectorAll('.gds-kanban-empty').length

  function tptr(type, x, y, t) {
    (t || win).dispatchEvent(new win.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: 'touch',
      button: 0,
      clientX: x,
      clientY: y
    }))
  }

  const tc = card(0)
  const tb = tc.getBoundingClientRect()

  tptr('pointerdown', tb.left + 20, tb.top + 20, tc)
  tptr('pointermove', tb.left + 20, tb.top + 40)
  await wait(400)
  tptr('pointermove', tb.left + 20, tb.top + 60)
  await wait()
  r.touchSlipNoDrag = !doc.querySelector('.gds-sort-ghost') && !tc.classList.contains('is-armed')
  tptr('pointerup', tb.left + 20, tb.top + 60)
  tptr('pointerdown', tb.left + 20, tb.top + 20, tc)
  await wait(150)
  r.touchEarlyNotArmed = !tc.classList.contains('is-armed')
  await wait(250)
  r.touchArmed = tc.classList.contains('is-armed')
  tptr('pointermove', tb.left + 30, tb.top + 30)
  await wait()
  r.touchGhost = !!doc.querySelector('.gds-sort-ghost')
  tptr('pointerup', tb.left + 30, tb.top + 30)
  await wait(250)
  r.touchCleared = !doc.querySelector('.is-armed') && !doc.querySelector('.gds-sort-ghost')

  const btns = doc.querySelectorAll('.gds-kanban-foot button')

  btns[3].click()
  await wait()
  r.added = counts()

  return r
}

window.__tests['table'] = async function () {
  const win = frame('Table')
  const doc = win.document

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  const A = doc.getElementById('a')
  const r = {}

  function ptr(el, type, x) {
    el.dispatchEvent(new win.PointerEvent(type, {
      pointerId: 1,
      pointerType: 'mouse',
      button: 0,
      clientX: x,
      clientY: 5,
      bubbles: true,
      cancelable: true
    }))
  }

  function key(el, k, shift) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: k,
      shiftKey: !!shift,
      bubbles: true,
      cancelable: true
    }))
  }

  function setInput(el, v) {
    Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set.call(el, v)
    el.dispatchEvent(new win.Event('input', {
      bubbles: true
    }))
  }

  function bodyRows(root) {
    return root.querySelectorAll('tbody tr:not(.gds-table-spacer)')
  }

  function click(el) {
    el.dispatchEvent(new win.MouseEvent('click', {
      bubbles: true,
      cancelable: true
    }))
  }

  r.rows = bodyRows(A).length
  r.count = A.querySelector('.gds-table-count').textContent
  r.bulk = Array.prototype.map.call(A.querySelectorAll('.gds-table-toolbar .gds-btn'), (b) => b.textContent)
  setInput(A.querySelector('input[type=search]'), 'casa')
  await wait()
  r.searchRows = bodyRows(A).length
  setInput(A.querySelector('input[type=search]'), 'zzz')
  await wait()
  r.emptyText = A.querySelector('.gds-table-empty') && A.querySelector('.gds-table-empty').textContent
  setInput(A.querySelector('input[type=search]'), '')
  click(A.querySelector('.gds-toggle'))
  await wait()
  r.paidRows = bodyRows(A).length
  r.chipPressed = A.querySelector('.gds-toggle').getAttribute('aria-pressed')
  click(A.querySelector('.gds-toggle'))
  await wait()
  click(Array.prototype.find.call(A.querySelectorAll('.gds-table-toolbar .gds-btn'), (b) => b.textContent === 'Clear'))
  await wait()
  r.afterClear = A.querySelector('.gds-table-count').textContent || '(empty)'
  r.bulkGone = !Array.prototype.some.call(
    A.querySelectorAll('.gds-table-toolbar .gds-btn'),
    (b) => b.textContent === 'Export'
  )

  const th = A.querySelector('th[data-col=client]')
  const hd = th.querySelector('[role=separator]')

  r.separator = hd.getAttribute('aria-orientation') +
    ' ' +
    hd.getAttribute('aria-label') +
    ' touch=' +
    win.getComputedStyle(hd).touchAction
  const w0 = th.getBoundingClientRect().width
  const x0 = hd.getBoundingClientRect().left + 4

  ptr(hd, 'pointerdown', x0)
  ptr(hd, 'pointermove', x0 + 40)
  await wait()
  const w1 = th.getBoundingClientRect().width

  ptr(hd, 'pointerup', x0 + 40)
  r.dragDelta = Math.round(w1 - w0)
  const tableBox = A.querySelector('table').getBoundingClientRect().width
  let cells = 0

  Array.prototype.forEach.call(A.querySelectorAll('thead th'), (t) => {
    cells += t.getBoundingClientRect().width
  })
  r.tableMatchesCells = Math.abs(tableBox - cells) < 3
  ptr(hd, 'pointerdown', x0 + 40)
  ptr(hd, 'pointermove', x0 - 600)
  await wait()
  ptr(hd, 'pointerup', x0 - 600)
  r.minClamp = Math.round(th.getBoundingClientRect().width)
  hd.focus()
  key(hd, 'ArrowRight')
  await wait()
  r.afterArrow = Math.round(th.getBoundingClientRect().width) +
    ' now=' +
    hd.getAttribute('aria-valuenow') +
    ' min=' +
    hd.getAttribute('aria-valuemin')
  key(hd, 'ArrowRight', true)
  await wait()
  r.afterShiftArrow = Math.round(th.getBoundingClientRect().width)
  key(hd, 'Home')
  await wait()
  r.afterHome = Math.round(th.getBoundingClientRect().width)

  A.style.width = '300px'
  await wait(100)
  const th3 = A.querySelector('th[data-col=client]')
  const hd3 = th3.querySelector('[role=separator]')
  const sw0 = th3.getBoundingClientRect().width
  const sx = hd3.getBoundingClientRect().left + 4

  ptr(hd3, 'pointerdown', sx)
  ptr(hd3, 'pointermove', sx + 50)
  await wait()
  r.squeezedDelta = Math.round(th3.getBoundingClientRect().width - sw0) + ' from ' + Math.round(sw0)
  ptr(hd3, 'pointerup', sx + 50)
  A.style.width = ''
  await wait()

  const host = doc.createElement('div')

  doc.body.appendChild(host)
  const h = win.React.createElement
  const G = win.Grid
  const big = []
  let i
  const resized = []
  const sels = []

  for (i = 0; i < 10000; i++) {
    big.push({
      id: 'r' + i,
      name: 'Row ' + i,
      n: (i * 7919) % 10007
    })
  }

  const cols = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      minWidth: 60
    },
    {
      key: 'n',
      label: 'Value',
      numeric: true,
      sortable: true
    }
  ]
  const t0 = performance.now()

  win
    .ReactDOM.createRoot(host)
    .render(h(G.Table, {
      caption: 'Big',
      virtual: true,
      maxHeight: 240,
      selectable: true,
      rows: big,
      columns: cols,
      resizable: true,
      onColumnResize(k, v) {
        resized.push(k + ':' + v)
      },
      onSelectionChange(s) {
        sels.push(s.length)
      }
    }))
  await wait(200)
  r.renderMs = Math.round(performance.now() - t0 - 200)
  const wrap = host.querySelector('.gds-table-wrap')
  const tbl = host.querySelector('table')

  r.mounted = bodyRows(host).length
  r.rowcount = tbl.getAttribute('aria-rowcount')
  r.headerIndex = tbl.querySelector('thead tr').getAttribute('aria-rowindex')
  r.firstIndex = bodyRows(host)[0].getAttribute('aria-rowindex')
  r.tabStops = host.querySelectorAll('tbody tr[tabindex="0"]').length
  r.scrollClass = wrap.classList.contains('gds-scroll') + ' max=' + wrap.style.maxHeight
  const rh = bodyRows(host)[0].getBoundingClientRect().height

  r.rowHeight = rh
  r.rowEqualsDensity = Math.abs(
    rh - win.parseFloat(win.getComputedStyle(doc.documentElement).getPropertyValue('--gds-h') || 0)
  ) < 2 ||
    'measured'
  wrap.scrollTop = 5000 * rh
  wrap.dispatchEvent(new win.Event('scroll'))
  await wait(100)
  const idx = Array.prototype.map.call(bodyRows(host), (tr) => +tr.getAttribute('data-index'))

  r.afterScroll = {
    mounted: idx.length,
    from: idx[0],
    to: idx[idx.length - 1],
    ariaFirst: bodyRows(host)[0].getAttribute('aria-rowindex')
  }
  r.afterScroll.inWindow = idx[0] <= 5000 && idx[idx.length - 1] >= 5000 + 5
  const yBar = host.querySelector('.gds-table-bar.is-y')
  const yThumb = yBar && yBar.querySelector('.gds-table-thumb')

  r.bars = {
    startsBelowHeader: !!yBar &&
      yBar.style.top === Math.round(tbl.querySelector('thead').getBoundingClientRect().height) + 'px',
    thumbMoved: !!yThumb && yThumb.style.transform !== 'translateY(0px)',
    nativeHidden: win.getComputedStyle(wrap).scrollbarWidth
  }
  wrap.scrollTop = 0
  wrap.dispatchEvent(new win.Event('scroll'))
  await wait(100)
  const row0 = host.querySelector('tr[data-index="0"]')

  row0.focus()
  key(row0, 'ArrowDown')
  await wait(80)
  r.arrowDown = doc.activeElement.getAttribute('data-index')
  key(doc.activeElement, 'ArrowUp')
  await wait(80)
  r.arrowUp = doc.activeElement.getAttribute('data-index')
  key(doc.activeElement, 'PageDown')
  await wait(80)
  r.pageDown = doc.activeElement.getAttribute('data-index')
  key(doc.activeElement, 'End')
  await wait(100)
  const last = doc.activeElement

  r.end = last.getAttribute('data-index') + ' aria=' + last.getAttribute('aria-rowindex')
  const lb = last.getBoundingClientRect()
  const wb = wrap.getBoundingClientRect()

  r.endVisible = lb.bottom <= wb.bottom + 1 && lb.top >= wb.top
  r.tabStopAfterEnd = host.querySelectorAll('tbody tr[tabindex="0"]').length +
    ' on ' +
    (host.querySelector('tbody tr[tabindex="0"]') || doc.body).getAttribute('data-index')
  key(doc.activeElement, ' ')
  await wait(80)
  r.spaceSelected = sels.slice(-1)[0]
  r.checked = doc.activeElement.querySelector('input').checked
  key(doc.activeElement, 'Home')
  await wait(100)
  r.home = doc.activeElement.getAttribute('data-index') + ' scroll=' + Math.round(wrap.scrollTop)
  key(doc.activeElement, 'ArrowUp')
  r.homeEdge = doc.activeElement.getAttribute('data-index')

  const t1 = performance.now()

  click(host.querySelector('thead input[type=checkbox]'))
  await wait(100)
  r.selectAllMs = Math.round(performance.now() - t1 - 100)
  r.selectAll = sels.slice(-1)[0] + ' checked=' + host.querySelector('thead input').checked
  const t2 = performance.now()

  click(host.querySelectorAll('.gds-sort')[1])
  await wait(100)
  r.sortMs = Math.round(performance.now() - t2 - 100)
  r.sortedFirst = bodyRows(host)[0].textContent.slice(0, 20)
  r.sortAria = host.querySelectorAll('th')[2].getAttribute('aria-sort')
  const big2 = host.querySelector('th[data-col=name] [role=separator]')

  key(big2, 'ArrowLeft', true)
  await wait()
  r.resizeCb = resized.slice()
  r.errorsInPage = (win.__errors || []).slice()

  return r
}

window.__tests['prose'] = async function () {
  const win = frame('Prose')
  const doc = win.document

  function cs(el) {
    return win.getComputedStyle(el)
  }

  const roots = doc.querySelectorAll('.gds-prose')
  const md = roots[0]
  const sm = roots[1]
  const lg = roots[2]
  const r = {
    roots: roots.length,
    wrappers: md.parentElement.className === 'col'
  }

  r.sizes = [md.className, sm.className, lg.className]
  r.markers = {
    ul: cs(md.querySelector('ul')).listStyleType,
    ol: cs(md.querySelector('ol')).listStyleType,
    nested: cs(md.querySelector('ul ul')).listStyleType
  }
  const code = md.querySelector('li code')
  const preCode = lg.querySelector('pre code')
  const pre = lg.querySelector('pre')

  r.inlineCode = {
    mono: cs(code).fontFamily.indexOf('Plex Mono') > -1,
    border: cs(code).borderTopWidth
  }
  r.preCode = {
    border: cs(preCode).borderTopWidth,
    padding: cs(preCode).paddingTop,
    mono: cs(preCode).fontFamily.indexOf('Plex Mono') > -1
  }
  r.pre = {
    border: cs(pre).borderTopWidth,
    overflow: cs(pre).overflowX
  }
  r.link = cs(md.querySelector('a')).textDecorationLine
  r.codeBlockOwnLook = {
    border: cs(md.querySelector('.gds-cb')).borderTopWidth,
    preBorder: cs(md.querySelector('.gds-cb-pre')).borderTopWidth
  }
  r.quote = {
    border: cs(md.querySelector('blockquote')).borderLeftWidth,
    color: cs(md.querySelector('blockquote')).color !== cs(md.querySelector('p')).color
  }
  r.table = {
    collapse: cs(md.querySelector('table')).borderCollapse,
    cell: cs(md.querySelector('td')).borderTopWidth,
    head: cs(md.querySelector('th')).backgroundColor !== cs(md.querySelector('td')).backgroundColor
  }

  function gap(el) {
    return cs(el).marginTop
  }

  r.spacing = {
    first: gap(md.firstElementChild),
    md: gap(md.querySelectorAll('p')[0]),
    sm: gap(sm.querySelectorAll('ul')[0]),
    heading: gap(md.querySelector('h3'))
  }
  r.spacing.headingMore = parseFloat(r.spacing.heading) > parseFloat(r.spacing.md)
  r.fontSizes = [
    cs(sm.querySelector('p')).fontSize,
    cs(md.querySelector('p')).fontSize,
    cs(lg.querySelector('p')).fontSize
  ]
  r.gaps = [cs(sm.querySelector('ul')).marginTop, cs(lg.querySelectorAll('p')[1]).marginTop]
  r.differs = parseFloat(r.fontSizes[0]) < parseFloat(r.fontSizes[1]) &&
    parseFloat(r.fontSizes[1]) < parseFloat(r.fontSizes[2]) &&
    parseFloat(r.gaps[0]) < parseFloat(r.gaps[1])
  r.html = {
    styledLink: cs(lg.querySelector('a')).textDecorationLine,
    h3: cs(lg.querySelector('h3')).fontWeight,
    code: cs(lg.querySelector('p code')).borderTopWidth
  }

  return r
}

window.__tests['list'] = async function () {
  const win = frame('List')
  const doc = win.document
  const h = win.React.createElement
  const G = win.Grid
  const r = {}

  function wait(ms) {
    return new Promise((res) => {
      setTimeout(res, ms || 60)
    })
  }

  function expect(name, ok) {
    r[name] = !!ok

    if (!ok) {
      throw new Error('list: ' + name)
    }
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

  let m = mount(h(G.List, {
    label: 'T',
    wrap: true,
    items: [
      {
        title: 'A',
        description: 'long',
        icon: 'bolt',
        chevron: true,
        href: '#a',
        trailing: 'x'
      },
      {
        title: 'B',
        muted: true
      },
      {
        title: 'C',
        tone: 'danger',
        icon: 'delete',
        onClick() { }
      },
      {
        title: 'D',
        icon: 'bolt',
        leading: h('i', {
          className: 'own'
        })
      }
    ]
  }))

  await wait()
  const lis = m.host.querySelectorAll('li')

  expect('wrapClass', !!m.host.querySelector('.gds-listview--wrap'))
  expect('wrapDescription', win.getComputedStyle(lis[0].querySelector('.gds-li-desc')).whiteSpace === 'normal')
  expect('iconRenders', !!lis[0].querySelector('.gds-li-lead .gds-icon'))
  expect(
    'chevronAfterTrailing',
    lis[0].querySelector('.gds-li-trail + .gds-li-chevron .gds-icon').textContent === 'chevron_right'
  )
  expect('leadingWins', !!lis[3].querySelector('.own') && !lis[3].querySelector('.gds-icon'))
  expect('mutedClass', lis[1].classList.contains('gds-li--muted'))
  expect('dangerClass', lis[2].classList.contains('gds-li--danger'))
  expect(
    'dangerInk',
    win.getComputedStyle(lis[2].querySelector('.gds-li-title')).color === win.getComputedStyle(
      lis[2].querySelector('.gds-li-lead')
    ).color
  )
  m.unmount()

  m = mount(h(G.List, {
    label: 'Empty'
  }))
  expect('itemsOptional', m.host.querySelectorAll('li').length === 0)
  m.unmount()

  let rowClicks = 0
  let editClicks = 0

  m = mount(h(
    G.List,
    {
      label: 'Notes',
      items: [
        {
          title: 'First'
        }
      ]
    },
    h(
      G.List.Row,
      {
        title: 'Note',
        description: 'd',
        onClick() {
          rowClicks++
        }
      },
      h(G.List.Leading, null, h('i', {
        className: 'lead'
      })),
      h(G.List.Trailing, null, 'tr'),
      h(
        G.List.Actions,
        null,
        h(G.IconButton, {
          icon: 'edit',
          'aria-label': 'Edit',
          onClick() {
            editClicks++
          }
        }),
        h(G.IconButton, {
          icon: 'delete',
          'aria-label': 'Delete'
        })
      )
    )
  ))
  await wait()
  const items = m.host.querySelectorAll('li')

  expect('itemsFirst', items.length === 2 && items[0].textContent === 'First')
  const li = items[1]
  const rowBtn = li.querySelector('button.gds-li')
  const acts = li.querySelectorAll('.gds-li-actions button')

  expect(
    'partsRender',
    !!li.querySelector('.gds-li-lead .lead') && li.querySelector('.gds-li-trail').textContent === 'tr'
  )
  expect(
    'actionsSiblings',
    li.querySelector('.gds-li-actions').parentNode === li && !rowBtn.contains(acts[0]) && acts.length === 2
  )
  acts[0].click()
  await wait()
  expect('actionNoRowClick', editClicks === 1 && rowClicks === 0)
  rowBtn.click()
  expect('rowClick', rowClicks === 1)
  const tabbables = Array.prototype.filter.call(li.querySelectorAll('button, a'), (el) => el.tabIndex >= 0)

  expect('focusOrder', tabbables[0] === rowBtn && tabbables[1] === acts[0] && tabbables[2] === acts[1])
  acts[0].focus()
  expect('actionFocusable', doc.activeElement === acts[0])
  m.unmount()

  const warns = []
  const saved = win.console.warn

  win.__GRID_DEV = true
  win.console.warn = function (text) {
    warns.push(String(text))
  }
  m = mount(h(
    'div',
    null,
    h(G.List, null, h(
      G.List.Row,
      {
        title: 'x'
      },
      'loose text'
    )),
    h(G.List, null, 'loose in list')
  ))
  await wait(100)
  m.unmount()
  win.console.warn = saved
  delete win.__GRID_DEV
  expect('looseRowWarns', warns.some((t) => t.indexOf('List.Row only renders its parts') >= 0))
  expect('looseListWarns', warns.some((t) => t.indexOf('List only renders its parts') >= 0))
  r.errorsInPage = (win.__errors || []).slice()

  return r
}

window.__tests['chatthread'] = async function () {
  const win = frame('ChatThread')
  const doc = win.document
  const h = win.React.createElement
  const G = win.Grid
  const r = {}

  function wait(ms) {
    return new Promise((res) => {
      setTimeout(res, ms || 80)
    })
  }

  function scrolled() {
    box().dispatchEvent(new win.Event('scroll'))
  }

  const host = doc.createElement('div')

  host.style.cssText = 'width:400px'
  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)
  const base = Date.now()

  function msgs(n, own) {
    const list = []

    for (let i = 0; i < n; i++) {
      list.push({
        id: i + 1,
        author: 'Ana',
        own: own === i,
        time: new Date(base + i * 1000).toISOString(),
        text: 'Message number ' + (i + 1)
      })
    }

    return list
  }

  function box() {
    return host.querySelector('.gds-chat-scroll')
  }

  function atBottom() {
    const b = box()

    return b.scrollHeight - b.scrollTop - b.clientHeight < 2
  }

  function status() {
    return host.querySelector('[role=status]').textContent
  }

  function alertText() {
    return host.querySelector('[role=alert]').textContent
  }

  const seen = []
  const probe = doc.createElement('div')

  probe.style.height = '10px'
  doc.body.appendChild(probe)
  let fired = 0
  const po = new win.ResizeObserver(() => {
    fired++
  })

  po.observe(probe)
  await new Promise((res) => {
    setTimeout(res, 100)
  })
  const f1 = fired

  probe.style.height = '30px'
  await new Promise((res) => {
    setTimeout(res, 300)
  })
  const hasFrames = fired > f1

  probe.remove()
  root.render(h(G.ChatThread, {
    messages: msgs(1),
    height: 150
  }))
  await wait()
  const observer = new win.MutationObserver(() => {
    seen.push(status())
  })

  observer.observe(host.querySelector('[role=status]'), {
    childList: true,
    characterData: true,
    subtree: true
  })
  r.announce = {}
  root.render(h(G.ChatThread, {
    messages: msgs(2),
    height: 150
  }))
  await wait()
  r.announce.defaultText = status()
  const mine = msgs(3, 2)

  root.render(h(G.ChatThread, {
    messages: mine,
    height: 150
  }))
  await wait()
  r.announce.ownSilentKeepsPrevious = status() === r.announce.defaultText

  function loud(m) {
    return {
      text: 'Urgent ' + m.id,
      level: 'assertive'
    }
  }

  root.render(h(G.ChatThread, {
    messages: msgs(4),
    height: 150,
    announce: loud
  }))
  await wait()
  r.announce.assertive = {
    alert: alertText(),
    statusCleared: status() === '',
    roles: host.querySelector('[role=alert]').getAttribute('aria-live')
  }

  function quiet(m) {
    return 'Hello ' + m.id
  }

  root.render(h(G.ChatThread, {
    messages: msgs(5),
    height: 150,
    announce: quiet
  }))
  await wait()
  r.announce.polite = {
    status: status(),
    alertCleared: alertText() === ''
  }

  function same() {
    return 'Same'
  }

  root.render(h(G.ChatThread, {
    messages: msgs(6),
    height: 150,
    announce: same
  }))
  await wait()
  seen.length = 0
  root.render(h(G.ChatThread, {
    messages: msgs(7),
    height: 150,
    announce: same
  }))
  await wait(200)
  r.announce.repeat = {
    sequence: seen.join('|'),
    final: status()
  }
  root.render(h(G.ChatThread, {
    messages: msgs(8),
    height: 150,
    announce() {
      return null
    }
  }))
  await wait()
  r.announce.nullKeeps = status()
  observer.disconnect()

  root.render(h(
    G.ChatThread,
    {
      messages: msgs(2),
      height: 150,
      maxWidth: 240
    },
    h(
      G.ChatThread.Footer,
      {
        className: 'my-foot'
      },
      h(
        'span',
        {
          id: 'ct-typing'
        },
        'typing'
      )
    )
  ))
  await wait()
  const col = host.querySelector('.gds-chat-column')
  const foot = host.querySelector('.gds-chat-foot')
  const log = host.querySelector('[role=log]')
  const bx = box().getBoundingClientRect()
  const cx = col.getBoundingClientRect()

  r.layout = {
    footerOutsideLog: !log.contains(foot) && col.contains(foot),
    footerAfterLog: log.nextElementSibling === foot,
    footerClass: foot.classList.contains('my-foot'),
    columnWidth: Math.round(cx.width),
    centered: Math.abs((cx.left - bx.left) - (bx.right - cx.right)) < 20,
    scrollFullWidth: Math.round(bx.width) >= 396,
    scrollable: box().scrollHeight > box().clientHeight,
    emptyRendered: !!host.querySelector('.gds-chat-empty')
  }

  root.render(h(
    G.ChatThread,
    {
      messages: [],
      height: 200
    },
    h(G.ChatThread.Empty, null, h(
      'p',
      {
        id: 'ct-empty'
      },
      'Nothing yet'
    )),
    h(G.ChatThread.Footer, null, h('span', null, 'foot'))
  ))
  await wait()
  const em = host.querySelector('.gds-chat-empty')
  const eb = em.getBoundingClientRect()
  const tb = box().getBoundingClientRect()
  const pb = host.querySelector('#ct-empty').getBoundingClientRect()

  r.empty = {
    text: em.textContent,
    footer: !!host.querySelector('.gds-chat-foot'),
    logEmpty: host.querySelector('[role=log]').children.length,
    centeredX: Math.abs((eb.left - tb.left) - (tb.right - eb.right)) < 20,
    centeredY: pb.top - eb.top > 20 && Math.abs((pb.top - eb.top) - (eb.bottom - pb.bottom)) < 20
  }
  root.render(h(
    G.ChatThread,
    {
      messages: msgs(1),
      height: 200
    },
    h(G.ChatThread.Empty, null, 'Nothing yet')
  ))
  await wait()
  r.empty.hiddenWithMessages = !host.querySelector('.gds-chat-empty')

  function thread(n, foot, own) {
    return h(
      G.ChatThread,
      {
        messages: msgs(n, own),
        height: 150
      },
      foot && h(G.ChatThread.Footer, null, foot)
    )
  }

  root.render(thread(20))
  await wait()
  r.pin = {
    initialBottom: atBottom()
  }
  root.render(thread(21))
  await wait()
  r.pin.followsNew = atBottom()
  root.render(thread(21, h(
    'div',
    {
      style: {
        height: 90
      }
    },
    'typing'
  )))
  await wait()
  r.pin.followsFooterGrowth = atBottom()
  root.render(thread(21, h(
    'div',
    {
      style: {
        height: 200
      }
    },
    'streaming'
  )))
  await wait()
  r.pin.followsFooterStream = atBottom()

  box().scrollTop = 0
  scrolled()
  await wait()
  root.render(thread(22, h(
    'div',
    {
      style: {
        height: 200
      }
    },
    'streaming'
  )))
  await wait()
  r.reader = {
    stayedOnNew: box().scrollTop === 0
  }
  root.render(thread(22, h(
    'div',
    {
      style: {
        height: 320
      }
    },
    'streaming'
  )))
  await wait()
  r.reader.stayedOnFooterGrowth = box().scrollTop === 0
  root.render(thread(23, null, 22))
  await wait()
  r.reader.ownMessagePins = atBottom()

  host.style.display = 'none'
  await wait()
  box().scrollTop = 0
  scrolled()
  root.render(thread(30))
  await wait()
  root.render(thread(36))
  await wait()
  r.hidden = {
    zeroWhileHidden: box().clientHeight === 0
  }
  host.style.display = ''
  for (let i = 0; i < 40 && !atBottom(); i++) {
    await wait(100)
  }
  r.hidden.bottomAfterShow = hasFrames
    ? atBottom()
    : 'skipped: the headless run draws no frames, so ResizeObserver never fires (checked in a real browser)'
  root.render(thread(36))
  await wait()
  r.hidden.bottomAfterRender = hasFrames
    ? atBottom()
    : 'skipped: depends on the re-pin after show, which needs ResizeObserver frames'

  box().scrollTop = 40
  scrolled()
  await wait()
  host.style.display = 'none'
  await wait()
  root.render(thread(40))
  await wait()
  host.style.display = ''
  await wait(150)
  root.render(thread(40))
  await wait()
  r.hiddenReader = {
    notYanked: !atBottom(),
    scrollTop: box().scrollTop
  }

  host.style.display = 'none'
  await wait()
  host.style.display = ''
  await wait(150)
  r.hiddenReader.stillThere = box().scrollTop

  root.unmount()
  host.remove()
  r.errorsInPage = (win.__errors || []).slice()

  return r
}

window.__tests['logview'] = async function () {
  const win = frame('LogView')
  const doc = win.document
  const h = win.React.createElement
  const G = win.Grid
  const r = {}

  function wait(ms) {
    return new Promise((res) => {
      setTimeout(res, ms || 60)
    })
  }

  function mk(n, from) {
    const out = []

    for (let i = 0; i < n; i++) {
      out.push({
        id: (from || 0) + i,
        text: 'line ' + ((from || 0) + i) + ' ' + 'x'.repeat(40),
        time: new Date(2026, 2, 14, 9, 41, 2 + i),
        tone: i % 7 === 3 ? 'warning' : i % 11 === 5 ? 'danger' : 'neutral'
      })
    }

    return out
  }

  const host = doc.createElement('div')

  host.id = 'lv-host'
  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)
  const filters = []
  const controls = {}

  function Demo() {
    const s = win.React.useState(mk(30))
    const entries = s[0]
    const setEntries = s[1]

    controls.append = function (n) {
      setEntries((prev) => prev.concat(mk(n, prev.length)))
    }
    controls.trim = function (keep, add) {
      setEntries((prev) => {
        const last = prev[prev.length - 1].id + 1

        return prev.concat(mk(add, last)).slice(-keep)
      })
    }

    return h(G.LogView, {
      label: 'Test log',
      entries: entries,
      showFilter: true,
      height: 200,
      onFilterChange(f) {
        filters.push(f)
      }
    })
  }

  root.render(h(Demo))
  await wait(150)
  const box = host.querySelector('[role=log]')

  function atEnd() {
    return box.scrollHeight - box.scrollTop - box.clientHeight < 4
  }

  async function scrollTo(y) {
    box.scrollTop = y
    box.dispatchEvent(new win.Event('scroll'))
    await wait(60)
  }

  function jump() {
    return host.querySelector('.gds-logview-jump')
  }

  r.role = box.getAttribute('role') +
    ' live=' +
    box.getAttribute('aria-live') +
    ' tab=' +
    box.tabIndex +
    ' name=' +
    box.getAttribute('aria-label')
  r.rows = host.querySelectorAll('.gds-logview-row').length
  r.warnRows = host.querySelectorAll('.gds-logview-row--warning').length
  r.dangerRows = host.querySelectorAll('.gds-logview-row--danger').length
  r.firstTime = host.querySelector('.gds-logview-time').textContent
  r.levels = Array
    .prototype.map.call(
      host.querySelectorAll(
        '.gds-logview-row--warning .gds-logview-level, .gds-logview-row--danger .gds-logview-level'
      ),
      (el) => el.textContent
    )
    .slice(0, 3)
    .join(',')
  r.startsAtEnd = atEnd()
  r.noJumpAtStart = !jump()

  controls.append(3)
  await wait(100)
  r.followsAppend = atEnd() && box.scrollTop > 0

  await scrollTo(0)
  const top = box.scrollTop
  const before = host.querySelectorAll('.gds-logview-row').length

  controls.append(3)
  await wait(100)
  r.stayedPut = box.scrollTop === top
  r.rowsGrew = host.querySelectorAll('.gds-logview-row').length - before
  r.jumpText = jump() && jump().textContent
  controls.append(2)
  await wait(100)
  r.jumpCount = jump() && jump().textContent
  r.jumpFocusable = !!jump() && jump().tabIndex === 0 && jump().tagName === 'BUTTON'
  jump().focus()
  r.jumpHasFocus = doc.activeElement === jump()
  jump().click()
  await wait(100)
  r.afterJumpAtEnd = atEnd()
  r.afterJumpHidden = !jump()
  r.focusBackInLog = doc.activeElement === box

  await scrollTo(0)
  controls.append(1)
  await wait(100)
  r.jumpAgain = !!jump()
  await scrollTo(box.scrollHeight - box.clientHeight)
  r.handScrollHides = !jump()

  const segs = host.querySelectorAll('.gds-seg-item')

  segs[2].click()
  await wait(100)
  r.errorsOnly = host.querySelectorAll('.gds-logview-row').length +
    '/' +
    host.querySelectorAll('.gds-logview-row--danger').length
  segs[1].click()
  await wait(100)
  r.warningsUp = host.querySelectorAll('.gds-logview-row').length +
    '/' +
    host.querySelectorAll('.gds-logview-row--warning').length
  r.filterCalls = filters.join(',')
  segs[0].click()
  await wait(100)

  await scrollTo(0)
  controls.trim(10, 4)
  await wait(100)
  r.trimCount = jump() && jump().textContent
  await scrollTo(box.scrollHeight - box.clientHeight)

  const host2 = doc.createElement('div')

  doc.body.appendChild(host2)
  const root2 = win.ReactDOM.createRoot(host2)

  root2.render(h(
    G.GridProvider,
    {
      locale: 'pt-BR',
      strings: G.strings.ptBR
    },
    h(G.LogView, {
      entries: [
        {
          id: 1,
          text: 'a',
          tone: 'danger'
        },
        {
          id: 2,
          text: 'b'
        }
      ],
      showTime: false
    })
  ))
  await wait(100)
  r.pt = host2.querySelector('[role=log]').getAttribute('aria-label') +
    ' ' +
    host2.querySelector('.gds-logview-level').textContent
  r.noTimeCol = !host2.querySelector('.gds-logview-time')
  root2.unmount()
  host2.remove()
  root.unmount()
  host.remove()
  r.errorsInPage = (win.__errors || []).slice()

  return r
}

// The board is one Tab stop; arrows move focus between cards.
window.__tests['kanbankeys'] = async function () {
  const win = frame('Kanban')
  const doc = win.document

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  function titles() {
    return Array.prototype.map.call(
      doc.querySelectorAll('.gds-kanban-col'),
      (c) => Array.prototype.map.call(c.querySelectorAll('.gds-kanban-card'), (li) => li.textContent.slice(0, 12))
    )
  }

  function stops() {
    return doc.querySelectorAll('.gds-kanban-card[tabindex="0"], .gds-kanban-card .gds-sort-handle[tabindex="0"]').length
  }

  function key(el, k) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true
    }))
  }

  function at(i) {
    return doc.querySelectorAll('.gds-kanban-card')[i]
  }

  function column(el) {
    return Array.prototype.indexOf.call(doc.querySelectorAll('.gds-kanban-col'), el.closest('.gds-kanban-col'))
  }

  function indexIn(el) {
    return Array.prototype.indexOf.call(el.closest('ul').children, el)
  }

  const r = {}
  const cards = doc.querySelectorAll('.gds-kanban-card')

  r.stops = stops()
  r.firstIsStop = cards[0].getAttribute('tabindex') === '0'

  cards[0].focus()
  await wait()
  key(doc.activeElement, 'ArrowDown')
  await wait()
  r.down = column(doc.activeElement) + ':' + indexIn(doc.activeElement)
  r.stopAfterDown = stops() + '/' + (doc.activeElement.getAttribute('tabindex') === '0')
  key(doc.activeElement, 'ArrowRight')
  await wait()
  r.right = column(doc.activeElement) + ':' + indexIn(doc.activeElement)
  key(doc.activeElement, 'ArrowUp')
  await wait()
  key(doc.activeElement, 'ArrowUp')
  await wait()
  r.upNoWrap = column(doc.activeElement) + ':' + indexIn(doc.activeElement)
  key(doc.activeElement, 'End')
  await wait()
  r.end = column(doc.activeElement) + ':' + indexIn(doc.activeElement)
  key(doc.activeElement, 'Home')
  await wait()
  r.home = column(doc.activeElement) + ':' + indexIn(doc.activeElement)
  key(doc.activeElement, 'ArrowLeft')
  await wait()
  r.left = column(doc.activeElement) + ':' + indexIn(doc.activeElement)
  key(doc.activeElement, 'ArrowLeft')
  await wait()
  r.leftAtEdge = column(doc.activeElement) + ':' + indexIn(doc.activeElement)

  doc.activeElement.blur()
  await wait()
  r.stopKept = stops() + '/' + (doc.querySelector('.gds-kanban-card[tabindex="0"]') === doc.querySelectorAll('.gds-kanban-col')[0].querySelector('.gds-kanban-card'))

  // The earlier `kanban` unit drags cards around, so the first column may be empty by now.
  const lifted = Array.prototype.slice.call(doc.querySelectorAll('.gds-kanban-col'), 0, -1)
    .map((col) => col.querySelector('.gds-kanban-card'))
    .find(Boolean)

  const before = titles().map((c) => c.length).join(',')

  lifted.focus()
  await wait()
  key(lifted, ' ')
  await wait()
  key(doc.querySelector('.is-lifted'), 'ArrowRight')
  await wait()
  key(doc.querySelector('.is-lifted'), ' ')
  await wait(250)
  r.moved = before + ' -> ' + titles().map((c) => c.length).join(',')
  r.activeFollows = doc.activeElement.classList.contains('gds-kanban-card') && doc.activeElement.getAttribute('tabindex') === '0' && stops() === 1

  return r
}

// Repeated pointermoves inside the same drop slot must not restart the cards' slide animation.
window.__tests['kanbantabsync'] = async function () {
  const win = frame('Kanban')
  const doc = win.document
  const h = win.React.createElement
  const G = win.Grid
  const r = {}

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  function expect(name, ok) {
    r[name] = !!ok

    if (!ok) {
      throw new Error('kanbantabsync: ' + name)
    }
  }

  const host = doc.createElement('div')

  doc.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)
  const columns = [{ id: 'a', title: 'A', items: [{ id: 1 }, { id: 2 }] }]

  function render(tab) {
    root.render(h(G.Kanban, {
      columns: columns,
      renderCard: (item) => h('span', null, 'Card ' + item.id, item.id === 2 ? h('span', { className: 'probe', tabIndex: tab }, 'x') : null)
    }))
  }

  render(-1)
  await wait()
  const probe = host.querySelector('.probe')

  expect('demoted', probe.tabIndex === -1)
  render(0)
  await wait()
  expect('stillDemoted', probe.tabIndex === -1)
  host.querySelectorAll('.gds-kanban-card')[0].focus()
  await wait()
  host.querySelectorAll('.gds-kanban-card')[0].dispatchEvent(new win.KeyboardEvent('keydown', {
    key: 'ArrowDown',
    bubbles: true,
    cancelable: true
  }))
  await wait()
  expect('restoredLatest', probe.getAttribute('tabindex') === '0')
  root.unmount()
  host.remove()

  return r
}

window.__tests['kanbandragstable'] = async function () {
  const win = frame('Kanban')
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

  const cards = doc.querySelectorAll('.gds-kanban-card')
  const el = cards[0]
  const b = el.getBoundingClientRect()
  const col = doc.querySelectorAll('.gds-kanban-col')[1].getBoundingClientRect()
  let writes = 0
  const observer = new win.MutationObserver((list) => {
    writes += list.length
  })

  observer.observe(doc.querySelector('.gds-kanban-board'), {
    attributes: true,
    attributeFilter: ['style'],
    subtree: true
  })
  ptr('pointerdown', b.left + 20, b.top + 20, el)
  ptr('pointermove', b.left + 40, b.top + 40)
  await wait()
  ptr('pointermove', col.left + 40, col.top + 60)
  await wait(30)
  writes = 0
  const tops = []

  for (let i = 0; i < 10; i++) {
    ptr('pointermove', col.left + 40 + i, col.top + 60)
    await wait(20)
    tops.push(
      Math.round(
        doc.querySelectorAll('.gds-kanban-col')[1].querySelectorAll('.gds-kanban-card')[1].getBoundingClientRect().top
      )
    )
  }

  observer.disconnect()
  ptr('pointerup', col.left + 40, col.top + 60)
  await wait(250)
  const r = {
    sameSlotStyleWrites: writes
  }

  if (writes) {
    throw new Error('cards were re-animated ' + writes + ' times while the drop slot did not change')
  }

  return r
}

window.__tests['chatcomposerwidth'] = async function () {
  const out = {}
  const failed = []

  // A resize is observed on a frame and the field is fitted on the next one.
  async function wait(win) {
    for (let i = 0; i < 4; i++) {
      await new Promise((resolve) => {
        win.requestAnimationFrame(() => setTimeout(resolve, 20))
      })
    }
  }

  function is(name, got, want) {
    out[name] = got

    if (JSON.stringify(got) !== JSON.stringify(want)) {
      failed.push(name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want))
    }
  }

  try {
    const win = frame('ChatComposer')
    const h = win.React.createElement
    const box = win.document.createElement('div')

    box.style.width = '180px'
    win.document.body.appendChild(box)
    win.ReactDOM.createRoot(box).render(h(win.Grid.ChatComposer, {
      placeholder: 'Write a long message to the whole team about the release',
      onSend: () => undefined
    }))
    await wait(win)

    const input = box.querySelector('textarea')
    const line = parseFloat(win.getComputedStyle(input).minHeight)

    is('emptyIsOneLine', input.offsetHeight <= line + 2, true)

    const setter = Object.getOwnPropertyDescriptor(win.HTMLTextAreaElement.prototype, 'value').set

    setter.call(input, 'one two three four five six seven eight nine ten')
    input.dispatchEvent(new win.Event('input', { bubbles: true }))
    await wait(win)

    const narrow = input.offsetHeight

    is('grows', narrow > line + 2, true)
    box.style.width = '600px'
    await wait(win)
    is('followsWidth', input.offsetHeight <= line + 2, true)
    box.style.width = '180px'
    await wait(win)
    is('andBack', input.offsetHeight, narrow)
  } catch (error) {
    failed.push(String(error && error.stack))
  }

  out.failed = failed

  return out
}
