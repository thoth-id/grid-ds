import { Input } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const REPORTS = [
  { label: 'Invoices', value: 'invoices' },
  { label: 'Payments', value: 'payments' },
  { label: 'Refunds', value: 'refunds' }
]

export default function SelectAll() {
  const [selected, setSelected] = useState(['invoices'])
  const all = selected.length === REPORTS.length

  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Checkbox
        label="Select all"
        value={all ? true : selected.length === 0 ? false : null}
        onValueChange={(checked) => setSelected(checked ? REPORTS.map((report) => report.value) : [])}
      />
      <Input.Checkbox label="Reports" options={REPORTS} value={selected} onValueChange={setSelected} />
    </div>
  )
}
