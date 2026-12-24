window.__tests = window.__tests || {}

// A loading button stays enabled, to keep the focus.
function isLoading(button) {
  return button.getAttribute('aria-disabled') === 'true'
}
window.__expectFalse = window.__expectFalse || {}

window.__expectFalse['form'] = ['initial_summary']
window.__expectFalse['form_values'] = ['submitted.ativo']

function registerFormsTests() {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 50)
    })
  }

  function labelled(win, label, root) {
    const ls = Array.prototype.filter.call(
      (root || win.document).querySelectorAll('label'),
      (l) => l.textContent === label
    )

    return ls[0] && win.document.getElementById(ls[0].htmlFor)
  }

  function edit(win, el, text) {
    el.focus()
    Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set.call(el, text)
    el.dispatchEvent(new win.InputEvent('input', {
      bubbles: true,
      inputType: 'insertText'
    }))
  }

  function errorOf(win, el) {
    const d = el && el.getAttribute('aria-describedby')
    const n = d && win.document.getElementById(d)

    return n && n.classList.contains('gds-error') ? n.textContent : null
  }

  function errors(root) {
    return Array.prototype.map.call(root.querySelectorAll('.gds-error'), (n) => n.textContent)
  }

  function mount(win, el) {
    const host = win.document.createElement('div')

    win.document.body.appendChild(host)
    const root = win.ReactDOM.createRoot(host)

    root.render(el)

    return {
      host: host,
      unmount() {
        root.unmount()
        host.remove()
      }
    }
  }

  function submitOf(host) {
    return host.querySelector('button[type=submit]')
  }

  function button(root, text) {
    return Array.prototype.filter.call(root.querySelectorAll('button'), (b) => b.textContent === text)[0]
  }

  window.__tests['form'] = async function () {
    const out = {}
    const win = frame('Form')
    const doc = win.document
    const nome = labelled(win, 'Full name')
    const email = labelled(win, 'Email')

    out.initial_errors = errors(doc).length
    out.initial_summary = !!doc.querySelector('.gds-form-summary')

    edit(win, nome, 'A')
    await wait()
    out.typing_error = errorOf(win, nome)
    nome.blur()
    await wait()
    out.blur_after_change = errorOf(win, nome)
    email.focus()
    email.blur()
    await wait()
    out.blur_without_change = errorOf(win, email)
    edit(win, nome, 'Ana Souza')
    await wait()
    out.live_after_reveal = errorOf(win, nome)

    submitOf(doc).click()
    await wait(100)
    out.focused_first_invalid = doc.activeElement === email
    out.summary = !!doc.querySelector('.gds-form-summary[role=alert]')
    const links = doc.querySelectorAll('.gds-form-summary a')

    out.summary_links = links.length
    out.summary_title = doc.querySelector('.gds-form-summary .gds-alert-title').textContent
    out.email_error = errorOf(win, email)
    links[links.length - 1].click()
    await wait()
    out.link_focuses = doc.activeElement.id === links[links.length - 1].getAttribute('href').slice(1)

    edit(win, email, 'ana@exemplo')
    await wait()
    out.live_after_submit = errorOf(win, email)
    edit(win, email, 'ana@exemplo.com')
    await wait()
    out.fixed = errorOf(win, email)

    edit(win, labelled(win, 'Postal code'), '80010000')
    edit(win, labelled(win, 'City'), 'Curitiba')
    edit(win, labelled(win, 'Phone 1'), '41999998888')
    const termos = doc.querySelector('.gds-check-input')

    termos.click()
    await wait()
    out.terms_checked = termos.checked
    out.errors_left = errors(doc)

    submitOf(doc).click()
    await wait(60)
    out.submitting_locked = isLoading(submitOf(doc)) &&
      submitOf(doc).classList.contains('is-loading') &&
      !!submitOf(doc).querySelector('.gds-spinner') &&
      nome.disabled &&
      termos.disabled
    await wait(800)
    out.server_field_error = errorOf(win, email)
    out.enabled_again = !isLoading(submitOf(doc)) && !nome.disabled
    out.focused_server_field = doc.activeElement === email

    edit(win, email, 'outra@exemplo.com')
    await wait()
    out.server_error_cleared = errorOf(win, email)

    button(doc, 'Add phone').click()
    await wait()
    out.list_added = doc.querySelectorAll('.phone').length
    edit(win, labelled(win, 'Phone 2'), '4133334444')
    button(doc, 'Remove').click()
    await wait()
    out.list_removed = doc.querySelectorAll('.phone').length
    out.list_kept_value = labelled(win, 'Phone 1').value
    edit(win, labelled(win, 'Phone 1'), '4133334444')
    await wait()

    submitOf(doc).click()
    await wait(900)
    out.success = !!doc.querySelector('.gds-alert--success')

    return out
  }

  window.__tests['form_values'] = async function () {
    const out = {}
    const win = frame('Form')
    const G = win.Grid
    const h = win.React.createElement
    const sent = []
    const counts = {}
    const api = {}
    const kit = G.createForm({
      nome: 'string',
      endereco: {
        cep: 'string',
        cidade: 'string'
      },
      telefones: [
        {
          tipo: 'string',
          numero: 'string'
        }
      ],
      ativo: 'boolean'
    })

    function Counted(p) {
      const f = G.useField(p.name)

      counts[p.name] = (counts[p.name] || 0) + 1

      return h('input', {
        id: f.id,
        value: f.value || '',
        'data-name': p.name,
        onBlur: f.onBlur,
        onChange(e) {
          f.setValue(e.target.value)
        }
      })
    }

    function Grab() {
      api.form = G.useForm()

      return null
    }

    const warns = []
    const realWarn = win.console.warn

    win.__GRID_DEV = true
    win.console.warn = function (m) {
      warns.push(String(m))
    }
    const m = mount(win, h(
      kit.Form,
      {
        initialValues: {
          nome: 'Ana',
          endereco: {
            cidade: 'Curitiba'
          },
          telefones: [
            {
              tipo: 'celular',
              numero: '4133334444'
            }
          ]
        },
        onSubmit(v) {
          sent.push(JSON.parse(JSON.stringify(v)))
        }
      },
      h(Grab),
      h(Counted, {
        name: 'nome'
      }),
      h(
        kit.Scope,
        {
          name: 'endereco'
        },
        h(kit.Input.Mask, {
          name: 'cep',
          mask: 'cep',
          label: 'CEP'
        }),
        h(kit.Input, {
          name: 'cidade',
          label: 'Cidade'
        }),
        h(kit.Input, {
          name: 'nada',
          label: 'Nada'
        })
      ),
      h(
        kit.Scope,
        {
          name: 'endereco'
        },
        (e) => h(e.Input, {
          name: 'cep',
          label: 'CEP 2'
        })
      ),
      h(
        kit.List,
        {
          name: 'telefones',
          add: 'Mais'
        },
        (t, item) => h(
          'div',
          {
            className: 'item'
          },
          h(t.Input, {
            name: 'numero',
            label: 'Numero ' + item.index
          }),
          h(
            'button',
            {
              type: 'button',
              className: 'rm',
              onClick: item.remove
            },
            'x'
          )
        )
      ),
      h(kit.Input.Switch, {
        name: 'ativo',
        label: 'Ativo'
      }),
      h(Counted, {
        name: 'fora'
      }),
      h(kit.Submit, null, 'Enviar'),
      h(kit.Reset, null, 'Limpar')
    ))

    await wait(100)
    const host = m.host

    out.dev_warning = warns.filter((x) => x.indexOf('"nada"') >= 0).length
    out.no_warning_for_valid = warns.filter(
      (x) => x.indexOf('"cep"') >= 0 || x.indexOf('"cidade"') >= 0 || x.indexOf('"numero"') >= 0
    ).length

    edit(win, labelled(win, 'CEP', host), '80010000')
    const a = host.querySelector('[data-name=nome]')
    const beforeOther = counts.fora || 0
    const beforeNome = counts.nome

    for (const x of ['An', 'Ana', 'Ana M', 'Ana Ma', 'Ana Maria']) {
      edit(win, a, x)
    }
    await wait(80)
    out.rerender_own = counts.nome - beforeNome
    out.rerender_other = (counts.fora || 0) - beforeOther

    edit(win, labelled(win, 'Numero 0', host), '41999998888')
    button(host, 'Mais').click()
    await wait()
    edit(win, labelled(win, 'Numero 1', host), '1132221111')
    submitOf(host).click()
    await wait(100)
    out.submitted = sent[0]
    out.item_count = host.querySelectorAll('.item').length

    host.querySelectorAll('.rm')[0].click()
    await wait()
    out.after_remove_value = labelled(win, 'Numero 0', host) && labelled(win, 'Numero 0', host).value
    submitOf(host).click()
    await wait(100)
    out.submitted_after_remove = sent[1] && sent[1].telefones

    api.form.setValue('endereco.cidade', 'Londrina')
    await wait()
    out.set_value = labelled(win, 'Cidade', host).value
    button(host, 'Limpar').click()
    await wait(100)
    out.reset_nome = host.querySelector('[data-name=nome]').value
    out.reset_cidade = labelled(win, 'Cidade', host).value
    out.reset_items = host.querySelectorAll('.item').length
    out.reset_cep = labelled(win, 'CEP', host).value
    m.unmount()
    win.console.warn = realWarn
    win.__GRID_DEV = false
    const quiet = []

    win.console.warn = function (m) {
      quiet.push(m)
    }
    const q = mount(win, h(
      kit.Form,
      {
        onSubmit() { }
      },
      h(kit.Input, {
        name: 'nada',
        label: 'Nada'
      })
    ))

    await wait(80)
    out.prod_silent = quiet.length
    q.unmount()
    win.console.warn = realWarn
    delete win.__GRID_DEV

    return out
  }

  window.__tests['form_rules'] = async function () {
    const out = {}
    const win = frame('Form')
    const G = win.Grid
    const h = win.React.createElement
    const sent = []
    let server = false
    const m = mount(win, h(
      G.Form,
      {
        initialValues: {
          senha: '',
          conf: '',
          usuario: ''
        },
        validate(v) {
          return v.conf && v.conf !== v.senha
            ? {
              conf: 'As senhas diferem'
            }
            : undefined
        },
        onSubmit(v) {
          sent.push(v)

          if (server) {
            return {
              fieldErrors: {
                usuario: 'Em uso'
              },
              formError: 'Falhou'
            }
          }
        }
      },
      h(G.Form.Error),
      h(G.Input.Password, {
        name: 'senha',
        label: 'Senha',
        required: true,
        minLength: 4
      }),
      h(G.Input.Password, {
        name: 'conf',
        label: 'Confirmar'
      }),
      h(G.Input, {
        name: 'usuario',
        label: 'Usuario',
        validate(v) {
          return new Promise((resolve) => {
            setTimeout(() => {
              resolve(v === 'admin' ? 'Indisponivel' : true)
            }, 200)
          })
        }
      }),
      h(G.Input.Email, {
        name: 'mail',
        label: 'Mail'
      }),
      h(G.Form.Submit, null, 'Enviar')
    ))

    await wait(100)
    const host = m.host
    const senha = labelled(win, 'Senha', host)
    const conf = labelled(win, 'Confirmar', host)
    const user = labelled(win, 'Usuario', host)
    const mail = labelled(win, 'Mail', host)

    edit(win, senha, 'ab')
    await wait()
    out.no_error_while_typing = errorOf(win, senha)
    senha.blur()
    await wait()
    out.min_length = errorOf(win, senha)
    edit(win, senha, 'abcd')
    await wait()
    edit(win, conf, 'abcx')
    conf.blur()
    await wait()
    out.cross_field = errorOf(win, conf)
    edit(win, senha, 'abcx')
    await wait()
    out.cross_field_fixed = errorOf(win, conf)

    edit(win, user, 'admin')
    await wait(100)
    out.not_checking_before_reveal = !host.querySelector('.gds-hint')
    user.blur()
    await wait(50)
    out.checking = host.querySelector('.gds-hint') && host.querySelector('.gds-hint').textContent
    await wait(400)
    out.async_error = errorOf(win, user)
    edit(win, user, 'novo')
    user.blur()
    await wait(450)
    out.async_ok = errorOf(win, user)
    edit(win, user, 'maria')
    edit(win, user, 'mari')
    edit(win, user, 'admin')
    user.blur()
    edit(win, user, 'novo9')
    user.blur()
    await wait(600)
    out.async_latest_wins = errorOf(win, user)

    edit(win, mail, 'nope')
    mail.blur()
    await wait()
    out.format_error = errorOf(win, mail)
    submitOf(host).click()
    await wait(300)
    out.blocked_by_format = sent.length === 0 && win.document.activeElement === mail
    edit(win, mail, 'a@b.co')
    await wait()
    out.format_fixed = errorOf(win, mail)
    server = true
    submitOf(host).click()
    await wait(300)
    out.sent_values = sent[0]
    out.server_field = errorOf(win, user)
    out.server_form = !!host.querySelector('.gds-form-error')
    out.server_focus = win.document.activeElement === user
    out.summary_hidden = !host.querySelector('.gds-form-summary')
    m.unmount()

    return out
  }

  window.__tests['form_submit'] = async function () {
    const out = {}
    const win = frame('Form')
    const G = win.Grid
    const h = win.React.createElement
    const sent = []
    const api = {}

    function Grab() {
      api.form = G.useForm()

      return null
    }

    const m = mount(win, h(
      G.Form,
      {
        initialValues: {
          code: ''
        },
        onSubmit(v) {
          sent.push(v.code)
        }
      },
      h(Grab),
      h(G.Input, {
        name: 'code',
        label: 'Codigo',
        validate() {
          return new Promise((resolve) => {
            setTimeout(() => {
              resolve(true)
            }, 200)
          })
        }
      }),
      h(G.Form.Submit, null, 'Enviar')
    ))

    await wait(100)
    const code = labelled(win, 'Codigo', m.host)
    const go = submitOf(m.host)

    edit(win, code, 'abc')
    await wait(20)
    go.click()
    await wait(60)
    out.validating_locked = code.disabled && isLoading(go)
    edit(win, code, 'xyz')
    await wait(300)
    out.submits_snapshot = sent.join(',')
    edit(win, code, 'def')
    await wait(20)
    go.click()
    await wait(60)
    api.form.reset()
    await wait(300)
    out.reset_during_validation = sent.length === 1 &&
      !labelled(win, 'Codigo', m.host).disabled &&
      labelled(win, 'Codigo', m.host).value === ''
    m.unmount()

    const three = mount(win, h(
      G.Form,
      {
        onSubmit() { }
      },
      h(G.Input, {
        name: 'a',
        label: 'A',
        required: true
      }),
      h(G.Input, {
        name: 'b',
        label: 'B',
        required: true
      }),
      h(G.Input.Select, {
        name: 'c',
        label: 'C',
        required: true,
        options: [
          {
            value: 'x',
            label: 'X'
          }
        ]
      }),
      h(G.Form.Submit, null, 'Enviar')
    ))

    await wait(50)
    submitOf(three.host).click()
    await wait(80)
    out.summary_three = three.host.querySelectorAll('.gds-form-summary a').length
    out.summary_focus = win.document.activeElement === labelled(win, 'A', three.host)
    three.unmount()

    const two = mount(win, h(
      G.Form,
      {
        onSubmit() { }
      },
      h(G.Input, {
        name: 'a',
        label: 'A',
        required: true
      }),
      h(G.Input, {
        name: 'b',
        label: 'B',
        required: true
      }),
      h(G.Form.Submit, null, 'Enviar')
    ))

    await wait(50)
    submitOf(two.host).click()
    await wait(80)
    out.summary_two = two.host.querySelectorAll('.gds-form-summary').length
    two.unmount()

    const thrown = mount(win, h(
      G.Form,
      {
        onSubmit() {
          throw new Error('x')
        }
      },
      h(G.Input, {
        name: 'a',
        label: 'A'
      }),
      h(G.Form.Submit, null, 'Enviar')
    ))

    await wait(50)
    submitOf(thrown.host).click()
    await wait(100)
    out.generic_error = !!thrown.host.querySelector('.gds-form-summary')
    thrown.unmount()

    const alone = mount(win, h(G.Input, {
      name: 'solo',
      label: 'Solo',
      defaultValue: 'x'
    }))

    await wait(50)
    out.standalone = labelled(win, 'Solo', alone.host).value
    alone.unmount()

    return out
  }

  window.__tests['form_schema'] = async function () {
    const out = {}
    const win = frame('Form')
    const G = win.Grid
    const h = win.React.createElement
    const sent = []
    const fake = {
      '~standard': {
        version: 1,
        vendor: 'fake',
        validate(v) {
          const issues = []

          if (!v.nome || v.nome.length < 3) {
            issues.push({
              message: 'Nome curto',
              path: ['nome']
            })
          }

          for (const [i, t] of (v.telefones || []).entries()) {
            if (!t.numero) {
              issues.push({
                message: 'Falta numero',
                path: [
                  'telefones',
                  {
                    key: i
                  },
                  'numero'
                ]
              })
            }
          }

          if (v.nome === 'root') {
            issues.push({
              message: 'Erro geral'
            })
          }

          return issues.length
            ? Promise.resolve({
              issues: issues
            })
            : {
              value: Object.assign({
                parsed: true
              }, v)
            }
        }
      }
    }
    const kit = G.createForm(fake)
    const m = mount(win, h(
      kit.Form,
      {
        initialValues: {
          telefones: [
            {
              numero: ''
            }
          ]
        },
        onSubmit(v) {
          sent.push(v)
        }
      },
      h(kit.Input, {
        name: 'nome',
        label: 'Nome'
      }),
      h(
        kit.List,
        {
          name: 'telefones'
        },
        (t) => h(t.Input, {
          name: 'numero',
          label: 'Fone'
        })
      ),
      h(kit.Submit, null, 'Enviar')
    ))

    await wait(100)
    const nome = labelled(win, 'Nome', m.host)
    const fone = labelled(win, 'Fone', m.host)

    submitOf(m.host).click()
    await wait(150)
    out.schema_errors = [errorOf(win, nome), errorOf(win, fone)]
    out.schema_focus = win.document.activeElement === nome
    edit(win, nome, 'Ana')
    edit(win, fone, '4199')
    await wait(450)
    out.schema_cleared = [errorOf(win, nome), errorOf(win, fone)]
    submitOf(m.host).click()
    await wait(150)
    out.schema_sent = sent[0]
    edit(win, nome, 'root')
    await wait(50)
    submitOf(m.host).click()
    await wait(150)
    out.schema_root_issue = !!m.host.querySelector('.gds-form-summary') &&
      m.host.querySelector('.gds-form-summary').textContent
    m.unmount()

    const json = JSON.parse(
      '{"nome":{"type":"string","required":true,"minLength":3},"idade":{"type":"number","min":18},' +
        '"email":{"type":"string","pattern":"^[a-z]+@"},"tels":[{"numero":"string"}]}'
    )
    const jk = G.createForm(json)
    const jm = mount(win, h(
      jk.Form,
      {
        onSubmit(v) {
          sent.push(v)
        }
      },
      h(jk.Input, {
        name: 'nome',
        label: 'N'
      }),
      h(jk.Input.Number, {
        name: 'idade',
        label: 'Idade'
      }),
      h(jk.Input, {
        name: 'email',
        label: 'Email'
      }),
      h(jk.Submit, null, 'Enviar')
    ))

    await wait(50)
    edit(win, labelled(win, 'N', jm.host), 'Ab')
    edit(win, labelled(win, 'Email', jm.host), 'A@b.co')
    submitOf(jm.host).click()
    await wait(100)
    out.json_errors = errors(jm.host)
    jm.unmount()

    return out
  }
  window.__tests['form_robust'] = async function () {
    const out = {}
    const win = frame('Form')
    const G = win.Grid
    const h = win.React.createElement
    const realErr = win.console.error
    const logged = []

    win.console.error = function (m) {
      logged.push(String(m))
    }

    const boom = true
    const kit = G.createForm({
      '~standard': {
        version: 1,
        vendor: 'fake',
        validate(v) {
          if (boom) {
            throw new Error('std boom')
          }

          return {
            value: v
          }
        }
      }
    })
    const m = mount(win, h(
      kit.Form,
      {
        onSubmit() { }
      },
      h(kit.Input, {
        name: 'a',
        label: 'A'
      }),
      h(kit.Submit, null, 'Enviar')
    ))

    await wait(100)
    submitOf(m.host).click()
    await wait(100)
    out.throw_unlocks = !isLoading(submitOf(m.host)) &&
      !submitOf(m.host).classList.contains('is-loading') &&
      !labelled(win, 'A', m.host).disabled
    out.throw_message = !!m.host.querySelector('.gds-form-summary')
    out.throw_logged = logged.length > 0
    m.unmount()

    const m2 = mount(win, h(
      G.Form,
      {
        onSubmit() { },
        validate() {
          throw new Error('v boom')
        }
      },
      h(G.Input, {
        name: 'a',
        label: 'A'
      }),
      h(G.Form.Submit, null, 'Enviar')
    ))

    await wait(100)
    submitOf(m2.host).click()
    await wait(100)
    out.validate_throw_unlocks = !isLoading(submitOf(m2.host)) && !!m2.host.querySelector('.gds-form-summary')
    m2.unmount()

    const phones = G.createForm({
      '~standard': {
        version: 1,
        vendor: 'fake',
        validate(v) {
          const issues = []

          for (const [i, t] of (v.telefones || []).entries()) {
            if (!t.numero) {
              issues.push({
                message: 'Falta numero',
                path: ['telefones', i, 'numero']
              })
            }
          }

          return issues.length
            ? {
              issues: issues
            }
            : {
              value: v
            }
        }
      }
    })
    const checks = []
    const m3 = mount(win, h(
      phones.Form,
      {
        initialValues: {
          telefones: [
            {
              numero: ''
            },
            {
              numero: '123'
            },
            {
              numero: '456'
            }
          ]
        },
        onSubmit() { },
        validate(v) {
          return v.telefones && v.telefones.length === 3
            ? {
              'telefones[2].numero': 'Muitos'
            }
            : undefined
        }
      },
      h(
        phones.List,
        {
          name: 'telefones'
        },
        (t, item) => h(
          'div',
          {
            className: 'item'
          },
          h(t.Input, {
            name: 'numero',
            label: 'Fone ' + item.index,
            validate(v) {
              checks.push(v)

              return new Promise((resolve) => {
                setTimeout(() => {
                  resolve(v === 'x' ? 'Ruim' : true)
                }, 50)
              })
            }
          }),
          h(
            'button',
            {
              type: 'button',
              className: 'rm',
              onClick: item.remove
            },
            'x'
          )
        )
      ),
      h(phones.Submit, null, 'Enviar')
    ))

    await wait(150)
    submitOf(m3.host).click()
    await wait(300)
    out.item0_error = errorOf(win, labelled(win, 'Fone 0', m3.host))
    out.item2_form_error = errorOf(win, labelled(win, 'Fone 2', m3.host))
    const rm = m3.host.querySelectorAll('.rm')[0]

    rm.click()
    rm.click()
    await wait(200)
    out.double_click_items = m3.host.querySelectorAll('.item').length
    out.after_remove_item0 = errorOf(win, labelled(win, 'Fone 0', m3.host))
    out.after_remove_form_error = errorOf(win, labelled(win, 'Fone 1', m3.host))

    const second = labelled(win, 'Fone 1', m3.host)

    edit(win, second, 'x')
    m3.host.querySelectorAll('.rm')[0].click()
    await wait(500)
    const moved = labelled(win, 'Fone 0', m3.host)

    moved.focus()
    moved.blur()
    await wait(100)
    out.shift_checked = checks.indexOf('x') >= 0
    out.shift_error = errorOf(win, moved)
    out.shift_not_stuck = !m3.host.querySelector('.gds-hint')
    m3.unmount()
    win.console.error = realErr

    const api = {}

    function Grab() {
      api.form = G.useForm()

      return null
    }

    const m4 = mount(win, h(
      G.Form,
      {
        onSubmit() { }
      },
      h(Grab),
      h(G.Input, {
        name: 'a',
        label: 'A',
        required: true
      }),
      h(G.Input, {
        name: 'b',
        label: 'B',
        required: true
      })
    ))

    await wait(100)
    api.form.submit()
    await wait(150)
    out.programmatic_focus = win.document.activeElement === labelled(win, 'A', m4.host)
    m4.unmount()

    return out
  }
}

registerFormsTests()

window.__tests['form_files'] = async function () {
  const out = {}
  const win = frame('Form')
  const G = win.Grid
  const h = win.React.createElement
  let got = null
  const host = win.document.createElement('div')

  win.document.body.appendChild(host)
  const root = win.ReactDOM.createRoot(host)

  root.render(h(
    G.Form,
    {
      onSubmit(v) {
        got = v
      }
    },
    h(G.Input.File, {
      name: 'docs',
      label: 'Docs',
      multiple: true,
      accept: ['.pdf']
    }),
    h(G.Input.File, {
      name: 'avatar',
      label: 'Avatar',
      accept: ['image/*']
    }),
    h(G.Form.Submit, null, 'Send')
  ))
  await new Promise((resolve) => {
    setTimeout(resolve, 80)
  })
  const inputs = host.querySelectorAll('input[type=file]')

  function pick(el, files) {
    const dt = new win.DataTransfer()

    files.forEach((f) => {
      dt.items.add(f)
    })
    el.files = dt.files
    el.dispatchEvent(new win.Event('change', {
      bubbles: true
    }))
  }

  pick(inputs[0], [
    new win.File(['a'], 'a.pdf', {
      type: 'application/pdf'
    })
  ])
  pick(inputs[1], [
    new win.File(['b'], 'b.png', {
      type: 'image/png'
    })
  ])
  await new Promise((resolve) => {
    setTimeout(resolve, 80)
  })
  host.querySelector('button[type=submit]').click()
  await new Promise((resolve) => {
    setTimeout(resolve, 150)
  })
  out.submitted = !!got
  out.docs = got && Array.isArray(got.docs) ? got.docs.map((f) => f.name).join(',') : String(got && got.docs)
  out.avatar = got && got.avatar ? got.avatar.name : null
  root.unmount()
  host.remove()

  if (out.docs !== 'a.pdf' || out.avatar !== 'b.png') {
    throw new Error('file values not submitted: ' + JSON.stringify(out))
  }

  return out
}
