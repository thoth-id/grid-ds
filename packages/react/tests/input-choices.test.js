window.__tests = window.__tests || {}

window.__tests['choices'] = async function () {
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
    const proto = el.tagName === 'SELECT' ? win.HTMLSelectElement.prototype : win.HTMLInputElement.prototype

    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v)
    el.dispatchEvent(new win.Event(el.tagName === 'SELECT' ? 'change' : 'input', {
      bubbles: true
    }))
  }

  function key(win, el, k) {
    const e = new win.KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true
    })

    el.dispatchEvent(e)

    return e
  }

  function keyMod(win, el, k, mods) {
    const e = new win.KeyboardEvent('keydown', Object.assign({
      key: k,
      bubbles: true,
      cancelable: true
    }, mods))

    el.dispatchEvent(e)

    return e
  }

  function mount(win, node) {
    const box = win.document.createElement('div')

    win.document.body.appendChild(box)
    win.ReactDOM.createRoot(box).render(node)

    return box
  }

  function byLabel(win, text) {
    const ls = Array.prototype.filter.call(
      win.document.querySelectorAll('label, legend'),
      (l) => l.textContent === text
    )

    return ls[0]
  }

  function shown(trig) {
    return trig.firstChild.textContent
  }

  function form(win, box) {
    return Array.from(new win.FormData(box.querySelector('form')).entries())
  }

  const plans = [
    {
      value: 'free',
      label: 'Free'
    },
    {
      value: 'pro',
      label: 'Pro'
    },
    {
      value: 'team',
      label: 'Team',
      disabled: true
    },
    {
      value: 'biz',
      label: 'Business'
    }
  ]

  let win = frame('InputSelect')
  let doc = win.document
  let G = win.Grid
  let h = win.React.createElement

  is(
    'select_preview_open',
    [!!doc.querySelector('[role=listbox]'), doc.querySelectorAll('[role=option]').length],
    [true, 8]
  )
  const slog = []
  const sref = win.React.createRef()
  let box = mount(win, h('form', null, h(G.Input.Select, {
    ref: sref,
    'aria-label': 'S',
    name: 'plan',
    options: plans,
    onValueChange(v) {
      slog.push(v)
    }
  })))

  await wait()
  const trig = box.querySelector('[role=combobox]')

  is(
    'select_trigger',
    [trig === sref.current, trig.tagName, trig.getAttribute('aria-expanded'), shown(trig)],
    [true, 'BUTTON', 'false', 'Select']
  )
  is('select_hidden_empty', form(win, box), [['plan', '']])
  key(win, trig, 'ArrowDown')
  await wait()
  const lb = box.querySelector('[role=listbox]')

  is('select_opens', [!!lb, trig.getAttribute('aria-expanded'), doc.activeElement === lb], [true, 'true', true])
  key(win, lb, 'ArrowDown')
  await wait()
  key(win, lb, 'ArrowDown')
  await wait()
  key(win, lb, 'Enter')
  await wait()
  is(
    'select_keyboard',
    [slog, form(win, box), shown(trig), doc.activeElement === trig, !box.querySelector('[role=listbox]')],
    [['biz'], [['plan', 'biz']], 'Business', true, true]
  )
  trig.click()
  await wait()
  key(win, box.querySelector('[role=listbox]'), 'Escape')
  await wait()
  is('select_escape', [!box.querySelector('[role=listbox]'), doc.activeElement === trig], [true, true])
  trig.click()
  await wait()
  box.querySelectorAll('[role=option]')[0].click()
  await wait()
  is('select_click', [slog, shown(trig)], [['biz', 'free'], 'Free'])

  const lkLog = []

  box = mount(win, h('form', null, h(G.Input.Select, {
    'aria-label': 'L',
    name: 'lk',
    locked: true,
    defaultValue: 'pro',
    options: plans,
    onValueChange(v) {
      lkLog.push(v)
    }
  })))
  await wait()
  const lk = box.querySelector('[role=combobox]')

  lk.focus()
  lk.click()
  key(win, lk, 'Enter')
  key(win, lk, 'ArrowDown')
  key(win, lk, ' ')
  await wait()
  is(
    'select_locked',
    [
      doc.activeElement === lk,
      lk.getAttribute('aria-readonly'),
      !box.querySelector('[role=listbox]'),
      lkLog,
      form(win, box),
      lk.closest('.gds-field').classList.contains('is-locked')
    ],
    [true, 'true', true, [], [['lk', 'pro']], true]
  )

  const nlog = []
  const nref = win.React.createRef()

  box = mount(win, h('form', null, h(G.Input.Select, {
    ref: nref,
    native: true,
    name: 'country',
    placeholder: 'Pick one',
    prefix: 'BR',
    options: plans,
    onValueChange(v) {
      nlog.push(v)
    }
  })))
  await wait()
  const nat = box.querySelector('select')

  is(
    'native_attrs',
    [
      nat === nref.current,
      nat.getAttribute('name'),
      nat.value,
      nat.options.length,
      nat.options[0].disabled,
      !!box.querySelector('.gds-addon')
    ],
    [true, 'country', '', 5, true, true]
  )
  setVal(win, nat, 'pro')
  await wait()
  is('native_change', [nlog, nat.value, form(win, box)], [['pro'], 'pro', [['country', 'pro']]])
  box = mount(win, h('form', null, h(G.Input.Select, {
    'aria-label': 'NL',
    native: true,
    name: 'nl',
    locked: true,
    defaultValue: 'free',
    options: plans,
    onValueChange(v) {
      nlog.push(v)
    }
  })))
  await wait()
  const nlk = box.querySelector('select')

  nlk.focus()
  const md = new win.MouseEvent('mousedown', {
    bubbles: true,
    cancelable: true
  })

  nlk.dispatchEvent(md)
  const kd = key(win, nlk, 'ArrowDown')

  setVal(win, nlk, 'biz')
  await wait()
  is(
    'native_locked',
    [
      doc.activeElement === nlk,
      nlk.getAttribute('aria-readonly'),
      md.defaultPrevented,
      kd.defaultPrevented,
      nlk.value,
      nlog,
      form(win, box)
    ],
    [true, 'true', true, true, 'free', ['pro'], [['nl', 'free']]]
  )

  win = frame('InputCombobox')
  doc = win.document
  G = win.Grid
  h = win.React.createElement
  is(
    'combo_preview',
    [
      !!doc.querySelector('[role=listbox]'),
      doc.querySelectorAll('[role=option]').length,
      doc.querySelectorAll('.gds-match').length > 0
    ],
    [true, 4, true]
  )
  const cities = [
    {
      value: 'sp',
      label: 'São Paulo'
    },
    {
      value: 'ssa',
      label: 'Salvador'
    },
    {
      value: 'rj',
      label: 'Rio de Janeiro'
    }
  ]
  const clog = []
  const cref = win.React.createRef()

  box = mount(win, h('form', null, h(G.Input.Combobox, {
    ref: cref,
    'aria-label': 'C',
    name: 'city',
    options: cities,
    onValueChange(v) {
      clog.push(v)
    }
  })))
  await wait()
  const ci = box.querySelector('input[role=combobox]')

  is('combo_ref', [ci === cref.current, ci.getAttribute('name'), form(win, box)], [true, null, [['city', '']]])
  setVal(win, ci, 'sao')
  await wait()
  is(
    'combo_filter',
    [box.querySelectorAll('[role=option]').length, box.querySelector('[role=option]').textContent],
    [1, 'São Paulo']
  )
  key(win, ci, 'Enter')
  await wait()
  is(
    'combo_pick',
    [clog, ci.value, form(win, box), !box.querySelector('[role=listbox]')],
    [['sp'], 'São Paulo', [['city', 'sp']], true]
  )
  key(win, ci, 'ArrowDown')
  await wait()
  key(win, ci, 'ArrowDown')
  await wait()
  key(win, ci, 'Enter')
  await wait()
  is('combo_arrows', [clog, ci.value], [['sp', 'ssa'], 'Salvador'])
  setVal(win, ci, '')
  await wait()
  is('combo_clear', [clog, form(win, box)], [['sp', 'ssa', null], [['city', '']]])
  setVal(win, ci, 'zzz')
  await wait()
  is('combo_empty', box.querySelector('[role=presentation].gds-empty').textContent, 'No results')
  ci.focus()
  ci.blur()
  await wait()
  is('combo_blur_restores', ci.value, '')
  const clk = []

  box = mount(win, h('form', null, h(G.Input.Combobox, {
    'aria-label': 'CL',
    name: 'c',
    locked: true,
    defaultValue: 'rj',
    options: cities,
    onValueChange(v) {
      clk.push(v)
    }
  })))
  await wait()
  const cl = box.querySelector('input[role=combobox]')

  cl.focus()
  cl.click()
  key(win, cl, 'ArrowDown')
  setVal(win, cl, 'sal')
  await wait()
  is(
    'combo_locked',
    [
      doc.activeElement === cl,
      cl.readOnly,
      cl.getAttribute('aria-readonly'),
      cl.value,
      !box.querySelector('[role=listbox]'),
      clk,
      form(win, box)
    ],
    [true, true, 'true', 'Rio de Janeiro', true, [], [['c', 'rj']]]
  )

  win = frame('InputMultiSelect')
  doc = win.document
  G = win.Grid
  h = win.React.createElement
  is(
    'multi_preview',
    [!!doc.querySelector('[role=listbox][aria-multiselectable]'), doc.querySelectorAll('.gds-tag').length],
    [true, 8]
  )
  const teams = [
    {
      value: 'design',
      label: 'Design'
    },
    {
      value: 'eng',
      label: 'Engineering'
    },
    {
      value: 'fin',
      label: 'Finance'
    }
  ]
  const mlog = []
  const mref = win.React.createRef()

  box = mount(win, h('form', null, h(G.Input.MultiSelect, {
    ref: mref,
    'aria-label': 'M',
    name: 'team',
    options: teams,
    defaultValue: ['design'],
    onValueChange(v) {
      mlog.push(v)
    }
  })))
  await wait()
  const mi = box.querySelector('input[role=combobox]')

  is('multi_start', [mi === mref.current, mi.getAttribute('name'), form(win, box)], [true, null, [['team', 'design']]])
  setVal(win, mi, 'fin')
  await wait()
  key(win, mi, 'Enter')
  await wait()
  is('multi_add', [mlog, form(win, box)], [[['design', 'fin']], [['team', 'design'], ['team', 'fin']]])
  key(win, mi, 'Backspace')
  await wait()
  is('multi_backspace', [mlog[1], form(win, box)], [['design'], [['team', 'design']]])
  box.querySelector('.gds-tag-x').click()
  await wait()
  is('multi_remove', [mlog[2], form(win, box), box.querySelectorAll('.gds-tag').length], [[], [], 0])
  const mk = []

  box = mount(win, h('form', null, h(G.Input.MultiSelect, {
    'aria-label': 'ML',
    name: 't',
    locked: true,
    options: teams,
    defaultValue: ['eng'],
    onValueChange(v) {
      mk.push(v)
    }
  })))
  await wait()
  const ml = box.querySelector('input[role=combobox]')

  ml.focus()
  setVal(win, ml, 'des')
  key(win, ml, 'Backspace')
  key(win, ml, 'ArrowDown')
  await wait()
  is(
    'multi_locked',
    [
      doc.activeElement === ml,
      ml.readOnly,
      ml.getAttribute('aria-readonly'),
      box.querySelectorAll('.gds-tag-x').length,
      !box.querySelector('[role=listbox]'),
      mk,
      form(win, box)
    ],
    [true, true, 'true', 0, true, [], [['t', 'eng']]]
  )

  win = frame('InputCheckbox')
  doc = win.document
  G = win.Grid
  h = win.React.createElement
  const parent = doc.querySelector('input[type=checkbox][aria-checked=mixed]')

  is(
    'checkbox_preview_mixed',
    [!!parent, parent && parent.indeterminate, parent && parent.checked],
    [true, true, false]
  )
  const kl = []
  const kref = win.React.createRef()

  box = mount(win, h('form', null, h(G.Input.Checkbox, {
    ref: kref,
    'aria-label': 'K',
    name: 'terms',
    onValueChange(v) {
      kl.push(v)
    }
  })))
  await wait()
  const cb = box.querySelector('input')

  is(
    'checkbox_start',
    [cb === kref.current, cb.checked, cb.indeterminate, cb.getAttribute('aria-checked'), form(win, box)],
    [true, false, false, null, []]
  )
  cb.click()
  await wait()
  is('checkbox_on', [kl, cb.checked, form(win, box)], [[true], true, [['terms', 'on']]])
  cb.click()
  await wait()
  is('checkbox_off', [kl, cb.checked], [[true, false], false])
  const nl = []

  box = mount(win, h('form', null, h(G.Input.Checkbox, {
    'aria-label': 'N',
    defaultValue: null,
    onValueChange(v) {
      nl.push(v)
    }
  })))
  await wait()
  const nu = box.querySelector('input')

  is('checkbox_null', [nu.indeterminate, nu.getAttribute('aria-checked'), nu.checked], [true, 'mixed', false])
  nu.click()
  await wait()
  is(
    'checkbox_null_click',
    [nl, nu.checked, nu.indeterminate, nu.getAttribute('aria-checked')],
    [[true], true, false, null]
  )
  const ctl = []

  function Ctl() {
    const s = win.React.useState(null)

    return h(G.Input.Checkbox, {
      'aria-label': 'CT',
      value: s[0],
      onValueChange(v) {
        ctl.push(v)
        s[1](v)
      }
    })
  }

  box = mount(win, h(Ctl))
  await wait()
  const ct = box.querySelector('input')

  is('checkbox_controlled_null', [ct.indeterminate, ct.getAttribute('aria-checked')], [true, 'mixed'])
  ct.click()
  await wait()
  ct.click()
  await wait()
  is('checkbox_controlled_cycle', [ctl, ct.checked, ct.indeterminate], [[true, false], false, false])
  const ll = []

  box = mount(win, h(
    'form',
    null,
    h(G.Input.Checkbox, {
      'aria-label': 'LK',
      name: 'lk',
      locked: true,
      defaultValue: true,
      onValueChange(v) {
        ll.push(v)
      }
    }),
    h(G.Input.Checkbox, {
      'aria-label': 'LM',
      locked: true,
      defaultValue: null,
      onValueChange(v) {
        ll.push(v)
      }
    })
  ))
  await wait()
  const lc = box.querySelectorAll('input')

  lc[0].focus()
  lc[0].click()
  lc[1].click()
  await wait()
  is(
    'checkbox_locked',
    [
      ll,
      lc[0].checked,
      lc[1].indeterminate,
      lc[1].getAttribute('aria-checked'),
      lc[0].getAttribute('aria-readonly'),
      form(win, box)
    ],
    [[], true, true, 'mixed', 'true', [['lk', 'on']]]
  )
  lc[0].focus()
  is('checkbox_locked_focus', doc.activeElement === lc[0], true)
  box = mount(win, h('form', null, h(G.Input.Checkbox, {
    'aria-label': 'D',
    name: 'd',
    disabled: true,
    defaultValue: true
  })))
  await wait()
  is('checkbox_disabled', [box.querySelector('input').disabled, form(win, box)], [true, []])

  const wl = []
  const wref = win.React.createRef()

  box = mount(win, h('form', null, h(G.Input.Switch, {
    ref: wref,
    label: 'Alerts',
    name: 'alerts',
    onValueChange(v) {
      wl.push(v)
    }
  })))
  await wait()
  const sw = box.querySelector('button[role=switch]')

  is(
    'switch_start',
    [
      sw === wref.current,
      sw.getAttribute('aria-checked'),
      sw.getAttribute('name'),
      form(win, box),
      byLabel(win, 'Alerts').htmlFor === sw.id
    ],
    [true, 'false', null, [], true]
  )
  sw.click()
  await wait()
  is('switch_on', [wl, sw.getAttribute('aria-checked'), form(win, box)], [[true], 'true', [['alerts', 'on']]])
  sw.click()
  await wait()
  is('switch_off', [wl, form(win, box)], [[true, false], []])
  const sk = []

  box = mount(win, h('form', null, h(G.Input.Switch, {
    'aria-label': 'SL',
    name: 'sl',
    locked: true,
    defaultValue: true,
    onValueChange(v) {
      sk.push(v)
    }
  })))
  await wait()
  const sl = box.querySelector('button[role=switch]')

  sl.focus()
  sl.click()
  key(win, sl, 'Enter')
  await wait()
  is(
    'switch_locked',
    [doc.activeElement === sl, sl.getAttribute('aria-readonly'), sl.getAttribute('aria-checked'), sk, form(win, box)],
    [true, 'true', 'true', [], [['sl', 'on']]]
  )

  win = frame('InputRadio')
  doc = win.document
  G = win.Grid
  h = win.React.createElement
  const rl = []
  const rref = win.React.createRef()
  const rp = [
    {
      value: 'a',
      label: 'Alpha'
    },
    {
      value: 'b',
      label: 'Beta',
      disabled: true
    },
    {
      value: 'c',
      label: 'Gamma'
    }
  ]

  box = mount(win, h('form', null, h(G.Input.Radio, {
    ref: rref,
    label: 'Greek',
    name: 'g',
    options: rp,
    onValueChange(v) {
      rl.push(v)
    }
  })))
  await wait()
  const rs = box.querySelectorAll('input[type=radio]')
  const fs = box.querySelector('fieldset')

  is(
    'radio_start',
    [rs.length, fs.getAttribute('role'), rs[0] === rref.current, rs[1].disabled, form(win, box), rs[0].name],
    [3, 'radiogroup', true, true, [], 'g']
  )
  rs[2].click()
  await wait()
  is('radio_pick', [rl, rs[2].checked, form(win, box)], [['c'], true, [['g', 'c']]])
  rs[0].click()
  await wait()
  is('radio_pick_again', [rl, rs[2].checked], [['c', 'a'], false])
  const rk = []

  box = mount(win, h('form', null, h(G.Input.Radio, {
    label: 'Locked greek',
    name: 'lg',
    locked: true,
    defaultValue: 'a',
    options: rp,
    onValueChange(v) {
      rk.push(v)
    }
  })))
  await wait()
  const lr = box.querySelectorAll('input[type=radio]')

  lr[0].focus()
  lr[2].click()
  const rkd = key(win, lr[0], 'ArrowDown')

  await wait()
  is(
    'radio_locked',
    [
      doc.activeElement === lr[0],
      box.querySelector('fieldset').getAttribute('aria-readonly'),
      lr[0].checked,
      lr[2].checked,
      rk,
      rkd.defaultPrevented,
      form(win, box)
    ],
    [true, 'true', true, false, [], true, [['lg', 'a']]]
  )
  const rn = mount(win, h(G.Input.Radio, {
    label: 'None yet',
    options: rp
  }))

  await wait()
  is('radio_null', [rn.querySelectorAll('input:checked').length, rn.querySelector('input').checked], [0, false])

  win = frame('InputRadio')
  doc = win.document
  G = win.Grid
  h = win.React.createElement
  const op = [
    {
      value: 'x',
      label: 'X',
      description: 'First'
    },
    {
      value: 'y',
      label: 'Y'
    },
    {
      value: 'z',
      label: 'Z',
      disabled: true
    }
  ]

  is(
    'radio_preview_layouts',
    [doc.querySelectorAll('.gds-check-cells').length > 0, doc.querySelectorAll('.gds-check-cell').length > 0],
    [true, true]
  )
  const xl = []
  const xref = win.React.createRef()

  box = mount(win, h('form', null, h(G.Input.Radio, {
    ref: xref,
    label: 'One',
    layout: 'cells',
    name: 'one',
    minWidth: 120,
    options: op,
    onValueChange(v) {
      xl.push(v)
    }
  })))
  await wait()
  const xs = box.querySelectorAll('input')
  const grid = box.querySelector('.gds-check-cells')

  is(
    'radio_cells_shape',
    [
      xs[0].type,
      xs[0] === xref.current,
      box.querySelector('fieldset').getAttribute('role'),
      box.querySelectorAll('label.gds-check-cell').length,
      box.querySelectorAll('label.gds-check').length,
      box.querySelector('.gds-check-desc').textContent,
      box.querySelector('.gds-check-cell .gds-check-label').textContent,
      xs[2].disabled,
      grid.style.getPropertyValue('--gds-min')
    ],
    ['radio', true, 'radiogroup', 3, 0, 'First', 'X', true, '120px']
  )
  const dm = mount(win, h(G.Input.Radio, {
    layout: 'cells',
    options: op
  }))

  await wait()
  is('radio_cells_default_min', dm.querySelector('.gds-check-cells').style.getPropertyValue('--gds-min'), '')
  xs[1].click()
  await wait()
  is('radio_cells_pick', [xl, xs[1].checked, form(win, box)], [['y'], true, [['one', 'y']]])
  xs[0].focus()
  const xd = key(win, xs[0], 'ArrowDown')

  await wait()
  is('radio_cells_arrows_native', [xd.defaultPrevented, xref.current === xs[1]], [false, true])
  const rls = mount(win, h(G.Input.Radio, {
    label: 'List',
    options: op
  }))

  await wait()
  is(
    'radio_list_default',
    [
      rls.querySelectorAll('label.gds-check').length,
      rls.querySelectorAll('.gds-check-cells').length,
      rls.querySelector('.gds-check-desc').textContent,
      rls.querySelector('.gds-check-text .gds-check-label').textContent
    ],
    [3, 0, 'First', 'X']
  )
  const hz = mount(win, h(G.Input.Radio, {
    layout: 'cells',
    orientation: 'horizontal',
    options: op
  }))

  await wait()
  is('radio_cells_ignores_orientation', hz.querySelector('fieldset').className, 'gds-check-group')
  const cx = []

  box = mount(win, h(
    'form',
    null,
    h(G.Input.Radio, {
      label: 'Locked one',
      layout: 'cells',
      name: 'lo',
      locked: true,
      defaultValue: 'y',
      options: op,
      onValueChange(v) {
        cx.push(v)
      }
    }),
    h(G.Input.Checkbox, {
      label: 'Locked many',
      layout: 'cells',
      name: 'lm',
      locked: true,
      defaultValue: ['x', 'y'],
      options: op,
      onValueChange(v) {
        cx.push(v)
      }
    })
  ))
  await wait()
  const lcs = box.querySelectorAll('input')

  lcs[0].focus()
  lcs[2].click()
  lcs[3].click()
  lcs[4].click()
  const ckd = key(win, lcs[0], 'ArrowDown')

  await wait()
  is(
    'cells_locked',
    [
      doc.activeElement === lcs[0],
      cx,
      ckd.defaultPrevented,
      lcs[1].checked,
      lcs[3].checked,
      lcs[4].checked,
      lcs[3].getAttribute('aria-readonly'),
      form(win, box)
    ],
    [true, [], true, true, true, true, 'true', [['lo', 'y'], ['lm', 'x'], ['lm', 'y']]]
  )

  const rrq = []

  box = mount(win, h(
    G.Form,
    {
      onSubmit(v) {
        rrq.push(v)
      }
    },
    h(G.Input.Radio, {
      label: 'Pay',
      layout: 'cells',
      name: 'pay',
      required: true,
      options: op
    }),
    h('button', { type: 'submit' }, 'Go')
  ))
  await wait()
  box.querySelector('button').click()
  await wait(150)
  is(
    'radio_cells_form_required',
    [rrq.length, box.querySelector('.gds-error').textContent],
    [0, 'This field is required']
  )
  box.querySelectorAll('input')[0].click()
  await wait()
  box.querySelector('button').click()
  await wait(150)
  is('radio_cells_form_submit', rrq, [{ pay: 'x' }])

  win = frame('InputCheckbox')
  doc = win.document
  G = win.Grid
  h = win.React.createElement
  is(
    'checkbox_preview_groups',
    [doc.querySelectorAll('fieldset .gds-check').length > 0, doc.querySelectorAll('.gds-check-cell').length > 0],
    [true, true]
  )
  const ml2 = []
  const gref = win.React.createRef()

  box = mount(win, h('form', null, h(G.Input.Checkbox, {
    ref: gref,
    label: 'Many',
    name: 'many',
    options: op,
    defaultValue: ['x'],
    onValueChange(v) {
      ml2.push(v)
    }
  })))
  await wait()
  const ms = box.querySelectorAll('input')

  is(
    'checkbox_group_list_start',
    [
      ms[0].type,
      ms[0].checked,
      ms[0] === gref.current,
      box.querySelector('fieldset').getAttribute('role'),
      box.querySelector('legend').textContent,
      box.querySelectorAll('label.gds-check').length,
      box.querySelector('.gds-check-desc').textContent,
      ms[2].disabled,
      form(win, box)
    ],
    ['checkbox', true, true, null, 'Many', 3, 'First', true, [['many', 'x']]]
  )
  ms[1].click()
  await wait()
  is('checkbox_group_add', [ml2, form(win, box)], [[['x', 'y']], [['many', 'x'], ['many', 'y']]])
  ms[0].click()
  await wait()
  is('checkbox_group_remove', [ml2[1], form(win, box)], [['y'], [['many', 'y']]])
  ms[0].focus()
  const sp = key(win, ms[0], ' ')

  ms[0].click()
  await wait()
  is('checkbox_group_space', [sp.defaultPrevented, ml2[2]], [false, ['y', 'x']])

  const cgl = []

  box = mount(win, h('form', null, h(G.Input.Checkbox, {
    label: 'Cells',
    layout: 'cells',
    name: 'cells',
    minWidth: 140,
    options: op,
    onValueChange(v) {
      cgl.push(v)
    }
  })))
  await wait()
  const cs = box.querySelectorAll('input')

  is(
    'checkbox_cells_start',
    [
      cs.length,
      box.querySelectorAll('label.gds-check-cell').length,
      box.querySelector('.gds-check-cells').style.getPropertyValue('--gds-min'),
      cs[0].checked,
      form(win, box)
    ],
    [3, 3, '140px', false, []]
  )
  cs[1].click()
  await wait()
  cs[0].click()
  await wait()
  is('checkbox_cells_toggle', [cgl, form(win, box)], [[['y'], ['y', 'x']], [['cells', 'x'], ['cells', 'y']]])

  function Ctl2() {
    const s = win.React.useState(['x'])

    return h(G.Input.Checkbox, {
      label: 'Ctl',
      options: op,
      value: s[0],
      onValueChange(v) {
        cgl.push(['ctl'].concat(v))
        s[1](v)
      }
    })
  }

  box = mount(win, h(Ctl2))
  await wait()
  const c2 = box.querySelectorAll('input')

  c2[1].click()
  await wait()
  is('checkbox_group_controlled', [cgl[cgl.length - 1], c2[0].checked, c2[1].checked], [['ctl', 'x', 'y'], true, true])

  const gfl = []

  box = mount(win, h(
    G.Form,
    {
      initialValues: { tags: ['y'] },
      onSubmit(v) {
        gfl.push(v)
      }
    },
    h(G.Input.Checkbox, {
      label: 'Tags',
      name: 'tags',
      required: true,
      options: op
    }),
    h(G.Input.Checkbox, {
      label: 'Agree',
      name: 'agree'
    }),
    h('button', { type: 'submit' }, 'Go')
  ))
  await wait()
  const gi = box.querySelectorAll('input')

  gi[1].click()
  gi[3].click()
  await wait()
  box.querySelector('button').click()
  await wait(150)
  is('checkbox_group_form_empty_required', [gfl.length, box.querySelector('.gds-error').textContent], [0, 'This field is required'])
  gi[0].click()
  await wait()
  box.querySelector('button').click()
  await wait(150)
  is('checkbox_group_form_submit', gfl, [{ tags: ['x'], agree: true }])

  box = mount(win, h(
    G.Form,
    {
      onSubmit() { }
    },
    h(G.Input.Checkbox, {
      label: 'Cells form',
      layout: 'cells',
      name: 'cf',
      required: true,
      options: op
    }),
    h('button', { type: 'submit' }, 'Go')
  ))
  await wait()
  box.querySelector('button').click()
  await wait(150)
  is('checkbox_cells_form_required', box.querySelector('.gds-error').textContent, 'This field is required')

  const bx = mount(win, h(G.Input.Checkbox, {
    label: 'Single',
    defaultValue: null
  }))

  await wait()
  is(
    'checkbox_single_unchanged',
    [bx.querySelectorAll('fieldset').length, bx.querySelector('input').indeterminate, bx.querySelector('input').type],
    [0, true, 'checkbox']
  )

  win = frame('TilePicker')
  doc = win.document
  G = win.Grid
  h = win.React.createElement
  const tiles = [
    {
      value: 'a',
      label: 'Alpha'
    },
    {
      value: 'b',
      label: 'Beta'
    },
    {
      value: 'c',
      label: 'Gamma'
    }
  ]

  function Reset() {
    const api = G.useForm()

    return h('button', {
      id: 'reset',
      type: 'button',
      onClick() {
        api.reset()
      }
    }, 'Reset')
  }

  const tsub = []

  box = mount(win, h(
    G.Form,
    {
      initialValues: { one: 'b' },
      onSubmit(v) {
        tsub.push(v)
      }
    },
    h(G.TilePicker, {
      label: 'One',
      name: 'one',
      items: tiles
    }),
    h(G.TilePicker, {
      label: 'Many',
      name: 'many',
      multiple: true,
      items: tiles
    }),
    h('button', {
      id: 'go',
      type: 'submit'
    }, 'Go'),
    h(Reset)
  ))
  await wait()
  const tg = box.querySelectorAll('.gds-tiles')

  is(
    'tile_form_start',
    [
      tg[0].querySelector('.gds-tile[aria-checked=true]').getAttribute('data-v'),
      tg[1].querySelectorAll('.gds-tile[aria-checked=true]').length,
      tg[1].getAttribute('role'),
      tg[1].querySelector('.gds-tile').getAttribute('role')
    ],
    ['b', 0, 'group', 'checkbox']
  )
  tg[0].querySelectorAll('.gds-tile')[2].click()
  await wait()
  tg[1].querySelectorAll('.gds-tile')[0].click()
  await wait()
  tg[1].querySelectorAll('.gds-tile')[1].click()
  await wait()
  tg[1].querySelectorAll('.gds-tile')[0].click()
  await wait()
  box.querySelector('#go').click()
  await wait(150)
  is('tile_form_submit', tsub, [{ one: 'c', many: ['b'] }])
  is(
    'tile_form_hidden',
    form(win, box),
    [['one', 'c'], ['many', 'b']]
  )
  box.querySelector('#reset').click()
  await wait()
  const tr = box.querySelectorAll('.gds-tiles')

  is(
    'tile_form_reset',
    [
      tr[0].querySelector('.gds-tile[aria-checked=true]').getAttribute('data-v'),
      tr[1].querySelectorAll('.gds-tile[aria-checked=true]').length,
      form(win, box)
    ],
    ['b', 0, [['one', 'b']]]
  )

  const treq = []

  box = mount(win, h(
    G.Form,
    {
      onSubmit(v) {
        treq.push(v)
      }
    },
    h(G.TilePicker, {
      label: 'Req',
      name: 'req',
      required: true,
      items: tiles
    }),
    h(G.TilePicker, {
      label: 'ReqMany',
      name: 'reqm',
      multiple: true,
      required: true,
      items: tiles
    }),
    h('button', { type: 'submit' }, 'Go')
  ))
  await wait()
  box.querySelector('button[type=submit]').click()
  await wait(150)
  is(
    'tile_form_required',
    [treq.length, Array.from(box.querySelectorAll('.gds-error')).map((n) => n.textContent)],
    [0, ['This field is required', 'This field is required']]
  )
  box.querySelectorAll('.gds-tiles')[0].querySelector('.gds-tile').click()
  box.querySelectorAll('.gds-tiles')[1].querySelector('.gds-tile').click()
  await wait()
  box.querySelector('button[type=submit]').click()
  await wait(150)
  is('tile_form_required_ok', treq, [{ req: 'a', reqm: ['a'] }])

  const tpl = []

  box = mount(win, h('form', null,
    h(G.TilePicker, {
      label: 'Plain one',
      name: 'p1',
      defaultValue: 'c',
      items: tiles
    }),
    h(G.TilePicker, {
      label: 'Plain many',
      name: 'pm',
      multiple: true,
      defaultValue: ['a', 'c'],
      items: tiles,
      onValueChange(v) {
        tpl.push(v)
      }
    })
  ))
  await wait()
  is('tile_plain_form', form(win, box), [['p1', 'c'], ['pm', 'a'], ['pm', 'c']])
  box.querySelectorAll('.gds-tiles')[1].querySelectorAll('.gds-tile')[0].click()
  await wait()
  is('tile_multiple_toggle', [tpl, form(win, box)], [[['c']], [['p1', 'c'], ['pm', 'c']]])

  const tlk = []

  box = mount(win, h('form', null, h(G.TilePicker, {
    label: 'Locked',
    name: 'lk',
    locked: true,
    defaultValue: 'a',
    items: tiles,
    onValueChange(v) {
      tlk.push(v)
    }
  })))
  await wait()
  const lt = box.querySelectorAll('.gds-tile')

  lt[1].click()
  lt[0].focus()
  key(win, lt[0], 'ArrowRight')
  await wait()
  is(
    'tile_locked',
    [tlk, lt[0].getAttribute('aria-checked'), box.querySelector('.gds-tiles').getAttribute('aria-readonly'), form(win, box)],
    [[], 'true', 'true', [['lk', 'a']]]
  )

  win = frame('InputSlider')
  doc = win.document
  G = win.Grid
  h = win.React.createElement
  const vl = []
  const vref = win.React.createRef()

  box = mount(win, h('form', null, h(G.Input.Slider, {
    ref: vref,
    label: 'Level',
    name: 'level',
    min: 10,
    max: 50,
    step: 5,
    defaultValue: 20,
    onValueChange(v) {
      vl.push(v)
    }
  })))
  await wait()
  const rg = box.querySelector('input[type=range]')

  is(
    'slider_attrs',
    [
      rg === vref.current,
      rg.min,
      rg.max,
      rg.step,
      rg.value,
      rg.getAttribute('name'),
      box.querySelector('output').textContent,
      form(win, box)
    ],
    [true, '10', '50', '5', '20', 'level', '20', [['level', '20']]]
  )
  setVal(win, rg, '35')
  await wait()
  is('slider_change', [vl, box.querySelector('output').textContent, form(win, box)], [[35], '35', [['level', '35']]])
  const vk = []

  box = mount(win, h('form', null, h(G.Input.Slider, {
    'aria-label': 'LS',
    name: 'ls',
    locked: true,
    defaultValue: 30,
    onValueChange(v) {
      vk.push(v)
    }
  })))
  await wait()
  const lg = box.querySelector('input[type=range]')

  lg.focus()
  const gk = key(win, lg, 'ArrowRight')
  const gm = new win.MouseEvent('mousedown', {
    bubbles: true,
    cancelable: true
  })

  lg.dispatchEvent(gm)
  setVal(win, lg, '80')
  await wait()
  is(
    'slider_locked',
    [
      doc.activeElement === lg,
      lg.getAttribute('aria-readonly'),
      lg.value,
      vk,
      gk.defaultPrevented,
      gm.defaultPrevented,
      form(win, box)
    ],
    [true, 'true', '30', [], true, true, [['ls', '30']]]
  )
  const fm = mount(win, h(G.Input.Slider, {
    label: 'Money',
    defaultValue: 5,
    format(v) {
      return 'R$ ' + v
    }
  }))

  await wait()
  is('slider_format', fm.querySelector('output').textContent, 'R$ 5')

  const nc = []
  const nm = []

  function nprops(tag) {
    return {
      onClick() {
        nc.push(tag)
      },
      onMouseDown() {
        nm.push(tag)
      }
    }
  }

  const chain = mount(win, h(
    'form',
    null,
    h(G.Input.Switch, {
      'aria-label': 'cs',
      nativeProps: nprops('switch')
    }),
    h(G.Input.Select, {
      'aria-label': 'cl',
      options: plans,
      nativeProps: nprops('select')
    }),
    h(G.Input.Select, {
      'aria-label': 'cn',
      native: true,
      options: plans,
      nativeProps: nprops('native')
    }),
    h(G.Input.Combobox, {
      'aria-label': 'cc',
      options: cities,
      nativeProps: nprops('combo')
    }),
    h(G.Input.Slider, {
      'aria-label': 'cr',
      nativeProps: nprops('slider')
    })
  ))

  await wait()
  chain.querySelector('button[role=switch]').click()
  chain.querySelector('button[role=combobox]').click()
  chain.querySelector('input[role=combobox]').click()
  for (const sel of ['select.gds-native-select', 'input[type=range]']) {
    chain
      .querySelector(sel)
      .dispatchEvent(new win.MouseEvent('mousedown', {
        bubbles: true,
        cancelable: true
      }))
  }
  await wait()
  is(
    'chain_native_handlers',
    [
      nc,
      nm,
      chain.querySelector('button[role=switch]').getAttribute('aria-checked'),
      !!chain.querySelector('[role=listbox]')
    ],
    [['switch', 'select', 'combo'], ['native', 'slider'], 'true', true]
  )

  const lockedKeys = mount(win, h(
    'form',
    null,
    h(G.Input.Slider, {
      'aria-label': 'k1',
      locked: true
    }),
    h(G.Input.Select, {
      'aria-label': 'k2',
      native: true,
      locked: true,
      options: plans
    }),
    h(G.Input.Radio, {
      label: 'k3',
      locked: true,
      options: rp
    }),
    h(G.Input.Radio, {
      label: 'k4',
      layout: 'cells',
      locked: true,
      options: op
    }),
    h(G.Input.Checkbox, {
      label: 'k5',
      locked: true,
      options: op
    })
  ))

  await wait()
  const lks = [
    lockedKeys.querySelector('input[type=range]'),
    lockedKeys.querySelector('select'),
    lockedKeys.querySelector('.gds-check-group input'),
    lockedKeys.querySelector('.gds-check-cells input'),
    lockedKeys.querySelectorAll('.gds-check-group')[2].querySelector('input')
  ]
  const kr = lks.map((el) => [
    key(win, el, 'ArrowDown').defaultPrevented,
    key(win, el, 'Home').defaultPrevented,
    key(win, el, ' ').defaultPrevented,
    keyMod(win, el, 'c', {
      ctrlKey: true
    }).defaultPrevented,
    keyMod(win, el, 'r', {
      metaKey: true
    }).defaultPrevented,
    keyMod(win, el, 'ArrowDown', {
      altKey: true
    }).defaultPrevented,
    key(win, el, 'Tab').defaultPrevented,
    key(win, el, 'Escape').defaultPrevented,
    key(win, el, 'Enter').defaultPrevented,
    key(win, el, 'a').defaultPrevented
  ])

  is(
    'locked_keys',
    kr,
    [
      [true, true, true, false, false, false, false, false, false, false],
      [true, true, true, false, false, false, false, false, false, true],
      [true, true, true, false, false, false, false, false, false, false],
      [true, true, true, false, false, false, false, false, false, false],
      [true, true, true, false, false, false, false, false, false, false]
    ]
  )

  const cw = mount(win, h(
    'form',
    null,
    h(G.Input.Combobox, {
      'aria-label': 'tab',
      options: cities
    }),
    h(
      'button',
      {
        type: 'button',
        id: 'after-combo'
      },
      'after'
    )
  ))

  await wait()
  const tc = cw.querySelector('input[role=combobox]')

  tc.focus()
  tc.click()
  await wait()
  const openBefore = !!cw.querySelector('[role=listbox]')

  cw.querySelector('#after-combo').focus()
  await wait()
  is('combo_tab_closes', [openBefore, !!cw.querySelector('[role=listbox]')], [true, false])

  const msb = mount(win, h(G.Input.MultiSelect, {
    'aria-label': 'X',
    options: teams,
    defaultValue: ['design']
  }))

  await wait()
  msb.querySelector('.gds-tag-x > span').click()
  await wait()
  is(
    'multi_tag_icon_no_open',
    [!!msb.querySelector('[role=listbox]'), msb.querySelectorAll('.gds-tag').length],
    [false, 0]
  )

  const sv = mount(win, h(G.Input.Slider, {
    'aria-label': 'F',
    defaultValue: 5,
    format(v) {
      return 'R$ ' + v
    }
  }))

  await wait()
  is('slider_valuetext', sv.querySelector('input').getAttribute('aria-valuetext'), 'R$ 5')

  if (failed.length) {
    throw new Error(failed.join(' | '))
  }

  return out
}
