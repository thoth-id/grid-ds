window.__tests = window.__tests || {}
window.__expectFalse = window.__expectFalse || {}

window.__expectFalse['charts'] = [
  'tipAfterEscape',
  'lineTipAfterEscape'
]

window.__tests['charts'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 60)
    })
  }

  const out = {}

  function key(win, el, k) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: k,
      bubbles: true
    }))
  }

  function move(win, el) {
    el.dispatchEvent(new win.PointerEvent('pointermove', {
      pointerId: 1,
      bubbles: true
    }))
  }

  const ws = frame('Sparkline')
  const sp = ws.document.querySelectorAll('.gds-spark')

  out.sparks = sp.length
  out.sparkLabel = sp[0].getAttribute('aria-label')
  out.sparkLast = sp[3].querySelector('.gds-spark-val').textContent + '/' + sp[3].querySelectorAll('rect').length

  const wb = frame('BarChart')
  const bd = wb.document
  const charts = bd.querySelectorAll('.gds-chart')

  out.barCharts = charts.length
  out.barRole = charts[0].querySelector('svg').getAttribute('role')
  out.barTableRows = charts[0].querySelectorAll('tbody tr').length
  out.barLegend = [
    charts[0].querySelectorAll('.gds-chart-legend').length,
    charts[1].querySelectorAll('.gds-chart-legend li').length
  ]
  out.bars = charts[1].querySelectorAll('svg > rect').length
  const f = charts[0].querySelectorAll('.gds-chart-focus')

  out.focusable = f.length + '/' + charts[0].querySelectorAll('[tabindex="0"]').length
  f[0].focus()
  await wait()
  out.tipOnFocus = (bd.querySelector('.gds-chart-tip') || {}).textContent
  key(wb, f[0], 'ArrowRight')
  await wait()
  out.afterArrow = bd.activeElement.getAttribute('aria-label')
  key(wb, bd.activeElement, 'End')
  await wait()
  out.afterEnd = bd.activeElement.getAttribute('aria-label')
  key(wb, bd.activeElement, 'Escape')
  await wait()
  out.tipAfterEscape = !!bd.querySelector('.gds-chart-tip')
  const band = charts[0].querySelectorAll('.gds-chart-band')[2]

  bd.activeElement.blur()
  move(wb, band)
  await wait()
  out.tipOnHover = (bd.querySelector('.gds-chart-tip') || {}).textContent
  out.threshold = charts[2].querySelector('.gds-chart-thr text').textContent

  const wl = frame('LineChart')
  const ld = wl.document
  const lc = ld.querySelectorAll('.gds-chart')

  out.lineLegend = [
    lc[0].querySelectorAll('.gds-chart-legend li').length,
    lc[1].querySelectorAll('.gds-chart-legend').length
  ]
  out.linePaths = lc[0].querySelectorAll('path.gds-chart-line').length
  out.lineTable = lc[0].querySelectorAll('tbody tr').length + 'x' + lc[0].querySelectorAll('thead th').length
  out.xTicks = Array
    .prototype.map.call(lc[0].querySelectorAll('svg text.gds-chart-tick'), (t) => t.textContent)
    .slice(-5)
  const cols = lc[0].querySelectorAll('.gds-chart-focus--col')

  out.cols = cols.length
  move(wl, cols[10])
  await wait()
  out.cross = lc[0].querySelectorAll('.gds-chart-cross').length
  out.lineTip = ld.querySelector('.gds-chart-tip').textContent
  cols[0].focus()
  await wait()
  key(wl, cols[0], 'ArrowRight')
  key(wl, ld.activeElement, 'ArrowRight')
  await wait()
  out.lineFocus = ld.activeElement.getAttribute('aria-label')
  key(wl, ld.activeElement, 'Escape')
  await wait()
  out.lineTipAfterEscape = !!ld.querySelector('.gds-chart-tip')
  out.lineThr = lc[1].querySelector('.gds-chart-thr text').textContent

  const G = wl.Grid
  const h = wl.React.createElement
  let host = ld.createElement('div')

  ld.body.appendChild(host)
  const lroot = wl.ReactDOM.createRoot(host)

  lroot.render(h(G.LineChart, {
    label: 'Bad dates',
    series: [
      {
        name: 'A',
        data: [
          {
            x: '2026-13-45',
            y: 1
          },
          {
            x: '',
            y: 2
          },
          {
            x: '2026-11-01',
            y: 3
          },
          {
            x: '2026-11-09',
            y: 5
          }
        ]
      }
    ],
    height: 200
  }))
  await wait(200)
  out.badDates = host.querySelectorAll('.gds-chart-focus--col').length +
    ' cols, ' +
    host.querySelectorAll('tbody tr').length +
    ' rows'
  lroot.render(h(G.LineChart, {
    label: 'All bad',
    series: [
      {
        name: 'A',
        data: [
          {
            x: '2026-13-45',
            y: 1
          }
        ]
      }
    ],
    height: 200
  }))
  await wait(200)
  out.allBad = host.querySelectorAll('.gds-chart-focus--col').length
  lroot.unmount()
  host.remove()

  const sroot = wl.ReactDOM.createRoot(host = ld.createElement('div'))

  ld.body.appendChild(host)
  sroot.render(h(G.Sparkline, {
    data: [],
    label: 'Empty'
  }))
  await wait()
  out.emptySpark = host.querySelector('.gds-spark').getAttribute('aria-label')
  sroot.unmount()
  host.remove()

  const tcol = lc[0].querySelectorAll('.gds-chart-focus--col')[4]

  ld.activeElement.blur()
  tcol.dispatchEvent(new wl.PointerEvent('pointerdown', {
    pointerId: 2,
    pointerType: 'touch',
    bubbles: true
  }))
  await wait()
  out.tipOnTouch = !!ld.querySelector('.gds-chart-tip')
  lc
    [0].querySelector('.gds-chart-hit')
    .dispatchEvent(new wl.PointerEvent('pointerleave', {
      pointerId: 2,
      pointerType: 'touch'
    }))
  await wait()
  out.tipKeptAfterTouchLeave = !!ld.querySelector('.gds-chart-tip')

  return out
}
