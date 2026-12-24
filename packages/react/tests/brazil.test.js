window.__tests = window.__tests || {}
window.__expectFalse = window.__expectFalse || {}

window.__expectFalse['pix'] = [
  'paid.qr',
  'paid.field',
  'expired.qr',
  'template.pix'
]

window.__tests['br'] = async function () {
  const out = {}
  const gx = frame('InputMask').Grid

  out.helpers = [
    gx.isCpf('529.982.247-25'),
    gx.isCpf('52998224726'),
    gx.isCpf('00000000000'),
    gx.isCnpj('11.222.333/0001-81'),
    gx.isCnpj('11222333000180'),
    gx.isCnpj('12.ABC.345/01DE-35'),
    gx.isCnpj('12.ABC.345/01DE-36'),
    gx.isCnpj('00000000000000')
  ].join(',')
  out.formatters = [
    gx.formatCpf('12345678909'),
    gx.formatCnpj('12abc34501de35'),
    gx.formatPhone('11912345678'),
    gx.formatPhone('1134567890'),
    gx.formatPhone('+5511912345678'),
    gx.formatCep('01310100'),
    gx.formatCpf('123')
  ].join(' | ')
  out.pt_dictionary = !!(gx.strings && gx.strings.ptBR)

  return out
}

window.__tests['pix'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  const out = {}
  const wq = frame('QrCode')
  const G = wq.Grid
  const h = wq.React.createElement

  out.crc = G.pixCrc16('123456789') === '29B1'
  const p1 = G.pixPayload({
    key: 'pagamentos@acme.com.br',
    name: 'Acme Comércio Ltda',
    city: 'São Paulo',
    amount: 349.9,
    txid: 'PED20481'
  })

  out.payload1 =
    p1 ===
    '00020126440014br.gov.bcb.pix0122pagamentos@acme.com.br520400005303986540' +
      '6349.905802BR5918ACME COMERCIO LTDA6009SAO PAULO62120508PED2048163045B39'
  const p2 = G.pixPayload({
    key: '+5511987654321',
    name: 'Marina Souza',
    city: 'Curitiba'
  })

  out.payload2 =
    p2 ===
    '00020126360014br.gov.bcb.pix0114+551198765432152040000530' +
      '39865802BR5912MARINA SOUZA6008CURITIBA62070503***63041A7D'
  const p3 = G.pixPayload({
    key: '3f0c1e52-7a4b-4d1e-9c1a-5b7e2a9d8c11',
    name: 'Acme',
    city: 'Rio',
    amount: 1280,
    txid: 'PED1',
    description: 'Pedido 20481, 3 itens'
  })

  out.payload3 =
    p3 ===
    '00020126830014br.gov.bcb.pix01363f0c1e52-7a4b-4d1e-9c1a-5b7e2a9d8c110221Pedido 2' +
      '0481, 3 itens52040000530398654071280.005802BR5904ACME6003RIO62080504PED163044D44'

  function throws(args) {
    try {
      G.pixPayload(args)

      return null
    } catch (error) {
      return error.message
    }
  }

  const base = {
    key: 'a@b.co',
    name: 'Loja',
    city: 'Recife'
  }

  out.errors = [
    throws({
      name: 'Loja',
      city: 'Recife'
    }),
    throws(Object.assign({}, base, {
      txid: 'PED-1'
    })),
    throws(Object.assign({}, base, {
      amount: -3
    })),
    throws(Object.assign({}, base, {
      description: new Array(80).join('x')
    }))
  ].map((m) => !!m && /^pixPayload: /.test(m))
  const cut = G.pixPayload(Object.assign({}, base, {
    name: 'Comércio de Alimentos Santos Ltda',
    city: 'São José dos Pinhais',
    amount: 10.006
  }))

  out.truncated = cut.indexOf('5925COMERCIO DE ALIMENTOS SAN6015SAO JOSE DOS PI') > 0 && cut.indexOf('540510.01') > 0

  const host = wq.document.createElement('div')

  wq.document.body.appendChild(host)
  const root = wq.ReactDOM.createRoot(host)
  const longText = p3 + p3.slice(0, 120)
  const values = [p2, p1, longText]

  root.render(h('div', null, values.map((v, i) => h(G.QrCode, {
    key: i,
    value: v,
    size: 240
  }))))
  await wait(100)
  const svgs = host.querySelectorAll('svg.gds-qr')

  out.qrCount = svgs.length
  out.qrAria = svgs[0].getAttribute('role') + ':' + !!svgs[0].getAttribute('aria-label')
  out.lengths = values.map((v) => v.length)
  out.modules = [].map.call(svgs, (s) => s.getAttribute('viewBox').split(' ')[2] - 8)

  // BarcodeDetector never answers under check.py's virtual clock; it is reported as skipped there
  // and checked in a normal Chrome.
  try {
    const det = new wq.BarcodeDetector({
      formats: ['qr_code']
    })

    out.decoded = []

    for (let i = 0; i < svgs.length; i++) {
      const xml = new wq.XMLSerializer().serializeToString(svgs[i])
      const img = new wq.Image()

      await Promise.race([
        new Promise((res, rej) => {
          img.onload = res
          img.onerror = rej
          img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
        }),
        wait
          (500)
          .then(() => {
            throw new Error('svg image load timed out')
          })
      ])
      const cv = wq.document.createElement('canvas')

      cv.width = cv.height = 480
      const ctx = cv.getContext('2d')

      ctx.imageSmoothingEnabled = false
      ctx.drawImage(img, 0, 0, 480, 480)
      const found = await Promise.race([
        det.detect(cv),
        wait
          (500)
          .then(() => {
            throw new Error('detect timed out')
          })
      ])

      out.decoded.push(found.length === 1 && found[0].rawValue === values[i])
    }
  } catch (error) {
    out.decoded = 'skipped: ' + error.message
  }

  root.unmount()
  host.remove()

  const wp = frame('PixPayment')
  const doc = wp.document

  function text(sel) {
    const e = doc.querySelector(sel)

    return e ? e.textContent : null
  }

  out.initial = {
    amount: text('.gds-pix-amount').replace(/\s/g, ' '),
    time: /^\d\d:\d\d$/.test(text('.gds-pix-time')),
    status: text('.gds-pix-status'),
    field: doc.querySelector('.gds-pix-code textarea').readOnly
  }

  const code = doc.querySelector('.gds-pix-code textarea')

  out.showsTheWholeCode = code.scrollHeight <= code.clientHeight
  out.qrInPreview = !!doc.querySelector('svg.gds-qr[role=img]')
  const t1 = text('.gds-pix-time')
  const clip = []

  Object.defineProperty(wp.navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText(x) {
        clip.push(x)

        return Promise.resolve()
      }
    }
  })
  const copyBtn = doc.querySelector('.gds-pix-copy .gds-btn')

  copyBtn.click()
  await wait(150)
  out.copied = {
    label: doc.querySelector('.gds-pix-copy .gds-btn').textContent,
    live: doc.querySelector('.gds-pix-copy .gds-sr').textContent,
    count: text('#copies'),
    text: clip[0] === doc.querySelector('.gds-pix-code textarea').value
  }
  await wait(1700)
  out.copyReset = doc.querySelector('.gds-pix-copy .gds-btn').textContent
  out.ticks = t1 !== text('.gds-pix-time')
  const seg = doc.querySelectorAll('.gds-seg-item')

  seg[1].click()
  await wait(100)
  out.paid = {
    alert: !!doc.querySelector('.gds-alert--success'),
    qr: !!doc.querySelector('svg.gds-qr'),
    field: !!doc.querySelector('.gds-pix-code')
  }
  seg[2].click()
  await wait(100)
  out.expired = {
    alert: !!doc.querySelector('.gds-alert--warning[role=alert]'),
    qr: !!doc.querySelector('svg.gds-qr'),
    btn: text('.gds-alert-action .gds-btn')
  }
  doc.querySelector('.gds-alert-action .gds-btn').click()
  await wait(150)
  out.regenerated = {
    waiting: !!doc.querySelector('.gds-pix-status'),
    seg: doc.querySelector('.gds-seg-item[aria-checked=true]').dataset.v,
    time: text('.gds-pix-time')
  }

  const host2 = doc.createElement('div')

  doc.body.appendChild(host2)
  const root2 = wp.ReactDOM.createRoot(host2)
  let expired = 0
  const base0 = Date.now()
  const h2 = wp.React.createElement

  root2.render(h2(wp.Grid.PixPayment, {
    payload: p1,
    expiresAt: base0 + 1500,
    onExpire() {
      expired++
    }
  }))
  await wait(100)
  out.live = doc.querySelectorAll('.gds-pix-box')[1].querySelector('.gds-pix-time').textContent
  await wait(2200)
  const box2 = doc.querySelectorAll('.gds-pix-box')[1]

  out.expireAuto = {
    status: !!box2.querySelector('.gds-alert--warning'),
    calls: expired
  }
  root2.render(h2(wp.Grid.PixPayment, {
    payload: p1,
    expiresAt: base0 + 600000,
    now: base0 + 60000
  }))
  await wait(100)
  out.fixedClock = doc.querySelectorAll('.gds-pix-box')[1].querySelector('.gds-pix-time').textContent
  root2.render(h2(wp.Grid.PixPayment, {
    pixKey: 'not a key',
    name: 'Shop',
    city: 'Rio'
  }))
  await wait(100)
  out.badInput = !!doc.querySelectorAll('.gds-pix-box')[1].querySelector('.gds-alert--danger')
  root2.unmount()
  host2.remove()

  const wt = frame('TemplateCheckout')
  const td = wt.document
  const before = td.querySelector('#total').textContent
  const radios = td.querySelectorAll('.gds-check-cell input')

  radios[1].click()
  await wait(100)
  out.template = {
    before: before.replace(/\s/g, ' '),
    card: td.querySelector('#total').textContent.replace(/\s/g, ' '),
    pix: !!td.querySelector('.gds-pix'),
    cardField: !!td.querySelector('input[autocomplete=cc-number]')
  }
  radios[0].click()
  await wait(100)
  out.template.pixBack = !!td.querySelector('.gds-pix svg.gds-qr')

  return out
}
