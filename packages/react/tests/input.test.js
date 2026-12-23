window.__tests = window.__tests || {}

window.__tests['input'] = async function () {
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

  function setVal(win, el, v) {
    const proto = el.tagName === 'TEXTAREA' ? win.HTMLTextAreaElement.prototype : win.HTMLInputElement.prototype

    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v)
    el.dispatchEvent(new win.InputEvent('input', {
      bubbles: true,
      inputType: 'insertText'
    }))
  }

  function key(win, el, k) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true
    }))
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

  let win = frame('Input')
  let d = win.document
  let G = win.Grid
  let h = win.React.createElement

  const project = byLabel(win, 'Project name')

  setVal(win, project, 'Q5 report')
  await wait()
  is('typed', project.value, 'Q5 report')

  const log = []
  let box = mount(win, h(G.Input, {
    'aria-label': 'Shape',
    onValueChange(v) {
      log.push(['value', v])
    },
    onChange(e) {
      log.push(['change', e.target.value])
    }
  }))

  await wait()
  const shape = box.querySelector('input')

  setVal(win, shape, 'ab')
  await wait()
  is('shapes', log, [['change', 'ab'], ['value', 'ab']])

  const locked = byLabel(win, 'Locked')

  locked.focus()
  is('locked_focus', d.activeElement === locked, true)
  is(
    'locked_attrs',
    [
      locked.readOnly,
      locked.getAttribute('aria-readonly'),
      locked.closest('.gds-field').classList.contains('is-locked')
    ],
    [true, 'true', true]
  )
  setVal(win, locked, 'changed')
  await wait()
  is('locked_ignores_typing', locked.value, 'grid.app/p/42')
  locked.setSelectionRange(0, 4)
  is('locked_selectable', locked.selectionEnd - locked.selectionStart, 4)

  const off = byLabel(win, 'Disabled')

  off.focus()
  is('disabled', [off.disabled, d.activeElement === off], [true, false])

  const req = byLabel(win, 'Required')

  is('required', [req.required, req.getAttribute('aria-required')], [true, null])

  const pw = byLabel(win, 'Password')
  const eye = pw.closest('.gds-affix').querySelector('button')

  is(
    'password_start',
    [pw.type, eye.getAttribute('aria-label'), eye.getAttribute('aria-pressed')],
    ['password', 'Show password', 'false']
  )
  eye.click()
  await wait()
  is(
    'password_shown',
    [pw.type, eye.getAttribute('aria-label'), eye.getAttribute('aria-pressed')],
    ['text', 'Show password', 'true']
  )
  eye.click()
  await wait()
  is('password_hidden', pw.type, 'password')

  const search = byLabel(win, 'Search')
  const clear = search.closest('.gds-affix').querySelector('button')

  is(
    'search_attrs',
    [
      search.type,
      clear.getAttribute('aria-label'),
      !!search.closest('.gds-affix').querySelector('.gds-addon .gds-icon, .gds-addon [class*=icon]')
    ],
    ['search', 'Clear search', true]
  )
  clear.click()
  await wait()
  is(
    'search_cleared',
    [search.value, d.activeElement === search, !search.closest('.gds-affix').querySelector('button')],
    ['', true, true]
  )
  setVal(win, search, 'abc')
  await wait()
  key(win, search, 'Escape')
  await wait()
  is('search_escape', search.value, '')

  const esc = []

  box = mount(win, h(
    'div',
    {
      onKeyDown(e) {
        esc.push(e.key)
      }
    },
    h(G.Input.Search, {
      'aria-label': 'Esc',
      defaultValue: 'abc'
    })
  ))
  await wait()
  const escIn = box.querySelector('input')

  key(win, escIn, 'Escape')
  await wait()
  is('search_escape_stops', [escIn.value, esc], ['', []])
  key(win, escIn, 'Escape')
  await wait()
  is('search_escape_empty_bubbles', esc, ['Escape'])

  const email = byLabel(win, 'Email')

  is('email_attrs', [email.type, email.getAttribute('inputmode'), email.autocomplete], ['email', 'email', 'email'])
  email.focus()
  email.blur()
  await wait()
  const msg = d.getElementById(email.getAttribute('aria-describedby'))

  is(
    'email_invalid',
    [email.getAttribute('aria-invalid'), msg && msg.textContent],
    ['true', 'Enter a valid email address.']
  )
  setVal(win, email, 'ana@acme.com.br')
  await wait()
  is('email_valid', email.getAttribute('aria-invalid'), null)

  box = mount(win, h(G.Input.Email, {
    'aria-label': 'LE',
    defaultValue: 'nope',
    locked: true
  }))
  await wait()
  const le = box.querySelector('input')

  le.focus()
  le.blur()
  await wait()
  is('email_locked_no_error', le.getAttribute('aria-invalid'), null)

  const url = byLabel(win, 'Website')

  url.focus()
  url.blur()
  await wait()
  is('url_invalid', [url.type, url.getAttribute('inputmode'), url.getAttribute('aria-invalid')], ['url', 'url', 'true'])

  const tel = byLabel(win, 'Phone')

  is('tel_display', [tel.value, tel.type, tel.getAttribute('inputmode')], ['(11) 91234-5678', 'tel', 'tel'])
  const tlog = []

  box = mount(win, h(G.Input.Tel, {
    'aria-label': 'Tel',
    onValueChange(r) {
      tlog.push(r)
    }
  }))
  await wait()
  const tel2 = box.querySelector('input')

  setVal(win, tel2, '11987654321')
  await wait()
  is('tel_raw', [tel2.value, tlog[tlog.length - 1]], ['(11) 98765-4321', '11987654321'])

  const notes = byLabel(win, 'Notes')

  setVal(win, notes, 'line one\nline two')
  await wait()
  is('textarea', [notes.tagName, notes.rows, notes.value], ['TEXTAREA', 4, 'line one\nline two'])

  function h1(label) {
    return byLabel(win, label).getBoundingClientRect().height
  }

  const hs = [h1('Small'), h1('Medium'), h1('Large')]

  is(
    'sizes',
    [hs[0] < hs[1], hs[1] < hs[2], byLabel(win, 'Small').closest('.gds-field').classList.contains('gds-size-sm')],
    [true, true, true]
  )

  const ref = win.React.createRef()
  const tref = win.React.createRef()
  const cref = []

  box = mount(win, h(
    'div',
    null,
    h(G.Input, {
      ref: ref,
      'aria-label': 'R',
      className: 'outer',
      style: {
        width: 123
      },
      'data-testid': 'tid',
      nativeProps: {
        inputMode: 'numeric',
        title: 'tip',
        pattern: '[0-9]*',
        'data-extra': 'yes',
        onPaste() {
          cref.push('paste')
        }
      }
    }),
    h(G.Input.TextArea, {
      ref: tref,
      'aria-label': 'T'
    })
  ))
  await wait()
  const r = box.querySelector('input')

  is('ref', [ref.current === r, ref.current.tagName, tref.current.tagName], [true, 'INPUT', 'TEXTAREA'])
  is(
    'native_props',
    [
      r.getAttribute('inputmode'),
      r.title,
      r.getAttribute('pattern'),
      r.getAttribute('data-extra'),
      r.getAttribute('data-testid')
    ],
    ['numeric', 'tip', '[0-9]*', 'yes', 'tid']
  )
  r.dispatchEvent(new win.Event('paste', {
    bubbles: true
  }))
  is('native_handler', cref, ['paste'])
  const wrap = r.closest('.gds-field')

  is(
    'wrapper',
    [wrap.classList.contains('outer'), wrap.style.width, r.classList.contains('outer')],
    [true, '123px', false]
  )

  box = mount(win, h(
    'div',
    null,
    h(G.Input, {
      'aria-label': 'D1',
      hint: 'Help',
      nativeProps: {
        'aria-describedby': 'ext1 ext2'
      }
    }),
    h(G.Input, {
      'aria-label': 'D2',
      nativeProps: {
        'aria-describedby': 'ext1'
      }
    }),
    h(G.Input, {
      'aria-label': 'D3',
      error: 'Bad',
      hint: 'Help'
    })
  ))
  await wait()
  const dd = box.querySelectorAll('input')
  const d1 = dd[0].getAttribute('aria-describedby').split(' ')

  is(
    'describedby_merge',
    [
      d1.length,
      d1.indexOf('ext1') === 0,
      d1.indexOf('ext2') === 1,
      !!d.getElementById(d1[2]),
      new Set(d1).size === d1.length
    ],
    [3, true, true, true, true]
  )
  is('describedby_native_only', dd[1].getAttribute('aria-describedby'), 'ext1')
  is('describedby_own_only', !!d.getElementById(dd[2].getAttribute('aria-describedby')), true)

  win = frame('InputNumber')
  d = win.document
  G = win.Grid
  h = win.React.createElement
  const qty = byLabel(win, 'Quantity')
  const btns = qty.closest('.gds-num').querySelectorAll('button')

  is('number_start', [qty.value, qty.getAttribute('role')], ['3', 'spinbutton'])
  btns[0].click()
  await wait()
  btns[0].click()
  await wait()
  btns[0].click()
  await wait()
  is('number_min', [qty.value, btns[0].getAttribute('aria-disabled')], ['1', 'true'])
  btns[1].click()
  await wait()
  is('number_plus', qty.value, '2')
  qty.focus()
  setVal(win, qty, '500')
  qty.blur()
  await wait()
  is('number_max', qty.value, '99')
  const nlog = []

  box = mount(win, h(G.Input.Number, {
    'aria-label': 'N',
    name: 'qty',
    defaultValue: 3,
    onValueChange(v) {
      nlog.push(v)
    }
  }))
  await wait()
  const n = box.querySelector('input[role=spinbutton]')

  key(win, n, 'ArrowUp')
  await wait()
  setVal(win, n, '')
  await wait()
  is('number_shapes', nlog, [4, null])
  key(win, n, 'ArrowUp')
  await wait()
  const hid = box.querySelector('input[type=hidden][name=qty]')

  is('number_hidden', [hid && hid.value, n.getAttribute('name')], ['1', null])
  const seats = byLabel(win, 'Seats')
  const sb = seats.closest('.gds-num').querySelectorAll('button')

  seats.focus()
  sb[1].click()
  key(win, seats, 'ArrowUp')
  setVal(win, seats, '40')
  await wait()
  is('number_locked', [seats.value, d.activeElement === seats, seats.readOnly], ['12', true, true])

  function ptr(el, type) {
    el.dispatchEvent(new win.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      button: 0,
      pointerId: 1,
      pointerType: 'mouse'
    }))
  }

  const kb = mount(win, h(G.Input.Number, {
    'aria-label': 'KB',
    defaultValue: 5,
    min: 0,
    max: 100
  }))

  await wait()
  const kn = kb.querySelector('input')
  const kbtns = kb.querySelectorAll('button')

  kn.focus()
  key(win, kn, 'PageUp')
  await wait()
  is('number_pageup', kn.value, '15')
  key(win, kn, 'End')
  await wait()
  is('number_end', kn.value, '100')
  key(win, kn, 'Home')
  await wait()
  is('number_home', kn.value, '0')
  ptr(kbtns[1], 'pointerdown')
  await wait(900)
  ptr(kbtns[1], 'pointerup')
  is('number_hold', Number(kn.value) > 3, true)
  is('number_aria', [kn.getAttribute('aria-valuemin'), kn.getAttribute('aria-valuemax')], ['0', '100'])
  const price = byLabel(win, 'Unit price')

  is('number_ptbr', price.value, '1.234,50')
  price.focus()
  setVal(win, price, '9876,5')
  price.blur()
  await wait()
  is('number_ptbr_blur', price.value, '9.876,50')
  price.focus()
  key(win, price, 'ArrowUp')
  await wait()
  is('number_ptbr_up', [price.value, price.getAttribute('aria-valuenow')], ['9.877,00', '9877'])

  win = frame('InputOTP')
  d = win.document
  G = win.Grid
  h = win.React.createElement
  const olog = []
  const done = []

  box = mount(win, h(G.Input.OTP, {
    label: 'Code',
    length: 6,
    name: 'code',
    onValueChange(v) {
      olog.push(v)
    },
    onComplete(v) {
      done.push(v)
    }
  }))
  await wait()
  const cells = box.querySelectorAll('.gds-otp-cell')

  setVal(win, cells[0], '123456')
  await wait()
  is(
    'otp_paste',
    [Array.prototype.map.call(cells, (c) => c.value).join(''), olog[olog.length - 1], done],
    ['123456', '123456', ['123456']]
  )
  const otpLabel = box.querySelector('label')

  is(
    'otp_group_labels',
    [box.querySelector('.gds-otp').getAttribute('aria-labelledby') === otpLabel.id, otpLabel.textContent],
    [true, 'Code']
  )
  setVal(win, cells[2], '')
  await wait()
  is('otp_cut', [Array.prototype.map.call(cells, (c) => c.value).join(''), olog[olog.length - 1]], ['12456', '12456'])
  is('otp_hidden', box.querySelector('input[type=hidden][name=code]').value, '12456')
  const oref = win.React.createRef()

  box = mount(win, h(G.Input.OTP, {
    ref: oref,
    length: 4,
    defaultValue: '12',
    locked: true
  }))
  await wait()
  const lc = box.querySelectorAll('.gds-otp-cell')

  is('otp_ref', oref.current === lc[0], true)
  lc[2].focus()
  key(win, lc[1], 'Backspace')
  setVal(win, lc[2], '9')
  await wait()
  is('otp_locked', [Array.prototype.map.call(lc, (c) => c.value).join(''), lc[2].readOnly], ['12', true])
  is('otp_preview_default', d.querySelector('.gds-otp-cell').value, '4')

  async function otp(props) {
    const host = mount(win, h(G.Input.OTP, props))

    await wait()

    return Array.from(host.querySelectorAll('.gds-otp-cell'))
  }

  function stops(list) {
    return list.map((c) => c.tabIndex)
  }

  let tc = await otp({
    length: 6
  })

  is('otp_tab_empty', stops(tc), [0, -1, -1, -1, -1, -1])
  tc[0].focus()
  setVal(win, tc[0], '1')
  await wait()
  is('otp_tab_typed', [stops(tc), d.activeElement === tc[1]], [[0, 0, -1, -1, -1, -1], true])
  setVal(win, tc[0], '123456')
  await wait()
  is('otp_tab_pasted', stops(tc), [0, 0, 0, 0, 0, 0])
  tc = await otp({
    length: 6,
    defaultValue: '123'
  })
  is('otp_tab_partial', stops(tc), [0, 0, 0, 0, -1, -1])
  tc[5].focus()
  await wait()
  is('otp_later_cell_focus', [tc.indexOf(d.activeElement), stops(tc)], [3, [0, 0, 0, 0, -1, -1]])
  key(win, tc[3], 'ArrowLeft')
  await wait()
  is('otp_arrow_left', tc.indexOf(d.activeElement), 2)
  key(win, tc[2], 'ArrowRight')
  await wait()
  is('otp_arrow_right', tc.indexOf(d.activeElement), 3)
  key(win, tc[3], 'ArrowRight')
  await wait()
  is('otp_arrow_right_at_end', tc.indexOf(d.activeElement), 3)
  key(win, tc[3], 'Backspace')
  await wait()
  const filled = tc.filter((c) => c.value).length

  is('otp_backspace', tc.indexOf(d.activeElement), 2)
  is('otp_tab_backspace', stops(tc), tc.map((c, i) => (i <= filled ? 0 : -1)))
  tc = await otp({
    length: 6,
    defaultValue: '123456'
  })
  is('otp_tab_complete', stops(tc), [0, 0, 0, 0, 0, 0])
  tc = await otp({
    length: 4,
    defaultValue: '12',
    locked: true
  })
  is('otp_tab_locked', stops(tc), [0, 0, 0, -1])
  tc = await otp({
    length: 4,
    defaultValue: '1',
    nativeProps: {
      tabIndex: 3
    }
  })
  is('otp_tab_caller', stops(tc), [3, 3, -1, -1])
  tc = await otp({
    length: 4,
    defaultValue: '1',
    nativeProps: {
      tabIndex: -1
    }
  })
  is('otp_tab_caller_negative', stops(tc), [-1, -1, -1, -1])

  win = frame('InputMask')
  d = win.document
  G = win.Grid
  h = win.React.createElement
  const date = byLabel(win, 'Birth date')

  setVal(win, date, '12345678')
  await wait()
  is('mask_typed', date.value, '12/34/5678')
  const hint = d.getElementById(date.getAttribute('aria-describedby'))

  is('mask_raw_hint', hint.textContent, 'Raw value: 12345678')
  const mlog = []

  box = mount(win, h(G.Input.Mask, {
    'aria-label': 'Doc',
    mask: 'cpf',
    onValueChange(rw) {
      mlog.push(rw)
    }
  }))
  await wait()
  const doc = box.querySelector('input')

  setVal(win, doc, '12345678909')
  await wait()
  is(
    'mask_preset',
    [doc.value, doc.placeholder, mlog[mlog.length - 1]],
    ['123.456.789-09', '000.000.000-00', '12345678909']
  )
  box = mount(win, h(
    'div',
    null,
    h(G.Input.Mask, {
      'aria-label': 'Named',
      mask: 'cpf',
      name: 'cpf',
      defaultValue: '12345678909'
    }),
    h(G.Input.Tel, {
      'aria-label': 'NamedTel',
      name: 'tel',
      defaultValue: '11912345678'
    })
  ))
  await wait()
  is(
    'mask_hidden',
    [
      box.querySelector('input[type=hidden][name=cpf]').value,
      box.querySelector('input[type=hidden][name=tel]').value,
      box.querySelectorAll('input[name]:not([type=hidden])').length
    ],
    ['12345678909', '11912345678', 0]
  )
  const mref = win.React.createRef()

  box = mount(win, h(G.Input.Mask, {
    ref: mref,
    'aria-label': 'M',
    mask: '00-00'
  }))
  await wait()
  is('mask_ref', mref.current === box.querySelector('input'), true)
  const lk = byLabel(win, 'Document')

  setVal(win, lk, '00000000000')
  await wait()
  is('mask_locked', [lk.value, lk.readOnly], ['123.456.789-09', true])

  if (failed.length) {
    throw new Error(failed.join(' | '))
  }

  return out
}
