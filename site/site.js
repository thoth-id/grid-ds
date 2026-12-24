// The live parts of the landing page. React and Grid are globals.
(function () {
  const { createElement: h, useState } = React
  const {
    Badge,
    Button,
    Calendar,
    CodeBlock,
    GridProvider,
    Input,
    Knob,
    LineChart,
    SegmentedControl,
    Table
  } = Grid

  const DENSITIES = [
    { label: 'Compact', value: 'compact' },
    { label: 'Default', value: 'default' },
    { label: 'Comfortable', value: 'comfortable' }
  ]
  const THEMES = [
    { label: 'Light', value: 'light' },
    { label: 'Dark', value: 'dark' }
  ]
  const LATENCY = [212, 205, 230, 244, 238, 262, 301, 356, 342, 298, 276, 251]
  const ORDERS = [
    { id: '20481', client: 'Acme Comércio', status: ['Paid', 'success'], total: 'R$ 349,90' },
    { id: '20480', client: 'Loja Aurora', status: ['Pending', 'warning'], total: 'R$ 1.280,00' },
    { id: '20479', client: 'Marina Souza', status: ['Failed', 'danger'], total: 'R$ 86,50' }
  ]

  function mount(id, node) {
    ReactDOM.createRoot(document.getElementById(id)).render(h(GridProvider, null, node))
  }

  function Theme() {
    const root = document.documentElement
    const [theme, setTheme] = useState(root.getAttribute('data-gds-theme'))

    function onValueChange(value) {
      root.setAttribute('data-gds-theme', value)
      setTheme(value)
    }

    return h(SegmentedControl, {
      items: THEMES,
      label: 'Theme',
      value: theme,
      onValueChange
    })
  }

  function Density() {
    const [density, setDensity] = useState('default')

    function onValueChange(value) {
      const samples = document.getElementById('samples')

      if (value === 'default') {
        samples.removeAttribute('data-gds-density')
      } else {
        samples.setAttribute('data-gds-density', value)
      }

      setDensity(value)
    }

    return h(SegmentedControl, {
      items: DENSITIES,
      label: 'Density of the samples',
      value: density,
      onValueChange
    })
  }

  function Samples() {
    return h(React.Fragment, null,
      h('div', { className: 'sample' },
        h('div', { className: 'row' },
          h(Button, { variant: 'primary' }, 'Save'),
          h(Button, { icon: 'search' }, 'Find'),
          h(Button, { loading: true }, 'Saving')
        ),
        h(Input, { label: 'Name', placeholder: 'Acme Comércio' }),
        h(Input.Switch, { defaultValue: true, label: 'Send receipts' })
      ),
      h('div', { className: 'sample sample--center' },
        h(Calendar, { defaultValue: '2026-12-18' })
      ),
      h('div', { className: 'sample sample--center' },
        h('div', { className: 'row' },
          h(Knob, { defaultValue: 6, format: (db) => `${db} dB`, label: 'Gain', max: 24, min: -12 }),
          h(Knob, { bipolar: true, defaultValue: -30, label: 'Pan', max: 100, min: -100 })
        )
      ),
      h('div', { className: 'sample sample--wide' },
        h(LineChart, {
          axisFormat: (value) => `${value}`,
          format: (value) => `${value} ms`,
          label: 'p95 latency by hour',
          series: [{ data: LATENCY.map((y, x) => ({ x, y })), name: 'p95 latency' }],
          xFormat: (hour) => `${String(Math.round(Number(hour))).padStart(2, '0')}:00`
        })
      ),
      h('div', { className: 'sample sample--full' },
        h(Table, {
          caption: 'Orders',
          columns: [
            { key: 'id', label: 'Order' },
            { key: 'client', label: 'Client' },
            { key: 'status', label: 'Status' },
            { align: 'right', key: 'total', label: 'Total', numeric: true }
          ],
          rows: ORDERS.map((order) => ({
            ...order,
            status: h(Badge, { tone: order.status[1] }, order.status[0])
          }))
        })
      )
    )
  }

  const install = document.getElementById('install')

  mount('theme', h(Theme))
  mount('density', h(Density))
  mount('samples', h(Samples))
  mount('install', h(CodeBlock, { code: install.dataset.command, language: 'sh', title: 'React' }))
})()
