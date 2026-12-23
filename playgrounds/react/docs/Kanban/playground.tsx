import { Kanban } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { KanbanColumn, KanbanProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type Card = {
  id: string
  title: string
}

type KanbanValues = Required<Pick<KanbanProps<Card>, 'disabled' | 'handle'>> & {
  limit: 'none' | '1' | '2'
}

const COLUMNS: KanbanColumn<Card>[] = [
  {
    id: 'todo',
    title: 'To do',
    items: [
      { id: 'pricing', title: 'Update the pricing page' },
      { id: 'changelog', title: 'Write the changelog' }
    ]
  },
  {
    id: 'doing',
    title: 'In progress',
    items: [
      { id: 'invoices', title: 'Migrate invoices' },
      { id: 'export', title: 'Fix the export timeout' }
    ]
  }
]

function getColumns(limit: KanbanValues['limit']): KanbanColumn<Card>[] {
  return COLUMNS.map((column) => (
    column.id === 'doing' && limit !== 'none' ? { ...column, limit: Number(limit) } : column
  ))
}

function formatColumn(column: KanbanColumn<Card>): string {
  const items = column.items.map((card) => `      { id: '${card.id}', title: '${card.title}' }`)

  return [
    '  {',
    `    id: '${column.id}',`,
    `    title: '${column.title}',`,
    ...(column.limit ? [`    limit: ${column.limit},`] : []),
    `    items: [\n${items.join(',\n')}\n    ]`,
    '  }'
  ].join('\n')
}

function getCode(values: KanbanValues): string {
  const props = [
    'defaultColumns={COLUMNS}',
    values.disabled && 'disabled',
    values.handle && 'handle'
  ].filter((prop) => typeof prop === 'string')

  return `import { Kanban } from '@thoth-dev/grid-ds'

const COLUMNS = [
${getColumns(values.limit).map(formatColumn).join(',\n')}
]

${formatTag('Kanban', props, true)}`
}

function KanbanPreview(props: { values: KanbanValues }): ReactElement {
  const {
    disabled,
    handle,
    limit
  } = props.values

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <Kanban
        // The limit is part of the columns, so a moved card goes back.
        key={limit}
        defaultColumns={getColumns(limit)}
        disabled={disabled}
        handle={handle}
      />
    </div>
  )
}

export const playground = definePlayground<KanbanValues>({
  controls: [
    { name: 'limit', options: ['none', '1', '2'], type: 'segmented' },
    { name: 'handle', type: 'switch' },
    { name: 'disabled', type: 'switch' }
  ],
  initial: {
    disabled: false,
    handle: false,
    limit: 'none'
  },
  isSingleTheme: true,
  preview: KanbanPreview,
  code: getCode
})
