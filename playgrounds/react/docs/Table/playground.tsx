import { Table } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { TableProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type Invoice = {
  client: string
  id: string
  total: string
}

type TableValues = Required<Pick<TableProps<Invoice>, 'resizable' | 'selectable' | 'stickyHeader'>>

const STICKY_HEIGHT = 200

const COLUMNS = [
  { key: 'id', label: 'Invoice', width: 100 },
  { key: 'client', label: 'Client' },
  { align: 'right', key: 'total', label: 'Total', numeric: true }
] as const

const CLIENTS = ['Acme Inc', 'North Studio', 'Green House', 'Pixel & Co', 'Aurora Cafe', 'Sun Books', 'Lima Market']

const INVOICES: Invoice[] = CLIENTS.map((client, index) => ({
  client,
  id: String(42 + index).padStart(4, '0'),
  total: `R$ ${((index + 1) * 410).toLocaleString('en-US')}.00`
}))

function getCode(values: TableValues): string {
  const props = [
    'caption="Invoices"',
    'columns={COLUMNS}',
    values.stickyHeader && `maxHeight={${STICKY_HEIGHT}}`,
    values.resizable && 'resizable',
    'rows={INVOICES}',
    values.selectable && 'selectable',
    values.stickyHeader && 'stickyHeader'
  ].filter((prop) => typeof prop === 'string')

  return `import { Table } from '@thoth-dev/grid-ds'

const COLUMNS = [
  { key: 'id', label: 'Invoice', width: 100 },
  { key: 'client', label: 'Client' },
  { align: 'right' as const, key: 'total', label: 'Total', numeric: true }
]

const INVOICES = [
${INVOICES.map(({ client, id, total }) => `  { client: '${client}', id: '${id}', total: '${total}' }`).join(',\n')}
]

${formatTag('Table', props, true)}`
}

function TablePreview(props: { values: TableValues }): ReactElement {
  const {
    resizable,
    selectable,
    stickyHeader
  } = props.values

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <Table
        caption={'Invoices'}
        columns={[...COLUMNS]}
        maxHeight={stickyHeader ? STICKY_HEIGHT : undefined}
        resizable={resizable}
        rows={INVOICES}
        selectable={selectable}
        stickyHeader={stickyHeader}
      />
    </div>
  )
}

export const playground = definePlayground<TableValues>({
  controls: [
    { name: 'selectable', type: 'switch' },
    { name: 'resizable', type: 'switch' },
    { name: 'stickyHeader', type: 'switch' }
  ],
  initial: {
    resizable: false,
    selectable: false,
    stickyHeader: false
  },
  isSingleTheme: true,
  preview: TablePreview,
  code: getCode
})
