import { Kanban } from '@thoth-dev/grid-ds'

const COLUMNS = [
  {
    id: 'doing',
    title: 'In progress',
    limit: 2,
    items: [
      { id: 'invoices', title: 'Migrate invoices' },
      { id: 'export', title: 'Fix the export timeout' },
      { id: 'pix', title: 'Add Pix as a payment method' }
    ]
  },
  {
    id: 'review',
    title: 'Review',
    limit: 2,
    items: [{ id: 'webhooks', title: 'Retry failed webhooks' }]
  }
]

export default function ALimitPerColumn() {
  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <Kanban defaultColumns={COLUMNS} />
    </div>
  )
}
