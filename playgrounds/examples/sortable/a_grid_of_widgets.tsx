import { Sortable } from '@thoth-dev/grid-ds'

const WIDGETS = [
  { id: 'revenue', label: 'Revenue', value: 'R$ 48.2k' },
  { id: 'customers', label: 'Customers', value: '1,284' },
  { id: 'churn', label: 'Churn', value: '2.1%' },
  { id: 'tickets', label: 'Open tickets', value: '37' }
]

export default function AGridOfWidgets() {
  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <Sortable
        defaultItems={WIDGETS}
        label="Dashboard widgets"
        layout="grid"
        minWidth={150}
        renderItem={(widget) => (
          <div>
            <div className="gds-text gds-muted">{widget.label}</div>
            <div className="gds-h2">{widget.value}</div>
          </div>
        )}
      />
    </div>
  )
}
