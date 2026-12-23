import { Sortable } from '@thoth-dev/grid-ds'

const COLUMNS = [
  { id: 'invoice', label: 'Invoice' },
  { id: 'client', label: 'Client' },
  { id: 'due', label: 'Due date' },
  { id: 'total', label: 'Total' }
]

export default function InARow() {
  return (
    <Sortable defaultItems={COLUMNS} label="Column order" layout="horizontal" />
  )
}
