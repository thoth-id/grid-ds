import { LogView } from '@thoth-dev/grid-ds'

const ENTRIES = [
  { id: 1, level: 'GET', text: '/api/clients 200 in 34ms' },
  { id: 2, level: 'POST', text: '/api/invoices 201 in 88ms', tone: 'success' as const },
  { id: 3, level: 'PUT', text: '/api/clients/42 409: the record changed since you read it', tone: 'warning' as const },
  { id: 4, level: 'DEL', text: '/api/sessions/7 500', tone: 'danger' as const }
]

export default function YourOwnLevelNames() {
  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <LogView entries={ENTRIES} follow={false} height={200} label="API log" />
    </div>
  )
}
