window.__tests = window.__tests || {}
window.__expectFalse = window.__expectFalse || {}

window.__expectFalse['code_editor'] = null

window.__tests['code_editor'] = async function () {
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
    el.focus()
    Object.getOwnPropertyDescriptor(win.HTMLTextAreaElement.prototype, 'value').set.call(el, v)
    el.dispatchEvent(new win.InputEvent('input', {
      bubbles: true,
      inputType: 'insertText'
    }))
  }

  // Returns true when the event was not cancelled.
  function key(win, el, k, opts) {
    return el.dispatchEvent(new win.KeyboardEvent('keydown', Object.assign({
      key: k,
      bubbles: true,
      cancelable: true
    }, opts)))
  }

  function mount(win, node) {
    const box = win.document.createElement('div')

    win.document.body.appendChild(box)
    win.ReactDOM.createRoot(box).render(node)

    return box
  }

  function byLabel(win, text, root) {
    const ls = Array.prototype.filter.call(
      (root || win.document).querySelectorAll('label'),
      (l) => l.textContent === text
    )

    return ls[0] && win.document.getElementById(ls[0].htmlFor)
  }

  function described(win, el) {
    return (el.getAttribute('aria-describedby') || '')
      .split(' ')
      .filter(Boolean)
      .map((id) => {
        const n = win.document.getElementById(id)

        return n ? n.textContent : null
      })
  }

  function select(el, a, b) {
    el.focus()
    el.setSelectionRange(a, b === undefined ? a : b)
  }

  const win = frame('CodeEditor')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement

  let edit = G.codeIndent('ab', 1, 1, 2)

  is('core_indent_caret', [edit.value, edit.start, edit.end], ['a  b', 3, 3])
  edit = G.codeIndent('a\nb\n\nc', 0, 3, 2)
  is('core_indent_block', [edit.value, edit.start, edit.end], ['  a\n  b\n\nc', 0, 7])
  edit = G.codeIndent('a\nb\n\nc', 0, 6, 2)
  is('core_indent_skips_empty', edit.value, '  a\n  b\n\n  c')
  edit = G.codeIndent('a\nb', 0, 2, 2)
  is('core_indent_stops_at_line_start', [edit.value, edit.end], ['  a\nb', 4])
  edit = G.codeOutdent('    a\n  b', 0, 9, 2)
  is('core_outdent_block', [edit.value, edit.start, edit.end], ['  a\nb', 0, 5])
  edit = G.codeOutdent('  a', 1, 1, 2)
  is('core_outdent_caret_in_indent', [edit.value, edit.start], ['a', 0])
  edit = G.codeOutdent('\ta', 2, 2, 2)
  is('core_outdent_tab', [edit.value, edit.start], ['a', 1])
  edit = G.codeOutdent('a', 1, 1, 2)
  is('core_outdent_nothing', [edit.value, edit.start], ['a', 1])
  edit = G.codeNewline('  foo', 5, 5)
  is('core_newline_indent', [edit.value, edit.start], ['  foo\n  ', 8])
  edit = G.codeNewline('  foo', 1, 1)
  is('core_newline_inside_indent', [edit.value, edit.start], [' \n  foo', 3])
  edit = G.codeNewline('ab', 1, 2)
  is('core_newline_replaces_selection', [edit.value, edit.start], ['a\n', 2])
  is(
    'core_diff',
    [G.codeDiff('abcd', 'abXcd'), G.codeDiff('abXcd', 'abcd'), G.codeDiff('abc', 'abc')],
    [
      {
        end: 2,
        insert: 'X',
        start: 2
      },
      {
        end: 3,
        insert: '',
        start: 2
      },
      {
        end: 3,
        insert: '',
        start: 3
      }
    ]
  )

  const log = []
  const box = mount(win, h(G.CodeEditor, {
    'aria-label': 'Config',
    defaultValue: 'a',
    onValueChange(v) {
      log.push(v)
    }
  }))

  await wait()
  const ta = box.querySelector('textarea')

  is(
    'attrs',
    [
      ta.spellcheck,
      ta.getAttribute('autocapitalize'),
      ta.getAttribute('autocorrect'),
      ta.getAttribute('autocomplete'),
      ta.getAttribute('wrap')
    ],
    [false, 'off', 'off', 'off', 'off']
  )
  setVal(win, ta, 'abc')
  await wait()
  is('typing', [ta.value, log[log.length - 1]], ['abc', 'abc'])

  select(ta, 1)
  let notPrevented = key(win, ta, 'Tab')

  await wait()
  is('tab_indents', [notPrevented, ta.value, ta.selectionStart, log[log.length - 1]], [false, 'a  bc', 3, 'a  bc'])
  select(ta, 0, 0)
  key(win, ta, 'Tab', {
    shiftKey: true
  })
  await wait()
  is('shift_tab_no_indent', [ta.value, ta.selectionStart], ['a  bc', 0])
  setVal(win, ta, '  a\n  b\nc')
  await wait()
  select(ta, 0, 7)
  key(win, ta, 'Tab', {
    shiftKey: true
  })
  await wait()
  is('shift_tab_block', [ta.value, ta.selectionStart, ta.selectionEnd], ['a\nb\nc', 0, 3])
  select(ta, 0, 3)
  key(win, ta, 'Tab')
  await wait()
  is('tab_block', [ta.value, ta.selectionStart, ta.selectionEnd], ['  a\n  b\nc', 0, 7])

  setVal(win, ta, '  foo')
  await wait()
  select(ta, 5)
  notPrevented = key(win, ta, 'Enter')
  await wait()
  is('enter_keeps_indent', [notPrevented, ta.value, ta.selectionStart], [false, '  foo\n  ', 8])
  setVal(win, ta, 'foo')
  await wait()
  select(ta, 3)
  is('enter_plain_is_native', key(win, ta, 'Enter'), true)

  is('escape_then_tab_leaves', [key(win, ta, 'Escape'), key(win, ta, 'Tab')], [true, true])
  is('tab_traps_again', key(win, ta, 'Tab'), false)
  key(win, ta, 'Escape')
  key(win, ta, 'Shift', {
    shiftKey: true
  })
  is(
    'escape_then_shift_tab_leaves',
    key(win, ta, 'Tab', {
      shiftKey: true
    }),
    true
  )
  key(win, ta, 'Escape')
  key(win, ta, 'a')
  is('escape_then_key_then_tab', key(win, ta, 'Tab'), false)
  key(win, ta, 'Escape')
  ta.blur()
  ta.focus()
  is('blur_resets_escape', key(win, ta, 'Tab'), false)
  is(
    'modifier_tab_is_native',
    key(win, ta, 'Tab', {
      ctrlKey: true
    }),
    true
  )

  const lbox = mount(win, h(G.CodeEditor, {
    'aria-label': 'Locked',
    locked: true,
    defaultValue: 'a'
  }))
  const dbox = mount(win, h(G.CodeEditor, {
    'aria-label': 'Off',
    disabled: true,
    defaultValue: 'a'
  }))

  await wait()
  const lta = lbox.querySelector('textarea')

  is(
    'locked',
    [
      lta.readOnly,
      lta.getAttribute('aria-readonly'),
      key(win, lta, 'Tab'),
      lta.value,
      lbox.querySelector('.gds-field').classList.contains('is-locked')
    ],
    [true, 'true', true, 'a', true]
  )
  is(
    'disabled',
    [
      dbox.querySelector('textarea').disabled,
      dbox.querySelector('.gds-ce').classList.contains('is-disabled'),
      dbox.querySelector('.gds-btn').disabled
    ],
    [true, true, true]
  )

  const main = byLabel(win, 'Service settings')

  is(
    'preview_field',
    [
      main.tagName,
      main.name,
      doc.getElementById(main.id + '-label') && doc.getElementById(main.id + '-label').textContent,
      main.className.indexOf('language-toml') > -1,
      main.closest('.gds-ce').querySelector('.gds-cb-title').textContent
    ],
    ['TEXTAREA', 'settings', 'Service settings', true, 'server.toml']
  )
  is('preview_numbers', doc.querySelectorAll('.gds-ce')[0].querySelectorAll('.gds-ce-num').length, 13)

  const gbox = mount(win, h(G.CodeEditor, {
    'aria-label': 'Grow',
    minRows: 2,
    maxRows: 3,
    lineNumbers: false,
    defaultValue: 'a'
  }))

  await wait()
  const gta = gbox.querySelector('textarea')
  const lh = parseFloat(win.getComputedStyle(gta).lineHeight)
  const pad = 24

  function hOf() {
    return gta.getBoundingClientRect().height
  }

  is('rows_min', hOf(), 2 * lh + pad)
  setVal(win, gta, '1\n2\n3')
  await wait()
  is('rows_grow', hOf(), 3 * lh + pad)
  setVal(win, gta, '1\n2\n3\n4\n5\n6')
  await wait()
  is('rows_max', hOf(), 3 * lh + pad)
  is('no_gutter', gbox.querySelectorAll('.gds-ce-gutter').length, 0)
  const nbox = mount(win, h(G.CodeEditor, {
    'aria-label': 'Num',
    maxRows: 3,
    defaultValue: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10'
  }))

  await wait()
  const nta = nbox.querySelector('textarea')

  nta.scrollTop = 40
  nta.dispatchEvent(new win.Event('scroll'))
  await wait()
  is(
    'gutter_scroll',
    [nbox.querySelector('.gds-ce-nums').style.transform, nbox.querySelectorAll('.gds-ce-num').length],
    ['translateY(-40px)', 10]
  )
  const wide = mount(win, h(G.CodeEditor, {
    'aria-label': 'Wide',
    defaultValue: new Array(120).join('\n')
  }))

  await wait()
  is(
    'gutter_width_grows',
    wide.querySelector('.gds-ce-gutter').getBoundingClientRect().width > nbox
      .querySelector('.gds-ce-gutter')
      .getBoundingClientRect().width,
    true
  )

  let hbox = mount(win, h(G.CodeEditor, {
    'aria-label': 'Hl',
    language: 'json',
    defaultValue: 'x "y"',
    highlight(c) {
      return c
        .split(' ')
        .map((p, i) => h(
          'span',
          {
            key: i,
            className: 'tk'
          },
          i ? ' ' + p : p
        ))
    }
  }))

  await wait()
  let hta = hbox.querySelector('textarea')

  is(
    'highlight',
    [
      hbox.querySelectorAll('.gds-ce-pre .tk').length,
      hbox.querySelector('.gds-ce-pre').textContent,
      hbox.querySelector('.gds-ce-pre code').className,
      hbox.querySelector('.gds-ce-pre').getAttribute('aria-hidden') === null &&
        hbox.querySelector('.gds-ce-layer').getAttribute('aria-hidden'),
      win.getComputedStyle(hta).color
    ],
    [2, 'x "y"', 'language-json', 'true', 'rgba(0, 0, 0, 0)']
  )
  setVal(win, hta, 'a b c')
  await wait()
  is('highlight_updates', hbox.querySelectorAll('.gds-ce-pre .tk').length, 3)
  is(
    'plain_text_visible',
    win.getComputedStyle(ta).color !== 'rgba(0, 0, 0, 0)' && !box.querySelector('.gds-ce-pre'),
    true
  )

  const ebox = mount(win, h(G.CodeEditor, {
    label: 'Err',
    defaultValue: 'a\nb\nc',
    error: 'Bad value.',
    errorLine: 2
  }))

  await wait()
  const eta = byLabel(win, 'Err', ebox)
  const nums = ebox.querySelectorAll('.gds-ce-num')

  is(
    'error_line',
    [
      eta.getAttribute('aria-invalid'),
      Array.prototype.map.call(nums, (n) => n.classList.contains('is-error')),
      ebox.querySelectorAll('.gds-ce-band').length,
      described(win, eta)
    ],
    ['true', [false, true, false], 1, ['Bad value.', 'Line 2']]
  )
  const band = ebox.querySelector('.gds-ce-band').getBoundingClientRect()
  const num2 = nums[1].getBoundingClientRect()

  is('error_band_aligned', [Math.abs(band.top - num2.top) < 1, Math.abs(band.height - num2.height) < 1], [true, true])
  const obox = mount(win, h(G.CodeEditor, {
    'aria-label': 'Out',
    defaultValue: 'a',
    errorLine: 5
  }))

  await wait()
  is('error_line_out_of_range', obox.querySelectorAll('.gds-ce-band, .gds-ce-num.is-error').length, 0)

  const sent = []
  const fbox = mount(win, h(
    G.Form,
    {
      initialValues: {
        cfg: ''
      },
      onSubmit(v) {
        sent.push(v.cfg)
      }
    },
    h(G.CodeEditor, {
      name: 'cfg',
      label: 'Settings',
      required: true,
      title: 'a.toml',
      hint: 'Some hint'
    }),
    h(G.CodeEditor, {
      name: 'cmp',
      label: 'Checked',
      defaultValue: 'x',
      validate(v) {
        return v.length < 3 ? 'Too short.' : undefined
      }
    }),
    h(G.Form.Submit, null, 'Send')
  ))

  await wait()
  const cfg = byLabel(win, 'Settings', fbox)
  const cmp = byLabel(win, 'Checked', fbox)

  is('form_name', [cfg.name, cfg.required, described(win, cfg)], ['cfg', true, ['Some hint']])
  fbox.querySelector('button[type=submit]').click()
  await wait(100)
  is(
    'form_submit_blocked',
    [
      sent.length,
      cfg.getAttribute('aria-invalid'),
      described(win, cfg).length,
      doc.activeElement === cfg || win.document.activeElement === cfg,
      cmp.getAttribute('aria-invalid'),
      described(win, cmp)
    ],
    [0, 'true', 1, true, 'true', ['Too short.']]
  )
  is('form_error_class', fbox.querySelectorAll('.gds-field.is-invalid .gds-error').length, 2)
  setVal(win, cfg, 'port = 1')
  await wait(400)
  is('form_error_clears', [cfg.getAttribute('aria-invalid'), described(win, cfg)], [null, ['Some hint']])
  select(cfg, 8)
  key(win, cfg, 'Tab')
  await wait()
  setVal(win, cmp, 'abcd')
  await wait(400)
  fbox.querySelector('button[type=submit]').click()
  await wait(150)
  is('form_value', sent, ['port = 1  '])

  const ulog = []
  const ubox = mount(win, h(G.CodeEditor, {
    'aria-label': 'Undo',
    defaultValue: 'a\nb',
    onValueChange(v) {
      ulog.push(v)
    }
  }))

  await wait()
  const uta = ubox.querySelector('textarea')

  select(uta, 0, 3)
  key(win, uta, 'Tab')
  await wait()
  const undone = win.document.execCommand('undo')

  await wait()
  is(
    'undo_restores',
    [uta.value === '  a\n  b' ? 'not undone' : uta.value, undone, ulog[ulog.length - 1]],
    ['a\nb', true, 'a\nb']
  )

  hbox = mount(win, h(G.CodeEditor, {
    'aria-label': 'Hl',
    defaultValue: 'x',
    disabled: true,
    highlight(c) {
      return h('b', null, c)
    }
  }))
  const pbox = mount(win, h(G.CodeEditor, {
    'aria-label': 'Hp',
    placeholder: 'Type',
    highlight(c) {
      return c
    }
  }))

  await wait()
  hta = hbox.querySelector('textarea')
  const pta = pbox.querySelector('textarea')

  is('highlight_disabled_text_hidden', win.getComputedStyle(hta).webkitTextFillColor, 'rgba(0, 0, 0, 0)')
  is(
    'highlight_placeholder_shown',
    win.getComputedStyle(pta, '::placeholder').webkitTextFillColor !== 'rgba(0, 0, 0, 0)',
    true
  )

  const native = win.document.execCommand

  win.document.execCommand = function () {
    return false
  }
  const flog = []
  const xbox = mount(win, h(G.CodeEditor, {
    'aria-label': 'Fallback',
    defaultValue: 'a\nb',
    onValueChange(v) {
      flog.push(v)
    }
  }))

  await wait()
  const xta = xbox.querySelector('textarea')

  select(xta, 0, 3)
  key(win, xta, 'Tab')
  await wait()
  is(
    'fallback_without_exec_command',
    [xta.value, xta.selectionStart, xta.selectionEnd, flog],
    ['  a\n  b', 0, 7, ['  a\n  b']]
  )
  win.document.execCommand = native

  const cbox = mount(win, h(G.CodeEditor, {
    'aria-label': 'Ctl',
    value: 'x',
    onValueChange() { }
  }))

  await wait()
  const cta = cbox.querySelector('textarea')

  setVal(win, cta, 'xyz')
  await wait()
  is('controlled', cta.value, 'x')

  if (failed.length) {
    throw new Error(failed.join(' | '))
  }

  return out
}

window.__tests['code_editor_text_size'] = async function () {
  const win = frame('CodeEditor')
  const root = win.document.documentElement
  const before = root.getAttribute('data-gds-density')
  const failed = []

  root.setAttribute('data-gds-density', 'comfortable')

  const editor = win.document.querySelector('.gds-ce:has(.gds-ce-pre)')
  const parts = ['.gds-ce-input', '.gds-ce-pre', '.gds-ce-gutter'].map((selector) => {
    const element = editor.querySelector(selector)

    if (!element) {
      return 'missing ' + selector
    }

    const style = win.getComputedStyle(element)

    return style.fontSize + '/' + style.lineHeight
  })

  if (parts.some((part) => part !== '16px/24px')) {
    failed.push('parts: ' + parts.join(', '))
  }

  if (before === null) {
    root.removeAttribute('data-gds-density')
  } else {
    root.setAttribute('data-gds-density', before)
  }

  return { parts, failed }
}
