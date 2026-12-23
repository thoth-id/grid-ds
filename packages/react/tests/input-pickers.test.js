window.__tests = window.__tests || {}
window.__expectFalse = window.__expectFalse || {}

window.__expectFalse['input_pickers'] = null

window.__tests['input_pickers'] = async function () {
  const out = {}
  const failed = []

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 50)
    })
  }

  function is(name, got, want) {
    out[name] = got

    if (JSON.stringify(got) !== JSON.stringify(want)) {
      failed.push(name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want))
    }
  }

  function key(win, el, k, extra) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', Object.assign({
      key: k,
      bubbles: true,
      cancelable: true
    }, extra)))
  }

  function byLabel(win, text) {
    const ls = Array.prototype.filter.call(win.document.querySelectorAll('label'), (l) => l.textContent === text)

    return ls[0] && win.document.getElementById(ls[0].htmlFor)
  }

  function mount(win, node) {
    const box = win.document.createElement('div')

    win.document.body.appendChild(box)
    win.ReactDOM.createRoot(box).render(node)

    return box
  }

  function txt(el) {
    const s = el.querySelector('.gds-value, .gds-placeholder, .gds-color-val')

    return s ? s.textContent : el.textContent
  }

  function pop(win) {
    return win.document.querySelector('.gds-pop')
  }

  function hidden(box) {
    return Array.prototype.map.call(box.querySelectorAll('input[type=hidden]'), (i) => [i.name, i.value])
  }

  function isFile(x) {
    return Object.prototype.toString.call(x) === '[object File]'
  }

  function file(name, size, type) {
    return new File([new ArrayBuffer(size)], name, {
      type: type || 'application/pdf'
    })
  }

  function choose(win, input, files) {
    const dt = new win.DataTransfer()

    files.forEach((f) => {
      dt.items.add(f)
    })
    input.files = dt.files
    input.dispatchEvent(new win.Event('change', {
      bubbles: true
    }))
  }

  let win = frame('InputDate')
  let doc = win.document
  let G = win.Grid
  let h = win.React.createElement

  const due = byLabel(win, 'Due date')

  is(
    'date_open',
    [due.getAttribute('aria-expanded'), !!doc.getElementById(due.getAttribute('aria-controls'))],
    ['true', true]
  )
  const pick = doc.querySelector('.gds-day[aria-label*="December 20"]')

  pick.click()
  await wait()
  is('date_pick', [txt(due), !!pop(win), doc.activeElement === due], ['Dec 20, 2026', false, true])
  is('date_hidden', hidden(due.closest('.gds-field')), [['due', '2026-12-20']])

  const log = []
  const ref = win.React.createRef()
  let box = mount(win, h(G.Input.Date, {
    ref: ref,
    'aria-label': 'D',
    name: 'when',
    defaultValue: '2026-06-10',
    min: '2026-06-05',
    max: '2026-06-20',
    onValueChange(v) {
      log.push(v)
    }
  }))

  await wait()
  const dt = box.querySelector('button[role=combobox]')

  is('date_ref', [ref.current === dt, dt.tagName], [true, 'BUTTON'])
  key(win, dt, 'ArrowDown')
  await wait()
  is(
    'date_arrow_opens',
    [!!pop(win), doc.activeElement && doc.activeElement.className.indexOf('gds-day') >= 0],
    [true, true]
  )
  key(win, doc.activeElement, 'ArrowRight')
  await wait()
  key(win, doc.activeElement, 'ArrowDown')
  await wait()
  doc.activeElement.click()
  await wait()
  is('date_keyboard_pick', [log, txt(dt)], [['2026-06-18'], 'Jun 18, 2026'])
  let blocked = null

  dt.click()
  await wait()
  blocked = doc.querySelector('.gds-day[aria-label*="June 30"]')
  is('date_max_blocks', blocked && blocked.disabled, true)
  key(win, doc.activeElement, 'Escape')
  await wait()
  is('date_escape', [!!pop(win), doc.activeElement === dt], [false, true])
  key(win, dt, 'Delete')
  await wait()
  is('date_clear_key', [log[log.length - 1], txt(dt), hidden(box)], [null, 'Pick a date', [['when', '']]])
  const clog2 = []
  const cbox = mount(win, h(G.Input.Date, {
    'aria-label': 'Cl',
    defaultValue: '2026-06-10',
    onValueChange(v) {
      clog2.push(v)
    }
  }))

  await wait()
  cbox.querySelector('.gds-affix button:not([role=combobox])').click()
  await wait()
  is(
    'date_clear_button',
    [
      clog2,
      cbox.querySelector('.gds-placeholder') !== null,
      !cbox.querySelector('.gds-affix button:not([role=combobox])'),
      doc.activeElement === cbox.querySelector('button[role=combobox]')
    ],
    [[null], true, true, true]
  )

  const signed = byLabel(win, 'Signed on')

  signed.focus()
  is(
    'date_locked_attrs',
    [
      doc.activeElement === signed,
      signed.getAttribute('aria-readonly'),
      signed.disabled,
      signed.closest('.gds-field').classList.contains('is-locked')
    ],
    [true, 'true', false, true]
  )
  signed.click()
  key(win, signed, 'ArrowDown')
  key(win, signed, 'Delete')
  await wait()
  is(
    'date_locked_closed',
    [signed.getAttribute('aria-expanded'), txt(signed), hidden(signed.closest('.gds-field'))],
    ['false', 'Nov 03, 2026', [['signed', '2026-11-03']]]
  )
  const off = byLabel(win, 'Archived on')

  is('date_disabled', [off.disabled, off.getAttribute('aria-readonly')], [true, null])

  const cl = []

  box = mount(win, h(G.Input.Date, {
    'aria-label': 'Ctl',
    value: '2026-06-10',
    onValueChange(v) {
      cl.push(v)
    }
  }))
  await wait()
  const ctl = box.querySelector('button[role=combobox]')

  ctl.click()
  await wait()
  doc.querySelector('.gds-day[aria-label*="June 12"]').click()
  await wait()
  is('date_controlled', [cl, txt(ctl)], [['2026-06-12'], 'Jun 10, 2026'])

  win = frame('InputDateRange')
  doc = win.document
  G = win.Grid
  h = win.React.createElement
  const rp = byLabel(win, 'Reporting period')

  is('range_open', [rp.getAttribute('aria-expanded'), txt(rp)], ['true', 'Dec 02, 2026 to Dec 09, 2026'])
  is('range_hidden', hidden(rp.closest('.gds-field')), [['period.start', '2026-12-02'], ['period.end', '2026-12-09']])
  const rlog = []
  const rref = win.React.createRef()

  box = mount(win, h(G.Input.DateRange, {
    ref: rref,
    'aria-label': 'R',
    defaultValue: {
      start: '2026-06-01',
      end: '2026-06-02'
    },
    onValueChange(v) {
      rlog.push(v)
    }
  }))
  await wait()
  const rt = box.querySelector('button[role=combobox]')

  is('range_ref', rref.current === rt, true)
  rt.click()
  await wait()
  const popRange = Array.prototype.slice.call(doc.querySelectorAll('.gds-pop')).pop()

  function dayBtn(n) {
    return Array.prototype.filter.call(
      popRange.querySelector('.gds-drp-month').querySelectorAll('.gds-day:not(.is-out)'),
      (b) => b.textContent === String(n)
    )[0]
  }

  dayBtn(20).click()
  await wait()
  dayBtn(10).click()
  await wait()
  is(
    'range_shape',
    [
      rlog,
      !!doc.querySelector('.gds-pop') &&
        Array.prototype.slice.call(doc.querySelectorAll('.gds-pop')).indexOf(popRange) >= 0
    ],
    [
      [
        {
          start: '2026-06-10',
          end: '2026-06-20'
        }
      ],
      false
    ]
  )
  rt.click()
  await wait()
  Array.prototype.slice.call(doc.querySelectorAll('.gds-pop')).pop().querySelector('.gds-drp-preset').click()
  await wait()
  is('range_preset', [rlog[1].start === rlog[1].end, rlog.length], [true, 2])
  rt.focus()
  key(win, rt, 'Backspace')
  await wait()
  is('range_clear', [rlog[2], hidden(box)], [null, []])
  const rn = mount(win, h(G.Input.DateRange, {
    'aria-label': 'Named',
    name: 'span'
  }))

  await wait()
  is('range_hidden_empty', hidden(rn), [['span.start', ''], ['span.end', '']])
  const rl = mount(win, h(G.Input.DateRange, {
    'aria-label': 'Locked',
    locked: true,
    defaultValue: {
      start: '2026-06-01',
      end: '2026-06-07'
    },
    name: 'lk'
  }))

  await wait()
  const lt = rl.querySelector('button[role=combobox]')

  lt.click()
  key(win, lt, 'ArrowDown')
  await wait()
  is(
    'range_locked',
    [lt.getAttribute('aria-expanded'), lt.getAttribute('aria-readonly'), hidden(rl)],
    ['false', 'true', [['lk.start', '2026-06-01'], ['lk.end', '2026-06-07']]]
  )

  win = frame('InputTime')
  doc = win.document
  G = win.Grid
  h = win.React.createElement
  const st = byLabel(win, 'Start time')
  const open = doc.querySelector('.gds-time')

  function enabled(col) {
    return Array
      .prototype.filter.call(col.querySelectorAll('.gds-time-opt'), (b) => !b.disabled)
      .map((b) => b.textContent)
  }

  const cols = open.querySelectorAll('.gds-time-col')

  is('time_range', [enabled(cols[0])[0], enabled(cols[0]).pop(), txt(st)], ['08', '18', '14:30'])
  is('time_hidden', hidden(st.closest('.gds-field')), [['start', '14:30']])
  const tlog = []
  const tref = win.React.createRef()

  box = mount(win, h(G.Input.Time, {
    ref: tref,
    'aria-label': 'T',
    name: 'at',
    step: 30,
    onValueChange(v) {
      tlog.push(v)
    }
  }))
  await wait()
  const tt = box.querySelector('button[role=combobox]')

  is('time_ref', [tref.current === tt, txt(tt)], [true, '--:--'])
  key(win, tt, 'ArrowDown')
  await wait()
  const tp = Array.prototype.slice.call(doc.querySelectorAll('.gds-time')).pop()

  is('time_focus', [tp.contains(doc.activeElement), doc.activeElement.textContent], [true, '00'])
  key(win, doc.activeElement, 'ArrowDown')
  await wait()
  doc.activeElement.click()
  await wait()
  is('time_hour', [tlog, !!tp.isConnected], [['01:00'], true])
  const mins = tp.querySelectorAll('.gds-time-col')[1].querySelectorAll('.gds-time-opt')

  is('time_step', mins.length, 2)
  mins[1].click()
  await wait()
  is(
    'time_minute',
    [tlog, txt(tt), hidden(box), doc.activeElement === tt],
    [['01:00', '01:30'], '01:30', [['at', '01:30']], true]
  )
  key(win, tt, 'Delete')
  await wait()
  is('time_clear', [tlog[2], txt(tt), hidden(box)], [null, '--:--', [['at', '']]])
  const tl = byLabel(win, 'Opens at')

  tl.click()
  key(win, tl, 'ArrowDown')
  await wait()
  is(
    'time_locked',
    [tl.getAttribute('aria-expanded'), tl.getAttribute('aria-readonly'), txt(tl), hidden(tl.closest('.gds-field'))],
    ['false', 'true', '09:00', [['opens', '09:00']]]
  )

  win = frame('InputColor')
  doc = win.document
  G = win.Grid
  h = win.React.createElement
  const lc = byLabel(win, 'Label colour')

  is(
    'color_open',
    [lc.getAttribute('aria-expanded'), txt(lc), hidden(lc.closest('.gds-field'))],
    ['true', '#1f5fbf', [['colour', '#1f5fbf']]]
  )
  const clog = []
  const cref = win.React.createRef()

  box = mount(win, h(G.Input.Color, {
    ref: cref,
    'aria-label': 'C',
    name: 'tint',
    defaultValue: '#111111',
    onValueChange(v) {
      clog.push(v)
    }
  }))
  await wait()
  const ct = box.querySelector('button[role=combobox]')

  is('color_ref', cref.current === ct, true)
  key(win, ct, 'ArrowDown')
  await wait()
  const cp = Array.prototype.slice.call(doc.querySelectorAll('.gds-color')).pop()

  cp.querySelectorAll('.gds-color-preset')[2].click()
  await wait()
  is('color_preset', [clog, txt(ct), hidden(box)], [['#c62828'], '#c62828', [['tint', '#c62828']]])
  const hex = cp.querySelector('input')
  const setter = Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set

  setter.call(hex, '1f5fbf')
  hex.dispatchEvent(new win.InputEvent('input', {
    bubbles: true
  }))
  await wait()
  is('color_hex', [clog[clog.length - 1], hidden(box)], [['#1f5fbf'][0], [['tint', '#1f5fbf']]])
  const area = cp.querySelector('.gds-color-area')

  key(win, area, 'ArrowLeft')
  await wait()
  is('color_area_key', clog.length, 3)
  key(win, area, 'Escape')
  await wait()
  is('color_escape', [!!cp.isConnected, doc.activeElement === ct], [false, true])
  const kl = byLabel(win, 'Brand colour')

  kl.click()
  key(win, kl, 'ArrowDown')
  await wait()
  is(
    'color_locked',
    [kl.getAttribute('aria-expanded'), kl.getAttribute('aria-readonly'), txt(kl)],
    ['false', 'true', '#6b3fa0']
  )

  win = frame('InputFile')
  doc = win.document
  G = win.Grid
  h = win.React.createElement
  const fl = []
  const fref = win.React.createRef()
  const vref = win.React.createRef()
  const nclicks = []

  box = mount(win, h(G.Input.File, {
    ref: fref,
    label: 'One',
    name: 'single',
    accept: ['.pdf'],
    maxSize: 1000,
    onValueChange(v) {
      fl.push(v)
    }
  }))
  await wait()
  const fin = box.querySelector('input[type=file]')
  const fbtn = box.querySelector('.gds-drop-browse')

  is(
    'file_ref',
    [fref.current === fbtn, fbtn.tagName, fin.name, fin.multiple, fin.accept],
    [true, 'BUTTON', 'single', false, '.pdf']
  )
  const a = file('a.pdf', 100)
  const b = file('b.pdf', 200)

  choose(win, fin, [a])
  await wait()
  is(
    'file_single_shape',
    [fl.length, isFile(fl[0]), Array.isArray(fl[0]), fl[0] && fl[0].name],
    [1, true, false, 'a.pdf']
  )
  choose(win, fin, [b])
  await wait()
  is(
    'file_single_replaces',
    [
      fl.length,
      fl[1].name,
      box.querySelectorAll('.gds-file').length,
      fin.files.length,
      fin.files[0] && fin.files[0].name
    ],
    [2, 'b.pdf', 1, 1, 'b.pdf']
  )
  choose(win, fin, [file('big.pdf', 5000), file('x.png', 10, 'image/png')])
  await wait()
  const msgs = Array.prototype.map.call(box.querySelectorAll('.gds-file-rejected p'), (p) => p.textContent)

  is('file_rejects', [fl.length, msgs], [2, ['big.pdf: larger than 1000 B', 'x.png: file type not accepted']])
  is('file_input_kept', [fin.files.length, fin.files[0] && fin.files[0].name], [1, 'b.pdf'])
  box.querySelector('.gds-file button').click()
  await wait()
  is('file_single_clear', [fl[2], fin.files.length], [null, 0])

  const ac = []
  const abox = mount(win, h(
    'div',
    null,
    h(G.Input.File, {
      label: 'Vec',
      accept: ['.SVG', ' .pdf '],
      onValueChange(v) {
        ac.push(v)
      }
    }),
    h(G.Input.File, {
      label: 'Img',
      accept: ['image/*']
    }),
    h(G.Input.File, {
      label: 'Any',
      accept: '*'
    })
  ))

  await wait()
  const ains = abox.querySelectorAll('input[type=file]')

  is('file_accept_attr', [ains[0].accept, ains[1].accept, ains[2].accept], ['.svg,.pdf', 'image/*', ''])

  function dropFiles(zone, files) {
    const ev = new win.Event('drop', {
      bubbles: true,
      cancelable: true
    })

    ev.dataTransfer = {
      types: ['Files'],
      files: files
    }
    zone.dispatchEvent(ev)
  }

  const azones = abox.querySelectorAll('.gds-drop')

  dropFiles(azones[0], [file('Logo.SVG', 5, 'image/svg+xml'), file('a.png', 5, 'image/png')])
  await wait()
  is(
    'file_accept_drop_ext',
    [ac.length, ac[0] && ac[0].name, abox.querySelector('.gds-file-rejected').textContent],
    [1, 'Logo.SVG', 'a.png: file type not accepted']
  )
  dropFiles(azones[1], [file('x.txt', 5, 'text/plain')])
  await wait()
  is(
    'file_accept_drop_mime_rejected',
    [
      azones[1].parentNode.querySelectorAll('.gds-file').length,
      azones[1].parentNode.querySelector('.gds-file-rejected').textContent
    ],
    [0, 'x.txt: file type not accepted']
  )
  dropFiles(azones[1], [file('x.webp', 5, 'image/webp')])
  await wait()
  is('file_accept_drop_mime', azones[1].parentNode.querySelector('.gds-file-name').textContent, 'x.webp')
  dropFiles(azones[2], [file('x.bin', 5, '')])
  await wait()
  is('file_accept_any', azones[2].parentNode.querySelector('.gds-file-name').textContent, 'x.bin')

  const ml = []
  const mref = win.React.createRef()
  const mbox = mount(win, h(G.Input.File, {
    ref: mref,
    label: 'Many',
    name: 'many',
    multiple: true,
    maxFiles: 2,
    onValueChange(v) {
      ml.push(v)
    }
  }))

  await wait()
  const min = mbox.querySelector('input[type=file]')

  is('file_multi_attrs', [min.multiple, mref.current === mbox.querySelector('.gds-drop-browse')], [true, true])
  choose(win, min, [a, b])
  await wait()
  is(
    'file_multi_shape',
    [ml.length, Array.isArray(ml[0]), ml[0].map((f) => f.name), min.files.length],
    [1, true, ['a.pdf', 'b.pdf'], 2]
  )
  choose(win, min, [file('c.pdf', 5)])
  await wait()
  is(
    'file_multi_limit',
    [ml.length, mbox.querySelector('.gds-file-rejected').textContent],
    [1, 'c.pdf: limit of 2 files reached']
  )
  mbox.querySelectorAll('.gds-file button')[0].click()
  await wait()
  is('file_multi_remove', [ml[1].map((f) => f.name), min.files.length], [['b.pdf'], 1])
  mbox.querySelector('.gds-file button').click()
  await wait()
  is('file_multi_empty', [ml[2], min.files.length], [[], 0])

  const form = doc.createElement('form')

  doc.body.appendChild(form)
  const fbox = doc.createElement('div')

  form.appendChild(fbox)
  win
    .ReactDOM.createRoot(fbox)
    .render(h(G.Input.File, {
      label: 'Doc',
      name: 'doc',
      locked: true,
      defaultValue: a
    }))
  await wait()
  const fd = new win.FormData(form)
  const sent = fd.get('doc')

  is('file_form_locked', [isFile(sent), sent && sent.name], [true, 'a.pdf'])
  const lb = fbox.querySelector('.gds-drop-browse')

  lb.focus()
  is(
    'file_locked_attrs',
    [
      doc.activeElement === lb,
      lb.getAttribute('aria-disabled'),
      fbox.querySelector('.gds-field').classList.contains('is-locked'),
      fbox.querySelectorAll('.gds-file button').length
    ],
    [true, 'true', true, 0]
  )
  const lin = fbox.querySelector('input[type=file]')

  choose(win, lin, [b])
  await wait()
  is(
    'file_locked_ignores',
    [lin.files.length, lin.files[0].name, fbox.querySelector('.gds-file-name').textContent],
    [1, 'a.pdf', 'a.pdf']
  )
  const off2 = doc.createElement('div')

  form.appendChild(off2)
  win
    .ReactDOM.createRoot(off2)
    .render(h(G.Input.File, {
      label: 'Off',
      name: 'off',
      disabled: true,
      defaultValue: a
    }))
  await wait()
  is(
    'file_disabled_not_sent',
    [new win.FormData(form).has('off'), off2.querySelector('.gds-drop-browse').disabled],
    [false, true]
  )

  const rq = mount(win, h(G.Input.File, {
    label: 'Req',
    required: true,
    nativeProps: {
      onClick() {
        nclicks.push('file')
      }
    }
  }))

  await wait()
  const rqb = rq.querySelector('.gds-drop-browse')

  rqb.click()
  await wait()
  is(
    'file_required_button',
    [rqb.hasAttribute('required'), rqb.getAttribute('aria-required'), nclicks],
    [false, 'true', ['file']]
  )
  const vb = mount(win, h(G.Input.File, {
    'aria-label': 'V',
    layout: 'button',
    ref: vref,
    onFocus() { }
  }))

  await wait()
  is(
    'file_variant_ref',
    [vref.current === vb.querySelector('button.gds-btn'), vb.querySelector('button.gds-btn').tagName],
    [true, 'BUTTON']
  )

  function drag(type, el, files) {
    const ev = new win.Event(type, {
      bubbles: true,
      cancelable: true
    })

    ev.dataTransfer = {
      types: files ? ['Files'] : ['text/plain'],
      dropEffect: 'copy',
      files: []
    }
    el.dispatchEvent(ev)

    return ev
  }

  const dz = mount(win, h(
    'div',
    null,
    h(G.Input.File, {
      label: 'Free'
    }),
    h(G.Input.File, {
      label: 'Lk',
      locked: true
    }),
    h(G.Input.File, {
      label: 'Off',
      disabled: true
    })
  ))

  await wait()
  const zones = dz.querySelectorAll('.gds-drop')
  const zr = []

  for (const i of [0, 1, 2]) {
    const en = drag('dragenter', zones[i], true)
    const ov = drag('dragover', zones[i], true)
    const dr = drag('drop', zones[i], true)

    zr.push([en.defaultPrevented, ov.defaultPrevented, ov.dataTransfer.dropEffect, dr.defaultPrevented])
  }
  await wait()
  is(
    'file_drag_prevented',
    [zr, dz.querySelectorAll('.gds-drop.is-over').length],
    [[[true, true, 'copy', true], [true, true, 'none', true], [true, true, 'none', true]], 0]
  )
  const plain = drag('dragover', zones[1], false)

  is('file_drag_plain_text', plain.defaultPrevented, false)

  const pc = []
  const pk = mount(win, h(
    'div',
    null,
    h(G.Input.Date, {
      'aria-label': 'PD',
      nativeProps: {
        onClick() {
          pc.push('date')
        }
      }
    }),
    h(G.Input.Time, {
      'aria-label': 'PT',
      required: true,
      nativeProps: {
        onClick() {
          pc.push('time')
        }
      }
    }),
    h(G.Input.Color, {
      label: h('b', null, 'Tone')
    })
  ))

  await wait()
  const pb = pk.querySelectorAll('button[role=combobox]')

  pb[0].click()
  await wait()
  pb[1].click()
  await wait()
  is('picker_native_onclick', [pc, !!pop(win)], [['date', 'time'], true])
  is('picker_required_aria', [pb[1].hasAttribute('required'), pb[1].getAttribute('aria-required')], [false, 'true'])
  pb[2].click()
  await wait()
  const cdlg = doc.getElementById(pb[2].getAttribute('aria-controls'))
  const cfield = pb[2].closest('.gds-field').querySelector('label')

  is(
    'picker_labelledby',
    [cdlg.hasAttribute('aria-label'), cdlg.getAttribute('aria-labelledby') === cfield.id, cfield.id !== ''],
    [false, true, true]
  )

  if (failed.length) {
    throw new Error(failed.join(' | '))
  }

  return out
}

window.__tests['listOptions'] = async function () {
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

  function key(win, el, name) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true
    }))
  }

  function type(win, input, text) {
    const setter = Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set

    setter.call(input, text)
    input.dispatchEvent(new win.Event('input', { bubbles: true }))
  }

  async function mount(win, component, props) {
    const box = win.document.createElement('div')

    win.document.body.appendChild(box)
    win.ReactDOM.createRoot(box).render(win.React.createElement(component, props))
    await wait()

    return box
  }

  function texts(box, selector) {
    return Array.from(box.querySelectorAll(selector), (element) => element.textContent)
  }

  const options = [
    { value: 'a', label: 'Alpha', group: 'Banks', description: 'Main account' },
    { value: 'c', label: 'Cash', group: 'Other', keywords: ['wallet'] },
    { value: 'b', label: 'Bravo', group: 'Banks', icon: 'home' }
  ]

  try {
    const win = frame('InputCombobox')
    const G = win.Grid
    const mask = () => '****'
    let box = await mount(win, G.InputCombobox, { 'aria-label': 'Grouped', options })
    let input = box.querySelector('input')

    input.click()
    await wait()
    is('groups', texts(box, '.gds-option-group>.gds-menu-label'), ['Banks', 'Other'])
    const group = box.querySelector('[role=group]')

    is('groupName', win.document.getElementById(group.getAttribute('aria-labelledby')).textContent, 'Banks')
    is('order', texts(box, '[role=option] .gds-option-text'), ['AlphaMain account', 'Bravo', 'Cash'])
    key(win, input, 'ArrowDown')
    await wait()
    key(win, input, 'ArrowDown')
    await wait()
    is('activeFollowsSections', box.querySelector('.gds-option.is-active').textContent, 'Cash')
    type(win, input, 'main acc')
    await wait()
    is('searchDescription', box.querySelectorAll('[role=option]').length, 1)
    type(win, input, 'wallet')
    await wait()
    is('searchKeywords', texts(box, '[role=option]'), ['Cash'])

    box = await mount(win, G.InputCombobox, {
      'aria-label': 'Masked',
      defaultValue: 'a',
      options,
      renderOption: mask,
      renderValue: mask
    })
    input = box.querySelector('input')
    const described = () => (input.getAttribute('aria-describedby') || '').split(' ')
      .map((part) => win.document.getElementById(part)?.textContent ?? '').join('')

    is('maskedValue', input.value, '')
    is('maskedDescription', described(), 'Alpha')
    is('maskedOverlay', box.querySelector('.gds-combo-value').textContent, '****')
    input.focus()
    input.click()
    await wait()
    is('maskedOptionName', box.querySelector('[role=option]').getAttribute('aria-label'), 'Alpha')
    is('maskedOptionContent', box.querySelector('.gds-option-custom').textContent, '****')
    is('maskedOptionHidden', box.querySelector('.gds-option-custom').getAttribute('aria-hidden'), 'true')
    type(win, input, 'b')
    await wait()
    is('typingSearches', input.value, 'b')
    is('typingShowsText', box.querySelector('.gds-combo-value'), null)
    key(win, input, 'Escape')
    await wait()
    key(win, input, 'Escape')
    await wait()
    is('secondEscapeEmpties', input.value, '')
    input.blur()
    await wait()
    is('blurMasksAgain', [input.value, box.querySelector('.gds-combo-value')?.textContent], ['', '****'])

    const changes = []

    box = await mount(win, G.InputCombobox, {
      'aria-label': 'Required',
      defaultValue: 'a',
      name: 'account',
      placeholder: 'Pick one',
      required: true,
      onValueChange: (value) => changes.push(value),
      options,
      renderValue: mask
    })
    input = box.querySelector('input')
    is('maskedRequired', [input.checkValidity(), input.getAttribute('aria-required'), input.placeholder], [true, 'true', ''])
    is('maskedSubmits', box.querySelector('input[type=hidden]').value, 'a')
    input.focus()
    key(win, input, 'Backspace')
    await wait()
    is('backspaceClears', [changes, box.querySelector('input[type=hidden]').value, input.checkValidity()], [[null], '', false])
    is('clearedHasNoDescription', [input.value, input.placeholder, described()], ['', 'Pick one', ''])

    // A parent that answers late, and one that switches masking on with the label already shown.
    const host = win.document.createElement('div')

    win.document.body.appendChild(host)

    const root = win.ReactDOM.createRoot(host)
    const show = (props) => root.render(win.React.createElement(G.InputCombobox, { 'aria-label': 'Late', options, ...props }))

    show({ value: null, renderValue: mask })
    await wait()
    input = host.querySelector('input')
    input.focus()
    input.click()
    await wait()
    host.querySelector('[role=option]').click()
    await wait()
    is('pickWithoutValue', input.value, '')
    show({ value: 'b', renderValue: mask })
    await wait()
    is('lateValue', input.value, '')
    show({ value: 'b' })
    await wait()
    is('unmasked', input.value, 'Bravo')
    show({ value: 'b', renderValue: mask })
    await wait()
    is('maskedOnTheFly', input.value, '')

    const select = frame('InputSelect')

    box = await mount(select, select.Grid.InputSelect, {
      'aria-label': 'Masked select',
      defaultValue: 'a',
      options,
      renderValue: mask
    })
    const trigger = box.querySelector('button')

    is('selectValueHidden', trigger.querySelector('.gds-option-custom').getAttribute('aria-hidden'), 'true')
    is('selectValueLabel', trigger.querySelector('.gds-sr').textContent, 'Alpha')

    box = await mount(select, select.Grid.InputSelect, { native: true, options, 'aria-label': 'Native groups' })
    is('optgroups', Array.from(box.querySelectorAll('optgroup'), (element) => element.label), ['Banks', 'Other'])

    const multi = frame('InputMultiSelect')

    box = await mount(multi, multi.Grid.InputMultiSelect, {
      'aria-label': 'Masked tags',
      defaultValue: ['a'],
      options,
      renderValue: mask
    })
    const tag = box.querySelector('.gds-tag-label')

    is('tagContent', tag.querySelector('.gds-option-custom').textContent, '****')
    is('tagNoTitle', tag.getAttribute('title'), null)
    is('tagRemoveName', box.querySelector('.gds-tag-x').getAttribute('aria-label'), 'Remove Alpha')
  } catch (error) {
    failed.push(String(error && error.stack))
  }

  out.failed = failed

  return out
}
