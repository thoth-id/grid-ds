export default function HeadingsAndText() {
  return (
    <div style={{ display: 'grid', gap: 12, maxWidth: 480, width: '100%' }}>
      <h1 className="gds-h1">Projects</h1>
      <h2 className="gds-h2">Billing</h2>
      <h3 className="gds-h3">Monthly usage</h3>
      <p className="gds-text">Invoices are sent on the first day of each month.</p>
      <p className="gds-text gds-muted">Updated 5 minutes ago.</p>
    </div>
  )
}
