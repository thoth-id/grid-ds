import { Spinner } from '@thoth-dev/grid-ds'

export default function WithVisibleText() {
  return (
    <div style={{ alignItems: 'center', display: 'flex', gap: 8 }}>
      <Spinner label={null} size="sm" />
      <span role="status">Loading invoices</span>
    </div>
  )
}
