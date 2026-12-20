window.__tests = window.__tests || {}

window.__tests['inputmasks'] = async function () {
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
    Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set.call(el, v)
    el.dispatchEvent(new win.InputEvent('input', {
      bubbles: true,
      inputType: 'insertText'
    }))
  }

  function blur(win, el) {
    el.focus()
    el.blur()
  }

  function mount(win, node) {
    const box = win.document.createElement('div')

    win.document.body.appendChild(box)
    win.ReactDOM.createRoot(box).render(node)

    return box
  }

  function alertText(box) {
    const a = box.querySelector('.gds-error')

    return a ? a.textContent : ''
  }

  const win = frame('InputMask')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement
  let box
  let el

  const masks = G.defineMasks({
    placa: {
      mask: 'AAA-0A00',
      uppercase: true,
      validate(raw) {
        return raw.length === 7 || 'Placa incompleta'
      }
    },
    hex: {
      mask: 'HH:HH:HH',
      tokens: {
        H: /[0-9a-f]/i
      },
      uppercase: true
    },
    sku: {
      mask: 'AA-0000'
    }
  })

  box = mount(win, h(
    G.GridProvider,
    {
      masks: masks
    },
    h(G.Input.Mask, {
      'aria-label': 'Placa',
      mask: 'placa'
    }),
    h(G.Input.Mask, {
      'aria-label': 'Hex',
      mask: 'hex',
      name: 'hex'
    }),
    h(G.Input.Mask, {
      'aria-label': 'Sku',
      mask: 'sku'
    })
  ))
  await wait()
  const placa = box.querySelector('[aria-label=Placa]')
  const hex = box.querySelector('[aria-label=Hex]')
  const sku = box.querySelector('[aria-label=Sku]')

  setVal(win, placa, 'bra2e19')
  await wait()
  is('registered', [placa.value, placa.getAttribute('inputmode')], ['BRA-2E19', null])
  setVal(win, hex, 'a1zz2b3c4d')
  await wait()
  is('custom_tokens', [hex.value, box.querySelector('input[type=hidden][name=hex]').value], ['A1:2B:3C', 'A12B3C'])
  setVal(win, sku, 'ab12345')
  await wait()
  is('registered_plain', sku.value, 'ab-1234')

  box = mount(win, h(G.Input.Mask, {
    'aria-label': 'Date',
    mask: '00/00/0000'
  }))
  await wait()
  el = box.querySelector('input')
  setVal(win, el, '31122024')
  await wait()
  is('one_off', [el.value, el.getAttribute('inputmode')], ['31/12/2024', 'numeric'])

  box = mount(win, h(G.Input.Mask, {
    'aria-label': 'Code',
    mask: 'AA-**'
  }))
  await wait()
  el = box.querySelector('input')
  is('input_mode_text', el.getAttribute('inputmode'), null)
  box = mount(win, h(G.Input.Mask, {
    'aria-label': 'Code2',
    mask: '00-00',
    nativeProps: {
      inputMode: 'decimal'
    }
  }))
  await wait()
  is('input_mode_override', box.querySelector('input').getAttribute('inputmode'), 'decimal')

  box = mount(win, h(
    G.GridProvider,
    {
      masks: masks
    },
    h(G.Input.Mask, {
      'aria-label': 'PlacaV',
      mask: 'placa'
    })
  ))
  await wait()
  el = box.querySelector('input')
  setVal(win, el, 'abc12')
  await wait()
  is('validate_quiet_until_blur', [alertText(box), el.getAttribute('aria-invalid')], ['', null])
  blur(win, el)
  await wait()
  is('validate_blur', [alertText(box), el.getAttribute('aria-invalid')], ['Placa incompleta', 'true'])
  setVal(win, el, 'abc1d23')
  await wait()
  is('validate_clears', [alertText(box), el.getAttribute('aria-invalid')], ['', null])

  box = mount(win, h(G.Input.Mask, {
    'aria-label': 'Cpf',
    mask: 'cpf'
  }))
  await wait()
  el = box.querySelector('input')
  setVal(win, el, '12345678900')
  await wait()
  is('cpf_full_bad', [el.value, alertText(box)], ['123.456.789-00', 'Invalid CPF'])
  setVal(win, el, '12345678909')
  await wait()
  is('cpf_ok', alertText(box), '')
  setVal(win, el, '123456')
  await wait()
  is('cpf_partial_quiet', alertText(box), '')

  box = mount(win, h(G.Input.Mask, {
    'aria-label': 'Cnpj',
    mask: 'cnpj'
  }))
  await wait()
  el = box.querySelector('input')
  setVal(win, el, '11222333000181')
  await wait()
  is('cnpj_ok', [el.value, alertText(box)], ['11.222.333/0001-81', ''])
  setVal(win, el, '11222333000182')
  await wait()
  is('cnpj_bad', alertText(box), 'Invalid CNPJ')

  box = mount(win, h(G.Input.Mask, {
    'aria-label': 'Cep',
    mask: 'cep'
  }))
  await wait()
  el = box.querySelector('input')
  setVal(win, el, '0131')
  await wait()
  blur(win, el)
  await wait()
  is('cep_short_blur', alertText(box), 'Invalid CEP')

  box = mount(win, h(G.Input.Tel, {
    'aria-label': 'TelV'
  }))
  await wait()
  el = box.querySelector('input')
  setVal(win, el, '119')
  await wait()
  blur(win, el)
  await wait()
  is('phone_short_blur', alertText(box), 'Invalid phone number')
  setVal(win, el, '1187654321')
  await wait()
  is('phone_ten_ok', [el.value, alertText(box)], ['(11) 8765-4321', ''])

  box = mount(win, h(G.Input.Mask, {
    'aria-label': 'Own',
    mask: 'cpf',
    error: 'Mine',
    defaultValue: '12345678900'
  }))
  await wait()
  is('user_error_wins', alertText(box), 'Mine')
  box = mount(win, h(G.Input.Mask, {
    'aria-label': 'Lk',
    mask: 'cpf',
    locked: true,
    defaultValue: '12345678900'
  }))
  await wait()
  is('locked_no_error', alertText(box), '')

  box = mount(win, h(G.Input.Mask, {
    'aria-label': 'Fn',
    mask(r) {
      return r.length > 2 ? '00-000' : '00-00'
    },
    defaultValue: '1234'
  }))
  await wait()
  is('function_mask', box.querySelector('input').value, '12-34')

  if (failed.length) {
    throw new Error(failed.join(' | '))
  }

  return out
}
