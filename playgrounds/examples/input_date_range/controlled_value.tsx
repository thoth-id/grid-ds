import { Input } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { DateRange } from '@thoth-dev/grid-ds'

export default function ControlledValue() {
  const [period, setPeriod] = useState<DateRange | null>({
    start: '2026-12-01',
    end: '2026-12-18'
  })

  return (
    <div style={{ display: 'grid', gap: 16, width: 320 }}>
      <Input.DateRange label="Billing" value={period} onValueChange={setPeriod} />
      <span>{period ? `From ${period.start} to ${period.end}` : 'No period'}</span>
    </div>
  )
}
